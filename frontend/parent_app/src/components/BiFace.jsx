// Mặt Bi (DESIGN_SPEC mục 14) — ô vuông bo góc = ẢNH CỦA CÁI MÀN HÌNH THẬT của robot.
// Màn phần cứng là màn VUÔNG 1:1, nên ở đây không có vòng tròn, không ăng-ten, không thân.
// KHÔNG CÓ MIỆNG: cả 5 trạng thái chỉ là 3 tham số của cùng một đôi mắt —
// chiều cao (h) / độ cong (curve) / độ nghiêng (tilt).
// Mắt trắng (--bi-eye) trên nền luôn tối (--bi-face). Phải đọc được ở 20px.
//
// Góc bo ở đây mô phỏng góc bo của VỎ MÁY, không phải của tấm màn.

const EYE = {
  //          h  = chiều cao con mắt (đơn vị viewBox 64)
  //          rx = bo tròn con mắt
  //          tilt = độ nghiêng (độ), dương = mép trong nhấc lên
  //          curve = cung ∩ thay cho hình khối (chỉ trạng thái vui)
  ngu: { h: 5, rx: 2.5, tilt: 0, curve: false },
  thuc: { h: 20, rx: 6, tilt: 0, curve: false },
  nghe: { h: 26, rx: 6, tilt: 0, curve: false },
  vui: { h: 0, rx: 0, tilt: 0, curve: true },
  buon: { h: 13, rx: 5, tilt: 16, curve: false },
};

const EYE_W = 12;
const CX_LEFT = 21;
const CX_RIGHT = 43;
const CY = 32;

function Eye({ cx, cfg, mirror }) {
  if (cfg.curve) {
    // Cung ∩ hướng lên = vui. Chỉ nét, bo đầu tròn để đọc được ở cỡ nhỏ.
    return (
      <path
        d={`M ${cx - 7} ${CY + 5} Q ${cx} ${CY - 8} ${cx + 7} ${CY + 5}`}
        fill="none"
        stroke="var(--bi-eye)"
        strokeWidth="6"
        strokeLinecap="round"
      />
    );
  }
  const tilt = mirror ? -cfg.tilt : cfg.tilt;
  return (
    <rect
      x={cx - EYE_W / 2}
      y={CY - cfg.h / 2}
      width={EYE_W}
      height={cfg.h}
      rx={cfg.rx}
      fill="var(--bi-eye)"
      transform={tilt ? `rotate(${tilt} ${cx} ${CY})` : undefined}
    />
  );
}

export default function BiFace({ state = 'thuc', size = 32, blink = false, className = '', title }) {
  const cfg = EYE[state] || EYE.thuc;
  const animated = blink && state !== 'ngu' && !cfg.curve;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : 'true'}
      focusable="false"
      className={`block shrink-0 ${className}`}
    >
      <rect x="0" y="0" width="64" height="64" rx="14" fill="var(--bi-face)" />
      <g className={animated ? 'bi-blink' : undefined}>
        <Eye cx={CX_LEFT} cfg={cfg} mirror={false} />
        <Eye cx={CX_RIGHT} cfg={cfg} mirror />
      </g>
    </svg>
  );
}
