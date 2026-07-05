import { useCallback, useEffect, useRef, useState } from 'react';
import { Crown, RefreshCw, QrCode, CheckCircle2, Info } from 'lucide-react';
import {
  getBillingPlan,
  getBillingPlans,
  createBillingOrder,
  getBillingOrder,
  showToast,
} from '../services/api.js';
import { useAuth } from '../app/auth.jsx';
import StateBox from '../ui/StateBox.jsx';

// Trang TÀI KHOẢN & GÓI (/tai-khoan) — Phase 3 cụm D. Mood phụ huynh.
// Thanh toán V1 = VietQR chuyển khoản + admin xác nhận tay (đơn 'pending' → 'paid');
// cổng ZaloPay/VNPay/MoMo gắn sau khi có merchant (nút hiện 'sắp có').

const QUOTA_ROWS = [
  ['custom_papers', 'custom_papers_max', 'Đề tự tạo', ''],
  ['ai_parse', 'ai_parse_per_month', 'Lượt AI tách đề (tháng này)', ''],
  ['upload_storage', 'upload_storage_mb', 'File gốc đã lưu', ' MB'],
  ['child_profiles', 'child_profiles_max', 'Hồ sơ trẻ', ''],
];

const GATEWAY_SOON = ['ZaloPay', 'VNPay', 'MoMo'];

function fmtVnd(n) {
  return (n || 0).toLocaleString('vi-VN') + 'đ';
}

function UsageBar({ used, limit, label, unit }) {
  const unlimited = limit < 0;
  const pct = unlimited ? 0 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  const hot = !unlimited && pct >= 80;
  return (
    <li>
      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
        <span className="font-semibold">{label}</span>
        <span className={`tabular text-xs font-bold ${hot ? 'text-err' : 'text-muted'}`}>
          {used}
          {unit} / {unlimited ? '∞' : `${limit}${unit}`}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-surface-2" role="img"
        aria-label={`${label}: ${used}${unit} trên ${unlimited ? 'không giới hạn' : limit + unit}`}>
        <div
          className={`h-full rounded-full ${hot ? 'bg-err' : 'bg-brand'}`}
          style={{ width: unlimited ? '4%' : `${pct}%` }}
        />
      </div>
    </li>
  );
}

