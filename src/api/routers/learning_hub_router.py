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
    # Phase 3 cụm F (US14) — 2 môn lộ trình mới user chốt
    "viet_chinhta": {"label": "Chính tả",       "label_vi": "Spelling",     "emoji": "✍️", "subject": "vietnamese"},
    "viet_tuvung":  {"label": "Từ ngữ",         "label_vi": "Vocabulary",   "emoji": "🏷️", "subject": "vietnamese"},
    "logic_quyluat":{"label": "Quy luật",       "label_vi": "Patterns",     "emoji": "🧩", "subject": "logic"},
    "logic_dovui":  {"label": "Đố vui suy luận","label_vi": "Riddles",      "emoji": "💡", "subject": "logic"},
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


# Huy hiệu cột mốc (US11) — key cố định trong code, FE map nhãn/emoji.
BADGE_RULES = (
    ("streak_3", lambda s: s["current_streak"] >= 3),
    ("streak_7", lambda s: s["current_streak"] >= 7),
    ("streak_30", lambda s: s["current_streak"] >= 30),
    ("xp_100", lambda s: s["total_xp"] >= 100),
    ("xp_500", lambda s: s["total_xp"] >= 500),
    ("xp_1000", lambda s: s["total_xp"] >= 1000),
)


def _award_badges(conn, family_id: str, child_id: str, streak: dict) -> list[str]:
    earned = []
    for key, rule in BADGE_RULES:
        if rule(streak):
            cur = conn.execute(
                """INSERT OR IGNORE INTO child_badges (family_id, child_id, badge_key, earned_at)
                   VALUES (?, ?, ?, ?)""",
                (family_id, child_id, key, _utc_now()),
            )
            if cur.rowcount:
                earned.append(key)
    return earned


def _update_streak(conn, family_id: str, xp_delta: int, child_id: str = "") -> dict:
    streak = _get_or_create_streak(conn, family_id, child_id)
    today = _today()
    last = streak["last_activity_date"]
    current = streak["current_streak"]
    freeze = streak.get("freeze_count", 0) or 0

    if last is None:
        current = 1
    elif last == today:
        pass  # already active today, don't increment
    else:
        try:
            delta = (date.fromisoformat(today) - date.fromisoformat(last)).days
            if delta == 1:
                current += 1
            else:
                # US11: đóng băng streak — ngày nghỉ được bù bằng freeze (nếu đủ).
                missed = max(0, delta - 1)
                if 0 < missed <= freeze:
                    freeze -= missed
                    current += 1
                else:
                    current = 1
        except ValueError:
            current = 1

    # Kiếm freeze: mỗi mốc 7 ngày liên tục +1 (tối đa 3).
    if last != today and current > 0 and current % 7 == 0:
        freeze = min(freeze + 1, 3)

    longest = max(streak["longest_streak"], current)
    total_xp = streak["total_xp"] + xp_delta
    xp_today = (streak.get("xp_today", 0) or 0) + xp_delta \
        if streak.get("xp_today_date") == today else xp_delta

    conn.execute(
        """UPDATE learning_streaks
           SET current_streak = ?, longest_streak = ?, last_activity_date = ?,
               total_xp = ?, freeze_count = ?, xp_today = ?, xp_today_date = ?
           WHERE family_id = ? AND child_id = ?""",
        (current, longest, today, total_xp, freeze, xp_today, today, family_id, child_id),
    )
    out = {**streak, "current_streak": current, "longest_streak": longest,
           "last_activity_date": today, "total_xp": total_xp,
           "freeze_count": freeze, "xp_today": xp_today, "xp_today_date": today}
    _award_badges(conn, family_id, child_id, out)
    return out


# ── Ôn tập giãn cách (US12 — SM-2 rút gọn) ──────────────────────────────────────
# Đúng → giãn 1→3→7→16→35 ngày; sai → về 1 ngày (ôn lại ngay hôm sau).
_REVIEW_INTERVALS = (1, 3, 7, 16, 35)


