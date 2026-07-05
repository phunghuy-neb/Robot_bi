import { useState } from 'react';
import { getPracticeQuestions, gradePractice, showToast } from '../../services/api.js';
import SectionState from '../SectionState.jsx';
import AskBi from './AskBi.jsx';

// Bi đọc đề (TTS) qua browser SpeechSynthesis — không cần backend.
function speak(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    showToast('Trình duyệt chưa hỗ trợ đọc');
    return;
  }
  window.speechSynthesis.cancel();
  const u = new window.SpeechSynthesisUtterance(text);
  u.lang = 'vi-VN';
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

// Luyện theo bài (spec 007 US4): làm câu đơn lẻ, server chấm + giải thích NGAY sau mỗi câu.
// (US7 sẽ thêm 🔊 Bi đọc đề + "Hỏi Bi vì sao".)
export default function QuestionRunner({ subject, subjectLabel, topic, providedQuestions, onExit }) {
  const hasProvided = Array.isArray(providedQuestions) && providedQuestions.length > 0;
  const [step, setStep] = useState(hasProvided ? 'playing' : 'config'); // config | loading | playing | done
  const [count, setCount] = useState(10);
  const [questions, setQuestions] = useState(hasProvided ? providedQuestions : []);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null); // {correct, correct_answer, explanation}
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);

  async function start() {
    setStep('loading');
    const data = await getPracticeQuestions(subject, topic, count);
    const qs = data?.questions || [];
    if (!qs.length) { setStep('config'); showToast('Môn này chưa có câu luyện tập'); return; }
    setQuestions(qs); setIdx(0); setScore(0); setAnswer(''); setFeedback(null); setStep('playing');
  }

  async function submit(opt) {
    if (busy || feedback) return;
    setAnswer(opt); setBusy(true);
    const res = await gradePractice(questions[idx].question_id, opt);
    setBusy(false);
    if (res) { setFeedback(res); if (res.correct) setScore(s => s + 1); }
    else { setAnswer(''); showToast('Lỗi chấm bài, thử lại'); }
  }

  function next() {
    if (idx + 1 < questions.length) { setIdx(i => i + 1); setAnswer(''); setFeedback(null); }
    else setStep('done');
  }

  const q = questions[idx];

  return (
    <div>
      <div className="page-header">
        <button className="btn-back" onClick={onExit}>← {subjectLabel || 'Môn'}</button>
        <div className="page-title">📝 Luyện theo bài</div>
      </div>
      <div className="page-body">
        <div className="quiz-layout">
          <div className="quiz-main">
        {step === 'config' && (
          <div className="card">
            <div className="form-label">Số câu luyện</div>
            <div style={{ display: 'flex', gap: 8, margin: '8px 0 16px', flexWrap: 'wrap' }}>
              {[5, 10, 20].map(n => (
                <button key={n} className={`pill-tab${count === n ? ' active' : ''}`} onClick={() => setCount(n)}>{n} câu</button>
              ))}
            </div>
            <button className="btn-action primary" onClick={start}>🚀 Bắt đầu</button>
          </div>
        )}
        {step === 'loading' && <SectionState state="loading" loadingText="Đang tải câu hỏi..." />}
        {step === 'playing' && q && (
          <div className="exam-qcard">
            {/* Inline progress for mobile/tablet */}
            <div className="quiz-inline-progress">
              <div className="quiz-inline-label">Câu {idx + 1}/{questions.length} · Đúng {score}</div>
              <div className="quiz-inline-bar">
                <div className="quiz-inline-bar-fill" style={{ width: `${((idx) / questions.length) * 100}%` }} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
              <div className="exam-qtext" style={{ flex: 1 }}>{q.emoji ? `${q.emoji} ` : ''}{q.question}</div>
              <button className="btn-sm secondary" title="Bi đọc đề" style={{ minWidth: 44, height: 44 }} onClick={() => speak(q.question)}>🔊</button>
            </div>
            {q.question_vi && q.question_vi !== q.question && (
              <div className="exam-qsub" style={{ marginBottom: 16 }}>{q.question_vi}</div>
            )}
            <div className="exam-opts">
              {(q.options || []).map(opt => (
                <button
                  key={opt}
                  className={`exam-opt${feedback && opt === feedback.correct_answer ? ' chosen' : ''}`}
                  disabled={busy || !!feedback}
                  onClick={() => submit(opt)}
                  style={feedback && opt === answer && !feedback.correct ? { borderColor: '#ef4444', background: '#fef2f2' } : undefined}
                >
                  {opt}
                </button>
              ))}
            </div>
            {feedback && (
              <>
                <div className={`game-feedback ${feedback.correct ? 'correct' : 'wrong'}`} style={{ marginTop: 12 }}>
                  <b>{feedback.correct ? '✅ Đúng rồi!' : '❌ Chưa đúng'}</b>
                  {!feedback.correct && <span>Đáp án đúng: {feedback.correct_answer}</span>}
                  {feedback.explanation && <span>{feedback.explanation}</span>}
                </div>
                {!feedback.correct && (
                  <AskBi question={q.question} childAnswer={answer} correctAnswer={feedback.correct_answer} />
                )}
                <button className="btn-action primary" style={{ marginTop: 12 }} onClick={next}>
                  {idx + 1 < questions.length ? 'Câu tiếp →' : 'Kết thúc'}
                </button>
              </>
            )}
          </div>
        )}
        {step === 'done' && (
          <div className="learn-result-hero">
            <div className="learn-result-emoji">{score === questions.length ? '🏆' : score >= questions.length * 0.6 ? '🎉' : '💪'}</div>
            <div className="learn-result-score">{score}/{questions.length} câu đúng</div>
            <div className="learn-result-badge pass" style={{ margin: '16px 0' }}>Hoàn thành xuất sắc!</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 12 }}>
              <button className="btn-sm primary" onClick={() => { setIdx(0); setScore(0); setAnswer(''); setFeedback(null); setStep(hasProvided ? 'playing' : 'config'); }}>🔄 Làm lại</button>
              <button className="btn-sm secondary" onClick={onExit}>✓ Xong</button>
            </div>
          </div>
        )}
          </div>
          
          {/* Side panel for desktop */}
          {step === 'playing' && (
            <div className="quiz-sidebar">
              <div className="quiz-sidebar-card">
                <h4>🤖 Bi nói</h4>
                <div className="quiz-bi-msg">
                  <span className="bi-emoji">🤖</span>
                  {feedback ? (
                    feedback.correct ? 'Con làm tốt lắm! Thừa thắng xông lên nhé! 🌟' : 'Không sao cả, sai thì mình học lại là sẽ nhớ lâu hơn! 💪'
                  ) : 'Đọc kỹ đề rồi hẵng chọn đáp án con nhé! 🧐'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
