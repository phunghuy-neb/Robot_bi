// Thẻ chế độ học: icon, label, mô tả, CTA arrow. Hỗ trợ coming-soon.
export default function ModeCard({ icon, label, sub, onClick, comingSoon }) {
  return (
    <button
      type="button"
      className={`mode-card${comingSoon ? ' coming-soon' : ''}`}
      onClick={comingSoon ? undefined : onClick}
      disabled={comingSoon}
    >
      <span className="mode-card-icon">{icon}</span>
      <span className="mode-card-label">{label}</span>
      {sub && <span className="mode-card-sub">{sub}</span>}
      {comingSoon && <span className="mode-card-badge">Sắp có</span>}
      {!comingSoon && <span className="mode-card-arrow" aria-hidden="true">→</span>}
    </button>
  );
}
