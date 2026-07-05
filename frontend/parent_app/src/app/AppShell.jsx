import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { NAV_ITEMS } from './nav.js';
import { toggleTheme, isDark } from './theme.js';
import logoUrl from '../assets/robot/logo.png';

function NavItem({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium transition-colors ${
          isActive
            ? 'bg-brand text-on-brand'
            : 'text-ink-2 hover:bg-surface-2'
        }`
      }
    >
      <Icon size={20} aria-hidden="true" />
      <span>{item.label}</span>
    </NavLink>
  );
}

export default function AppShell() {
  const [dark, setDark] = useState(isDark());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const current = NAV_ITEMS.find(
    (it) => (it.path === '/' ? location.pathname === '/' : location.pathname.startsWith(it.path)),
  );
  const bottomItems = NAV_ITEMS.filter((it) => it.bottom);

  return (
    <div className="min-h-dvh md:flex">
      {/* Sidebar — từ md trở lên */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-surface p-4 md:flex">
        <div className="mb-4 flex items-center gap-3 px-2">
          <img src={logoUrl} alt="Robot Bi" className="h-10 w-10 rounded-xl" />
          <div>
            <div className="font-display text-lg font-bold leading-tight">Robot Bi</div>
            <div className="text-xs text-muted">Parent App</div>
          </div>
        </div>
        <nav className="flex flex-col gap-1" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((it) => (
            <NavItem key={it.path} item={it} />
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur md:px-6">
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2 md:hidden"
            aria-label="Mở menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={22} />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-xl font-bold">
            {current ? current.label : 'Robot Bi'}
          </h1>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
            aria-label={dark ? 'Chuyển sáng' : 'Chuyển tối'}
            onClick={() => setDark(toggleTheme())}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>

        {/* Drawer mobile (danh sách đầy đủ) */}
        {drawerOpen && (
          <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-label="Menu">
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              aria-label="Đóng menu"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col gap-1 overflow-y-auto bg-surface p-4 shadow-c-lg">
              <div className="mb-2 flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <img src={logoUrl} alt="" className="h-8 w-8 rounded-lg" />
                  <span className="font-display text-lg font-bold">Robot Bi</span>
                </div>
                <button
                  type="button"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
                  aria-label="Đóng menu"
                  onClick={() => setDrawerOpen(false)}
                >
                  <X size={20} />
                </button>
              </div>
              {NAV_ITEMS.map((it) => (
                <NavItem key={it.path} item={it} onNavigate={() => setDrawerOpen(false)} />
              ))}
            </div>
          </div>
        )}

        {/* Nội dung trang */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-24 md:px-6 md:pb-8 2xl:max-w-[1360px] 3xl:max-w-[1520px]">
          <Outlet />
        </main>

        {/* Bottom nav — mobile */}
        <nav
          className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
          aria-label="Điều hướng nhanh"
        >
          {bottomItems.map((it) => {
            const Icon = it.icon;
            return (
              <NavLink
                key={it.path}
                to={it.path}
                end={it.path === '/'}
                className={({ isActive }) =>
                  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                    isActive ? 'text-brand' : 'text-muted'
                  }`
                }
              >
                <Icon size={22} aria-hidden="true" />
                <span>{it.label.split(' ')[0]}</span>
              </NavLink>
            );
          })}
          <button
            type="button"
            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={22} aria-hidden="true" />
            <span>Thêm</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
