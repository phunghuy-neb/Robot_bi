import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  Timer,
  SmilePlus,
  CheckCircle2,
  GraduationCap,
  Camera,
  BarChart3,
  RefreshCw,
  Bell,
  AlertTriangle,
  BookOpen,
  Star,
  Music,
} from 'lucide-react';
import { apiFetch } from '../services/api.js';
import { useAuth } from '../app/auth.jsx';
import { useRobot } from '../app/robot.jsx';
import StateBox from '../ui/StateBox.jsx';
import reading from '../assets/robot/reading.png';

const EVENT_META = {
  cry: { icon: AlertTriangle, cls: 'bg-err-soft text-err' },
  safety: { icon: AlertTriangle, cls: 'bg-err-soft text-err' },
  learning: { icon: GraduationCap, cls: 'bg-info-soft text-info' },
  story: { icon: BookOpen, cls: 'bg-info-soft text-info' },
  music: { icon: Music, cls: 'bg-ok-soft text-ok' },
  task: { icon: Star, cls: 'bg-warn-soft text-warn' },
  default: { icon: Bell, cls: 'bg-surface-2 text-ink-2' },
};

function fmtTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  const diffMin = Math.round((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return 'vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  if (diffMin < 60 * 24) return `${Math.floor(diffMin / 60)} giờ trước`;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 14) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

function StatCard({ icon: Icon, value, label, tint }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-c-sm">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon size={22} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <div className="tabular font-display text-2xl font-bold leading-tight">{value}</div>
        <div className="truncate text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}

function Card({ title, onRefresh, children }) {
  return (
    <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{title}</h2>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Tải lại"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-surface-2"
          >
            <RefreshCw size={16} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

const SHORTCUTS = [
  { to: '/hoc-tap', label: 'Vào Học tập', desc: 'Bé học cùng Bi', icon: GraduationCap, cls: 'bg-info-soft text-info' },
  { to: '/giam-sat', label: 'Giám sát', desc: 'Camera & điều khiển', icon: Camera, cls: 'bg-err-soft text-err' },
  { to: '/theo-doi', label: 'Theo dõi học tập', desc: 'Tiến độ từng bé', icon: BarChart3, cls: 'bg-ok-soft text-ok' },
];

export default function TrangChuPage() {
  const { user } = useAuth();
  const { status, lastEvent } = useRobot();

  const [today, setToday] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [weeklyState, setWeeklyState] = useState('loading');
  const [events, setEvents] = useState([]);
  const [eventsState, setEventsState] = useState('loading');
  const [alert, setAlert] = useState(null);

  const loadToday = useCallback(async () => {
    const [daily, tasks, emotion] = await Promise.all([
      apiFetch('/api/analytics/daily'),
      apiFetch('/api/tasks'),
      apiFetch('/api/emotion/today'),
    ]);
    setToday({
      sessions: daily?.conversations ?? 0,
      learningMinutes: daily?.learning_minutes ?? 0,
      emotion: emotion?.dominant || emotion?.dominant_emotion || '😊',
      tasksDone: Array.isArray(tasks) ? tasks.filter((t) => t.completed_today).length : 0,
      tasksTotal: Array.isArray(tasks) ? tasks.length : 0,
    });
  }, []);

  const loadWeekly = useCallback(async () => {
    setWeeklyState('loading');
    const data = await apiFetch('/api/analytics/weekly');
    if (data) {
      setWeekly(data);
      setWeeklyState('data');
    } else {
      setWeeklyState('error');
    }
  }, []);

  const loadEvents = useCallback(async () => {
    setEventsState('loading');
    const data = await apiFetch('/api/events?limit=6');
    const list = data?.events || [];
    if (list.length) {
      setEvents(list);
      setEventsState('data');
    } else if (data) {
      setEventsState('empty');
    } else {
      setEventsState('error');
    }
  }, []);

  useEffect(() => {
    loadToday();
    loadWeekly();
    loadEvents();
  }, [loadToday, loadWeekly, loadEvents]);

  // Sự kiện realtime: refresh feed + hiện cảnh báo nếu là cry/safety
  useEffect(() => {
    if (!lastEvent) return;
    loadEvents();
    if (lastEvent.type === 'cry' || lastEvent.type === 'safety') setAlert(lastEvent);
  }, [lastEvent, loadEvents]);

  const dateStr = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Hero */}
      <section className="kid-surface flex items-center justify-between gap-4 rounded-3xl p-5 md:p-6">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold md:text-3xl">
            {greeting()}, {user?.username}!
          </h2>
          <p className="mt-1 text-sm capitalize text-muted">{dateStr}</p>
          <span
            className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
              status === 'online' ? 'bg-ok-soft text-ok' : 'bg-surface text-muted'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${status === 'online' ? 'bg-ok' : 'bg-faint'}`}
              aria-hidden="true"
            />
            {status === 'online' ? 'Robot Bi đang hoạt động' : 'Robot Bi chưa kết nối'}
          </span>
        </div>
        <img src={reading} alt="" className="hidden h-28 w-28 shrink-0 sm:block md:h-32 md:w-32" />
      </section>

      {/* Cảnh báo realtime */}
      {alert && (
        <div className="flex items-start gap-3 rounded-2xl bg-err-soft p-4" role="alert">
          <AlertTriangle className="mt-0.5 shrink-0 text-err" size={20} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-err">
              {alert.type === 'cry' ? 'Bé đang khóc!' : 'Cảnh báo an toàn nội dung'}
            </div>
            <div className="text-sm text-ink-2">{alert.message || ''}</div>
          </div>
          <button
            type="button"
            onClick={() => setAlert(null)}
            className="min-h-9 rounded-lg px-2 text-sm font-semibold text-muted hover:bg-surface"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Hôm nay */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={MessageCircle} value={today?.sessions ?? '—'} label="Lượt trò chuyện hôm nay" tint="bg-info-soft text-info" />
        <StatCard icon={Timer} value={today?.learningMinutes ?? '—'} label="Phút học hôm nay" tint="bg-warn-soft text-warn" />
        <StatCard icon={SmilePlus} value={today?.emotion ?? '😊'} label="Cảm xúc của bé" tint="bg-ok-soft text-ok" />
        <StatCard
          icon={CheckCircle2}
          value={today ? `${today.tasksDone}/${today.tasksTotal}` : '—'}
          label="Nhiệm vụ hoàn thành"
          tint="bg-err-soft text-err"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Báo cáo tuần */}
        <Card title="📈 Tuần này" onRefresh={loadWeekly}>
          {weeklyState === 'loading' && <StateBox state="loading" />}
          {weeklyState === 'error' && (
            <StateBox state="error" errorText="Không tải được báo cáo tuần." onRetry={loadWeekly} />
          )}
          {weeklyState === 'data' && weekly && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [weekly.total_sessions ?? weekly.sessions ?? weekly.conversations ?? 0, 'Lượt hội thoại'],
                [weekly.total_minutes ?? weekly.minutes ?? weekly.hours ?? 0, 'Phút học'],
                [weekly.homework_count ?? 0, 'Bài tập'],
                [weekly.task_completion ?? weekly.tasks_completed ?? 0, 'Nhiệm vụ xong'],
              ].map(([v, l]) => (
                <div key={l} className="rounded-xl bg-surface-2 p-3 text-center">
                  <div className="tabular font-display text-xl font-bold">{v}</div>
                  <div className="text-xs text-muted">{l}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Hoạt động gần nhất */}
        <Card title="🔔 Hoạt động gần nhất" onRefresh={loadEvents}>
          {eventsState === 'loading' && <StateBox state="loading" />}
          {eventsState === 'error' && (
            <StateBox state="error" errorText="Không tải được sự kiện." onRetry={loadEvents} />
          )}
          {eventsState === 'empty' && (
            <StateBox state="empty" emptyText="Bi đang chờ bé ra chơi!" emptyIcon="🤖" />
          )}
          {eventsState === 'data' && (
            <ul className="flex flex-col">
              {events.map((evt, i) => {
                const meta = EVENT_META[evt.type] || EVENT_META.default;
                const Icon = meta.icon;
                return (
                  <li
                    key={evt.id || evt.db_id || i}
                    className="flex items-center gap-3 border-b border-line py-2.5 last:border-0"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.cls}`}>
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm">{evt.message || evt.type || 'Sự kiện'}</span>
                    <span className="tabular shrink-0 text-xs text-muted">
                      {fmtTime(evt.timestamp || evt.created_at)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* Lối tắt */}
      <div className="grid gap-3 sm:grid-cols-3">
        {SHORTCUTS.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.to}
              to={s.to}
              className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-c-sm transition-transform hover:-translate-y-0.5 hover:shadow-c-md"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.cls}`}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{s.label}</span>
                <span className="block truncate text-xs text-muted">{s.desc}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
