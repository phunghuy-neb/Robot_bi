"""
billing_router.py — Phase 3 cụm D (PLAN_BACKEND_PHASE3): quota + gói trả phí.

Quota (D1): helper check_quota() gọi tại tạo đề custom / AI tách đề / upload file /
thêm hồ sơ con — vượt hạn trả HTTP 402 kèm thông tin gói để FE hiện màn nâng cấp.

Thanh toán (D2): kiến trúc adapter — V1 chạy VietQR chuyển khoản (QR sinh từ
PAY_BANK_BIN/PAY_BANK_ACCOUNT/PAY_ACCOUNT_NAME trong .env, KHÔNG hardcode; đơn nằm
'pending' đến khi ADMIN XÁC NHẬN TAY đối chiếu sao kê). Cổng ZaloPay/VNPay/MoMo là
adapter gắn sau khi user có merchant. Admin luôn grant gói tay được (user chốt 2026-07-06).

GET  /api/billing/plans                      — bảng gói
GET  /api/billing/plan                       — gói hiện tại + usage 4 hạn mức
POST /api/billing/orders {plan_id, method?}  — tạo đơn → QR + ref_code
GET  /api/billing/orders/{id}                — trạng thái đơn (FE poll sau khi chuyển)
GET  /api/admin/billing/orders?status=       — admin: danh sách đơn
POST /api/admin/billing/orders/{id}/confirm  — admin: xác nhận đã nhận tiền → kích hoạt gói
POST /api/admin/billing/orders/{id}/cancel   — admin: hủy đơn
POST /api/admin/billing/families/{fid}/grant — admin: mở khóa tay không cần đơn
"""

import json
import logging
import os
import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import quote
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from src.infrastructure.auth.auth import get_current_user, require_role
from src.infrastructure.database.db import get_db_connection, is_user_admin
from src.api.routers.conversation_router import _require_family

logger = logging.getLogger(__name__)
router = APIRouter()

# Nhãn hạn mức (khớp limits_json của bảng plans; -1 = không giới hạn)
QUOTA_KINDS = {
    "custom_papers": ("custom_papers_max", "Đề tự tạo"),
    "ai_parse": ("ai_parse_per_month", "Lượt AI tách đề tháng này"),
    "upload_storage": ("upload_storage_mb", "Dung lượng file gốc (MB)"),
    "child_profiles": ("child_profiles_max", "Hồ sơ trẻ"),
}


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _month_key() -> str:
    return _utc_now().strftime("%Y-%m")


def get_active_plan(conn, family_id: str) -> dict:
    """Gói đang hiệu lực của gia đình; hết hạn/chưa mua → free."""
    sub = conn.execute(
        "SELECT * FROM family_subscriptions WHERE family_id = ?", (family_id,)
    ).fetchone()
    plan_id = "free"
    subscription = None
    if sub and sub["status"] == "active":
        expired = bool(sub["expires_at"]) and sub["expires_at"] < _utc_now().isoformat()
        if not expired:
            plan_id = sub["plan_id"]
            subscription = dict(sub)
    plan = conn.execute("SELECT * FROM plans WHERE plan_id = ?", (plan_id,)).fetchone()
    if not plan:  # gói bị xóa khỏi DB → degrade về free
        plan = conn.execute("SELECT * FROM plans WHERE plan_id = 'free'").fetchone()
    out = dict(plan)
    out["limits"] = json.loads(out.pop("limits_json") or "{}")
    out["subscription"] = subscription
    return out


def get_usage(conn, family_id: str) -> dict:
    """Usage 4 hạn mức — đếm từ bảng thật (không cache), riêng ai_parse theo tháng."""
    papers = conn.execute(
        "SELECT COUNT(*) AS n FROM exam_papers WHERE family_id = ? AND source = 'custom'",
        (family_id,),
    ).fetchone()["n"]
    storage = conn.execute(
        "SELECT COALESCE(SUM(size_bytes), 0) AS n FROM exam_uploads WHERE family_id = ?",
        (family_id,),
    ).fetchone()["n"]
    children = conn.execute(
        "SELECT COUNT(*) AS n FROM child_profiles WHERE family_id = ?", (family_id,)
    ).fetchone()["n"]
    ai_row = conn.execute(
        "SELECT count FROM usage_counters WHERE family_id = ? AND month = ? AND kind = 'ai_parse'",
        (family_id, _month_key()),
    ).fetchone()
    return {
        "custom_papers": papers,
        "ai_parse": ai_row["count"] if ai_row else 0,
        "upload_storage": round(storage / (1024 * 1024), 1),  # MB
        "child_profiles": children,
    }