export default function TaiKhoanPage() {
  const { user } = useAuth();
  const [info, setInfo] = useState(null); // {plan, usage, payment_configured, pending_order} | false
  const [plans, setPlans] = useState([]);
  const [order, setOrder] = useState(null); // đơn đang hiển thị QR
  const [busy, setBusy] = useState(false);
  const pollRef = useRef(null);

  const load = useCallback(async () => {
    setInfo(null);
    const [cur, all] = await Promise.all([getBillingPlan(), getBillingPlans()]);
    setInfo(cur || false);
    setPlans(all?.plans || []);
  }, []);

  useEffect(() => {
    load();
    return () => clearInterval(pollRef.current);
  }, [load]);

  // Poll trạng thái đơn đang treo (admin xác nhận là gói mở ngay).
  function watchOrder(orderId) {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      const res = await getBillingOrder(orderId);
      const st = res?.order?.status;
      if (st === 'paid') {
        clearInterval(pollRef.current);
        setOrder(null);
        showToast('🎉 Gói đã được kích hoạt — cảm ơn bố mẹ!');
        load();
      } else if (st === 'canceled') {
        clearInterval(pollRef.current);
        setOrder(null);
        showToast('Đơn đã bị hủy.');
        load();
      }
    }, 10000);
  }

  async function upgrade(plan) {
    setBusy(true);
    const res = await createBillingOrder(plan.plan_id);
    setBusy(false);
    if (res?.ok) {
      setOrder(res);
      watchOrder(res.order_id);
    } else {
      showToast('Không tạo được đơn — kiểm tra cấu hình thanh toán hoặc thử lại.');
    }
  }

  const isChild = user?.role === 'child';
  if (isChild) {
    return (
      <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        Mục này dành cho bố mẹ quản lý gói sử dụng nhé.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Gói đang dùng, hạn mức còn lại và nâng cấp khi cần thêm đề, thêm lượt AI hay thêm hồ sơ bé.
      </p>

      {info === null && <StateBox state="loading" loadingText="Đang tải thông tin gói…" />}
      {info === false && (
        <StateBox state="error" errorText="Không tải được thông tin gói." onRetry={load} />
      )}

      {info && (
        <>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            {/* Gói hiện tại + usage */}
            <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-warn-soft text-warn">
                    <Crown size={18} aria-hidden="true" />
                  </span>
                  Gói hiện tại: <span className="text-brand">{info.plan.name}</span>
                </h2>
                <button
                  type="button"
                  onClick={load}
                  aria-label="Tải lại"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-surface-2"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
              {info.subscription?.expires_at && (
                <p className="mb-3 text-xs text-muted">
                  Hiệu lực đến:{' '}
                  <span className="tabular font-semibold">
                    {new Date(info.subscription.expires_at).toLocaleDateString('vi-VN')}
                  </span>
                  {info.subscription.activated_by === 'admin' ? ' · do quản trị viên mở' : ''}
                </p>
              )}
              <ul className="flex flex-col gap-4">
                {QUOTA_ROWS.map(([usedKey, limitKey, label, unit]) => (
                  <UsageBar
                    key={usedKey}
                    used={info.usage[usedKey]}
                    limit={info.plan.limits[limitKey] ?? -1}
                    label={label}
                    unit={unit}
                  />
                ))}
              </ul>
            </section>

            {/* Bảng gói */}
            <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
              <h2 className="mb-3 text-lg font-bold">Nâng cấp gói</h2>
              {!info.payment_configured && (
                <p className="mb-3 flex items-start gap-2 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
                  <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                  Chưa cấu hình thanh toán (PAY_* trong .env của máy chủ) — chưa nâng cấp online
                  được. Quản trị viên vẫn mở gói tay được.
                </p>
              )}
              <ul className="flex flex-col gap-3">
                {plans.map((p) => {
                  const current = p.plan_id === info.plan.plan_id;
                  return (
                    <li
                      key={p.plan_id}
                      className={`flex flex-wrap items-center gap-3 rounded-2xl border p-4 ${
                        current ? 'border-brand bg-brand/5' : 'border-line'
                      }`}
                    >
                      <div className="min-w-0 flex-1 basis-40">
                        <p className="font-display text-base font-bold">
                          {p.name}
                          {current && (
                            <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-on-brand">
                              Đang dùng
                            </span>
                          )}
                        </p>
                        <p className="tabular text-xs text-muted">
                          {(p.limits.custom_papers_max ?? -1) < 0 ? '∞' : p.limits.custom_papers_max} đề
                          · {p.limits.ai_parse_per_month} lượt AI/tháng
                          · {p.limits.upload_storage_mb}MB
                          · {(p.limits.child_profiles_max ?? -1) < 0 ? '∞' : p.limits.child_profiles_max} bé
                        </p>
                      </div>
                      <span className="tabular shrink-0 font-display text-lg font-bold">
                        {p.price_vnd > 0 ? `${fmtVnd(p.price_vnd)}/tháng` : '0đ'}
                      </span>
                      {!current && p.price_vnd > 0 && (
                        <button
                          type="button"
                          disabled={busy || !info.payment_configured}
                          onClick={() => upgrade(p)}
                          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60"
                        >
                          <QrCode size={16} aria-hidden="true" /> Nâng cấp
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-faint">
                Cổng thanh toán tự động:
                {GATEWAY_SOON.map((g) => (
                  <span key={g} className="rounded-full bg-surface-2 px-2 py-0.5 font-semibold">
                    {g} — sắp có
                  </span>
                ))}
              </p>
            </section>
          </div>

          {/* Đơn treo từ phiên trước */}
          {!order && info.pending_order && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-info-soft p-4">
              <p className="text-sm font-medium text-info">
                Có đơn nâng cấp đang chờ xác nhận (mã{' '}
                <b className="tabular">{info.pending_order.ref_code}</b> ·{' '}
                {fmtVnd(info.pending_order.amount_vnd)}). Nếu đã chuyển khoản, quản trị viên sẽ
                đối chiếu và mở gói.
              </p>
              <button
                type="button"
                onClick={() => watchOrder(info.pending_order.order_id)}
                className="min-h-11 rounded-xl bg-surface px-4 text-sm font-semibold text-ink-2 hover:bg-surface-2"
              >
                Theo dõi đơn này
              </button>
            </section>
          )}
        </>
      )}

      {/* Hộp thoại QR chuyển khoản */}
      {order && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={(e) => e.target === e.currentTarget && setOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Chuyển khoản nâng cấp gói"
            className="flex max-h-[85dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-3xl bg-overlay p-5 text-center shadow-c-lg"
          >
            <h2 className="font-display text-xl font-bold">Quét QR để chuyển khoản</h2>
            <img
              src={order.qr_image_url}
              alt={`Mã QR chuyển khoản ${fmtVnd(order.amount_vnd)}, nội dung ${order.ref_code}`}
              className="mx-auto w-full max-w-64 rounded-2xl bg-white p-2"
            />
            <div className="rounded-2xl bg-surface-2 p-3 text-left text-sm">
              <p>
                Ngân hàng: <b>{order.bank?.name}</b>
              </p>
              <p className="tabular">
                Số TK: <b>{order.bank?.account}</b>
              </p>
              <p className="tabular">
                Số tiền: <b>{fmtVnd(order.amount_vnd)}</b>
              </p>
              <p>
                Nội dung (BẮT BUỘC): <b className="tabular text-brand">{order.ref_code}</b>
              </p>
            </div>
            <p className="text-xs text-muted">{order.instructions}</p>
            <div className="flex items-center justify-center gap-2 rounded-xl bg-info-soft px-3 py-2 text-xs font-medium text-info">
              <CheckCircle2 size={14} aria-hidden="true" />
              Đang chờ xác nhận — trang tự cập nhật khi gói được mở.
            </div>
            <button
              type="button"
              onClick={() => setOrder(null)}
              className="min-h-11 rounded-2xl bg-surface-2 text-sm font-semibold text-ink-2"
            >
              Đóng (đơn vẫn được giữ)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
