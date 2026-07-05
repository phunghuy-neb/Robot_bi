import { useCallback, useEffect, useRef, useState } from 'react';

const RADIUS = 56; // px — giới hạn hành trình thumb (base 128px trừ thumb)
const DEAD_ZONE = 0.08; // vùng chết quanh tâm, tránh jitter
const SEND_INTERVAL_MS = 150; // dưới ngưỡng watchdog no-command của firmware

export default function Joystick({ onMove, onStop, forceStop, disabled = false }) {
  const baseRef = useRef(null);
  const vecRef = useRef({ x: 0, y: 0 });
  const intervalRef = useRef(null);
  const isFirstForceStop = useRef(true);
  const [thumbPos, setThumbPos] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    vecRef.current = { x: 0, y: 0 };
    setThumbPos({ x: 0, y: 0 });
    setActive(false);
    onStop?.();
  }, [onStop]);

  // forceStop là token thay đổi (không phải boolean) — parent bump để ép reset kể cả
  // đang kéo giữa chừng; bỏ qua giá trị lúc mount để không gửi stop thừa khi load.
  useEffect(() => {
    if (isFirstForceStop.current) {
      isFirstForceStop.current = false;
      return;
    }
    stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceStop]);

  useEffect(
    () => () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    [],
  );

  function updateFromPointer(e) {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > RADIUS) {
      dx = (dx / dist) * RADIUS;
      dy = (dy / dist) * RADIUS;
    }
    setThumbPos({ x: dx, y: dy });
    vecRef.current = dist < RADIUS * DEAD_ZONE ? { x: 0, y: 0 } : { x: dx / RADIUS, y: dy / RADIUS };
  }

  function handlePointerDown(e) {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(true);
    updateFromPointer(e);
    if (!intervalRef.current) {
      intervalRef.current = setInterval(() => {
        onMove?.(vecRef.current.x, vecRef.current.y);
      }, SEND_INTERVAL_MS);
    }
  }

  function handlePointerMove(e) {
    if (!active) return;
    updateFromPointer(e);
  }

  function handlePointerEnd() {
    if (!active) return;
    stop();
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={baseRef}
        aria-label="Joystick điều khiển robot — kéo giữ để di chuyển, thả để dừng"
        className={`relative h-32 w-32 touch-none select-none rounded-full border-2 border-line-2 bg-surface-2 ${disabled ? 'opacity-40' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
      >
        <div
          className={`absolute left-1/2 top-1/2 h-14 w-14 rounded-full bg-brand shadow-c-md ${active ? '' : 'transition-transform duration-200'}`}
          style={{ transform: `translate(-50%, -50%) translate(${thumbPos.x}px, ${thumbPos.y}px)` }}
        />
      </div>
      <span className="text-center text-xs text-muted">Giữ để di chuyển liên tục, thả ra để dừng</span>
    </div>
  );
}
