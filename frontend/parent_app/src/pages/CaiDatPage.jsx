import { useCallback, useEffect, useState } from 'react';
import {
  Baby,
  Clock,
  ShieldCheck,
  Wifi,
  Bell,
  Plus,
  Trash2,
  RefreshCw,
  Save,
  X,
  UserPen,
} from 'lucide-react';
import {
  getChildProfiles,
  addChildProfile,
  deleteChildProfile,
  getSleepSchedule,
  saveSleepSchedule,
  getTimeLimits,
  saveTimeLimits,
  getAgeFilter,
  saveAgeFilter,
  getWifiStatus,
  addWifi,
  showToast,
} from '../services/api.js';
import { useAuth } from '../app/auth.jsx';
import StateBox from '../ui/StateBox.jsx';

// Trang CÀI ĐẶT (route /cai-dat) — mood Phụ huynh. Contract từ SettingsOverlay cũ.
// Role child CHỈ thấy: WiFi robot + khối "đổi avatar/tên (sắp có)".
// Section Thông báo: placeholder trung thực theo scope đã chốt (web push chưa hỗ trợ đầy đủ).

const inputCls =
  'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand';
const saveBtnCls =
  'flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-strong disabled:opacity-60';

function Section({ icon: Icon, title, desc, children }) {
  return (
    <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
      <div className="mb-1 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Icon size={18} aria-hidden="true" />
        </span>
        <h2 className="text-lg font-bold">{title}</h2>
      </div>
      {desc && <p className="mb-3 text-sm text-muted">{desc}</p>}
      {children}
    </section>
  );
}

// ————— Hồ sơ trẻ —————

const AVATARS = ['👧', '👦', '🧒', '👶', '🐱', '🐶'];
const EMPTY_CHILD = { name: '', age: '', grade: '', avatar: '👧' };

