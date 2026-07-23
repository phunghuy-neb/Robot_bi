// Dữ liệu GIẢ cho màn Trang chủ (chưa nối API — không import services/api.js).
// Đổi kịch bản xem ở biến DEFAULT_SCENARIO đầu file TrangChuPage.jsx.
//
// Bố cục theo docs/UI_LAYOUT.md §1 (viết lại 2026-07-23): Trang chủ THUẦN THÔNG TIN.
//   §1e — mỗi con MỘT DÒNG NGANG: avatar chữ cái · tên + badge trạng thái · một dòng thông tin
//         gộp (hoạt động · vị trí · thời lượng · pin) · mũi tên phải.
//   §1e — KHÔNG ô số liệu lớn, KHÔNG dòng nhận xét cảm xúc: những thứ đó thuộc Chi tiết từng con.
//   §1b/§1f — ô "Vị trí robot" (placeholder "Sắp có") + "Nhắc nhở hôm nay" (3–4 dòng cố định).
//
// Dữ liệu cố ý là TRƯỜNG HỢP XẤU NHẤT: tên có dấu dài nhất, nhãn dài nhất. Mockup nào đẹp nhờ
// dữ liệu đẹp là mockup nói dối.
//
// LUẬT "thiết kế trước, dữ liệu sau" (quyết định 2026-07-09): mọi khối nhận child_id + source
// ngay cả khi hôm nay là hằng số. `source` dưới đây là hằng số cho tới khi API thật nối vào.

const CHILDREN = [
  {
    id: 'c1',
    name: 'Nguyễn Minh Khuê',
    source: 'learning_progress',
    row: {
      badge: 'Đang học',
      activity: 'Luyện từ vựng Tiếng Anh',
      location: 'Phòng học',
      duration: '42 phút hôm nay',
      battery: 'Pin robot 82%',
      needsAttention: false,
    },
  },
  {
    id: 'c2',
    name: 'Nguyễn Hoàng Phương Uyên',
    source: 'learning_progress',
    row: {
      badge: 'Đang nghỉ',
      activity: 'Vừa nghe Bi kể chuyện',
      location: 'Phòng khách',
      duration: '108 phút hôm nay',
      battery: 'Pin robot 82%',
      needsAttention: false,
    },
  },
  {
    id: 'c3',
    name: 'Trần Nguyễn Bảo Long',
    source: 'learning_progress',
    row: {
      badge: 'Rảnh',
      activity: 'Chưa học hôm nay',
      location: 'Chưa rõ vị trí',
      duration: '0 phút hôm nay',
      battery: 'Pin robot 82%',
      needsAttention: false,
    },
  },
];

// Nhắc nhở CỐ ĐỊNH 3–4 dòng (§1f) — không nở theo số lượng; phần dư đi vào "Xem tất cả".
const REMINDERS = [
  { id: 1, time: '16:00', text: 'Nhắc Minh Khuê uống nước' },
  { id: 2, time: '17:30', text: 'Giờ làm bài tập về nhà' },
  { id: 3, time: '19:00', text: 'Đọc sách cùng bé 15 phút' },
  { id: 4, time: '20:30', text: 'Chuẩn bị cặp sách cho ngày mai' },
];

// Gắn cờ "cần chú ý" cho đúng đứa trẻ có cảnh báo (§1e: nối cảnh báo với đúng con).
function withAttention(children, id) {
  return children.map((c) =>
    c.id === id ? { ...c, row: { ...c.row, needsAttention: true, badge: 'Cần chú ý' } } : c,
  );
}

function base(children) {
  return {
    children,
    reminders: REMINDERS,
    alerts: [],
    staleAt: null,
    greeting: {
      biState: 'thuc',
      title: 'Mọi thứ đều ổn.',
      subtitle:
        children.length > 1
          ? `${children.length} bé đang có một ngày bình yên cùng Bi.`
          : 'Bé đang có một ngày bình yên cùng Bi.',
    },
  };
}

// ── Bình yên — thường ngày, KHÔNG cảnh báo (đây là màn mục tiêu của phiên dựng lại) ──
// Nhiều con (3) và một con: hai trạng thái nghiệm thu 1–3 con.
export const DATA_FULL = { ...base(CHILDREN), status: 'full' };
export const DATA_ONE = { ...base([CHILDREN[0]]), status: 'full' };

// ── Có cảnh báo an toàn — lời chào đổi, khối cảnh báo chèn ngay sau (§1b/§1c/§1d) ──
export const DATA_ALERT = {
  ...base(withAttention(CHILDREN, 'c1')),
  status: 'alert',
  alerts: [
    {
      id: 'a1',
      text: 'Dấu hiệu tiếng khóc kéo dài gần Bi Đậu',
      detail: 'Phòng học · đoạn ghi đã lưu trên máy ở nhà · 15:20',
      to: '/giam-sat',
      source: 'events.cry_detected',
    },
  ],
  greeting: {
    biState: 'buon',
    title: 'Có 1 việc cần bạn xem.',
    subtitle: 'Bi vẫn ở cạnh bé.',
  },
};

// Giữ export cũ để import không gãy — ánh xạ "cuộc gọi chờ duyệt" thành một cảnh báo mềm.
export const DATA_ACTION = {
  ...base(CHILDREN),
  status: 'alert',
  alerts: [
    {
      id: 'call1',
      text: 'Dì Lan muốn gọi cho Minh Khuê',
      detail: 'Cuộc gọi đang chờ bạn duyệt · 16:20',
      to: '/lien-lac',
      source: 'call.pending',
    },
  ],
  greeting: {
    biState: 'nghe',
    title: 'Có 1 việc cần bạn xem.',
    subtitle: 'Một cuộc gọi đang chờ duyệt. Bé vẫn học bình thường.',
  },
};

// ── Mất mạng — thông tin CŨ ở lại, hạ màu + ghi giờ; KHÔNG giả làm "chưa có dữ liệu" (§8) ──
export const DATA_OFFLINE = {
  ...base(CHILDREN),
  status: 'offline',
  staleAt: '14:02',
  greeting: {
    biState: 'ngu',
    title: 'Không kết nối được với robot.',
    subtitle: 'Thông tin bên dưới là của 14:02.',
  },
};

// ── Nhà mới — chưa có con nào: lời mời + Bi minh hoạ lớn, không hiện dòng con nào ──
export const DATA_EMPTY = {
  status: 'empty',
  children: [],
  reminders: [],
  alerts: [],
  staleAt: null,
  greeting: {
    biState: 'vui',
    title: 'Chào bố mẹ, hãy cho Bi gặp bé nhé.',
    subtitle: 'Khi bé bắt đầu học và trò chuyện, ngày của bé sẽ hiện ở đây.',
  },
};

export const DATA_LOADING = {
  status: 'loading',
  children: [],
  reminders: [],
  alerts: [],
  staleAt: null,
  greeting: null,
};

// Fixture riêng cho tài khoản test_parent — ánh xạ đúng hai hồ sơ demo đã seed trong test_family.
export const DATA_TEST_PARENT = {
  ...base([
    { ...CHILDREN[0], id: 'demo_test_parent_minh_anh', name: 'Minh Anh' },
    { ...CHILDREN[1], id: 'demo_test_parent_gia_huy', name: 'Gia Huy' },
  ]),
  status: 'full',
};
