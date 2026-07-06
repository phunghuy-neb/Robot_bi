import { useCallback, useEffect, useState } from 'react';
import { Crown, UserPlus, Trash2, Baby, ShieldCheck } from 'lucide-react';
import {
  getFamilyMembers,
  addFamilyMember,
  createChildAccount,
  removeFamilyMember,
  setMemberRole,
  getFamilyPermissions,
  setFamilyPermissions,
  getChildProfiles,
  showToast,
} from '../services/api.js';
import { useAuth } from '../app/auth.jsx';
import StateBox from '../ui/StateBox.jsx';

// Trang GIA ĐÌNH (/gia-dinh) — contract từ FamilyMembers.jsx cũ + family_router (US7).
// Quản lý (thêm/gỡ/đổi vai trò/quyền của con) chỉ owner; parent xem danh sách.

const PERM_LABELS = [
  ['child_can_monitor', 'Cho con xem Giám sát (camera)'],
  ['child_can_journal', 'Cho con xem Nhật ký'],
  ['child_can_notifications', 'Con xem Thông báo'],
  ['child_can_sleep', 'Con xem Giờ hoạt động'],
  ['child_can_safety', 'Con xem Nội dung & An toàn'],
  ['child_can_device', 'Con xem Kết nối thiết bị'],
  ['child_can_members', 'Con xem Thành viên'],
  ['child_can_upload_exam', 'Con tự thêm đề / câu hỏi (Học tập)'],
];

const ROLE_BADGE = {
  owner: ['👑 Chủ gia đình', 'bg-warn-soft text-warn'],
  parent: ['👨‍👩‍👧 Người lớn', 'bg-info-soft text-info'],
  child: ['🧒 Con', 'bg-ok-soft text-ok'],
};

const inputCls =
  'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand';

