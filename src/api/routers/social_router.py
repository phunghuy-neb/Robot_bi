"""
social_router.py — Phase 3 cụm C (PLAN_BACKEND_PHASE3): kết bạn + chat + chia sẻ đề
giữa PHỤ HUYNH các gia đình (mọi nhà cùng 1 server trung tâm — user chốt 2026-07-05).

AN TOÀN TRẺ EM: tài khoản role 'child' bị 403 TOÀN BỘ nhóm API này (server enforce).
Đề chia sẻ = COPY sang kho gia đình nhận (độc lập, sửa/xóa tự do — không ảnh hưởng gốc).
Realtime: đẩy tín hiệu 'friend_message' (KHÔNG kèm nội dung chat) qua WS notifier
family-scoped sẵn có; FE đang mở màn chat thì fetch tin mới, rớt WS tự fallback polling.

GET  /api/friends                          — bạn bè + lời mời đến/đi
POST /api/friends/request {username}       — mời kết bạn (username chính xác, khác gia đình)
POST /api/friends/{id}/accept|/decline|/block · DELETE /api/friends/{id}
GET  /api/friends/{id}/messages?after_id=  — tin nhắn (đánh dấu đã đọc)
POST /api/friends/{id}/messages {body}     — gửi text (cap 2000 ký tự)
POST /api/friends/{id}/share-exam {paper_id} — copy đề sang nhà bạn + message exam_share
POST /api/learning/exams/{paper_id}/share-link · DELETE — link /de/{token} share ra ngoài
GET  /api/exam-share/{token}               — preview đề từ link
POST /api/exam-share/{token}/claim         — nhận đề về gia đình mình (copy)
"""

import json
import logging
import secrets
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

import src.infrastructure.sessions.state as _state
from src.infrastructure.auth.auth import get_current_user
from src.infrastructure.database.db import get_db_connection
from src.api.routers.conversation_router import _require_family

logger = logging.getLogger(__name__)
router = APIRouter()

_MAX_MSG_LEN = 2000


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _require_adult(current_user: dict) -> tuple[str, str]:
    """Social CHỈ cho người lớn — con 403 (nguyên tắc an toàn trẻ em, user chốt)."""
    family_id = _require_family(current_user)
    if current_user.get("role") == "child":
        raise HTTPException(status_code=403, detail="Tính năng dành cho bố mẹ")
    return str(current_user["user_id"]), family_id


def _pair(u1: str, u2: str) -> tuple[str, str]:
    return (u1, u2) if u1 <= u2 else (u2, u1)


def _load_friendship(conn, friendship_id: int, user_id: str):
    row = conn.execute(
        "SELECT * FROM friendships WHERE id = ?", (friendship_id,)
    ).fetchone()
    if not row or user_id not in (row["user_lo"], row["user_hi"]):
        raise HTTPException(status_code=404, detail="Không tìm thấy kết bạn")
    return row


def _friend_of(row, user_id: str) -> str:
    return row["user_hi"] if row["user_lo"] == user_id else row["user_lo"]


def _user_brief(conn, user_id: str) -> dict:
    u = conn.execute(
        "SELECT user_id, username, family_name FROM users WHERE user_id = ?", (user_id,)
    ).fetchone()
    if not u:
        return {"user_id": user_id, "username": "(đã xóa)", "family_display": ""}
    fam = conn.execute(
        "SELECT display_name FROM families WHERE family_id = ?", (u["family_name"],)
    ).fetchone()
    return {
        "user_id": u["user_id"],
        "username": u["username"],
        "family_display": (fam["display_name"] if fam else u["family_name"]) or u["family_name"],
    }


async def _ws_signal(conn, to_user_id: str, payload: dict) -> None:
    """Đẩy TÍN HIỆU (không nội dung chat) tới family WS của người nhận. Lỗi thì bỏ qua."""
    try:
        row = conn.execute(
            "SELECT family_name FROM users WHERE user_id = ?", (to_user_id,)
        ).fetchone()
        if row and row["family_name"]:
            await _state._ws_manager.broadcast(
                {**payload, "family_id": row["family_name"]}, family_id=row["family_name"]
            )
    except Exception:
        logger.debug("[Social] WS signal lỗi (bỏ qua)")


