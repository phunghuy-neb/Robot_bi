import { useCallback, useEffect, useState } from 'react';
import { Lightbulb, Settings2, Sparkles } from 'lucide-react';
import {
  getChildProfiles,
  getMethodSettings,
  saveMethodSettings,
  getMethodAdvice,
  requestWeeklyCoach,
  showToast,
} from '../../services/api.js';
import { useAuth } from '../../app/auth.jsx';
import StateBox from '../../ui/StateBox.jsx';
import { METHOD_GROUPS, STUDY_MODE_LABELS } from './methods.js';

// Trang CÁCH HỌC (/cach-hoc) — V1 cách học cá nhân hóa (user duyệt 2026-07-06).
// Thư viện phương pháp kinh điển + setup cách học per-child + gợi ý rule-based từ dữ liệu.
// Chỉ phụ huynh (nav ẩn với con; server chặn PUT với role child).

const inputCls =
  'min-h-11 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand';

function AdviceList({ childId }) {
  const [advice, setAdvice] = useState(null);

  useEffect(() => {
    setAdvice(null);
    getMethodAdvice(childId).then((d) => setAdvice(d?.advice || (d ? [] : false)));
  }, [childId]);

  if (advice === null) return <StateBox state="loading" loadingText="Bi đang xem dữ liệu học…" />;
  if (advice === false) return <StateBox state="error" errorText="Không tải được gợi ý." />;
  return (
    <ul className="flex flex-col gap-2.5">
      {advice.map((a) => (
        <li key={a.rule_key} className="rounded-2xl bg-info-soft p-3.5">
          <p className="text-sm font-bold text-info">💡 {a.title}</p>
          <p className="mt-0.5 text-sm text-ink">{a.detail}</p>
        </li>
      ))}
    </ul>
  );
}

// V2: Bi viết đoạn trao đổi cách học tuần này (LLM diễn đạt số liệu + gợi ý; ghi Nhật ký).
function WeeklyCoachButton({ childId, childName }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function run() {
    setBusy(true);
    const res = await requestWeeklyCoach(childId);
    setBusy(false);
    if (res?.ok) {
      setMessage(res.message);
    } else {
      showToast(res?.detail || 'Tuần này chưa có dữ liệu học để trao đổi.');
    }
  }

  return (
    <div className="mt-3">
      {message && (
        <p className="mb-2 whitespace-pre-wrap rounded-2xl bg-brand/5 p-3.5 text-sm leading-relaxed">
          🤖 {message}
        </p>
      )}
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60"
      >
        🤖 {busy ? 'Bi đang viết…' : `Bi trao đổi cách học tuần này của ${childName}`}
      </button>
      {message && (
        <p className="mt-1 text-xs text-faint">Đã ghi vào Nhật ký sự kiện — mỗi tuần một bản.</p>
      )}
    </div>
  );
}