def check_quota(family_id: str, kind: str, extra: float = 1) -> None:
    """Chặn khi (usage + extra) vượt hạn mức gói. Vượt → HTTP 402 kèm chi tiết cho FE.
    extra: lượng sắp cộng thêm (VD MB của file sắp upload)."""
    limit_key, label = QUOTA_KINDS[kind]
    with get_db_connection() as conn:
        plan = get_active_plan(conn, family_id)
        usage = get_usage(conn, family_id)
    limit = int(plan["limits"].get(limit_key, -1))
    if limit < 0:  # không giới hạn
        return
    used = usage[kind]
    if used + extra > limit:
        raise HTTPException(
            status_code=402,
            detail={
                "message": f"{label}: đã dùng {used}/{limit} (gói {plan['name']}). "
                           "Nâng cấp gói ở trang Tài khoản để tiếp tục.",
                "quota": {
                    "kind": kind, "used": used, "limit": limit,
                    "plan_id": plan["plan_id"], "plan_name": plan["name"],
                },
            },
        )


def bump_usage(family_id: str, kind: str, amount: int = 1) -> None:
    """Cộng counter theo tháng (hiện dùng cho ai_parse — các hạn mức khác đếm từ bảng thật)."""
    with get_db_connection() as conn:
        conn.execute(
            """INSERT INTO usage_counters (family_id, month, kind, count)
               VALUES (?, ?, ?, ?)
               ON CONFLICT(family_id, month, kind) DO UPDATE SET count = count + excluded.count""",
            (family_id, _month_key(), kind, amount),
        )
        conn.commit()


# ── Adapter thanh toán ──────────────────────────────────────────────────────────

class PaymentProvider:
    """Interface adapter: mỗi cổng thanh toán 1 class. V1 chỉ có VietQR (xác nhận tay)."""

    method = "base"

    def is_configured(self) -> bool:
        raise NotImplementedError

    def create_order(self, order: dict) -> dict:
        """Trả dict bổ sung cho response tạo đơn (qr_image_url, hướng dẫn...)."""
        raise NotImplementedError


class VietQRProvider(PaymentProvider):
    """QR chuyển khoản Napas — sinh ảnh qua img.vietqr.io; tiền về TK cá nhân,
    KHÔNG có webhook → admin đối chiếu sao kê rồi bấm xác nhận."""

    method = "vietqr"

    def _env(self):
        return (
            os.getenv("PAY_BANK_BIN", "").strip(),
            os.getenv("PAY_BANK_ACCOUNT", "").strip(),
            os.getenv("PAY_ACCOUNT_NAME", "").strip(),
        )

    def is_configured(self) -> bool:
        bin_, acc, name = self._env()
        return bool(bin_ and acc and name)

    def create_order(self, order: dict) -> dict:
        bin_, acc, name = self._env()
        add_info = quote(order["ref_code"])
        qr_image_url = (
            f"https://img.vietqr.io/image/{bin_}-{acc}-compact2.png"
            f"?amount={order['amount_vnd']}&addInfo={add_info}"
            f"&accountName={quote(name)}"
        )
        return {
            "qr_image_url": qr_image_url,
            "bank": {"bin": bin_, "account": acc, "name": name},
            "instructions": (
                "Quét QR hoặc chuyển khoản đúng số tiền, GHI ĐÚNG nội dung "
                f"'{order['ref_code']}'. Gói được mở sau khi quản trị viên đối chiếu "
                "và xác nhận (thường trong ngày)."
            ),
        }


_PROVIDERS: dict[str, PaymentProvider] = {"vietqr": VietQRProvider()}
# ZaloPay/VNPay/MoMo: thêm class adapter + đăng ký vào _PROVIDERS khi có merchant (V2).


# ── API người dùng ──────────────────────────────────────────────────────────────

@router.get("/api/billing/plans")
# Gói & thanh toán là việc của bố mẹ — tài khoản con 403 (POST orders đã chặn inline sẵn).
async def list_plans(current_user: dict = Depends(require_role("owner", "parent"))):
    _require_family(current_user)
    with get_db_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM plans WHERE is_active = 1 ORDER BY sort_order"
        ).fetchall()
    plans = []
    for r in rows:
        d = dict(r)
        d["limits"] = json.loads(d.pop("limits_json") or "{}")
        plans.append(d)
    return {"plans": plans}


