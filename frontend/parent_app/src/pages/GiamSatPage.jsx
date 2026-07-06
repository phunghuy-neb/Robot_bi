import { useEffect, useState } from 'react';
import { apiFetch, startMomMic, stopMomMic, showToast, getWifiStatus } from '../services/api.js';
import {
  ShieldCheck, Star, Video, Play, Square, Camera, CameraOff,
  Mic, X, Bell, RefreshCw, Loader2, AlertTriangle,
  Gamepad2, Home, Clock, MapPin, Wifi, ChevronDown,
} from 'lucide-react';
import Joystick from '../ui/Joystick.jsx';
import StateBox from '../ui/StateBox.jsx';
import deskImg from '../assets/robot/desk.png';
import logoImg from '../assets/robot/logo.png';

const EVENT_TYPE_META = {
  motion: { label: 'Chuyển động', className: 'bg-surface-2 text-ink-2' },
  stranger: { label: 'Cảnh báo', className: 'bg-err-soft text-err', alert: true },
  known_face: { label: 'Nhận diện', className: 'bg-ok-soft text-ok' },
  cry: { label: 'Cảnh báo', className: 'bg-err-soft text-err', alert: true },
  chat: { label: 'Giao tiếp', className: 'bg-b-100 text-brand dark:bg-b-800' },
  system: { label: 'Hệ thống', className: 'bg-surface-2 text-ink-2' },
  homework: { label: 'Học tập', className: 'bg-info-soft text-info' },
  special_memory_due: { label: 'Kỷ niệm', className: 'bg-warn-soft text-warn' },
};
const DEFAULT_EVENT_META = { label: 'Sự kiện', className: 'bg-surface-2 text-ink-2' };

function eventMeta(type) {
  return EVENT_TYPE_META[type] || DEFAULT_EVENT_META;
}

function SectionCard({ className = '', children }) {
  return <section className={`rounded-3xl bg-surface p-5 shadow-c-sm ${className}`}>{children}</section>;
}

