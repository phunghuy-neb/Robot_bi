import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { KeyRound, User, Users, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../app/auth.jsx';
import { homePathFor } from '../app/nav.js';
import { getChildProfilesPublic } from '../services/api.js';
import wave from '../assets/robot/wave.png';

const FAMILY_KEY = 'rb_family';

function ErrorBox({ msg }) {
  if (!msg) return null;
  return (
    <div role="alert" className="rounded-xl bg-err-soft px-4 py-3 text-sm font-medium text-err">
      {msg}
    </div>
  );
}

function ParentForm() {
  const { loginParent } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = await loginParent(username.trim(), password);
      navigate(homePathFor(u), { replace: true });
    } catch (ex) {
      setErr(ex.message || 'Đăng nhập thất bại.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">Tên đăng nhập</span>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
          className="min-h-12 rounded-xl border border-line bg-surface px-4 text-base outline-none focus:border-brand"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">Mật khẩu</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
          className="min-h-12 rounded-xl border border-line bg-surface px-4 text-base outline-none focus:border-brand"
        />
      </label>
      <ErrorBox msg={err} />
      <button
        type="submit"
        disabled={busy}
        className="mt-1 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand font-semibold text-on-brand transition-colors hover:bg-brand-strong disabled:opacity-60"
      >
        <LogIn size={18} aria-hidden="true" />
        {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </button>
    </form>
  );
}

function ChildForm() {
  const { loginChild } = useAuth();
  const navigate = useNavigate();
  const [family, setFamily] = useState(localStorage.getItem(FAMILY_KEY) || '');
  const [profiles, setProfiles] = useState(null); // null = chưa tra
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadProfiles(e) {
    e?.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const list = await getChildProfilesPublic(family.trim());
      if (!list.length) {
        setErr('Không tìm thấy hồ sơ bé nào cho mã gia đình này.');
        setProfiles(null);
      } else {
        localStorage.setItem(FAMILY_KEY, family.trim());
        setProfiles(list);
      }
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (family) loadProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onPinSubmit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = await loginChild({ family: family.trim(), childProfileId: selected.id, pin });
      navigate(homePathFor(u), { replace: true });
    } catch (ex) {
      setErr(ex.message || 'PIN không đúng.');
      setPin('');
    } finally {
      setBusy(false);
    }
  }

  // Bước 1: nhập mã gia đình
  if (!profiles) {
    return (
      <form onSubmit={loadProfiles} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink-2">Mã gia đình</span>
          <input
            type="text"
            value={family}
            onChange={(e) => setFamily(e.target.value)}
            placeholder="Bố mẹ cho bé mã này nhé"
            required
            className="min-h-12 rounded-xl border border-line bg-surface px-4 text-base outline-none focus:border-brand"
          />
        </label>
        <ErrorBox msg={err} />
        <button
          type="submit"
          disabled={busy}
          className="flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand font-display text-lg font-bold text-on-brand shadow-clay transition-transform active:translate-y-[3px] active:shadow-clay-pressed disabled:opacity-60"
        >
          <Users size={20} aria-hidden="true" />
          {busy ? 'Đang tìm…' : 'Tìm hồ sơ của bé'}
        </button>
      </form>
    );
  }

  // Bước 2: chọn hồ sơ
  if (!selected) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-center font-display text-lg font-bold">Bé là ai nè? 👋</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p)}
              className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-line bg-surface p-3 transition-colors hover:border-brand"
            >
              <span className="text-3xl" aria-hidden="true">{p.avatar || '🧒'}</span>
              <span className="font-semibold">{p.name}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => { setProfiles(null); setErr(''); }}
          className="mx-auto flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted hover:bg-surface-2"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Đổi mã gia đình
        </button>
      </div>
    );
  }

  // Bước 3: nhập PIN
  return (
    <form onSubmit={onPinSubmit} className="flex flex-col gap-4">
      <p className="text-center font-display text-lg font-bold">
        Chào {selected.name}! Nhập PIN của bé nha 🔑
      </p>
      <input
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={6}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        autoFocus
        aria-label="Mã PIN"
        className="mx-auto w-44 rounded-2xl border-2 border-line bg-surface py-3 text-center font-display text-3xl tracking-[0.4em] outline-none focus:border-brand"
      />
      <ErrorBox msg={err} />
      <button
        type="submit"
        disabled={busy || pin.length < 4}
        className="flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand font-display text-lg font-bold text-on-brand shadow-clay transition-transform active:translate-y-[3px] active:shadow-clay-pressed disabled:opacity-60"
      >
        <KeyRound size={20} aria-hidden="true" />
        {busy ? 'Đang mở cửa…' : 'Vào học với Bi!'}
      </button>
      <button
        type="button"
        onClick={() => { setSelected(null); setPin(''); setErr(''); }}
        className="mx-auto flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted hover:bg-surface-2"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Chọn bé khác
      </button>
    </form>
  );
}

export default function DangNhapPage() {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState('parent'); // 'parent' | 'child'

  if (!loading && user) return <Navigate to={homePathFor(user)} replace />;

  return (
    <div className="kid-surface flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-c-lg sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <img src={wave} alt="" className="h-24 w-24" />
          <h1 className="text-3xl font-bold">Robot Bi</h1>
          <p className="text-sm text-muted">Người bạn nhỏ đồng hành cùng bé học mỗi ngày</p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-surface-2 p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'parent'}
            onClick={() => setMode('parent')}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
              mode === 'parent' ? 'bg-surface text-brand shadow-c-sm' : 'text-muted'
            }`}
          >
            <User size={16} aria-hidden="true" /> Phụ huynh
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'child'}
            onClick={() => setMode('child')}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
              mode === 'child' ? 'bg-surface text-brand shadow-c-sm' : 'text-muted'
            }`}
          >
            🧒 Cho bé
          </button>
        </div>

        {mode === 'parent' ? <ParentForm /> : <ChildForm />}
      </div>
    </div>
  );
}