@router.get("/api/billing/plan")
async def current_plan(current_user: dict = Depends(require_role("owner", "parent"))):
    """Gói hiện tại + usage 4 hạn mức + trạng thái cấu hình thanh toán (cho /tai-khoan)."""
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        plan = get_active_plan(conn, family_id)
        usage = get_usage(conn, family_id)
        pending = conn.execute(
            """SELECT order_id, plan_id, amount_vnd, ref_code, created_at
               FROM payment_orders WHERE family_id = ? AND status = 'pending'
               ORDER BY created_at DESC LIMIT 1""",
            (family_id,),
        ).fetchone()
    return {
        "plan": {k: plan[k] for k in ("plan_id", "name", "price_vnd", "duration_days", "limits")},
        "subscription": plan["subscription"],
        "usage": usage,
        "payment_configured": _PROVIDERS["vietqr"].is_configured(),
        "pending_order": dict(pending) if pending else None,
    }


class CreateOrderIn(BaseModel):
    plan_id: str = Field(..., min_length=1, max_length=40)
    method: str = Field(default="vietqr", max_length=20)


@router.post("/api/billing/orders")
async def create_order(body: CreateOrderIn, current_user: dict = Depends(get_current_user)):
    """Tạo đơn nâng cấp: trả QR + ref_code. Chỉ owner/parent (con không thấy /tai-khoan
    nhưng vẫn chặn server-side)."""
    family_id = _require_family(current_user)
    if current_user.get("role") == "child":
        raise HTTPException(status_code=403, detail="Tài khoản bé không mua gói được")
    provider = _PROVIDERS.get(body.method)
    if not provider:
        raise HTTPException(status_code=422, detail=f"Cổng '{body.method}' chưa hỗ trợ — hiện có: vietqr")
    if not provider.is_configured():
        raise HTTPException(status_code=503, detail="Chưa cấu hình thanh toán (PAY_* trong .env)")
    with get_db_connection() as conn:
        plan = conn.execute(
            "SELECT * FROM plans WHERE plan_id = ? AND is_active = 1", (body.plan_id,)
        ).fetchone()
        if not plan or plan["price_vnd"] <= 0:
            raise HTTPException(status_code=422, detail="Gói không hợp lệ")
        # 1 đơn pending/family — tạo mới thì hủy đơn treo cũ (tránh loạn ref_code).
        conn.execute(
            "UPDATE payment_orders SET status = 'canceled' WHERE family_id = ? AND status = 'pending'",
            (family_id,),
        )
        order_id = uuid4().hex
        ref_code = f"BI{secrets.token_hex(3).upper()}"
        order = {
            "order_id": order_id, "family_id": family_id, "plan_id": plan["plan_id"],
            "amount_vnd": plan["price_vnd"], "method": provider.method,
            "ref_code": ref_code,
        }
        conn.execute(
            """INSERT INTO payment_orders
               (order_id, family_id, plan_id, amount_vnd, method, status, ref_code, created_at)
               VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)""",
            (order_id, family_id, plan["plan_id"], plan["price_vnd"],
             provider.method, ref_code, _utc_now().isoformat()),
        )
        conn.commit()
    extra = provider.create_order(order)
    return {"ok": True, **order, "status": "pending", **extra}


