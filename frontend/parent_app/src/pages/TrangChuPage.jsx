import { Link } from 'react-router-dom';
import { useAuth } from '../app/auth.jsx';
import Icon from '../components/Icon.jsx';
import BiFace from '../components/BiFace.jsx';
import {
  DATA_ALERT,
  DATA_ACTION,
  DATA_FULL,
  DATA_ONE,
  DATA_EMPTY,
  DATA_OFFLINE,
  DATA_LOADING,
  DATA_TEST_PARENT,
} from './trangchu/mockData.js';
import robotUrl from '../assets/robot/wave.png';

// ── ĐỔI KỊCH BẢN XEM Ở ĐÂY ──
// DATA_FULL (3 con) | DATA_ONE (1 con) | DATA_ALERT | DATA_ACTION | DATA_OFFLINE
// | DATA_EMPTY | DATA_LOADING
//
// Tài khoản thật vẫn fail-closed về DATA_EMPTY khi màn chưa nối API. Chỉ test_parent được
// dùng fixture có dữ liệu để review giao diện end-to-end.
const DEFAULT_SCENARIO = DATA_FULL;
void DATA_ALERT;
void DATA_ACTION;
void DATA_ONE;
void DATA_OFFLINE;
void DATA_LOADING;

// docs/UI_LAYOUT.md §1 — Trang chủ THUẦN THÔNG TIN. Ba nút hành động nhanh cũ (Tạm dừng /
// Giao bài / Hỏi Bi) đã GỠ (§1a): Tạm dừng → Giám sát, Giao bài → Chi tiết từng con,
// Hỏi Bi → lối tắt sidebar. Ngoại lệ DUY nhất có nút là khối cảnh báo.
//
// Bi FAB do AppShell render (tròn, mọi breakpoint) — màn này KHÔNG tự vẽ FAB.
//
// Nhịp dọc dùng clamp(12px,2vw,24px) theo §0.2 (cấm đóng cứng px cho gap). Cỡ chữ giữ nguyên
// thang 14/16/20/40 — cấm clamp/vw cho font-size (§0.6). MỘT breakpoint 1024 (Tailwind `lg`).
const STACK_GAP = 'gap-[clamp(12px,2vw,24px)]';

function initialOf(name) {
  const last = name.trim().split(/\s+/).pop() || name;
  return last.charAt(0).toUpperCase();
}

// Lời chào — đổi nội dung theo trạng thái (§1b). Phần tử cỡ 40 (text-hero) của màn; §0.6 cho phép
// đúng một tiêu đề/lời chào cỡ 40 nhưng không bắt buộc.
function Greeting({ greeting, staleAt, onRetry }) {
  return (
    <section className="flex items-start gap-3">
      <BiFace state={greeting.biState} size={32} className="mt-1 shrink-0 rounded-lg" />
      <div className="min-w-0">
        <h1 className="text-hero font-bold">{greeting.title}</h1>
        <p className="text-l text-muted">{greeting.subtitle}</p>
        {staleAt && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 flex min-h-11 w-fit items-center gap-2 rounded-xl border border-line bg-surface px-4 text-m font-semibold text-ink hover:bg-surface-2"
          >
            <Icon name="rotate-cw" size={18} />
            Thử lại
          </button>
        )}
      </div>
    </section>
  );
}

// Khối cảnh báo — xếp chồng kiểu iPhone (§1c): 1 cảnh báo bung đầy đủ + phần còn lại thu thành
// một dòng "Còn N khác". 3 hay 10 cảnh báo chiếm CÙNG chiều cao. 0 cảnh báo → không chiếm chỗ.
// Đỏ đặc + chữ trắng KHÔNG đạt AA (DESIGN_SPEC §10), nên nút chính dùng brand (đạt AA);
// đỏ chỉ sống ở nền err-soft, viền và glyph.
function AlertBlock({ alerts }) {
  if (!alerts.length) return null;
  const [first, ...rest] = alerts;
  return (
    <section
      role="alert"
      aria-label="Cảnh báo an toàn"
      className="rounded-2xl border border-err bg-err-soft p-4"
    >
      <div className="flex items-start gap-2">
        <Icon name="alert-triangle" size={24} className="mt-0.5 shrink-0 text-err" />
        <div className="min-w-0 flex-1">
          <p className="text-m font-semibold text-ink">{first.text}</p>
          <p className="text-s text-ink-2">{first.detail}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          to={first.to}
          className="flex min-h-11 items-center rounded-xl bg-brand px-4 text-m font-semibold text-on-brand hover:bg-brand-strong"
        >
          Mở camera ngay
        </Link>
        <button
          type="button"
          className="flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-m font-semibold text-ink hover:bg-surface-2"
        >
          Đã xử lý
        </button>
      </div>
      {rest.length > 0 && (
        <p className="mt-3 text-s text-ink-2">
          Còn {rest.length} cảnh báo khác ·{' '}
          <Link to="/giam-sat" className="font-semibold text-ink underline">
            Xem tất cả
          </Link>
        </p>
      )}
    </section>
  );
}