# ── Kết bạn ─────────────────────────────────────────────────────────────────────

@router.get("/api/friends")
async def list_friends(current_user: dict = Depends(get_current_user)):
    user_id, _ = _require_adult(current_user)
    with get_db_connection() as conn:
        rows = conn.execute(
            """SELECT * FROM friendships
               WHERE (user_lo = ? OR user_hi = ?) AND status != 'blocked'
               ORDER BY created_at DESC""",
            (user_id, user_id),
        ).fetchall()
        friends, incoming, outgoing = [], [], []
        for r in rows:
            other = _user_brief(conn, _friend_of(r, user_id))
            unread = conn.execute(
                """SELECT COUNT(*) AS n FROM friend_messages
                   WHERE friendship_id = ? AND sender_user_id != ? AND is_read = 0""",
                (r["id"], user_id),
            ).fetchone()["n"]
            item = {"friendship_id": r["id"], "status": r["status"], "unread": unread, **other}
            if r["status"] == "accepted":
                friends.append(item)
            elif r["requester_user_id"] == user_id:
                outgoing.append(item)
            else:
                incoming.append(item)
    return {"friends": friends, "incoming": incoming, "outgoing": outgoing}


class FriendRequestIn(BaseModel):
    username: str = Field(..., min_length=1, max_length=80)


@router.post("/api/friends/request")
async def send_friend_request(body: FriendRequestIn, current_user: dict = Depends(get_current_user)):
    """Mời kết bạn theo USERNAME CHÍNH XÁC (không có list user toàn hệ thống)."""
    user_id, family_id = _require_adult(current_user)
    with get_db_connection() as conn:
        target = conn.execute(
            "SELECT user_id, family_name, role, is_active FROM users WHERE username = ?",
            (body.username.strip(),),
        ).fetchone()
        # Trả lời chung chung để không dò được username tồn tại hay không.
        generic_404 = HTTPException(
            status_code=404, detail="Không tìm thấy tài khoản phụ huynh với username này"
        )
        if not target or not target["is_active"] or target["role"] == "child":
            raise generic_404
        target_id = str(target["user_id"])  # users.user_id là INTEGER, JWT sub là str
        if target_id == user_id:
            raise HTTPException(status_code=422, detail="Không thể tự kết bạn với chính mình")
        if target["family_name"] == family_id:
            raise HTTPException(status_code=422, detail="Người này đã trong gia đình bạn — kho đề dùng chung sẵn rồi")

        lo, hi = _pair(user_id, target_id)
        existing = conn.execute(
            "SELECT * FROM friendships WHERE user_lo = ? AND user_hi = ?", (lo, hi)
        ).fetchone()
        if existing:
            if existing["status"] == "accepted":
                raise HTTPException(status_code=409, detail="Hai bạn đã là bạn bè")
            if existing["status"] == "blocked":
                raise generic_404  # không lộ việc bị chặn
            if existing["requester_user_id"] != user_id:
                # Người kia đã mời mình trước → chấp nhận luôn.
                conn.execute(
                    "UPDATE friendships SET status = 'accepted', responded_at = ? WHERE id = ?",
                    (_utc_now(), existing["id"]),
                )
                conn.commit()
                await _ws_signal(conn, target_id, {"type": "friend_update"})
                return {"ok": True, "status": "accepted", "friendship_id": existing["id"]}
            raise HTTPException(status_code=409, detail="Đã gửi lời mời trước đó — chờ bạn ấy trả lời")

        cur = conn.execute(
            """INSERT INTO friendships (user_lo, user_hi, requester_user_id, status, created_at)
               VALUES (?, ?, ?, 'pending', ?)""",
            (lo, hi, user_id, _utc_now()),
        )
        conn.commit()
        await _ws_signal(conn, target_id, {"type": "friend_update"})
    return {"ok": True, "status": "pending", "friendship_id": cur.lastrowid}


