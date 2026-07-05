import { useCallback, useEffect, useRef, useState } from 'react';
import {
  UserPlus,
  Send,
  FileText,
  Check,
  X,
  Ban,
  Trash2,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import {
  getFriends,
  sendFriendRequest,
  respondFriend,
  unfriend,
  getFriendMessages,
  sendFriendMessage,
  shareExamWithFriend,
  getExams,
  showToast,
} from '../services/api.js';
import { useRobot } from '../app/robot.jsx';
import StateBox from '../ui/StateBox.jsx';

// Trang BẠN BÈ & TIN NHẮN (/ban-be) — Phase 3 cụm C. CHỈ người lớn (con không có
// social — nav không hiện với con, server chặn 403 mọi API).
// Realtime: WS notifier đẩy tín hiệu friend_message/friend_update → refetch;
// đang mở chat vẫn poll 10s làm lưới an toàn khi WS rớt.

const inputCls =
  'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand';

function fmtTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

// ── Modal chọn đề của gia đình để gửi ───────────────────────────────────────────

function SharePicker({ friend, onClose, onShared }) {
  const [exams, setExams] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    getExams({}).then((data) => {
      const own = (data?.exams || []).filter((e) => e.source === 'custom' && e.family_id);
      setExams(data ? own : false);
    });
  }, []);

  async function share(ex) {
    setBusyId(ex.paper_id);
    const res = await shareExamWithFriend(friend.friendship_id, ex.paper_id);
    setBusyId(null);
    if (res?.ok) {
      showToast(`Đã gửi đề "${ex.title}" cho ${friend.username} (bản copy).`);
      onShared();
    } else {
      showToast('Gửi đề thất bại');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chọn đề để gửi"
        className="flex max-h-[80dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-3xl bg-overlay p-5 shadow-c-lg"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">📤 Gửi đề cho {friend.username}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface-2"
          >
            <X size={18} />
          </button>
        </div>
        <p className="text-xs text-muted">
          Bạn ấy nhận một BẢN COPY vào kho nhà mình — sửa/xóa thoải mái, không ảnh hưởng đề của bạn.
        </p>
        {exams === null && <StateBox state="loading" loadingText="Đang tải đề của gia đình…" />}
        {exams === false && <StateBox state="error" errorText="Không tải được danh sách đề." />}
        {Array.isArray(exams) &&
          (exams.length === 0 ? (
            <StateBox state="empty" emptyText="Gia đình chưa có đề tự tạo nào để gửi." emptyIcon="📄" />
          ) : (
            <ul className="flex flex-col">
              {exams.map((ex) => (
                <li key={ex.paper_id} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{ex.title}</span>
                    <span className="tabular block text-xs text-muted">
                      {ex.subject} · {ex.total_questions} câu
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={busyId === ex.paper_id}
                    onClick={() => share(ex)}
                    className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60"
                  >
                    <Send size={14} aria-hidden="true" />
                    {busyId === ex.paper_id ? 'Đang gửi…' : 'Gửi'}
                  </button>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </div>
  );
}

// ── Khung chat 1-1 ──────────────────────────────────────────────────────────────

function ChatPanel({ friend, onBack }) {
  const [messages, setMessages] = useState(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const lastIdRef = useRef(0);
  const listRef = useRef(null);
  const { lastEvent } = useRobot();

  const fetchNew = useCallback(async () => {
    const data = await getFriendMessages(friend.friendship_id, lastIdRef.current);
    if (!data) {
      if (lastIdRef.current === 0) setMessages((prev) => prev ?? false);
      return;
    }
    const fresh = data.messages || [];
    setMessages((prev) => {
      const base = Array.isArray(prev) ? prev : [];
      return fresh.length ? [...base, ...fresh] : base;
    });
    if (fresh.length) {
      lastIdRef.current = fresh[fresh.length - 1].id;
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
      });
    }
  }, [friend.friendship_id]);

  // Nạp lần đầu + poll 10s (lưới an toàn khi WS rớt)
  useEffect(() => {
    lastIdRef.current = 0;
    setMessages(null);
    fetchNew();
    const t = setInterval(fetchNew, 10000);
    return () => clearInterval(t);
  }, [fetchNew]);

  // Tín hiệu WS: có tin đúng cuộc chat này → fetch ngay (không chờ poll)
  useEffect(() => {
    if (lastEvent?.type === 'friend_message' && lastEvent.friendship_id === friend.friendship_id) {
      fetchNew();
    }
  }, [lastEvent, friend.friendship_id, fetchNew]);

  async function onSend(e) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setBusy(true);
    const res = await sendFriendMessage(friend.friendship_id, body);
    setBusy(false);
    if (res?.ok) {
      setDraft('');
      fetchNew();
    } else {
      showToast('Gửi tin thất bại');
    }
  }

  return (
    <section className="flex min-h-[60dvh] flex-col rounded-2xl bg-surface shadow-c-sm">
      {/* Đầu khung chat */}
      <div className="flex items-center gap-2 border-b border-line p-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Quay lại danh sách bạn"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2 lg:hidden"
        >
          <ArrowLeft size={18} />
        </button>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-base font-bold">{friend.username}</span>
          <span className="block truncate text-xs text-muted">{friend.family_display}</span>
        </span>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand/10 px-3 text-sm font-semibold text-brand hover:bg-brand hover:text-on-brand"
        >
          <FileText size={16} aria-hidden="true" /> Gửi đề
        </button>
      </div>

      {/* Tin nhắn */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-3">
        {messages === null && <StateBox state="loading" loadingText="Đang tải tin nhắn…" />}
        {messages === false && (
          <StateBox state="error" errorText="Không tải được tin nhắn." onRetry={fetchNew} />
        )}
        {Array.isArray(messages) &&
          (messages.length === 0 ? (
            <StateBox
              state="empty"
              emptyText={`Chưa có tin nhắn nào — chào ${friend.username} một câu nhé!`}
              emptyIcon="💬"
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {messages.map((m) => (
                <li key={m.id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                      m.kind === 'exam_share'
                        ? 'bg-info-soft text-info'
                        : m.mine
                          ? 'bg-brand text-on-brand'
                          : 'bg-surface-2 text-ink'
                    }`}
                  >
                    {m.kind === 'exam_share' && <span aria-hidden="true">📄 </span>}
                    <span className="whitespace-pre-wrap break-words">{m.body}</span>
                    {m.kind === 'exam_share' && !m.mine && (
                      <span className="mt-1 block text-xs">
                        Đề đã nằm trong kho nhà bạn — vào Học tập → môn tương ứng để làm.
                      </span>
                    )}
                    <span
                      className={`tabular mt-0.5 block text-right text-[10px] ${
                        m.mine && m.kind !== 'exam_share' ? 'text-on-brand/70' : 'text-faint'
                      }`}
                    >
                      {fmtTime(m.created_at)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ))}
      </div>

      {/* Soạn tin */}
      <form onSubmit={onSend} className="flex gap-2 border-t border-line p-3">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={2000}
          placeholder={`Nhắn cho ${friend.username}…`}
          aria-label="Nội dung tin nhắn"
          className={inputCls}
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          aria-label="Gửi tin"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-on-brand hover:bg-brand-strong disabled:opacity-60"
        >
          <Send size={18} />
        </button>
      </form>

      {shareOpen && (
        <SharePicker
          friend={friend}
          onClose={() => setShareOpen(false)}
          onShared={() => {
            setShareOpen(false);
            fetchNew();
          }}
        />
      )}
    </section>
  );
}

// ── Trang chính ─────────────────────────────────────────────────────────────────

export default function BanBePage() {
  const [data, setData] = useState(null); // {friends, incoming, outgoing} | false
  const [selected, setSelected] = useState(null);
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const { lastEvent } = useRobot();

  const load = useCallback(async () => {
    const res = await getFriends();
    setData(res || false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // WS: lời mời mới / bạn chấp nhận / tin nhắn (badge chưa đọc) → refetch danh sách
  useEffect(() => {
    if (lastEvent?.type === 'friend_update' || lastEvent?.type === 'friend_message') {
      load();
    }
  }, [lastEvent, load]);

  async function onInvite(e) {
    e.preventDefault();
    const name = username.trim();
    if (!name) return;
    setBusy(true);
    const res = await sendFriendRequest(name);
    setBusy(false);
    if (res?.ok) {
      showToast(res.status === 'accepted' ? 'Hai bạn đã là bạn bè! 🎉' : 'Đã gửi lời mời kết bạn.');
      setUsername('');
      load();
    } else {
      showToast('Không gửi được — kiểm tra đúng username tài khoản phụ huynh (khác gia đình).');
    }
  }

  async function respond(item, action) {
    const res = await respondFriend(item.friendship_id, action);
    if (res?.ok) {
      load();
      if (action === 'accept') showToast(`Đã kết bạn với ${item.username}!`);
    } else {
      showToast('Thao tác thất bại');
    }
  }

  async function removeFriend(item) {
    if (!window.confirm(`Hủy kết bạn với "${item.username}"? Tin nhắn giữa hai bên sẽ bị xóa.`)) return;
    const res = await unfriend(item.friendship_id);
    if (res?.ok) {
      if (selected?.friendship_id === item.friendship_id) setSelected(null);
      load();
    } else {
      showToast('Không hủy được');
    }
  }

  const friends = data ? data.friends || [] : [];
  const incoming = data ? data.incoming || [] : [];
  const outgoing = data ? data.outgoing || [] : [];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Kết bạn với phụ huynh khác để trò chuyện và chia sẻ đề hay cho nhau — các bé không tham gia
        mục này.
      </p>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        {/* Cột trái: kết bạn + danh sách */}
        <div className={`flex flex-col gap-5 ${selected ? 'hidden lg:flex' : ''}`}>
          <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
              <UserPlus size={18} aria-hidden="true" className="text-brand" /> Kết bạn
            </h2>
            <form onSubmit={onInvite} className="flex gap-2">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username phụ huynh"
                aria-label="Username phụ huynh muốn kết bạn"
                className={inputCls}
              />
              <button
                type="submit"
                disabled={busy || !username.trim()}
                className="flex min-h-11 shrink-0 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60"
              >
                Mời
              </button>
            </form>
          </section>

          <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Bạn bè</h2>
              <button
                type="button"
                onClick={load}
                aria-label="Tải lại"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-surface-2"
              >
                <RefreshCw size={16} />
              </button>
            </div>

            {data === null && <StateBox state="loading" loadingText="Đang tải bạn bè…" />}
            {data === false && (
              <StateBox state="error" errorText="Không tải được danh sách." onRetry={load} />
            )}

            {data && incoming.length > 0 && (
              <>
                <h3 className="mb-1 mt-2 text-xs font-bold uppercase text-muted">Lời mời đến</h3>
                <ul className="mb-2 flex flex-col">
                  {incoming.map((it) => (
                    <li key={it.friendship_id} className="flex items-center gap-2 border-b border-line py-2 last:border-0">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{it.username}</span>
                        <span className="block truncate text-xs text-muted">{it.family_display}</span>
                      </span>
                      <button type="button" onClick={() => respond(it, 'accept')} aria-label={`Đồng ý kết bạn ${it.username}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-ok-soft text-ok hover:bg-ok hover:text-on-brand">
                        <Check size={16} />
                      </button>
                      <button type="button" onClick={() => respond(it, 'decline')} aria-label={`Từ chối ${it.username}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-surface-2">
                        <X size={16} />
                      </button>
                      <button type="button" onClick={() => respond(it, 'block')} aria-label={`Chặn ${it.username}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err">
                        <Ban size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {data && friends.length === 0 && incoming.length === 0 && (
              <StateBox
                state="empty"
                emptyText="Chưa có bạn nào — mời một phụ huynh bằng username ở trên nhé."
                emptyIcon="🤝"
              />
            )}

            {friends.length > 0 && (
              <ul className="flex flex-col">
                {friends.map((it) => (
                  <li key={it.friendship_id} className="flex items-center gap-2 border-b border-line last:border-0">
                    <button
                      type="button"
                      onClick={() => setSelected(it)}
                      className={`flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-xl px-2 py-2 text-left hover:bg-surface-2 ${
                        selected?.friendship_id === it.friendship_id ? 'bg-brand/10' : ''
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{it.username}</span>
                        <span className="block truncate text-xs text-muted">{it.family_display}</span>
                      </span>
                      {it.unread > 0 && (
                        <span className="tabular shrink-0 rounded-full bg-err px-2 py-0.5 text-xs font-bold text-on-brand">
                          {it.unread}
                        </span>
                      )}
                    </button>
                    <button type="button" onClick={() => removeFriend(it)} aria-label={`Hủy kết bạn ${it.username}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err">
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {data && outgoing.length > 0 && (
              <>
                <h3 className="mb-1 mt-3 text-xs font-bold uppercase text-muted">Đã mời — đang chờ</h3>
                <ul className="flex flex-col">
                  {outgoing.map((it) => (
                    <li key={it.friendship_id} className="flex items-center gap-2 py-1.5 text-sm text-muted">
                      <span className="min-w-0 flex-1 truncate">{it.username}</span>
                      <span className="text-xs">⏳</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        {/* Cột phải: chat */}
        <div className="lg:col-span-2">
          {selected ? (
            <ChatPanel friend={selected} onBack={() => setSelected(null)} />
          ) : (
            <div className="hidden min-h-[60dvh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-center lg:flex">
              <span className="text-4xl" aria-hidden="true">💬</span>
              <p className="text-sm text-muted">Chọn một người bạn để bắt đầu trò chuyện.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
