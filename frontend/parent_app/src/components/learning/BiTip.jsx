// Block gợi ý của Robot Bi — dùng microcopy UI, không fake data.
const TIPS = [
  { title: 'Bi gợi ý', text: 'Luyện thêm vài câu mỗi ngày để nhớ lâu hơn nhé! 💪' },
  { title: 'Bi nhắc nhẹ', text: 'Đọc kỹ câu hỏi trước khi chọn đáp án, con sẽ đúng nhiều hơn đấy! 🧐' },
  { title: 'Bi động viên', text: 'Sai thì sửa, làm lại là giỏi thôi! Cố lên nào! 🌟' },
  { title: 'Bi gợi ý', text: 'Hôm nay thử làm 5 câu nhé! Ít mà đều sẽ tiến bộ nhanh lắm 🚀' },
];

export default function BiTip({ variant }) {
  const dayIdx = new Date().getDate() % TIPS.length;
  const tip = TIPS[dayIdx];
  return (
    <div className="learn-bi-tip">
      <div className="learn-bi-tip-icon" aria-hidden="true">🤖</div>
      <div className="learn-bi-tip-body">
        <div className="learn-bi-tip-title">{tip.title}</div>
        <div className="learn-bi-tip-text">{tip.text}</div>
      </div>
    </div>
  );
}
