import { useState, useEffect } from 'react';
import { apiFetch, startMomMic, stopMomMic, showToast, getToken, getWifiStatus } from '../services/api.js';
import {
  ShieldCheck, Star, Video, Play, Square, Camera, CameraOff,
  MessageCircle, Mic, X, Bell, RefreshCw, Loader2, AlertTriangle,
  Inbox, Gamepad2, Home, Clock, MapPin, Wifi, ChevronDown,
} from 'lucide-react';
import Joystick from '../components/monitor/Joystick.jsx';
import deskImg from '../assets/robot/desk.png';
import logoImg from '../assets/robot/logo.png';

const EVENT_TYPE_META = {
  motion: { label: 'Chuyển động', className: 'bg-slate-100 text-slate-600' },
  stranger: { label: 'Cảnh báo', className: 'bg-red-100 text-red-600', alert: true },
  known_face: { label: 'Nhận diện', className: 'bg-emerald-100 text-emerald-600' },
  cry: { label: 'Cảnh báo', className: 'bg-red-100 text-red-600', alert: true },
  chat: { label: 'Giao tiếp', className: 'bg-brand-100 text-brand-600' },
  system: { label: 'Hệ thống', className: 'bg-slate-100 text-slate-600' },
  homework: { label: 'Học tập', className: 'bg-blue-100 text-blue-600' },
  special_memory_due: { label: 'Kỷ niệm', className: 'bg-pink-100 text-pink-600' },
};
const DEFAULT_EVENT_META = { label: 'Sự kiện', className: 'bg-slate-100 text-slate-600' };

function eventMeta(type) {
  return EVENT_TYPE_META[type] || DEFAULT_EVENT_META;
}