function Card({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Icon size={18} aria-hidden="true" />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function GiaDinhPage() {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const [state, setState] = useState('loading');
  const [members, setMembers] = useState([]);
  const [childProfiles, setChildProfiles] = useState([]);
  const [perms, setPerms] = useState({});
  const [newUsername, setNewUsername] = useState('');
  const [childPin, setChildPin] = useState('');
  const [childProfileId, setChildProfileId] = useState('');
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    setState('loading');
    const [m, profs, p] = await Promise.all([
      getFamilyMembers(),
      getChildProfiles(),
      isOwner ? getFamilyPermissions() : Promise.resolve(null),
    ]);
    if (!m) {
      setState('error');
      return;
    }
    setMembers(m.members || []);
    setChildProfiles(profs || []);
    if (p?.permissions) setPerms(p.permissions);
    setState('data');
  }, [isOwner]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const linkedIds = new Set(members.filter((x) => x.child_profile_id).map((x) => x.child_profile_id));
  const freeProfiles = childProfiles.filter((p) => !linkedIds.has(p.id));

  async function handleAddAdult(e) {
    e.preventDefault();
    const username = newUsername.trim();
    if (!username) return;
    setBusy(true);
    const r = await addFamilyMember(username, 'parent');
    setBusy(false);
    if (r?.ok) {
      showToast('Đã thêm thành viên.');
      setNewUsername('');
      loadAll();
    } else {
      showToast('Không thêm được — kiểm tra username / tài khoản đã thuộc gia đình khác.');
    }
  }

  async function handleAddChild(e) {
    e.preventDefault();
    if (!childProfileId || !/^\d{4,6}$/.test(childPin)) {
      showToast('Chọn hồ sơ và đặt PIN 4–6 chữ số.');
      return;
    }
    setBusy(true);
    const r = await createChildAccount(childProfileId, childPin);
    setBusy(false);
    if (r?.ok) {
      showToast('Đã tạo tài khoản cho bé.');
      setChildPin('');
      setChildProfileId('');
      loadAll();
    } else {
      showToast('Không tạo được tài khoản con.');
    }
  }

  async function handleRemove(m) {
    if (!window.confirm(`Gỡ "${m.username}" khỏi gia đình?`)) return;
    const r = await removeFamilyMember(m.user_id);
    if (r?.ok) {
      showToast('Đã gỡ thành viên.');
      loadAll();
    } else {
      showToast('Không gỡ được — không thể tự xóa hoặc là chủ cuối cùng.');
    }
  }

  async function handleChangeRole(m, role) {
    const r = await setMemberRole(m.user_id, role);
    if (r?.ok) loadAll();
    else showToast('Không đổi được vai trò.');
  }

  async function togglePerm(key) {
    const next = { ...perms, [key]: perms[key] ? 0 : 1 };
    setPerms(next);
    const r = await setFamilyPermissions({ [key]: !perms[key] });
    if (r?.permissions) setPerms(r.permissions);
    else {
      showToast('Lưu quyền thất bại.');
      loadAll();
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Thành viên trong nhà, tài khoản của bé và những gì con được xem trong ứng dụng.
      </p>

      {state === 'loading' && <StateBox state="loading" loadingText="Đang tải gia đình…" />}
      {state === 'error' && (
        <StateBox state="error" errorText="Không tải được thông tin gia đình." onRetry={loadAll} />
      )}
      {state === 'data' && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <Card icon={Crown} title="Thành viên">
              {members.length === 0 ? (
                <StateBox state="empty" emptyText="Chưa có thành viên nào." emptyIcon="👨‍👩‍👧" />
              ) : (
                <ul className="flex flex-col">
                  {members.map((m) => {
                    const [label, cls] = ROLE_BADGE[m.role] || [m.role, 'bg-surface-2 text-ink-2'];
                    return (
                      <li
                        key={m.user_id}
                        className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-2.5 last:border-0"
                      >
                        <span className="min-w-0 flex-1 basis-32">
                          <span className="block truncate text-sm font-semibold">{m.username}</span>
                          <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>
                            {label}
                          </span>
                        </span>
                        {isOwner && m.role !== 'child' && (
                          <select
                            value={m.role}
                            onChange={(e) => handleChangeRole(m, e.target.value)}
                            aria-label={`Vai trò của ${m.username}`}
                            className="min-h-11 rounded-xl border border-line bg-surface px-2 text-sm outline-none focus:border-brand"
                          >
                            <option value="owner">Chủ</option>
                            <option value="parent">Người lớn</option>
                          </select>
                        )}
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => handleRemove(m)}
                            aria-label={`Gỡ ${m.username}`}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {!isOwner && (
                <p className="mt-2 text-xs text-faint">
                  Chỉ chủ gia đình mới thêm/gỡ thành viên và chỉnh quyền.
                </p>
              )}
            </Card>

            {isOwner && (
              <Card icon={UserPlus} title="Thêm người lớn">
                <form onSubmit={handleAddAdult} className="flex gap-2">
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="Username đã đăng ký"
                    aria-label="Username người lớn"
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    disabled={busy || !newUsername.trim()}
                    className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60"
                  >
                    Thêm
                  </button>
                </form>
              </Card>
            )}
          </div>

          {isOwner && (
            <div className="flex flex-col gap-5">
              <Card icon={Baby} title="Tạo tài khoản cho bé">
                {freeProfiles.length === 0 ? (
                  <p className="text-sm text-muted">
                    Mọi hồ sơ trẻ đã có tài khoản, hoặc chưa có hồ sơ — thêm hồ sơ ở trang Cài đặt
                    trước nhé.
                  </p>
                ) : (
                  <form onSubmit={handleAddChild} className="flex flex-wrap gap-2">
                    <select
                      value={childProfileId}
                      onChange={(e) => setChildProfileId(e.target.value)}
                      aria-label="Chọn hồ sơ trẻ"
                      className="min-h-11 min-w-0 flex-1 basis-40 rounded-xl border border-line bg-surface px-2 text-sm outline-none focus:border-brand"
                    >
                      <option value="">— Chọn hồ sơ —</option>
                      {freeProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.avatar || '👧'} {p.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={childPin}
                      onChange={(e) => setChildPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="PIN 4–6 số"
                      aria-label="PIN cho bé"
                      className="min-h-11 w-28 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60"
                    >
                      Tạo
                    </button>
                  </form>
                )}
                <p className="mt-2 text-xs text-faint">
                  Bé đăng nhập bằng mã gia đình + chọn tên + PIN, chỉ thấy màn hình được cho phép.
                </p>
              </Card>

              <Card icon={ShieldCheck} title="Con được xem gì (mặc định ẩn)">
                <ul className="flex flex-col">
                  {PERM_LABELS.map(([key, label]) => (
                    <li
                      key={key}
                      className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0"
                    >
                      <span className="min-w-0 flex-1 text-sm">{label}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={!!perms[key]}
                        onClick={() => togglePerm(key)}
                        className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${
                          perms[key] ? 'bg-brand text-on-brand' : 'bg-surface-2 text-muted'
                        }`}
                      >
                        {perms[key] ? 'Bật' : 'Tắt'}
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
