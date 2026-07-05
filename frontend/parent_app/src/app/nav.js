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
} from 'lucide-react';

// Danh sách màn chính của Parent App bản rebuild (đường dẫn tiếng Việt không dấu).
// `kid: true` = màn thuộc mood Trẻ em. `bottom: true` = xuất hiện ở bottom-nav mobile.
export const NAV_ITEMS = [
  { path: '/', label: 'Trang chủ', icon: Home, bottom: true },
  { path: '/hoc-tap', label: 'Học tập', icon: GraduationCap, kid: true, bottom: true },
  { path: '/theo-doi', label: 'Theo dõi học tập', icon: BarChart3, bottom: true },
  { path: '/giam-sat', label: 'Giám sát', icon: Camera, bottom: true },
  { path: '/nhat-ky', label: 'Nhật ký', icon: BookOpen },
  { path: '/nhip-sinh-hoat', label: 'Nhịp sinh hoạt', icon: Clock },
  { path: '/nhiem-vu', label: 'Nhiệm vụ & sao', icon: Star },
  { path: '/kham-pha', label: 'Khám phá', icon: Compass },
  { path: '/ban-be', label: 'Bạn bè & tin nhắn', icon: MessageCircle },
  { path: '/gia-dinh', label: 'Gia đình', icon: Users },
  { path: '/tai-khoan', label: 'Tài khoản & gói', icon: Crown },
  { path: '/cai-dat', label: 'Cài đặt', icon: Settings },
];
