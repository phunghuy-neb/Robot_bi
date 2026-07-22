import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../app/auth.jsx';
import Icon from '../components/Icon.jsx';
import BiFace from '../components/BiFace.jsx';
import {
  DATA_ALERT,
  DATA_ACTION,
  DATA_FULL,
  DATA_EMPTY,
  DATA_OFFLINE,
  DATA_LOADING,
  DATA_TEST_PARENT,
} from './trangchu/mockData.js';
import robotUrl from '../assets/robot/wave.png';

// ── ĐỔI KỊCH BẢN XEM Ở ĐÂY ──
// DATA_ALERT | DATA_ACTION | DATA_FULL | DATA_EMPTY | DATA_OFFLINE | DATA_LOADING
//
// Tài khoản thật vẫn fail-closed về DATA_EMPTY khi màn chưa nối API. Chỉ test_parent
// được dùng fixture có dữ liệu để review giao diện end-to-end.
const DEFAULT_SCENARIO = DATA_EMPTY;
void DATA_ALERT;
void DATA_ACTION;
void DATA_FULL;
void DATA_OFFLINE;
void DATA_LOADING;

// Khuôn chung của mọi màn (docs/UI_LAYOUT.md mục 0.5):
//   một câu cỡ 40 → thứ đang sống → việc làm được → danh sách hàng cuộn được → Bi FAB.
// Bi FAB do AppShell render (pill ở mọi breakpoint) — màn này KHÔNG tự vẽ FAB,
// và KHÔNG còn panel "Hỏi Bi về hôm nay" ghim cạnh phải (quyết định 2026-07-09).

// Dải CẢNH BÁO AN TOÀN — chỗ DUY NHẤT trên Trang chủ được dùng `--err`.
//
// LUẬT AA (DESIGN_SPEC mục 10): nền `--err-soft` + chữ `--ink`; `--err` chỉ sống ở glyph và viền.
// Đỏ đặc với chữ trắng KHÔNG đạt AA ở dark mode (--err dark = #f87171, chữ trắng ≈ 2.5:1),
// nên cảnh báo nặng nhất của app vẫn phải đi qua đúng cái luật ấy.
function AlertStrip({ alert }) {
  return (
    <section
      role="alert"
      aria-label="Cảnh báo an toàn"
      className="flex flex-col gap-2 rounded-2xl border border-err bg-err-soft p-4 sm:flex-row sm:items-center"
    >
      <Icon name="alert-triangle" size={24} className="shrink-0 text-err" />
      <div className="min-w-0 flex-1">
        <p className="text-m font-semibold text-ink">{alert.text}</p>
        <p className="text-s text-ink-2">{alert.detail}</p>
      </div>
      <Link
        to={alert.to}
        className="flex min-h-11 shrink-0 items-center rounded-xl border border-err bg-surface px-4 text-m font-semibold text-ink hover:bg-surface-2"
      >
        {alert.cta}
      </Link>
    </section>
  );
}

// Dải "việc cần làm" — chỉ hiện khi có việc, và là chỗ DUY NHẤT trên Trang chủ
// được dùng màu bão hoà. Một nút chính.
function ActionStrip({ action }) {
  return (
    <section
      aria-label="Việc cần làm"
      className="flex flex-col gap-2 rounded-2xl bg-brand p-4 sm:flex-row sm:items-center"
    >
      <p className="min-w-0 flex-1 text-m font-semibold text-on-brand">
        {action.text} · <span className="tabular">{action.time}</span>
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          className="min-h-11 rounded-xl bg-on-brand px-4 text-m font-semibold text-brand"
        >
          {action.primary}
        </button>
        <button
          type="button"
          className="min-h-11 rounded-xl px-4 text-m font-medium text-on-brand hover:bg-brand-strong"
        >
          {action.secondary}
        </button>
      </div>
    </section>
  );
}

// Bộ chọn người học — CHỈ hiện khi người xem có >1 người học.
function ChildPicker({ learners, childId, onChange }) {
  if (learners.length <= 1) return null;
  return (
    <label className="relative block shrink-0">
      <span className="sr-only">Chọn người học</span>
      <select
        value={childId || ''}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 appearance-none rounded-xl border border-line bg-surface ps-3 pe-9 text-s font-medium text-ink"
      >
        {learners.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        size={16}
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted"
      />
    </label>
  );
}

// Hero: avatar Bi 32px + MỘT CÂU tiếng Việt cỡ 40 + câu phụ cỡ 20.
// Thứ to nhất trên màn là một câu, không phải một con số.
// Đây là phần tử cỡ 40 DUY NHẤT của Trang chủ.
function Hero({ hero, staleAt, onRetry }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-start gap-2">
        <BiFace state={hero.biState} size={32} className="mt-1.5 rounded-lg" />
        <h2 className="min-w-0 text-hero font-bold">{hero.title}</h2>
      </div>
      <p className="text-l text-muted">{hero.subtitle}</p>
      {staleAt && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-8 flex min-h-11 w-fit items-center gap-2 rounded-xl border border-line bg-surface px-4 text-m font-semibold text-ink"
        >
          <Icon name="rotate-cw" size={18} />
          Thử lại
        </button>
      )}
    </section>
  );
}

