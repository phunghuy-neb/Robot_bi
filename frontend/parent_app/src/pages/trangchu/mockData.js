// Dữ liệu GIẢ cho màn Trang chủ (chưa nối API — không import services/api.js).
// Đổi kịch bản xem ở biến SCENARIO đầu file TrangChuPage.jsx.
//
// LUẬT "thiết kế trước, dữ liệu sau" (quyết định 2026-07-09):
//   - Mọi khối nhận `child_id` + `source` ngay cả khi hôm nay là hằng số.
//   - KHÔNG con số nào được hiện ra mà thiếu nguồn; nếu nguồn chưa đủ thì phải có
//     ghi chú trung thực ngay dưới (field `note`).
//   - Vì thế dữ liệu ở đây được khoá THEO TỪNG BÉ: bộ chọn người học phải đổi được nội dung,
//     nếu không nó là một cái nút nói dối.
//
// Dữ liệu cố ý là TRƯỜNG HỢP XẤU NHẤT: nhãn tiếng Việt dài nhất có dấu, tên môn dài nhất.
// Mockup nào đẹp nhờ dữ liệu đẹp là mockup nói dối.

const CHILDREN = [
  { id: 'c1', name: 'Nguyễn Minh Khuê' },
  { id: 'c2', name: 'Nguyễn Hoàng Phương Uyên' },
];

// TODO(child_id): `source` hiện là hằng số. Khi flashcard_renderer/flashcard_engine ghi được
// vào learning_progress và bảng streak có child_id, ba nguồn dưới đây mới nói chuyện với nhau.
const BY_CHILD = {
  c1: {
    hero: {
      biState: 'thuc',
      title: 'Bé ổn.',
      subtitle: 'Chủ yếu vui, có một lúc buồn hồi 15:40.',
    },
    stats: [
      {
        key: 'minutes',
        label: 'Phút học cùng Bi',
        value: '42',
        source: 'learning_progress',
        note: 'chưa tính giờ học trực tiếp với robot',
      },
      { key: 'exercises', label: 'Bài đã làm xong', value: '3', source: 'learning_progress', note: null },
      { key: 'stars', label: 'Sao được thưởng', value: '12', source: 'tasks.stars', note: null },
    ],
    activities: [
      {
        id: 1,
        time: '14:02',
        icon: 'graduation-cap',
        text: 'Luyện từ vựng Tiếng Anh — chủ đề “Đồ dùng học tập”',
        source: 'learning_progress',
      },
      {
        id: 2,
        time: '13:40',
        icon: 'check-circle-2',
        text: 'Làm 5 câu Toán: phép nhân có nhớ trong phạm vi 1000',
        source: 'learning_progress',
      },
      {
        id: 3,
        time: '11:05',
        icon: 'book-open',
        text: 'Nghe Bi kể chuyện “Rùa và Thỏ” rồi kể lại bằng lời của mình',
        source: 'conversations',
      },
      {
        id: 4,
        time: '09:30',
        icon: 'star',
        text: 'Hoàn thành nhiệm vụ buổi sáng: gấp chăn và chuẩn bị cặp sách',
        source: 'tasks',
      },
    ],
    action: {
      text: 'Dì Lan muốn gọi cho Minh Khuê',
      time: '16:20',
      primary: 'Cho phép',
      secondary: 'Từ chối',
    },
  },
  c2: {
    hero: {
      biState: 'vui',
      title: 'Bé học rất chăm hôm nay.',
      subtitle: 'Vui gần như cả ngày, không có lúc nào buồn.',
    },
    stats: [
      {
        key: 'minutes',
        label: 'Phút học cùng Bi',
        value: '108',
        source: 'learning_progress',
        note: 'chưa tính giờ học trực tiếp với robot',
      },
      { key: 'exercises', label: 'Bài đã làm xong', value: '11', source: 'learning_progress', note: null },
      { key: 'stars', label: 'Sao được thưởng', value: '7', source: 'tasks.stars', note: null },
    ],
    activities: [
      {
        id: 1,
        time: '15:12',
        icon: 'graduation-cap',
        text: 'Luyện Tiếng Việt — Chính tả: phân biệt “ch/tr” và “s/x”',
        source: 'learning_progress',
      },
      {
        id: 2,
        time: '14:30',
        icon: 'check-circle-2',
        text: 'Thi thử Khoa học tự nhiên: 18/20 câu đúng',
        source: 'learning_progress',
      },
      {
        id: 3,
        time: '10:15',
        icon: 'book-open',
        text: 'Đọc hiểu đoạn văn “Cây tre Việt Nam” và trả lời câu hỏi',
        source: 'conversations',
      },
    ],
    action: {
      text: 'Bà ngoại muốn gọi cho Phương Uyên',
      time: '17:05',
      primary: 'Cho phép',
      secondary: 'Từ chối',
    },
  },
};

const SHORTCUTS = [
  { label: 'Giao bài cho bé', to: '/hoc-tap' },
  { label: 'Xem nhật ký', to: '/nhat-ky' },
];

