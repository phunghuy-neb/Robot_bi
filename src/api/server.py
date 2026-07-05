"""
api_server.py — Robot Bi: FastAPI Parent App Backend
=====================================================
Entry point: init_server() + start_api_server() từ main_loop.py.

Routes được tổ chức thành routers/:
  auth_router         — /api/auth/*, /auth/*
  admin_router        — /api/admin/families/*
  conversation_router — /api/conversations/*
  streaming_router    — /ws, /api/audio/stream, /api/mom/*
  control_router      — /api/status, /api/events/*, /api/tasks/*, /api/memories/*, /api/puppet
  ops_router          — /health, /, /api/camera
"""

import asyncio
import logging
import os
import socket
import threading
import warnings
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
warnings.filterwarnings("ignore", category=DeprecationWarning, message=".*pkg_resources.*")
warnings.filterwarnings("ignore", category=UserWarning, message=".*pkg_resources.*")

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
import uvicorn

import src.infrastructure.sessions.state as _state
from src.infrastructure.logging.log_config import setup_logging
from src.api.routers.auth_router import router as auth_router
from src.api.routers.admin_router import router as admin_router
from src.api.routers.analytics_router import router as analytics_router
from src.api.routers.conversation_router import router as conversation_router, _require_family
from src.api.routers.streaming_router import router as streaming_router
from src.api.routers.control_router import router as control_router
from src.api.routers.education_router import router as education_router
from src.api.routers.emotion_router import router as emotion_router
from src.api.routers.game_router import router as game_router
from src.api.routers.music_router import router as music_router
from src.api.routers.motor_router import router as motor_router
from src.api.routers.wifi_router import router as wifi_router
from src.api.routers.family_router import router as family_router
from src.api.routers.ops_router import router as ops_router
from src.api.routers.ops_router import _build_ascii_qr, _start_cloudflare_tunnel
from src.motion.motor_controller import get_shared_motor
from src.api.routers.persona_router import router as persona_router
from src.api.routers.story_router import router as story_router
from src.api.routers.video_call_router import router as video_call_router
from src.api.routers import webrtc_router
from src.api.routers.eval_router import router as eval_router
from src.api.routers.parent_chat_router import router as parent_chat_router
from src.api.routers.learning_hub_router import router as learning_hub_router
from src.api.routers.exam_upload_router import router as exam_upload_router
from src.api.routers.billing_router import router as billing_router
from src.api.routers.exam_router import router as exam_router
from src.api.routers.knowledge_router import router as knowledge_router

logger = logging.getLogger("api_server")

# ── SSL config ────────────────────────────────────────────────────────────────
_SSL_DIR  = Path(__file__).parent.parent.parent / "ssl"
_SSL_CERT = _SSL_DIR / "cert.pem"
_SSL_KEY  = _SSL_DIR / "key.pem"
_USE_HTTPS = _SSL_CERT.exists() and _SSL_KEY.exists()

# ── Thư mục static ────────────────────────────────────────────────────────────
_PARENT_APP_DIR = Path(__file__).parent.parent.parent / "frontend" / "parent_app"
_PARENT_APP_DIR.mkdir(parents=True, exist_ok=True)
_PARENT_APP_DIST_DIR = _PARENT_APP_DIR / "dist"
_PARENT_APP_ASSETS_DIR = _PARENT_APP_DIST_DIR / "assets"