function HoSoTreSection() {
  const [profiles, setProfiles] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_CHILD);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setProfiles(null);
    setProfiles((await getChildProfiles()) || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onAdd(e) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    setBusy(true);
    const res = await addChildProfile({
      name,
      age: form.age ? parseInt(form.age, 10) : undefined,
      grade: form.grade || undefined,
      avatar: form.avatar,
    });
    setBusy(false);
    if (res?.child_id || res?.ok) {
      showToast(`Đã thêm hồ sơ: ${name}`);
      setForm(EMPTY_CHILD);
      setFormOpen(false);
      load();
    } else {
      showToast('Thêm hồ sơ thất bại, thử lại sau nhé.');
    }
  }

  async function onDelete(child) {
    if (!window.confirm(`Xóa hồ sơ "${child.name}"?`)) return;
    setBusy(true);
    const res = await deleteChildProfile(child.id);
    setBusy(false);
    if (res?.ok) {
      showToast(`Đã xóa hồ sơ: ${child.name}`);
      load();
    } else {
      showToast('Xóa hồ sơ thất bại.');
    }
  }

  return (
    <Section
      icon={Baby}
      title="Hồ sơ trẻ"
      desc="Bi dựa vào hồ sơ để xưng hô và chọn nội dung đúng tuổi cho từng bé."
    >
      {profiles === null ? (
        <StateBox state="loading" loadingText="Đang tải hồ sơ…" />
      ) : profiles.length === 0 ? (
        <StateBox state="empty" emptyText="Chưa có hồ sơ trẻ nào." emptyIcon="👧" />
      ) : (
        <ul className="mb-3 flex flex-col">
          {profiles.map((child) => (
            <li key={child.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-2xl" aria-hidden="true">
                {child.avatar || '🧒'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{child.name}</span>
                <span className="block truncate text-xs text-muted">
                  {[child.age ? `${child.age} tuổi` : '', child.grade ? `Lớp ${child.grade}` : '']
                    .filter(Boolean)
                    .join(' · ') || 'Chưa có thông tin thêm'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onDelete(child)}
                disabled={busy}
                aria-label={`Xóa hồ sơ ${child.name}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err disabled:opacity-60"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setFormOpen((v) => !v)}
        className={`flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold ${
          formOpen ? 'bg-surface-2 text-ink-2' : 'bg-brand text-on-brand hover:bg-brand-strong'
        }`}
      >
        {formOpen ? (
          <>
            <X size={16} aria-hidden="true" /> Đóng
          </>
        ) : (
          <>
            <Plus size={16} aria-hidden="true" /> Thêm hồ sơ
          </>
        )}
      </button>

      {formOpen && (
        <form onSubmit={onAdd} className="mt-3 grid gap-3 rounded-2xl bg-surface-2 p-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-ink-2">Tên bé *</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              maxLength={80}
              required
              placeholder="VD: Na"
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Tuổi</span>
            <input
              type="number"
              min={1}
              max={18}
              value={form.age}
              onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Lớp</span>
            <input
              type="text"
              value={form.grade}
              onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
              maxLength={40}
              placeholder="VD: 2"
              className={inputCls}
            />
          </label>
          <div className="sm:col-span-2">
            <span className="text-xs font-semibold text-ink-2">Avatar</span>
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Chọn avatar">
              {AVATARS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-pressed={form.avatar === emoji}
                  onClick={() => setForm((f) => ({ ...f, avatar: emoji }))}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl ${
                    form.avatar === emoji ? 'bg-brand/15 ring-2 ring-brand' : 'bg-surface'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy || !form.name.trim()} className={saveBtnCls}>
              {busy ? 'Đang lưu…' : 'Lưu hồ sơ'}
            </button>
          </div>
        </form>
      )}
    </Section>
  );
}

// ————— Giờ hoạt động & ngủ —————

function GioHoatDongSection() {
  const [start, setStart] = useState('21:00');
  const [end, setEnd] = useState('06:30');
  const [state, setState] = useState('loading');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    const data = await getSleepSchedule();
    if (data?.settings) {
      if (data.settings.start_time) setStart(data.settings.start_time);
      if (data.settings.end_time) setEnd(data.settings.end_time);
      setState('data');
    } else if (data) {
      setState('data');
    } else {
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onSave() {
    setSaving(true);
    const res = await saveSleepSchedule({ enabled: true, start_time: start, end_time: end });
    setSaving(false);
    if (res?.ok) showToast('Đã lưu giờ hoạt động của robot.');
    else showToast('Lưu thất bại, thử lại sau nhé.');
  }

  return (
    <Section
      icon={Clock}
      title="Giờ hoạt động & ngủ"
      desc="Ngoài khung giờ này robot tự im lặng để không làm phiền giấc ngủ của bé."
    >
      {state === 'loading' && <StateBox state="loading" loadingText="Đang tải lịch…" />}
      {state === 'error' && (
        <StateBox state="error" errorText="Không tải được lịch hoạt động." onRetry={load} />
      )}
      {state === 'data' && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Giờ đi ngủ (robot tắt)</span>
            <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-2">Giờ thức dậy (robot bật)</span>
            <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={inputCls} />
          </label>
          <button type="button" onClick={onSave} disabled={saving} className={saveBtnCls}>
            <Save size={16} aria-hidden="true" />
            {saving ? 'Đang lưu…' : 'Lưu lịch'}
          </button>
        </div>
      )}
    </Section>
  );
}

// ————— Nội dung & An toàn —————

const AGE_RANGES = ['3-5', '5-7', '6-9', '8-12', '12-15', '15-18'];

function AnToanSection() {
  const [dailyLimit, setDailyLimit] = useState(60);
  const [ageRange, setAgeRange] = useState('6-9');
  const [state, setState] = useState('loading');
  const [savingLimit, setSavingLimit] = useState(false);
  const [savingAge, setSavingAge] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    const [limitData, ageData] = await Promise.all([getTimeLimits(), getAgeFilter()]);
    if (!limitData && !ageData) {
      setState('error');
      return;
    }
    if (limitData?.settings?.daily_limit_minutes) {
      setDailyLimit(limitData.settings.daily_limit_minutes);
    }
    if (ageData?.settings?.min_age != null && ageData?.settings?.max_age != null) {
      setAgeRange(`${ageData.settings.min_age}-${ageData.settings.max_age}`);
    }
    setState('data');
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onSaveLimit() {
    setSavingLimit(true);
    const res = await saveTimeLimits({
      enabled: true,
      daily_limit_minutes: dailyLimit,
      warning_minutes: Math.min(10, dailyLimit),
      reset_time: '00:00',
    });
    setSavingLimit(false);
    if (res?.ok) showToast('Đã lưu giới hạn thời gian mỗi ngày.');
    else showToast('Lưu thất bại, thử lại sau nhé.');
  }

  async function onSaveAge() {
    setSavingAge(true);
    const [minAge, maxAge] = ageRange.split('-').map((n) => parseInt(n, 10));
    const res = await saveAgeFilter({
      enabled: true,
      min_age: minAge,
      max_age: maxAge,
      blocked_topics: [],
      allowed_topics: [],
      strict_mode: true,
    });
    setSavingAge(false);
    if (res?.ok) showToast('Đã lưu bộ lọc độ tuổi.');
    else showToast('Lưu thất bại, thử lại sau nhé.');
  }

  return (
    <Section
      icon={ShieldCheck}
      title="Nội dung & An toàn"
      desc="Giới hạn thời gian dùng mỗi ngày và lọc chủ đề trò chuyện theo độ tuổi của bé."
    >
      {state === 'loading' && <StateBox state="loading" loadingText="Đang tải cài đặt…" />}
      {state === 'error' && (
        <StateBox state="error" errorText="Không tải được cài đặt an toàn." onRetry={load} />
      )}
      {state === 'data' && (
        <div className="flex flex-col gap-5">
          <div>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-ink-2">
                Giới hạn mỗi ngày: <span className="tabular text-brand">{dailyLimit} phút</span>
              </span>
              <input
                type="range"
                min={15}
                max={180}
                step={15}
                value={dailyLimit}
                onChange={(e) => setDailyLimit(Number(e.target.value))}
                className="min-h-11 w-full accent-[var(--brand)]"
              />
            </label>
            <button type="button" onClick={onSaveLimit} disabled={savingLimit} className={`${saveBtnCls} mt-2`}>
              <Save size={16} aria-hidden="true" />
              {savingLimit ? 'Đang lưu…' : 'Lưu giới hạn'}
            </button>
          </div>

          <div>
            <span className="text-sm font-semibold text-ink-2">Bộ lọc chủ đề theo tuổi</span>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Chọn khoảng tuổi">
              {AGE_RANGES.map((range) => (
                <button
                  key={range}
                  type="button"
                  aria-pressed={ageRange === range}
                  onClick={() => setAgeRange(range)}
                  className={`min-h-11 rounded-full px-4 text-sm font-semibold ${
                    ageRange === range ? 'bg-brand text-on-brand' : 'bg-surface-2 text-ink-2 hover:bg-brand/10'
                  }`}
                >
                  {range} tuổi
                </button>
              ))}
            </div>
            <button type="button" onClick={onSaveAge} disabled={savingAge} className={`${saveBtnCls} mt-3`}>
              <Save size={16} aria-hidden="true" />
              {savingAge ? 'Đang lưu…' : 'Lưu bộ lọc'}
            </button>
          </div>
        </div>
      )}
    </Section>
  );
}

// ————— WiFi robot (con cũng thấy — FR-P7-5) —————

function WifiSection({ hideForm = false }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setStatus((await getWifiStatus()) || null);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  async function onSend(e) {
    e.preventDefault();
    const name = ssid.trim();
    if (!name) return;
    setSaving(true);
    const res = await addWifi({ ssid: name, password });
    setSaving(false);
    if (res?.ok) {
      showToast(res.message || 'Đã gửi WiFi xuống robot.');
      setPassword('');
      loadStatus();
    } else {
      showToast(res?.error || 'Gửi WiFi thất bại.');
    }
  }

  return (
    <Section
      icon={Wifi}
      title="WiFi cho robot"
      desc="Khai báo WiFi để robot kết nối mạng nhà — lệnh gửi xuống robot qua kết nối hiện tại."
    >
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Trạng thái:</span>
        {status?.connected ? (
          <span className="font-semibold text-ok">
            ● Đã kết nối{status.ip ? ` (${status.ip})` : ''}
          </span>
        ) : (
          <span className="font-semibold text-muted">○ Chưa kết nối</span>
        )}
        <button
          type="button"
          onClick={loadStatus}
          disabled={loading}
          aria-label="Tải lại trạng thái WiFi"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-surface-2 disabled:opacity-60"
        >
          <RefreshCw size={16} />
        </button>
      </div>
      {/* wifi/add giờ adult-only phía server — role con chỉ xem trạng thái, ẩn form. */}
      {!hideForm && (
      <form onSubmit={onSend} className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-ink-2">Tên WiFi (SSID) *</span>
          <input
            type="text"
            value={ssid}
            onChange={(e) => setSsid(e.target.value)}
            maxLength={64}
            required
            className={inputCls}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-ink-2">Mật khẩu WiFi</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={64}
            className={inputCls}
          />
        </label>
        <div className="sm:col-span-2">
          <button type="submit" disabled={saving || !ssid.trim()} className={saveBtnCls}>
            <Wifi size={16} aria-hidden="true" />
            {saving ? 'Đang gửi…' : 'Gửi WiFi xuống robot'}
          </button>
        </div>
      </form>
      )}
    </Section>
  );
}

// ————— Thông báo (placeholder trung thực) —————

function ThongBaoSection() {
  return (
    <Section
      icon={Bell}
      title="Thông báo"
      desc="Chọn loại cảnh báo muốn nhận (bé khóc, nhắc nhiệm vụ, học tập…) và kênh nhận."
    >
      <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        Chưa hỗ trợ trong bản này — cài đặt thông báo chi tiết sẽ có ở giai đoạn backend tiếp theo.
        Hiện tại các cảnh báo quan trọng (bé khóc, an toàn) vẫn luôn hiện ở Trang chủ.
      </p>
    </Section>
  );
}

// ————— Khối dành riêng cho bé: đổi avatar/tên (sắp có) —————

function BeTuChinhSection() {
  return (
    <Section icon={UserPen} title="Avatar & tên của bé" desc="Bé tự chọn avatar và tên hiển thị.">
      <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        Sắp có nhé! Tính năng đổi avatar và tên đang được Bi chuẩn bị — chờ chút xíu nha. 🎨
      </p>
    </Section>
  );
}

// ————— Trang Cài đặt —————

export default function CaiDatPage() {
  const { user } = useAuth();
  const isChild = user?.role === 'child';

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        {isChild
          ? 'Cài đặt dành cho bé — các mục khác do bố mẹ quản lý.'
          : 'Hồ sơ trẻ, giờ hoạt động, an toàn nội dung và kết nối robot.'}
      </p>

      {isChild ? (
        <>
          <BeTuChinhSection />
          <WifiSection hideForm />
        </>
      ) : (
        <>
          <HoSoTreSection />
          <GioHoatDongSection />
          <AnToanSection />
          <WifiSection />
          <ThongBaoSection />
        </>
      )}
    </div>
  );
}
