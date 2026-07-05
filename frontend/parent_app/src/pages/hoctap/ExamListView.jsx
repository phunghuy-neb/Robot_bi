import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Plus, Trash2, Upload } from 'lucide-react';
import StateBox from '../../ui/StateBox.jsx';
import {
  getExams,
  getExam,
  getExamTracks,
  deleteExam,
  parseExamText,
  createCustomExam,
  showToast,
} from '../../services/api.js';
import { EXAM_RESUME_KEY, TIMER_OPTIONS } from './constants.js';
import { SubHeader, inputCls, kidBtnCls, ghostBtnCls, useSubject } from './shared.jsx';
import ExamRunner from './ExamRunner.jsx';

// Luyện theo đề / HSG / Thi chuyển cấp / Thi thử (spec 007 US3) — ?che-do=hsg|chuyen-cap|thi-thu.
// Chip giờ: theo đề / không giờ / 15-60′. Kèm tạo đề bằng dán văn bản (parse-text + custom);
// upload FILE PDF/Word/ảnh là việc Phase 3 → nút placeholder trung thực.

const MODE_META = {
  hsg: { title: '🏆 Luyện HSG', kinds: ['competition'] },
  'chuyen-cap': { title: '🎓 Thi chuyển cấp', kinds: ['exam'] },
  'thi-thu': { title: '🎯 Thi thử như thật', kinds: null },
  default: { title: '📄 Luyện theo đề', kinds: null },
};

// ── Form tạo đề (contract ExamBuilder cũ: parseExamText + createCustomExam) ──

function emptyQ() {
  return { question: '', options: ['', '', '', ''], answer: '', explanation: '' };
}

