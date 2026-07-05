import { useCallback, useEffect, useState } from 'react';
import {
  Star,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  RefreshCw,
  Gift,
  Info,
} from 'lucide-react';
import { apiFetch, showToast } from '../services/api.js';
import { useAuth } from '../app/auth.jsx';
import StateBox from '../ui/StateBox.jsx';

// Trang NHIỆM VỤ & SAO (route /nhiem-vu) — mood Phụ huynh, phần sao dùng accent màu star.
// Backend (src/api/routers/control_router.py):
//   GET    /api/tasks                — danh sách {id, name, remind_time, completed_today, stars}
//   POST   /api/tasks                — thêm {name, remind_time?} (mỗi lần hoàn thành cộng cố định 1 sao)
//   GET    /api/tasks/stars          — {total_stars} tích lũy
//   POST   /api/tasks/{id}/complete  — {ok, stars}
//   DELETE /api/tasks/{id}
// KHÔNG có endpoint sửa nhiệm vụ → phần "sửa" là placeholder trung thực.

function taskKey(t) {
  return t.id || t.task_id;
}

function StatCard({ icon: Icon, value, label, tint, starTint = false }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-c-sm">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon size={22} aria-hidden="true" fill={starTint ? 'currentColor' : 'none'} />
      </div>
      <div className="min-w-0">
        <div className="tabular font-display text-2xl font-bold leading-tight">{value}</div>
        <div className="truncate text-xs text-muted">{label}</div>
      </div>
    </div>
  );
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
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2"
          >
            <RefreshCw size={16} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function TaskRow({ task, busy, canManage, onComplete, onDelete }) {
  const done = !!task.completed_today;
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-3 last:border-0">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          done ? 'bg-ok-soft text-ok' : 'bg-surface-2 text-muted'
        }`}
        aria-hidden="true"
      >
        {done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
      </span>

      <div className="min-w-0 flex-1 basis-40">
        <div className={`truncate font-semibold ${done ? 'text-muted line-through' : ''}`}>
          {task.name}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock size={12} aria-hidden="true" />
            {task.remind_time ? (
              <span className="tabular">Nhắc lúc {task.remind_time}</span>
            ) : (
              'Không đặt giờ nhắc'
            )}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star size={12} className="text-star" fill="currentColor" aria-hidden="true" />
            <span className="tabular">{task.stars ?? 0} sao đã tích</span>
          </span>
        </div>
      </div>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
          done ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'
        }`}
      >
        {done ? 'Đã xong hôm nay' : 'Chưa xong'}
      </span>

      {!done && (
        <button
          type="button"
          onClick={() => onComplete(task)}
          disabled={busy}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3 text-sm font-semibold text-on-brand disabled:opacity-60"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          {busy ? 'Đang lưu…' : 'Đánh dấu xong'}
        </button>
      )}

      {canManage && (
        <button
          type="button"
          onClick={() => onDelete(task)}
          disabled={busy}
          aria-label={`Xóa nhiệm vụ ${task.name}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err disabled:opacity-60"
        >
          <Trash2 size={16} />
        </button>
      )}
    </li>
  );
}

function AddTaskForm({ onAdded }) {
  const [name, setName] = useState('');
  const [remindTime, setRemindTime] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const created = await apiFetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), remind_time: remindTime || null }),
    });
    setBusy(false);
    if (created) {
      setName('');
      setRemindTime('');
      showToast('Đã thêm nhiệm vụ mới.');
      onAdded(created);
    } else {
      setErr('Không thêm được nhiệm vụ. Kiểm tra kết nối rồi thử lại nhé.');
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">Tên nhiệm vụ</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ví dụ: Đánh răng buổi tối"
          required
          maxLength={200}
          className="min-h-12 rounded-xl border border-line bg-surface px-4 text-base outline-none focus:border-brand"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">Giờ nhắc (tùy chọn)</span>
        <input
          type="time"
          value={remindTime}
          onChange={(e) => setRemindTime(e.target.value)}
          className="min-h-12 rounded-xl border border-line bg-surface px-4 text-base outline-none focus:border-brand"
        />
      </label>
      <p className="flex items-start gap-1.5 text-xs text-muted">
        <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        Mỗi lần bé hoàn thành, nhiệm vụ được cộng cố định 1 sao. Tùy chỉnh số sao mỗi nhiệm vụ và
        sửa nhiệm vụ đã tạo: chưa hỗ trợ — sẽ có trong bản sau.
      </p>
      {err && (
        <div role="alert" className="rounded-xl bg-err-soft px-4 py-3 text-sm font-medium text-err">
          {err}
        </div>
      )}
      <button
        type="submit"
        disabled={busy || !name.trim()}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand font-semibold text-on-brand disabled:opacity-60"
      >
        <Plus size={18} aria-hidden="true" />
        {busy ? 'Đang thêm…' : 'Thêm nhiệm vụ'}
      </button>
    </form>
  );
}

export default function NhiemVuPage() {
  const { user } = useAuth();
  const canManage = !!user && user.role !== 'child';

  const [tasks, setTasks] = useState([]);
  const [listState, setListState] = useState('loading'); // loading | error | empty | data
  const [totalStars, setTotalStars] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setListState('loading');
    const [list, starsRes] = await Promise.all([
      apiFetch('/api/tasks'),
      apiFetch('/api/tasks/stars'),
    ]);
    if (Array.isArray(list)) {
      setTasks(list);
      setListState(list.length ? 'data' : 'empty');
    } else {
      setListState('error');
    }
    if (starsRes) setTotalStars(starsRes.total_stars ?? 0);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Cập nhật lạc quan + rollback nếu lỗi
  const completeTask = useCallback(async (task) => {
    const id = taskKey(task);
    setBusyId(id);
    setTasks((prev) =>
      prev.map((t) =>
        taskKey(t) === id ? { ...t, completed_today: true, stars: (t.stars ?? 0) + 1 } : t,
      ),
    );
    const res = await apiFetch(`/api/tasks/${id}/complete`, { method: 'POST' });
    if (res?.ok) {
      if (typeof res.stars === 'number') setTotalStars(res.stars);
      showToast(`⭐ Tuyệt! "${task.name}" đã xong, bé được thêm 1 sao.`);
    } else {
      setTasks((prev) =>
        prev.map((t) =>
          taskKey(t) === id
            ? { ...t, completed_today: task.completed_today, stars: task.stars }
            : t,
        ),
      );
      showToast('Không đánh dấu được nhiệm vụ. Thử lại nhé.');
    }
    setBusyId(null);
  }, []);

  const deleteTask = useCallback(
    async (task) => {
      const id = taskKey(task);
      if (!window.confirm(`Xóa nhiệm vụ "${task.name}"? Sao đã tích của bé không bị trừ.`)) return;
      setBusyId(id);
      const prevTasks = tasks;
      const next = tasks.filter((t) => taskKey(t) !== id);
      setTasks(next);
      if (!next.length) setListState('empty');
      const res = await apiFetch(`/api/tasks/${id}`, { method: 'DELETE' });
      if (res?.ok) {
        showToast('Đã xóa nhiệm vụ.');
      } else {
        setTasks(prevTasks);
        setListState('data');
        showToast('Không xóa được nhiệm vụ. Thử lại nhé.');
      }
      setBusyId(null);
    },
    [tasks],
  );

  const handleAdded = useCallback((created) => {
    setTasks((prev) => [...prev, created]);
    setListState('data');
  }, []);

  const doneCount = tasks.filter((t) => t.completed_today).length;
  // Backend cộng cố định 1 sao mỗi nhiệm vụ hoàn thành → sao hôm nay = số nhiệm vụ xong hôm nay
  const starsToday = doneCount;

  // Chưa xong lên trước, cùng nhóm thì xếp theo giờ nhắc
  const sorted = [...tasks].sort((a, b) => {
    if (!!a.completed_today !== !!b.completed_today) return a.completed_today ? 1 : -1;
    return (a.remind_time || '99:99').localeCompare(b.remind_time || '99:99');
  });

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="font-display text-3xl font-bold">Nhiệm vụ &amp; sao</h1>
        <p className="mt-1 text-sm text-muted">
          Giao việc nhỏ mỗi ngày — bé hoàn thành là có sao thưởng từ Bi.
        </p>
      </header>

      {/* Header tổng */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          icon={Star}
          starTint
          value={listState === 'loading' ? '—' : starsToday}
          label="Sao kiếm được hôm nay"
          tint="bg-warn-soft text-star"
        />
        <StatCard
          icon={CheckCircle2}
          value={listState === 'loading' ? '—' : `${doneCount}/${tasks.length}`}
          label="Nhiệm vụ xong hôm nay"
          tint="bg-ok-soft text-ok"
        />
        <StatCard
          icon={Gift}
          value={totalStars ?? '—'}
          label="Tổng sao tích lũy"
          tint="bg-info-soft text-info"
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        {/* Danh sách nhiệm vụ */}
        <div className="lg:col-span-2">
          <Card title="📋 Nhiệm vụ hôm nay" onRefresh={load}>
            {listState === 'loading' && <StateBox state="loading" />}
            {listState === 'error' && (
              <StateBox
                state="error"
                errorText="Không tải được danh sách nhiệm vụ."
                onRetry={load}
              />
            )}
            {listState === 'empty' && (
              <StateBox
                state="empty"
                emptyIcon="⭐"
                emptyText={
                  canManage
                    ? 'Chưa có nhiệm vụ nào. Thêm nhiệm vụ đầu tiên cho bé nhé!'
                    : 'Chưa có nhiệm vụ nào. Nhờ bố mẹ thêm giúp bé nhé!'
                }
              />
            )}
            {listState === 'data' && (
              <ul className="flex flex-col">
                {sorted.map((t) => (
                  <TaskRow
                    key={taskKey(t)}
                    task={t}
                    busy={busyId === taskKey(t)}
                    canManage={canManage}
                    onComplete={completeTask}
                    onDelete={deleteTask}
                  />
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          {/* Form thêm nhiệm vụ — chỉ owner/parent */}
          {canManage && (
            <Card title="➕ Thêm nhiệm vụ">
              <AddTaskForm onAdded={handleAdded} />
            </Card>
          )}

          {/* Cơ chế đổi sao lấy thưởng — text tĩnh */}
          <Card title="🎁 Đổi sao lấy thưởng">
            <div className="flex flex-col gap-3 text-sm text-ink-2">
              <p>
                Mỗi nhiệm vụ hoàn thành trong ngày, bé được{' '}
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Star size={14} className="text-star" fill="currentColor" aria-hidden="true" />1
                  sao
                </span>
                . Sao tích lũy dần và không bị trừ.
              </p>
              <p>
                Bố mẹ tự quy ước phần thưởng với bé, ví dụ:{' '}
                <span className="font-semibold">10 sao</span> — một buổi đi công viên,{' '}
                <span className="font-semibold">20 sao</span> — một cuốn truyện mới,{' '}
                <span className="font-semibold">50 sao</span> — một chuyến dã ngoại cả nhà.
              </p>
              <p className="rounded-xl bg-surface-2 px-4 py-3 text-xs text-muted">
                Tính năng đổi sao tự động trong ứng dụng (trừ sao khi nhận thưởng): chưa hỗ trợ —
                sẽ có trong bản sau. Hiện tại sao chỉ được đếm tăng để bố mẹ theo dõi.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
