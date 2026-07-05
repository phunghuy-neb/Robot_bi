"""
learning_hub_router.py — Duolingo-style Learning Hub for Robot Bi.

GET  /api/learning/modules                   — list modules + progress
GET  /api/learning/lessons/{lesson_id}       — lesson detail with items
POST /api/learning/lessons/{lesson_id}/submit — submit answers, earn XP
GET  /api/learning/progress                  — streak + total XP + per-module
GET  /api/learning/streak                    — current streak info
"""

import json
import logging
import os
from datetime import date, datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel
from typing import Optional

from src.infrastructure.auth.auth import get_current_user
from src.infrastructure.database.db import get_db_connection
from src.api.routers.conversation_router import _require_family

logger = logging.getLogger(__name__)
router = APIRouter()

MODULE_META = {
    # English
    "colors":       {"label": "Colors",         "label_vi": "Màu sắc",      "emoji": "🎨", "subject": "en"},
    "animals":      {"label": "Animals",        "label_vi": "Động vật",     "emoji": "🐾", "subject": "en"},
    "numbers":      {"label": "Numbers",        "label_vi": "Số đếm",       "emoji": "🔢", "subject": "en"},
    "family":       {"label": "Family",         "label_vi": "Gia đình",     "emoji": "👨‍👩‍👧", "subject": "en"},
    # Math
    "math_shapes":  {"label": "Hình dạng",      "label_vi": "Shapes",       "emoji": "🔺", "subject": "math"},
    "math_add":     {"label": "Phép cộng",      "label_vi": "Addition",     "emoji": "➕", "subject": "math"},
    "math_count":   {"label": "Đếm số",         "label_vi": "Counting",     "emoji": "🔢", "subject": "math"},
    # Science
    "sci_weather":  {"label": "Thiên nhiên",    "label_vi": "Nature",       "emoji": "☀️", "subject": "science"},
    "sci_body":     {"label": "Cơ thể người",   "label_vi": "Human Body",   "emoji": "🧠", "subject": "science"},
    "sci_plant":    {"label": "Thực vật",       "label_vi": "Plants",       "emoji": "🌱", "subject": "science"},
}