def get_local_ip() -> str:
    """Lấy IP WiFi LAN thật, bỏ qua VPN/Hamachi/tunnel."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


# ── FastAPI App ───────────────────────────────────────────────────────────────

app = FastAPI(title="Robot Bi — Parent App API", version="2.0")

# Serve only the built dist/ to avoid exposing src/, package-lock.json, etc. (L-NEW-3)
if _PARENT_APP_DIST_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(_PARENT_APP_DIST_DIR)), name="static")
else:
    # dist/ not built yet — serve nothing rather than exposing the full source tree
    pass
if _PARENT_APP_ASSETS_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(_PARENT_APP_ASSETS_DIR)), name="parent_app_assets")

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(analytics_router)
app.include_router(conversation_router)
app.include_router(streaming_router)
app.include_router(control_router)
app.include_router(education_router)
app.include_router(emotion_router)
app.include_router(game_router)
app.include_router(music_router)
app.include_router(motor_router)
app.include_router(wifi_router)
app.include_router(family_router)
app.include_router(ops_router)
app.include_router(eval_router)
app.include_router(parent_chat_router)
app.include_router(learning_hub_router)
# Upload/sửa đề (Phase 3 cụm B) đăng ký TRƯỚC exam_router để path tĩnh
# (/exams/upload, /exams/{id}/edit) không bị /exams/{paper_id} bắt nhầm.
app.include_router(exam_upload_router)
app.include_router(exam_router)
app.include_router(billing_router)
app.include_router(knowledge_router)
app.include_router(persona_router)
app.include_router(story_router)
app.include_router(video_call_router)
app.include_router(webrtc_router.router)


@app.on_event("startup")
async def _on_startup():
    setup_logging()
    _state._api_loop = asyncio.get_event_loop()
    logger.info("[API] FastAPI server started. Event loop captured.")
    # Eager-init MotorController trong thread pool — không block event loop
    import concurrent.futures
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, get_shared_motor)
    logger.info("[API] MotorController initialized.")


# ── Public API — gọi từ main_loop.py ─────────────────────────────────────────

def init_server(notifier, rag_manager) -> None:
    """Inject dependencies từ main_loop.py. Gọi TRƯỚC start_api_server()."""
    _state._notifier = notifier
    _state._rag = rag_manager
    notifier.set_ws_broadcaster(_state._broadcast_from_thread)
    from src.infrastructure.notifications import notifier as _notifier_mod
    _notifier_mod.set_ws_broadcaster(_state._ws_manager.broadcast)
    logger.info("[API] Dependencies injected (notifier + rag).")


def get_puppet_queue():
    """Trả về queue puppet để main_loop.py poll và đọc commands."""
    return _state._puppet_queue


def init_task_manager(tts_callback) -> None:
    """Inject TaskManager với TTS callback từ main_loop.py."""
    from src.infrastructure.tasks.task_manager import TaskManager
    _state._task_manager = TaskManager(tts_callback=tts_callback)
    logger.info("[API] TaskManager injected.")


def is_mom_talking() -> bool:
    """Public helper — main_loop.py import để check trạng thái mẹ."""
    return _state.is_mom_talking()


# ── QR helper (build via ops_router._build_ascii_qr) ─────────────────────────

def _print_qr_code(ip: str, port: int = 8000, scheme: str = "http") -> None:
    """In QR code ra terminal de phu huynh quet.
    Neu NGROK_URL duoc cau hinh → in QR ngrok. Fallback → QR LAN IP.
    """
    ngrok_url = os.getenv("NGROK_URL", "").strip()
    if ngrok_url:
        display_url = ngrok_url
        label = "Truy cap tu ngoai mang (ngrok):"
        note = None
    else:
        display_url = f"{scheme}://{ip}:{port}"
        label = "Quet QR tren dien thoai cung mang WiFi:"
        note = "(Lan dau bam 'Advanced' -> 'Proceed' vi self-signed cert)" if scheme == "https" else None

    try:
        qr_text = _build_ascii_qr(display_url)
        print(f"\n{'='*50}")
        print(f"  Parent App: {display_url}")
        if note:
            print(f"  {note}")
        print(f"  {label}")
        print(qr_text)
        print('='*50)
    except ImportError:
        print(f"\n{'='*50}")
        print(f"  Parent App: {display_url}")
        print(f"  (Cai qrcode de hien QR: pip install qrcode)")
        print('='*50)


def start_api_server(host: str = "0.0.0.0", port: int = 8000) -> None:
    """
    Khởi động FastAPI + uvicorn trong background daemon thread.
    Non-blocking — không ảnh hưởng đến main_loop.py.
    """
    if not _state.AUTH_PIN:
        raise Exception(
            "[Auth] FATAL: AUTH_PIN chưa được cấu hình trong .env. "
            "Server không thể khởi động. Thêm AUTH_PIN=<pin> vào file .env rồi thử lại."
        )

    from src.infrastructure.auth.auth import _get_jwt_config
    _get_jwt_config()

    # SSL self-signed: KEY KHÔNG còn commit trong git (L-NEW-4) → tự sinh nếu thiếu,
    # giữ HTTPS-by-default mà không lộ private key trong repo.
    if not (_SSL_CERT.exists() and _SSL_KEY.exists()):
        try:
            from generate_ssl import generate_ssl as _gen_ssl
            _gen_ssl()
        except Exception as e:
            print(f"[Server] Khong tao duoc SSL self-signed ({e}); chay HTTP")
    use_https = _SSL_CERT.exists() and _SSL_KEY.exists()
    actual_port = 8443 if use_https else port

    def _run():
        if use_https:
            print(f"[Server] HTTPS enabled — https://localhost:{actual_port}")
            uvicorn.run(
                app,
                host=host,
                port=actual_port,
                ssl_certfile=str(_SSL_CERT),
                ssl_keyfile=str(_SSL_KEY),
                log_level="warning",
            )
        else:
            print(f"[Server] HTTP mode — chay generate_ssl.py de bat HTTPS")
            uvicorn.run(app, host=host, port=actual_port, log_level="warning")

    t = threading.Thread(target=_run, daemon=True, name="api-server")
    t.start()

    _start_cloudflare_tunnel(actual_port, use_https)

    local_ip = get_local_ip()
    scheme = "https" if use_https else "http"
    _print_qr_code(local_ip, actual_port, scheme)
