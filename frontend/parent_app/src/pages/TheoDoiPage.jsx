import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  BookOpenText,
  Calculator,
  ListChecks,
  RefreshCw,
  Star,
  FileCheck2,
} from 'lucide-react';
import {
  apiFetch,
  getLearningOverview,
  getExamSessions,
  getGamify,
  getLearningReport,
  requestLearningSummary,
  showToast,
} from '../services/api.js';
import StateBox from '../ui/StateBox.jsx';
import { masteryBand } from './hoctap/constants.js';

// Trang THEO DÕI HỌC TẬP (/theo-doi) — mood Phụ huynh. Per-child THẬT (Phase 3 cụm A):
// /api/learning/overview trả streak/XP/đề/độ chính xác/chủ đề yếu theo TỪNG BÉ;
// chọn bé → mọi khối bên dưới lọc theo bé đó; "Cả nhà" = gộp (gồm dữ liệu cũ chưa gắn bé).

const SUBJECT_LABELS = { english: '🔤 Tiếng Anh', math: '🔢 Toán', science: '🔬 Khoa học' };

const BADGE_LABELS = {
  streak_3: '🔥 3 ngày liền',
  streak_7: '🔥 7 ngày liền',
  streak_30: '🏆 30 ngày liền',
  xp_100: '⭐ 100 XP',
  xp_500: '🌟 500 XP',
  xp_1000: '💫 1000 XP',
};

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
  const [overview, setOverview] = useState(null); // {children, family_totals} | false = lỗi
  const [selectedChild, setSelectedChild] = useState(null); // null = cả nhà
  const [summary, setSummary] = useState(null);
  const [summaryState, setSummaryState] = useState('loading');
  const [sessions, setSessions] = useState(null);

  const loadOverview = useCallback(async () => {
    setOverview(null);
    const data = await getLearningOverview();
    setOverview(data || false);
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

  const loadSessions = useCallback(async (childId = '') => {
    setSessions(null);
    const data = await getExamSessions(20, childId);
    setSessions(data?.sessions || (data ? [] : false));
  }, []);

  useEffect(() => {
    loadOverview();
    loadSummary();
  }, [loadOverview, loadSummary]);

  const [report, setReport] = useState(null);
  const [gamify, setGamify] = useState(null);
  const [summaryBusy, setSummaryBusy] = useState(false);

  useEffect(() => {
    loadSessions(selectedChild?.child_id || '');
    setReport(null);
    setGamify(null);
    if (selectedChild) {
      getLearningReport(selectedChild.child_id, 7).then((d) => setReport(d || false));
      getGamify(selectedChild.child_id).then((d) => setGamify(d || null));
    }
  }, [loadSessions, selectedChild]);

  async function onSummary() {
    setSummaryBusy(true);
    const res = await requestLearningSummary(selectedChild?.child_id || '');
    setSummaryBusy(false);
    if (res?.ok) {
      showToast('🤖 ' + res.summary);
    } else {
      showToast(res?.detail || 'Chưa tạo được tóm tắt — hôm nay bé chưa học.');
    }
  }

  const children = Array.isArray(overview?.children) ? overview.children : [];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Tiến độ học của các bé: chuỗi ngày học, mức thành thạo và lịch sử làm đề — tách riêng
        từng bé.
      </p>

      {overview === null && <StateBox state="loading" loadingText="Đang tải tổng quan các bé…" />}
      {overview === false && (
        <StateBox state="error" errorText="Không tải được tổng quan học tập." onRetry={loadOverview} />
      )}

      {/* Bộ chọn bé — dữ liệu per-child thật */}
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
              key={c.child_id}
              type="button"
              aria-pressed={selectedChild?.child_id === c.child_id}
              onClick={() => setSelectedChild(c)}
              className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${
                selectedChild?.child_id === c.child_id
                  ? 'bg-brand text-on-brand'
                  : 'bg-surface text-ink-2 shadow-c-sm hover:bg-surface-2'
              }`}
            >
              <span aria-hidden="true">{c.avatar || '🧒'}</span> {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Thẻ tổng quan từng bé (khi xem Cả nhà) */}
      {selectedChild === null && children.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {children.map((c) => (
            <button
              key={c.child_id}
              type="button"
              onClick={() => setSelectedChild(c)}
              className="flex flex-col gap-2 rounded-2xl bg-surface p-4 text-left shadow-c-sm transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-3xl" aria-hidden="true">{c.avatar || '🧒'}</span>
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold">{c.name}</p>
                  <p className="text-xs text-muted">{c.grade ? `Lớp ${c.grade}` : 'Chưa có lớp'}</p>
                </div>
              </div>
              <div className="tabular flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <span>🔥 {c.streak} ngày</span>
                <span>⭐ {c.total_xp} XP</span>
                <span>📄 {c.exams_done} đề</span>
                <span className={`${masteryBand(c.avg_percent).chip} rounded-full px-2 text-xs font-bold leading-5`}>
                  {c.avg_percent}%
                </span>
              </div>
              {c.weak_topics?.length > 0 && (
                <p className="truncate text-xs text-muted">
                  Cần ôn: {c.weak_topics.map((t) => t.topic).join(' · ')}
                </p>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Chi tiết bé được chọn */}
      {selectedChild && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={Flame}
            value={`${selectedChild.streak} ngày`}
            label={`Chuỗi ngày học của ${selectedChild.name}`}
            tint="bg-warn-soft text-warn"
          />
          <StatCard icon={Star} value={selectedChild.total_xp} label="Tổng XP" tint="bg-info-soft text-info" />
          <StatCard icon={FileCheck2} value={selectedChild.exams_done} label="Đề đã làm" tint="bg-ok-soft text-ok" />
          <StatCard
            icon={ListChecks}
            value={`${selectedChild.avg_percent}%`}
            label="Điểm trung bình"
            tint="bg-err-soft text-err"
          />
        </div>
      )}

      {/* US11+US13: huy hiệu + báo cáo 7 ngày + Bi tóm tắt (khi chọn bé) */}
      {selectedChild && (
        <Card title={`📈 7 ngày của ${selectedChild.name}`}>
          {gamify?.badges?.length > 0 && (
            <p className="mb-3 flex flex-wrap items-center gap-1.5 text-sm">
              <span className="font-semibold">Huy hiệu:</span>
              {gamify.badges.map((b) => (
                <span key={b.badge_key} className="rounded-full bg-warn-soft px-2.5 py-1 text-xs font-bold text-warn">
                  {BADGE_LABELS[b.badge_key] || b.badge_key}
                </span>
              ))}
              <span className="tabular text-xs text-muted">· 🧊 {gamify.freeze_count} vé giữ chuỗi</span>
            </p>
          )}
          {report === null && <StateBox state="loading" loadingText="Đang tải báo cáo…" />}
          {report === false && <StateBox state="error" errorText="Không tải được báo cáo." />}
          {report && (
            <>
              <div className="flex items-end gap-1.5" role="img"
                aria-label={`Số câu làm mỗi ngày trong 7 ngày của ${selectedChild.name}`}>
                {report.days.map((d) => {
                  const max = Math.max(1, ...report.days.map((x) => x.total));
                  const h = Math.round((d.total / max) * 72);
                  const acc = d.total ? Math.round((d.correct / d.total) * 100) : 0;
                  return (
                    <div key={d.date} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                      <span className="tabular text-[10px] text-muted">{d.total || ''}</span>
                      <div
                        className={`w-full max-w-8 rounded-t-md ${d.total ? (acc >= 60 ? 'bg-ok' : 'bg-warn') : 'bg-surface-2'}`}
                        style={{ height: `${Math.max(4, h)}px` }}
                        title={`${d.date}: ${d.correct}/${d.total} câu · ${d.lessons} bài · ${d.minutes} phút`}
                      />
                      <span className="text-[10px] text-faint">{d.date.slice(8)}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-faint">
                Cột = số câu làm trong ngày (xanh ≥60% đúng, vàng &lt;60%).
                {report.weak_topics?.length > 0 &&
                  ` Cần ôn: ${report.weak_topics.map((t) => t.topic).join(' · ')}.`}
              </p>
            </>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onSummary}
              disabled={summaryBusy}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60"
            >
              🤖 {summaryBusy ? 'Bi đang viết…' : 'Bi tóm tắt ngày học (ghi vào Nhật ký)'}
            </button>
            <Link
              to="/cach-hoc"
              className="flex min-h-11 items-center gap-1.5 rounded-xl bg-surface-2 px-4 text-sm font-semibold text-ink-2 hover:bg-brand/10"
            >
              💡 Xem gợi ý cách học
            </Link>
          </div>
        </Card>
      )}

      {/* Tổng quan cả nhà (education/summary — gồm cả phiên học giọng nói với robot) */}
      {selectedChild === null && summaryState === 'data' && summary && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={Flame}
            value={`${summary.streak ?? 0} ngày`}
            label="Chuỗi ngày học cả nhà"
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
        {/* Cả nhà: thành thạo theo môn lộ trình · Bé cụ thể: chủ đề cần ôn */}
        {selectedChild === null ? (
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
              Độ chính xác tích lũy của 3 môn có Lộ trình (chung cả nhà — gồm phiên học giọng nói).
            </p>
          </Card>
        ) : (
          <Card title={`🎯 Chủ đề cần ôn của ${selectedChild.name}`} onRefresh={loadOverview}>
            {selectedChild.weak_topics?.length ? (
              <ul className="flex flex-col gap-4">
                {selectedChild.weak_topics.map((t) => {
                  const band = masteryBand(t.accuracy);
                  return (
                    <li key={t.topic}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                        <span className="min-w-0 truncate font-semibold">{t.topic}</span>
                        <span className={`tabular rounded-full px-2 py-0.5 text-xs font-bold ${band.chip}`}>
                          {t.accuracy}% · {band.label}
                        </span>
                      </div>
                      <div
                        className="h-2.5 overflow-hidden rounded-full bg-surface-2"
                        role="img"
                        aria-label={`${t.topic}: ${t.accuracy}% — ${band.label}`}
                      >
                        <div className={`h-full rounded-full ${band.bar}`} style={{ width: `${t.accuracy}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <StateBox
                state="empty"
                emptyText={`${selectedChild.name} chưa có dữ liệu chủ đề — bé làm vài đề là có ngay.`}
                emptyIcon="📊"
              />
            )}
          </Card>
        )}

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
