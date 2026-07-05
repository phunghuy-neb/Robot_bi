import { useEffect, useState } from 'react';
import { getChildProfiles } from '../../services/api.js';
import { getActiveChild, setActiveChild } from '../../app/activeChild.js';
import { useAuth } from '../../app/auth.jsx';

// Cổng "Bé nào đang học?" (per-child Phase 3 cụm A) — bọc tab Học tập.
// - Tài khoản con: bỏ qua (server tự gắn hồ sơ).
// - Nhà 0 hồ sơ: học chế độ chung (child_id='').
// - Nhà 1 hồ sơ: tự chọn luôn, không hỏi.
// - Nhà ≥2 hồ sơ: hỏi 1 lần mỗi phiên; có chip đổi bé ở góc.

export default function ChildGate({ children }) {
  const { user } = useAuth();
  const isChild = user?.role === 'child';
  const [profiles, setProfiles] = useState(null);
  const [active, setActive] = useState(getActiveChild());
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (isChild) return;
    getChildProfiles().then((list) => {
      const arr = list || [];
      setProfiles(arr);
      const current = getActiveChild();
      if (current && arr.some((p) => p.id === current.id)) return;
      if (arr.length === 1) {
        setActiveChild(arr[0]);
        setActive(getActiveChild());
      } else if (arr.length > 1) {
        setActiveChild(null);
        setActive(null);
        setPickerOpen(true);
      }
    });
  }, [isChild]);

  function choose(p) {
    setActiveChild(p);
    setActive(getActiveChild());
    setPickerOpen(false);
  }

  if (isChild) return children;

  return (
    <>
      {/* Chip bé đang học — luôn thấy trong tab Học tập, bấm để đổi */}
      {profiles && profiles.length > 0 && (
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex min-h-11 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-bold text-ink-2 shadow-c-sm hover:text-brand"
            title="Đổi bé đang học"
          >
            {active ? (
              <>
                <span aria-hidden="true">{active.avatar}</span> {active.name} đang học · đổi
              </>
            ) : (
              'Chọn bé đang học'
            )}
          </button>
        </div>
      )}

      {children}

      {pickerOpen && profiles && profiles.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={(e) => e.target === e.currentTarget && active && setPickerOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Chọn bé đang học"
            className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-overlay p-6 text-center shadow-c-lg"
          >
            <h2 className="font-display text-xl font-bold">Bé nào đang học nè? 👋</h2>
            <p className="text-sm text-muted">
              Kết quả học sẽ được ghi riêng cho từng bé để bố mẹ theo dõi.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => choose(p)}
                  className="flex min-h-11 flex-col items-center gap-1.5 rounded-3xl bg-surface p-4 shadow-c-sm transition-transform hover:-translate-y-0.5"
                >
                  <span className="text-4xl" aria-hidden="true">
                    {p.avatar || '🧒'}
                  </span>
                  <span className="font-display text-sm font-bold">{p.name}</span>
                  {p.grade && <span className="text-xs text-muted">Lớp {p.grade}</span>}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => choose(null)}
              className="min-h-11 rounded-2xl bg-surface-2 text-sm font-semibold text-muted"
            >
              Học chung (không ghi riêng bé nào)
            </button>
          </div>
        </div>
      )}
    </>
  );
}
