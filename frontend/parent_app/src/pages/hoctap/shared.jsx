import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { getLearningSubjects, showToast } from '../../services/api.js';

// Dùng chung cho tab Học tập (mood Trẻ em, DS v2).

// Nút clay 3D — DS v2 mục 5/7 (mood bé), lún xuống khi bấm.
export const kidBtnCls =
  'flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-brand px-5 font-display text-base font-bold text-on-brand shadow-clay transition-all active:translate-y-[3px] active:shadow-clay-pressed disabled:opacity-60';

export const ghostBtnCls =
  'flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-surface-2 px-4 text-sm font-bold text-ink-2 hover:bg-brand/10 disabled:opacity-60';

export const inputCls =
  'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand';

// Bi đọc đề (spec 007 US7) — browser SpeechSynthesis, không cần backend.
export function speak(text, lang = 'vi-VN') {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    showToast('Trình duyệt chưa hỗ trợ đọc');
    return;
  }
  window.speechSynthesis.cancel();
  const u = new window.SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

export function SpeakButton({ text, lang, label = 'Bi đọc đề' }) {
  return (
    <button
      type="button"
      onClick={() => speak(text, lang)}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-ink-2 hover:bg-brand/10 hover:text-brand"
    >
      <Volume2 size={18} />
    </button>
  );
}

// Thanh đầu trang con: nút quay lại + tiêu đề (Baloo 2).
// Ưu tiên onBack (đổi view nội bộ, không điều hướng); không có thì navigate(backTo).
export function SubHeader({ backTo, onBack, backLabel = 'Quay lại', title, right }) {
  const navigate = useNavigate();
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => (onBack ? onBack() : navigate(backTo))}
        className="flex min-h-11 items-center gap-1.5 rounded-2xl bg-surface px-3 text-sm font-bold text-ink-2 shadow-c-sm hover:text-brand"
      >
        <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
      </button>
      <h2 className="min-w-0 flex-1 truncate font-display text-xl font-bold">{title}</h2>
      {right}
    </div>
  );
}

// Cache danh sách môn trong phiên (đổi rất chậm) — tránh refetch mỗi lần điều hướng.
let subjectsCache = null;

export async function loadSubjects() {
  if (subjectsCache) return subjectsCache;
  const list = await getLearningSubjects();
  if (Array.isArray(list) && list.length) subjectsCache = list;
  return list || null;
}

// Hook: tra meta 1 môn theo key (hỗ trợ deep-link thẳng vào trang môn).
export function useSubject(key) {
  const [subject, setSubject] = useState(null);
  const [state, setState] = useState('loading');
  useEffect(() => {
    let alive = true;
    setState('loading');
    loadSubjects().then((list) => {
      if (!alive) return;
      if (!list) {
        setState('error');
        return;
      }
      const found = list.find((s) => s.subject === key);
      setSubject(found || { subject: key, label: key, emoji: '📚', paper_count: 0 });
      setState('data');
    });
    return () => {
      alive = false;
    };
  }, [key]);
  return { subject, state };
}
