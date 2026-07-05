import {
  Home,
  Camera,
  GraduationCap,
  BarChart3,
  BookOpen,
  Clock,
  Star,
  Compass,
  MessageCircle,
  Users,
  Crown,
  Settings,
  Wrench,
  Lightbulb,
} from 'lucide-react';

// Danh sách màn chính của Parent App bản rebuild (đường dẫn tiếng Việt không dấu).
// `kid: true`        — màn thuộc mood Trẻ em.
// `bottom: true`     — xuất hiện ở bottom-nav mobile.
// `child: true`      — tài khoản con luôn thấy.
// `childPerm: '...'` — con chỉ thấy khi owner bật cờ family_permissions tương ứng.
// Không có child/childPerm — chỉ owner/parent thấy.
export const NAV_ITEMS = [
  { path: '/', label: 'Trang chủ', icon: Home, bottom: true },
  { path: '/hoc-tap', label: 'Học tập', icon: GraduationCap, kid: true, bottom: true, child: true },
  { path: '/theo-doi', label: 'Theo dõi học tập', icon: BarChart3, bottom: true },
  { path: '/cach-hoc', label: 'Cách học', icon: Lightbulb },
  { path: '/giam-sat', label: 'Giám sát', icon: Camera, bottom: true, childPerm: 'child_can_monitor' },
  { path: '/nhat-ky', label: 'Nhật ký', icon: BookOpen, childPerm: 'child_can_journal' },
  { path: '/nhip-sinh-hoat', label: 'Nhịp sinh hoạt', icon: Clock },
  { path: '/nhiem-vu', label: 'Nhiệm vụ & sao', icon: Star },
  { path: '/kham-pha', label: 'Khám phá', icon: Compass, kid: true, bottom: true, child: true },
  { path: '/ban-be', label: 'Bạn bè & tin nhắn', icon: MessageCircle },
  { path: '/gia-dinh', label: 'Gia đình', icon: Users },
  { path: '/tai-khoan', label: 'Tài khoản & gói', icon: Crown },
  { path: '/cai-dat', label: 'Cài đặt', icon: Settings, child: true },
  // AdminApp legacy (layout riêng, ngoài AppShell) — chỉ tài khoản is_admin thấy.
  { path: '/quan-tri', label: 'Quản trị', icon: Wrench, adminOnly: true },
];

// Lọc menu theo vai trò + phân quyền (spec 006 US7: enforce thật ở server, FE chỉ ẩn/hiện).
export function navItemsFor(user) {
  if (!user) return [];
  if (user.role !== 'child') {
    return NAV_ITEMS.filter((it) => !it.adminOnly || user.isAdmin);
  }
  return NAV_ITEMS.filter(
    (it) => !it.adminOnly && (it.child || (it.childPerm && user.permissions?.[it.childPerm])),
  );
}

// Trang mặc định sau đăng nhập theo vai trò.
export function homePathFor(user) {
  return user?.role === 'child' ? '/hoc-tap' : '/';
}
