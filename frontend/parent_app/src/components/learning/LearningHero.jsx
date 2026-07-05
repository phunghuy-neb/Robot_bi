// Hero banner cho tab Học tập — chào hỏi thân thiện + mascot Robot Bi (emoji/CSS).
const GREETINGS = [
  'Hôm nay con muốn học gì?',
  'Bi đã sẵn sàng cùng con học!',
  'Cùng Bi khám phá kiến thức nhé!',
];
const SUBS = [
  'Chọn một môn bên dưới để bắt đầu luyện tập 🚀',
  'Bi đã chuẩn bị vài bài luyện thú vị cho con 📚',
  'Mỗi ngày một chút, con sẽ giỏi lên thôi ⭐',
];

export default function LearningHero() {
  // Chọn greeting theo ngày (deterministic, không random mỗi render).
  const dayIdx = new Date().getDate() % GREETINGS.length;
  return (
    <div className="learn-hero">
      <div className="learn-hero-text">
        <div className="learn-hero-title">{GREETINGS[dayIdx]}</div>
        <div className="learn-hero-sub">{SUBS[dayIdx]}</div>
      </div>
      <div className="learn-hero-mascot" aria-hidden="true">🤖</div>
    </div>
  );
}
