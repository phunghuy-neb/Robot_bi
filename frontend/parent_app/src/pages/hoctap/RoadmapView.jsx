import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import StateBox from '../../ui/StateBox.jsx';
import { activeChildId } from '../../app/activeChild.js';
import {
  getLearningModules,
  getLearningLesson,
  submitLearningLesson,
  getGamify,
  getMethodSettings,
  showToast,
} from '../../services/api.js';
import { SubHeader, SpeakButton, kidBtnCls, ghostBtnCls, useSubject } from './shared.jsx';

// Lộ trình học từng bước (en/math/science) — port LEARN MODE của LearningHubPage cũ sang DS v2.
// Đúng contract cũ: đáp án đúng khi option === item.question (không phân biệt hoa thường).

const MODULE_ICONS = {
  colors: '🎨', animals: '🐾', numbers: '🔢', family: '👨‍👩‍👧',
  math_shapes: '🔺', math_add: '➕', math_count: '🔢',
  sci_weather: '☀️', sci_body: '🧠', sci_plant: '🌱',
  viet_chinhta: '✍️', viet_tuvung: '🏷️', logic_quyluat: '🧩', logic_dovui: '💡',
};

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function RoadmapView() {
  const { key } = useParams();
  const { subject } = useSubject(key);

  const [view, setView] = useState('modules'); // modules | lessons | playing | result
  const [modules, setModules] = useState(null);
  const [streak, setStreak] = useState({ current: 0, total_xp: 0 });
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [lessonData, setLessonData] = useState(null);

  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [options, setOptions] = useState([]);
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [gamify, setGamify] = useState(null);
  const [masteryGate, setMasteryGate] = useState(false);

  const loadModules = useCallback(async () => {
    const data = await getLearningModules(activeChildId());
    if (data?.modules) {
      setModules(data.modules.filter((m) => (m.subject || 'en') === key));
      setStreak(data.streak || { current: 0, total_xp: 0 });
    } else {
      setModules([]);
    }
    setGamify(await getGamify(activeChildId()));
    const ms = await getMethodSettings(activeChildId());
    setMasteryGate(!!ms?.settings?.mastery_gate);
  }, [key]);

  useEffect(() => {
    setModules(null);
    loadModules();
  }, [loadModules]);

  async function openLesson(lesson) {
    const data = await getLearningLesson(lesson.lesson_id, activeChildId());
    if (!data?.items?.length) {
      showToast('Không tải được bài học');
      return;
    }
    setLessonData(data);
    setSelectedLesson(lesson);
    setQIndex(0);
    setAnswers([]);
    setFeedback(null);
    setResult(null);
    setOptions(shuffleArray(data.items[0].options));
    setView('playing');
  }

  function handleAnswer(option) {
    if (feedback) return;
    const item = lessonData.items[qIndex];
    const isCorrect = option.toLowerCase() === item.question.toLowerCase();
    setFeedback(isCorrect ? 'correct' : 'wrong');
    const newAnswers = [...answers, option];
    setAnswers(newAnswers);

    setTimeout(async () => {
      setFeedback(null);
      if (qIndex + 1 < lessonData.items.length) {
        const next = qIndex + 1;
        setQIndex(next);
        setOptions(shuffleArray(lessonData.items[next].options));
      } else {
        setSubmitting(true);
        const res = await submitLearningLesson(lessonData.lesson.lesson_id, newAnswers, activeChildId());
        setSubmitting(false);
        if (res) {
          setResult(res);
          setStreak({ current: res.streak?.current || 0, total_xp: res.streak?.total_xp || 0 });
          loadModules();
        } else {
          showToast('Nộp bài thất bại — kết quả chưa được lưu.');
          setResult(null);
        }
        setView('result');
      }
    }, 900);
  }

  const title = `🧭 Lộ trình ${subject?.label || key}`;

  // ── Kết quả bài học ──
  if (view === 'result') {
    const score = result?.score ?? answers.length; // fallback khi nộp lỗi
    const total = result?.total ?? lessonData?.items?.length ?? 0;
    const stars = result ? (score >= 5 ? 3 : score >= 4 ? 2 : score >= 3 ? 1 : 0) : 0;
    return (
      <div>
        <SubHeader onBack={() => setView('lessons')} backLabel="Các bài" title={title} />
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl bg-surface p-6 text-center shadow-c-sm">
          <span className="text-6xl" aria-hidden="true">
            {stars === 3 ? '🏆' : stars === 2 ? '🥈' : stars === 1 ? '🥉' : '💪'}
          </span>
          {result ? (
            <>
              <p className="tabular font-display text-2xl font-bold">
                {score}/{total} câu đúng
              </p>
              <p className="text-lg" aria-label={`${stars} sao`}>
                {'⭐'.repeat(stars)}
                {'☆'.repeat(3 - stars)}
              </p>
              {result.completed && (
                <p className="rounded-2xl bg-ok-soft px-4 py-2 text-sm font-bold text-ok">
                  ✅ Hoàn thành bài học! +{result.xp_earned} XP
                </p>
              )}
              <div className="kid-surface w-full rounded-2xl p-3">
                <p className="tabular font-display text-xl font-bold">🔥 {streak.current} ngày</p>
                <p className="tabular text-xs text-muted">Chuỗi ngày học · tổng {streak.total_xp} XP</p>
              </div>
            </>
          ) : (
            <p className="rounded-2xl bg-warn-soft px-4 py-2 text-sm font-medium text-warn">
              Chưa lưu được kết quả — kiểm tra mạng rồi làm lại nhé.
            </p>
          )}
          <div className="flex w-full gap-2">
            <button type="button" onClick={() => openLesson(selectedLesson)} className={`${ghostBtnCls} flex-1`}>
              🔄 Làm lại
            </button>
            <button type="button" onClick={() => setView('lessons')} className={`${kidBtnCls} flex-1`}>
              📋 Các bài khác
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Đang làm bài ──
  if (view === 'playing' && lessonData) {
    const item = lessonData.items[qIndex];
    const total = lessonData.items.length;
    const pct = Math.round((qIndex / total) * 100);
    return (
      <div>
        <SubHeader onBack={() => setView('lessons')} backLabel="Thoát bài" title={title} />
        <div className="mx-auto flex max-w-md flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="tabular shrink-0 text-sm font-bold text-muted">
              {qIndex + 1}/{total}
            </span>
          </div>

          <div
            className={`flex flex-col items-center gap-2 rounded-3xl p-6 text-center transition-colors ${
              feedback === 'correct'
                ? 'bg-ok-soft'
                : feedback === 'wrong'
                  ? 'bg-err-soft'
                  : 'bg-surface shadow-c-sm'
            }`}
          >
            <span className="text-6xl" aria-hidden="true">
              {item.emoji}
            </span>
            <div className="flex items-center gap-2">
              <p className="font-display text-3xl font-bold">{item.question}</p>
              <SpeakButton text={item.question} lang="en-US" />
            </div>
            <p className="text-base text-muted">{item.question_vi}</p>
            {feedback === 'correct' && (
              <p role="status" className="font-display text-lg font-bold text-ok">
                ✓ Đúng rồi! 🎉
              </p>
            )}
            {feedback === 'wrong' && (
              <p role="status" className="text-base font-semibold text-err">
                ✗ Sai — đáp án đúng: <b>{item.question}</b>
              </p>
            )}
          </div>

          {submitting ? (
            <StateBox state="loading" loadingText="Bi đang chấm bài…" />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {options.map((option) => {
                const isRight = option.toLowerCase() === item.question.toLowerCase();
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleAnswer(option)}
                    disabled={!!feedback}
                    className={`min-h-16 rounded-3xl px-3 font-display text-lg font-bold transition-all ${
                      feedback && isRight
                        ? 'bg-ok-soft text-ok'
                        : feedback
                          ? 'bg-surface-2 text-muted opacity-60'
                          : 'bg-surface text-ink shadow-clay active:translate-y-[3px] active:shadow-clay-pressed'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Danh sách bài của 1 module ──
  if (view === 'lessons' && selectedModule) {
    const icon = MODULE_ICONS[selectedModule.module] || '📚';
    return (
      <div>
        <SubHeader
          onBack={() => setView('modules')}
          backLabel="Lộ trình"
          title={`${icon} ${selectedModule.label}`}
        />
        <div className="mx-auto flex max-w-md flex-col gap-4">
          <div className="flex justify-center gap-8 rounded-3xl bg-surface p-4 text-center shadow-c-sm">
            <div>
              <p className="tabular font-display text-2xl font-bold text-brand">
                {selectedModule.completed_lessons}/{selectedModule.total_lessons}
              </p>
              <p className="text-xs text-muted">Bài hoàn thành</p>
            </div>
            <div>
              <p className="tabular font-display text-2xl font-bold text-brand">
                {selectedModule.module_xp}
              </p>
              <p className="text-xs text-muted">XP</p>
            </div>
          </div>
          <ul className="flex flex-col gap-2.5">
            {selectedModule.lessons.map((lesson, i) => {
              // Mastery gate (V1 cách học): khóa bài sau bài đầu tiên chưa hoàn thành.
              const firstIncomplete = selectedModule.lessons.findIndex((l) => !l.completed);
              const locked = masteryGate && firstIncomplete >= 0 && i > firstIncomplete;
              return (
              <li key={lesson.lesson_id}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() =>
                    locked
                      ? showToast('Hoàn thành bài trước đã nhé — chế độ học chắc từng bài 🔒')
                      : openLesson(lesson)
                  }
                  className={`flex min-h-14 w-full items-center gap-3 rounded-3xl p-3.5 text-left shadow-c-sm transition-transform hover:-translate-y-0.5 ${
                    lesson.completed ? 'bg-ok-soft' : 'bg-surface'
                  } ${locked ? 'opacity-60' : ''}`}
                >
                  <span className="text-2xl" aria-hidden="true">
                    {lesson.completed ? '✅' : locked ? '🔒' : '⭐'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-bold">Bài {i + 1}</span>
                    <span className="block text-xs text-muted">
                      {lesson.completed ? 'Hoàn thành — làm lại được nhé' : '5 câu hỏi · 10 XP'}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    {locked ? '🔒' : '▶'}
                  </span>
                </button>
              </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  }

  // ── Lưới module (mặc định) ──
  return (
    <div>
      <SubHeader backTo={`/hoc-tap/mon/${key}`} backLabel={subject?.label || 'Môn'} title={title} />

      <div className="kid-surface mb-4 flex flex-wrap items-center justify-around gap-3 rounded-3xl p-4 text-center">
        <div>
          <p className="tabular font-display text-2xl font-bold">🔥 {streak.current}</p>
          <p className="text-xs text-muted">Chuỗi ngày học</p>
        </div>
        <div>
          <p className="tabular font-display text-2xl font-bold">⭐ {streak.total_xp}</p>
          <p className="text-xs text-muted">Tổng XP</p>
        </div>
        {gamify && (
          <>
            <div className="min-w-36">
              <p className="tabular text-sm font-bold">
                {gamify.goal_met ? '🎉 Đạt mục tiêu!' : `⚡ ${gamify.xp_today}/${gamify.daily_goal_xp} XP`}
              </p>
              <div
                className="mt-1 h-2 overflow-hidden rounded-full bg-surface"
                role="img"
                aria-label={`Mục tiêu hôm nay: ${gamify.xp_today} trên ${gamify.daily_goal_xp} XP`}
              >
                <div
                  className={`h-full rounded-full ${gamify.goal_met ? 'bg-ok' : 'bg-brand'}`}
                  style={{ width: `${Math.min(100, Math.round((gamify.xp_today / Math.max(1, gamify.daily_goal_xp)) * 100))}%` }}
                />
              </div>
              <p className="mt-0.5 text-[11px] text-muted">Mục tiêu hôm nay</p>
            </div>
            <div>
              <p className="tabular font-display text-2xl font-bold">🧊 {gamify.freeze_count}</p>
              <p className="text-xs text-muted">Vé giữ chuỗi</p>
            </div>
            {gamify.badges?.length > 0 && (
              <div>
                <p className="tabular font-display text-2xl font-bold">🏅 {gamify.badges.length}</p>
                <p className="text-xs text-muted">Huy hiệu</p>
              </div>
            )}
          </>
        )}
      </div>

      {modules === null ? (
        <StateBox state="loading" loadingText="Đang tải lộ trình…" />
      ) : modules.length === 0 ? (
        <StateBox state="empty" emptyText="Chưa có bài học nào cho môn này." emptyIcon="🧭" />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {modules.map((mod) => {
            const icon = MODULE_ICONS[mod.module] || '📚';
            const pct = mod.total_lessons
              ? Math.round((mod.completed_lessons / mod.total_lessons) * 100)
              : 0;
            return (
              <button
                key={mod.module}
                type="button"
                onClick={() => {
                  setSelectedModule(mod);
                  setView('lessons');
                }}
                className="flex flex-col items-center gap-1.5 rounded-3xl bg-surface p-4 text-center shadow-c-sm transition-transform hover:-translate-y-0.5"
              >
                <span className="text-4xl" aria-hidden="true">
                  {icon}
                </span>
                <span className="font-display text-sm font-bold leading-tight">{mod.label}</span>
                <span className="text-xs text-muted">{mod.label_vi}</span>
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                </span>
                <span className="tabular text-[11px] text-faint">
                  {mod.completed_lessons}/{mod.total_lessons} bài · {mod.module_xp} XP
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
