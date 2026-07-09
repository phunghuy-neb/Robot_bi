import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  MapPin,
  MessageCircle,
  SmilePlus,
  Sparkles,
  Timer,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { DATA_FULL, DATA_EMPTY, DATA_LOADING } from './trangchu/mockData.js';
import logoUrl from '../assets/robot/logo.png';
import waveUrl from '../assets/robot/wave.png';

// ── ĐỔI KỊCH BẢN XEM Ở ĐÂY: DATA_FULL | DATA_EMPTY | DATA_LOADING ──
const SCENARIO = DATA_FULL;
// (giữ import đủ 3 kịch bản để đổi nhanh không phải sửa dòng import)
void DATA_EMPTY;
void DATA_LOADING;

const STAT_META = {
  chat: { icon: MessageCircle, tile: 'bg-info-soft text-info' },
  minutes: { icon: Timer, tile: 'bg-b-100 text-b-700' },
  emotion: { icon: SmilePlus, tile: 'bg-ok-soft text-ok' },
  tasks: { icon: CheckCircle2, tile: 'bg-warn-soft text-warn' },
};

const ACTIVITY_META = {
  learning: { icon: GraduationCap, tile: 'bg-info-soft text-info' },
  story: { icon: BookOpen, tile: 'bg-b-100 text-b-700' },
  default: { icon: Bell, tile: 'bg-surface-2 text-ink-2' },
};

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 14) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

