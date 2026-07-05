import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './AppShell.jsx';
import { AuthProvider, RequireAuth, useAuth } from './auth.jsx';
import { RobotProvider } from './robot.jsx';
import PageStub from '../pages/PageStub.jsx';
import DangNhapPage from '../pages/DangNhapPage.jsx';
import TrangChuPage from '../pages/TrangChuPage.jsx';

// Trang chủ là màn của phụ huynh — tài khoản con vào thẳng Học tập.
function HomeGate() {
  const { user } = useAuth();
  if (user?.role === 'child') return <Navigate to="/hoc-tap" replace />;
  return <TrangChuPage />;
}

// Khung route bản rebuild — mỗi màn sẽ được thay stub bằng trang thật theo từng lát.
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="dang-nhap" element={<DangNhapPage />} />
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
            <Route
              path="hoc-tap/*"
              element={<PageStub kid title="Học tập" desc="Lưới môn học, Lộ trình, Luyện theo bài, Luyện đề, Sổ lỗi, Hỏi Bi — mood Trẻ em." />}
            />
            <Route
              path="theo-doi/*"
              element={<PageStub title="Theo dõi học tập" desc="Tổng quan mọi bé trong nhà + xem chi tiết từng bé: mastery, sổ lỗi, tiến bộ tuần." />}
            />
            <Route
              path="giam-sat"
              element={<PageStub title="Giám sát" desc="Camera, nói chuyện 2 chiều, joystick điều khiển robot, sự kiện gần đây." />}
            />
            <Route
              path="nhat-ky"
              element={<PageStub title="Nhật ký" desc="Lịch sử trò chuyện với Bi, cảm xúc theo ngày, ký ức đặc biệt." />}
            />
            <Route
              path="nhip-sinh-hoat"
              element={<PageStub title="Nhịp sinh hoạt" desc="5 chế độ sinh hoạt gia đình (sáng/học/chơi/yên tĩnh/ngủ) + lịch + override nhanh." />}
            />
            <Route
              path="nhiem-vu"
              element={<PageStub title="Nhiệm vụ & sao" desc="Phụ huynh giao nhiệm vụ, Bi nhắc bé, bé nhận sao và đổi thưởng." />}
            />
            <Route
              path="kham-pha"
              element={<PageStub kid title="Khám phá" desc="Nhạc, truyện, video, radio, trò chơi và tri thức an toàn cho bé." />}
            />
            <Route
              path="ban-be/*"
              element={<PageStub title="Bạn bè & tin nhắn" desc="Kết bạn giữa các phụ huynh, chat và chia sẻ đề cho nhau." />}
            />
            <Route
              path="gia-dinh"
              element={<PageStub title="Gia đình" desc="Thành viên, tài khoản con, phân quyền từng bé (owner quản lý)." />}
            />
            <Route
              path="tai-khoan"
              element={<PageStub title="Tài khoản & gói" desc="Gói hiện tại, quota upload đề, nâng cấp bằng quét QR / ZaloPay / VNPay / MoMo." />}
            />
            <Route
              path="cai-dat"
              element={<PageStub title="Cài đặt" desc="Tên robot, giọng nói, thông báo, giờ ngủ, nội dung & an toàn, WiFi robot." />}
            />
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