@router.post("/api/friends/{friendship_id}/accept")
async def accept_friend(friendship_id: int, current_user: dict = Depends(get_current_user)):
    user_id, _ = _require_adult(current_user)
    with get_db_connection() as conn:
        row = _load_friendship(conn, friendship_id, user_id)
        if row["status"] != "pending" or row["requester_user_id"] == user_id:
            raise HTTPException(status_code=409, detail="Lời mời không ở trạng thái chờ bạn trả lời")
        conn.execute(
            "UPDATE friendships SET status = 'accepted', responded_at = ? WHERE id = ?",
            (_utc_now(), friendship_id),
        )
        conn.commit()
        await _ws_signal(conn, _friend_of(row, user_id), {"type": "friend_update"})
    return {"ok": True}


@router.post("/api/friends/{friendship_id}/decline")
async def decline_friend(friendship_id: int, current_user: dict = Depends(get_current_user)):
    user_id, _ = _require_adult(current_user)
    with get_db_connection() as conn:
        row = _load_friendship(conn, friendship_id, user_id)
        if row["status"] != "pending":
            raise HTTPException(status_code=409, detail="Lời mời không còn hiệu lực")
        conn.execute("DELETE FROM friendships WHERE id = ?", (friendship_id,))
        conn.commit()
    return {"ok": True}


@router.post("/api/friends/{friendship_id}/block")
async def block_friend(friendship_id: int, current_user: dict = Depends(get_current_user)):
    user_id, _ = _require_adult(current_user)
    with get_db_connection() as conn:
        _load_friendship(conn, friendship_id, user_id)
        conn.execute(
            "UPDATE friendships SET status = 'blocked', responded_at = ? WHERE id = ?",
            (_utc_now(), friendship_id),
        )
        conn.commit()
    return {"ok": True}


@router.delete("/api/friends/{friendship_id}")
async def unfriend(friendship_id: int, current_user: dict = Depends(get_current_user)):
    user_id, _ = _require_adult(current_user)
    with get_db_connection() as conn:
        _load_friendship(conn, friendship_id, user_id)
        conn.execute("DELETE FROM friendships WHERE id = ?", (friendship_id,))
        conn.commit()
    return {"ok": True}


# ── Chat 1-1 ────────────────────────────────────────────────────────────────────

@router.get("/api/friends/{friendship_id}/messages")
async def get_messages(
    friendship_id: int,
    after_id: int = Query(default=0, ge=0),
    current_user: dict = Depends(get_current_user),
):
    user_id, _ = _require_adult(current_user)
    with get_db_connection() as conn:
        row = _load_friendship(conn, friendship_id, user_id)
        if row["status"] != "accepted":
            raise HTTPException(status_code=409, detail="Chưa là bạn bè")
        msgs = conn.execute(
            """SELECT id, sender_user_id, kind, body, paper_id, created_at
               FROM friend_messages
               WHERE friendship_id = ? AND id > ?
               ORDER BY id LIMIT 200""",
            (friendship_id, after_id),
        ).fetchall()
        conn.execute(
            "UPDATE friend_messages SET is_read = 1 WHERE friendship_id = ? AND sender_user_id != ?",
            (friendship_id, user_id),
        )
        conn.commit()
    return {
        "messages": [
            {**dict(m), "mine": m["sender_user_id"] == user_id} for m in msgs
        ]
    }


class MessageIn(BaseModel):
    body: str = Field(..., min_length=1, max_length=_MAX_MSG_LEN)


@router.post("/api/friends/{friendship_id}/messages")
async def send_message(
    friendship_id: int,
    body: MessageIn,
    current_user: dict = Depends(get_current_user),
):
    user_id, _ = _require_adult(current_user)
    with get_db_connection() as conn:
        row = _load_friendship(conn, friendship_id, user_id)
        if row["status"] != "accepted":
            raise HTTPException(status_code=409, detail="Chưa là bạn bè")
        cur = conn.execute(
            """INSERT INTO friend_messages (friendship_id, sender_user_id, kind, body, created_at)
               VALUES (?, ?, 'text', ?, ?)""",
            (friendship_id, user_id, body.body.strip(), _utc_now()),
        )
        conn.commit()
        sender = _user_brief(conn, user_id)
        # Tín hiệu realtime — KHÔNG kèm nội dung (family WS có thể có tài khoản con).
        await _ws_signal(conn, _friend_of(row, user_id), {
            "type": "friend_message",
            "friendship_id": friendship_id,
            "from_username": sender["username"],
        })
    return {"ok": True, "message_id": cur.lastrowid}


