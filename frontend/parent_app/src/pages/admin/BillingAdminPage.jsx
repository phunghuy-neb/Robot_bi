import { useCallback, useEffect, useState } from 'react';
import {
  adminBillingOrders,
  adminConfirmOrder,
  adminCancelOrder,
  adminGrantPlan,
  getBillingPlans,
  showToast,
} from '../../services/api.js';

// Admin · Thanh toán (Phase 3 cụm D) — section MỚI thêm vào AdminApp legacy (được duyệt).
// Đối chiếu sao kê ngân hàng theo ref_code → Xác nhận (kích hoạt gói) / Hủy; mở khóa tay.

const STATUS_LABEL = {
  pending: '⏳ Chờ xác nhận',
  paid: '✅ Đã nhận tiền',
  canceled: '✖ Đã hủy',
};

function fmtVnd(n) {
  return (n || 0).toLocaleString('vi-VN') + 'đ';
}

export default function BillingAdminPage() {
  const [status, setStatus] = useState('pending');
  const [orders, setOrders] = useState(null);
  const [plans, setPlans] = useState([]);
  const [busy, setBusy] = useState(false);
  const [grantFamily, setGrantFamily] = useState('');
  const [grantPlan, setGrantPlan] = useState('gia_dinh');
  const [grantDays, setGrantDays] = useState('');

  const load = useCallback(async () => {
    setOrders(null);
    const data = await adminBillingOrders(status);
    setOrders(data?.orders || (data ? [] : false));
  }, [status]);

  useEffect(() => {
    load();
    getBillingPlans().then((d) => setPlans(d?.plans || []));
  }, [load]);

  async function confirm(o) {
    if (!window.confirm(
      `Xác nhận ĐÃ NHẬN ${fmtVnd(o.amount_vnd)} với nội dung "${o.ref_code}" `
      + `(đối chiếu sao kê xong)? Gói ${o.plan_id} sẽ mở ngay cho gia đình ${o.family_id}.`,
    )) return;
    setBusy(true);
    const r = await adminConfirmOrder(o.order_id);
    setBusy(false);
    if (r?.ok) { showToast('Đã kích hoạt gói'); load(); }
    else showToast('Xác nhận thất bại');
  }

  async function cancel(o) {
    if (!window.confirm(`Hủy đơn ${o.ref_code} của gia đình ${o.family_id}?`)) return;
    setBusy(true);
    const r = await adminCancelOrder(o.order_id);
    setBusy(false);
    if (r?.ok) { showToast('Đã hủy đơn'); load(); }
    else showToast('Hủy thất bại');
  }

  async function grant(e) {
    e.preventDefault();
    const fam = grantFamily.trim();
    if (!fam) { showToast('Nhập family_id'); return; }
    setBusy(true);
    const r = await adminGrantPlan(fam, grantPlan, parseInt(grantDays, 10) || 0);
    setBusy(false);
    if (r?.ok) {
      showToast(`Đã mở gói ${grantPlan} cho ${fam}`);
      setGrantFamily('');
    } else {
      showToast('Mở khóa thất bại — kiểm tra family_id');
    }
  }

  return (
    <div>
      {/* Mở khóa tay */}
      <div className="admin-card">
        <div className="admin-section-title">🔓 Mở khóa tay (không cần đơn)</div>
        <form onSubmit={grant} className="admin-form-grid">
          <label className="admin-field">
            family_id
            <input className="admin-input" value={grantFamily}
              onChange={(e) => setGrantFamily(e.target.value)} placeholder="vd: nha-cua-na" />
          </label>
          <label className="admin-field">
            Gói
            <select className="admin-select" value={grantPlan}
              onChange={(e) => setGrantPlan(e.target.value)}>
              {plans.map((p) => (
                <option key={p.plan_id} value={p.plan_id}>
                  {p.name} ({fmtVnd(p.price_vnd)})
                </option>
              ))}
            </select>
          </label>
          <label className="admin-field">
            Số ngày (trống = theo gói)
            <input className="admin-input" inputMode="numeric" value={grantDays}
              onChange={(e) => setGrantDays(e.target.value.replace(/\D/g, ''))} placeholder="30" />
          </label>
          <button type="submit" className="admin-btn primary" disabled={busy}>Mở khóa</button>
        </form>
      </div>

      {/* Danh sách đơn */}
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-toolbar-left">
            <div className="admin-section-title">🧾 Đơn nâng cấp</div>
            {['pending', 'paid', 'canceled', 'all'].map((s) => (
              <button key={s} type="button"
                className={`admin-chip${status === s ? ' active' : ''}`}
                onClick={() => setStatus(s)}>
                {s === 'all' ? 'Tất cả' : STATUS_LABEL[s] || s}
              </button>
            ))}
          </div>
          <button type="button" className="admin-btn ghost small" onClick={load}>↻ Tải lại</button>
        </div>

        {orders === null && <div className="spinner admin-loading" />}
        {orders === false && <div className="admin-empty">Không tải được danh sách đơn.</div>}
        {Array.isArray(orders) && orders.length === 0 && (
          <div className="admin-empty">Không có đơn nào ({status}).</div>
        )}
        {Array.isArray(orders) && orders.length > 0 && (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="admin-th">Nội dung CK</th>
                  <th className="admin-th">Gia đình</th>
                  <th className="admin-th">Gói</th>
                  <th className="admin-th">Số tiền</th>
                  <th className="admin-th">Tạo lúc</th>
                  <th className="admin-th">Trạng thái</th>
                  <th className="admin-th"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.order_id}>
                    <td className="admin-td admin-mono">{o.ref_code}</td>
                    <td className="admin-td">{o.family_id}</td>
                    <td className="admin-td">{o.plan_id}</td>
                    <td className="admin-td admin-mono">{fmtVnd(o.amount_vnd)}</td>
                    <td className="admin-td">{(o.created_at || '').slice(0, 16).replace('T', ' ')}</td>
                    <td className="admin-td">{STATUS_LABEL[o.status] || o.status}</td>
                    <td className="admin-td">
                      {o.status === 'pending' && (
                        <span className="admin-inline-actions">
                          <button type="button" className="admin-btn success small"
                            disabled={busy} onClick={() => confirm(o)}>✓ Đã nhận tiền</button>
                          <button type="button" className="admin-btn danger small"
                            disabled={busy} onClick={() => cancel(o)}>Hủy</button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="admin-page-note">
          Quy trình: mở app ngân hàng → tìm giao dịch có đúng nội dung chuyển khoản (cột đầu) và
          đúng số tiền → bấm "Đã nhận tiền". Gói mở ngay, trang Tài khoản của gia đình tự cập nhật.
        </div>
      </div>
    </div>
  );
}
