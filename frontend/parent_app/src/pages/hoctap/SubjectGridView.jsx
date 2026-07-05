import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import StateBox from '../../ui/StateBox.jsx';
import { CATEGORIES, OTHER_CATEGORY } from './constants.js';
import { loadSubjects } from './shared.jsx';
import desk from '../../assets/robot/desk.png';

// Lưới môn subject-first (spec 007 US1): 5 danh mục + tìm kiếm — cửa trước tab Học tập.

function SubjectCard({ subject, catCls }) {
  return (
    <Link
      to={`mon/${subject.subject}`}
      className="flex min-h-11 flex-col items-center gap-1.5 rounded-3xl bg-surface p-4 text-center shadow-c-sm transition-transform hover:-translate-y-0.5"
    >
      <span
        className={`flex h-13 w-13 items-center justify-center rounded-2xl text-2xl ${catCls}`}
        aria-hidden="true"
      >
        {subject.emoji || '📚'}
      </span>
      <span className="font-display text-sm font-bold leading-tight">
        {subject.label || subject.subject}
      </span>
      <span className="tabular text-xs text-muted">{subject.paper_count || 0} đề</span>
    </Link>
  );
}

export default function SubjectGridView() {
  const [state, setState] = useState('loading');
  const [subjects, setSubjects] = useState([]);
  const [q, setQ] = useState('');

  async function load() {
    setState('loading');
    const list = await loadSubjects();
    if (!list) {
      setState('error');
      return;
    }
    setSubjects(list);
    setState(list.length ? 'data' : 'empty');
  }

  useEffect(() => {
    load();
  }, []);

  const query = q.trim().toLowerCase();
  const match = (s) => !query || (s.label || s.subject || '').toLowerCase().includes(query);

  const groups = CATEGORIES.map((cat) => ({
    ...cat,
    items: subjects.filter((s) => cat.keys.includes(s.subject) && match(s)),
  })).filter((g) => g.items.length);
  const others = subjects.filter(
    (s) => !CATEGORIES.some((c) => c.keys.includes(s.subject)) && match(s),
  );
  if (others.length) groups.push({ ...OTHER_CATEGORY, items: others });

  return (
    <div className="flex flex-col gap-5">
      {/* Hero mood bé */}
      <div className="kid-surface flex items-center gap-4 rounded-3xl p-5">
        <img src={desk} alt="" className="h-20 w-20 shrink-0" />
        <div className="min-w-0">
          <p className="font-display text-xl font-bold">Hôm nay học gì nè? 📚</p>
          <p className="text-sm text-muted">Chọn một môn để học lộ trình, luyện bài hoặc làm đề.</p>
        </div>
      </div>

      <label className="relative block">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
        />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm môn học…"
          aria-label="Tìm môn học"
          className="min-h-12 w-full rounded-2xl border border-line bg-surface py-2 pl-10 pr-3 text-base outline-none focus:border-brand"
        />
      </label>

      {state === 'loading' && <StateBox state="loading" loadingText="Đang tải môn học…" />}
      {state === 'error' && (
        <StateBox state="error" errorText="Không tải được danh sách môn." onRetry={load} />
      )}
      {state === 'empty' && <StateBox state="empty" emptyText="Chưa có môn học nào." emptyIcon="📚" />}
      {state === 'data' &&
        (groups.length === 0 ? (
          <StateBox state="empty" emptyText="Không tìm thấy môn phù hợp." emptyIcon="🔍" />
        ) : (
          groups.map((g) => (
            <section key={g.name}>
              <h2 className="mb-2 font-display text-lg font-bold">
                {g.icon} {g.name}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {g.items.map((s) => (
                  <SubjectCard key={s.subject} subject={s} catCls={g.cls} />
                ))}
              </div>
            </section>
          ))
        ))}
    </div>
  );
}
