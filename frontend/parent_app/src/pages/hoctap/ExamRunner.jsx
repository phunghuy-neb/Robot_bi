import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Mic, Square, Timer } from 'lucide-react';
import {
  submitExam,
  submitToeicSW,
  submitToeicSpeakingAudio,
  showToast,
} from '../../services/api.js';
import { EXAM_RESUME_KEY, SW_TASK_LABELS, fmtClock } from './constants.js';
import { SpeakButton, kidBtnCls, ghostBtnCls } from './shared.jsx';
import { activeChildId } from '../../app/activeChild.js';

// Runner làm đề (spec 007 US3/US8): MCQ + TOEIC S&W (Writing gõ / Speaking ghi âm thật →
// server STT, fallback transcript trình duyệt). Timer đếm ngược theo deadline tuyệt đối,
// snapshot sessionStorage để resume khi lỡ rời tab (trừ Speaking — audio không serialize được).

export default function ExamRunner({ paperData, timerMin, resumeSnap, subjectKey, listQuery, onExit }) {
  const [examData] = useState(paperData);
  const [answers, setAnswers] = useState(resumeSnap?.examAnswers || {});
  const [qIndex, setQIndex] = useState(resumeSnap?.examQIndex || 0);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [recording, setRecording] = useState(false);

  const isSW = examData.paper.subject === 'toeic_sw';
  const skill = (examData.paper.skill || 'writing').toLowerCase();
  const isSpeaking = isSW && skill === 'speaking';

  // Timer: null = theo đề, 0 = không giờ, n = phút. Resume dùng deadline đã lưu.
  const [noTimer] = useState(
    resumeSnap ? !!resumeSnap.examNoTimer : timerMin === 0,
  );
  const startTotalRef = useRef(0);
  const deadlineRef = useRef(null);
  if (startTotalRef.current === 0 && deadlineRef.current === null) {
    if (resumeSnap) {
      startTotalRef.current = resumeSnap.startTotal || 0;
      deadlineRef.current = resumeSnap.deadline || null;
    } else if (!noTimer) {
      const mins = timerMin == null ? examData.paper.duration_minutes || 30 : timerMin;
      startTotalRef.current = mins * 60;
      deadlineRef.current = Date.now() + mins * 60 * 1000;
    }
  }
  const [timeLeft, setTimeLeft] = useState(
    deadlineRef.current ? Math.max(0, Math.round((deadlineRef.current - Date.now()) / 1000)) : 0,
  );
  const timerRef = useRef(null);

  // Ghi âm Speaking: MediaRecorder (audio thật) + Web Speech (transcript xem trước).
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioBlobsRef = useRef({});

  const finishRef = useRef(() => {});
  // V2: đo giây nhìn mỗi câu (cộng dồn khi quay lại câu cũ) — chỉ dùng cho MCQ.
  const qShownAtRef = useRef(Date.now());
  const qSecondsRef = useRef({});

  const flushQuestionTime = (index) => {
    const qq = examData.questions[index];
    if (!qq) return;
    const add = (Date.now() - qShownAtRef.current) / 1000;
    qSecondsRef.current[qq.question_id] = (qSecondsRef.current[qq.question_id] || 0) + add;
    qShownAtRef.current = Date.now();
  };

  useEffect(() => {
    if (result || noTimer) return undefined;
    timerRef.current = setInterval(() => {
      const left = Math.max(0, Math.round((deadlineRef.current - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) {
        clearInterval(timerRef.current);
        finishRef.current(true);
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [result, noTimer]);

  // Snapshot resume (trừ Speaking).
  useEffect(() => {
    if (result || isSpeaking) return;
    try {
      sessionStorage.setItem(
        EXAM_RESUME_KEY,
        JSON.stringify({
          examData,
          examAnswers: answers,
          examQIndex: qIndex,
          examNoTimer: noTimer,
          startTotal: startTotalRef.current,
          deadline: deadlineRef.current,
          subjectKey,
          listQuery: listQuery || '',
        }),
      );
    } catch {
      /* storage đầy — vẫn còn nút thoát */
    }
  }, [examData, answers, qIndex, noTimer, result, isSpeaking, subjectKey, listQuery]);

  function clearSnapshot() {
    try {
      sessionStorage.removeItem(EXAM_RESUME_KEY);
    } catch {
      /* noop */
    }
  }

  function stopRecording() {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* noop */
    }
    try {
      if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
    } catch {
      /* noop */
    }
    setRecording(false);
  }

  async function startAudioCapture(questionId) {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size) audioChunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        if (audioChunksRef.current.length) {
          audioBlobsRef.current[questionId] = new Blob(audioChunksRef.current, {
            type: mr.mimeType || 'audio/webm',
          });
        }
        try {
          mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
        } catch {
          /* noop */
        }
        mediaStreamRef.current = null;
      };
      mediaRecorderRef.current = mr;
      mr.start();
      return true;
    } catch {
      return false;
    }
  }

  async function toggleRecord(questionId) {
    if (recording) {
      stopRecording();
      return;
    }
    const gotAudio = await startAudioCapture(questionId);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR && !gotAudio) {
      showToast('Trình duyệt không hỗ trợ ghi âm — hãy gõ nội dung bạn nói.');
      return;
    }
    if (SR) {
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = true;
      let finalText = answers[questionId] ? `${answers[questionId]} ` : '';
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          if (e.results[i].isFinal) finalText += `${t} `;
          else interim += t;
        }
        setAnswers((prev) => ({ ...prev, [questionId]: (finalText + interim).trim() }));
      };
      rec.onerror = () => {};
      recognitionRef.current = rec;
      rec.start();
    }
    setRecording(true);
  }

  async function finish(auto = false) {
    if (submitting) return;
    clearInterval(timerRef.current);
    stopRecording();
    setSubmitting(true);
    const timeSpent = noTimer ? 0 : Math.max(0, startTotalRef.current - timeLeft);
    let res;
    if (isSW) {
      const blobMap = audioBlobsRef.current || {};
      const recordedQids = Object.keys(blobMap);
      if (isSpeaking && recordedQids.length) {
        res = await submitToeicSpeakingAudio(examData.paper.paper_id, {
          questionIds: recordedQids,
          blobs: recordedQids.map((q) => blobMap[q]),
          timeSpentSeconds: timeSpent,
          language: 'en',
          childId: activeChildId(),
        });
        if (!res && Object.keys(answers).length) {
          res = await submitToeicSW(examData.paper.paper_id, {
            transcripts: answers,
            timeSpentSeconds: timeSpent,
            childId: activeChildId(),
          });
        }
      } else {
        res = await submitToeicSW(examData.paper.paper_id, {
          responses: isSpeaking ? {} : answers,
          transcripts: isSpeaking ? answers : {},
          timeSpentSeconds: timeSpent,
          childId: activeChildId(),
        });
      }
    } else {
      flushQuestionTime(qIndex);
      res = await submitExam(
        examData.paper.paper_id, answers, timeSpent, activeChildId(), qSecondsRef.current,
      );
    }
    setSubmitting(false);
    if (res) {
      clearSnapshot();
      setResult({ ...res, auto });
    } else {
      showToast('Nộp bài thất bại, thử lại');
    }
  }
  finishRef.current = finish;

  function exitExam() {
    if (!result && !window.confirm('Thoát đề? Bài làm hiện tại sẽ không được lưu.')) return;
    clearInterval(timerRef.current);
    stopRecording();
    clearSnapshot();
    onExit();
  }

  const questions = examData.questions;
  const total = questions.length;
  const low = !noTimer && timeLeft <= 60;

  // ── Kết quả ──
  if (result) {
    const byOrder = [...(result.review || [])].sort((a, b) => a.order_index - b.order_index);
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <div className="flex flex-col items-center gap-2 rounded-3xl bg-surface p-6 text-center shadow-c-sm">
          <span className="text-6xl" aria-hidden="true">
            {result.passed ? '🏆' : isSW ? '🗣️' : '📚'}
          </span>
          {isSW ? (
            <>
              <p className="tabular font-display text-3xl font-bold">
                ~{result.estimated_200}
                <span className="text-lg font-semibold text-muted">/200</span>
              </p>
              <p className="tabular text-sm text-muted">
                {Number(result.score).toFixed(1)}/{Number(result.max_score).toFixed(1)} điểm ·{' '}
                {result.percent}%{result.auto ? ' · hết giờ tự nộp ⏱️' : ''}
              </p>
            </>
          ) : (
            <>
              <p className="tabular font-display text-3xl font-bold">{result.percent}%</p>
              <p className="tabular text-sm text-muted">
                {result.correct_count}/{result.total_questions} câu đúng
                {result.auto ? ' · hết giờ tự nộp ⏱️' : ''}
              </p>
            </>
          )}
          <span
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              result.passed ? 'bg-ok-soft text-ok' : 'bg-err-soft text-err'
            }`}
          >
            {result.passed ? '✅ Đạt' : `❌ Chưa đạt (cần ${result.pass_percent}%)`}
          </span>
          {result.disclaimer && <p className="text-xs italic text-faint">⚠️ {result.disclaimer}</p>}
        </div>

        <ul className="flex flex-col gap-2.5">
          {byOrder.map((q, i) =>
            isSW ? (
              <li key={q.question_id} className="rounded-2xl bg-surface p-4 shadow-c-sm">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">Câu {i + 1}</span>
                  <span className="tabular text-sm font-bold text-brand">
                    {Number(q.score).toFixed(1)}/{Number(q.max_score).toFixed(1)}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-xs text-muted">
                  Bài làm: <i>{q.given || '— (bỏ trống)'}</i>
                </p>
                {q.feedback && <p className="mt-1.5 text-sm">📝 {q.feedback}</p>}
                {Array.isArray(q.tips) && q.tips.length > 0 && (
                  <ul className="mt-1.5 list-disc pl-5 text-sm">
                    {q.tips.map((t, k) => (
                      <li key={k}>{t}</li>
                    ))}
                  </ul>
                )}
              </li>
            ) : (
              <li
                key={q.question_id}
                className={`rounded-2xl border-l-4 bg-surface p-4 shadow-c-sm ${
                  q.correct === false
                    ? 'border-err'
                    : q.correct
                      ? 'border-ok'
                      : 'border-warn'
                }`}
              >
                <p className="mb-1 text-sm font-bold">
                  {q.correct === false ? '✗' : q.correct ? '✓' : '✎'} Câu {i + 1}
                </p>
                <p className="text-xs text-muted">
                  Bé chọn: <b>{q.given || '—'}</b>
                  {q.correct === false && (
                    <>
                      {' '}
                      · Đáp án: <b className="text-ok">{q.expected}</b>
                    </>
                  )}
                  {q.correct === null && (
                    <>
                      {' '}
                      · Đáp án mẫu: <b>{q.expected}</b>
                    </>
                  )}
                </p>
                {q.explanation && <p className="mt-1.5 text-sm">💡 {q.explanation}</p>}
              </li>
            ),
          )}
        </ul>

        <div className="flex gap-2">
          <button type="button" onClick={exitExam} className={`${ghostBtnCls} flex-1`}>
            📋 Đề khác
          </button>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setAnswers({});
              audioBlobsRef.current = {};
              setQIndex(0);
              if (!noTimer) {
                const mins =
                  timerMin == null || timerMin === undefined
                    ? examData.paper.duration_minutes || 30
                    : timerMin || examData.paper.duration_minutes || 30;
                startTotalRef.current = mins * 60;
                deadlineRef.current = Date.now() + mins * 60 * 1000;
                setTimeLeft(mins * 60);
              }
            }}
            className={`${kidBtnCls} flex-1`}
          >
            🔄 Làm lại
          </button>
        </div>
      </div>
    );
  }

  // ── Đang làm ──
  const q = questions[qIndex];
  const answeredCount = isSW
    ? Object.values(answers).filter((v) => (v || '').trim()).length
    : Object.keys(answers).length;
  const text = answers[q.question_id] || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3">
      {/* Thanh đề: thoát + tên + timer chip */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={exitExam}
          aria-label="Thoát đề"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface text-ink-2 shadow-c-sm hover:text-err"
        >
          <ArrowLeft size={18} />
        </button>
        <h2 className="min-w-0 flex-1 truncate font-display text-base font-bold">
          {examData.paper.title}
        </h2>
        <span
          className={`tabular flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold ${
            low ? 'bg-err-soft text-err' : 'bg-surface text-ink-2 shadow-c-sm'
          }`}
          role="timer"
          aria-label="Thời gian còn lại"
        >
          <Timer size={14} aria-hidden="true" />
          {noTimer ? 'Không giờ' : fmtClock(timeLeft)}
        </span>
      </div>

      {/* Chấm điều hướng câu */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((qq, i) => {
          const done = isSW
            ? (answers[qq.question_id] || '').trim().length > 0
            : answers[qq.question_id] != null;
          return (
            <button
              key={qq.question_id}
              type="button"
              onClick={() => {
                stopRecording();
                flushQuestionTime(qIndex);
                setQIndex(i);
              }}
              aria-label={`Câu ${i + 1}${done ? ' (đã làm)' : ''}`}
              aria-current={i === qIndex ? 'true' : undefined}
              className={`tabular flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold ${
                i === qIndex
                  ? 'bg-brand text-on-brand'
                  : done
                    ? 'bg-ok-soft text-ok'
                    : 'bg-surface-2 text-muted'
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Câu hỏi */}
      <div className="rounded-3xl bg-surface p-5 shadow-c-sm">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {isSW && (
            <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-on-brand">
              {isSpeaking ? '🗣️ Nói' : '✍️ Viết'} · {SW_TASK_LABELS[q.topic] || (isSpeaking ? 'Nói' : 'Viết')}
            </span>
          )}
          <span className="tabular text-xs text-muted">
            Câu {qIndex + 1}/{total} {q.emoji}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <p className="min-w-0 flex-1 whitespace-pre-wrap font-display text-lg font-bold">
            {q.question}
          </p>
          <SpeakButton text={q.question} lang={isSW ? 'en-US' : 'vi-VN'} />
        </div>
        {q.question_vi && <p className="mt-1 text-sm text-muted">{q.question_vi}</p>}
      </div>

      {isSW ? (
        <>
          {isSpeaking && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggleRecord(q.question_id)}
                className={`flex min-h-12 items-center gap-2 rounded-2xl px-4 font-display text-sm font-bold ${
                  recording ? 'bg-err-soft text-err' : 'bg-surface text-brand shadow-c-sm'
                }`}
              >
                {recording ? (
                  <>
                    <Square size={16} aria-hidden="true" /> Dừng ghi
                  </>
                ) : (
                  <>
                    <Mic size={16} aria-hidden="true" /> Ghi âm để nói
                  </>
                )}
              </button>
              <span className="text-xs text-muted" role="status">
                {recording ? 'Đang nghe…' : 'Hoặc gõ lời bạn nói bên dưới'}
              </span>
            </div>
          )}
          <label className="flex flex-col gap-1">
            <textarea
              value={text}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [q.question_id]: e.target.value }))}
              placeholder={
                isSpeaking ? 'Lời nói của bé (transcript) sẽ hiện ở đây…' : 'Viết bài của bé ở đây…'
              }
              aria-label="Bài làm"
              rows={isSpeaking ? 5 : 8}
              className="w-full resize-y rounded-2xl border border-line bg-surface p-3 text-[15px] outline-none focus:border-brand"
            />
            <span className="tabular self-end text-xs text-muted">{words} từ</span>
          </label>
        </>
      ) : (
        <div className="flex flex-col gap-2.5">
          {q.options.map((option) => {
            const chosen = answers[q.question_id] === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={chosen}
                onClick={() => setAnswers((prev) => ({ ...prev, [q.question_id]: option }))}
                className={`min-h-12 rounded-2xl px-4 text-left text-base font-semibold transition-colors ${
                  chosen ? 'bg-brand text-on-brand' : 'bg-surface text-ink shadow-c-sm hover:bg-brand/10'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          disabled={qIndex === 0}
          onClick={() => {
            stopRecording();
            flushQuestionTime(qIndex);
            setQIndex((i) => Math.max(0, i - 1));
          }}
          className={`${ghostBtnCls} flex-1`}
        >
          ← Trước
        </button>
        {qIndex < total - 1 ? (
          <button
            type="button"
            onClick={() => {
              stopRecording();
              flushQuestionTime(qIndex);
              setQIndex((i) => Math.min(total - 1, i + 1));
            }}
            className={`${kidBtnCls} flex-1`}
          >
            Sau →
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={() => finish(false)}
            className={`${kidBtnCls} flex-1`}
          >
            {submitting ? (isSW ? 'Bi đang chấm…' : 'Đang nộp…') : `📨 Nộp bài (${answeredCount}/${total})`}
          </button>
        )}
      </div>
    </div>
  );
}
