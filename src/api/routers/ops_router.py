"""
ops_router.py — Ops endpoints + Cloudflare Tunnel cho Robot Bi API.
  GET /health      — Health check (no auth)
  GET /            — Web dashboard
  GET /api/camera  — MJPEG live camera stream
"""
import asyncio
import logging
import os
import queue
import re
import subprocess
import threading
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

# ── Cloudflare Tunnel config ──────────────────────────────────────────────────
TUNNEL_TOKEN = os.getenv("CLOUDFLARE_TUNNEL_TOKEN", "").strip()
TUNNEL_URL   = os.getenv("CLOUDFLARE_TUNNEL_URL", "").strip()
_CLOUDFLARED_EXE = "cloudflared.exe" if os.name == "nt" else "cloudflared"
_tunnel_process = None

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import FileResponse, HTMLResponse, StreamingResponse

from src.infrastructure.database.db import get_db_connection
from src.infrastructure.auth.auth import require_adult_or_perm

router = APIRouter()


def _build_ascii_qr(data: str, border: int = 1, invert: bool = False) -> str:
    """Render compact square QR: 2 module rows per terminal line via half-block Unicode, no ANSI."""
    import qrcode
    qr = qrcode.QRCode(version=None, border=border)
    qr.add_data(data)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    lines = []
    for y in range(0, len(matrix), 2):
        row_top = matrix[y]
        row_bot = matrix[y + 1] if y + 1 < len(matrix) else [False] * len(row_top)
        line = ""
        for t, b in zip(row_top, row_bot):
            if t and b:
                line += "█"
            elif t:
                line += "▀"
            elif b:
                line += "▄"
            else:
                line += " "
        lines.append(line)
    return "\n".join(lines)


def _start_cloudflare_tunnel(port: int, use_https: bool = False) -> None:
    """Khởi động Named Tunnel nếu có CLOUDFLARE_TUNNEL_TOKEN, fallback quick tunnel."""
    def _run():
        global _tunnel_process
        try:
            result = subprocess.run(
                [_CLOUDFLARED_EXE, "--version"],
                capture_output=True, timeout=5,
            )
            if result.returncode != 0:
                print("[Tunnel] cloudflared khong tim thay — bo qua tunnel")
                return
        except (FileNotFoundError, subprocess.TimeoutExpired):
            print("[Tunnel] cloudflared chua cai — bo qua tunnel")
            print("[Tunnel] Tai tai: https://github.com/cloudflare/cloudflared/releases")
            return

        if TUNNEL_TOKEN:
            # Named Tunnel — URL cố định, không đổi sau restart
            cmd = [_CLOUDFLARED_EXE, "tunnel", "--no-autoupdate", "run",
                   "--token", TUNNEL_TOKEN]
            logger.info("[Tunnel] Named Tunnel dang khoi dong...")
            fixed_url = TUNNEL_URL or "(xem Cloudflare dashboard)"
            print("\n" + "=" * 60)
            print(f"  URL CO DINH (Named Tunnel):")
            print(f"  {fixed_url}")
            print("=" * 60 + "\n")
            if TUNNEL_URL:
                try:
                    print(_build_ascii_qr(TUNNEL_URL, invert=True))
                except ImportError:
                    pass
            try:
                proc = subprocess.Popen(
                    cmd,
                    stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                    text=True, encoding="utf-8", errors="replace",
                )
                _tunnel_process = proc
                stdout, stderr = proc.communicate()
                exit_code = proc.returncode
                if exit_code != 0:
                    logger.error(
                        "[Tunnel] Process exit code=%d stderr=%s",
                        exit_code,
                        (stderr or "")[:500],
                    )
                else:
                    logger.info("[Tunnel] Process exited cleanly")
            except Exception as e:
                logger.error("[Tunnel] Loi Named Tunnel: %s", e)
        else:
            # Quick tunnel — fallback, URL thay đổi mỗi restart
            scheme = "https" if use_https else "http"
            print(f"[Tunnel] Quick tunnel -> {scheme}://localhost:{port} (URL thay doi moi restart)...")
            cmd = [_CLOUDFLARED_EXE, "tunnel", "--no-autoupdate", "--url",
                   f"{scheme}://localhost:{port}"]
            if use_https:
                cmd.append("--no-tls-verify")
            try:
                proc = subprocess.Popen(
                    cmd,
                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                    text=True, encoding="utf-8", errors="replace",
                )
                _tunnel_process = proc
                for line in proc.stdout:
                    line = line.strip()
                    if "trycloudflare.com" in line or "https://" in line:
                        urls = re.findall(r"https://[a-z0-9\-]+\.trycloudflare\.com", line)
                        if urls:
                            public_url = urls[0]
                            print("\n" + "=" * 60)
                            print(f"  URL CONG KHAI (thay doi moi restart):")
                            print(f"  {public_url}")
                            print("=" * 60 + "\n")
                            try:
                                print(_build_ascii_qr(public_url, invert=True))
                            except ImportError:
                                pass
            except Exception as e:
                print(f"[Tunnel] Loi: {e}")

    t = threading.Thread(target=_run, daemon=True, name="cloudflared-tunnel")
    t.start()