# ── Chia sẻ đề (copy semantics) ─────────────────────────────────────────────────

def copy_paper_to_family(conn, paper_id: str, target_family: str) -> str:
    """Copy đề (paper + câu family-owned) sang gia đình nhận, source='shared'.
    Câu GLOBAL (family_id NULL) tham chiếu trực tiếp, không nhân bản."""
    paper = conn.execute(
        "SELECT * FROM exam_papers WHERE paper_id = ? AND status = 'published'", (paper_id,)
    ).fetchone()
    if not paper:
        raise HTTPException(status_code=404, detail="Đề không tồn tại")
    now = _utc_now()
    new_paper_id = f"shared_{target_family}_{uuid4().hex[:10]}"
    conn.execute(
        """INSERT INTO exam_papers
           (paper_id, title, subject, track, comp_level, skill, level, age_group,
            duration_minutes, total_questions, pass_percent, school_year, source,
            status, family_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'custom', 'published', ?, ?, ?)""",
        (new_paper_id, paper["title"], paper["subject"], paper["track"],
         paper["comp_level"], paper["skill"], paper["level"], paper["age_group"],
         paper["duration_minutes"], paper["total_questions"], paper["pass_percent"],
         paper["school_year"], target_family, now, now),
    )
    rows = conn.execute(
        """SELECT q.*, pq.order_index, pq.points
           FROM exam_paper_questions pq JOIN question_bank q ON q.question_id = pq.question_id
           WHERE pq.paper_id = ? ORDER BY pq.order_index""",
        (paper_id,),
    ).fetchall()
    for r in rows:
        qid = r["question_id"]
        if r["family_id"] is not None:  # câu của gia đình gốc → nhân bản cho nhà nhận
            qid = uuid4().hex
            conn.execute(
                """INSERT INTO question_bank
                   (question_id, subject, topic, age_group, track, skill, level, difficulty,
                    question_type, question, question_vi, emoji, options_json, answer,
                    explanation, school_year, source, is_ai_generated, status, family_id,
                    created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'custom', ?, 'published', ?, ?, ?)""",
                (qid, r["subject"], r["topic"], r["age_group"], r["track"], r["skill"],
                 r["level"], r["difficulty"], r["question_type"], r["question"],
                 r["question_vi"], r["emoji"], r["options_json"], r["answer"],
                 r["explanation"], r["school_year"], r["is_ai_generated"],
                 target_family, now, now),
            )
        conn.execute(
            "INSERT INTO exam_paper_questions (paper_id, question_id, order_index, points) VALUES (?, ?, ?, ?)",
            (new_paper_id, qid, r["order_index"], r["points"]),
        )
    return new_paper_id


class ShareExamIn(BaseModel):
    paper_id: str = Field(..., min_length=1, max_length=80)


@router.post("/api/friends/{friendship_id}/share-exam")
async def share_exam(
    friendship_id: int,
    body: ShareExamIn,
    current_user: dict = Depends(get_current_user),
):
    """Gửi đề cho bạn: COPY vào kho gia đình bạn + 1 tin nhắn exam_share trong chat."""
    user_id, family_id = _require_adult(current_user)
    with get_db_connection() as conn:
        row = _load_friendship(conn, friendship_id, user_id)
        if row["status"] != "accepted":
            raise HTTPException(status_code=409, detail="Chưa là bạn bè")
        paper = conn.execute(
            "SELECT title, family_id FROM exam_papers WHERE paper_id = ?", (body.paper_id,)
        ).fetchone()
        if not paper or paper["family_id"] != family_id:
            raise HTTPException(status_code=404, detail="Đề không thuộc gia đình bạn")
        friend_id = _friend_of(row, user_id)
        friend = conn.execute(
            "SELECT family_name FROM users WHERE user_id = ?", (friend_id,)
        ).fetchone()
        if not friend:
            raise HTTPException(status_code=404, detail="Tài khoản bạn không còn")
        new_paper_id = copy_paper_to_family(conn, body.paper_id, friend["family_name"])
        conn.execute(
            """INSERT INTO friend_messages (friendship_id, sender_user_id, kind, body, paper_id, created_at)
               VALUES (?, ?, 'exam_share', ?, ?, ?)""",
            (friendship_id, user_id, f"Đã gửi đề: {paper['title']}", new_paper_id, _utc_now()),
        )
        conn.commit()
        sender = _user_brief(conn, user_id)
        await _ws_signal(conn, friend_id, {
            "type": "friend_message",
            "friendship_id": friendship_id,
            "from_username": sender["username"],
        })
    return {"ok": True, "copied_paper_id": new_paper_id}


