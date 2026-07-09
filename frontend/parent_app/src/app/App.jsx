import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './AppShell.jsx';
import { AuthProvider, RequireAuth, useAuth } from './auth.jsx';
import { NAV_ITEMS } from './nav.js';
import { RobotProvider } from './robot.jsx';
import AdminApp from '../pages/admin/AdminApp.jsx';
import '../pages/admin/admin-legacy.css';
import PageStub from '../pages/PageStub.jsx';
import DangNhapPage from '../pages/DangNhapPage.jsx';
import TrangChuPage from '../pages/TrangChuPage.jsx';
import GiamSatPage from '../pages/GiamSatPage.jsx';
import NhatKyPage from '../pages/NhatKyPage.jsx';
import NhiemVuPage from '../pages/NhiemVuPage.jsx';
import KhamPhaPage from '../pages/KhamPhaPage.jsx';
import CaiDatPage from '../pages/CaiDatPage.jsx';
import HocTapPage from '../pages/hoctap/HocTapPage.jsx';
import TheoDoiPage from '../pages/TheoDoiPage.jsx';
import GiaDinhPage from '../pages/GiaDinhPage.jsx';
import NhipSinhHoatPage from '../pages/NhipSinhHoatPage.jsx';
import TaiKhoanPage from '../pages/TaiKhoanPage.jsx';
import BanBePage from '../pages/BanBePage.jsx';
import NhanDePage from '../pages/NhanDePage.jsx';
import CachHocPage from '../pages/cachhoc/CachHocPage.jsx';

// Trang chủ là màn của phụ huynh — tài khoản con vào thẳng Học tập.
function HomeGate() {
  const { user } = useAuth();
  if (user?.role === 'child') return <Navigate to="/hoc-tap" replace />;
  return <TrangChuPage />;
}

// Cổng khu phụ huynh (mô phỏng QuanTriGate): tài khoản con gõ thẳng URL vào các
// route phụ huynh sẽ thấy màn "dành cho bố mẹ" thay vì trang thật. Điều kiện cho
// vào dùng CHUNG nguồn với ẩn/hiện menu (nav.js): cờ child / childPerm trong
// family_permissions — không tự chế cơ chế quyền mới.
function PhuHuynhGate({ path, children }) {
  const { user } = useAuth();
  if (user?.role === 'child') {
    const item = NAV_ITEMS.find((it) => it.path === path);
    const allowed =
      !!item && (!!item.child || (!!item.childPerm && !!user.permissions?.[item.childPerm]));
    if (!allowed) {
      return (
        <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3 rounded-2xl bg-surface p-8 text-center">
          <span className="text-5xl" aria-hidden="true">🔒</span>
          <h2 className="text-2xl font-bold">Mục này dành cho bố mẹ</h2>
          <p className="max-w-[46ch] text-muted">
            Bé quay lại Học tập hoặc Khám phá để chơi với Bi nhé — mục này do bố mẹ quản lý.
          </p>
        </div>
      );
    }
  }
  return children;
}

// AdminApp GIỮ NGUYÊN (layout toàn màn riêng, style legacy scope .admin-legacy) —
// chỉ tài khoản is_admin vào được; người khác bị đẩy về Trang chủ.
function QuanTriGate() {
  const { user, signOut } = useAuth();
  if (!user?.isAdmin) return <Navigate to="/" replace />;
  return (
    <div className="admin-legacy">
      <AdminApp user={user} onLogout={signOut} />
    </div>
  );
}

// Khung route bản rebuild — mỗi màn sẽ được thay stub bằng trang thật theo từng lát.
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="dang-nhap" element={<DangNhapPage />} />
          <Route
            path="quan-tri"
            element={
              <RequireAuth>
                <QuanTriGate />
              </RequireAuth>
            }
          />
          <Route
            element={
              <RequireAuth>
                <RobotProvider>
                  <AppShell />
                </RobotProvider>
              </RequireAuth>
            }
          >
            <Route index element={<HomeGate />} />
            <Route path="hoc-tap/*" element={<HocTapPage />} />
            <Route
              path="theo-doi/*"
              element={
                <PhuHuynhGate path="/theo-doi">
                  <TheoDoiPage />
                </PhuHuynhGate>
              }
            />
            <Route path="cach-hoc" element={<CachHocPage />} />
            <Route
              path="giam-sat"
              element={
                <PhuHuynhGate path="/giam-sat">
                  <GiamSatPage />
                </PhuHuynhGate>
              }
            />
            <Route
              path="nhat-ky"
              element={
                <PhuHuynhGate path="/nhat-ky">
                  <NhatKyPage />
                </PhuHuynhGate>
              }
            />
            <Route
              path="nhip-sinh-hoat"
              element={
                <PhuHuynhGate path="/nhip-sinh-hoat">
                  <NhipSinhHoatPage />
                </PhuHuynhGate>
              }
            />
            {/* LƯU Ý (chờ quyết IA): NhiemVuPage vốn thiết kế cho con đánh dấu
                hoàn thành (canManage theo role) nhưng menu con không có mục này
                và không cờ child_can_* nào mở nó. Gate dưới đây chỉ làm nhất
                quán với các route phụ huynh khác — chưa quyết cho con vào. */}
            <Route
              path="nhiem-vu"
              element={
                <PhuHuynhGate path="/nhiem-vu">
                  <NhiemVuPage />
                </PhuHuynhGate>
              }
            />
            <Route path="kham-pha" element={<KhamPhaPage />} />
            <Route
              path="ban-be/*"
              element={
                <PhuHuynhGate path="/ban-be">
                  <BanBePage />
                </PhuHuynhGate>
              }
            />
            <Route path="de/:token" element={<NhanDePage />} />
            <Route
              path="gia-dinh"
              element={
                <PhuHuynhGate path="/gia-dinh">
                  <GiaDinhPage />
                </PhuHuynhGate>
              }
            />
            <Route path="tai-khoan" element={<TaiKhoanPage />} />
            <Route path="cai-dat" element={<CaiDatPage />} />
            <Route
              path="*"
              element={<PageStub title="Không tìm thấy trang" desc="Đường dẫn này không tồn tại — dùng menu để quay lại." />}
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
