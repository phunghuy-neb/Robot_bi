import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Download, FileText } from 'lucide-react';
import { previewSharedExam, claimSharedExam, showToast } from '../services/api.js';
import { useAuth } from '../app/auth.jsx';
import StateBox from '../ui/StateBox.jsx';

// Trang NHẬN ĐỀ từ link chia sẻ /de/{token} (Phase 3 cụm C) — link gửi qua FB/Zalo/
// Telegram… Người nhận đăng nhập (RequireAuth lo), xem preview rồi bấm nhận —
// đề được COPY vào kho gia đình mình.

export default function NhanDePage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [preview, setPreview] = useState(null); // {paper, shared_by_family} | false
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    previewSharedExam(token).then((d) => setPreview(d || false));
  }, [token]);

  async function claim() {
    setBusy(true);
    const res = await claimSharedExam(token);
    setBusy(false);
    if (res?.ok) {
      showToast('Đã nhận đề về kho gia đình! 🎉');
      navigate(`/hoc-tap/mon/${preview.paper.subject}/de`);
    } else {
      showToast('Không nhận được đề — có thể link đã thu hồi hoặc đề vốn của nhà bạn.');
    }
  }

  if (user?.role === 'child') {
    return (
      <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        Link nhận đề dành cho bố mẹ — nhờ bố mẹ mở giúp bé nhé.
      </p>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      {preview === null && <StateBox state="loading" loadingText="Đang mở link đề…" />}
      {preview === false && (
        <StateBox
          state="empty"
          emptyText="Link không tồn tại hoặc đã bị thu hồi."
          emptyIcon="🔗"
        />
      )}
      {preview && (
        <section className="flex flex-col items-center gap-3 rounded-3xl bg-surface p-6 text-center shadow-c-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <FileText size={28} aria-hidden="true" />
          </span>
          <h2 className="font-display text-xl font-bold">{preview.paper.title}</h2>
          <p className="tabular text-sm text-muted">
            {preview.paper.subject} · {preview.paper.total_questions} câu ·{' '}
            {preview.paper.duration_minutes} phút
          </p>
          <p className="text-xs text-muted">
            Chia sẻ bởi gia đình <b>{preview.shared_by_family}</b>. Nhận về là BẢN COPY của nhà
            bạn — sửa/xóa tự do.
          </p>
          <button
            type="button"
            onClick={claim}
            disabled={busy}
            className="flex min-h-12 items-center gap-2 rounded-2xl bg-brand px-6 font-display text-base font-bold text-on-brand hover:bg-brand-strong disabled:opacity-60"
          >
            <Download size={18} aria-hidden="true" />
            {busy ? 'Đang nhận…' : 'Nhận đề về nhà mình'}
          </button>
        </section>
      )}
    </div>
  );
}