// Thẻ trạng thái con — MỘT DÒNG NGANG (§1e). Bấm vào → Chi tiết từng con (§6). Con có cảnh báo →
// viền err + badge "Cần chú ý". Số con tuỳ gia đình → auto-fit (cấm auto-fill, §0.4).
function ChildRow({ child, stale }) {
  const att = child.row.needsAttention;
  const info = [child.row.activity, child.row.location, child.row.duration, child.row.battery];
  return (
    <Link
      to={`/con/${child.id}`}
      className={`flex min-h-16 items-center gap-3 rounded-2xl border bg-surface p-3 hover:bg-surface-2 ${
        att ? 'border-err' : 'border-line'
      }`}
    >
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-m font-bold text-brand"
      >
        {initialOf(child.name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={`truncate text-m font-semibold ${stale ? 'text-muted' : 'text-ink'}`}>
            {child.name}
          </span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-s font-medium ${
              att ? 'bg-err-soft text-ink' : 'bg-surface-2 text-muted'
            }`}
          >
            {child.row.badge}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-s text-muted">{info.join(' · ')}</span>
      </span>
      <Icon name="chevron-right" size={18} className="shrink-0 text-faint" />
    </Link>
  );
}

function ChildList({ learners, stale }) {
  return (
    <section aria-label="Trạng thái các con">
      <ul className={`grid ${STACK_GAP} grid-cols-[repeat(auto-fit,minmax(300px,1fr))]`}>
        {learners.map((c) => (
          <li key={c.id}>
            <ChildRow child={c} stale={stale} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// Ô "Vị trí robot" — placeholder viền đứt, badge "Sắp có" (§1b). Không giả vờ có dữ liệu.
function RobotLocationBox() {
  return (
    <section
      aria-label="Vị trí robot"
      className="flex flex-col rounded-2xl border border-dashed border-line p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-m font-bold text-ink">Vị trí robot</h2>
        <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-s font-medium text-muted">
          Sắp có
        </span>
      </div>
      <p className="mt-2 text-s text-muted">
        Bản đồ vị trí robot trong nhà sẽ hiện ở đây khi tính năng sẵn sàng.
      </p>
    </section>
  );
}

// Ô "Nhắc nhở hôm nay" — CỐ ĐỊNH 3–4 dòng + "Xem tất cả" (§1f). Không nở theo số lượng.
function RemindersBox({ reminders }) {
  return (
    <section
      aria-label="Nhắc nhở hôm nay"
      className="flex flex-col rounded-2xl border border-line bg-surface p-4"
    >
      <h2 className="text-m font-bold text-ink">Nhắc nhở hôm nay</h2>
      <ul className="mt-2 flex flex-col gap-1">
        {reminders.slice(0, 4).map((r) => (
          <li key={r.id} className="flex items-baseline gap-2 text-s">
            <span className="tabular shrink-0 text-muted">{r.time}</span>
            <span className="min-w-0 flex-1 truncate text-ink">{r.text}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/nhac-nho"
        className="mt-2 inline-flex w-fit items-center gap-1 text-s font-semibold text-brand"
      >
        Xem tất cả
        <Icon name="chevron-right" size={16} />
      </Link>
    </section>
  );
}

// Nhà mới (§1b rỗng): lời mời + Bi minh hoạ lớn — chỗ DUY nhất Trang chủ vẽ Bi cỡ lớn.
function EmptyHome({ greeting }) {
  return (
    <div className="flex flex-col items-center py-6 text-center">
      <img src={robotUrl} alt="" className="h-40 w-40" />
      <div className="mt-10 flex flex-col items-center gap-2">
        <h1 className="max-w-[20ch] text-hero font-bold">{greeting.title}</h1>
        <p className="max-w-[44ch] text-l text-muted">{greeting.subtitle}</p>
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
    <div
      className={`flex flex-col ${STACK_GAP} motion-safe:animate-pulse`}
      aria-busy="true"
      aria-label="Đang tải Trang chủ"
    >
      <div className="h-12 w-3/4 rounded-xl bg-surface-2" />
      <div className={`grid ${STACK_GAP} grid-cols-[repeat(auto-fit,minmax(300px,1fr))]`}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 rounded-2xl bg-surface-2" />
        ))}
      </div>
      <div className={`grid ${STACK_GAP} lg:grid-cols-2`}>
        <div className="h-28 rounded-2xl bg-surface-2" />
        <div className="h-28 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

export default function TrangChuPage() {
  const { user } = useAuth();
  const data = user?.username === 'test_parent' ? DATA_TEST_PARENT : DEFAULT_SCENARIO;

  if (data.status === 'loading') return <HomeSkeleton />;
  if (data.status === 'empty') return <EmptyHome greeting={data.greeting} />;

  // Mất mạng: thông tin cũ Ở LẠI và hạ MÀU xuống --muted, KHÔNG giả làm "chưa có dữ liệu".
  const stale = data.status === 'offline';
  // Màn còn chạy bằng dữ liệu giả → "Thử lại" = tải lại trang. TODO: nối services/api.js.
  const onRetry = () => window.location.reload();

  return (
    <div className={`flex flex-col ${STACK_GAP}`}>
      <Greeting greeting={data.greeting} staleAt={data.staleAt} onRetry={onRetry} />
      <AlertBlock alerts={data.alerts} />
      <ChildList learners={data.children} stale={stale} />
      <section aria-label="Vị trí robot và nhắc nhở" className={`grid ${STACK_GAP} lg:grid-cols-2`}>
        <RobotLocationBox />
        <RemindersBox reminders={data.reminders} />
      </section>
    </div>
  );
}
