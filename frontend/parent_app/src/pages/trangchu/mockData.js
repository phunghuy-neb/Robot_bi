// Dữ liệu GIẢ cho màn Trang chủ v2 — chưa nối API (không import services/api.js).
// Đổi kịch bản xem ở biến SCENARIO đầu file TrangChuPage.jsx:
//   DATA_FULL    — có số liệu + 1 cảnh báo an toàn
//   DATA_EMPTY   — tài khoản mới, render empty state có chủ đích
//   DATA_LOADING — skeleton trong lúc chờ dữ liệu

export const DATA_FULL = {
  loading: false,
  children: [
    { id: 'c1', name: 'Bin' },
    { id: 'c2', name: 'Su' },
  ],
  robotOnline: true,
  alert: {
    title: 'Bi nghe thấy tiếng khóc lúc 15:20',
    detail: 'Chạm để mở Giám sát và xem lại đoạn ghi',
  },
  stats: [
    { key: 'chat', label: 'Trò chuyện', value: '23', unit: 'lượt', trend: { dir: 'up', text: '15% so hôm qua' } },
    { key: 'minutes', label: 'Phút học', value: '68', unit: 'phút', trend: { dir: 'up', text: '12% so hôm qua' } },
    { key: 'emotion', label: 'Cảm xúc', value: 'Vui vẻ', unit: '', trend: { dir: 'up', text: 'Tích cực 85%' } },
    { key: 'tasks', label: 'Nhiệm vụ', value: '6/8', unit: '', trend: { dir: 'down', text: '25% so hôm qua' } },
  ],
  robotRoom: {
    name: 'Robot ở phòng học của bé',
    detail: 'Tầng 2 · cập nhật 5 phút trước',
  },
  activities: [
    { id: 1, kind: 'learning', text: 'Bé luyện 10 câu Toán cùng Bi', time: '14:35' },
    { id: 2, kind: 'story', text: 'Bi kể chuyện "Chú thỏ thông minh"', time: '13:10' },
  ],
};

export const DATA_EMPTY = {
  loading: false,
  children: [],
  robotOnline: false,
  alert: null,
  stats: [],
  robotRoom: null,
  activities: [],
};

export const DATA_LOADING = {
  loading: true,
  children: [],
  robotOnline: false,
  alert: null,
  stats: [],
  robotRoom: null,
  activities: [],
};