// Ba chỉ số TRẦN trên nền — KHÔNG thẻ, không viền, không bóng.
// Phép thử: bỏ viền và bóng đi, người dùng có mất thông tin nào không? Không → bỏ.
// Không con số nào hiện ra mà thiếu nguồn: thiếu nguồn thì ghi chú trung thực ngay dưới.
function StatRow({ stats, stale = false }) {
  // Ba chỉ số là ba nhóm rời nhau: cách 32px (48px từ md). Trong mỗi chỉ số: 4px.
  //
  // Số liệu CŨ hạ MÀU (--ink → --muted, 4.7:1 — đạt AA), KHÔNG hạ opacity.
  // Làm mờ chữ để nói "cái này cũ" là bắt phụ huynh trả giá bằng khả năng đọc con số cuối cùng
  // robot gửi về. Trạng thái "cũ" đã được nói bằng chữ ở câu phụ ("Số liệu bên dưới là của 14:02.").
  return (
    <section aria-label="Tóm tắt hôm nay" className="flex flex-wrap gap-x-8 gap-y-8 md:gap-x-12">
      {stats.map((s) => (
        <div key={s.key} className="flex flex-col gap-1">
          <span className={`tabular text-l font-bold ${stale ? 'text-muted' : 'text-ink'}`}>{s.value}</span>
          <span className="min-h-[42px] max-w-[16ch] text-s text-muted">{s.label}</span>
          {/* --faint (#8a8aa3) chỉ đạt 3.4:1 trên --surface → KHÔNG dùng cho chữ. Chỉ icon/viền. */}
          {s.note && <span className="max-w-[24ch] text-s text-muted italic">{s.note}</span>}
        </div>
      ))}
    </section>
  );
}

// Danh sách hàng — không phải thẻ. Cuộn theo trang.
function ActivityList({ activities, stale = false }) {
  return (
    <section aria-label="Hoạt động gần nhất">
      <h3 className="text-m font-bold">Hoạt động gần nhất</h3>
      <ul className="mt-2 flex flex-col">
        {activities.map((a) => (
          <li key={a.id} className="flex min-h-14 items-center gap-2 border-b border-line py-2 last:border-0">
            <Icon name={a.icon} size={20} className="text-muted" />
            <span className={`min-w-0 flex-1 text-m ${stale ? 'text-muted' : ''}`}>{a.text}</span>
            <span className="tabular shrink-0 text-s text-muted">{a.time}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RobotColumn({ robot, shortcuts, stale = false }) {
  return (
    <section aria-label="Robot và lối tắt">
      <h3 className="text-m font-bold">Robot & lối tắt</h3>
      {/* Trạng thái robot là DỮ LIỆU → hạ màu khi mất mạng.
          Lối tắt bên dưới là HÀNH ĐỘNG → giữ nguyên độ đậm, vẫn bấm được. */}
      <div className="mt-2 flex items-center gap-2">
        <BiFace state={robot.state} size={32} className="rounded-lg" />
        <div className="min-w-0">
          <div className={`truncate text-m ${stale ? 'text-muted' : ''}`}>{robot.text}</div>
          <div className="truncate text-s text-muted">{robot.detail}</div>
        </div>
      </div>
      <div className="mt-8 flex flex-col gap-2">
        {shortcuts.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-m font-semibold text-ink hover:bg-surface-2"
          >
            <span className="flex-1">{s.label}</span>
            <Icon name="chevron-right" size={18} className="text-faint" />
          </Link>
        ))}
      </div>
    </section>
  );
}

// Nhà mới: câu hero đổi thành lời mời, chỉ số BIẾN MẤT HOÀN TOÀN (không hiện `0`), một nút.
// Đây là chỗ DUY NHẤT trên Trang chủ được vẽ Bi minh hoạ cỡ lớn (ảnh robot đầy đủ).
function EmptyHome({ hero }) {
  // Khoảng cách TƯƠNG PHẢN, không đều tăm tắp: câu + câu phụ là MỘT nhóm (8px);
  // ảnh, nhóm chữ, và nút là ba nhóm rời (40px). Khoảng cách đều chính là thứ tạo
  // cảm giác trống trải — không phải vì có quá nhiều khoảng trắng.
  return (
    <div className="flex flex-col items-center py-6 text-center">
      <img src={robotUrl} alt="" className="h-40 w-40" />
      <div className="mt-10 flex flex-col items-center gap-2">
        <h2 className="max-w-[20ch] text-hero font-bold">{hero.title}</h2>
        <p className="max-w-[44ch] text-l text-muted">{hero.subtitle}</p>
      </div>
      <Link
        to="/gia-dinh"
        className="mt-10 flex min-h-11 items-center rounded-xl bg-brand px-5 text-m font-semibold text-on-brand hover:bg-brand-strong"
      >
        Thêm hồ sơ cho bé
      </Link>
    </div>
  );
}

// Khung xương giữ đúng kích thước thật của từng khối; nhấp nháy chỉ bằng opacity.
function HomeSkeleton() {
  return (
    <div className="flex flex-col motion-safe:animate-pulse" aria-busy="true" aria-label="Đang tải Trang chủ">
      <div className="h-12 w-3/4 rounded-xl bg-surface-2" />
      <div className="mt-2 h-7 w-1/2 rounded-lg bg-surface-2" />
      <div className="mt-10 flex gap-8 md:gap-12">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 w-24 rounded-lg bg-surface-2" />
        ))}
      </div>
      <div className="mt-10 h-56 rounded-2xl bg-surface-2" />
    </div>
  );
}