function ExamBuilderPanel({ subjectKey, onCreated, onCancel }) {
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([emptyQ()]);
  const [pasteText, setPasteText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [busy, setBusy] = useState(false);

  async function runImport() {
    const text = pasteText.trim();
    if (!text) {
      showToast('Dán nội dung đề vào ô trước nhé');
      return;
    }
    setParsing(true);
    const res = await parseExamText(text);
    setParsing(false);
    const parsed = res?.questions || [];
    if (!parsed.length) {
      showToast('Bi chưa tách được câu nào — thử dán rõ câu hỏi + đáp án');
      return;
    }
    setQuestions(
      parsed.map((q) => {
        const padded = [...(q.options || [])];
        while (padded.length < 4) padded.push('');
        return {
          question: q.question || '',
          options: padded,
          answer: q.answer || '',
          explanation: q.explanation || '',
        };
      }),
    );
    setPasteText('');
    showToast(`Bi đã tách ${parsed.length} câu — xem lại rồi bấm tạo đề nhé`);
  }

  function setQ(i, patch) {
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }
  function setOpt(i, j, val) {
    setQuestions((qs) =>
      qs.map((q, idx) =>
        idx === i ? { ...q, options: q.options.map((o, k) => (k === j ? val : o)) } : q,
      ),
    );
  }

  async function submit() {
    if (!title.trim()) {
      showToast('Nhập tên đề trước nhé');
      return;
    }
    const clean = questions
      .map((q) => ({
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()).filter(Boolean),
        answer: q.answer.trim(),
        explanation: q.explanation.trim(),
      }))
      .filter((q) => q.question && q.options.length >= 2 && q.options.includes(q.answer));
    if (!clean.length) {
      showToast('Cần ≥1 câu hợp lệ: có câu hỏi, ≥2 lựa chọn, đáp án nằm trong lựa chọn');
      return;
    }
    setBusy(true);
    const res = await createCustomExam({
      title: title.trim(),
      subject: subjectKey,
      is_global: false,
      questions: clean,
    });
    setBusy(false);
    if (res?.ok) {
      showToast(`Đã tạo đề (${res.total_questions} câu)`);
      onCreated();
    } else {
      showToast('Tạo đề thất bại');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Đề bạn tạo chỉ <b>gia đình mình</b> nhìn thấy trong danh sách đề của môn này.
      </p>

      {/* Dán văn bản → Bi tách */}
      <div className="rounded-3xl border-2 border-dashed border-brand/40 bg-brand/5 p-4">
        <p className="mb-1 font-display text-base font-bold">📤 Dán đề — để Bi tách giúp</p>
        <p className="mb-2 text-xs text-muted">
          Dán câu hỏi + lựa chọn + đáp án, Bi tách thành từng câu để bạn xem lại rồi mới lưu.
        </p>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          rows={6}
          placeholder={'Ví dụ:\n1. Thủ đô Việt Nam là gì?\nA. Hà Nội  B. Huế  C. Đà Nẵng\nĐáp án: A'}
          aria-label="Nội dung đề dán vào"
          className="w-full resize-y rounded-2xl border border-line bg-surface p-3 text-sm outline-none focus:border-brand"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => showToast('Tải file PDF/Word/ảnh: chưa hỗ trợ — sẽ có ở giai đoạn backend tiếp theo.')}
            className={ghostBtnCls}
            title="Chưa hỗ trợ — Phase 3"
          >
            <Upload size={16} aria-hidden="true" /> Tải file PDF/Word/ảnh (sắp có)
          </button>
          <div className="flex-1" />
          <button type="button" onClick={runImport} disabled={parsing} className={kidBtnCls}>
            {parsing ? 'Bi đang tách…' : '🤖 Bi tách đề'}
          </button>
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-ink-2">Tên đề *</span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: Ôn tập Toán tuần 3"
          className={inputCls}
        />
      </label>

      {questions.map((q, i) => (
        <div key={i} className="rounded-3xl bg-surface p-4 shadow-c-sm">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-display text-sm font-bold">Câu {i + 1}</span>
            {questions.length > 1 && (
              <button
                type="button"
                onClick={() => setQuestions((qs) => qs.filter((_, k) => k !== i))}
                aria-label={`Xóa câu ${i + 1}`}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={q.question}
              onChange={(e) => setQ(i, { question: e.target.value })}
              placeholder="Câu hỏi"
              aria-label={`Câu hỏi ${i + 1}`}
              className={inputCls}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o, j) => (
                <input
                  key={j}
                  type="text"
                  value={o}
                  onChange={(e) => setOpt(i, j, e.target.value)}
                  placeholder={`Lựa chọn ${j + 1}`}
                  aria-label={`Câu ${i + 1} — lựa chọn ${j + 1}`}
                  className={inputCls}
                />
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={q.answer}
                onChange={(e) => setQ(i, { answer: e.target.value })}
                placeholder="Đáp án đúng (ghi y hệt lựa chọn)"
                aria-label={`Câu ${i + 1} — đáp án đúng`}
                className={inputCls}
              />
              <input
                type="text"
                value={q.explanation}
                onChange={(e) => setQ(i, { explanation: e.target.value })}
                placeholder="Giải thích (tùy chọn)"
                aria-label={`Câu ${i + 1} — giải thích`}
                className={inputCls}
              />
            </div>
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setQuestions((qs) => [...qs, emptyQ()])}
          className={ghostBtnCls}
        >
          <Plus size={16} aria-hidden="true" /> Thêm câu
        </button>
        <div className="flex-1" />
        <button type="button" onClick={onCancel} className={ghostBtnCls}>
          Hủy
        </button>
        <button type="button" onClick={submit} disabled={busy} className={kidBtnCls}>
          {busy ? 'Đang tạo…' : '✅ Tạo đề'}
        </button>
      </div>
    </div>
  );
}

// ── Danh sách đề + runner ──

export default function ExamListView() {
  const { key } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const mode = params.get('che-do') || 'default';
  const meta = MODE_META[mode] || MODE_META.default;
  const { subject } = useSubject(key);

  const [exams, setExams] = useState(null);
  const [timerMin, setTimerMin] = useState(null);
  const [view, setView] = useState('list'); // list | builder | playing
  const [paperData, setPaperData] = useState(null);
  const [resumeSnap, setResumeSnap] = useState(null);

  const load = useCallback(async () => {
    setExams(null);
    const [data, trackData] = await Promise.all([
      getExams({ subject: key }),
      meta.kinds ? getExamTracks() : Promise.resolve(null),
    ]);
    let list = data?.exams;
    if (!list) {
      setExams(false); // lỗi
      return;
    }
    if (meta.kinds && trackData?.tracks) {
      const wanted = new Set(
        trackData.tracks.filter((t) => meta.kinds.includes(t.kind)).map((t) => t.track),
      );
      list = list.filter((e) => wanted.has(e.track));
    }
    setExams(list);
  }, [key, meta.kinds]);

  useEffect(() => {
    load();
  }, [load]);

  // Resume đề đang làm dở (snapshot do ExamRunner ghi; HocTapPage điều hướng tới đây).
  useEffect(() => {
    let snap = null;
    try {
      snap = JSON.parse(sessionStorage.getItem(EXAM_RESUME_KEY) || 'null');
    } catch {
      snap = null;
    }
    if (snap?.examData?.paper && snap.subjectKey === key) {
      setPaperData(snap.examData);
      setResumeSnap(snap);
      setView('playing');
      showToast('Tiếp tục đề đang làm dở 📝');
    }
  }, [key]);

  async function startExam(paper) {
    const data = await getExam(paper.paper_id);
    if (!data?.questions?.length) {
      showToast('Không tải được đề thi');
      return;
    }
    setPaperData(data);
    setResumeSnap(null);
    setView('playing');
  }

  async function onDelete(ex) {
    if (!window.confirm(`Xóa đề "${ex.title}"?`)) return;
    const r = await deleteExam(ex.paper_id);
    if (r) {
      showToast('Đã xóa đề');
      load();
    } else {
      showToast('Xóa thất bại');
    }
  }

  if (view === 'playing' && paperData) {
    return (
      <ExamRunner
        paperData={paperData}
        timerMin={resumeSnap ? null : timerMin}
        resumeSnap={resumeSnap}
        subjectKey={key}
        listQuery={mode !== 'default' ? `?che-do=${mode}` : ''}
        onExit={() => {
          setPaperData(null);
          setResumeSnap(null);
          setView('list');
          load();
        }}
      />
    );
  }

  if (view === 'builder') {
    return (
      <div>
        <SubHeader onBack={() => setView('list')} backLabel="Danh sách đề" title="➕ Tạo đề của tôi" />
        <div className="mx-auto max-w-xl">
          <ExamBuilderPanel
            subjectKey={key}
            onCreated={() => {
              setView('list');
              load();
            }}
            onCancel={() => setView('list')}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubHeader
        onBack={() => navigate(`/hoc-tap/mon/${key}`)}
        backLabel={subject?.label || 'Môn'}
        title={`${meta.title} · ${subject?.label || key}`}
        right={
          <button type="button" onClick={() => setView('builder')} className={ghostBtnCls}>
            <Plus size={16} aria-hidden="true" /> Tạo đề của tôi
          </button>
        }
      />

      {/* Chip cấu hình giờ (US3) */}
      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Chọn thời gian làm đề">
        <span className="text-sm font-semibold text-ink-2">⏱ Thời gian:</span>
        {TIMER_OPTIONS.map(([val, label]) => (
          <button
            key={String(val)}
            type="button"
            aria-pressed={timerMin === val}
            onClick={() => setTimerMin(val)}
            className={`tabular min-h-11 rounded-full px-3.5 text-sm font-bold ${
              timerMin === val ? 'bg-brand text-on-brand' : 'bg-surface-2 text-ink-2 hover:bg-brand/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {exams === null && <StateBox state="loading" loadingText="Đang tải danh sách đề…" />}
      {exams === false && (
        <StateBox state="error" errorText="Không tải được danh sách đề." onRetry={load} />
      )}
      {Array.isArray(exams) &&
        (exams.length === 0 ? (
          <StateBox
            state="empty"
            emptyText="Chưa có đề cho mục này — nội dung sẽ được bổ sung dần."
            emptyIcon="📄"
          />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {exams.map((ex) => {
              const own = ex.source === 'custom' && ex.family_id;
              return (
                <li key={ex.paper_id} className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => startExam(ex)}
                    className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-3xl bg-surface p-4 text-left shadow-c-sm transition-transform hover:-translate-y-0.5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-base font-bold">
                        {ex.title}
                        {own && <span className="ml-1.5 text-xs font-semibold text-brand">· đề của tôi</span>}
                      </span>
                      <span className="tabular block text-xs text-muted">
                        {ex.total_questions} câu · {ex.duration_minutes} phút · đạt ≥{ex.pass_percent}%
                        {ex.attempts > 0 ? ` · đã làm ${ex.attempts} lần` : ''}
                      </span>
                    </span>
                    {ex.best_percent != null && (
                      <span
                        className={`tabular shrink-0 rounded-full px-2.5 py-1 text-sm font-bold ${
                          ex.best_percent >= ex.pass_percent
                            ? 'bg-ok-soft text-ok'
                            : 'bg-err-soft text-err'
                        }`}
                      >
                        {ex.best_percent}%
                      </span>
                    )}
                    <span aria-hidden="true" className="shrink-0 text-muted">
                      ▶
                    </span>
                  </button>
                  {own && (
                    <button
                      type="button"
                      onClick={() => onDelete(ex)}
                      aria-label={`Xóa đề ${ex.title}`}
                      className="flex w-12 shrink-0 items-center justify-center rounded-3xl bg-err-soft text-err hover:bg-err hover:text-on-brand"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
    </div>
  );
}
