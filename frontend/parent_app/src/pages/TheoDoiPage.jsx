import { useCallback, useEffect, useState } from 'react';
import {
  Flame,
  BookOpenText,
  Calculator,
  ListChecks,
  RefreshCw,
  Info,
} from 'lucide-react';
import { apiFetch, getChildProfiles, getExamSessions } from '../services/api.js';
import StateBox from '../ui/StateBox.jsx';
import { masteryBand } from './hoctap/constants.js';

// Trang THEO DÕI HỌC TẬP (/theo-doi) — mood Phụ huynh.
// Backend hiện chỉ có số liệu family-level (/api/education/summary, exam sessions).
// Per-child scoping là việc Phase 3 → bộ chọn bé đã dựng sẵn UI, chọn bé sẽ hiển thị
// banner trung thực và vẫn dùng số liệu chung cả nhà.

const SUBJECT_LABELS = { english: '🔤 Tiếng Anh', math: '🔢 Toán', science: '🔬 Khoa học' };

function fmtDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function StatCard({ icon: Icon, value, label, tint }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-c-sm">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon size={22} aria-hidden="true" />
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
            className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-surface-2"
          >
            <RefreshCw size={16} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

export default function TheoDoiPage() {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null); // null = cả nhà
  const [summary, setSummary] = useState(null);
  const [summaryState, setSummaryState] = useState('loading');
  const [sessions, setSessions] = useState(null);

  useEffect(() => {
    getChildProfiles().then((list) => setChildren(list || []));
  }, []);

  const loadSummary = useCallback(async () => {
    setSummaryState('loading');
    const data = await apiFetch('/api/education/summary');
    if (data) {
      setSummary(data);
      setSummaryState('data');
    } else {
      setSummaryState('error');
    }
  }, []);

  const loadSessions = useCallback(async () => {
    setSessions(null);
    const data = await getExamSessions(20);
    setSessions(data?.sessions || (data ? [] : false));
  }, []);

  useEffect(() => {
    loadSummary();
    loadSessions();
  }, [loadSummary, loadSessions]);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Tiến độ học của các bé: chuỗi ngày học, mức thành thạo từng môn và lịch sử làm đề.
      </p>

      {/* Bộ chọn bé — per-child là Phase 3, UI dựng sẵn */}
      {children.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn bé">
          <button
            type="button"
            aria-pressed={selectedChild === null}
            onClick={() => setSelectedChild(null)}
            className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${
              selectedChild === null
                ? 'bg-brand text-on-brand'
                : 'bg-surface text-ink-2 shadow-c-sm hover:bg-surface-2'
            }`}
          >
            👨‍👩‍👧 Cả nhà
          </button>
          {children.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={selectedChild?.id === c.id}
              onClick={() => setSelectedChild(c)}
              className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${
                selectedChild?.id === c.id
                  ? 'bg-brand text-on-brand'
                  : 'bg-surface text-ink-2 shadow-c-sm hover:bg-surface-2'
              }`}
            >
              <span aria-hidden="true">{c.avatar || '🧒'}</span> {c.name}
            </button>
          ))}
        </div>
      )}

      {selectedChild && (
        <p className="flex items-start gap-2 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
          <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          Số liệu riêng của bé {selectedChild.name}: chưa hỗ trợ — bên dưới đang là số liệu chung
          cả nhà. Tách theo từng bé sẽ có ở giai đoạn backend tiếp theo.
        </p>
      )}

      {/* Tổng quan */}
      {summaryState === 'loading' && <StateBox state="loading" loadingText="Đang tải tổng quan…" />}
      {summaryState === 'error' && (
        <StateBox state="error" errorText="Không tải được tổng quan học tập." onRetry={loadSummary} />
      )}
      {summaryState === 'data' && summary && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={Flame}
            value={`${summary.streak ?? 0} ngày`}
            label="Chuỗi ngày học liên tục"
            tint="bg-warn-soft text-warn"
          />
          <StatCard
            icon={BookOpenText}
            value={summary.words_learned ?? 0}
            label="Câu trả lời đúng"
            tint="bg-info-soft text-info"
          />
          <StatCard
            icon={Calculator}
            value={summary.math_solved ?? 0}
            label="Bài toán làm đúng"
            tint="bg-ok-soft text-ok"
          />
          <StatCard
            icon={ListChecks}
            value={summary.questions_answered ?? 0}
            label="Tổng câu đã luyện"
            tint="bg-err-soft text-err"
          />
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {/* Mức thành thạo theo môn lộ trình */}
        <Card title="🎯 Thành thạo theo môn" onRefresh={loadSummary}>
          {summaryState === 'loading' && <StateBox state="loading" />}
          {summaryState === 'error' && (
            <StateBox state="error" errorText="Không tải được dữ liệu." onRetry={loadSummary} />
          )}
          {summaryState === 'data' && summary && (
            <ul className="flex flex-col gap-4">
              {Object.entries(summary.subject_progress || {}).map(([key, acc]) => {
                const band = masteryBand(acc);
                return (
                  <li key={key}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold">{SUBJECT_LABELS[key] || key}</span>
                      <span className={`tabular rounded-full px-2 py-0.5 text-xs font-bold ${band.chip}`}>
                        {Math.round(acc)}% · {band.label}
                      </span>
                    </div>
                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-surface-2"
                      role="img"
                      aria-label={`${SUBJECT_LABELS[key] || key}: ${Math.round(acc)}% — ${band.label}`}
                    >
                      <div className={`h-full rounded-full ${band.bar}`} style={{ width: `${acc}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-3 text-xs text-faint">
            Độ chính xác tích lũy của 3 môn có Lộ trình. Mức theo từng chủ đề nhỏ: xem trong trang
            môn ở tab Học tập.
          </p>
        </Card>

        {/* Lịch sử làm đề */}
        <Card title="📄 Lịch sử làm đề" onRefresh={loadSessions}>
          {sessions === null && <StateBox state="loading" loadingText="Đang tải lịch sử…" />}
          {sessions === false && (
            <StateBox state="error" errorText="Không tải được lịch sử làm đề." onRetry={loadSessions} />
          )}
          {Array.isArray(sessions) &&
            (sessions.length === 0 ? (
              <StateBox
                state="empty"
                emptyText="Chưa có bài làm nào — vào tab Học tập để bé luyện đề nhé."
                emptyIcon="📄"
              />
            ) : (
              <ul className="flex max-h-[28rem] flex-col overflow-y-auto pr-1">
                {sessions.map((s) => {
                  const pct = Math.round(s.percent || 0);
                  const band = masteryBand(pct);
                  return (
                    <li
                      key={s.session_id}
                      className="flex items-center gap-3 border-b border-line py-2.5 last:border-0"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">
                          {s.title || 'Đề không tên'}
                        </span>
                        <span className="tabular block text-xs text-muted">
                          {fmtDate(s.completed_at)} · {s.correct_count}/{s.total_questions} câu
                          {s.time_spent_seconds
                            ? ` · ${Math.round(s.time_spent_seconds / 60)} phút`
                            : ''}
                        </span>
                      </span>
                      <span className={`tabular shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${band.chip}`}>
                        {pct}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            ))}
        </Card>
      </div>
    </div>
  );
}
