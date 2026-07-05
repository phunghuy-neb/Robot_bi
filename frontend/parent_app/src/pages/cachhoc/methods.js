// Thư viện "Cách học hay" (V1 — IDEA_BACKLOG 2026-07-06): phương pháp kinh điển
// do người giỏi/sách nổi tiếng chia sẻ, chọn lọc theo dải tuổi 3-18.
// `apply`: patch gửi vào saveMethodSettings khi phụ huynh bấm "Áp dụng cho bé"
// (null = thẻ chỉ-đọc, phụ huynh tự làm ngoài app).

export const METHOD_GROUPS = [
  {
    name: 'Ghi nhớ & ôn tập',
    icon: '🧠',
    methods: [
      {
        key: 'active_recall',
        name: 'Tự kiểm tra (Active recall)',
        source: 'Sách "Make It Stick" — Roediger & McDaniel',
        ages: '6–18',
        spirit: 'Nhớ lâu nhờ TỰ NHỚ LẠI, không phải đọc lại nhiều lần.',
        steps: [
          'Học xong, gấp sách và tự hỏi "mình vừa học gì?"',
          'Làm câu hỏi thay vì đọc lại lý thuyết',
          'Sai cũng tốt — sai rồi nhớ mới sâu',
        ],
        note: 'Luyện theo bài & Luyện theo đề của Bi chính là active recall.',
        apply: null,
      },
      {
        key: 'spaced_repetition',
        name: 'Ôn giãn cách (Spaced repetition)',
        source: 'Đường quên Ebbinghaus · Anki/SuperMemo',
        ages: '6–18',
        spirit: 'Ôn đúng lúc sắp quên: 1 → 3 → 7 → 16 → 35 ngày.',
        steps: [
          'Câu sai sẽ tự quay lại vào hôm sau',
          'Câu đúng quay lại thưa dần',
          'Mỗi ngày vài phút ôn đều > học dồn cuối tuần',
        ],
        note: 'Bi đã tự xếp lịch ôn — tăng tỷ lệ câu ôn trong phiên bằng nút này.',
        apply: { review_ratio: 50, apply_method: 'spaced_repetition' },
        applyLabel: 'Tăng câu ôn lên 50% phiên',
      },
      {
        key: 'interleaving',
        name: 'Trộn dạng bài (Interleaving)',
        source: 'GS. Robert Bjork — "khó khăn có ích"',
        ages: '8–18',
        spirit: 'Trộn nhiều dạng trong một buổi thay vì cày một dạng.',
        steps: [
          'Luyện xen kẽ: 2 câu cộng, 2 câu hình, 2 câu đếm…',
          'Cảm giác khó hơn nhưng nhớ lâu hơn hẳn',
          'Hợp nhất khi ôn trước kiểm tra',
        ],
        note: 'Phiên luyện của Bi lấy câu ngẫu nhiên nhiều chủ đề — đã có tính trộn.',
        apply: null,
      },
    ],
  },
  {
    name: 'Hiểu sâu',
    icon: '💡',
    methods: [
      {
        key: 'feynman',
        name: 'Kỹ thuật Feynman — giảng lại thật đơn giản',
        source: 'Richard Feynman (Nobel Vật lý)',
        ages: '8–18',
        spirit: 'Hiểu thật thì giải thích được cho một đứa em nhỏ.',
        steps: [
          'Bé học xong, nhờ bé "dạy lại" cho bố mẹ/em/Bi',
          'Chỗ nào bé ấp úng = chỗ chưa hiểu thật',
          'Quay lại học đúng chỗ đó rồi giảng lại lần nữa',
        ],
        note: 'Tính năng "Con dạy lại Bi" sẽ có ở đợt sau — hiện bố mẹ làm người nghe nhé.',
        apply: null,
      },
      {
        key: 'polya',
        name: '4 bước giải toán của Pólya',
        source: 'Sách "How to Solve It" — George Pólya',
        ages: '10–18',
        spirit: 'Hiểu đề → Lập kế hoạch → Làm → Nhìn lại.',
        steps: [
          'Đọc đề 2 lần, gạch chân dữ kiện',
          'Tự hỏi "bài này giống bài nào mình từng làm?"',
          'Làm xong LUÔN kiểm tra lại đáp số có hợp lý không',
        ],
        note: 'Dán 4 bước này cạnh góc học tập — đơn giản mà đổi hẳn cách làm toán.',
        apply: null,
      },
    ],
  },
  {
    name: 'Tập trung & thói quen',
    icon: '⏱️',
    methods: [
      {
        key: 'pomodoro',
        name: 'Pomodoro trẻ em — học ngắn, nghỉ đủ',
        source: 'Francesco Cirillo (bản gốc 25 phút)',
        ages: '6–18',
        spirit: 'Tập trung 10–15 phút rồi nghỉ 5 phút, lặp lại.',
        steps: [
          'Hẹn giờ 10–15 phút (teen: 25 phút), chỉ học',
          'Chuông kêu → nghỉ THẬT 5 phút (đứng dậy, uống nước)',
          '2-3 hiệp là một buổi học chất lượng',
        ],
        note: 'Áp dụng = đặt phiên của bé về 15 phút + 5 câu/lượt.',
        apply: { session_minutes: 15, session_size: 5, apply_method: 'pomodoro' },
        applyLabel: 'Đặt phiên 15 phút · 5 câu',
      },
      {
        key: 'diffuse_mode',
        name: 'Nghỉ đúng lúc (Focused/Diffuse)',
        source: 'Barbara Oakley — "Learning How to Learn"',
        ages: '8–18',
        spirit: 'Kẹt bài khó? Nghỉ — não tiếp tục xử lý ngầm khi thư giãn.',
        steps: [
          'Sai 2-3 câu liên tiếp → dừng, đừng ép',
          'Đi lại/vẽ vời 10 phút hoặc để mai làm tiếp',
          'Quay lại thường tự nhiên "à ra thế"',
        ],
        note: 'Bố mẹ để ý dấu hiệu bực bội — nghỉ sớm hơn là học thêm.',
        apply: null,
      },
      {
        key: 'habit_stacking',
        name: 'Gắn thói quen nhỏ (Habit stacking)',
        source: '"Atomic Habits" — James Clear · BJ Fogg',
        ages: '3–18',
        spirit: 'Sau [thói quen sẵn có], mình học 10 phút — nhỏ nhưng mỗi ngày.',
        steps: [
          'Chọn mốc cố định: sau bữa tối / sau đánh răng',
          'Bắt đầu SIÊU NHỎ: 5-10 phút, dễ đến mức không thể từ chối',
          'Giữ chuỗi 🔥 — vé giữ chuỗi 🧊 của Bi đỡ ngày lỡ nhịp',
        ],
        note: 'Kết hợp mục tiêu XP mỗi ngày trong tab Học tập.',
        apply: null,
      },
    ],
  },
  {
    name: 'Động lực & tư duy',
    icon: '🌱',
    methods: [
      {
        key: 'growth_mindset',
        name: 'Khen nỗ lực, không khen "thông minh"',
        source: 'GS. Carol Dweck — Growth Mindset (Stanford)',
        ages: '3–18',
        spirit: '"Con đã cố gắng cách nào?" thay vì "Con giỏi quá!".',
        steps: [
          'Khen QUÁ TRÌNH: "con thử lại lần 3 mới ra — kiên trì đấy!"',
          'Sai = dữ liệu để học, không phải thất bại',
          'Thêm từ "CHƯA": không phải "con không làm được" mà là "con CHƯA làm được"',
        ],
        note: 'Bi đã được chỉnh để khen theo chuẩn này trong giải thích & tóm tắt.',
        apply: null,
      },
      {
        key: 'deliberate_practice',
        name: 'Luyện có chủ đích (Deliberate practice)',
        source: 'Anders Ericsson — sách "Peak"',
        ages: '8–18',
        spirit: 'Luyện đúng điểm yếu, ở mức khó vừa đủ (đúng ~80-85%).',
        steps: [
          'Xem "chủ đề cần ôn" của bé trong Theo dõi học tập',
          'Luyện tập trung đúng chủ đề yếu vài phiên ngắn',
          'Dễ quá thì nâng độ khó — đúng hết 100% là chưa học được gì mới',
        ],
        note: 'Áp dụng = chuyển chế độ "Thử thách" (phiên 20 câu).',
        apply: { study_mode: 'thu_thach', apply_method: 'deliberate_practice' },
        applyLabel: 'Bật chế độ Thử thách',
      },
      {
        key: 'mastery_learning',
        name: 'Học chắc mới học tiếp (Mastery learning)',
        source: 'Benjamin Bloom · Khan Academy',
        ages: '6–18',
        spirit: 'Chưa vững bài trước thì chưa mở bài sau — hết lỗ hổng kiến thức.',
        steps: [
          'Bật khóa lộ trình: bài học mở lần lượt',
          'Bé phải hoàn thành bài trước mới sang bài mới',
          'Chậm hơn một chút nhưng nền cực chắc',
        ],
        apply: { mastery_gate: true, apply_method: 'mastery_learning' },
        applyLabel: 'Bật khóa lộ trình từng bài',
      },
      {
        key: 'cham_chac',
        name: 'Chế độ "Chậm mà chắc"',
        source: 'Tổng hợp cho bé mới bắt đầu / đang nản',
        ages: '3–12',
        spirit: 'Ít câu, đọc kỹ giải thích, có Bi đọc đề — vững rồi mới tăng tốc.',
        steps: [
          'Phiên chỉ 5 câu, không tính giờ',
          'Mỗi câu sai đọc kỹ giải thích + bấm "Hỏi Bi vì sao"',
          'Đúng ổn định vài ngày rồi hãy tăng số câu',
        ],
        apply: { study_mode: 'cham_chac', apply_method: 'cham_chac' },
        applyLabel: 'Bật chế độ Chậm mà chắc',
      },
    ],
  },
  {
    name: 'Theo dải tuổi',
    icon: '🎂',
    methods: [
      {
        key: 'play_based',
        name: 'Mầm non (3–5): chơi là học',
        source: 'Montessori · dialogic reading',
        ages: '3–5',
        spirit: 'Không điểm số, không ép — chỉ trò chuyện, đọc to và chơi.',
        steps: [
          'Phiên siêu ngắn 3-5 phút, dừng khi bé còn đang vui',
          'Đọc truyện tương tác: vừa đọc vừa HỎI bé "con đoán sao?"',
          'Trò chuyện qua-lại với Bi (voice) chính là bài học ngôn ngữ tốt nhất',
        ],
        note: 'Khám phá → Truyện của Bi + trò chơi là khu vực hợp tuổi này.',
        apply: null,
      },
      {
        key: 'exam_teen',
        name: 'Teen (15–18): luyện đề + sổ lỗi kỷ luật',
        source: 'Kinh nghiệm chung của học sinh giỏi/thủ khoa',
        ages: '15–18',
        spirit: 'Đề thật + mổ xẻ lỗi sai quan trọng hơn học thêm lý thuyết.',
        steps: [
          'Làm đề đúng thời gian thật (chip tính giờ khi vào đề)',
          'Sau mỗi đề, rà Sổ lỗi: vì sao sai — kiến thức hay bất cẩn?',
          'Tuần cuối chỉ ôn Sổ lỗi + chủ đề yếu, không học lan man',
        ],
        note: 'HSG / Thi chuyển cấp / IELTS-TOEIC trong tab Học tập + Sổ lỗi đã sẵn.',
        apply: null,
      },
    ],
  },
];

export const STUDY_MODE_LABELS = {
  can_bang: '⚖️ Cân bằng',
  cham_chac: '🐢 Chậm mà chắc',
  thu_thach: '🚀 Thử thách',
};