@router.get("/api/billing/orders/{order_id}")
async def get_order(order_id: str, current_user: dict = Depends(require_role("owner", "parent"))):
    family_id = _require_family(current_user)
    with get_db_connection() as conn:
        row = conn.execute(
            "SELECT * FROM payment_orders WHERE order_id = ? AND family_id = ?",
            (order_id, family_id),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn")
    d = dict(row)
    d.pop("raw_callback_json", None)
    return {"order": d}


# ── API admin (is_admin) ────────────────────────────────────────────────────────

def _require_admin(current_user: dict) -> str:
    if not is_user_admin(str(current_user.get("user_id", ""))):
        raise HTTPException(status_code=403, detail="Chỉ quản trị viên")
    return str(current_user.get("user_id", ""))


def _activate_subscription(conn, family_id: str, plan_id: str, activated_by: str,
                           days_override: int | None = None) -> dict:
    plan = conn.execute("SELECT * FROM plans WHERE plan_id = ?", (plan_id,)).fetchone()
    if not plan:
        raise HTTPException(status_code=404, detail="Gói không tồn tại")
    days = days_override if days_override else plan["duration_days"]
    now = _utc_now()
    expires = (now + timedelta(days=days)).isoformat() if days and days > 0 else None
    conn.execute(
        """INSERT INTO family_subscriptions (family_id, plan_id, status, started_at, expires_at, activated_by)
           VALUES (?, ?, 'active', ?, ?, ?)
           ON CONFLICT(family_id) DO UPDATE SET
             plan_id = excluded.plan_id, status = 'active',
             started_at = excluded.started_at, expires_at = excluded.expires_at,
             activated_by = excluded.activated_by""",
        (family_id, plan_id, now.isoformat(), expires, activated_by),
    )
    return {"family_id": family_id, "plan_id": plan_id, "expires_at": expires}


@router.get("/api/admin/billing/orders")
async def admin_list_orders(
    status: str = Query(default="pending", max_length=20),
    current_user: dict = Depends(get_current_user),
):
    _require_admin(current_user)
    with get_db_connection() as conn:
        if status == "all":
            rows = conn.execute(
                "SELECT * FROM payment_orders ORDER BY created_at DESC LIMIT 200"
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM payment_orders WHERE status = ? ORDER BY created_at DESC LIMIT 200",
                (status,),
            ).fetchall()
    return {"orders": [dict(r) for r in rows]}


@router.post("/api/admin/billing/orders/{order_id}/confirm")
async def admin_confirm_order(order_id: str, current_user: dict = Depends(get_current_user)):
    """Admin đối chiếu sao kê thấy tiền về đúng ref_code → xác nhận, kích hoạt gói."""
    admin_id = _require_admin(current_user)
    with get_db_connection() as conn:
        order = conn.execute(
            "SELECT * FROM payment_orders WHERE order_id = ?", (order_id,)
        ).fetchone()
        if not order:
            raise HTTPException(status_code=404, detail="Không tìm thấy đơn")
        if order["status"] != "pending":
            raise HTTPException(status_code=409, detail=f"Đơn đang ở trạng thái '{order['status']}'")
        sub = _activate_subscription(conn, order["family_id"], order["plan_id"], "auto")
        conn.execute(
            "UPDATE payment_orders SET status = 'paid', paid_at = ?, confirmed_by = ? WHERE order_id = ?",
            (_utc_now().isoformat(), admin_id, order_id),
        )
        conn.commit()
    logger.info("[Billing] admin %s confirm order %s family %s plan %s",
                admin_id, order_id, order["family_id"], order["plan_id"])
    return {"ok": True, "subscription": sub}


@router.post("/api/admin/billing/orders/{order_id}/cancel")
async def admin_cancel_order(order_id: str, current_user: dict = Depends(get_current_user)):
    _require_admin(current_user)
    with get_db_connection() as conn:
        n = conn.execute(
            "UPDATE payment_orders SET status = 'canceled' WHERE order_id = ? AND status = 'pending'",
            (order_id,),
        ).rowcount
        conn.commit()
    if not n:
        raise HTTPException(status_code=404, detail="Không có đơn pending tương ứng")
    return {"ok": True}


class GrantIn(BaseModel):
    plan_id: str = Field(..., min_length=1, max_length=40)
    days: int = Field(default=0, ge=0, le=3650)  # 0 = theo duration của gói


@router.post("/api/admin/billing/families/{family_id}/grant")
async def admin_grant_plan(
    family_id: str,
    body: GrantIn,
    current_user: dict = Depends(get_current_user),
):
    """Admin mở khóa tay (không cần đơn/thanh toán) — user chốt giữ đường này."""
    admin_id = _require_admin(current_user)
    with get_db_connection() as conn:
        fam = conn.execute(
            "SELECT 1 FROM families WHERE family_id = ?", (family_id,)
        ).fetchone()
        if not fam:
            raise HTTPException(status_code=404, detail="Gia đình không tồn tại")
        sub = _activate_subscription(
            conn, family_id, body.plan_id, "admin", body.days or None
        )
        conn.commit()
    logger.info("[Billing] admin %s grant %s cho family %s", admin_id, body.plan_id, family_id)
    return {"ok": True, "subscription": sub}
