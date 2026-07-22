import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { moreGroupsFor, primaryNavFor } from './nav.js';
import { useAuth } from './auth.jsx';
import { toggleTheme, isDark } from './theme.js';
import { registerToast, showToast, stopCamera, stopMomMic } from '../services/api.js';
import Icon from '../components/Icon.jsx';
import BiFace from '../components/BiFace.jsx';

// Toast singleton — mọi trang gọi showToast() từ services/api.js
function ToastHost() {
  const [msg, setMsg] = useState('');
  const timerRef = useRef(null);
  useEffect(() => {
    registerToast((m) => {
      setMsg(m);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setMsg(''), 3200);
    });
    return () => {
      registerToast(null);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
  if (!msg) return null;
  return (
    <div
      role="status"
      className="fixed bottom-32 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-overlay px-4 py-2.5 text-s font-medium shadow-c-lg md:bottom-20"
    >
      {msg}
    </div>
  );
}

const ROLE_LABEL = { owner: 'Chủ gia đình', parent: 'Phụ huynh', child: 'Bé' };

const FOCUSABLE =
  'a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])';

// Hộp thoại phải: đóng bằng Escape · giữ tiêu điểm bên trong · trả tiêu điểm về nơi đã mở nó.
// Thiếu một trong ba thứ đó, người dùng bàn phím bị bỏ rơi sau lưng lớp phủ.
function useDialog(onClose) {
  const ref = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    const node = ref.current;
    const first = node?.querySelector('[data-autofocus]') || node?.querySelector(FOCUSABLE);
    first?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !node) return;
      const items = [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [onClose]);
  return ref;
}

// Icon của một mục nav: tab Giám sát dùng SVG mặt Bi, còn lại là glyph Lucide.
function NavGlyph({ item, size }) {
  if (item.icon === 'bi-face') return <BiFace state="thuc" size={size} />;
  return <Icon name={item.icon} size={size} />;
}

// Active = viên nền + nhãn đậm (KHÔNG dùng biến thể -filled) — DESIGN_SPEC mục 13.
function SidebarItem({ item, onNavigate }) {
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-m transition-colors ${
          isActive ? 'bg-brand font-semibold text-on-brand' : 'font-medium text-ink-2 hover:bg-surface-2'
        }`
      }
    >
      <NavGlyph item={item} size={20} />
      <span>{item.label}</span>
    </NavLink>
  );
}

function RailItem({ item }) {
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      title={item.label}
      aria-label={item.label}
      className={({ isActive }) =>
        `flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
          isActive ? 'bg-brand text-on-brand' : 'text-ink-2 hover:bg-surface-2'
        }`
      }
    >
      <NavGlyph item={item} size={22} />
    </NavLink>
  );
}

function UserCard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <div className="mt-auto flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-l font-bold text-on-brand">
        {(user.username || '?').charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-s font-semibold">{user.username}</div>
        <div className="text-s text-muted">{ROLE_LABEL[user.role] || user.role}</div>
      </div>
      {/* --err chỉ dành cho nút DỪNG + cảnh báo an toàn (DESIGN_SPEC mục 1) — không dùng ở đây. */}
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-surface hover:text-ink"
        aria-label="Đăng xuất"
        title="Đăng xuất"
        onClick={async () => {
          await signOut();
          navigate('/dang-nhap', { replace: true });
        }}
      >
        <Icon name="log-out" size={18} />
      </button>
    </div>
  );
}

// Bảng "Thêm": MỘT CỘT hẹp 560px canh giữa — đây là mẫu ĐÚNG của màn này, không phải lỗi.
// Bề rộng dư đi ra lề ngoài. 4 nhóm, Nhật ký nằm đầu (docs/UI_LAYOUT.md mục 5).
function MorePanel({ groups, onClose }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const ref = useDialog(onClose);

  return (
    <div ref={ref} className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Thêm">
      <button type="button" aria-label="Đóng" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 overflow-y-auto">
        <div className="mx-auto min-h-full w-full max-w-[560px] bg-bg px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+24px)]">
          <div className="flex items-center justify-between">
            {/* Chốt 2026-07-10 (docs/UI_LAYOUT.md mục 5c): "Thêm" là bảng PHỦ lên trang đang mở,
                trang đó vẫn còn trong DOM cùng phần tử cỡ 40 của nó. Luật là KHÔNG QUÁ MỘT phần tử
                cỡ 40 mỗi màn → tiêu đề ở đây dùng cỡ 20. Nếu sau này "Thêm" thành route riêng thì
                nó nhận suất cỡ 40. */}
            <h2 className="text-l font-bold">Thêm</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              data-autofocus
              className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
            >
              <Icon name="x" size={20} />
            </button>
          </div>

          {/* Nhóm phân tách bằng KHOẢNG CÁCH 48px (mt-12), không bằng khung/viền:
              không thẻ, không đường kẻ ngăn nhóm. Trong một nhóm, các hàng cách nhau 4px. */}
          {groups.map((g) => (
            <section key={g.key} className="mt-12">
              <h3 className="px-3 text-s font-semibold tracking-wide text-muted uppercase">{g.label}</h3>
              <ul className="mt-2 flex flex-col gap-1">
                {g.items.map((it) => (
                  <li key={it.path}>
                    <NavLink
                      to={it.path}
                      onClick={onClose}
                      className="flex min-h-14 items-center gap-2 rounded-xl px-3 text-m font-medium text-ink hover:bg-surface-2"
                    >
                      <NavGlyph item={it} size={20} />
                      <span className="min-w-0 flex-1 truncate">{it.label}</span>
                      <Icon name="chevron-right" size={18} className="text-faint" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <button
            type="button"
            className="mt-12 flex min-h-14 w-full items-center gap-2 rounded-xl px-3 text-m font-medium text-ink hover:bg-surface-2"
            onClick={async () => {
              onClose();
              await signOut();
              navigate('/dang-nhap', { replace: true });
            }}
          >
            <Icon name="log-out" size={20} />
            <span className="flex-1 text-start">Đăng xuất</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Khung chat Bi trượt lên từ đáy. Animation chỉ transform/opacity, bọc motion-safe.
function BiSheet({ onClose }) {
  const [shown, setShown] = useState(false);
  const ref = useDialog(onClose);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div ref={ref} className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Hỏi Bi">
      <button
        type="button"
        aria-label="Đóng khung chat"
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 motion-safe:transition-opacity motion-safe:duration-200 ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 mx-auto max-w-[640px] rounded-t-2xl bg-overlay p-4 pb-[calc(env(safe-area-inset-bottom)+16px)] shadow-c-lg motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ${
          shown ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BiFace state="nghe" size={32} />
            <h2 className="text-l font-bold">Hỏi Bi</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            data-autofocus
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
          >
            <Icon name="x" size={20} />
          </button>
        </div>
        <p className="text-m text-muted">Bi sẽ trả lời về ngày hôm nay của bé tại đây.</p>
      </div>
    </div>
  );
}

export default function AppShell() {
  const [dark, setDark] = useState(isDark());
  const [moreOpen, setMoreOpen] = useState(false);
  const [biOpen, setBiOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  // Đổi trang: tắt camera + mic 2 chiều (giữ hành vi protected của bản cũ) + cuộn lên đầu
  useEffect(() => {
    stopCamera();
    stopMomMic();
    window.scrollTo(0, 0);
    setMoreOpen(false);
    setBiOpen(false);
  }, [location.pathname]);

  // Đóng tab/reload khi camera hoặc mom-mic đang chạy: dừng stream chủ động (FIX-02 bản cũ).
  useEffect(() => {
    const onBeforeUnload = () => {
      stopCamera();
      stopMomMic();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  // Chạm hạn mức gói (HTTP 402 từ apiFetch) → toast gợi ý nâng cấp (Phase 3 cụm D).
  useEffect(() => {
    const onQuota = (e) => {
      showToast(e.detail?.message || 'Đã chạm hạn mức gói — xem trang Tài khoản & gói để nâng cấp.');
    };
    window.addEventListener('bi:quota', onQuota);
    return () => window.removeEventListener('bi:quota', onQuota);
  }, []);

  const primary = primaryNavFor(user);
  const moreGroups = moreGroupsFor(user);
  const current = primary.find(
    (it) => (it.path === '/' ? location.pathname === '/' : location.pathname.startsWith(it.path)),
  );

  // FAB Bi: pill ở MỌI breakpoint (không có khung ghim cạnh phải).
  // Màn Giám sát đặt FAB góc TRÁI — cố ý xa nút DỪNG bên phải.
  // TODO: khi Học tập dựng lại theo khuôn mới, chế độ "bé đang làm bài" phải GỠ FAB KHỎI DOM
  //       (không phải display:none) và đổi nhãn thành "Hỏi Bi cách giải" sau khi nộp bài
  //       — docs/UI_LAYOUT.md mục 3e. Màn làm bài chưa tồn tại nên chưa có nhánh nào ở đây.
  const onGiamSat = location.pathname.startsWith('/giam-sat');
  const fabSide = onGiamSat
    ? 'start-4 md:start-[100px] xl:start-[264px]'
    : 'end-4 md:end-6';
  const fabLabel = location.pathname === '/' ? 'Hỏi Bi về hôm nay' : 'Hỏi Bi';

  return (
    <div className="min-h-dvh md:flex">
      {/* Icon-rail 76px — 768→1439 */}
      <aside className="sticky top-0 hidden h-dvh w-[76px] shrink-0 flex-col items-center gap-2 border-e border-line bg-surface py-4 md:flex xl:hidden">
        <BiFace state="thuc" size={36} className="mb-2 rounded-xl" title="Robot Bi" />
        <nav className="flex flex-col items-center gap-2" aria-label="Điều hướng chính">
          {primary.map((it) => (
            <RailItem key={it.path} item={it} />
          ))}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
            aria-label="Thêm"
            title="Thêm"
            onClick={() => setMoreOpen(true)}
          >
            <Icon name="menu" size={22} />
          </button>
        </nav>
      </aside>

      {/* Sidebar đầy đủ 240px — ≥1440 */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 overflow-y-auto border-e border-line bg-surface p-4 xl:flex">
        <div className="mb-4 flex items-center gap-3 px-2">
          <BiFace state="thuc" size={40} className="rounded-xl" title="Robot Bi" />
          <div>
            <div className="text-l font-bold">Robot Bi</div>
            <div className="text-s text-muted">Parent App</div>
          </div>
        </div>
        <nav className="flex flex-col gap-1" aria-label="Điều hướng chính">
          {primary.map((it) => (
            <SidebarItem key={it.path} item={it} />
          ))}
          <button
            type="button"
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-m font-medium text-ink-2 hover:bg-surface-2"
            onClick={() => setMoreOpen(true)}
          >
            <Icon name="menu" size={20} />
            <span>Thêm</span>
          </button>
        </nav>
        <UserCard />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur md:px-6">
          <h1 className="min-w-0 flex-1 truncate text-l font-bold">{current ? current.label : 'Robot Bi'}</h1>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
            aria-label={dark ? 'Chuyển sáng' : 'Chuyển tối'}
            onClick={() => setDark(toggleTheme())}
          >
            <Icon name={dark ? 'sun' : 'moon'} size={20} />
          </button>
        </header>

        {/* Nội dung trang — container CỐ ĐỊNH 1200px, dư bề rộng đi ra LỀ NGOÀI.
            (Bỏ thang nới 1360/1520 ở 2xl/3xl: quyết định 2026-07-09 chốt max-width 1200px, và
            ở 1920px cột phải 1fr sẽ phình quá trần 380px.) */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-32 md:px-6 md:pb-24">
          <Outlet />
        </main>
        <ToastHost />

        {/* Bottom-nav — <768 */}
        <nav
          className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
          aria-label="Điều hướng nhanh"
        >
          {primary.map((it) => (
            <NavLink
              key={it.path}
              to={it.path}
              end={it.path === '/'}
              className={({ isActive }) =>
                `flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-s ${
                  isActive ? 'font-semibold text-brand' : 'font-medium text-muted'
                }`
              }
            >
              <NavGlyph item={it} size={22} />
              <span>{it.label.split(' ')[0]}</span>
            </NavLink>
          ))}
          <button
            type="button"
            className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-s font-medium text-muted"
            onClick={() => setMoreOpen(true)}
          >
            <Icon name="menu" size={22} />
            <span>Thêm</span>
          </button>
        </nav>

        {/* Trợ lý Bi — FAB pill, mọi breakpoint */}
        {!biOpen && !moreOpen && (
          <button
            type="button"
            onClick={() => setBiOpen(true)}
            className={`fixed bottom-[calc(env(safe-area-inset-bottom)+80px)] z-40 flex min-h-12 items-center gap-2 rounded-full bg-brand ps-3 pe-4 shadow-c-lg hover:bg-brand-strong md:bottom-6 ${fabSide}`}
          >
            <BiFace state="thuc" size={28} className="rounded-lg" />
            <span className="text-m font-semibold text-on-brand">{fabLabel}</span>
          </button>
        )}
      </div>

      {moreOpen && <MorePanel groups={moreGroups} onClose={() => setMoreOpen(false)} />}
      {biOpen && <BiSheet onClose={() => setBiOpen(false)} />}
    </div>
  );
}
