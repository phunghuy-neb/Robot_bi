"""
exam_upload_router.py — Phase 3 cụm B (PLAN_BACKEND_PHASE3): phụ huynh tự tải đề/câu hỏi.

POST /api/learning/exams/upload              — file PDF/DOCX/ảnh/TXT → lưu gốc + trích chữ + AI tách câu
GET  /api/learning/exams/uploads/{id}/file   — tải lại file gốc (family-scoped)
GET  /api/learning/exams/{paper_id}/edit     — lấy đề custom đầy đủ (kèm đáp án) để sửa
PUT  /api/learning/exams/{paper_id}          — SỬA đề custom: title/giờ/%đạt + từng câu
POST /api/learning/questions/upload          — đổ câu hỏi theo chủ đề vào ngân hàng gia đình

Trích chữ: PDF chữ = pypdf · DOCX = python-docx · ảnh + PDF scan = Gemini vision (key sẵn .env).
File gốc lưu runtime/uploads/exams/{family_id}/ (runtime/ không git-track).
Quyền: owner/parent; role child cần cờ family_permissions.child_can_upload_exam (mặc định tắt).
"""

import base64
import json
import logging
import os
import re
from pathlib import Path
from uuid import uuid4

import requests
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from src.infrastructure.auth.auth import get_current_user
from src.infrastructure.database.db import get_db_connection, get_family_permissions
from src.api.routers.conversation_router import _require_family
from src.api.routers.learning_hub_router import _llm_parse_exam, clean_parsed_questions

logger = logging.getLogger(__name__)
router = APIRouter()

_MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB/file — user chốt 2026-07-06
_UPLOAD_ROOT = Path("runtime") / "uploads" / "exams"

# ext → (mime lưu, magic bytes đầu file để sniff nhẹ; None = bỏ qua sniff)
_ALLOWED = {
    ".pdf": ("application/pdf", b"%PDF"),
    ".docx": ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", b"PK"),
    ".txt": ("text/plain", None),
    ".png": ("image/png", b"\x89PNG"),
    ".jpg": ("image/jpeg", b"\xff\xd8"),
    ".jpeg": ("image/jpeg", b"\xff\xd8"),
    ".webp": ("image/webp", b"RIFF"),
}


def _utc_now() -> str:
    from datetime import datetime, timezone
    return datetime.now(timezone.utc).isoformat()


def _require_upload_permission(current_user: dict) -> str:
    """owner/parent mặc định được; con cần cờ child_can_upload_exam (IDEA_BACKLOG mục 1)."""
    family_id = _require_family(current_user)
    if current_user.get("role") == "child":
        perms = get_family_permissions(family_id)
        if not perms.get("child_can_upload_exam"):
            raise HTTPException(status_code=403, detail="Bé chưa được bố mẹ mở quyền tự thêm đề")
    return family_id


# ── Trích chữ ──────────────────────────────────────────────────────────────────

def _gemini_ocr(data: bytes, mime: str) -> str:
    """OCR ảnh/PDF-scan qua Gemini vision (REST, key từ .env — không hardcode).
    Prompt CHỈ trích nguyên văn, không suy diễn. Lỗi/thiếu key → ""."""
    key = os.getenv("GEMINI_API_KEY", "")
    if not key or key.startswith("DIEN_"):
        return ""
    try:
        payload = {
            "contents": [{
                "role": "user",
                "parts": [
                    {"inline_data": {"mime_type": mime, "data": base64.b64encode(data).decode()}},
                    {"text": (
                        "Trích NGUYÊN VĂN toàn bộ chữ trong tài liệu/ảnh này (đề bài, lựa chọn, "
                        "đáp án nếu có). Chỉ trả về text thuần đúng thứ tự đọc, không bình luận, "
                        "không suy diễn thêm nội dung không có trong ảnh."
                    )},
                ],
            }],
            "generationConfig": {"maxOutputTokens": 4096, "temperature": 0},
        }
        url = ("https://generativelanguage.googleapis.com/v1beta/models/"
               "gemini-2.0-flash:generateContent")
        resp = requests.post(
            url, headers={"Content-Type": "application/json", "x-goog-api-key": key},
            json=payload, timeout=60,
        )
        if resp.status_code != 200:
            logger.warning("[ExamUpload] Gemini OCR HTTP %s", resp.status_code)
            return ""
        parts = (
            resp.json().get("candidates", [{}])[0].get("content", {}).get("parts", [])
        )
        return "\n".join(p.get("text", "") for p in parts if p.get("text")).strip()
    except Exception:
        logger.exception("[ExamUpload] Gemini OCR lỗi")
        return ""


