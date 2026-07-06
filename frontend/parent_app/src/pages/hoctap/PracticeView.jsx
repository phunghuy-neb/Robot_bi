import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StateBox from '../../ui/StateBox.jsx';
import { activeChildId } from '../../app/activeChild.js';
import {
  getPracticeQuestions,
  gradePractice,
  getMethodSettings,
  startStudySession,
  endStudySession,
  askBiExplain,
  uploadQuestionsText,
  showToast,
} from '../../services/api.js';
import { useAuth } from '../../app/auth.jsx';
import { SubHeader, SpeakButton, inputCls, kidBtnCls, ghostBtnCls, useSubject } from './shared.jsx';

// Luyện theo bài (spec 007 US4): từng câu, server chấm + giải thích ngay.
// Kèm "Hỏi Bi vì sao" (US7, Socratic — server đã qua SafetyFilter) + Bi đọc đề.

function AskBi({ question, childAnswer, correctAnswer }) {
  const [state, setState] = useState('idle'); // idle | loading | done
  const [text, setText] = useState('');

  async function ask() {
    setState('loading');
    try {
      const r = await askBiExplain({ question, childAnswer, correctAnswer });
      setText(r?.explanation || 'Con thử đọc kỹ lại câu hỏi nhé!');
    } catch {
      setText('Con thử đọc kỹ lại câu hỏi nhé!');
    }
    setState('done');
  }

  if (state === 'done') {
    return (
      <p className="rounded-2xl bg-info-soft px-4 py-3 text-sm leading-relaxed text-ink">
        🤖 {text}
      </p>
    );
  }
  return (
    <button type="button" onClick={ask} disabled={state === 'loading'} className={ghostBtnCls}>
      {state === 'loading' ? '🤖 Bi đang nghĩ…' : '🤖 Hỏi Bi vì sao'}
    </button>
  );
}

// Phụ huynh đổ câu hỏi theo chủ đề vào ngân hàng gia đình (Phase 3 cụm B) —
// nuôi Luyện theo bài / Sổ lỗi / Mastery, không cần tạo đề.
function UploadQuestionsPanel({ subject }) {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (!text.trim()) {
      showToast('Dán nội dung câu hỏi trước nhé');
      return;
    }
    setBusy(true);
    const res = await uploadQuestionsText({ subject, topic: topic.trim(), text });
    setBusy(false);
    if (res?.ok) {
      showToast(`Đã thêm ${res.count} câu vào ngân hàng (chủ đề: ${res.topic})`);
      setText('');
      setOpen(false);
    } else {
      showToast('Bi chưa tách được câu hợp lệ — xem lại nội dung (cần câu hỏi + lựa chọn + đáp án)');
    }
  }

  return (
    <div className="rounded-3xl border-2 border-dashed border-brand/40 bg-brand/5 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-base font-bold">📥 Thêm câu hỏi theo chủ đề</p>
        <button type="button" onClick={() => setOpen((v) => !v)} className={ghostBtnCls}>
          {open ? 'Thu gọn' : 'Mở'}
        </button>
      </div>
      {open && (
        <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2">
          <p className="text-xs text-muted">
            Dán câu hỏi + lựa chọn + đáp án — Bi tách và đổ vào ngân hàng câu của gia đình,
            dùng cho Luyện theo bài, Sổ lỗi và Mức thành thạo.
          </p>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Chủ đề (VD: Phép cộng có nhớ) — bỏ trống = Khác"
            aria-label="Chủ đề câu hỏi"
            className={inputCls}
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder={'1. 7 + 5 = ?\nA. 11  B. 12  C. 13\nĐáp án: B'}
            aria-label="Nội dung câu hỏi"
            className="w-full resize-y rounded-2xl border border-line bg-surface p-3 text-sm outline-none focus:border-brand"
          />
          <button type="submit" disabled={busy} className={kidBtnCls}>
            {busy ? 'Bi đang tách…' : '🤖 Bi tách & thêm vào ngân hàng'}
          </button>
        </form>
      )}
    </div>
  );
}

