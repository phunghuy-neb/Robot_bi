// Hằng số tab Học tập (spec 007, DS v2 mood Trẻ em) — port từ components/learning/constants.js cũ.

// Nhóm danh mục môn — key = subject key backend; cls = chip màu danh mục (token cat-* DS v2,
// PHẢI là literal đầy đủ để Tailwind build được — không ghép chuỗi động).
export const CATEGORIES = [
  { name: 'Ngôn ngữ', icon: '🗣', keys: ['en', 'chinese', 'japanese', 'korean', 'ielts', 'toeic_lr', 'toeic_sw'], cls: 'bg-cat-lang/15' },
  { name: 'Toán & KHTN', icon: '🔢', keys: ['math', 'physics', 'chemistry', 'biology', 'science', 'informatics', 'programming'], cls: 'bg-cat-stem/15' },
  { name: 'Xã hội', icon: '🏛', keys: ['literature', 'vietnamese', 'history', 'geography', 'civics'], cls: 'bg-cat-soc/15' },
  { name: 'Năng khiếu', icon: '🎨', keys: ['music', 'art'], cls: 'bg-cat-art/15' },
  { name: 'Kỹ năng & khác', icon: '🧩', keys: ['economics', 'health', 'life_skills', 'logic'], cls: 'bg-cat-skill/15' },
];

export const OTHER_CATEGORY = { name: 'Khác', icon: '📚', cls: 'bg-brand/15' };

// Môn Bộ GD đưa vào kỳ thi → có chế độ Luyện HSG + Thi chuyển cấp.
export const BO_GD_SUBJECTS = [
  'math', 'physics', 'chemistry', 'biology',
  'literature', 'history', 'geography', 'civics',
  'en', 'informatics',
];

// Môn có "Thi thử mô phỏng đề thật" (full-length đúng cấu trúc + giờ).
export const MOCK_EXAM_SUBJECTS = ['ielts', 'toeic_lr', 'toeic_sw'];

// Môn có Lộ trình học từng bước (learning modules backend).
export const ROADMAP_SUBJECTS = ['en', 'math', 'science', 'vietnamese', 'logic'];

// Chip cấu hình giờ làm đề: null = theo đề, 0 = không giờ, n = phút.
export const TIMER_OPTIONS = [
  [null, 'Theo đề'],
  [0, 'Không giờ'],
  [15, '15′'],
  [30, '30′'],
  [45, '45′'],
  [60, '60′'],
];

// Mastery band (DS v2 mục 7): luôn màu KÈM chữ.
export function masteryBand(score) {
  const s = Number(score) || 0;
  if (s >= 90) return { label: 'Làm chủ', chip: 'bg-ok-soft text-ok', bar: 'bg-ok' };
  if (s >= 80) return { label: 'Thạo', chip: 'bg-info-soft text-info', bar: 'bg-info' };
  if (s >= 60) return { label: 'Khá', chip: 'bg-warn-soft text-warn', bar: 'bg-warn' };
  return { label: 'Cần cố gắng', chip: 'bg-err-soft text-err', bar: 'bg-err' };
}

// TOEIC S&W task type → nhãn tiếng Việt.
export const SW_TASK_LABELS = {
  read_aloud: 'Đọc to',
  describe_picture: 'Miêu tả tranh',
  respond_to_questions: 'Trả lời câu hỏi',
  email: 'Viết email',
  express_opinion: 'Nêu quan điểm',
  opinion_essay: 'Bài luận quan điểm',
};

// Khóa sessionStorage lưu đề ĐANG LÀM (resume khi lỡ rời tab/reload).
export const EXAM_RESUME_KEY = 'rb_exam_inprogress';

export function fmtClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