_PARENT_APP_DIR = Path(__file__).parent.parent.parent.parent / "frontend" / "parent_app"
_PARENT_APP_DIST_DIR = _PARENT_APP_DIR / "dist"

try:
    import cv2
    import numpy as np
    _CV2_AVAILABLE = True
except ImportError:
    _CV2_AVAILABLE = False


# ── Ticket ngắn hạn dùng-một-lần (V03): KHÔNG nhận JWT đầy đủ qua URL ────────
# <img src> và WebSocket không gửi được header Authorization, nên trước đây JWT
# bị nhét vào query (?auth=/?token=) và lộ ra browser history/log. Thay bằng
# ticket ngắn hạn, dùng-một-lần, scope hẹp (camera / ws-events / ws-audio /
# ws-mom), cấp qua endpoint POST đã qua kiểm tra phân quyền bằng JWT header.
# Lưu in-memory (không cần bảng DB): server đơn tiến trình, ticket sống ≤45s.
_TICKET_TTL_SECONDS = 45
_tickets: dict = {}  # ticket -> {"expires": float, "scope": str, "user_id": str, "family_name": str, "role": str}


def _prune_tickets() -> None:
    import time
    now = time.monotonic()
    for t in [t for t, v in _tickets.items() if v["expires"] < now]:
        _tickets.pop(t, None)


def issue_ticket(scope: str, current_user: dict) -> str:
    """Cấp ticket dùng-một-lần TTL 45s cho một scope hẹp. Caller phải đã qua
    kiểm tra phân quyền (Depends) TRƯỚC khi gọi hàm này."""
    import secrets
    import time
    _prune_tickets()
    ticket = secrets.token_urlsafe(32)
    _tickets[ticket] = {
        "expires": time.monotonic() + _TICKET_TTL_SECONDS,
        "scope": scope,
        "user_id": str(current_user.get("user_id") or ""),
        "family_name": str(current_user.get("family_name") or ""),
        "role": str(current_user.get("role") or ""),
    }
    return ticket


def consume_ticket(scope: str, ticket: Optional[str]) -> Optional[dict]:
    """Đổi ticket lấy thông tin user; pop = dùng-một-lần. Sai scope/hết hạn/đã
    dùng → None (fail-closed)."""
    import time
    _prune_tickets()
    if not ticket:
        return None
    info = _tickets.pop(ticket, None)
    if not info or info["expires"] < time.monotonic() or info["scope"] != scope:
        return None
    return {"user_id": info["user_id"], "family_name": info["family_name"], "role": info["role"]}