def record_attempt(conn, family_id: str, child_id: str, question_id: str,
                   correct: bool, answer_seconds: float = 0, source: str = "practice") -> None:
    """V2: log từng lượt trả lời kèm THỜI GIAN — phân biệt sai-vì-vội vs sai-vì-khó."""
    conn.execute(
        """INSERT INTO question_attempts
           (family_id, child_id, question_id, correct, answer_seconds, source, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (family_id, child_id, question_id, 1 if correct else 0,
         max(0.0, min(600.0, float(answer_seconds or 0))), source, _utc_now()),
    )


def record_review(conn, family_id: str, child_id: str, question_id: str, correct: bool) -> None:
    """Cập nhật hàng chờ ôn cho 1 câu vừa trả lời (gọi từ practice/grade + exam submit)."""
    from datetime import timedelta
    row = conn.execute(
        """SELECT interval_days, correct_streak FROM review_queue
           WHERE family_id = ? AND child_id = ? AND question_id = ?""",
        (family_id, child_id, question_id),
    ).fetchone()
    streak_ok = (row["correct_streak"] if row else 0)
    if correct:
        streak_ok += 1
        interval = _REVIEW_INTERVALS[min(streak_ok, len(_REVIEW_INTERVALS) - 1)]
    else:
        streak_ok = 0
        interval = 1
    due = (datetime.now(timezone.utc) + timedelta(days=interval)).isoformat()
    conn.execute(
        """INSERT INTO review_queue (family_id, child_id, question_id, due_at, interval_days, correct_streak)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(family_id, child_id, question_id) DO UPDATE SET
             due_at = excluded.due_at, interval_days = excluded.interval_days,
             correct_streak = excluded.correct_streak""",
        (family_id, child_id, question_id, due, interval, streak_ok),
    )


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


def _check_mastery_gate(conn, family_id: str, cid: str, lesson) -> None:
    """V1 mastery gate (kiểu Khan Academy): bật thì chưa xong bài TRƯỚC trong module
    chưa được mở bài sau. 409 kèm tên bài cần hoàn thành."""
    settings = get_method_settings(conn, family_id, cid)
    if not settings.get("mastery_gate"):
        return
    prev = conn.execute(
        """SELECT l.lesson_id, l.title FROM learning_lessons l
           WHERE l.module = ? AND l.order_index < ?
             AND NOT EXISTS (
               SELECT 1 FROM learning_progress p
               WHERE p.family_id = ? AND p.child_id = ? AND p.lesson_id = l.lesson_id
                 AND p.completed = 1
             )
           ORDER BY l.order_index LIMIT 1""",
        (lesson["module"], lesson["order_index"], family_id, cid),
    ).fetchone()
    if prev:
        raise HTTPException(
            status_code=409,
            detail=f"Hoàn thành bài '{prev['title']}' trước đã nhé (chế độ học chắc từng bài)",
        )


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
        _check_mastery_gate(conn, family_id, cid, lesson)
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
        _check_mastery_gate(conn, family_id, cid, lesson)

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
    child_id: str = ""
    answer_seconds: float = 0  # V2: FE đo từ lúc hiện câu tới lúc chọn đáp án


@router.get("/api/learning/practice")
async def practice_questions(
    subject: str = Query(..., max_length=40),
    topic: Optional[str] = Query(default=None, max_length=80),
    limit: int = Query(default=0, ge=0, le=50),
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    """Câu hỏi luyện theo bài cho 1 môn (family-scoped, chỉ MCQ). KHÔNG trả đáp án.
    US12: câu ĐẾN HẠN ôn (review_queue) xếp TRƯỚC nhưng bị CAP theo review_ratio
    của setup cách học (để bé vẫn gặp bài mới). limit=0 → dùng session_size của bé."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        settings = get_method_settings(conn, family_id, cid)
        if limit <= 0:
            limit = settings["session_size"]
        review_cap = max(0, round(limit * settings["review_ratio"] / 100))
        params = [family_id, cid, _utc_now(), subject, family_id]
        topic_clause = ""
        if topic:
            topic_clause = " AND topic = ?"
            params.append(topic)
        rows = conn.execute(
            f"""SELECT q.question_id, q.subject, q.topic, q.question, q.question_vi,
                       q.emoji, q.options_json,
                       CASE WHEN rq.question_id IS NOT NULL THEN 0 ELSE 1 END AS due_rank
                FROM question_bank q
                LEFT JOIN review_queue rq
                  ON rq.question_id = q.question_id AND rq.family_id = ?
                 AND rq.child_id = ? AND rq.due_at <= ?
                WHERE q.subject = ? AND q.status = 'published' AND q.question_type = 'mcq'
                  AND (q.family_id IS NULL OR q.family_id = ?){topic_clause}
                ORDER BY due_rank, RANDOM() LIMIT {int(limit) + 50}""",
            tuple(params),
        ).fetchall()
        # Cap số câu ôn theo review_ratio — phần còn lại là câu mới/random.
        all_due = [r for r in rows if r["due_rank"] == 0]
        new_rows = [r for r in rows if r["due_rank"] == 1]
        picked = all_due[:review_cap] + new_rows
        if len(picked) < int(limit):
            # Không đủ câu mới → bù bằng câu ôn vượt cap (vẫn hơn là phiên thiếu câu).
            picked += all_due[review_cap:]
        rows = picked[:int(limit)]
        if not topic:
            # V3 interleaving (Bjork): trộn round-robin theo chủ đề — không cày 1 dạng liền mạch.
            buckets: dict[str, list] = {}
            for r in rows:
                buckets.setdefault(r["topic"] or "Khác", []).append(r)
            if len(buckets) > 1:
                interleaved = []
                queues = list(buckets.values())
                while any(queues):
                    for q in queues:
                        if q:
                            interleaved.append(q.pop(0))
                rows = interleaved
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
    child_id: str = ""  # persona theo tuổi: chỉnh giọng giải thích theo bé đang học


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


def _llm_explain(question: str, child_answer: str, correct_answer: str, age=None) -> str:
    fallback = "Con thử đọc kỹ lại câu hỏi và so sánh từng lựa chọn nhé. Con làm được mà!"
    if os.getenv("SKIP_LLM", "").strip().lower() in ("1", "true", "yes"):
        return fallback
    try:
        from src.ai.ai_engine import stream_chat
        from src.ai.age_style import age_style_directive
        sys_ctx = (
            "Bạn là Bi — gia sư thân thiện cho trẻ em. Giải thích vì sao câu trả lời của bé "
            "chưa đúng theo kiểu GỢI MỞ (Socratic): đặt câu hỏi dẫn dắt, chỉ hướng suy nghĩ, "
            "TUYỆT ĐỐI không nói thẳng đáp án. Tiếng Việt đơn giản, ấm áp, NGẮN 2-3 câu. "
            "Khen theo growth mindset: khen NỖ LỰC và CÁCH LÀM ('con đã thử cách hay đấy'), "
            "không khen 'thông minh', không chê bé; sai là cơ hội học. "
            + age_style_directive(age)
        ).strip()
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
    """Hỏi Bi vì sao sai: giải thích Socratic, đã qua SafetyFilter. Không chặn làm bài nếu LLM lỗi.
    Persona theo tuổi: giọng giải thích đổi theo tuổi bé (mầm non ↔ teen)."""
    _require_family(current_user)
    age = None
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        if cid:
            from src.ai.age_style import child_age
            age = child_age(conn, cid)
    explanation = await run_in_threadpool(
        _llm_explain, body.question, body.child_answer, body.correct_answer, age
    )
    return {"explanation": explanation}


@router.post("/api/learning/practice/grade")
async def practice_grade(body: PracticeGradeIn, current_user: dict = Depends(get_current_user)):
    """Chấm 1 câu luyện tập, trả đúng/sai + đáp án đúng + giải thích (family-scoped)."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        row = conn.execute(
            """SELECT answer, explanation FROM question_bank
               WHERE question_id = ? AND (family_id IS NULL OR family_id = ?)""",
            (body.question_id, family_id),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Khong tim thay cau hoi")
        correct_answer = (row["answer"] or "").strip()
        is_correct = body.answer.strip() == correct_answer
        record_review(conn, family_id, cid, body.question_id, is_correct)  # US12
        record_attempt(conn, family_id, cid, body.question_id, is_correct,
                       body.answer_seconds, "practice")  # V2
        conn.commit()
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


# ── Gamification (Phase 3 cụm F — spec 007 US11) ────────────────────────────────

@router.get("/api/learning/gamify")
async def get_gamify(
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    """Streak + freeze + mục tiêu ngày + huy hiệu của 1 bé (hoặc chế độ cả nhà '')."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        streak = _get_or_create_streak(conn, family_id, cid)
        badges = conn.execute(
            "SELECT badge_key, earned_at FROM child_badges WHERE family_id = ? AND child_id = ? ORDER BY earned_at",
            (family_id, cid),
        ).fetchall()
        conn.commit()
    today = _today()
    xp_today = streak.get("xp_today", 0) if streak.get("xp_today_date") == today else 0
    goal = streak.get("daily_goal_xp", 20) or 20
    return {
        "current_streak": streak["current_streak"],
        "longest_streak": streak["longest_streak"],
        "freeze_count": streak.get("freeze_count", 0) or 0,
        "daily_goal_xp": goal,
        "xp_today": xp_today,
        "goal_met": xp_today >= goal,
        "total_xp": streak["total_xp"],
        "badges": [dict(b) for b in badges],
    }


class GoalIn(BaseModel):
    daily_goal_xp: int = 20
    child_id: str = ""


@router.put("/api/learning/gamify/goal")
async def set_daily_goal(body: GoalIn, current_user: dict = Depends(get_current_user)):
    """Mục tiêu XP mỗi ngày (US11 — tùy chỉnh, 10-200)."""
    family_id = _require_family(current_user)
    goal = max(10, min(200, int(body.daily_goal_xp)))
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        _get_or_create_streak(conn, family_id, cid)
        conn.execute(
            "UPDATE learning_streaks SET daily_goal_xp = ? WHERE family_id = ? AND child_id = ?",
            (goal, family_id, cid),
        )
        conn.commit()
    return {"ok": True, "daily_goal_xp": goal}


# ── Báo cáo phụ huynh nâng cao (Phase 3 cụm F — spec 007 US13) ─────────────────

@router.get("/api/learning/report")
async def learning_report(
    child_id: Optional[str] = Query(default=None, max_length=64),
    days: int = Query(default=7, ge=1, le=30),
    current_user: dict = Depends(get_current_user),
):
    """Báo cáo N ngày gần nhất: mỗi ngày số đề/câu đúng/phút + bài lộ trình;
    chủ đề mạnh/yếu mã màu (từ mastery)."""
    from datetime import timedelta
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        child_clause = " AND child_id = ?" if cid else ""
        child_params = (cid,) if cid else ()

        start = (datetime.now(timezone.utc) - timedelta(days=days - 1)).date().isoformat()
        exam_rows = conn.execute(
            f"""SELECT substr(completed_at, 1, 10) AS d, COUNT(*) AS exams,
                       COALESCE(SUM(correct_count), 0) AS correct,
                       COALESCE(SUM(total_questions), 0) AS total,
                       COALESCE(SUM(time_spent_seconds), 0) AS seconds
                FROM exam_sessions
                WHERE family_id = ? AND status = 'completed'
                  AND substr(completed_at, 1, 10) >= ?{child_clause}
                GROUP BY d""",
            (family_id, start, *child_params),
        ).fetchall()
        lesson_rows = conn.execute(
            f"""SELECT substr(completed_at, 1, 10) AS d, COUNT(*) AS lessons
                FROM learning_progress
                WHERE family_id = ? AND completed = 1 AND completed_at IS NOT NULL
                  AND substr(completed_at, 1, 10) >= ?{child_clause}
                GROUP BY d""",
            (family_id, start, *child_params),
        ).fetchall()
        mastery = _mastery_topics(conn, family_id, cid)

    exam_map = {r["d"]: dict(r) for r in exam_rows}
    lesson_map = {r["d"]: r["lessons"] for r in lesson_rows}
    out_days = []
    for i in range(days):
        d = (date.fromisoformat(start) + timedelta(days=i)).isoformat()
        e = exam_map.get(d, {})
        out_days.append({
            "date": d,
            "exams": e.get("exams", 0),
            "correct": e.get("correct", 0),
            "total": e.get("total", 0),
            "minutes": round((e.get("seconds", 0) or 0) / 60),
            "lessons": lesson_map.get(d, 0),
        })
    topics = mastery["topics"]
    return {
        "days": out_days,
        "weak_topics": topics[:3],
        "strong_topics": list(reversed(topics[-3:])) if topics else [],
        "overall": mastery["overall"],
    }


class SummaryIn(BaseModel):
    child_id: str = ""


@router.post("/api/learning/report/summary")
async def daily_learning_summary(body: SummaryIn, current_user: dict = Depends(get_current_user)):
    """US13 'Bi tóm tắt ngày học': LLM tóm 1 đoạn thân thiện từ số liệu hôm nay →
    qua SafetyFilter → ghi vào Nhật ký sự kiện (type learning, idempotent theo ngày)."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        child_clause = " AND child_id = ?" if cid else ""
        child_params = (cid,) if cid else ()
        # completed_at lưu UTC → so theo NGÀY UTC (tránh lệch 00:00-07:00 giờ VN)
        today = datetime.now(timezone.utc).date().isoformat()
        stat = conn.execute(
            f"""SELECT COUNT(*) AS exams, COALESCE(SUM(correct_count), 0) AS correct,
                       COALESCE(SUM(total_questions), 0) AS total
                FROM exam_sessions
                WHERE family_id = ? AND status = 'completed'
                  AND substr(completed_at, 1, 10) = ?{child_clause}""",
            (family_id, today, *child_params),
        ).fetchone()
        streak = _get_or_create_streak(conn, family_id, cid)
        child_name = "bé"
        if cid:
            row = conn.execute(
                "SELECT name FROM child_profiles WHERE child_id = ?", (cid,)
            ).fetchone()
            if row:
                child_name = row["name"]
        conn.commit()

    if not stat["exams"] and not (streak.get("xp_today_date") == _today() and streak.get("xp_today")):
        return {"ok": False, "summary": "", "detail": "Hôm nay chưa có hoạt động học để tóm tắt."}

    facts = (
        f"Hôm nay {child_name} làm {stat['exams']} đề, đúng {stat['correct']}/{stat['total']} câu; "
        f"XP hôm nay {streak.get('xp_today', 0)}; chuỗi ngày học {streak['current_streak']} ngày."
    )
    summary = facts  # fallback offline: chính số liệu, không bịa
    if os.getenv("SKIP_LLM", "").strip().lower() not in ("1", "true", "yes"):
        try:
            from src.ai.ai_engine import stream_chat
            raw = "".join(stream_chat(
                [{"role": "user", "content": facts}],
                system_context=(
                    "Bạn là Bi — robot gia sư thân thiện. Viết 2-3 câu tiếng Việt tóm tắt "
                    "ngày học cho PHỤ HUYNH đọc, ấm áp, dựa ĐÚNG số liệu được đưa, không bịa thêm. "
                    "Giọng growth mindset: ghi nhận NỖ LỰC và tiến bộ, không dán nhãn năng lực."
                ),
                role="teacher",
            ))
            if raw.strip():
                summary = _lh_safe_text(raw.strip(), facts)
        except Exception:
            logger.warning("[LearningSummary] LLM lỗi — dùng bản số liệu thô")

    # Ghi vào Nhật ký sự kiện (idempotent theo ngày/bé)
    import_key = f"learning-summary:{family_id}:{cid or 'all'}:{today}"
    with get_db_connection() as conn:
        existed = conn.execute(
            "SELECT db_id FROM events WHERE family_id = ? AND import_key = ?",
            (family_id, import_key),
        ).fetchone()
        if existed:
            conn.execute(
                "UPDATE events SET message = ?, timestamp = ? WHERE db_id = ?",
                (summary, _utc_now(), existed["db_id"]),
            )
        else:
            conn.execute(
                """INSERT INTO events (family_id, event_id, timestamp, type, message,
                                       clip_path, metadata_json, is_read, import_key)
                   VALUES (?, ?, ?, 'learning', ?, NULL, '{}', 0, ?)""",
                (family_id, f"learning-summary-{today}-{cid or 'all'}", _utc_now(),
                 summary, import_key),
            )
        conn.commit()
    return {"ok": True, "summary": summary}


# ── V1 Cách học cá nhân hóa (IDEA_BACKLOG 2026-07-06, user duyệt "làm V1 đi") ────

_STUDY_MODES = ("can_bang", "cham_chac", "thu_thach")
_MODE_DEFAULT_SIZE = {"cham_chac": 5, "can_bang": 10, "thu_thach": 20}


def get_method_settings(conn, family_id: str, child_id: str = "") -> dict:
    """Setup cách học của 1 bé (mặc định an toàn nếu chưa cấu hình)."""
    row = conn.execute(
        "SELECT * FROM learning_method_settings WHERE family_id = ? AND child_id = ?",
        (family_id, child_id),
    ).fetchone()
    if row:
        out = dict(row)
        out["applied_methods"] = json.loads(out.pop("applied_methods_json") or "[]")
        return out
    return {
        "family_id": family_id, "child_id": child_id,
        "session_size": 10, "session_minutes": 15, "review_ratio": 30,
        "mastery_gate": 0, "study_mode": "can_bang", "teach_back_enabled": 1,
        "applied_methods": [],
    }


@router.get("/api/learning/method-settings")
async def method_settings_get(
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        return {"settings": get_method_settings(conn, family_id, cid)}


class MethodSettingsIn(BaseModel):
    child_id: str = ""
    session_size: int | None = None       # 3-50 câu/phiên
    session_minutes: int | None = None    # 5-60 phút (pomodoro trẻ em)
    review_ratio: int | None = None       # 0-100 % câu ôn trong phiên
    mastery_gate: bool | None = None      # chưa xong bài trước chưa mở bài sau
    study_mode: str | None = None         # can_bang | cham_chac | thu_thach
    teach_back_enabled: bool | None = None  # V3: "Con dạy lại Bi" sau câu đúng
    apply_method: str = ""                # key thẻ phương pháp vừa bấm "Áp dụng" (ghi vết)


@router.put("/api/learning/method-settings")
async def method_settings_put(body: MethodSettingsIn, current_user: dict = Depends(get_current_user)):
    """Phụ huynh chỉnh cách học cho bé (con không tự chỉnh — tránh bé tự tắt gate)."""
    family_id = _require_family(current_user)
    if current_user.get("role") == "child":
        raise HTTPException(status_code=403, detail="Cách học do bố mẹ cài đặt")
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        cur = get_method_settings(conn, family_id, cid)
        if body.session_size is not None:
            cur["session_size"] = max(3, min(50, body.session_size))
        if body.session_minutes is not None:
            cur["session_minutes"] = max(5, min(60, body.session_minutes))
        if body.review_ratio is not None:
            cur["review_ratio"] = max(0, min(100, body.review_ratio))
        if body.mastery_gate is not None:
            cur["mastery_gate"] = 1 if body.mastery_gate else 0
        if body.teach_back_enabled is not None:
            cur["teach_back_enabled"] = 1 if body.teach_back_enabled else 0
        if body.study_mode is not None:
            if body.study_mode not in _STUDY_MODES:
                raise HTTPException(status_code=422, detail="study_mode không hợp lệ")
            cur["study_mode"] = body.study_mode
            # Đổi chế độ → gợi ý cỡ phiên tương ứng nếu client không tự đặt
            if body.session_size is None:
                cur["session_size"] = _MODE_DEFAULT_SIZE[body.study_mode]
        applied = list(cur.get("applied_methods") or [])
        if body.apply_method and body.apply_method not in applied:
            applied.append(body.apply_method[:40])
        conn.execute(
            """INSERT INTO learning_method_settings
               (family_id, child_id, session_size, session_minutes, review_ratio,
                mastery_gate, study_mode, teach_back_enabled, applied_methods_json, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(family_id, child_id) DO UPDATE SET
                 session_size = excluded.session_size,
                 session_minutes = excluded.session_minutes,
                 review_ratio = excluded.review_ratio,
                 mastery_gate = excluded.mastery_gate,
                 study_mode = excluded.study_mode,
                 teach_back_enabled = excluded.teach_back_enabled,
                 applied_methods_json = excluded.applied_methods_json,
                 updated_at = excluded.updated_at""",
            (family_id, cid, cur["session_size"], cur["session_minutes"],
             cur["review_ratio"], cur["mastery_gate"], cur["study_mode"],
             cur.get("teach_back_enabled", 1),
             json.dumps(applied, ensure_ascii=False), _utc_now()),
        )
        conn.commit()
        return {"ok": True, "settings": get_method_settings(conn, family_id, cid)}


@router.get("/api/learning/method-advice")
async def method_advice(
    child_id: Optional[str] = Query(default=None, max_length=64),
    current_user: dict = Depends(get_current_user),
):
    """Gợi ý cách học RULE-BASED từ dữ liệu thật của bé (LLM không quyết định gì ở đây).
    Mỗi gợi ý: rule_key + title + detail + method_key (thẻ thư viện liên quan)."""
    family_id = _require_family(current_user)
    advice = []
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, child_id)
        child_clause = " AND child_id = ?" if cid else ""
        child_params = (cid,) if cid else ()

        mastery = _mastery_topics(conn, family_id, cid)
        overall = mastery["overall"]
        topics = mastery["topics"]

        overdue = conn.execute(
            f"""SELECT COUNT(*) AS n FROM review_queue
               WHERE family_id = ? AND due_at <= ?{child_clause}""",
            (family_id, _utc_now(), *child_params),
        ).fetchone()["n"]

        # Sức bền phiên: so accuracy nửa đầu vs nửa sau các đề gần đây (suy từ order_index).
        sessions = conn.execute(
            f"""SELECT answers_json FROM exam_sessions
               WHERE family_id = ? AND status = 'completed'{child_clause}
               ORDER BY completed_at DESC LIMIT 10""",
            (family_id, *child_params),
        ).fetchall()
        first_half = [0, 0]  # [đúng, tổng]
        second_half = [0, 0]
        for s in sessions:
            try:
                ans = json.loads(s["answers_json"] or "{}")
            except Exception:
                continue
            if len(ans) < 6:
                continue
            qids = list(ans.keys())
            rows = conn.execute(
                f"""SELECT question_id, answer FROM question_bank
                    WHERE question_id IN ({','.join('?' for _ in qids)})""",
                tuple(qids),
            ).fetchall()
            answer_map = {r["question_id"]: (r["answer"] or "").strip() for r in rows}
            half = len(qids) // 2
            for i, qid in enumerate(qids):
                if qid not in answer_map:
                    continue
                ok = str(ans[qid]).strip() == answer_map[qid]
                cell = first_half if i < half else second_half
                cell[1] += 1
                if ok:
                    cell[0] += 1

        streak = _get_or_create_streak(conn, family_id, cid)

        # V2: 100 lượt trả lời gần nhất (có thời gian) — phân tích vội/khó + giờ vàng.
        attempts = conn.execute(
            f"""SELECT correct, answer_seconds, created_at FROM question_attempts
               WHERE family_id = ?{child_clause} AND answer_seconds > 0
               ORDER BY id DESC LIMIT 100""",
            (family_id, *child_params),
        ).fetchall()
        feelings = conn.execute(
            f"""SELECT feeling, questions, correct FROM study_sessions
               WHERE family_id = ?{child_clause} AND feeling != ''
               ORDER BY started_at DESC LIMIT 10""",
            (family_id, *child_params),
        ).fetchall()
        conn.commit()

    # V2 rule: sai-vì-vội vs sai-vì-khó (từ thời gian trả lời từng câu)
    fast = [a for a in attempts if a["answer_seconds"] < 5]
    slow = [a for a in attempts if a["answer_seconds"] >= 20]
    if len(fast) >= 10:
        fast_wrong = sum(1 for a in fast if not a["correct"]) / len(fast)
        if fast_wrong >= 0.4:
            advice.append({
                "rule_key": "sai_vi_voi", "method_key": "cham_chac",
                "title": f"{round(fast_wrong*100)}% câu trả lời NHANH (<5 giây) bị sai",
                "detail": "Bé đang vội. Thử luật 'đọc đề 2 lần trước khi chọn' + bật nút "
                          "Bi-đọc-to-đề — chậm 5 giây, đúng thêm rất nhiều.",
            })
    if len(slow) >= 10:
        slow_wrong = sum(1 for a in slow if not a["correct"]) / len(slow)
        if slow_wrong >= 0.5:
            advice.append({
                "rule_key": "sai_vi_kho", "method_key": "cham_chac",
                "title": "Nhiều câu bé nghĩ lâu (>20 giây) vẫn sai",
                "detail": "Đây là sai-vì-khó, không phải bất cẩn — nên lùi về chủ đề nền tảng "
                          "hoặc bật 'Chậm mà chắc', kèm 'Hỏi Bi vì sao' ở từng câu sai.",
            })

    # V2 rule: giờ vàng (giờ có tỷ lệ đúng cao nhất khi đủ dữ liệu ở ≥2 khung giờ)
    by_hour = {}
    for a in attempts:
        try:
            hour = int(a["created_at"][11:13])
        except (ValueError, TypeError, IndexError):
            continue
        bucket = by_hour.setdefault(hour // 3 * 3, [0, 0])  # khung 3 tiếng
        bucket[1] += 1
        if a["correct"]:
            bucket[0] += 1
    strong_buckets = {h: c / n for h, (c, n) in by_hour.items() if n >= 15}
    if len(strong_buckets) >= 2:
        best = max(strong_buckets, key=strong_buckets.get)
        worst = min(strong_buckets, key=strong_buckets.get)
        if strong_buckets[best] - strong_buckets[worst] >= 0.2:
            advice.append({
                "rule_key": "gio_vang", "method_key": "habit_stacking",
                "title": f"Giờ vàng của bé: khoảng {best}h–{best+3}h (UTC)",
                "detail": f"Học khung này bé đúng {round(strong_buckets[best]*100)}%, "
                          f"khung {worst}h chỉ {round(strong_buckets[worst]*100)}% — "
                          "xếp giờ học cố định vào khung tốt sẽ hiệu quả hơn.",
            })

    # V2 rule: cảm nhận sau phiên (bé kêu khó liên tục / kêu dễ mà đúng cao)
    if len(feelings) >= 3:
        kho = sum(1 for f in feelings if f["feeling"] == "kho")
        de = sum(1 for f in feelings if f["feeling"] == "de")
        if kho >= len(feelings) * 0.6:
            advice.append({
                "rule_key": "be_keu_kho", "method_key": "cham_chac",
                "title": "Bé thấy 'khó' ở phần lớn phiên gần đây",
                "detail": "Cảm giác quá tải làm mất động lực — giảm số câu/phiên, hạ độ khó "
                          "một nấc và khen nỗ lực nhiều hơn trong 1-2 tuần.",
            })
        elif de >= len(feelings) * 0.6 and overall >= 85:
            advice.append({
                "rule_key": "be_keu_de", "method_key": "deliberate_practice",
                "title": "Bé thấy 'dễ' và đúng rất cao",
                "detail": "Đã đến lúc nâng thử thách — tăng độ khó hoặc sang chủ đề mới "
                          "để giữ hứng thú.",
            })

    if overdue >= 5:
        advice.append({
            "rule_key": "on_giaon_cach", "method_key": "spaced_repetition",
            "title": f"Có {overdue} câu đến hạn ôn lại",
            "detail": "Trí nhớ rơi nhanh nếu không ôn đúng lúc (đường quên Ebbinghaus). "
                      "Mở Luyện theo bài — các câu đến hạn đã được xếp lên đầu.",
        })
    if first_half[1] >= 10 and second_half[1] >= 10:
        acc1 = first_half[0] / first_half[1]
        acc2 = second_half[0] / second_half[1]
        if acc1 - acc2 >= 0.2:
            advice.append({
                "rule_key": "suc_ben_phien", "method_key": "pomodoro",
                "title": "Cuối phiên bé đuối sức rõ rệt",
                "detail": f"Nửa đầu phiên đúng {round(acc1*100)}%, nửa sau còn {round(acc2*100)}%. "
                          "Thử phiên NGẮN hơn + nghỉ giữa chừng kiểu Pomodoro trẻ em (10–15 phút).",
            })
    if topics and overall >= 90:
        advice.append({
            "rule_key": "tang_do_kho", "method_key": "deliberate_practice",
            "title": f"Bé đang đúng {overall}% — hơi dễ rồi",
            "detail": "Học hiệu quả nhất khi đúng khoảng 80–85%. Thử chế độ 'Thử thách' "
                      "hoặc đề khó hơn để bé luyện ở rìa năng lực (deliberate practice).",
        })
    if topics and overall < 60:
        advice.append({
            "rule_key": "cham_ma_chac", "method_key": "cham_chac",
            "title": f"Tỷ lệ đúng đang {overall}% — nên chậm lại",
            "detail": "Bật chế độ 'Chậm mà chắc': phiên 5 câu, đọc kỹ giải thích từng câu, "
                      "dùng nút Bi-đọc-đề. Vững rồi mới tăng tốc.",
        })
    if topics and topics[0]["accuracy"] < 60:
        weak = topics[0]
        advice.append({
            "rule_key": "chu_de_yeu", "method_key": "deliberate_practice",
            "title": f"Chủ đề yếu nhất: {weak['topic']} ({weak['accuracy']}%)",
            "detail": "Luyện tập có chủ đích: tập trung đúng chủ đề này vài phiên ngắn, "
                      "kèm 'Hỏi Bi vì sao' ở mỗi câu sai, thay vì luyện tràn lan.",
        })
    if streak["longest_streak"] >= 3 and streak["current_streak"] == 0:
        advice.append({
            "rule_key": "thoi_quen", "method_key": "habit_stacking",
            "title": "Chuỗi ngày học hay bị đứt",
            "detail": "Gắn giờ học vào một thói quen sẵn có (VD: sau bữa tối 10 phút) — "
                      "thói quen nhỏ đều đặn thắng phiên dài thất thường (Atomic Habits).",
        })
    if not advice:
        advice.append({
            "rule_key": "on_dinh", "method_key": "",
            "title": "Nhịp học đang ổn 👍",
            "detail": "Chưa có gì cần chỉnh — duy trì đều đặn và giữ mục tiêu XP mỗi ngày là tốt nhất.",
        })
    return {"advice": advice}


# ── V2 Cách học: mốc phiên + cảm nhận + Bi trao đổi tuần ────────────────────────

class StudySessionStartIn(BaseModel):
    child_id: str = ""
    kind: str = "practice"
    subject: str = ""


@router.post("/api/learning/study-sessions")
async def start_study_session(body: StudySessionStartIn, current_user: dict = Depends(get_current_user)):
    """Mốc BẮT ĐẦU phiên luyện (V2 — đo độ dài phiên + giờ học thực tế)."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        session_id = uuid4().hex
        conn.execute(
            """INSERT INTO study_sessions (session_id, family_id, child_id, kind, subject, started_at)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (session_id, family_id, cid, body.kind[:20] or "practice",
             body.subject[:40], _utc_now()),
        )
        conn.commit()
    return {"ok": True, "session_id": session_id}


class StudySessionEndIn(BaseModel):
    questions: int = 0
    correct: int = 0
    feeling: str = ""  # de | vua | kho | '' (cảm nhận sau phiên — tín hiệu V2)


@router.put("/api/learning/study-sessions/{session_id}")
async def end_study_session(
    session_id: str,
    body: StudySessionEndIn,
    current_user: dict = Depends(get_current_user),
):
    """Mốc KẾT THÚC phiên + cảm nhận của bé (dễ/vừa/khó)."""
    family_id = _require_family(current_user)
    feeling = body.feeling if body.feeling in ("de", "vua", "kho", "") else ""
    with get_db_connection() as conn:
        n = conn.execute(
            """UPDATE study_sessions
               SET ended_at = ?, questions = ?, correct = ?, feeling = ?
               WHERE session_id = ? AND family_id = ?""",
            (_utc_now(), max(0, body.questions), max(0, body.correct), feeling,
             session_id, family_id),
        ).rowcount
        conn.commit()
    if not n:
        raise HTTPException(status_code=404, detail="Không tìm thấy phiên học")
    return {"ok": True}


class WeeklyCoachIn(BaseModel):
    child_id: str = ""


@router.post("/api/learning/report/weekly-coach")
async def weekly_coach(body: WeeklyCoachIn, current_user: dict = Depends(get_current_user)):
    """V2 'Bi trao đổi cách học' hàng tuần: gom báo cáo 7 ngày + gợi ý rule-based →
    LLM viết 3-5 câu cho PHỤ HUYNH (offline fallback = ghép gợi ý thô, không bịa) →
    SafetyFilter → ghi Nhật ký sự kiện idempotent theo TUẦN ISO."""
    family_id = _require_family(current_user)
    if current_user.get("role") == "child":
        raise HTTPException(status_code=403, detail="Mục trao đổi dành cho bố mẹ")
    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        child_name = "bé"
        if cid:
            row = conn.execute(
                "SELECT name FROM child_profiles WHERE child_id = ?", (cid,)
            ).fetchone()
            if row:
                child_name = row["name"]

    report = await learning_report(child_id=cid or None, days=7, current_user=current_user)
    advice_res = await method_advice(child_id=cid or None, current_user=current_user)
    advice = advice_res["advice"]

    total_q = sum(d["total"] for d in report["days"])
    total_c = sum(d["correct"] for d in report["days"])
    total_lessons = sum(d["lessons"] for d in report["days"])
    active_days = sum(1 for d in report["days"] if d["total"] or d["lessons"])
    if not total_q and not total_lessons:
        return {"ok": False, "message": "", "detail": "Tuần này chưa có hoạt động học để trao đổi."}

    facts = (
        f"Tuần qua {child_name}: học {active_days}/7 ngày, {total_lessons} bài lộ trình, "
        f"{total_q} câu (đúng {total_c}). "
        + " ".join(f"Gợi ý: {a['title']} — {a['detail']}" for a in advice[:2])
    )
    message = facts  # offline: chính gợi ý rule-based, không bịa
    if os.getenv("SKIP_LLM", "").strip().lower() not in ("1", "true", "yes"):
        try:
            from src.ai.ai_engine import stream_chat
            raw = "".join(stream_chat(
                [{"role": "user", "content": facts}],
                system_context=(
                    "Bạn là Bi — robot gia sư. Viết 3-5 câu tiếng Việt TRAO ĐỔI CÁCH HỌC với "
                    "PHỤ HUYNH: tóm tình hình tuần + diễn đạt lại các gợi ý được đưa thành lời "
                    "khuyên cụ thể, ấm áp. Dựa ĐÚNG dữ liệu, không bịa. Growth mindset: ghi nhận "
                    "nỗ lực, không dán nhãn năng lực của bé."
                ),
                role="teacher",
            ))
            if raw.strip():
                message = _lh_safe_text(raw.strip(), facts)
        except Exception:
            logger.warning("[WeeklyCoach] LLM lỗi — dùng bản gợi ý thô")

    week_key = datetime.now(timezone.utc).strftime("%G-W%V")
    import_key = f"weekly-coach:{family_id}:{cid or 'all'}:{week_key}"
    with get_db_connection() as conn:
        existed = conn.execute(
            "SELECT db_id FROM events WHERE family_id = ? AND import_key = ?",
            (family_id, import_key),
        ).fetchone()
        if existed:
            conn.execute(
                "UPDATE events SET message = ?, timestamp = ? WHERE db_id = ?",
                (message, _utc_now(), existed["db_id"]),
            )
        else:
            conn.execute(
                """INSERT INTO events (family_id, event_id, timestamp, type, message,
                                       clip_path, metadata_json, is_read, import_key)
                   VALUES (?, ?, ?, 'learning', ?, NULL, '{}', 0, ?)""",
                (family_id, f"weekly-coach-{week_key}-{cid or 'all'}", _utc_now(),
                 message, import_key),
            )
        conn.commit()
    return {"ok": True, "message": message}


# ── V3 "Con dạy lại Bi" (Feynman/teach-back — protégé effect) ───────────────────

class TeachBackIn(BaseModel):
    question_id: str = ""
    explanation: str = ""
    child_id: str = ""


@router.post("/api/learning/teach-back")
async def teach_back(body: TeachBackIn, current_user: dict = Depends(get_current_user)):
    """Bé giảng lại cách giải cho Bi (gõ hoặc nói qua Web Speech phía FE).
    Bi phản hồi NHẸ NHÀNG kiểu growth mindset (không chấm điểm gắt), +2 XP khích lệ.
    Offline → lời cảm ơn cố định, không bịa nhận xét."""
    family_id = _require_family(current_user)
    explanation = (body.explanation or "").strip()
    if not explanation or len(explanation) < 5:
        raise HTTPException(status_code=422, detail="Con nói/gõ cho Bi một vài câu nhé")
    if len(explanation) > 1500:
        explanation = explanation[:1500]

    with get_db_connection() as conn:
        cid = resolve_child_id(conn, current_user, body.child_id)
        q = conn.execute(
            """SELECT question, answer, explanation FROM question_bank
               WHERE question_id = ? AND (family_id IS NULL OR family_id = ?)""",
            (body.question_id, family_id),
        ).fetchone()
        from src.ai.age_style import age_style_directive, child_age
        tb_age = child_age(conn, cid) if cid else None
    if not q:
        raise HTTPException(status_code=404, detail="Không tìm thấy câu hỏi")

    fallback = (
        "Cảm ơn con đã giảng cho Bi nghe! Tự giải thích được bằng lời của mình "
        "là cách học của những bạn học sâu nhất đó. 💜"
    )
    feedback = fallback
    if os.getenv("SKIP_LLM", "").strip().lower() not in ("1", "true", "yes"):
        try:
            from src.ai.ai_engine import stream_chat
            raw = "".join(stream_chat(
                [{"role": "user", "content": (
                    f"Câu hỏi: {q['question']}\nĐáp án đúng: {q['answer']}\n"
                    f"Bé vừa GIẢNG LẠI cho Bi: \"{explanation}\""
                )}],
                system_context=(
                    "Bạn là Bi — robot bạn học GIẢ VỜ CHƯA HIỂU để bé dạy lại (kỹ thuật Feynman). "
                    "Phản hồi 2-3 câu tiếng Việt: cảm ơn + khen CÁCH GIẢI THÍCH/nỗ lực của bé "
                    "(growth mindset, không khen 'thông minh'); nếu lời giảng thiếu/kẹt ý chính "
                    "thì hỏi lại MỘT câu gợi mở dễ thương, không chê, không giảng bài dài. "
                    + age_style_directive(tb_age)
                ).strip(),
                role="teacher",
            ))
            if raw.strip():
                feedback = _lh_safe_text(raw.strip()[:500], fallback)
        except Exception:
            logger.warning("[TeachBack] LLM lỗi — dùng lời cảm ơn cố định")

    with get_db_connection() as conn:
        conn.execute(
            """INSERT INTO teach_backs (family_id, child_id, question_id, explanation, feedback, created_at)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (family_id, cid, body.question_id, explanation, feedback, _utc_now()),
        )
        streak = _update_streak(conn, family_id, 2, cid)  # +2 XP khích lệ dạy lại
        conn.commit()
    return {"ok": True, "feedback": feedback, "xp_earned": 2, "total_xp": streak["total_xp"]}
