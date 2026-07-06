import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Clapperboard,
  Radio,
  Music,
  Gamepad2,
  BookOpen,
  Search,
  Play,
  SkipBack,
  SkipForward,
  Shuffle,
  Square,
  Volume2,
  ExternalLink,
  Plus,
  Trash2,
  Moon,
  X,
} from 'lucide-react';
import {
  getVideoLessons,
  getMyYoutubeChannels,
  addMyYoutubeChannel,
  removeMyYoutubeChannel,
  getRadioChannels,
  getMusicPlaylist,
  playMusicTrack,
  musicCommand,
  setMusicVolume,
  getInteractiveGames,
  startWordQuiz,
  getWordQuizQuestion,
  answerWordQuiz,
  endWordQuiz,
  startVoiceQuiz,
  getVoiceQuizRiddle,
  answerVoiceQuiz,
  getGameScores,
  getStories,
  tellStory,
  getBedtimeStory,
  knowledgeQuery,
  showToast,
} from '../services/api.js';
import { useAuth } from '../app/auth.jsx';
import StateBox from '../ui/StateBox.jsx';

// Trang KHÁM PHÁ (route /kham-pha) — MOOD TRẺ EM: kid-surface, radius lớn, Baloo 2, nút clay.
// Toàn bộ dữ liệu thật qua api.js; danh sách rỗng → StateBox empty (backend trả list rỗng
// khi admin/phụ huynh chưa duyệt nội dung — không phân biệt được lỗi mạng nên hiển thị empty).

const inputCls =
  'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand';

// Nút mood bé: clay 3D (DS v2 mục 5/7), lún xuống khi bấm.
const kidBtnCls =
  'flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-brand px-4 font-display text-sm font-bold text-on-brand shadow-clay transition-all active:translate-y-[3px] active:shadow-clay-pressed disabled:opacity-60';