@router.post("/api/camera/ticket")
async def create_camera_ticket(current_user: dict = Depends(require_adult_or_perm("child_can_monitor"))):
    """Cấp ticket xem camera (TTL 45s, dùng-một-lần). Phân quyền theo ánh xạ duyệt
    2026-07-06: người lớn HOẶC con có cờ child_can_monitor."""
    ticket = issue_ticket("camera", current_user)
    return {"ticket": ticket, "expires_in": _TICKET_TTL_SECONDS}


async def _camera_auth(
    auth: Optional[str] = Query(None),
) -> dict:
    """
    Camera auth: CHỈ nhận ticket ngắn hạn dùng-một-lần từ /api/camera/ticket qua
    ?auth=<ticket>. KHÔNG nhận JWT (đầy đủ) nữa — tránh lộ token qua URL/log (V03).
    """
    if not auth:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    info = consume_ticket("camera", auth)
    if not info:
        raise HTTPException(
            status_code=401,
            detail="Ticket camera het han hoac da dung — lay ticket moi qua POST /api/camera/ticket",
        )
    return {"user_id": info["user_id"], "family_name": info["family_name"]}


@router.get("/health")
async def health():
    """Health check — includes DB liveness probe (M4)."""
    try:
        with get_db_connection() as conn:
            conn.execute("SELECT 1")
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB unavailable: {e}")
    return {"status": "ok"}


@router.get("/", response_class=HTMLResponse)
async def dashboard():
    index = _PARENT_APP_DIST_DIR / "index.html"
    if index.exists():
        return FileResponse(str(index))
    return HTMLResponse(
        "<h1>Robot Bi</h1>"
        "<p>Parent App build chua co. Chay <code>npm.cmd run build</code> "
        "trong <code>frontend/parent_app</code>, hoac dung Vite dev server.</p>",
        status_code=503,
    )


def _camera_capture_thread(frame_queue: queue.Queue, stop_event: threading.Event):
    """Thread riêng capture frame — không block event loop."""
    import time as _time
    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
    if not cap.isOpened():
        stop_event.set()
        return

    cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
    cap.set(cv2.CAP_PROP_FPS, 30)

    while not stop_event.is_set():
        ret, frame = cap.read()
        if not ret:
            _time.sleep(0.01)
            continue

        frame = cv2.resize(frame, (640, 480))
        _, jpg = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 70])
        frame_bytes = jpg.tobytes()

        if frame_queue.full():
            try:
                frame_queue.get_nowait()
            except queue.Empty:
                pass
        try:
            frame_queue.put_nowait(frame_bytes)
        except queue.Full:
            pass

    cap.release()


async def _mjpeg_generator():
    """Generator yield MJPEG frames — camera capture chạy trong thread riêng."""
    if not _CV2_AVAILABLE:
        blank = np.zeros((480, 640, 3), dtype=np.uint8)
        cv2.putText(blank, 'Camera not available', (80, 240),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
        _, jpg = cv2.imencode('.jpg', blank)
        frame_bytes = jpg.tobytes()
        while True:
            yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n'
                   + frame_bytes + b'\r\n')
            await asyncio.sleep(0.5)
        return

    frame_queue: queue.Queue = queue.Queue(maxsize=2)
    stop_event = threading.Event()

    t = threading.Thread(
        target=_camera_capture_thread,
        args=(frame_queue, stop_event),
        daemon=True,
        name="camera-capture",
    )
    t.start()

    try:
        while True:
            try:
                frame_bytes = await asyncio.get_event_loop().run_in_executor(
                    None,
                    lambda: frame_queue.get(timeout=0.1),
                )
                yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n'
                       + frame_bytes + b'\r\n')
                await asyncio.sleep(0)
            except queue.Empty:
                await asyncio.sleep(0.033)
            except GeneratorExit:
                break
    finally:
        stop_event.set()


@router.get("/api/camera")
async def camera_stream(_current_user: dict = Depends(_camera_auth)):
    """Live MJPEG camera stream. Token co the truyen qua query param ?auth=<JWT>"""
    return StreamingResponse(
        _mjpeg_generator(),
        media_type="multipart/x-mixed-replace;boundary=frame"
    )
