import { useState, useEffect } from 'react';
import { BO_GD_SUBJECTS, MOCK_EXAM_SUBJECTS } from './constants.js';
import { showToast, getMistakes, getTopicMastery } from '../../services/api.js';
import ModeCard from './ModeCard.jsx';
import MasteryByTopic from './MasteryByTopic.jsx';
import BiTip from './BiTip.jsx';

// Friendly descriptions per subject (fallback generic).
const SUBJECT_DESC = {
  en: 'Cùng Bi luyện từ vựng, ngữ pháp và kỹ năng Tiếng Anh!',
  math: 'Giải toán cùng Bi — từ cộng trừ đến hình học!',
  science: 'Khám phá thế giới tự nhiên cùng Bi!',
  physics: 'Tìm hiểu vật lý qua các bài luyện thú vị!',
  chemistry: 'Phản ứng hóa học sẽ vui hơn khi luyện cùng Bi!',
  biology: 'Khám phá sinh vật và cơ thể người!',
  literature: 'Đọc hiểu và cảm thụ văn học Việt Nam!',
  vietnamese: 'Rèn luyện chính tả, từ vựng Tiếng Việt!',
  history: 'Du hành thời gian cùng Bi!',
  geography: 'Khám phá thế giới qua địa lý!',
};

// Trang chi tiết 1 môn: thẻ chế độ + sidebar thông tin. 2 cột trên desktop.
export default function SubjectDetail({ subject, onBack, onEnterLearn, onEnterExam, onEnterPractice, onOpenErrorBook }) {
  const key = subject?.subject;
  const [mistakeCount, setMistakeCount] = useState(null);
  const [masteryTopics, setMasteryTopics] = useState(null);
  const [masteryLoading, setMasteryLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getMistakes(key).then(d => { if (alive) setMistakeCount(d?.count ?? 0); }).catch(() => {});
    setMasteryLoading(true);
    getTopicMastery(key)
      .then(d => { if (alive) { setMasteryTopics(d?.topics || []); setMasteryLoading(false); } })
      .catch(() => { if (alive) setMasteryLoading(false); });
    return () => { alive = false; };
  }, [key]);

  const hasLotrinh = ['en', 'math', 'science'].includes(key);
  const isBoGD = BO_GD_SUBJECTS.includes(key);
  const isMock = MOCK_EXAM_SUBJECTS.includes(key);

  const modes = [
    {
      icon: '🧭', label: 'Lộ trình', sub: hasLotrinh ? 'Học từng bước theo chủ đề' : 'Đang xây dựng',
      comingSoon: !hasLotrinh,
      onClick: () => (hasLotrinh ? onEnterLearn() : showToast('Lộ trình môn này đang được xây dựng, sắp có nhé!')),
    },
    {
      icon: '📝', label: 'Luyện theo bài', sub: 'Làm từng câu, Bi chấm ngay',
      onClick: onEnterPractice,
    },
    {
      icon: '📄', label: 'Luyện theo đề', sub: 'Làm trọn bộ đề luyện tập',
      onClick: onEnterExam,
    },
  ];
  if (isBoGD) {
    modes.push({ icon: '🏆', label: 'Luyện HSG', sub: 'Bài tập cho đội tuyển HSG', onClick: onEnterExam });
    modes.push({ icon: '🎓', label: 'Thi chuyển cấp', sub: 'Ôn thi vào lớp 6 / 10 / THPT', onClick: onEnterExam });
  } else if (isMock) {
    modes.push({ icon: '🎯', label: 'Thi thử như thật', sub: 'Mô phỏng đề thi thật', onClick: onEnterExam });
  } else {
    modes.push({ icon: '⭐', label: 'Luyện tập nâng cao', sub: 'Thử thách bản thân thêm', onClick: onEnterExam });
  }

  const desc = SUBJECT_DESC[key] || 'Chọn cách học phù hợp với con bên dưới nhé!';

  return (
    <div>
      <div className="page-header">
        <button className="btn-back" onClick={onBack}>← Tất cả môn</button>
      </div>

      <div className="page-body learn-browse">
        {/* Subject header */}
        <div className="learn-subject-header">
          <div className="learn-subject-icon">{subject?.emoji || '📚'}</div>
          <div className="learn-subject-info">
            <div className="learn-subject-name">{subject?.label || key}</div>
            <div className="learn-subject-desc">{desc}</div>
          </div>
        </div>

        {/* 2-col layout: modes + sidebar */}
        <div className="learn-detail-layout">
          <section>
            <div className="mode-card-grid">
              {modes.map((m, i) => <ModeCard key={i} {...m} />)}
            </div>
            {/* BiTip dưới mode cards */}
            <div style={{ marginTop: 18 }}>
              <BiTip />
            </div>
          </section>

          <aside className="learn-detail-aside">
            {/* Câu hay sai */}
            <button type="button" className="highlight-card" onClick={onOpenErrorBook}>
              📕 Câu con hay nhầm <span className="muted">({mistakeCount == null ? '…' : `${mistakeCount} câu`})</span>
            </button>

            {/* Mastery */}
            <MasteryByTopic topics={masteryTopics} loading={masteryLoading} />

            {/* Tips card */}
            <div className="learn-tips-card">
              <h4>💡 Mẹo học tập</h4>
              <ul className="learn-tips-list">
                <li>Luyện đều mỗi ngày tốt hơn học dồn</li>
                <li>Xem lại câu sai giúp nhớ lâu hơn</li>
                <li>Đọc kỹ đề bài trước khi chọn đáp án</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
