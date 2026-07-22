// Wrapper Lucide DUY NHẤT của app (DESIGN_SPEC mục 13).
// Luật: chỉ một bộ Lucide outline · strokeWidth 1.5 ở 20–24px, 1.75 ở 16–18px ·
// cỡ icon = cỡ chữ + 4 (do nơi gọi quyết định) · luôn tô bằng `currentColor`.
// Không component nào được import `lucide-react` trực tiếp — thêm icon mới vào REGISTRY dưới đây.
//
// Tên icon dùng dạng kebab-case đúng như tên trên lucide.dev, để tầng dữ liệu (nav.js,
// mockData.js, và sau này cột `icon` thay cột `emoji` của backend) chỉ cần lưu chuỗi.
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  GraduationCap,
  Home,
  Lightbulb,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  RotateCw,
  Settings,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Users,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';

const REGISTRY = {
  'alert-triangle': AlertTriangle,
  'bar-chart-3': BarChart3,
  bell: Bell,
  'book-open': BookOpen,
  camera: Camera,
  'check-circle-2': CheckCircle2,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  clock: Clock,
  compass: Compass,
  crown: Crown,
  'graduation-cap': GraduationCap,
  house: Home,
  lightbulb: Lightbulb,
  'log-out': LogOut,
  menu: Menu,
  'message-circle': MessageCircle,
  moon: Moon,
  'rotate-cw': RotateCw,
  settings: Settings,
  sparkles: Sparkles,
  star: Star,
  sun: Sun,
  'trending-up': TrendingUp,
  users: Users,
  'wifi-off': WifiOff,
  wrench: Wrench,
  x: X,
};

export default function Icon({ name, size = 20, strokeWidth, className = '', ...rest }) {
  const Glyph = REGISTRY[name];
  if (!Glyph) return null;
  return (
    <Glyph
      size={size}
      strokeWidth={strokeWidth ?? (size >= 20 ? 1.5 : 1.75)}
      aria-hidden="true"
      focusable="false"
      className={`block shrink-0 ${className}`}
      {...rest}
    />
  );
}