const ROBOT = {
  state: 'thuc',
  text: 'Bi đang thức ở phòng học',
  detail: 'Pin 82% · cập nhật 5 phút trước',
  source: 'robot/status',
};

function base(childId) {
  const c = BY_CHILD[childId] || BY_CHILD.c1;
  return {
    children: CHILDREN,
    childId,
    byChild: BY_CHILD,
    hero: c.hero,
    stats: c.stats,
    activities: c.activities,
    robot: ROBOT,
    shortcuts: SHORTCUTS,
    action: null,
    alert: null,
    staleAt: null,
  };
}

// ── 0. Cảnh báo an toàn — chỗ DUY NHẤT trên Trang chủ được dùng `--err` ──
//     Câu cỡ 40 nói VIỆC PHẢI LÀM, không nói số.
export const DATA_ALERT = {
  ...base('c1'),
  status: 'alert',
  alert: {
    text: 'Bi nghe thấy tiếng khóc lúc 15:20',
    detail: 'Phòng học · đoạn ghi đã lưu trên máy ở nhà',
    cta: 'Mở Giám sát',
    to: '/giam-sat',
    source: 'events.cry_detected',
  },
  hero: {
    biState: 'buon',
    title: 'Bé cần bố mẹ xem ngay.',
    subtitle: 'Bi vẫn ở cạnh bé. Số liệu học hôm nay ở bên dưới.',
  },
};

// ── 1. Có việc cần làm — dải trên hiện, là chỗ DUY NHẤT dùng màu bão hoà ──
export const DATA_ACTION = {
  ...base('c1'),
  status: 'action',
  action: BY_CHILD.c1.action,
  hero: {
    biState: 'nghe',
    title: 'Bé cần bố mẹ giúp một việc.',
    subtitle: 'Có một cuộc gọi đang chờ bố mẹ duyệt. Bé vẫn học bình thường.',
  },
};

// ── 2. Bình yên — dải trên biến mất, màn NGẮN LẠI. Không có gì thế chỗ. ──
export const DATA_FULL = { ...base('c1'), status: 'full' };

// Fixture riêng cho tài khoản test_parent. Giữ nguyên dữ liệu stress-test của DATA_FULL,
// chỉ ánh xạ đúng hai hồ sơ demo đã seed trong test_family để bộ chọn bé không nói dối.
const TEST_PARENT_PRIMARY_ID = 'demo_test_parent_minh_anh';
const TEST_PARENT_SECONDARY_ID = 'demo_test_parent_gia_huy';
const TEST_PARENT_BY_CHILD = {
  [TEST_PARENT_PRIMARY_ID]: BY_CHILD.c1,
  [TEST_PARENT_SECONDARY_ID]: BY_CHILD.c2,
};

export const DATA_TEST_PARENT = {
  ...DATA_FULL,
  children: [
    { id: TEST_PARENT_PRIMARY_ID, name: 'Minh Anh' },
    { id: TEST_PARENT_SECONDARY_ID, name: 'Gia Huy' },
  ],
  childId: TEST_PARENT_PRIMARY_ID,
  byChild: TEST_PARENT_BY_CHILD,
  hero: TEST_PARENT_BY_CHILD[TEST_PARENT_PRIMARY_ID].hero,
  stats: TEST_PARENT_BY_CHILD[TEST_PARENT_PRIMARY_ID].stats,
  activities: TEST_PARENT_BY_CHILD[TEST_PARENT_PRIMARY_ID].activities,
};

// ── 3. Nhà mới — chỉ số BIẾN MẤT HOÀN TOÀN (không hiện `0`), một nút, Bi minh hoạ lớn ──
export const DATA_EMPTY = {
  status: 'empty',
  children: [],
  childId: null,
  byChild: {},
  action: null,
  alert: null,
  hero: {
    biState: 'vui',
    title: 'Chào bố mẹ, hãy cho Bi gặp bé nhé.',
    subtitle: 'Khi bé bắt đầu học và trò chuyện, ngày của bé sẽ hiện ở đây.',
  },
  stats: [],
  activities: [],
  robot: null,
  shortcuts: [],
  staleAt: null,
};

// ── 4. Mất mạng — số liệu CŨ mờ đi + ghi giờ. TUYỆT ĐỐI không giả làm "chưa có dữ liệu": ──
//     phụ huynh sẽ tưởng con đang ngủ trong khi robot mất điện.
export const DATA_OFFLINE = {
  ...base('c1'),
  status: 'offline',
  hero: {
    biState: 'ngu',
    title: 'Không kết nối được với robot.',
    subtitle: 'Số liệu bên dưới là của 14:02.',
  },
  robot: { ...ROBOT, state: 'ngu', text: 'Không rõ Bi đang ở đâu', detail: 'Lần cuối thấy lúc 14:02' },
  staleAt: '14:02',
};

export const DATA_LOADING = {
  status: 'loading',
  children: [],
  childId: null,
  byChild: {},
  action: null,
  alert: null,
  hero: null,
  stats: [],
  activities: [],
  robot: null,
  shortcuts: [],
  staleAt: null,
};