# ── Share link ra ngoài hệ thống ───────────────────────────────────────────────

@router.post("/api/learning/exams/{paper_id}/share-link")
async def create_share_link(paper_id: str, current_user: dict = Depends(get_current_user)):
    """Link /de/{token} gửi qua FB/Zalo/Telegram… — người nhận đăng nhập và bấm Nhận đề."""
    user_id, family_id = _require_adult(current_user)
    with get_db_connection() as conn:
        paper = conn.execute(
            "SELECT family_id FROM exam_papers WHERE paper_id = ?", (paper_id,)
        ).fetchone()
        if not paper or paper["family_id"] != family_id:
            raise HTTPException(status_code=404, detail="Đề không thuộc gia đình bạn")
        # 1 link sống/đề — tạo mới thu hồi link cũ.
        conn.execute(
            "UPDATE exam_share_links SET revoked = 1 WHERE paper_id = ? AND owner_family_id = ?",
            (paper_id, family_id),
        )
        token = secrets.token_urlsafe(12)
        conn.execute(
            """INSERT INTO exam_share_links (token, paper_id, owner_family_id, created_by, created_at)
               VALUES (?, ?, ?, ?, ?)""",
            (token, paper_id, family_id, user_id, _utc_now()),
        )
        conn.commit()
    return {"ok": True, "token": token, "path": f"/de/{token}"}


@router.delete("/api/learning/exams/{paper_id}/share-link")
async def revoke_share_link(paper_id: str, current_user: dict = Depends(get_current_user)):
    _, family_id = _require_adult(current_user)
    with get_db_connection() as conn:
        n = conn.execute(
            "UPDATE exam_share_links SET revoked = 1 WHERE paper_id = ? AND owner_family_id = ? AND revoked = 0",
            (paper_id, family_id),
        ).rowcount
        conn.commit()
    if not n:
        raise HTTPException(status_code=404, detail="Không có link đang hoạt động")
    return {"ok": True}


def _load_share_link(conn, token: str):
    row = conn.execute(
        "SELECT * FROM exam_share_links WHERE token = ? AND revoked = 0", (token,)
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Link không tồn tại hoặc đã thu hồi")
    return row


@router.get("/api/exam-share/{token}")
async def preview_shared_exam(token: str, current_user: dict = Depends(get_current_user)):
    _require_adult(current_user)
    with get_db_connection() as conn:
        link = _load_share_link(conn, token)
        paper = conn.execute(
            "SELECT title, subject, total_questions, duration_minutes FROM exam_papers WHERE paper_id = ?",
            (link["paper_id"],),
        ).fetchone()
        if not paper:
            raise HTTPException(status_code=404, detail="Đề gốc không còn")
        fam = conn.execute(
            "SELECT display_name FROM families WHERE family_id = ?", (link["owner_family_id"],)
        ).fetchone()
    return {
        "paper": dict(paper),
        "shared_by_family": (fam["display_name"] if fam else link["owner_family_id"]),
    }


@router.post("/api/exam-share/{token}/claim")
async def claim_shared_exam(token: str, current_user: dict = Depends(get_current_user)):
    """Nhận đề từ link → copy vào kho gia đình mình."""
    _, family_id = _require_adult(current_user)
    with get_db_connection() as conn:
        link = _load_share_link(conn, token)
        if link["owner_family_id"] == family_id:
            raise HTTPException(status_code=422, detail="Đề này vốn của gia đình bạn")
        new_paper_id = copy_paper_to_family(conn, link["paper_id"], family_id)
        conn.commit()
    return {"ok": True, "paper_id": new_paper_id}
