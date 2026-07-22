// Danh sách màn của Parent App (đường dẫn tiếng Việt không dấu).
//
// `icon`            — TÊN icon Lucide (kebab-case), không phải component. Tầng dữ liệu chỉ
//                     lưu chuỗi; AppShell render qua <Icon name />. Riêng Giám sát dùng
//                     `icon: 'bi-face'` — AppShell vẽ bằng <BiFace /> (DESIGN_SPEC mục 13).
// `primary: true`   — 1 trong 4 mục nav chính. Mục thứ 5 ("Thêm") là nút mở bảng, không phải route.
// `group: '...'`    — nhóm trong bảng "Thêm" (thứ tự nhóm theo MORE_GROUPS bên dưới).
// `kid: true`       — màn thuộc mood Trẻ em.
// `child: true`     — tài khoản con luôn thấy.
// `childPerm: '...'`— con chỉ thấy khi owner bật cờ family_permissions tương ứng.
// Không có child/childPerm — chỉ owner/parent thấy.
//
// KHÔNG xoá route, KHÔNG xoá màn nào — đợt này chỉ rút mục khỏi nav chính (quyết định 2026-07-09).
export const NAV_ITEMS = [
  { path: '/', label: 'Trang chủ', icon: 'house', primary: true },
  {
    path: '/giam-sat',
    label: 'Giám sát',
    icon: 'bi-face',
    primary: true,
    childPerm: 'child_can_monitor',
  },
  { path: '/hoc-tap', label: 'Học tập', icon: 'book-open', primary: true, kid: true, child: true },
  { path: '/theo-doi', label: 'Theo dõi', icon: 'trending-up', primary: true },

  // 9 mục còn lại — dồn vào bảng "Thêm".
  { path: '/nhat-ky', label: 'Nhật ký', icon: 'book-open', group: 'ngay', childPerm: 'child_can_journal' },
  { path: '/nhiem-vu', label: 'Nhiệm vụ & sao', icon: 'star', group: 'ngay' },
  { path: '/cach-hoc', label: 'Cách học', icon: 'lightbulb', group: 'ngay' },
  { path: '/nhip-sinh-hoat', label: 'Nhịp sinh hoạt', icon: 'clock', group: 'robot' },
  { path: '/kham-pha', label: 'Khám phá', icon: 'compass', group: 'robot', kid: true, child: true },
  { path: '/gia-dinh', label: 'Gia đình', icon: 'users', group: 'giadinh' },
  { path: '/ban-be', label: 'Bạn bè & tin nhắn', icon: 'message-circle', group: 'giadinh' },
  { path: '/tai-khoan', label: 'Tài khoản & gói', icon: 'crown', group: 'taikhoan' },
  { path: '/cai-dat', label: 'Cài đặt', icon: 'settings', group: 'taikhoan', child: true },

  // AdminApp legacy (layout riêng, ngoài AppShell) — chỉ tài khoản is_admin thấy.
  { path: '/quan-tri', label: 'Quản trị', icon: 'wrench', group: 'taikhoan', adminOnly: true },
];

// Bảng "Thêm": 4 nhóm, một cột hẹp canh giữa. Tên nhóm và cách chia 9 mục CHỐT 2026-07-10
// (docs/UI_LAYOUT.md mục 5a).
//
// **Nhật ký nằm ĐẦU** — nó là màn duy nhất ở đây phụ huynh mở hằng ngày.
// Các nhóm phân tách bằng KHOẢNG CÁCH 48px, không bằng khung/viền (AppShell.jsx).
export const MORE_GROUPS = [
  { key: 'ngay', label: 'Theo dõi hằng ngày' },
  { key: 'robot', label: 'Robot Bi' },
  { key: 'giadinh', label: 'Gia đình' },
  { key: 'taikhoan', label: 'Tài khoản' },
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

// 4 mục nav chính người dùng này được thấy (mục thứ 5 "Thêm" do AppShell tự thêm).
export function primaryNavFor(user) {
  return navItemsFor(user).filter((it) => it.primary);
}

// Các mục của bảng "Thêm", đã gom nhóm và bỏ nhóm rỗng.
export function moreGroupsFor(user) {
  const items = navItemsFor(user).filter((it) => it.group);
  return MORE_GROUPS.map((g) => ({
    ...g,
    items: items.filter((it) => it.group === g.key),
  })).filter((g) => g.items.length > 0);
}

// Trang mặc định sau đăng nhập theo vai trò.
export function homePathFor(user) {
  return user?.role === 'child' ? '/hoc-tap' : '/';
}
