import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './AppShell.jsx';
import { AuthProvider, RequireAuth, useAuth } from './auth.jsx';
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
            <Route path="theo-doi/*" element={<TheoDoiPage />} />
            <Route path="cach-hoc" element={<CachHocPage />} />
            <Route path="giam-sat" element={<GiamSatPage />} />
            <Route path="nhat-ky" element={<NhatKyPage />} />
            <Route path="nhip-sinh-hoat" element={<NhipSinhHoatPage />} />
            <Route path="nhiem-vu" element={<NhiemVuPage />} />
            <Route path="kham-pha" element={<KhamPhaPage />} />
            <Route path="ban-be/*" element={<BanBePage />} />
            <Route path="de/:token" element={<NhanDePage />} />
            <Route path="gia-dinh" element={<GiaDinhPage />} />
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