export default function TrangChuPage() {
  const { user } = useAuth();
  const data = user?.username === 'test_parent' ? DATA_TEST_PARENT : DEFAULT_SCENARIO;
  const [childId, setChildId] = useState(data.childId);

  // Bộ chọn người học phải đổi được NỘI DUNG, không chỉ đổi chữ trong <select>.
  // Câu hero của cảnh-báo / có-việc-cần-làm / mất-mạng nói về TÌNH HUỐNG, không về bé,
  // nên chỉ trạng thái bình yên mới lấy câu hero theo bé.
  const view = useMemo(() => {
    const per = data.byChild?.[childId];
    if (!per) return data;
    return {
      ...data,
      hero: data.status === 'full' ? per.hero : data.hero,
      stats: per.stats,
      activities: per.activities,
      action: data.status === 'action' ? per.action : null,
    };
  }, [data, childId]);

  if (data.status === 'loading') return <HomeSkeleton />;
  if (data.status === 'empty') return <EmptyHome hero={data.hero} />;

  // Số liệu cũ Ở LẠI và hạ MÀU xuống --muted — mất mạng không được giả làm "chưa có dữ liệu",
  // và cũng không được làm chữ khó đọc. Lối tắt là HÀNH ĐỘNG: giữ nguyên độ đậm.
  const stale = view.status === 'offline';

  // TODO: nối apiFetchResult() — khi `error === 'network'` thì giữ số liệu cũ + stale_at,
  // khi `error === 'empty'` mới được render trạng thái rỗng (services/api.js).
  // Màn này còn chạy bằng dữ liệu giả, nên "Thử lại" = tải lại trang.
  const onRetry = () => window.location.reload();

  // Cảnh báo an toàn và "việc cần làm" không bao giờ cùng chiếm dải trên: an toàn thắng.
  const strip = view.alert ? <AlertStrip alert={view.alert} /> : view.action ? <ActionStrip action={view.action} /> : null;

  return (
    <div className="flex flex-col">
      {strip}

      <div className={strip ? 'mt-8' : ''}>
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <Hero hero={view.hero} staleAt={view.staleAt} onRetry={onRetry} />
          <ChildPicker learners={view.children} childId={childId} onChange={setChildId} />
        </div>
      </div>

      <div className="mt-10">
        <StatRow stats={view.stats} stale={stale} />
      </div>

      {/* Khe 2 cột 24px là số ĐÃ CHỐT trong khối quyết định — không phải nhịp trong/giữa nhóm. */}
      <div className="mt-10 lg:grid lg:grid-cols-[2fr_1fr] lg:items-start lg:gap-6">
        <ActivityList activities={view.activities} stale={stale} />
        <div className="mt-10 lg:mt-0">
          {view.robot && <RobotColumn robot={view.robot} shortcuts={view.shortcuts} stale={stale} />}
        </div>
      </div>
    </div>
  );
}
