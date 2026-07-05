import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageCircle,
  BookOpen,
  SmilePlus,
  Sparkles,
  Search,
  RefreshCw,
  ArrowLeft,
  ChevronRight,
  Volume2,
  Square,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  getConversations,
  getConversation,
  getMonthlyEmotions,
  getSpecialMemories,
  addSpecialMemory,
  deleteSpecialMemory,
  remindDueSpecialMemories,
  showToast,
} from '../services/api.js';
import StateBox from '../ui/StateBox.jsx';

// ————— Tiện ích chung —————

function fmtTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function Card({ title, onRefresh, children }) {
  return (
    <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{title}</h2>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Tải lại"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-surface-2"
          >
            <RefreshCw size={16} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

// ————— Tab 1: Trò chuyện —————

function speechAvailable() {
  return (
    typeof window !== 'undefined' &&
    window.speechSynthesis &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

const TYPE_FILTERS = [
  ['all', 'Tất cả'],
  ['chat', 'Trò chuyện'],
  ['homework', 'Bài tập'],
];

function TroChuyenTab() {
  const [listState, setListState] = useState('loading');
  const [threads, setThreads] = useState([]);
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailState, setDetailState] = useState('idle'); // idle | loading | error | data

  // Phát lại giọng đọc từng tin nhắn (speechSynthesis vi-VN)
  const speakRunRef = useRef(0);
  const [speakingIdx, setSpeakingIdx] = useState(-1);

  const stopSpeak = useCallback(() => {
    speakRunRef.current += 1;
    if (speechAvailable()) window.speechSynthesis.cancel();
    setSpeakingIdx(-1);
  }, []);

  useEffect(() => () => stopSpeak(), [stopSpeak]);

  function speakTurn(index, turn) {
    if (!speechAvailable()) {
      showToast('Trình duyệt chưa hỗ trợ đọc tin nhắn');
      return;
    }
    const text = String(turn.content || '').trim();
    if (!text) return;
    const run = speakRunRef.current + 1;
    speakRunRef.current = run;
    window.speechSynthesis.cancel();
    const u = new window.SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN';
    u.rate = 0.95;
    u.onend = () => {
      if (speakRunRef.current === run) setSpeakingIdx(-1);
    };
    u.onerror = () => {
      if (speakRunRef.current === run) {
        setSpeakingIdx(-1);
        showToast('Không phát được giọng đọc trong trình duyệt này');
      }
    };
    setSpeakingIdx(index);
    window.speechSynthesis.speak(u);
  }

  const loadThreads = useCallback(async () => {
    setListState('loading');
    const data = await getConversations(50);
    const list = data?.conversations || [];
    if (list.length > 0) {
      setThreads(list);
      setListState('data');
    } else if (data) {
      setThreads([]);
      setListState('empty');
    } else {
      setListState('error');
    }
  }, []);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  const openThread = useCallback(
    async (id) => {
      stopSpeak();
      setSelectedId(id);
      setDetailState('loading');
      const data = await getConversation(id);
      if (data) {
        setDetail(data);
        setDetailState('data');
      } else {
        setDetail(null);
        setDetailState('error');
      }
    },
    [stopSpeak],
  );

  function closeThread() {
    stopSpeak();
    setSelectedId(null);
    setDetail(null);
    setDetailState('idle');
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter((c) => {
      if (filterType === 'homework' && !c.is_homework) return false;
      if (filterType === 'chat' && c.is_homework) return false;
      if (q) {
        const hay = [c.title || '', c.session_id || '', c.started_at || '']
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [threads, query, filterType]);

  // ——— Chi tiết hội thoại (panel inline) ———
  if (selectedId) {
    return (
      <Card title="💬 Chi tiết hội thoại">
        <button
          type="button"
          onClick={closeThread}
          className="mb-3 flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-ink-2 hover:bg-surface-2"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Quay lại danh sách
        </button>

        {detailState === 'loading' && <StateBox state="loading" loadingText="Đang tải hội thoại…" />}
        {detailState === 'error' && (
          <StateBox
            state="error"
            errorText="Không tải được hội thoại."
            onRetry={() => openThread(selectedId)}
          />
        )}
        {detailState === 'data' && detail && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="min-w-0 flex-1 truncate font-display text-lg font-bold">
                {detail.session?.title || 'Hội thoại không tiêu đề'}
              </h3>
              <span className="tabular shrink-0 text-xs text-muted">
                {(detail.turns || []).length} lượt
              </span>
            </div>

            {speakingIdx >= 0 && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-info-soft px-4 py-2">
                <span className="tabular text-sm font-medium text-info">
                  Đang đọc tin nhắn {speakingIdx + 1}/{(detail.turns || []).length}
                </span>
                <button
                  type="button"
                  onClick={stopSpeak}
                  className="flex min-h-11 items-center gap-1.5 rounded-lg bg-surface px-3 text-sm font-semibold text-ink-2 hover:bg-surface-2"
                >
                  <Square size={14} aria-hidden="true" /> Dừng đọc
                </button>
              </div>
            )}

            {(detail.turns || []).length === 0 ? (
              <StateBox state="empty" emptyText="Hội thoại này chưa có nội dung." emptyIcon="💬" />
            ) : (
              <ul className="flex max-h-[60dvh] flex-col gap-3 overflow-y-auto pr-1">
                {(detail.turns || []).map((turn, i) => {
                  const isChild = turn.role === 'user';
                  const isSpeaking = speakingIdx === i;
                  return (
                    <li key={turn.turn_id || i} className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-faint">
                        {isChild ? '👦 Bé' : '🤖 Bi'}
                        {turn.timestamp ? ` · ${fmtTime(turn.timestamp)}` : ''}
                      </span>
                      <div className="flex items-end gap-2">
                        <div
                          className={`min-w-0 max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            isChild ? 'bg-info-soft text-ink' : 'bg-surface-2 text-ink'
                          } ${isSpeaking ? 'ring-2 ring-brand' : ''}`}
                        >
                          {turn.content}
                        </div>
                        {isSpeaking ? (
                          <button
                            type="button"
                            onClick={stopSpeak}
                            aria-label="Dừng đọc tin nhắn"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-on-brand"
                          >
                            <Square size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => speakTurn(i, turn)}
                            aria-label={`Đọc tin nhắn ${i + 1}`}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface-2 hover:text-brand"
                          >
                            <Volume2 size={16} />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </Card>
    );
  }

  // ——— Danh sách hội thoại ———
  return (
    <Card title="💬 Hội thoại gần đây" onRefresh={loadThreads}>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tiêu đề, mã phiên…"
            aria-label="Tìm hội thoại"
            className="min-h-11 w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-brand"
          />
        </label>
        <div className="flex gap-1 rounded-xl bg-surface-2 p-1" role="group" aria-label="Lọc loại hội thoại">
          {TYPE_FILTERS.map(([val, label]) => (
            <button
              key={val}
              type="button"
              aria-pressed={filterType === val}
              onClick={() => setFilterType(val)}
              className={`min-h-11 flex-1 rounded-lg px-3 text-sm font-semibold transition-colors sm:flex-none ${
                filterType === val ? 'bg-surface text-brand shadow-c-sm' : 'text-muted'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {listState === 'loading' && <StateBox state="loading" loadingText="Đang tải hội thoại…" />}
      {listState === 'error' && (
        <StateBox state="error" errorText="Không tải được hội thoại." onRetry={loadThreads} />
      )}
      {listState === 'empty' && (
        <StateBox state="empty" emptyText="Chưa có hội thoại nào." emptyIcon="💬" />
      )}
      {listState === 'data' &&
        (filtered.length === 0 ? (
          <StateBox state="empty" emptyText="Không có kết quả phù hợp với bộ lọc." emptyIcon="🔍" />
        ) : (
          <ul className="flex max-h-[34rem] flex-col overflow-y-auto pr-1">
            {filtered.map((c) => (
              <li key={c.session_id} className="border-b border-line last:border-0">
                <button
                  type="button"
                  onClick={() => openThread(c.session_id)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-surface-2"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      c.is_homework ? 'bg-warn-soft text-warn' : 'bg-info-soft text-info'
                    }`}
                  >
                    {c.is_homework ? (
                      <BookOpen size={18} aria-hidden="true" />
                    ) : (
                      <MessageCircle size={18} aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {c.title || 'Hội thoại không tiêu đề'}
                    </span>
                    <span className="tabular block text-xs text-muted">
                      {fmtTime(c.started_at)} · {c.turn_count || 0} lượt
                      {c.is_homework ? ' · Bài tập' : ''}
                    </span>
                  </span>
                  <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-faint" />
                </button>
              </li>
            ))}
          </ul>
        ))}
    </Card>
  );
}

// ————— Tab 2: Cảm xúc —————

const EMOTION_SEGMENTS = [
  ['happy', 'Vui vẻ', 'bg-ok'],
  ['neutral', 'Bình thường', 'bg-info'],
  ['sad', 'Buồn', 'bg-warn'],
  ['stressed', 'Căng thẳng', 'bg-err'],
];

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function CamXucTab() {
  const [month, setMonth] = useState(currentMonthStr());
  const [weeks, setWeeks] = useState([]);
  const [state, setState] = useState('loading');

  const load = useCallback(async () => {
    setState('loading');
    const data = await getMonthlyEmotions(month);
    if (Array.isArray(data) && data.length > 0) {
      setWeeks(data);
      setState('data');
    } else if (Array.isArray(data)) {
      setWeeks([]);
      setState('empty');
    } else {
      setState('error');
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card title="📊 Cảm xúc theo tuần" onRefresh={load}>
      <label className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink-2">Tháng</span>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value || currentMonthStr())}
          className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand"
        />
      </label>

      {state === 'loading' && <StateBox state="loading" loadingText="Đang tải dữ liệu cảm xúc…" />}
      {state === 'error' && (
        <StateBox state="error" errorText="Không tải được dữ liệu cảm xúc." onRetry={load} />
      )}
      {state === 'empty' && (
        <StateBox state="empty" emptyText="Chưa có dữ liệu cảm xúc trong tháng này." emptyIcon="📊" />
      )}
      {state === 'data' && (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-3">
            {weeks.map((w) => (
              <li key={w.week} className="flex items-center gap-3">
                <span className="w-16 shrink-0 text-sm font-semibold text-ink-2">{w.week}</span>
                <div
                  className="flex h-4 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-2"
                  role="img"
                  aria-label={`${w.week}: ${EMOTION_SEGMENTS.map(([key, label]) => `${label} ${w[key] || 0}%`).join(', ')}`}
                >
                  {EMOTION_SEGMENTS.map(([key, label, cls]) =>
                    (w[key] || 0) > 0 ? (
                      <div
                        key={key}
                        className={cls}
                        style={{ width: `${w[key]}%` }}
                        title={`${label}: ${w[key]}%`}
                      />
                    ) : null,
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {EMOTION_SEGMENTS.map(([key, label, cls]) => (
              <span key={key} className="flex items-center gap-1.5 text-xs text-muted">
                <span className={`h-2.5 w-2.5 rounded-full ${cls}`} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>
          <p className="text-xs text-faint">
            Tỷ lệ cảm xúc của bé trong các cuộc trò chuyện với Bi, gộp theo tuần.
          </p>
        </div>
      )}
    </Card>
  );
}

// ————— Tab 3: Ký ức đặc biệt —————

const MEMORY_KINDS = [
  ['birthday', '🎂 Sinh nhật'],
  ['milestone', '🏅 Cột mốc'],
  ['favorite', '💖 Sở thích'],
  ['other', '🌟 Kỷ niệm khác'],
];
const KIND_ICON = { birthday: '🎂', milestone: '🏅', favorite: '💖', other: '🌟' };
const EMPTY_FORM = { title: '', kind: 'other', memory_date: '', note: '' };

function KyUcTab() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    const list = await getSpecialMemories();
    if (Array.isArray(list) && list.length > 0) {
      setItems(list);
      setState('data');
    } else if (Array.isArray(list)) {
      setItems([]);
      setState('empty');
    } else {
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onAdd(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Hãy nhập tên ký ức.');
      return;
    }
    setBusy(true);
    const res = await addSpecialMemory({ ...form, title: form.title.trim() });
    setBusy(false);
    if (res?.ok) {
      showToast('Đã lưu ký ức — Bi sẽ ghi nhớ');
      setForm(EMPTY_FORM);
      setFormOpen(false);
      load();
    } else {
      showToast('Lưu ký ức thất bại');
    }
  }

  async function onDelete(m) {
    if (!window.confirm(`Xóa ký ức "${m.title}"?`)) return;
    setBusy(true);
    const res = await deleteSpecialMemory(m.memory_id);
    setBusy(false);
    if (res?.ok) {
      showToast('Đã xóa ký ức');
      load();
    } else {
      showToast('Xóa ký ức thất bại');
    }
  }

  // Ghi ký ức ĐẾN HẠN hôm nay vào Nhật ký sự kiện (idempotent phía server).
  async function onRemindDue() {
    setBusy(true);
    const res = await remindDueSpecialMemories();
    setBusy(false);
    if (res) {
      showToast(
        res.created > 0
          ? `Đã ghi ${res.created} nhắc nhở vào Nhật ký sự kiện`
          : 'Hôm nay đã ghi nhắc rồi — không có gì mới.',
      );
    } else {
      showToast('Không ghi được nhắc nhở');
    }
  }

  const dueCount = items.filter((m) => m.due_today).length;

  const inputCls =
    'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand';

  return (
    <Card title="🌟 Ký ức đặc biệt" onRefresh={load}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 flex-1 text-sm text-muted">
          Ghi lại sinh nhật, cột mốc, sở thích của bé — Bi sẽ nhớ và nhắc lại khi trò chuyện.
        </p>
        <button
          type="button"
          onClick={() => setFormOpen((v) => !v)}
          className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-colors ${
            formOpen ? 'bg-surface-2 text-ink-2' : 'bg-brand text-on-brand hover:bg-brand-strong'
          }`}
        >
          {formOpen ? (
            <>
              <X size={16} aria-hidden="true" /> Đóng
            </>
          ) : (
            <>
              <Plus size={16} aria-hidden="true" /> Thêm ký ức
            </>
          )}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={onAdd} className="mb-4 grid gap-3 rounded-2xl bg-surface-2 p-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Tiêu đề *</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              required
              placeholder="VD: Sinh nhật của Na"
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Loại</span>
            <select
              value={form.kind}
              onChange={(e) => setField('kind', e.target.value)}
              className={inputCls}
            >
              {MEMORY_KINDS.map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Ngày (tùy chọn)</span>
            <input
              type="text"
              value={form.memory_date}
              onChange={(e) => setField('memory_date', e.target.value)}
              placeholder="VD: 12/03 hoặc 2020"
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Ghi chú (tùy chọn)</span>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setField('note', e.target.value)}
              placeholder="VD: Bé thích bánh kem dâu"
              className={inputCls}
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-strong disabled:opacity-60"
            >
              {busy ? 'Đang lưu…' : 'Lưu ký ức'}
            </button>
          </div>
        </form>
      )}

      {state === 'loading' && <StateBox state="loading" loadingText="Đang tải ký ức…" />}
      {state === 'error' && (
        <StateBox state="error" errorText="Không tải được danh sách ký ức." onRetry={load} />
      )}
      {state === 'empty' && (
        <StateBox state="empty" emptyText="Chưa có ký ức nào. Hãy thêm ký ức đầu tiên nhé!" emptyIcon="🌟" />
      )}
      {state === 'data' && dueCount > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-warn-soft px-4 py-3">
          <span className="text-sm font-medium text-warn">
            🔔 Hôm nay có {dueCount} ký ức đến hạn — Bi có thể nhắc trong Nhật ký sự kiện.
          </span>
          <button
            type="button"
            onClick={onRemindDue}
            disabled={busy}
            className="flex min-h-11 items-center rounded-xl bg-surface px-3 text-sm font-semibold text-ink-2 hover:bg-surface-2 disabled:opacity-60"
          >
            Ghi vào Nhật ký
          </button>
        </div>
      )}
      {state === 'data' && (
        <ul className="grid gap-2 lg:grid-cols-2">
          {items.map((m) => (
            <li
              key={m.memory_id}
              className={`flex items-center gap-3 rounded-xl border border-line p-3 ${
                m.due_today ? 'bg-warn-soft' : 'bg-surface'
              }`}
            >
              <span className="text-2xl" aria-hidden="true">
                {m.due_today ? '🔔' : KIND_ICON[m.kind] || '🌟'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {m.title}
                  {m.due_today && <span className="ml-1.5 font-normal text-warn">· hôm nay</span>}
                </span>
                <span className="block truncate text-xs text-muted">
                  {[m.memory_date, m.note].filter(Boolean).join(' · ') || 'Không có ghi chú'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onDelete(m)}
                disabled={busy}
                aria-label={`Xóa ký ức ${m.title}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err disabled:opacity-60"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// ————— Trang Nhật ký —————

const TABS = [
  { key: 'chat', label: 'Trò chuyện', icon: MessageCircle },
  { key: 'emotion', label: 'Cảm xúc', icon: SmilePlus },
  { key: 'memories', label: 'Ký ức đặc biệt', icon: Sparkles },
];

export default function NhatKyPage() {
  const [tab, setTab] = useState('chat');

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Lịch sử trò chuyện, cảm xúc và những điều đáng nhớ của bé cùng Bi.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Mục nhật ký">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                active ? 'bg-brand text-on-brand' : 'bg-surface text-ink-2 shadow-c-sm hover:bg-surface-2'
              }`}
            >
              <Icon size={16} aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'chat' && <TroChuyenTab />}
      {tab === 'emotion' && <CamXucTab />}
      {tab === 'memories' && <KyUcTab />}
    </div>
  );
}