function SectionCard({ id, icon: Icon, title, extra, children, refProp }) {
  return (
    <section id={id} ref={refProp} className="scroll-mt-20 rounded-3xl bg-surface p-5 shadow-c-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <Icon size={20} aria-hidden="true" />
          </span>
          {title}
        </h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function MediaRow({ icon, title, meta, actionLabel, onAction, actionDisabled }) {
  return (
    <li className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-surface-2 text-xl">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{title}</span>
        {meta && <span className="block truncate text-xs text-muted">{meta}</span>}
      </span>
      <button
        type="button"
        onClick={onAction}
        disabled={actionDisabled}
        className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl bg-brand/10 px-3 text-sm font-bold text-brand hover:bg-brand hover:text-on-brand disabled:opacity-60"
      >
        {actionLabel}
      </button>
    </li>
  );
}

// ————— Video học + kênh YouTube gia đình —————

function VideoSection({ canManage, refProp }) {
  const [videos, setVideos] = useState(null); // null = loading
  const [manageOpen, setManageOpen] = useState(false);
  const [channels, setChannels] = useState(null);
  const [ytAvailable, setYtAvailable] = useState(true);
  const [form, setForm] = useState({ channel_id: '', label: '' });
  const [busy, setBusy] = useState(false);

  const loadVideos = useCallback(async () => {
    setVideos(null);
    setVideos((await getVideoLessons()) || []);
  }, []);

  const loadChannels = useCallback(async () => {
    const data = await getMyYoutubeChannels();
    setChannels(data?.channels || []);
    setYtAvailable(data?.available !== false);
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  useEffect(() => {
    if (manageOpen && channels === null) loadChannels();
  }, [manageOpen, channels, loadChannels]);

  async function onAddChannel(e) {
    e.preventDefault();
    const cid = form.channel_id.trim();
    if (!cid.startsWith('UC') || cid.length < 10) {
      showToast('Channel ID phải bắt đầu bằng UC… (mở kênh → Share → Copy channel ID)');
      return;
    }
    setBusy(true);
    const res = await addMyYoutubeChannel({
      channel_id: cid,
      label: form.label.trim(),
      language: 'vi',
      age_min: 5,
      age_max: 12,
      tags: [],
    });
    setBusy(false);
    if (res?.ok) {
      showToast('Đã thêm kênh vào danh sách gia đình');
      setForm({ channel_id: '', label: '' });
      loadChannels();
      loadVideos();
    } else {
      showToast('Thêm kênh thất bại — kiểm tra lại Channel ID');
    }
  }

  async function onRemoveChannel(ch) {
    if (!window.confirm(`Bỏ kênh "${ch.label || ch.channel_id}" khỏi danh sách?`)) return;
    setBusy(true);
    const res = await removeMyYoutubeChannel(ch.channel_id);
    setBusy(false);
    if (res?.ok) {
      showToast('Đã bỏ kênh');
      loadChannels();
      loadVideos();
    } else {
      showToast('Bỏ kênh thất bại');
    }
  }

  return (
    <SectionCard
      id="video"
      refProp={refProp}
      icon={Clapperboard}
      title="🎬 Video học"
      extra={
        canManage && (
          <button
            type="button"
            onClick={() => setManageOpen((v) => !v)}
            className="flex min-h-11 items-center gap-1.5 rounded-xl bg-surface-2 px-3 text-sm font-semibold text-ink-2 hover:bg-brand/10"
          >
            {manageOpen ? 'Thu gọn' : 'Kênh YouTube gia đình'}
          </button>
        )
      }
    >
      {canManage && manageOpen && (
        <div className="mb-4 rounded-2xl bg-surface-2 p-4">
          <p className="mb-3 text-xs text-muted">
            Chỉ video từ kênh <b>bố mẹ đã duyệt</b> mới hiện với bé. Lấy Channel ID (UC…): mở kênh
            → Share channel → Copy channel ID.
          </p>
          {!ytAvailable && (
            <p className="mb-3 rounded-xl bg-warn-soft px-3 py-2 text-xs font-medium text-warn">
              Chưa bật YouTube API (cần YOUTUBE_API_KEY phía Admin). Vẫn thêm kênh trước được —
              video sẽ hiện khi bật.
            </p>
          )}
          {channels === null ? (
            <StateBox state="loading" loadingText="Đang tải kênh…" />
          ) : channels.length === 0 ? (
            <StateBox state="empty" emptyText="Chưa có kênh nào được duyệt." emptyIcon="📺" />
          ) : (
            <ul className="mb-3 flex flex-col">
              {channels.map((ch) => (
                <li
                  key={ch.channel_id}
                  className="flex items-center gap-3 border-b border-line py-2 last:border-0"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {ch.label || ch.channel_id}
                    </span>
                    <span className="block truncate text-xs text-muted">{ch.channel_id}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveChannel(ch)}
                    disabled={busy}
                    aria-label={`Bỏ kênh ${ch.label || ch.channel_id}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-err-soft hover:text-err disabled:opacity-60"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={onAddChannel} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              type="text"
              value={form.channel_id}
              onChange={(e) => setForm((f) => ({ ...f, channel_id: e.target.value }))}
              placeholder="Channel ID (UC…)"
              aria-label="Channel ID"
              required
              className={inputCls}
            />
            <input
              type="text"
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              placeholder="Tên hiển thị (VD: POPS Kids)"
              aria-label="Tên hiển thị kênh"
              className={inputCls}
            />
            <button type="submit" disabled={busy} className={kidBtnCls}>
              <Plus size={16} aria-hidden="true" /> Thêm
            </button>
          </form>
        </div>
      )}

      {videos === null ? (
        <StateBox state="loading" loadingText="Đang tải video…" />
      ) : videos.length === 0 ? (
        <StateBox
          state="empty"
          emptyText="Chưa có video nào — bố mẹ thêm kênh YouTube tin tưởng để bé xem nhé."
          emptyIcon="🎬"
        />
      ) : (
        <ul className="flex flex-col">
          {videos.map((v) => (
            <MediaRow
              key={v.id}
              icon={
                typeof v.thumbnail === 'string' && v.thumbnail.startsWith('http') ? (
                  <img src={v.thumbnail} alt="" className="h-full w-full object-cover" />
                ) : (
                  v.thumbnail || '🎬'
                )
              }
              title={v.title}
              meta={[v.subject, v.age ? `${v.age} tuổi` : ''].filter(Boolean).join(' · ')}
              actionLabel={
                <>
                  <ExternalLink size={14} aria-hidden="true" /> Xem
                </>
              }
              actionDisabled={!canManage}
              onAction={() => {
                // Tài khoản con không được mở web ngoài — chỉ bố mẹ mở tab YouTube.
                if (!canManage) {
                  showToast('Video mở trên web — nhờ bố mẹ mở giúp bé nhé 🙏');
                  return;
                }
                if (v.url) window.open(v.url, '_blank', 'noopener');
                else showToast('Video này chưa có URL');
              }}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// ————— Nhạc trên robot + Radio —————

const PLAYLIST_TABS = [
  ['vietnamese', '🇻🇳 Nhạc Việt'],
  ['english', '🇬🇧 Tiếng Anh'],
  ['lullabies', '🌙 Ru ngủ'],
];

function MusicRadioSection({ canManage, refProp }) {
  const [cat, setCat] = useState('vietnamese');
  const [tracks, setTracks] = useState(null);
  const [radio, setRadio] = useState(null);
  const [nowPlaying, setNowPlaying] = useState(null);
  const [volume, setVolume] = useState(60);

  const loadTracks = useCallback(async (c) => {
    setTracks(null);
    setTracks((await getMusicPlaylist(c)) || []);
  }, []);

  useEffect(() => {
    loadTracks(cat);
  }, [cat, loadTracks]);

  useEffect(() => {
    (async () => setRadio((await getRadioChannels()) || []))();
  }, []);

  async function onPlayTrack(t) {
    setNowPlaying(t);
    const res = await playMusicTrack(t.id, cat);
    if (!res) {
      setNowPlaying(null);
      showToast('Không phát được — robot có đang bật không?');
    }
  }

  async function onCmd(cmd) {
    const res = await musicCommand(cmd);
    if (!res) showToast('Không gửi được lệnh tới robot');
    if (cmd === 'stop') setNowPlaying(null);
  }

  return (
    <SectionCard id="nhac" refProp={refProp} icon={Music} title="🎵 Nhạc & Radio">
      {/* Player — nhạc phát trên loa robot */}
      <div className="kid-surface mb-4 rounded-2xl p-4">
        <p className="text-xs font-semibold text-muted">Đang phát trên robot Bi</p>
        <p className="truncate font-display text-lg font-bold">
          {nowPlaying ? nowPlaying.title : 'Chọn một bài bên dưới nhé!'}
        </p>
        {nowPlaying?.artist && <p className="truncate text-sm text-muted">{nowPlaying.artist}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onCmd('previous')} aria-label="Bài trước"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-ink-2 shadow-c-sm hover:text-brand">
            <SkipBack size={18} />
          </button>
          <button type="button" onClick={() => onCmd('stop')} aria-label="Dừng nhạc"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-ink-2 shadow-c-sm hover:text-err">
            <Square size={18} />
          </button>
          <button type="button" onClick={() => onCmd('next')} aria-label="Bài tiếp"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-ink-2 shadow-c-sm hover:text-brand">
            <SkipForward size={18} />
          </button>
          <button type="button" onClick={() => onCmd('shuffle')} aria-label="Phát ngẫu nhiên"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-ink-2 shadow-c-sm hover:text-brand">
            <Shuffle size={18} />
          </button>
          <label className="flex min-w-32 flex-1 items-center gap-2">
            <Volume2 size={18} aria-hidden="true" className="shrink-0 text-muted" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              aria-label="Âm lượng"
              onChange={(e) => setVolume(Number(e.target.value))}
              onMouseUp={() => setMusicVolume(volume)}
              onTouchEnd={() => setMusicVolume(volume)}
              className="min-h-11 w-full accent-[var(--brand)]"
            />
          </label>
        </div>
      </div>

      {/* Playlist */}
      <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Chọn danh sách nhạc">
        {PLAYLIST_TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={cat === key}
            onClick={() => setCat(key)}
            className={`min-h-11 rounded-full px-4 text-sm font-bold ${
              cat === key ? 'bg-brand text-on-brand' : 'bg-surface-2 text-ink-2 hover:bg-brand/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tracks === null ? (
        <StateBox state="loading" loadingText="Đang tải danh sách nhạc…" />
      ) : tracks.length === 0 ? (
        <StateBox state="empty" emptyText="Danh sách này chưa có bài hát." emptyIcon="🎵" />
      ) : (
        <ul className="mb-4 flex flex-col">
          {tracks.map((t, i) => (
            <MediaRow
              key={t.id || i}
              icon={t.icon || '🎵'}
              title={t.title}
              meta={t.artist}
              actionLabel={
                <>
                  <Play size={14} aria-hidden="true" /> Phát
                </>
              }
              onAction={() => onPlayTrack(t)}
            />
          ))}
        </ul>
      )}

      {/* Radio */}
      <h3 className="mb-1 flex items-center gap-2 font-display text-base font-bold">
        <Radio size={18} aria-hidden="true" className="text-brand" /> Kênh radio
      </h3>
      {radio === null ? (
        <StateBox state="loading" loadingText="Đang tải kênh radio…" />
      ) : radio.length === 0 ? (
        <StateBox state="empty" emptyText="Chưa có kênh radio nào được duyệt." emptyIcon="📻" />
      ) : (
        <ul className="flex flex-col">
          {radio.map((ch) => (
            <MediaRow
              key={ch.id}
              icon={ch.icon || '📻'}
              title={ch.name}
              meta={ch.genre}
              actionLabel={
                <>
                  <Play size={14} aria-hidden="true" /> Nghe
                </>
              }
              actionDisabled={!canManage}
              onAction={() => {
                // Tài khoản con không được mở web ngoài.
                if (!canManage) {
                  showToast('Kênh radio mở trên web — nhờ bố mẹ mở giúp bé nhé 🙏');
                  return;
                }
                if (ch.url) window.open(ch.url, '_blank', 'noopener');
                else showToast('Kênh này chưa có URL');
              }}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// ————— Trò chơi: Word Quiz (modal, chọn đáp án) + Voice Quiz (gõ đáp án) —————

function gameMode(game) {
  const hay = [game?.url, game?.name, game?.description, ...(game?.tags || [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  if (hay.includes('voice-quiz') || hay.includes('voice')) return 'voice';
  if (hay.includes('word-quiz') || hay.includes('word') || hay.includes('vocabulary')) return 'word';
  if (/^https?:\/\//i.test(game?.url || '')) return 'external';
  return 'unknown';
}

function GameModal({ game, mode, onClose }) {
  const [busy, setBusy] = useState(false);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [summary, setSummary] = useState(null);
  const [difficulty, setDifficulty] = useState('easy');
  const [bestScore, setBestScore] = useState(null);
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (mode === 'word') {
      getGameScores().then((s) => setBestScore(s?.word_quiz?.[0]?.score ?? null));
    }
  }, [mode]);

  async function loadQuestion() {
    setBusy(true);
    setFeedback(null);
    setAnswer('');
    const q = mode === 'voice' ? await getVoiceQuizRiddle() : await getWordQuizQuestion();
    setQuestion(q || null);
    setBusy(false);
  }

  async function start() {
    setSummary(null);
    setFeedback(null);
    setBusy(true);
    const started = mode === 'voice' ? await startVoiceQuiz() : await startWordQuiz(difficulty);
    setBusy(false);
    if (!started) {
      showToast('Không mở được trò chơi — thử lại nhé');
      return;
    }
    await loadQuestion();
  }

  async function submit(ans = answer) {
    if (!ans || busy || feedback) return;
    setBusy(true);
    const result = mode === 'voice' ? await answerVoiceQuiz(ans) : await answerWordQuiz(ans);
    setFeedback(result || { correct: false, score: 0 });
    setBusy(false);
  }

  async function finish() {
    setBusy(true);
    const s = mode === 'word' ? await endWordQuiz() : { done: true };
    setSummary(s || { done: true });
    setQuestion(null);
    setFeedback(null);
    setBusy(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={game.name}
        className="flex max-h-[85dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-3xl bg-overlay p-5 shadow-c-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-brand">
              {mode === 'voice' ? 'Voice Quiz — gõ đáp án' : 'Word Quiz'}
            </p>
            <h2 className="truncate font-display text-xl font-bold">{game.name}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng trò chơi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface-2"
          >
            <X size={20} />
          </button>
        </div>

        {summary ? (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <div className="tabular font-display text-5xl font-bold text-brand">
              {summary.total_score ?? feedback?.score ?? 0}
            </div>
            <div className="text-sm text-muted">điểm</div>
            {summary.questions_answered != null && (
              <p className="tabular text-sm text-ink-2">
                Đúng {summary.correct || 0} · Sai {summary.incorrect || 0} ·{' '}
                {summary.questions_answered || 0} câu
              </p>
            )}
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={start} disabled={busy} className={kidBtnCls}>
                Chơi lại
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 rounded-2xl bg-surface-2 px-4 text-sm font-semibold text-ink-2"
              >
                Đóng
              </button>
            </div>
          </div>
        ) : !question ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-ink-2">
              {game.description || 'Mở một phiên chơi ngắn, trả lời ngay trong ứng dụng.'}
            </p>
            {mode === 'word' && (
              <div className="flex gap-2" role="group" aria-label="Chọn độ khó">
                {[
                  ['easy', 'Dễ'],
                  ['medium', 'Vừa'],
                ].map(([lv, label]) => (
                  <button
                    key={lv}
                    type="button"
                    aria-pressed={difficulty === lv}
                    onClick={() => setDifficulty(lv)}
                    className={`min-h-11 rounded-full px-4 text-sm font-bold ${
                      difficulty === lv ? 'bg-brand text-on-brand' : 'bg-surface-2 text-ink-2'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {bestScore != null && (
              <p className="tabular text-xs text-muted">Điểm cao gần đây: {bestScore}</p>
            )}
            <button type="button" onClick={start} disabled={busy} className={kidBtnCls}>
              {busy ? 'Đang mở…' : 'Bắt đầu 🚀'}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="rounded-2xl bg-surface-2 px-4 py-3 font-display text-lg font-bold">
              {mode === 'voice'
                ? question.riddle_text || 'Câu đố'
                : question.question_text || question.question || 'Câu hỏi'}
            </p>
            {mode === 'voice' && question.hint && (
              <p className="text-sm text-muted">💡 Gợi ý: {question.hint}</p>
            )}

            {mode === 'word' ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {(question.options || []).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswer(opt);
                      submit(opt);
                    }}
                    disabled={busy || !!feedback}
                    aria-pressed={answer === opt}
                    className={`min-h-12 rounded-2xl px-4 text-sm font-bold transition-colors disabled:opacity-70 ${
                      answer === opt
                        ? 'bg-brand text-on-brand'
                        : 'bg-surface-2 text-ink hover:bg-brand/10'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Gõ câu trả lời của bé…"
                  aria-label="Câu trả lời"
                  disabled={busy || !!feedback}
                  className={inputCls}
                />
                <button
                  type="submit"
                  disabled={busy || !answer.trim() || !!feedback}
                  className={kidBtnCls}
                >
                  Trả lời
                </button>
              </form>
            )}

            {feedback && (
              <div
                role="status"
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
                  feedback.correct ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'
                }`}
              >
                {feedback.correct ? '🎉 Đúng rồi!' : '💪 Chưa đúng, cố lên!'}{' '}
                <span className="font-normal">
                  {feedback.explanation || `Điểm: ${feedback.score || 0}`}
                </span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={loadQuestion}
                disabled={busy || !feedback}
                className="min-h-11 flex-1 rounded-2xl bg-surface-2 px-4 text-sm font-bold text-ink-2 disabled:opacity-60"
              >
                Câu tiếp →
              </button>
              <button type="button" onClick={finish} disabled={busy} className={`${kidBtnCls} flex-1`}>
                Kết thúc
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function GamesSection({ canManage, refProp }) {
  const [games, setGames] = useState(null);
  const [modal, setModal] = useState(null); // {game, mode}

  useEffect(() => {
    (async () => setGames((await getInteractiveGames()) || []))();
  }, []);

  function open(game) {
    const mode = gameMode(game);
    if (mode === 'external') {
      // Tài khoản con không được mở web ngoài.
      if (!canManage) {
        showToast('Trò chơi này mở trên web — nhờ bố mẹ mở giúp bé nhé 🙏');
        return;
      }
      window.open(game.url, '_blank', 'noopener');
      return;
    }
    if (mode === 'unknown') {
      showToast('Trò chơi này chưa được cấu hình — nhờ Admin kiểm tra URL');
      return;
    }
    setModal({ game, mode });
  }

  return (
    <SectionCard id="tro-choi" refProp={refProp} icon={Gamepad2} title="🎮 Trò chơi">
      {games === null ? (
        <StateBox state="loading" loadingText="Đang tải trò chơi…" />
      ) : games.length === 0 ? (
        <StateBox state="empty" emptyText="Chưa có trò chơi nào." emptyIcon="🎮" />
      ) : (
        <ul className="flex flex-col">
          {games.map((g) => {
            const mode = gameMode(g);
            return (
              <MediaRow
                key={g.id}
                icon={g.icon || '🎮'}
                title={g.name}
                meta={[g.description, g.age ? `${g.age} tuổi` : ''].filter(Boolean).join(' · ')}
                actionLabel={
                  mode === 'external' ? 'Mở' : mode === 'voice' ? 'Chơi gõ đáp án' : 'Chơi ngay'
                }
                actionDisabled={mode === 'external' && !canManage}
                onAction={() => open(g)}
              />
            );
          })}
        </ul>
      )}
      {modal && <GameModal game={modal.game} mode={modal.mode} onClose={() => setModal(null)} />}
    </SectionCard>
  );
}

// ————— Truyện kể —————

function StorySection({ refProp }) {
  const [stories, setStories] = useState(null);
  const [reading, setReading] = useState(null); // {title, content, moral}
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setStories(null);
    setStories((await getStories()) || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function openStory(s) {
    setBusyId(s.id);
    const data = await tellStory({ storyId: s.id });
    setBusyId(null);
    if (data?.content) setReading(data);
    else showToast('Không mở được truyện này');
  }

  async function openBedtime() {
    setBusyId('bedtime');
    const data = await getBedtimeStory();
    setBusyId(null);
    if (data?.content) setReading(data);
    else showToast('Chưa có truyện giờ ngủ');
  }

  return (
    <SectionCard
      id="truyen"
      refProp={refProp}
      icon={BookOpen}
      title="📖 Truyện của Bi"
      extra={
        <button
          type="button"
          onClick={openBedtime}
          disabled={busyId === 'bedtime'}
          className="flex min-h-11 items-center gap-1.5 rounded-xl bg-surface-2 px-3 text-sm font-semibold text-ink-2 hover:bg-brand/10 disabled:opacity-60"
        >
          <Moon size={16} aria-hidden="true" /> Truyện giờ ngủ
        </button>
      }
    >
      {stories === null ? (
        <StateBox state="loading" loadingText="Đang tải truyện…" />
      ) : stories.length === 0 ? (
        <StateBox state="empty" emptyText="Chưa có truyện nào trong kho." emptyIcon="📖" />
      ) : (
        <ul className="flex flex-col">
          {stories.map((s) => (
            <MediaRow
              key={s.id}
              icon="📖"
              title={s.title}
              meta={[
                s.category,
                s.duration_min ? `${s.duration_min} phút` : '',
                s.age_min != null && s.age_max != null ? `${s.age_min}–${s.age_max} tuổi` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
              actionLabel={busyId === s.id ? 'Đang mở…' : 'Đọc'}
              actionDisabled={busyId === s.id}
              onAction={() => openStory(s)}
            />
          ))}
        </ul>
      )}

      {reading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={(e) => e.target === e.currentTarget && setReading(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={reading.title || 'Truyện'}
            className="flex max-h-[85dvh] w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-3xl bg-overlay p-5 shadow-c-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-xl font-bold">{reading.title || 'Truyện của Bi'}</h2>
              <button
                type="button"
                onClick={() => setReading(null)}
                aria-label="Đóng truyện"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface-2"
              >
                <X size={20} />
              </button>
            </div>
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink">
              {reading.content}
            </p>
            {reading.moral && (
              <p className="rounded-2xl bg-ok-soft px-4 py-3 text-sm font-semibold text-ok">
                🌱 Bài học: {reading.moral}
              </p>
            )}
          </div>
        </div>
      )}
    </SectionCard>
  );
}

// ————— Tri thức (knowledge_router — nguồn an toàn cho trẻ) —————

const KNOW_CATS = [
  { key: 'dictionary', label: '📖 Từ điển', input: 'Nhập từ tiếng Anh…', params: (v) => ({ word: v, lang: 'en' }) },
  { key: 'wiki', label: '🌐 Wikipedia', input: 'Chủ đề muốn tra…', params: (v) => ({ q: v, lang: 'vi' }) },
  { key: 'weather', label: '⛅ Thời tiết', input: 'Tên thành phố…', params: (v) => ({ city: v }) },
  { key: 'pokemon', label: '🔴 Pokémon', input: 'Tên Pokémon (pikachu…)', params: (v) => ({ name: v.toLowerCase() }) },
  { key: 'animal-fact', label: '🐱 Động vật', input: 'cat hoặc dog (bỏ trống = mèo)', optional: true, params: (v) => ({ kind: (v || 'cat').toLowerCase() }) },
  { key: 'fun-fact', label: '💡 Điều thú vị', input: null, params: () => ({}) },
  { key: 'jokes', label: '😄 Truyện cười', input: null, params: () => ({ type: 'single' }) },
  { key: 'apod', label: '🌌 Ảnh NASA', input: null, params: () => ({}) },
];

function renderKnowledge(key, d, canExternal = true) {
  switch (key) {
    case 'dictionary':
      if (!d?.word) return null;
      return (
        <div>
          <h3 className="font-display text-lg font-bold">
            {d.word} {d.phonetic && <span className="font-normal text-muted">{d.phonetic}</span>}
          </h3>
          {(d.meanings || []).slice(0, 4).map((m, i) => (
            <p key={i} className="mt-1 text-sm">
              <em className="text-brand">{m.partOfSpeech}</em>:{' '}
              {(m.definitions || m.defs || [])[0]?.definition || m.definition || ''}
            </p>
          ))}
        </div>
      );
    case 'wiki':
      if (!d?.title) return null;
      return (
        <div className="flex gap-3">
          {d.thumbnail && (
            <img src={d.thumbnail} alt="" className="h-18 w-18 shrink-0 rounded-xl object-cover" />
          )}
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold">{d.title}</h3>
            <p className="text-sm">{d.extract}</p>
            {/* Link web ngoài chỉ hiện với bố mẹ — tài khoản con không có lối ra web. */}
            {d.url && canExternal && (
              <a href={d.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand">
                Đọc thêm →
              </a>
            )}
          </div>
        </div>
      );
    case 'weather':
      if (d?.temperature_c == null) return null;
      return (
        <div>
          <h3 className="font-display text-lg font-bold">
            {d.city}
            {d.country ? `, ${d.country}` : ''}
          </h3>
          <p className="tabular font-display text-3xl font-bold">{d.temperature_c}°C</p>
          <p className="text-sm text-muted">Gió {d.windspeed_kmh} km/h</p>
        </div>
      );
    case 'pokemon':
      if (!d?.name) return null;
      return (
        <div className="flex items-center gap-3">
          {d.sprite && <img src={d.sprite} alt={d.name} className="h-20 w-20" />}
          <div>
            <h3 className="font-display text-lg font-bold capitalize">
              {d.name} <span className="font-normal text-muted">#{d.id}</span>
            </h3>
            <p className="text-sm">Hệ: {(d.types || []).join(', ')}</p>
          </div>
        </div>
      );
    case 'animal-fact':
      if (!d?.fact) return null;
      return (
        <div className="flex gap-3">
          {d.image && (
            <img src={d.image} alt="" className="h-18 w-18 shrink-0 rounded-xl object-cover" />
          )}
          <p className="text-sm">{d.fact}</p>
        </div>
      );
    case 'fun-fact':
      return d?.fact ? <p className="text-sm">{d.fact}</p> : null;
    case 'jokes':
      return d?.joke ? <p className="text-sm">{d.joke}</p> : null;
    case 'apod':
      if (!d?.title) return null;
      return (
        <div>
          <h3 className="font-display text-lg font-bold">
            {d.title} <span className="text-sm font-normal text-muted">{d.date}</span>
          </h3>
          {d.media_type === 'image' && d.url && (
            <img src={d.url} alt={d.title} className="my-2 max-w-full rounded-2xl" />
          )}
          <p className="text-sm">{d.explanation}</p>
        </div>
      );
    default:
      return null;
  }
}

function KnowledgeSection({ canManage, refProp }) {
  const [catKey, setCatKey] = useState('dictionary');
  const [val, setVal] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // {key, data}
  const [error, setError] = useState('');

  const cat = KNOW_CATS.find((c) => c.key === catKey);

  async function run(e) {
    e?.preventDefault?.();
    if (cat.input && !cat.optional && !val.trim()) {
      setError('Hãy nhập nội dung cần tra nhé.');
      return;
    }
    setBusy(true);
    setError('');
    setResult(null);
    const data = await knowledgeQuery(cat.key, cat.params(val.trim()));
    setBusy(false);
    if (!data || data.ok === false) {
      setError('Không tìm thấy hoặc nguồn tạm lỗi — thử lại nhé.');
      return;
    }
    if (!renderKnowledge(cat.key, data)) {
      setError('Không có dữ liệu phù hợp.');
      return;
    }
    setResult({ key: cat.key, data });
  }

  return (
    <SectionCard id="tri-thuc" refProp={refProp} icon={Search} title="🔎 Tri thức">
      <p className="mb-3 text-sm text-muted">
        Tra từ điển, Wikipedia, thời tiết, Pokémon, sự thật thú vị… — toàn nguồn an toàn cho bé.
      </p>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Chọn nguồn tra cứu">
        {KNOW_CATS.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={catKey === c.key}
            onClick={() => {
              setCatKey(c.key);
              setVal('');
              setResult(null);
              setError('');
            }}
            className={`min-h-11 rounded-full px-3.5 text-sm font-bold ${
              catKey === c.key ? 'bg-brand text-on-brand' : 'bg-surface-2 text-ink-2 hover:bg-brand/10'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <form onSubmit={run} className="mb-3 flex gap-2">
        {cat.input && (
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder={cat.input}
            aria-label={cat.label}
            className={inputCls}
          />
        )}
        <button type="submit" disabled={busy} className={`${kidBtnCls} shrink-0`}>
          {busy ? 'Đang tra…' : '🔍 Tra cứu'}
        </button>
      </form>
      {error && (
        <p role="status" className="rounded-2xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
          {error}
        </p>
      )}
      {result && (
        <div className="rounded-2xl bg-surface-2 p-4">{renderKnowledge(result.key, result.data, canManage)}</div>
      )}
    </SectionCard>
  );
}

// ————— Trang Khám phá —————

const JUMP_CHIPS = [
  ['video', '🎬 Video'],
  ['nhac', '🎵 Nhạc & Radio'],
  ['tro-choi', '🎮 Trò chơi'],
  ['truyen', '📖 Truyện'],
  ['tri-thuc', '🔎 Tri thức'],
];

export default function KhamPhaPage() {
  const { user } = useAuth();
  const canManage = !!user && user.role !== 'child';
  const refs = {
    video: useRef(null),
    nhac: useRef(null),
    'tro-choi': useRef(null),
    truyen: useRef(null),
    'tri-thuc': useRef(null),
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Hero + lối tắt cuộn nhanh — mood bé */}
      <div className="kid-surface rounded-3xl p-5">
        <p className="font-display text-xl font-bold">Hôm nay bé muốn khám phá gì? ✨</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {JUMP_CHIPS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                refs[id].current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="min-h-11 rounded-full bg-surface px-4 font-display text-sm font-bold text-ink-2 shadow-c-sm hover:text-brand"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <VideoSection canManage={canManage} refProp={refs.video} />
      <MusicRadioSection canManage={canManage} refProp={refs.nhac} />
      <GamesSection canManage={canManage} refProp={refs['tro-choi']} />
      <StorySection refProp={refs.truyen} />
      <KnowledgeSection canManage={canManage} refProp={refs['tri-thuc']} />
    </div>
  );
}
