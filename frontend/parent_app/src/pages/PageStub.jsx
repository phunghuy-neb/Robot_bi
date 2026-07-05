import wave from '../assets/robot/wave.png';

// Placeholder trung thực cho màn chưa build trong đợt rebuild —
// mọi trang stub đều nói rõ trạng thái, không giả dữ liệu.
export default function PageStub({ title, desc, kid = false }) {
  return (
    <div
      className={`flex min-h-[50dvh] flex-col items-center justify-center gap-4 rounded-2xl border border-line p-8 text-center ${
        kid ? 'kid-surface' : 'bg-surface'
      }`}
    >
      <img src={wave} alt="" className="h-24 w-24" />
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="max-w-[46ch] text-muted">{desc}</p>
      <span className="rounded-full bg-warn-soft px-4 py-1.5 text-sm font-semibold text-warn">
        Đang xây dựng — đợt rebuild 2026-07
      </span>
    </div>
  );
}