export default function MonitorPage() {
  const [camOn, setCamOn] = useState(false);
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

  // Listen for external camera-stop signal (tab switch, logout, beforeunload)
  useEffect(() => {
    function handleCameraStop() { setCamOn(false); }
    window.addEventListener('bi:stopcamera', handleCameraStop);
    return () => window.removeEventListener('bi:stopcamera', handleCameraStop);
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

  function handleToggleCam() {
    setCamOn(prev => !prev);
    setCamError(false);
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
    // Bumping stopSignal forces Joystick to reset + call onStop() → sendMotor(0,0),
    // even mid-drag — works regardless of joystick state (FR-003).
    setStopSignal(s => s + 1);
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
    // apiFetch() resolves to null on any failure (401/network/non-2xx) rather than
    // throwing — same contract loadEvents() above relies on, no try/catch needed.
    const motor = await apiFetch('/api/motor/status');
    const wifi = await getWifiStatus();
    setMotorStatus(motor);
    setWifiStatus(wifi);
    setStatusState(motor ? 'data' : 'error');
  }

  const token = getToken();

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-6 lg:px-8">
      {/* Header hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-50 to-indigo-50 p-6 md:p-8">
        <div className="max-w-lg">
          <div className="flex items-center gap-2 text-2xl font-extrabold text-slate-800">
            Giám sát <ShieldCheck className="h-6 w-6 text-brand-500" />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Quan sát, trò chuyện và đồng hành cùng Bi mọi lúc, mọi nơi.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
            <Star className="h-4 w-4 shrink-0 text-amber-400" />
            Bi luôn học tập và vui chơi an toàn trong tầm mắt của bạn.
          </div>
        </div>
        <img
          src={deskImg}
          alt=""
          className="pointer-events-none absolute -right-4 bottom-0 hidden h-40 w-auto sm:block md:h-48"
        />
      </div>

      {/* Camera + Mic */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-3xl bg-white p-5 shadow-[var(--clay-shadow)] lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Video className="h-5 w-5 text-brand-500" />
              Camera của Bi
              {camOn && !camError && (
                <span className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Trực tiếp
                </span>
              )}
            </div>
            <button
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600"
              onClick={handleToggleCam}
            >
              {camOn ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {camOn ? 'Tắt Camera' : 'Bật Camera'}
            </button>
          </div>
          <div className="mt-4 aspect-video overflow-hidden rounded-2xl bg-slate-100">
            {camOn && !camError ? (
              <img
                className="h-full w-full object-cover"
                src={`/api/camera?auth=${encodeURIComponent(token)}`}
                alt="Camera feed"
                onError={() => setCamError(true)}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                {camError ? <CameraOff className="h-10 w-10" /> : <Camera className="h-10 w-10" />}
                <p className="text-sm">{camError ? 'Camera không khả dụng' : 'Nhấn "Bật Camera" để xem'}</p>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-[var(--clay-shadow)]">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <img src={logoImg} alt="" className="h-5 w-5" />
            Nói chuyện với Bi
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Nhấn để bật micro và nói chuyện trực tiếp với robot.
          </p>
          <div className="mt-5 flex flex-col items-center gap-3">
            <div className={`flex h-16 w-16 items-center justify-center rounded-full ${momMicOn ? 'animate-pulse bg-brand-500' : 'bg-brand-100'}`}>
              <Mic className={`h-7 w-7 ${momMicOn ? 'text-white' : 'text-brand-500'}`} />
            </div>
            {momMicOn && (
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--danger)]">
                <span className="h-2 w-2 rounded-full bg-[var(--danger)]" />
                Mẹ đang nói — Bi đang tạm dừng
              </p>
            )}
            {!momMicOn ? (
              <button
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600"
                onClick={handleStartMomMic}
              >
                <Mic className="h-4 w-4" /> Bật micro
              </button>
            ) : (
              <button
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                onClick={handleStopMomMic}
              >
                <X className="h-4 w-4" /> Kết thúc
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Events + Control */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-3xl bg-white p-5 shadow-[var(--clay-shadow)] lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Bell className="h-5 w-5 text-brand-500" /> Sự kiện gần đây
            </div>
            <button
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-600"
              onClick={loadEvents}
            >
              <RefreshCw className="h-4 w-4" /> Làm mới
            </button>
          </div>
          <div className="mt-4">
            {eventsState === 'loading' && (
              <div className="flex flex-col items-center gap-2 py-8 text-slate-400">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="text-sm">Đang tải sự kiện...</span>
              </div>
            )}
            {eventsState === 'error' && (
              <div className="flex flex-col items-center gap-2 py-8 text-slate-400">
                <AlertTriangle className="h-6 w-6" />
                <span className="text-sm">Không tải được sự kiện.</span>
                <button className="text-sm font-medium text-brand-500" onClick={loadEvents}>Thử lại</button>
              </div>
            )}
            {eventsState === 'empty' && (
              <div className="flex flex-col items-center gap-2 py-8 text-slate-400">
                <Inbox className="h-6 w-6" />
                <span className="text-sm">Chưa có sự kiện nào.</span>
              </div>
            )}
            {eventsState === 'data' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {events.map((evt, i) => {
                  const meta = eventMeta(evt.type);
                  const Icon = meta.alert ? AlertTriangle : Bell;
                  return (
                    <div key={evt.id || i} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.className}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {evt.message || evt.type || 'Sự kiện'}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="text-xs text-slate-400">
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
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-[var(--clay-shadow)]">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Gamepad2 className="h-5 w-5 text-brand-500" /> Điều khiển robot
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Giữ joystick để di chuyển liên tục, thả ra để dừng.
          </p>
          <div className="mt-5 flex flex-col items-center gap-4">
            <Joystick
              onMove={(vx, vy) => sendMotor(vx, vy)}
              onStop={() => sendMotor(0, 0)}
              forceStop={stopSignal}
            />
            <div className="flex w-full gap-2">
              <button
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-600 hover:bg-red-100"
                onClick={handleStopButton}
              >
                <Square className="h-4 w-4" /> Dừng
              </button>
              <button
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                onClick={handleGoHome}
              >
                <Home className="h-4 w-4" /> Về đế sạc
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Placeholders + connection status */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <details className="group rounded-2xl bg-white p-4 shadow-[var(--clay-shadow)]">
          <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-slate-700">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-500" /> Thời gian online hôm nay
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 flex flex-col items-center gap-1 py-4 text-slate-400">
            <Clock className="h-6 w-6" />
            <p className="text-sm">Chưa hỗ trợ — tính năng đang được phát triển.</p>
          </div>
        </details>

        <details className="group rounded-2xl bg-white p-4 shadow-[var(--clay-shadow)]">
          <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-slate-700">
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-500" /> Lịch sử di chuyển
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 flex flex-col items-center gap-1 py-4 text-slate-400">
            <MapPin className="h-6 w-6" />
            <p className="text-sm">Chưa hỗ trợ — tính năng đang được phát triển.</p>
          </div>
        </details>

        <details
          className="group rounded-2xl bg-white p-4 shadow-[var(--clay-shadow)]"
          onToggle={(e) => { if (e.target.open) loadConnectionStatus(); }}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-slate-700">
            <span className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-brand-500" /> Thiết bị & kết nối
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 py-1">
            {statusState === 'loading' && (
              <div className="flex items-center gap-2 py-3 text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" /><span className="text-sm">Đang kiểm tra...</span>
              </div>
            )}
            {statusState === 'error' && (
              <div className="flex items-center gap-2 py-3 text-slate-400">
                <AlertTriangle className="h-4 w-4" /><span className="text-sm">Không kết nối được tới robot.</span>
              </div>
            )}
            {statusState === 'data' && motorStatus && (
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Trạng thái</span>
                  <span className={`inline-flex items-center gap-1.5 font-medium ${motorStatus.connected ? 'text-emerald-500' : 'text-red-500'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${motorStatus.connected ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    {motorStatus.connected ? 'Đã kết nối' : 'Không kết nối'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Chế độ</span>
                  <span className="font-medium text-slate-700">
                    {motorStatus.mode === 'serial' ? 'Thiết bị thật' : 'Giả lập'}
                  </span>
                </div>
                {motorStatus.last_command?.command && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Lệnh gần nhất</span>
                    <span className="font-medium text-slate-700">{motorStatus.last_command.command}</span>
                  </div>
                )}
                {wifiStatus?.ip && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Địa chỉ</span>
                    <span className="font-medium text-slate-700">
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