def _today() -> str:
    return date.today().isoformat()


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def resolve_child_id(conn, current_user: dict, requested: str | None) -> str:
    """Chốt child_id cho dữ liệu học tập (Phase 3 cụm A — per-child).

    - Tài khoản CON: luôn dùng hồ sơ gắn với tài khoản (users.child_profile_id),
      BỎ QUA giá trị client gửi lên (không cho con mạo danh bé khác).
    - Tài khoản phụ huynh: validate hồ sơ thuộc đúng family (404 nếu không);
      không gửi → '' = dữ liệu chung cả nhà (tương thích dữ liệu cũ).
    """
    family_id = _require_family(current_user)
    if current_user.get("role") == "child":
        row = conn.execute(
            "SELECT child_profile_id FROM users WHERE user_id = ?",
            (current_user["user_id"],),
        ).fetchone()
        return (row["child_profile_id"] or "") if row else ""
    cid = (requested or "").strip()
    if not cid:
        return ""
    row = conn.execute(
        "SELECT 1 FROM child_profiles WHERE child_id = ? AND family_id = ?",
        (cid, family_id),
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Hồ sơ bé không thuộc gia đình")
    return cid


def _get_or_create_streak(conn, family_id: str, child_id: str = "") -> dict:
    row = conn.execute(
        "SELECT * FROM learning_streaks WHERE family_id = ? AND child_id = ?",
        (family_id, child_id),
    ).fetchone()
    if row:
        return dict(row)
    streak_id = uuid4().hex
    conn.execute(
        """INSERT INTO learning_streaks (streak_id, family_id, child_id, current_streak,
           longest_streak, last_activity_date, total_xp)
           VALUES (?, ?, ?, 0, 0, NULL, 0)""",
        (streak_id, family_id, child_id),
    )
    return {
        "streak_id": streak_id, "family_id": family_id, "child_id": child_id,
        "current_streak": 0, "longest_streak": 0,
        "last_activity_date": None, "total_xp": 0,
    }


def _update_streak(conn, family_id: str, xp_delta: int, child_id: str = "") -> dict:
    streak = _get_or_create_streak(conn, family_id, child_id)
    today = _today()
    last = streak["last_activity_date"]
    current = streak["current_streak"]

    if last is None:
        current = 1
    elif last == today:
        pass  # already active today, don't increment
    else:
        try:
            delta = (date.fromisoformat(today) - date.fromisoformat(last)).days
            current = current + 1 if delta == 1 else 1
        except ValueError:
            current = 1

    longest = max(streak["longest_streak"], current)
    total_xp = streak["total_xp"] + xp_delta

    conn.execute(
        """UPDATE learning_streaks
           SET current_streak = ?, longest_streak = ?,
               last_activity_date = ?, total_xp = ?
           WHERE family_id = ? AND child_id = ?""",
        (current, longest, today, total_xp, family_id, child_id),
    )
    return {**streak, "current_streak": current, "longest_streak": longest,
            "last_activity_date": today, "total_xp": total_xp}


@router.get("/api/learning/modules")
async def get_learning_modules(
    language: Optional[str] = Query(default=None, max_length=20),
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        if language:
            lessons = conn.execute(
                "SELECT lesson_id, module FROM learning_lessons WHERE language = ? ORDER BY order_index",
                (language,),
            ).fetchall()
        else:
            lessons = conn.execute(
                "SELECT lesson_id, module FROM learning_lessons ORDER BY order_index"
            ).fetchall()
        progress_rows = conn.execute(
            """SELECT lesson_id, completed, xp_earned FROM learning_progress
               WHERE family_id = ? AND child_id = ?""",
            (family_id, cid),
        ).fetchall()
        streak = _get_or_create_streak(conn, family_id, cid)
        conn.commit()

    progress_map = {r["lesson_id"]: dict(r) for r in progress_rows}
    modules: dict[str, dict] = {}
    for lesson in lessons:
        mod = lesson["module"]
        if mod not in modules:
            meta = MODULE_META.get(mod, {"label": mod, "label_vi": mod, "emoji": "📚", "subject": "en"})
            modules[mod] = {
                "module": mod,
                "label": meta["label"],
                "label_vi": meta["label_vi"],
                "emoji": meta["emoji"],
                "subject": meta.get("subject", "en"),
                "total_lessons": 0,
                "completed_lessons": 0,
                "module_xp": 0,
                "lessons": [],
            }
        p = progress_map.get(lesson["lesson_id"], {})
        modules[mod]["total_lessons"] += 1
        if p.get("completed"):
            modules[mod]["completed_lessons"] += 1
            modules[mod]["module_xp"] += p.get("xp_earned", 0)
        modules[mod]["lessons"].append({
            "lesson_id": lesson["lesson_id"],
            "completed": bool(p.get("completed")),
        })

    return {
        "modules": list(modules.values()),
        "streak": {
            "current": streak["current_streak"],
            "longest": streak["longest_streak"],
            "total_xp": streak["total_xp"],
        },
    }


@router.get("/api/learning/lessons/{lesson_id}")
async def get_lesson(
    lesson_id: str,
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        lesson = conn.execute(
            "SELECT * FROM learning_lessons WHERE lesson_id = ?", (lesson_id,)
        ).fetchone()
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")
        items = conn.execute(
            "SELECT * FROM learning_items WHERE lesson_id = ? ORDER BY order_index",
            (lesson_id,),
        ).fetchall()
        progress = conn.execute(
            """SELECT * FROM learning_progress
               WHERE family_id = ? AND child_id = ? AND lesson_id = ?""",
            (family_id, cid, lesson_id),
        ).fetchone()

    return {
        "lesson": dict(lesson),
        "items": [
            {
                "item_id": r["item_id"],
                "order_index": r["order_index"],
                "question": r["question"],
                "question_vi": r["question_vi"],
                "emoji": r["emoji"],
                "options": json.loads(r["options_json"] or "[]"),
            }
            for r in items
        ],
        "progress": dict(progress) if progress else None,
    }


class SubmitAnswers(BaseModel):
    answers: list[str]
    child_id: str = ""


@router.post("/api/learning/lessons/{lesson_id}/submit")
async def submit_lesson(
    lesson_id: str,
    body: SubmitAnswers,
    current_user: dict = Depends(get_current_user),
):
    family_id = _require_family(current_user)

    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        lesson = conn.execute(
            "SELECT * FROM learning_lessons WHERE lesson_id = ?", (lesson_id,)
        ).fetchone()
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")

        items = conn.execute(
            "SELECT item_id, answer FROM learning_items WHERE lesson_id = ? ORDER BY order_index",
            (lesson_id,),
        ).fetchall()

        answers = body.answers
        correct_map = {}
        score = 0
        for i, item in enumerate(items):
            given = answers[i].strip() if i < len(answers) else ""
            correct = item["answer"].strip()
            is_correct = given.lower() == correct.lower()
            correct_map[item["item_id"]] = {
                "correct": is_correct,
                "given": given,
                "expected": correct,
            }
            if is_correct:
                score += 1

        total = len(items)
        xp_earned = score * 2
        completed = score >= max(1, round(total * 0.8))

        existing = conn.execute(
            """SELECT progress_id, attempts FROM learning_progress
               WHERE family_id = ? AND child_id = ? AND lesson_id = ?""",
            (family_id, cid, lesson_id),
        ).fetchone()

        if existing:
            attempts = existing["attempts"] + 1
            conn.execute(
                """UPDATE learning_progress
                   SET score = ?, xp_earned = MAX(xp_earned, ?), completed = MAX(completed, ?),
                       completed_at = CASE WHEN ? = 1 AND completed = 0 THEN ? ELSE completed_at END,
                       attempts = ?
                   WHERE family_id = ? AND child_id = ? AND lesson_id = ?""",
                (score, xp_earned, 1 if completed else 0,
                 1 if completed else 0, _utc_now(),
                 attempts, family_id, cid, lesson_id),
            )
            xp_earned = xp_earned if not existing else xp_earned
        else:
            attempts = 1
            conn.execute(
                """INSERT INTO learning_progress
                   (progress_id, family_id, child_id, lesson_id, completed, score, xp_earned, completed_at, attempts)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (uuid4().hex, family_id, cid, lesson_id,
                 1 if completed else 0, score, xp_earned,
                 _utc_now() if completed else None, 1),
            )

        streak = _update_streak(conn, family_id, xp_earned, cid)
        conn.commit()

    return {
        "ok": True,
        "score": score,
        "total": total,
        "xp_earned": xp_earned,
        "completed": completed,
        "correct_map": correct_map,
        "streak": {
            "current": streak["current_streak"],
            "total_xp": streak["total_xp"],
        },
    }


@router.get("/api/learning/progress")
async def get_progress(
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        streak = _get_or_create_streak(conn, family_id, cid)
        conn.commit()
        rows = conn.execute(
            """SELECT ll.module, lp.completed, lp.xp_earned
               FROM learning_progress lp
               JOIN learning_lessons ll ON ll.lesson_id = lp.lesson_id
               WHERE lp.family_id = ? AND lp.child_id = ?""",
            (family_id, cid),
        ).fetchall()
        totals = conn.execute(
            "SELECT module, COUNT(*) as cnt FROM learning_lessons GROUP BY module"
        ).fetchall()

    module_totals = {r["module"]: r["cnt"] for r in totals}
    module_progress: dict[str, dict] = {}
    for r in rows:
        mod = r["module"]
        if mod not in module_progress:
            module_progress[mod] = {"completed": 0, "xp": 0,
                                    "total": module_totals.get(mod, 0)}
        if r["completed"]:
            module_progress[mod]["completed"] += 1
        module_progress[mod]["xp"] += r["xp_earned"]

    return {
        "streak": {
            "current": streak["current_streak"],
            "longest": streak["longest_streak"],
            "last_activity_date": streak["last_activity_date"],
            "total_xp": streak["total_xp"],
        },
        "modules": module_progress,
    }


@router.get("/api/learning/streak")
async def get_streak(
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        streak = _get_or_create_streak(conn, family_id, cid)
        conn.commit()
    return {
        "current": streak["current_streak"],
        "longest": streak["longest_streak"],
        "last_activity_date": streak["last_activity_date"],
        "total_xp": streak["total_xp"],
    }


# ── Luyện theo bài (spec 007 US4) — câu hỏi đơn lẻ, chấm từng câu ────────────────
# Giữ đáp án ở server (không trả trong /practice); chỉ lộ khi chấm (/practice/grade).

class PracticeGradeIn(BaseModel):
    question_id: str
    answer: str = ""


@router.get("/api/learning/practice")
async def practice_questions(
    subject: str = Query(..., max_length=40),
    topic: Optional[str] = Query(default=None, max_length=80),
    limit: int = Query(default=10, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
):
    """Câu hỏi luyện theo bài cho 1 môn (family-scoped, chỉ MCQ). KHÔNG trả đáp án."""
    family_id = _require_family(current_user)
    params = [subject, family_id]
    topic_clause = ""
    if topic:
        topic_clause = " AND topic = ?"
        params.append(topic)
    with get_db_connection() as conn:
        rows = conn.execute(
            f"""SELECT question_id, subject, topic, question, question_vi, emoji, options_json
                FROM question_bank
                WHERE subject = ? AND status = 'published' AND question_type = 'mcq'
                  AND (family_id IS NULL OR family_id = ?){topic_clause}
                ORDER BY RANDOM() LIMIT {int(limit)}""",
            tuple(params),
        ).fetchall()
    questions = []
    for r in rows:
        try:
            options = json.loads(r["options_json"] or "[]")
        except Exception:
            options = []
        questions.append({
            "question_id": r["question_id"], "subject": r["subject"], "topic": r["topic"],
            "question": r["question"], "question_vi": r["question_vi"],
            "emoji": r["emoji"], "options": options,
        })
    return {"questions": questions}


@router.get("/api/learning/mistakes")
async def learning_mistakes(
    subject: Optional[str] = Query(default=None, max_length=40),
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    """Sổ lỗi (spec 007 US5): câu trẻ trả lời SAI ở lần GẦN NHẤT (family-scoped, MCQ).
    Suy từ exam_sessions.answers_json × question_bank.answer. KHÔNG trả đáp án.
    child_id: lọc theo bé; rỗng = cả nhà (gồm dữ liệu cũ chưa gắn bé)."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        child_clause = " AND child_id = ?" if cid else ""
        child_params = (cid,) if cid else ()
        sessions = conn.execute(
            f"""SELECT answers_json FROM exam_sessions
               WHERE family_id = ? AND status = 'completed'{child_clause}
               ORDER BY completed_at DESC""",
            (family_id, *child_params),
        ).fetchall()
        latest = {}
        for s in sessions:
            try:
                ans = json.loads(s["answers_json"] or "{}")
            except Exception:
                ans = {}
            for qid, a in ans.items():
                if qid not in latest:  # phiên mới nhất trước → giữ câu trả lời gần nhất
                    latest[qid] = a
        if not latest:
            return {"mistakes": [], "count": 0}
        qids = list(latest.keys())
        ph = ",".join("?" for _ in qids)
        params = qids + [family_id]
        subj_clause = ""
        if subject:
            subj_clause = " AND subject = ?"
            params.append(subject)
        rows = conn.execute(
            f"""SELECT question_id, subject, topic, question, question_vi, emoji, options_json, answer
                FROM question_bank
                WHERE question_id IN ({ph}) AND question_type = 'mcq'
                  AND (family_id IS NULL OR family_id = ?){subj_clause}""",
            tuple(params),
        ).fetchall()
    mistakes = []
    for r in rows:
        given = str(latest.get(r["question_id"], "")).strip()
        if given == (r["answer"] or "").strip():
            continue  # lần gần nhất đã đúng → không còn là lỗi
        try:
            options = json.loads(r["options_json"] or "[]")
        except Exception:
            options = []
        mistakes.append({
            "question_id": r["question_id"], "subject": r["subject"], "topic": r["topic"] or "Khác",
            "question": r["question"], "question_vi": r["question_vi"], "emoji": r["emoji"], "options": options,
        })
    return {"mistakes": mistakes, "count": len(mistakes)}


def _mastery_topics(conn, family_id: str, child_id: str = "", subject: str | None = None) -> dict:
    """Tính mastery theo topic (latest-wins, MCQ). child_id rỗng = cả nhà.
    Dùng chung cho /mastery và /overview."""
    child_clause = " AND child_id = ?" if child_id else ""
    child_params = (child_id,) if child_id else ()
    sessions = conn.execute(
        f"""SELECT answers_json FROM exam_sessions
           WHERE family_id = ? AND status = 'completed'{child_clause}
           ORDER BY completed_at DESC""",
        (family_id, *child_params),
    ).fetchall()
    latest = {}
    for s in sessions:
        try:
            ans = json.loads(s["answers_json"] or "{}")
        except Exception:
            ans = {}
        for qid, a in ans.items():
            if qid not in latest:
                latest[qid] = a
    if not latest:
        return {"topics": [], "overall": 0}
    qids = list(latest.keys())
    ph = ",".join("?" for _ in qids)
    params = qids + [family_id]
    subj_clause = ""
    if subject:
        subj_clause = " AND subject = ?"
        params.append(subject)
    rows = conn.execute(
        f"""SELECT question_id, topic, answer FROM question_bank
            WHERE question_id IN ({ph}) AND question_type = 'mcq'
              AND (family_id IS NULL OR family_id = ?){subj_clause}""",
        tuple(params),
    ).fetchall()
    agg = {}
    for r in rows:
        topic = r["topic"] or "Khác"
        ok = str(latest.get(r["question_id"], "")).strip() == (r["answer"] or "").strip()
        cell = agg.setdefault(topic, [0, 0])  # [correct, total]
        cell[1] += 1
        if ok:
            cell[0] += 1
    topics = [
        {"topic": t, "correct": c, "total": n, "accuracy": round(c / n * 100)}
        for t, (c, n) in agg.items() if n
    ]
    topics.sort(key=lambda x: x["accuracy"])  # yếu trước
    total_q = sum(t["total"] for t in topics)
    total_c = sum(t["correct"] for t in topics)
    overall = round(total_c / total_q * 100) if total_q else 0
    return {"topics": topics, "overall": overall}


@router.get("/api/learning/mastery")
async def learning_mastery(
    subject: Optional[str] = Query(default=None, max_length=40),
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    """Mastery theo chủ đề (spec 007 US6): accuracy 0-100 theo `topic` (latest-wins, MCQ).
    FE map sang band màu+chữ. Trả topics (yếu trước) + overall.
    child_id: lọc theo bé; rỗng = cả nhà (gồm dữ liệu cũ chưa gắn bé)."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        return _mastery_topics(conn, family_id, cid, subject)


@router.get("/api/learning/overview")
async def learning_overview(current_user: dict = Depends(get_current_user)):
    """Tổng quan học tập MỌI BÉ trong nhà (Phase 3 cụm A — tab Theo dõi học tập).
    Tài khoản con chỉ thấy chính mình. Mỗi bé: streak/XP, số đề đã làm, % trung bình,
    3 chủ đề yếu nhất."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        if current_user.get("role") == "child":
            own = resolve_child_id(conn, current_user, None)
            profiles = conn.execute(
                "SELECT child_id, name, avatar, grade FROM child_profiles WHERE family_id = ? AND child_id = ?",
                (family_id, own),
            ).fetchall()
        else:
            profiles = conn.execute(
                "SELECT child_id, name, avatar, grade FROM child_profiles WHERE family_id = ? ORDER BY created_at",
                (family_id,),
            ).fetchall()

        children = []
        for p in profiles:
            cid = p["child_id"]
            streak = _get_or_create_streak(conn, family_id, cid)
            exam = conn.execute(
                """SELECT COUNT(*) AS done,
                          COALESCE(AVG(CASE WHEN max_score > 0
                              THEN score * 100.0 / max_score END), 0) AS avg_percent
                   FROM exam_sessions
                   WHERE family_id = ? AND child_id = ? AND status = 'completed'""",
                (family_id, cid),
            ).fetchone()
            mastery = _mastery_topics(conn, family_id, cid)
            children.append({
                "child_id": cid,
                "name": p["name"],
                "avatar": p["avatar"] or "🧒",
                "grade": p["grade"] or "",
                "streak": streak["current_streak"],
                "total_xp": streak["total_xp"],
                "exams_done": exam["done"] or 0,
                "avg_percent": round(exam["avg_percent"] or 0),
                "weak_topics": mastery["topics"][:3],
            })

        family_exam = conn.execute(
            """SELECT COUNT(*) AS done,
                      COALESCE(AVG(CASE WHEN max_score > 0
                          THEN score * 100.0 / max_score END), 0) AS avg_percent
               FROM exam_sessions WHERE family_id = ? AND status = 'completed'""",
            (family_id,),
        ).fetchone()
        conn.commit()

    return {
        "children": children,
        "family_totals": {
            "exams_done": family_exam["done"] or 0,
            "avg_percent": round(family_exam["avg_percent"] or 0),
        },
    }


# ── Hỏi Bi vì sao sai (spec 007 US7) — LLM Socratic + SafetyFilter ──────────────

class ExplainIn(BaseModel):
    question: str = ""
    child_answer: str = ""
    correct_answer: str = ""


_lh_safety = None


def _lh_safe_text(text: str, fallback: str) -> str:
    """Lọc free-text LLM trước khi tới trẻ. Rỗng/không an toàn → fallback; lỗi filter → trả nguyên."""
    global _lh_safety
    if not text or not text.strip():
        return fallback
    try:
        if _lh_safety is None:
            from src.safety.safety_filter import SafetyFilter
            _lh_safety = SafetyFilter()
        is_safe, clean = _lh_safety.check(text)
        return clean if is_safe else fallback
    except Exception:
        return text


def _lh_is_safe(text: str) -> bool:
    """True nếu đoạn text qua được SafetyFilter (dùng để LOẠI câu xấu khi tách đề). Lỗi filter → coi như an toàn."""
    global _lh_safety
    if not text or not text.strip():
        return True
    try:
        if _lh_safety is None:
            from src.safety.safety_filter import SafetyFilter
            _lh_safety = SafetyFilter()
        is_safe, _ = _lh_safety.check(text)
        return bool(is_safe)
    except Exception:
        return True


def _llm_explain(question: str, child_answer: str, correct_answer: str) -> str:
    fallback = "Con thử đọc kỹ lại câu hỏi và so sánh từng lựa chọn nhé. Con làm được mà!"
    if os.getenv("SKIP_LLM", "").strip().lower() in ("1", "true", "yes"):
        return fallback
    try:
        from src.ai.ai_engine import stream_chat
        sys_ctx = (
            "Bạn là Bi — gia sư thân thiện cho trẻ 5-12 tuổi. Giải thích vì sao câu trả lời của bé "
            "chưa đúng theo kiểu GỢI MỞ (Socratic): đặt câu hỏi dẫn dắt, chỉ hướng suy nghĩ, "
            "TUYỆT ĐỐI không nói thẳng đáp án. Tiếng Việt đơn giản, ấm áp, NGẮN 2-3 câu."
        )
        user_prompt = (
            f"Câu hỏi: {question}\n"
            f"Bé trả lời: {child_answer}\n"
            f"(Đáp án đúng là: {correct_answer} — đừng nói thẳng cho bé)\n"
            "Hãy gợi mở giúp bé tự nhận ra chỗ sai."
        )
        raw = "".join(stream_chat([{"role": "user", "content": user_prompt}], system_context=sys_ctx, role="teacher"))
        return _lh_safe_text((raw or "").strip()[:600] or fallback, fallback)
    except Exception:
        return fallback


@router.post("/api/learning/explain")
async def learning_explain(body: ExplainIn, current_user: dict = Depends(get_current_user)):
    """Hỏi Bi vì sao sai: giải thích Socratic, đã qua SafetyFilter. Không chặn làm bài nếu LLM lỗi."""
    _require_family(current_user)
    explanation = await run_in_threadpool(_llm_explain, body.question, body.child_answer, body.correct_answer)
    return {"explanation": explanation}


@router.post("/api/learning/practice/grade")
async def practice_grade(body: PracticeGradeIn, current_user: dict = Depends(get_current_user)):
    """Chấm 1 câu luyện tập, trả đúng/sai + đáp án đúng + giải thích (family-scoped)."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        row = conn.execute(
            """SELECT answer, explanation FROM question_bank
               WHERE question_id = ? AND (family_id IS NULL OR family_id = ?)""",
            (body.question_id, family_id),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Khong tim thay cau hoi")
    correct_answer = (row["answer"] or "").strip()
    is_correct = body.answer.strip() == correct_answer
    return {
        "correct": is_correct,
        "correct_answer": correct_answer,
        "explanation": row["explanation"] or "",
    }


# ── Tải đề lên: dán/upload văn bản → AI tách câu hỏi (spec 007 R3) ──────────────
# CHỈ tách + lọc an toàn rồi TRẢ VỀ cho phụ huynh xem lại; lưu đề vẫn qua
# /api/learning/exams/custom hiện có (không thêm đường lưu mới, không đổi schema).

class ParseExamIn(BaseModel):
    text: str = ""


def _extract_json_array(raw: str) -> list:
    """Tách JSON array từ output LLM (chịu được rào ```json và chữ thừa quanh nó)."""
    s = (raw or "").strip()
    i, j = s.find("["), s.rfind("]")
    if i == -1 or j == -1 or j < i:
        return []
    try:
        data = json.loads(s[i:j + 1])
        return data if isinstance(data, list) else []
    except Exception:
        return []


def _llm_parse_exam(text: str) -> list:
    """Nhờ LLM tách văn bản đề thành list câu trắc nghiệm JSON. Lỗi/SKIP_LLM → []."""
    text = (text or "").strip()
    if not text or os.getenv("SKIP_LLM", "").strip().lower() in ("1", "true", "yes"):
        return []
    try:
        from src.ai.ai_engine import stream_chat
        sys_ctx = (
            "Bạn là trợ lý trích xuất đề TRẮC NGHIỆM cho trẻ em. Từ văn bản người dùng dán vào, "
            "hãy tách thành các câu hỏi trắc nghiệm. CHỈ trả về một JSON array, KHÔNG kèm lời giải thích. "
            'Mỗi phần tử: {"question": "...", "options": ["...", "..."], "answer": "...", "explanation": "..."}. '
            "options có 2-6 lựa chọn; answer PHẢI trùng đúng một phần tử trong options. "
            "Nếu văn bản đã ghi đáp án thì dùng đáp án đó; nếu không xác định được đáp án thì BỎ câu đó. "
            "explanation ngắn gọn, có thể để trống. Giữ nguyên ngôn ngữ gốc của đề."
        )
        raw = "".join(stream_chat(
            [{"role": "user", "content": text[:8000]}],
            system_context=sys_ctx, role="teacher",
        ))
        return _extract_json_array(raw or "")
    except Exception:
        return []


def clean_parsed_questions(raw_qs: list) -> list:
    """Validate + lọc an toàn list câu do LLM tách (dùng chung parse-text và upload file).
    Giữ câu có: question, ≥2 options, answer nằm trong options, nội dung qua SafetyFilter."""
    out = []
    for q in (raw_qs or [])[:40]:
        if not isinstance(q, dict):
            continue
        question = str(q.get("question", "")).strip()
        options = [str(o).strip() for o in (q.get("options") or []) if str(o).strip()]
        answer = str(q.get("answer", "")).strip()
        explanation = str(q.get("explanation", "")).strip()
        if not question or len(options) < 2 or answer not in options:
            continue
        # Child safety: loại câu có nội dung không an toàn (trước khi tới phụ huynh/trẻ).
        if not _lh_is_safe(" ".join([question, *options, explanation])):
            continue
        out.append({"question": question, "options": options, "answer": answer, "explanation": explanation})
    return out


@router.post("/api/learning/exams/parse-text")
async def parse_exam_text(body: ParseExamIn, current_user: dict = Depends(get_current_user)):
    """Tách đề từ văn bản (dán/upload) → list câu hỏi đã lọc an toàn, để phụ huynh xem lại trước khi lưu."""
    family_id = _require_family(current_user)
    if not (body.text or "").strip():
        raise HTTPException(status_code=400, detail="Chua co noi dung de tach")
    # Quota gói (Phase 3 cụm D): mỗi lượt AI tách tính vào hạn mức tháng.
    from src.api.routers.billing_router import bump_usage, check_quota
    check_quota(family_id, "ai_parse")
    raw_qs = await run_in_threadpool(_llm_parse_exam, body.text)
    bump_usage(family_id, "ai_parse")
    out = clean_parsed_questions(raw_qs)
    return {"questions": out, "count": len(out)}
