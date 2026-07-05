import { useCallback, useEffect, useState } from 'react';
import {
  adminExamQueue,
  adminExamQueuePreview,
  adminPromoteExam,
  adminDismissExam,
  showToast,
} from '../../services/api.js';

// Admin · Đề gia đình (Phase 3 cụm E — user chỉnh 2026-07-06: KHÔNG phải cổng duyệt).
// Đề phụ huynh gửi lên DÙNG ĐƯỢC NGAY trong gia đình họ, nhà khác không thấy.
// Đây chỉ là khu vực riêng để admin xem các đề mới gửi; thấy đề hay thì tự Promote
// thành bản COPY vào kho tổng cho mọi nhà (bản gốc giữ nguyên), không thì Ẩn khỏi danh sách.

const STATUS_LABEL = {
  new: '🆕 Mới gửi',
  promoted: '🌍 Đã lên kho chung',
  dismissed: '➖ Đã ẩn',
};

export default function ReviewExamsAdminPage() {
  const [status, setStatus] = useState('new');
  const [queue, setQueue] = useState(null);
  const [preview, setPreview] = useState(null); // {paper, questions}
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setQueue(null);
    const data = await adminExamQueue(status);
    setQueue(data?.queue || (data ? [] : false));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  async function openPreview(item) {
    setPreview({ loading: true });
    const data = await adminExamQueuePreview(item.paper_id);
    if (data) setPreview(data);
    else {
      setPreview(null);
      showToast('Không xem được đề (có thể gia đình đã xóa)');
    }
  }

  async function promote(paperId) {
    if (!window.confirm('Thêm bản copy của đề này vào KHO CHUNG cho mọi gia đình dùng?')) return;
    setBusy(true);
    const r = await adminPromoteExam(paperId);
    setBusy(false);
    if (r?.ok) {
      showToast(`Đã đưa vào kho chung (${r.global_paper_id})`);
      setPreview(null);
      load();
    } else {
      showToast('Promote thất bại');
    }
  }

  async function dismiss(paperId) {
    setBusy(true);
    const r = await adminDismissExam(paperId);
    setBusy(false);
    if (r?.ok) {
      setPreview(null);
      load();
    } else {
      showToast('Thao tác thất bại');
    }
  }

  return (
    <div>
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-toolbar-left">
            <div className="admin-section-title">📥 Đề các gia đình gửi lên</div>
            {['new', 'promoted', 'dismissed', 'all'].map((s) => (
              <button key={s} type="button"
                className={`admin-chip${status === s ? ' active' : ''}`}
                onClick={() => setStatus(s)}>
                {s === 'all' ? 'Tất cả' : STATUS_LABEL[s] || s}
              </button>
            ))}
          </div>
          <button type="button" className="admin-btn ghost small" onClick={load}>↻ Tải lại</button>
        </div>

        {queue === null && <div className="spinner admin-loading" />}
        {queue === false && <div className="admin-empty">Không tải được hàng chờ.</div>}
        {Array.isArray(queue) && queue.length === 0 && (
          <div className="admin-empty">Không có đề nào ({status}).</div>
        )}
        {Array.isArray(queue) && queue.length > 0 && (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="admin-th">Tên đề</th>
                  <th className="admin-th">Môn</th>
                  <th className="admin-th">Số câu</th>
                  <th className="admin-th">Gia đình</th>
                  <th className="admin-th">Lúc tạo</th>
                  <th className="admin-th">Trạng thái</th>
                  <th className="admin-th"></th>
                </tr>
              </thead>
              <tbody>
                {queue.map((it) => (
                  <tr key={it.paper_id}>
                    <td className="admin-td">{it.title || '(đề đã bị xóa)'}</td>
                    <td className="admin-td">{it.subject || '—'}</td>
                    <td className="admin-td admin-mono">{it.total_questions ?? '—'}</td>
                    <td className="admin-td">{it.family_id}</td>
                    <td className="admin-td">{(it.created_at || '').slice(0, 16).replace('T', ' ')}</td>
                    <td className="admin-td">{STATUS_LABEL[it.status] || it.status}</td>
                    <td className="admin-td">
                      <span className="admin-inline-actions">
                        <button type="button" className="admin-btn ghost small"
                          onClick={() => openPreview(it)} disabled={!it.title}>Xem</button>
                        {it.status === 'new' && (
                          <>
                            <button type="button" className="admin-btn success small"
                              disabled={busy || !it.title} onClick={() => promote(it.paper_id)}>
                              🌍 Promote
                            </button>
                            <button type="button" className="admin-btn ghost small"
                              disabled={busy} onClick={() => dismiss(it.paper_id)}>Ẩn</button>
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="admin-page-note">
          Lưu ý: đề gia đình gửi lên DÙNG ĐƯỢC NGAY trong nhà họ — mục này KHÔNG phải cổng
          duyệt, chỉ để admin xem và chọn đề hay. Promote tạo BẢN COPY vào kho chung (mọi
          gia đình thấy) — bản gốc giữ nguyên; "Ẩn" chỉ ẩn khỏi danh sách này. Biên tập sau
          khi promote: dùng trang "Đề thi".
        </div>
      </div>

      {preview && (
        <div className="admin-card">
          {preview.loading ? (
            <div className="spinner admin-loading" />
          ) : (
            <>
              <div className="admin-toolbar">
                <div className="admin-section-title">
                  📄 {preview.paper.title} · {preview.paper.subject} ·{' '}
                  {preview.paper.total_questions} câu · nhà {preview.paper.family_id}
                </div>
                <span className="admin-inline-actions">
                  <button type="button" className="admin-btn success small" disabled={busy}
                    onClick={() => promote(preview.paper.paper_id)}>🌍 Promote</button>
                  <button type="button" className="admin-btn ghost small"
                    onClick={() => setPreview(null)}>Đóng</button>
                </span>
              </div>
              {preview.questions.map((q, i) => (
                <div key={i} className="admin-list-item">
                  <div><b>Câu {i + 1}.</b> {q.question}</div>
                  {q.question_vi && <div className="admin-muted">{q.question_vi}</div>}
                  <div className="admin-muted">
                    {q.options.map((o) => (o === q.answer ? `✔ ${o}` : o)).join('  ·  ')}
                  </div>
                  {q.explanation && <div className="admin-muted">💡 {q.explanation}</div>}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