export default function GiamSatPage() {
  const [camOn, setCamOn] = useState(false);
  const [camTicket, setCamTicket] = useState(''); // V03: ticket ngắn hạn thay JWT trên URL
  const [camError, setCamError] = useState(false);
  const [momMicOn, setMomMicOn] = useState(false);
  const [eventsState, setEventsState] = useState('loading');
  const [events, setEvents] = useState([]);
  const [statusState, setStatusState] = useState('idle');
  const [motorStatus, setMotorStatus] = useState(null);
  const [wifiStatus, setWifiStatus] = useState(null);
  const [stopSignal, setStopSignal] = useState(0);

  useEffect(() => {
    loadEvents();
  }, []);

  // Tín hiệu tắt camera từ ngoài (logout, beforeunload) + tự tắt khi rời trang
  useEffect(() => {
    function handleCameraStop() { setCamOn(false); }
    window.addEventListener('bi:stopcamera', handleCameraStop);
    return () => {
      window.removeEventListener('bi:stopcamera', handleCameraStop);
      stopMomMic();
    };
  }, []);

  async function loadEvents() {
    setEventsState('loading');
    const data = await apiFetch('/api/events?limit=20');
    const list = data?.events || [];
    if (list.length > 0) { setEvents(list); setEventsState('data'); }
    else if (data) setEventsState('empty');
    else setEventsState('error');
  }

  async function handleStartMomMic() {
    try {
      await startMomMic();
      setMomMicOn(true);
      showToast('🎤 Mẹ đang nói — Bi đang tạm dừng');
    } catch (err) {
      showToast('Không thể bật mic: ' + err.message);
    }
  }

  function handleStopMomMic() {
    stopMomMic();
    setMomMicOn(false);
    showToast('Bi đang hoạt động bình thường');
  }

  async function handleToggleCam() {
    setCamError(false);
    if (camOn) {
      setCamOn(false);
      return;
    }
    // V03: lấy ticket dùng-một-lần rồi mới set src — JWT không còn xuất hiện trên URL.
    const res = await apiFetch('/api/camera/ticket', { method: 'POST' });
    if (!res?.ticket) {
      setCamError(true);
      return;
    }
    setCamTicket(res.ticket);
    setCamOn(true);
  }

  async function sendMotor(vx, vy) {
    const speed = 70;
    const forward = -vy * speed;
    const turn = vx * speed;
    const left = Math.round(forward + turn);
    const right = Math.round(forward - turn);
    await apiFetch('/api/motor/joystick', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ left, right }),
    });
  }

  function handleStopButton() {
    // Bump stopSignal để Joystick reset + gọi onStop() → sendMotor(0,0), kể cả đang kéo.
    setStopSignal((s) => s + 1);
  }

  async function handleGoHome() {
    try {
      const res = await apiFetch('/api/motor/home', { method: 'POST' });
      if (res?.ok) showToast('🏠 Bi đang về đế sạc');
      else showToast('Không thể ra lệnh về đế sạc');
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message);
    }
  }

  async function loadConnectionStatus() {
    setStatusState('loading');
    // apiFetch trả null trên mọi lỗi (401/mạng/non-2xx) — không cần try/catch.
    const motor = await apiFetch('/api/motor/status');
    const wifi = await getWifiStatus();
    setMotorStatus(motor);
    setWifiStatus(wifi);
    setStatusState(motor ? 'data' : 'error');
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Hero */}
      <div className="kid-surface relative overflow-hidden rounded-3xl p-5 md:p-6">
        <div className="max-w-lg">
          <div className="flex items-center gap-2 text-2xl font-bold">
            Giám sát <ShieldCheck className="h-6 w-6 text-brand" aria-hidden="true" />
          </div>
          <p className="mt-1 text-sm text-muted">
            Quan sát, trò chuyện và đồng hành cùng Bi mọi lúc, mọi nơi.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface/80 px-4 py-2 text-sm font-medium text-ink-2 shadow-c-sm">
            <Star className="h-4 w-4 shrink-0 text-star" aria-hidden="true" />
            Bi luôn học tập và vui chơi an toàn trong tầm mắt của bạn.
          </div>
        </div>
        <img
          src={deskImg}
          alt=""
          className="pointer-events-none absolute -right-4 bottom-0 hidden h-36 w-auto sm:block md:h-44"
        />
      </div>

      {/* Camera + Mic */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SectionCard className="lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <Video className="h-5 w-5 text-brand" aria-hidden="true" />
              Camera của Bi
              {camOn && !camError && (
                <span className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-ok">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ok" /> Trực tiếp
                </span>
              )}
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong"
              onClick={handleToggleCam}
            >
              {camOn ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {camOn ? 'Tắt Camera' : 'Bật Camera'}
            </button>
          </div>
          {/* Khung camera: giữ 16:9 nhưng khóa chiều cao tối đa để không phình trên màn rộng */}
          <div className="mx-auto mt-4 aspect-video max-h-[460px] w-full max-w-[820px] overflow-hidden rounded-2xl bg-surface-2">
            {camOn && !camError ? (
              <img
                className="h-full w-full object-cover"
                src={`/api/camera?auth=${encodeURIComponent(camTicket)}`}
                alt="Hình ảnh camera trực tiếp"
                onError={() => setCamError(true)}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-faint">
                {camError ? <CameraOff className="h-10 w-10" /> : <Camera className="h-10 w-10" />}
                <p className="text-sm">{camError ? 'Camera không khả dụng' : 'Nhấn "Bật Camera" để xem'}</p>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard>
          <div className="flex items-center gap-2 font-semibold">
            <img src={logoImg} alt="" className="h-5 w-5" />
            Nói chuyện với Bi
          </div>
          <p className="mt-2 text-sm text-muted">Nhấn để bật micro và nói chuyện trực tiếp với robot.</p>
          <div className="mt-5 flex flex-col items-center gap-3">
            <div className={`flex h-16 w-16 items-center justify-center rounded-full ${momMicOn ? 'animate-pulse bg-brand' : 'bg-b-100 dark:bg-b-800'}`}>
              <Mic className={`h-7 w-7 ${momMicOn ? 'text-on-brand' : 'text-brand'}`} aria-hidden="true" />
            </div>
            {momMicOn && (
              <p className="flex items-center gap-1.5 text-sm font-semibold text-err">
                <span className="h-2 w-2 rounded-full bg-err" />
                Mẹ đang nói — Bi đang tạm dừng
              </p>
            )}
            {!momMicOn ? (
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-on-brand hover:bg-brand-strong"
                onClick={handleStartMomMic}
              >
                <Mic className="h-4 w-4" /> Bật micro
              </button>
            ) : (
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold text-ink-2 hover:bg-surface-2"
                onClick={handleStopMomMic}
              >
                <X className="h-4 w-4" /> Kết thúc
              </button>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Sự kiện + Điều khiển */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SectionCard className="lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <Bell className="h-5 w-5 text-brand" aria-hidden="true" /> Sự kiện gần đây
            </div>
            <button
              type="button"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-brand hover:bg-surface-2"
              onClick={loadEvents}
            >
              <RefreshCw className="h-4 w-4" /> Làm mới
            </button>
          </div>
          <div className="mt-4">
            {eventsState === 'loading' && <StateBox state="loading" />}
            {eventsState === 'error' && (
              <StateBox state="error" errorText="Không tải được sự kiện." onRetry={loadEvents} />
            )}
            {eventsState === 'empty' && (
              <StateBox state="empty" emptyText="Chưa có sự kiện nào." emptyIcon="📭" />
            )}
            {eventsState === 'data' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {events.map((evt, i) => {
                  const meta = eventMeta(evt.type);
                  const Icon = meta.alert ? AlertTriangle : Bell;
                  return (
                    <div key={evt.id || evt.db_id || i} className="flex items-start gap-3 rounded-2xl bg-surface-2 p-3">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.className}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{evt.message || evt.type || 'Sự kiện'}</p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="tabular text-xs text-faint">
                            {evt.timestamp ? new Date(evt.timestamp).toLocaleString('vi-VN') : ''}
                          </span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.className}`}>
                            {meta.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard>
          <div className="flex items-center gap-2 font-semibold">
            <Gamepad2 className="h-5 w-5 text-brand" aria-hidden="true" /> Điều khiển robot
          </div>
          <p className="mt-2 text-sm text-muted">Giữ joystick để di chuyển liên tục, thả ra để dừng.</p>
          <div className="mt-5 flex flex-col items-center gap-4">
            <Joystick onMove={(vx, vy) => sendMotor(vx, vy)} onStop={() => sendMotor(0, 0)} forceStop={stopSignal} />
            <div className="flex w-full gap-2">
              <button
                type="button"
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-err-soft px-4 text-sm font-semibold text-err hover:opacity-90"
                onClick={handleStopButton}
              >
                <Square className="h-4 w-4" /> Dừng
              </button>
              <button
                type="button"
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl border border-line px-4 text-sm font-semibold text-ink-2 hover:bg-surface-2"
                onClick={handleGoHome}
              >
                <Home className="h-4 w-4" /> Về đế sạc
              </button>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Placeholder + trạng thái kết nối */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <details className="group rounded-2xl bg-surface p-4 shadow-c-sm">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-medium text-ink-2">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand" aria-hidden="true" /> Thời gian online hôm nay
            </span>
            <ChevronDown className="h-4 w-4 text-faint transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="mt-3 flex flex-col items-center gap-1 py-4 text-faint">
            <Clock className="h-6 w-6" aria-hidden="true" />
            <p className="text-sm">Chưa hỗ trợ — tính năng đang được phát triển.</p>
          </div>
        </details>

        <details className="group rounded-2xl bg-surface p-4 shadow-c-sm">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-medium text-ink-2">
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand" aria-hidden="true" /> Lịch sử di chuyển
            </span>
            <ChevronDown className="h-4 w-4 text-faint transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="mt-3 flex flex-col items-center gap-1 py-4 text-faint">
            <MapPin className="h-6 w-6" aria-hidden="true" />
            <p className="text-sm">Chưa hỗ trợ — tính năng đang được phát triển.</p>
          </div>
        </details>

        <details
          className="group rounded-2xl bg-surface p-4 shadow-c-sm"
          onToggle={(e) => { if (e.target.open) loadConnectionStatus(); }}
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-medium text-ink-2">
            <span className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-brand" aria-hidden="true" /> Thiết bị & kết nối
            </span>
            <ChevronDown className="h-4 w-4 text-faint transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="mt-3 py-1">
            {statusState === 'loading' && (
              <div className="flex items-center gap-2 py-3 text-faint">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span className="text-sm">Đang kiểm tra…</span>
              </div>
            )}
            {statusState === 'error' && (
              <div className="flex items-center gap-2 py-3 text-faint">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm">Không kết nối được tới robot.</span>
              </div>
            )}
            {statusState === 'data' && motorStatus && (
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Trạng thái</span>
                  <span className={`inline-flex items-center gap-1.5 font-medium ${motorStatus.connected ? 'text-ok' : 'text-err'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${motorStatus.connected ? 'bg-ok' : 'bg-err'}`} />
                    {motorStatus.connected ? 'Đã kết nối' : 'Không kết nối'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Chế độ</span>
                  <span className="font-medium">{motorStatus.mode === 'serial' ? 'Thiết bị thật' : 'Giả lập'}</span>
                </div>
                {motorStatus.last_command?.command && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Lệnh gần nhất</span>
                    <span className="font-medium">{motorStatus.last_command.command}</span>
                  </div>
                )}
                {wifiStatus?.ip && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Địa chỉ</span>
                    <span className="tabular font-medium">
                      {wifiStatus.ip}{wifiStatus.port ? `:${wifiStatus.port}` : ''}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </details>
      </div>
    </div>
  );
}