function SettingsPanel({ childId, childName, settings, onSaved }) {
  const [form, setForm] = useState(settings);
  const [busy, setBusy] = useState(false);

  useEffect(() => setForm(settings), [settings]);

  async function save(patch) {
    setBusy(true);
    const res = await saveMethodSettings({ child_id: childId, ...patch });
    setBusy(false);
    if (res?.ok) {
      onSaved(res.settings);
      showToast(`Đã lưu cách học của ${childName}.`);
    } else {
      showToast('Lưu thất bại — chỉ bố mẹ chỉnh được cách học.');
    }
  }

  if (!form) return null;
  return (
    <div className="flex flex-col gap-4">
      {/* Chế độ học */}
      <div>
        <span className="text-sm font-semibold text-ink-2">Chế độ học</span>
        <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Chọn chế độ học">
          {Object.entries(STUDY_MODE_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={form.study_mode === key}
              disabled={busy}
              onClick={() => save({ study_mode: key })}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold ${
                form.study_mode === key
                  ? 'bg-brand text-on-brand'
                  : 'bg-surface-2 text-ink-2 hover:bg-brand/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-ink-2">Số câu mỗi phiên</span>
          <select
            value={form.session_size}
            onChange={(e) => save({ session_size: Number(e.target.value) })}
            disabled={busy}
            className={inputCls}
          >
            {[3, 5, 10, 15, 20, 30].map((n) => (
              <option key={n} value={n}>{n} câu</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-ink-2">Phút mỗi phiên (Pomodoro)</span>
          <select
            value={form.session_minutes}
            onChange={(e) => save({ session_minutes: Number(e.target.value) })}
            disabled={busy}
            className={inputCls}
          >
            {[5, 10, 15, 20, 25, 30].map((n) => (
              <option key={n} value={n}>{n} phút</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-ink-2">Tỷ lệ câu ôn lại</span>
          <select
            value={form.review_ratio}
            onChange={(e) => save({ review_ratio: Number(e.target.value) })}
            disabled={busy}
            className={inputCls}
          >
            {[0, 20, 30, 50, 70, 100].map((n) => (
              <option key={n} value={n}>{n}%</option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 p-3.5">
        <span className="min-w-0">
          <span className="block text-sm font-semibold">🔒 Khóa lộ trình từng bài (mastery)</span>
          <span className="block text-xs text-muted">
            Chưa hoàn thành bài trước thì chưa mở bài sau — nền chắc, hết lỗ hổng.
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={!!form.mastery_gate}
          disabled={busy}
          onClick={() => save({ mastery_gate: !form.mastery_gate })}
          className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${
            form.mastery_gate ? 'bg-brand text-on-brand' : 'bg-surface text-muted'
          }`}
        >
          {form.mastery_gate ? 'Bật' : 'Tắt'}
        </button>
      </label>

      <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 p-3.5">
        <span className="min-w-0">
          <span className="block text-sm font-semibold">🎓 "Con dạy lại Bi" (Feynman)</span>
          <span className="block text-xs text-muted">
            Thỉnh thoảng sau câu đúng, Bi giả vờ chưa hiểu để bé giảng lại — nhớ sâu hơn hẳn.
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={form.teach_back_enabled !== 0}
          disabled={busy}
          onClick={() => save({ teach_back_enabled: form.teach_back_enabled === 0 })}
          className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${
            form.teach_back_enabled !== 0 ? 'bg-brand text-on-brand' : 'bg-surface text-muted'
          }`}
        >
          {form.teach_back_enabled !== 0 ? 'Bật' : 'Tắt'}
        </button>
      </label>

      {form.applied_methods?.length > 0 && (
        <p className="text-xs text-faint">
          Đã áp dụng: {form.applied_methods.join(' · ')}
        </p>
      )}
    </div>
  );
}

export default function CachHocPage() {
  const { user } = useAuth();
  const [children, setChildren] = useState(null);
  const [selected, setSelected] = useState(null); // {id, name, avatar} | null = cả nhà ('')
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    getChildProfiles().then((list) => {
      const arr = list || [];
      setChildren(arr);
      if (arr.length === 1) setSelected(arr[0]);
    });
  }, []);

  const childId = selected?.id || '';
  const childName = selected?.name || 'cả nhà';

  const loadSettings = useCallback(async () => {
    setSettings(null);
    const res = await getMethodSettings(childId);
    setSettings(res?.settings || false);
  }, [childId]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function applyMethod(method) {
    if (!method.apply) return;
    const res = await saveMethodSettings({ child_id: childId, ...method.apply });
    if (res?.ok) {
      setSettings(res.settings);
      showToast(`Đã áp dụng "${method.name}" cho ${childName}. ${method.applyLabel || ''}`);
    } else {
      showToast('Áp dụng thất bại');
    }
  }

  if (user?.role === 'child') {
    return (
      <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        Cách học do bố mẹ cài đặt cho con nhé.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Phương pháp học hay từ những người giỏi nhất — chọn bé, xem gợi ý của Bi và bấm
        "Áp dụng" là Bi tự điều chỉnh phiên học theo.
      </p>

      {/* Chọn bé */}
      {children === null && <StateBox state="loading" loadingText="Đang tải hồ sơ các bé…" />}
      {Array.isArray(children) && children.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn bé">
          {children.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={selected?.id === c.id}
              onClick={() => setSelected(c)}
              className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${
                selected?.id === c.id
                  ? 'bg-brand text-on-brand'
                  : 'bg-surface text-ink-2 shadow-c-sm hover:bg-surface-2'
              }`}
            >
              <span aria-hidden="true">{c.avatar || '🧒'}</span> {c.name}
            </button>
          ))}
        </div>
      )}
      {Array.isArray(children) && children.length === 0 && (
        <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
          Chưa có hồ sơ bé — thêm ở trang Cài đặt để cá nhân hóa cách học nhé. Setup bên dưới
          sẽ áp cho chế độ học chung.
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {/* Setup hiện tại */}
        <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Settings2 size={18} aria-hidden="true" />
            </span>
            Cách học của {childName}
          </h2>
          {settings === null && <StateBox state="loading" loadingText="Đang tải setup…" />}
          {settings === false && (
            <StateBox state="error" errorText="Không tải được setup." onRetry={loadSettings} />
          )}
          {settings && (
            <SettingsPanel
              childId={childId}
              childName={childName}
              settings={settings}
              onSaved={setSettings}
            />
          )}
        </section>

        {/* Gợi ý của Bi từ dữ liệu */}
        <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-warn-soft text-warn">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            Bi gợi ý cho {childName}
          </h2>
          <AdviceList childId={childId} />
          <WeeklyCoachButton childId={childId} childName={childName} />
          <p className="mt-3 text-xs text-faint">
            Gợi ý tính từ dữ liệu học thật của bé (tỷ lệ đúng, câu đến hạn ôn, sức bền phiên,
            chuỗi ngày học) — không phải AI đoán mò.
          </p>
        </section>
      </div>

      {/* Thư viện phương pháp */}
      <section>
        <h2 className="mb-1 flex items-center gap-2 font-display text-xl font-bold">
          <Lightbulb size={20} aria-hidden="true" className="text-warn" /> Thư viện cách học hay
        </h2>
        <p className="mb-3 text-sm text-muted">
          Chọn lọc từ sách và người dạy nổi tiếng thế giới, ghi rõ nguồn — hợp tuổi nào ghi
          ngay trên thẻ.
        </p>
        {METHOD_GROUPS.map((group) => (
          <div key={group.name} className="mb-4">
            <h3 className="mb-2 font-display text-base font-bold">
              {group.icon} {group.name}
            </h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {group.methods.map((m) => (
                <article key={m.key} className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-c-sm">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-sm font-bold leading-snug">{m.name}</h4>
                    <span className="tabular shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-bold text-muted">
                      {m.ages} tuổi
                    </span>
                  </div>
                  <p className="text-sm font-medium text-brand">“{m.spirit}”</p>
                  <ol className="list-decimal pl-4 text-xs leading-relaxed text-ink-2">
                    {m.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                  {m.note && <p className="text-xs text-muted">🤖 {m.note}</p>}
                  <p className="text-[11px] text-faint">Nguồn: {m.source}</p>
                  {m.apply && (
                    <button
                      type="button"
                      onClick={() => applyMethod(m)}
                      className="mt-auto flex min-h-11 items-center justify-center rounded-xl bg-brand/10 text-sm font-semibold text-brand hover:bg-brand hover:text-on-brand"
                    >
                      ✨ Áp dụng cho {childName}
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