// Runner dùng chung cho Luyện theo bài + Sổ lỗi (providedQuestions).
export function QuestionRunner({ subject, title, providedQuestions, onExit, uploaderPanel }) {
  const hasProvided = Array.isArray(providedQuestions) && providedQuestions.length > 0;
  const [step, setStep] = useState(hasProvided ? 'playing' : 'config'); // config | loading | playing | done
  const [count, setCount] = useState(10);
  const [suggested, setSuggested] = useState(null); // theo setup cách học của bé
  const shownAtRef = useRef(0); // V2: mốc hiện câu — đo giây trả lời
  const sessionRef = useRef({ id: null, ended: false }); // V2: mốc phiên học
  const [feelingSent, setFeelingSent] = useState(false);

  useEffect(() => {
    if (hasProvided) return;
    getMethodSettings(activeChildId()).then((d) => {
      const n = d?.settings?.session_size;
      if (n) {
        setSuggested(n);
        setCount(n);
      }
    });
  }, [hasProvided]);
  const [questions, setQuestions] = useState(hasProvided ? providedQuestions : []);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null); // {correct, correct_answer, explanation}
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);

  async function start() {
    setStep('loading');
    const data = await getPracticeQuestions(subject, undefined, count, activeChildId());
    const qs = data?.questions || [];
    if (!qs.length) {
      setStep('config');
      showToast('Môn này chưa có câu luyện tập');
      return;
    }
    setQuestions(qs);
    setIdx(0);
    setScore(0);
    setAnswer('');
    setFeedback(null);
    setStep('playing');
    shownAtRef.current = Date.now();
    const ses = await startStudySession('practice', subject, activeChildId());
    sessionRef.current = { id: ses?.session_id || null, ended: false };
    setFeelingSent(false);
  }

  async function submit(opt) {
    if (busy || feedback) return;
    setAnswer(opt);
    setBusy(true);
    const secs = shownAtRef.current ? (Date.now() - shownAtRef.current) / 1000 : 0;
    const res = await gradePractice(questions[idx].question_id, opt, activeChildId(), secs);
    setBusy(false);
    if (res) {
      setFeedback(res);
      if (res.correct) setScore((s) => s + 1);
    } else {
      setAnswer('');
      showToast('Lỗi chấm bài, thử lại');
    }
  }

  function next() {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setAnswer('');
      setFeedback(null);
      shownAtRef.current = Date.now();
    } else {
      setStep('done');
      if (sessionRef.current.id && !sessionRef.current.ended) {
        sessionRef.current.ended = true;
        endStudySession(sessionRef.current.id, {
          questions: questions.length,
          correct: score,
        });
      }
    }
  }

  // Cảm nhận sau phiên (V2): bé chọn dễ/vừa/khó → cập nhật phiên vừa chốt.
  async function sendFeeling(feeling) {
    if (!sessionRef.current.id) return;
    setFeelingSent(true);
    await endStudySession(sessionRef.current.id, {
      questions: questions.length,
      correct: score,
      feeling,
    });
    showToast('Cảm ơn con đã chia sẻ! 💜');
  }

  const q = questions[idx];

  return (
    <div>
      <SubHeader onBack={onExit} backLabel="Quay lại" title={title} />
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        {step === 'config' && (
          <>
            <div className="rounded-3xl bg-surface p-5 shadow-c-sm">
              <p className="mb-2 font-display text-base font-bold">Bé muốn luyện mấy câu?</p>
              <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Chọn số câu">
                {[...new Set([5, 10, 20, ...(suggested ? [suggested] : [])])].sort((a, b) => a - b).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={count === n}
                    onClick={() => setCount(n)}
                    className={`min-h-11 rounded-full px-4 text-sm font-bold ${
                      count === n ? 'bg-brand text-on-brand' : 'bg-surface-2 text-ink-2'
                    }`}
                  >
                    {n} câu{suggested === n ? ' ✨' : ''}
                  </button>
                ))}
              </div>
              {suggested && (
                <p className="mb-3 text-xs text-muted">
                  ✨ = theo cách học bố mẹ đã cài cho bé ({suggested} câu/phiên).
                </p>
              )}
              <button type="button" onClick={start} className={kidBtnCls}>
                🚀 Bắt đầu
              </button>
            </div>
            {uploaderPanel}
          </>
        )}

        {step === 'loading' && <StateBox state="loading" loadingText="Đang tải câu hỏi…" />}

        {step === 'playing' && q && (
          <div className="rounded-3xl bg-surface p-5 shadow-c-sm">
            <p className="tabular mb-2 text-xs font-bold text-muted">
              Câu {idx + 1}/{questions.length} · Đúng {score}
            </p>
            <div className="mb-1 flex items-start gap-2">
              <p className="min-w-0 flex-1 font-display text-lg font-bold">
                {q.emoji ? `${q.emoji} ` : ''}
                {q.question}
              </p>
              <SpeakButton text={q.question} />
            </div>
            {q.question_vi && q.question_vi !== q.question && (
              <p className="mb-3 text-sm text-muted">{q.question_vi}</p>
            )}

            <div className="flex flex-col gap-2.5">
              {(q.options || []).map((opt) => {
                const isRight = feedback && opt === feedback.correct_answer;
                const isWrongPick = feedback && opt === answer && !feedback.correct;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={busy || !!feedback}
                    onClick={() => submit(opt)}
                    className={`min-h-12 rounded-2xl px-4 text-left text-base font-semibold transition-colors ${
                      isRight
                        ? 'bg-ok-soft text-ok'
                        : isWrongPick
                          ? 'bg-err-soft text-err'
                          : feedback
                            ? 'bg-surface-2 text-muted'
                            : 'bg-surface-2 text-ink hover:bg-brand/10'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="mt-4 flex flex-col gap-3">
                <div
                  role="status"
                  className={`rounded-2xl px-4 py-3 text-sm ${
                    feedback.correct ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'
                  }`}
                >
                  <b>{feedback.correct ? '✅ Đúng rồi!' : '❌ Chưa đúng'}</b>
                  {!feedback.correct && (
                    <span className="block">Đáp án đúng: {feedback.correct_answer}</span>
                  )}
                  {feedback.explanation && <span className="block">{feedback.explanation}</span>}
                </div>
                {!feedback.correct && (
                  <AskBi
                    question={q.question}
                    childAnswer={answer}
                    correctAnswer={feedback.correct_answer}
                  />
                )}
                <button type="button" onClick={next} className={kidBtnCls}>
                  {idx + 1 < questions.length ? 'Câu tiếp →' : 'Kết thúc'}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'done' && (
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-surface p-6 text-center shadow-c-sm">
            <span className="text-6xl" aria-hidden="true">
              {score === questions.length ? '🏆' : score >= questions.length * 0.6 ? '🎉' : '💪'}
            </span>
            <p className="tabular font-display text-2xl font-bold">
              {score}/{questions.length} câu đúng
            </p>
            <p className="text-sm text-muted">
              {score === questions.length
                ? 'Con làm cẩn thận từng câu — cách làm rất tốt! Thử mức khó hơn nhé?'
                : score >= questions.length * 0.6
                  ? 'Con đã kiên trì hết phiên — mấy câu CHƯA đúng là chỗ mình sẽ học thêm.'
                  : 'Hôm nay khó ha! Con vẫn làm hết là điều đáng khen — mai mình thử lại cách khác nhé.'}
            </p>
            {!feelingSent && sessionRef.current.id && (
              <div className="flex flex-col items-center gap-2">
                <p className="text-sm font-semibold">Bài hôm nay với con thế nào?</p>
                <div className="flex gap-2" role="group" aria-label="Cảm nhận sau phiên">
                  {[['de', '😄 Dễ'], ['vua', '🙂 Vừa'], ['kho', '😖 Khó']].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => sendFeeling(key)}
                      className="min-h-11 rounded-full bg-surface-2 px-4 text-sm font-bold text-ink-2 hover:bg-brand/10"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex w-full max-w-xs gap-2">
              <button
                type="button"
                onClick={() => {
                  setIdx(0);
                  setScore(0);
                  setAnswer('');
                  setFeedback(null);
                  setStep(hasProvided ? 'playing' : 'config');
                }}
                className={`${kidBtnCls} flex-1`}
              >
                Làm lại
              </button>
              <button type="button" onClick={onExit} className={`${ghostBtnCls} flex-1`}>
                Xong
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PracticeView() {
  const { key } = useParams();
  const navigate = useNavigate();
  const { subject } = useSubject(key);
  const { user } = useAuth();
  const canUpload = !!user && (user.role !== 'child' || !!user.permissions?.child_can_upload_exam);
  return (
    <QuestionRunner
      subject={key}
      title={`📝 Luyện theo bài · ${subject?.label || key}`}
      onExit={() => navigate(`/hoc-tap/mon/${key}`)}
      uploaderPanel={canUpload ? <UploadQuestionsPanel subject={key} /> : null}
    />
  );
}
