// Side panel cho quiz trên desktop ≥1024px (sticky).
// Chứa: timer, progress, question dots, Robot Bi encouragement.

const BI_MSGS = [
  'Con đang làm tốt lắm! 💪',
  'Đọc kỹ câu hỏi rồi chọn nhé 🧐',
  'Bình tĩnh, con sẽ tìm ra đáp án! 🌟',
  'Còn vài câu nữa thôi, cố lên! 🚀',
  'Bi tin con sẽ làm được! ⭐',
];

export default function QuizSidePanel({
  title, currentIndex, total, answered, timeLabel, dots, onDotClick,
}) {
  const pct = total ? Math.round(((currentIndex + 1) / total) * 100) : 0;
  const msgIdx = currentIndex % BI_MSGS.length;
  return (
    <div className="quiz-sidebar">
      {/* Timer */}
      {timeLabel && (
        <div className="quiz-sidebar-card">
          <h4>⏱️ Thời gian</h4>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--primary-dark)', textAlign: 'center' }}>
            {timeLabel}
          </div>
        </div>
      )}

      {/* Progress */}
      <div className="quiz-sidebar-card">
        <h4>📊 Tiến độ</h4>
        <div className="quiz-progress-label">Câu {currentIndex + 1}/{total} · Đã trả lời {answered}</div>
        <div className="quiz-progress-bar">
          <div className="quiz-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        {/* Dots */}
        {dots && (
          <div className="exam-dots" style={{ marginBottom: 0 }}>
            {dots.map((d, i) => (
              <button key={d.id} onClick={() => onDotClick?.(i)}
                className={`exam-dot${d.done ? ' done' : ''}${i === currentIndex ? ' active' : ''}`}>{i + 1}</button>
            ))}
          </div>
        )}
      </div>

      {/* Robot Bi */}
      <div className="quiz-sidebar-card">
        <h4>🤖 Bi nói</h4>
        <div className="quiz-bi-msg">
          <span className="bi-emoji">🤖</span>{BI_MSGS[msgIdx]}
        </div>
      </div>
    </div>
  );
}