def _extract_pdf_text(path: Path) -> str:
    from pypdf import PdfReader
    reader = PdfReader(str(path))
    pages = []
    for page in reader.pages[:40]:  # cap 40 trang
        try:
            pages.append(page.extract_text() or "")
        except Exception:
            pages.append("")
    return "\n".join(pages).strip()


def _extract_docx_text(path: Path) -> str:
    import docx
    doc = docx.Document(str(path))
    parts = [p.text for p in doc.paragraphs if p.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            cells = [c.text.strip() for c in row.cells if c.text.strip()]
            if cells:
                parts.append(" | ".join(cells))
    return "\n".join(parts).strip()


def _extract_text(path: Path, ext: str, mime: str, data: bytes) -> tuple[str, str]:
    """Trả (text, extract_method). PDF ít chữ (scan) → fallback Gemini vision."""
    if ext == ".txt":
        return data.decode("utf-8", errors="ignore").strip(), "text"
    if ext == ".docx":
        return _extract_docx_text(path), "docx"
    if ext == ".pdf":
        text = ""
        try:
            text = _extract_pdf_text(path)
        except Exception:
            logger.warning("[ExamUpload] pypdf lỗi — thử Gemini vision")
        if len(text) >= 80:
            return text, "pypdf"
        ocr = _gemini_ocr(data, "application/pdf")
        return (ocr or text), ("gemini_vision" if ocr else "pypdf")
    # Ảnh → OCR
    return _gemini_ocr(data, mime), "gemini_vision"


# ── Upload đề file ──────────────────────────────────────────────────────────────

@router.post("/api/learning/exams/upload")
async def upload_exam_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    """Tải file đề lên: lưu file gốc + trích chữ + AI tách câu → trả về cho phụ huynh review.
    Lưu đề vẫn qua /exams/custom (kèm upload_id để gắn file gốc vào đề)."""
    family_id = _require_upload_permission(current_user)

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in _ALLOWED:
        raise HTTPException(
            status_code=422,
            detail=f"Định dạng không hỗ trợ ({ext or 'không rõ'}) — nhận PDF, DOCX, TXT, PNG, JPG, WEBP",
        )
    data = await file.read()
    if not data:
        raise HTTPException(status_code=422, detail="File rỗng")
    if len(data) > _MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File quá lớn (tối đa 10MB)")
    mime, magic = _ALLOWED[ext]
    if magic and not data.startswith(magic):
        raise HTTPException(status_code=422, detail="Nội dung file không khớp định dạng khai báo")

    # Quota gói (Phase 3 cụm D): dung lượng lưu file gốc + lượt AI tách/tháng.
    from src.api.routers.billing_router import bump_usage, check_quota
    check_quota(family_id, "upload_storage", extra=len(data) / (1024 * 1024))
    check_quota(family_id, "ai_parse")

    upload_id = uuid4().hex
    folder = _UPLOAD_ROOT / family_id
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{upload_id}{ext}"
    path.write_bytes(data)

    text, method = await run_in_threadpool(_extract_text, path, ext, mime, data)
    warnings = []
    questions = []
    if not text:
        warnings.append("Không trích được chữ từ file — thử ảnh rõ hơn hoặc dán trực tiếp nội dung.")
        status = "failed"
    else:
        raw_qs = await run_in_threadpool(_llm_parse_exam, text)
        bump_usage(family_id, "ai_parse")
        questions = clean_parsed_questions(raw_qs)
        status = "parsed"
        if not questions:
            warnings.append("Bi chưa tách được câu hợp lệ — xem lại nội dung hoặc dán tay từng câu.")

    with get_db_connection() as conn:
        conn.execute(
            """INSERT INTO exam_uploads
               (upload_id, family_id, uploaded_by, paper_id, original_name, mime,
                size_bytes, extract_method, status, created_at)
               VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?)""",
            (upload_id, family_id, str(current_user.get("user_id", "")),
             (file.filename or "")[:200], mime, len(data), method, status, _utc_now()),
        )
        conn.commit()

    return {
        "upload_id": upload_id,
        "questions": questions,
        "count": len(questions),
        "extract_method": method,
        "warnings": warnings,
    }


@router.get("/api/learning/exams/uploads/{upload_id}/file")
async def download_exam_file(upload_id: str, current_user: dict = Depends(get_current_user)):
    """Xem lại file đề gốc — chỉ trong gia đình đã upload."""
    family_id = _require_family(current_user)
    if not re.fullmatch(r"[0-9a-f]{32}", upload_id or ""):
        raise HTTPException(status_code=404, detail="Không tìm thấy file")
    with get_db_connection() as conn:
        row = conn.execute(
            "SELECT * FROM exam_uploads WHERE upload_id = ? AND family_id = ?",
            (upload_id, family_id),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Không tìm thấy file")
    ext = os.path.splitext(row["original_name"])[1].lower() or ".bin"
    path = _UPLOAD_ROOT / family_id / f"{upload_id}{ext}"
    if not path.is_file():
        # original_name có thể khác ext file lưu (đổi tên) — dò theo upload_id
        matches = list((_UPLOAD_ROOT / family_id).glob(f"{upload_id}.*"))
        if not matches:
            raise HTTPException(status_code=404, detail="File gốc không còn trên máy chủ")
        path = matches[0]
    return FileResponse(
        str(path), media_type=row["mime"] or "application/octet-stream",
        filename=row["original_name"] or path.name,
    )


def attach_upload_to_paper(conn, family_id: str, upload_id: str, paper_id: str) -> None:
    """Gắn file gốc vào đề vừa tạo (gọi từ /exams/custom). Sai family/id → bỏ qua im lặng."""
    if not upload_id:
        return
    conn.execute(
        """UPDATE exam_uploads SET paper_id = ?, status = 'attached'
           WHERE upload_id = ? AND family_id = ?""",
        (paper_id, upload_id, family_id),
    )


# ── Sửa đề custom (nút Sửa đề — IDEA_BACKLOG mục 1) ────────────────────────────

class EditQuestion(BaseModel):
    question_id: str = Field(default="", max_length=64)  # rỗng = câu mới
    question: str = Field(..., min_length=1, max_length=500)
    question_vi: str = Field(default="", max_length=500)
    emoji: str = Field(default="", max_length=8)
    options: list[str] = Field(..., min_length=2, max_length=6)
    answer: str = Field(..., min_length=1, max_length=200)
    explanation: str = Field(default="", max_length=1000)


class EditExam(BaseModel):
    title: str = Field(default="", max_length=160)
    duration_minutes: int = Field(default=0, ge=0, le=240)  # 0 = giữ nguyên
    pass_percent: int = Field(default=-1, ge=-1, le=100)  # -1 = giữ nguyên
    questions: list[EditQuestion] | None = None  # None = giữ nguyên bộ câu


def _load_own_custom_paper(conn, family_id: str, paper_id: str):
    paper = conn.execute(
        """SELECT * FROM exam_papers
           WHERE paper_id = ? AND family_id = ? AND source = 'custom'""",
        (paper_id, family_id),
    ).fetchone()
    if not paper:
        raise HTTPException(status_code=404, detail="Không tìm thấy đề của gia đình")
    return paper


@router.get("/api/learning/exams/{paper_id}/edit")
async def get_exam_for_edit(paper_id: str, current_user: dict = Depends(get_current_user)):
    """Lấy đề custom ĐẦY ĐỦ (kèm đáp án + giải thích) để phụ huynh sửa."""
    family_id = _require_upload_permission(current_user)
    with get_db_connection() as conn:
        paper = _load_own_custom_paper(conn, family_id, paper_id)
        rows = conn.execute(
            """SELECT q.question_id, q.question, q.question_vi, q.emoji,
                      q.options_json, q.answer, q.explanation, pq.order_index
               FROM exam_paper_questions pq
               JOIN question_bank q ON q.question_id = pq.question_id
               WHERE pq.paper_id = ? ORDER BY pq.order_index""",
            (paper_id,),
        ).fetchall()
    return {
        "paper": {
            "paper_id": paper["paper_id"], "title": paper["title"],
            "subject": paper["subject"], "duration_minutes": paper["duration_minutes"],
            "pass_percent": paper["pass_percent"],
        },
        "questions": [
            {
                "question_id": r["question_id"], "question": r["question"],
                "question_vi": r["question_vi"], "emoji": r["emoji"],
                "options": json.loads(r["options_json"] or "[]"),
                "answer": r["answer"], "explanation": r["explanation"],
            }
            for r in rows
        ],
    }


@router.put("/api/learning/exams/{paper_id}")
async def edit_custom_exam(
    paper_id: str,
    body: EditExam,
    current_user: dict = Depends(get_current_user),
):
    """Sửa đề custom của gia đình: title/giờ/%đạt + sửa/thêm/xóa từng câu (không xóa–tạo lại).
    Đề đã share/promote là BẢN COPY ở nơi nhận → sửa ở đây không ảnh hưởng ai khác."""
    family_id = _require_upload_permission(current_user)
    now = _utc_now()
    with get_db_connection() as conn:
        paper = _load_own_custom_paper(conn, family_id, paper_id)

        sets, params = [], []
        if body.title.strip():
            sets.append("title = ?")
            params.append(body.title.strip())
        if body.duration_minutes > 0:
            sets.append("duration_minutes = ?")
            params.append(body.duration_minutes)
        if body.pass_percent >= 0:
            sets.append("pass_percent = ?")
            params.append(body.pass_percent)

        if body.questions is not None:
            clean = []
            for q in body.questions:
                options = [o.strip() for o in q.options if o.strip()]
                answer = q.answer.strip()
                if not q.question.strip() or len(options) < 2 or answer not in options:
                    continue
                clean.append((q, options, answer))
            if not clean:
                raise HTTPException(
                    status_code=422,
                    detail="Cần ≥1 câu hợp lệ (câu hỏi + ≥2 lựa chọn + đáp án nằm trong lựa chọn)",
                )

            own_qids = {
                r["question_id"]
                for r in conn.execute(
                    "SELECT question_id FROM question_bank WHERE family_id = ?", (family_id,)
                ).fetchall()
            }
            conn.execute("DELETE FROM exam_paper_questions WHERE paper_id = ?", (paper_id,))
            for idx, (q, options, answer) in enumerate(clean):
                qid = q.question_id if q.question_id in own_qids else ""
                if qid:
                    conn.execute(
                        """UPDATE question_bank
                           SET question = ?, question_vi = ?, emoji = ?, options_json = ?,
                               answer = ?, explanation = ?, updated_at = ?
                           WHERE question_id = ? AND family_id = ?""",
                        (q.question.strip(), q.question_vi.strip(), q.emoji.strip(),
                         json.dumps(options, ensure_ascii=False), answer,
                         q.explanation.strip(), now, qid, family_id),
                    )
                else:
                    qid = uuid4().hex
                    conn.execute(
                        """INSERT INTO question_bank
                           (question_id, subject, topic, age_group, track, skill, level,
                            difficulty, question_type, question, question_vi, emoji,
                            options_json, answer, explanation, school_year, source,
                            is_ai_generated, status, family_id, created_at, updated_at)
                           VALUES (?, ?, '', 'all', ?, '', '', 2, 'mcq', ?, ?, ?, ?, ?, ?, '',
                                   'custom', 0, 'published', ?, ?, ?)""",
                        (qid, paper["subject"], paper["track"],
                         q.question.strip(), q.question_vi.strip(), q.emoji.strip(),
                         json.dumps(options, ensure_ascii=False), answer,
                         q.explanation.strip(), family_id, now, now),
                    )
                conn.execute(
                    """INSERT INTO exam_paper_questions (paper_id, question_id, order_index, points)
                       VALUES (?, ?, ?, 1)""",
                    (paper_id, qid, idx),
                )
            sets.append("total_questions = ?")
            params.append(len(clean))

        if sets:
            params.extend([paper_id, family_id])
            conn.execute(
                f"UPDATE exam_papers SET {', '.join(sets)} WHERE paper_id = ? AND family_id = ?",
                tuple(params),
            )
        conn.commit()

        updated = conn.execute(
            "SELECT paper_id, title, duration_minutes, pass_percent, total_questions "
            "FROM exam_papers WHERE paper_id = ?",
            (paper_id,),
        ).fetchone()
    return {"ok": True, "paper": dict(updated)}


# ── Upload câu hỏi theo chủ đề (luyện theo bài — IDEA_BACKLOG mục 1) ────────────

class QuestionsUploadIn(BaseModel):
    subject: str = Field(..., min_length=1, max_length=40)
    topic: str = Field(default="", max_length=80)
    text: str = Field(..., min_length=1)


@router.post("/api/learning/questions/upload")
async def upload_questions(body: QuestionsUploadIn, current_user: dict = Depends(get_current_user)):
    """Đổ câu hỏi theo chủ đề vào NGÂN HÀNG CÂU của gia đình (không cần tạo đề) —
    dùng cho Luyện theo bài / Sổ lỗi / Mastery."""
    family_id = _require_upload_permission(current_user)
    from src.api.routers.billing_router import bump_usage, check_quota
    check_quota(family_id, "ai_parse")
    raw_qs = await run_in_threadpool(_llm_parse_exam, body.text)
    bump_usage(family_id, "ai_parse")
    questions = clean_parsed_questions(raw_qs)
    if not questions:
        raise HTTPException(status_code=422, detail="Bi chưa tách được câu hợp lệ nào từ nội dung")
    now = _utc_now()
    subject = body.subject.strip().lower()
    topic = body.topic.strip() or "Khác"
    with get_db_connection() as conn:
        for q in questions:
            conn.execute(
                """INSERT INTO question_bank
                   (question_id, subject, topic, age_group, track, skill, level,
                    difficulty, question_type, question, question_vi, emoji,
                    options_json, answer, explanation, school_year, source,
                    is_ai_generated, status, family_id, created_at, updated_at)
                   VALUES (?, ?, ?, 'all', 'practice', '', '', 2, 'mcq', ?, '', '',
                           ?, ?, ?, '', 'custom', 0, 'published', ?, ?, ?)""",
                (uuid4().hex, subject, topic, q["question"],
                 json.dumps(q["options"], ensure_ascii=False), q["answer"],
                 q["explanation"], family_id, now, now),
            )
        conn.commit()
    return {"ok": True, "count": len(questions), "subject": subject, "topic": topic}


# ── V3 cách học: Bi tạo câu hỏi LỒNG SỞ THÍCH của bé (IDEA_BACKLOG V3) ─────────

class GeneratePersonalIn(BaseModel):
    child_id: str = Field(..., min_length=1, max_length=64)
    subject: str = Field(..., min_length=1, max_length=40)
    topic: str = Field(default="", max_length=80)
    count: int = Field(default=5, ge=1, le=10)


@router.post("/api/learning/questions/generate-personal")
async def generate_personal_questions(
    body: GeneratePersonalIn,
    current_user: dict = Depends(get_current_user),
):
    """Sinh câu hỏi MCQ lồng SỞ THÍCH của bé (từ hồ sơ) vào ngữ cảnh — đổ vào ngân hàng
    câu gia đình cho Luyện theo bài. Cần LLM (offline → 503). Tính quota ai_parse."""
    family_id = _require_upload_permission(current_user)
    if os.getenv("SKIP_LLM", "").strip().lower() in ("1", "true", "yes"):
        raise HTTPException(status_code=503, detail="Tính năng cần kết nối AI — thử lại sau")

    from src.api.routers.billing_router import bump_usage, check_quota
    check_quota(family_id, "ai_parse")

    with get_db_connection() as conn:
        child = conn.execute(
            "SELECT name, birth_date, interests_json FROM child_profiles WHERE child_id = ? AND family_id = ?",
            (body.child_id, family_id),
        ).fetchone()
    if not child:
        raise HTTPException(status_code=404, detail="Hồ sơ bé không thuộc gia đình")
    try:
        interests = [str(i) for i in json.loads(child["interests_json"] or "[]") if str(i).strip()]
    except Exception:
        interests = []
    if not interests:
        raise HTTPException(
            status_code=422,
            detail="Hồ sơ bé chưa có sở thích — thêm sở thích (VD: khủng long, ô tô) trong hồ sơ trẻ trước nhé",
        )

    from src.api.routers.learning_hub_router import _llm_parse_exam, clean_parsed_questions
    from src.ai.ai_engine import stream_chat
    from src.api.routers.learning_hub_router import _extract_json_array

    from src.ai.age_style import _age_from_birth_date, age_style_directive
    age = _age_from_birth_date(child["birth_date"])
    prompt = (
        f"Tạo {body.count} câu hỏi TRẮC NGHIỆM môn {body.subject}"
        + (f", chủ đề {body.topic}" if body.topic.strip() else "")
        + f" cho bé tên {child['name']}"
        + (f", {age} tuổi" if age else "")
        + f". LỒNG các sở thích này vào NGỮ CẢNH câu hỏi một cách "
        f"tự nhiên, vui: {', '.join(interests[:5])}. "
        'CHỈ trả về JSON array, mỗi phần tử {"question": "...", "options": ["..."], '
        '"answer": "...", "explanation": "..."}. options 2-4 lựa chọn, answer phải trùng '
        "đúng một option. Tiếng Việt, kiến thức phải ĐÚNG và độ khó đúng tầm tuổi. "
        + age_style_directive(age)
    ).strip()
    try:
        raw = "".join(stream_chat(
            [{"role": "user", "content": prompt}],
            system_context="Bạn là người soạn câu hỏi học tập cho trẻ em, cẩn thận và chính xác.",
            role="teacher",
        ))
        questions = clean_parsed_questions(_extract_json_array(raw or ""))
    except Exception:
        logger.exception("[GeneratePersonal] LLM lỗi")
        questions = []
    bump_usage(family_id, "ai_parse")
    if not questions:
        raise HTTPException(status_code=502, detail="Bi chưa tạo được câu hợp lệ — thử lại nhé")

    now = _utc_now()
    subject = body.subject.strip().lower()
    topic = body.topic.strip() or f"Sở thích của {child['name']}"
    with get_db_connection() as conn:
        for q in questions:
            conn.execute(
                """INSERT INTO question_bank
                   (question_id, subject, topic, age_group, track, skill, level,
                    difficulty, question_type, question, question_vi, emoji,
                    options_json, answer, explanation, school_year, source,
                    is_ai_generated, status, family_id, created_at, updated_at)
                   VALUES (?, ?, ?, 'all', 'practice', '', '', 2, 'mcq', ?, '', '',
                           ?, ?, ?, '', 'ai_personal', 1, 'published', ?, ?, ?)""",
                (uuid4().hex, subject, topic, q["question"],
                 json.dumps(q["options"], ensure_ascii=False), q["answer"],
                 q["explanation"], family_id, now, now),
            )
        conn.commit()
    return {"ok": True, "count": len(questions), "topic": topic, "interests_used": interests[:5]}