// Thanh trên gọn: logo + tên app | chọn bé | chuông. Không hero to.
function TopBar({ data, childId, onChildChange }) {
  return (
    <header className="flex items-center gap-3">
      <img src={logoUrl} alt="" className="h-8 w-8 rounded-lg" />
      <span className="font-display text-base font-bold">Robot Bi</span>
      <div className="ms-auto flex items-center gap-2">
        {data.loading ? (
          <span
            className="h-11 w-24 rounded-xl bg-surface-2 motion-safe:animate-pulse"
            aria-hidden="true"
          />
        ) : data.children.length > 0 ? (
          <label className="relative block">
            <span className="sr-only">Chọn bé</span>
            <select
              value={childId}
              onChange={(e) => onChildChange(e.target.value)}
              className="h-11 appearance-none rounded-xl border border-line bg-surface ps-3 pe-8 text-sm font-medium text-ink"
            >
              {data.children.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </label>
        ) : (
          <span className="text-xs text-muted">Chưa có hồ sơ bé</span>
        )}
        <button
          type="button"
          aria-label="Thông báo"
          className="relative flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
        >
          <Bell size={20} aria-hidden="true" />
          {data.alert && (
            <span className="absolute end-3 top-3 h-2 w-2 rounded-full bg-err" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}

function StatusLine({ data }) {
  const online = data.robotOnline;
  const label = data.loading ? 'Đang kết nối Bi…' : online ? 'Bi đang hoạt động' : 'Bi chưa kết nối';
  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <span>{greeting()} ·</span>
      <span
        className={`inline-flex h-2 w-2 shrink-0 rounded-full ${online ? 'bg-ok' : 'bg-faint'}`}
        aria-hidden="true"
      />
      <span className={online ? 'font-medium text-ink-2' : ''}>{label}</span>
    </p>
  );
}

// LUẬT AA (DESIGN_SPEC mục 10, phương án b): nền --warn-soft + chữ --ink/--ink-2;
// --warn chỉ dùng cho icon — không bao giờ làm màu chữ trên nền sáng.
function AlertBanner({ alert }) {
  return (
    <Link
      to="/giam-sat"
      role="alert"
      className="flex items-center gap-3 rounded-2xl bg-warn-soft p-4 shadow-c-md hover:-translate-y-0.5 hover:shadow-c-lg motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 motion-safe:ease-out"
    >
      <AlertTriangle size={24} className="shrink-0 text-warn" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{alert.title}</span>
        <span className="block truncate text-xs text-ink-2">{alert.detail}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-ink-2" aria-hidden="true" />
    </Link>
  );
}

// Xu hướng: LUÔN kèm icon mũi tên (không chỉ dựa màu); chữ tối theo LUẬT AA,
// màu semantic --ok/--err chỉ nằm ở icon + nền -soft.
function TrendChip({ trend }) {
  if (!trend) return null;
  const up = trend.dir === 'up';
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-ink ${
        up ? 'bg-ok-soft' : 'bg-err-soft'
      }`}
    >
      <Icon size={14} className={up ? 'text-ok' : 'text-err'} aria-hidden="true" />
      <span>{trend.text}</span>
      <span className="sr-only">{up ? '(tăng)' : '(giảm)'}</span>
    </span>
  );
}

// Thẻ tóm tắt — thuần hiển thị, KHÔNG hover-lift (spec mục 2: lift chỉ cho thẻ bấm được).
function StatCard({ stat }) {
  const meta = STAT_META[stat.key] || STAT_META.chat;
  const Icon = meta.icon;
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-c-md">
      <div className="flex items-center gap-2">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.tile}`}>
          <Icon size={24} aria-hidden="true" />
        </span>
        <span className="min-w-0 truncate text-sm font-semibold">{stat.label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="tabular font-display text-2xl font-bold leading-tight">{stat.value}</span>
        {stat.unit && <span className="text-xs text-muted">{stat.unit}</span>}
      </div>
      <TrendChip trend={stat.trend} />
    </div>
  );
}

function RobotRoomCard({ room }) {
  return (
    <section className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-c-md">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-b-100 text-b-700">
        <MapPin size={24} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{room.name}</div>
        <div className="truncate text-xs text-muted">{room.detail}</div>
      </div>
      <Link
        to="/giam-sat"
        className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-brand hover:bg-surface-2"
      >
        Xem
        <ChevronRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}

function ActivityCard({ activities }) {
  return (
    <section className="rounded-2xl bg-surface p-4 shadow-c-md">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold">Hoạt động gần nhất</h2>
        <Link
          to="/nhat-ky"
          className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-brand hover:bg-surface-2"
        >
          Xem tất cả
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <ul className="flex flex-col">
        {activities.map((a) => {
          const meta = ACTIVITY_META[a.kind] || ACTIVITY_META.default;
          const Icon = meta.icon;
          return (
            <li key={a.id} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.tile}`}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{a.text}</span>
              <span className="tabular shrink-0 text-xs text-muted">{a.time}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Empty state có chủ đích (spec mục 9): mascot + một câu mời gọi ấm áp + ĐÚNG 1 nút hành động.
function EmptyHome() {
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl bg-surface p-8 text-center shadow-c-md">
      <img src={waveUrl} alt="" className="h-28 w-28" />
      <h2 className="font-display text-base font-bold">Bi đã sẵn sàng làm quen với bé rồi!</h2>
      <p className="max-w-[40ch] text-sm text-muted">
        Khi bé bắt đầu trò chuyện và học cùng Bi, tóm tắt mỗi ngày của bé sẽ hiện ở đây.
      </p>
      <Link
        to="/hoc-tap"
        className="flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong"
      >
        Bắt đầu học cùng Bi
      </Link>
    </section>
  );
}

// Skeleton: khối bo góc, nhấp nháy qua opacity (animate-pulse) — không màn trắng.
function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-4 motion-safe:animate-pulse" aria-busy="true" aria-label="Đang tải Trang chủ">
      <div className="h-4 w-32 rounded-full bg-surface-2" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-surface-2" />
        ))}
      </div>
      <div className="h-20 rounded-2xl bg-surface-2" />
      <div className="h-44 rounded-2xl bg-surface-2" />
    </div>
  );
}

// Khung chat Bi: khung rỗng + 2 chip gợi ý (chưa cần chat thật).
function BiChatFrame() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl bg-surface-2 p-4 text-center">
        <img src={waveUrl} alt="" className="h-16 w-16" />
        <p className="text-sm text-muted">Bi sẽ tóm tắt ngày của bé tại đây. Chọn một gợi ý bên dưới nhé!</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {['Hôm nay bé học gì?', 'Cảm xúc của bé thế nào?'].map((q) => (
          <button
            key={q}
            type="button"
            className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink-2 hover:bg-surface-2"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

// Panel Bi ghim ở right rail (lg trở lên) — thay cho FAB.
function BiRailPanel() {
  return (
    <section className="rounded-2xl bg-surface p-4 shadow-c-md" aria-label="Hỏi Bi về hôm nay">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-b-100 text-b-700">
          <Sparkles size={24} aria-hidden="true" />
        </span>
        <h2 className="font-display text-base font-bold">Hỏi Bi về hôm nay</h2>
      </div>
      <BiChatFrame />
    </section>
  );
}

// Khung chat trượt lên từ đáy (mobile/tablet) — animation chỉ transform/opacity,
// bọc motion-safe (cộng thêm lưới reduced-motion toàn cục trong styles.css).
function BiSheet({ onClose }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Hỏi Bi về hôm nay">
      <button
        type="button"
        aria-label="Đóng khung chat"
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 motion-safe:transition-opacity motion-safe:duration-200 ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 rounded-t-2xl bg-overlay p-4 pb-[calc(env(safe-area-inset-bottom)+16px)] shadow-c-lg motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ${
          shown ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold">Hỏi Bi về hôm nay</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            autoFocus
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <BiChatFrame />
      </div>
    </div>
  );
}

export default function TrangChuPage() {
  const data = SCENARIO;
  const [childId, setChildId] = useState(data.children[0]?.id || '');
  const [chatOpen, setChatOpen] = useState(false);
  const isEmpty = !data.loading && data.stats.length === 0;

  return (
    <div className="flex flex-col gap-4">
      <TopBar data={data} childId={childId} onChildChange={setChildId} />
      <StatusLine data={data} />

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          {data.loading ? (
            <HomeSkeleton />
          ) : isEmpty ? (
            <EmptyHome />
          ) : (
            <>
              {data.alert && <AlertBanner alert={data.alert} />}
              <section aria-label="Tóm tắt hôm nay" className="flex flex-col gap-3">
                <h2 className="font-display text-base font-bold">Tóm tắt hôm nay</h2>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {data.stats.map((s) => (
                    <StatCard key={s.key} stat={s} />
                  ))}
                </div>
              </section>
              {data.robotRoom && <RobotRoomCard room={data.robotRoom} />}
              <ActivityCard activities={data.activities} />
            </>
          )}
        </div>

        {/* Right rail (lg): panel Bi ghim thay FAB */}
        <aside className="hidden lg:sticky lg:top-20 lg:block">
          <BiRailPanel />
        </aside>
      </div>

      {/* Nút Bi ngữ cảnh — FAB pill nổi trên bottom-nav, tôn trọng safe-area (spec mục 7) */}
      {!data.loading && !chatOpen && (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className="fixed end-4 bottom-[calc(env(safe-area-inset-bottom)+72px)] z-40 flex h-12 items-center gap-2 rounded-full bg-brand px-4 shadow-c-lg hover:-translate-y-0.5 hover:bg-brand-strong motion-safe:transition-transform motion-safe:duration-200 md:bottom-6 lg:hidden"
        >
          <Sparkles size={20} className="text-on-brand" aria-hidden="true" />
          <span className="text-sm font-semibold text-on-brand">Hỏi Bi về hôm nay</span>
        </button>
      )}
      {chatOpen && <BiSheet onClose={() => setChatOpen(false)} />}
    </div>
  );
}
