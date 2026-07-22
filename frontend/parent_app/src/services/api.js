// Robot Bi Parent App — API Service Layer
// Tier 1: Real backend (preserved behavior from legacy index.html)
// Tier 2: Wired to backend; trả dữ liệu THẬT (rỗng nếu chưa có) — KHÔNG dùng mock giả.

// —— Auth Storage ——
let _token = localStorage.getItem('bi_token') || '';
let _refreshToken = localStorage.getItem('bi_refresh') || '';
let _refreshPromise = null;

function authHeader() {
  return _token ? { Authorization: 'Bearer ' + _token } : {};
}

// —— Toast ——
export let toastFn = null;
export function registerToast(fn) { toastFn = fn; }
export function showToast(msg) { toastFn && toastFn(msg); }

// —— Utilities ——
export function getBaseUrl() { return window.location.origin; }
export function getToken() { return _token; }

// —— Auth: login ——
export async function login(username, password) {
  const r = await fetch('/auth/login/v2', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    throw new Error(err.detail || 'Sai tên đăng nhập hoặc mật khẩu.');
  }
  const data = await r.json();
  _token = data.access_token;
  _refreshToken = data.refresh_token;
  localStorage.setItem('bi_token', _token);
  localStorage.setItem('bi_refresh', _refreshToken);
  return { username: data.username || username, isAdmin: data.is_admin || false, role: data.role || 'parent' };
}

// —— Auth: đăng nhập cho bé (chọn hồ sơ + PIN) ——
export async function getChildProfilesPublic(family) {
  const r = await fetch(`/api/auth/child-profiles?family=${encodeURIComponent(family)}`);
  if (!r.ok) return [];
  const data = await r.json().catch(() => ({}));
  return data.profiles || [];
}

export async function childLogin({ family, childProfileId, pin }) {
  const r = await fetch('/api/auth/child-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ family, child_profile_id: childProfileId, pin }),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    throw new Error(err.detail || 'PIN không đúng.');
  }
  const data = await r.json();
  _token = data.access_token;
  _refreshToken = data.refresh_token;
  localStorage.setItem('bi_token', _token);
  localStorage.setItem('bi_refresh', _refreshToken);
  return { username: 'Bé', isAdmin: false, role: 'child', familyName: data.family_name };
}

// —— Auth: logout ——
export async function logout() {
  try {
    if (_token && _refreshToken) {
      await fetch('/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ refresh_token: _refreshToken }),
      });
    }
  } catch (_) {}
  _token = '';
  _refreshToken = '';
  localStorage.removeItem('bi_token');
  localStorage.removeItem('bi_refresh');
  // Đăng xuất phải xoá cả mốc "lần cuối có dữ liệu" — nếu không, người đăng nhập kế tiếp trên
  // cùng tab sẽ thấy giờ chốt dữ liệu của gia đình trước.
  clearStaleTimestamps();
}

// —— Auth: refresh token ——
export async function refreshToken() {
  if (_refreshPromise) return _refreshPromise;
  _refreshPromise = (async () => {
    try {
      if (!_refreshToken) return false;
      const rr = await fetch('/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: _refreshToken }),
      });
      if (!rr.ok) return false;
      const data = await rr.json();
      _token = data.access_token;
      _refreshToken = data.refresh_token;
      localStorage.setItem('bi_token', _token);
      localStorage.setItem('bi_refresh', _refreshToken);
      return true;
    } catch (_) {
      return false;
    } finally {
      _refreshPromise = null;
    }
  })();
  return _refreshPromise;
}

// —— Check existing session on app load ——
export async function checkExistingSession() {
  if (!_token) return null;
  try {
    const r = await fetch('/api/auth/me', { headers: authHeader() });
    if (r.ok) {
      const data = await r.json();
      return { username: data.username, isAdmin: data.is_admin || false, role: data.role || 'parent', permissions: data.permissions || {} };
    }
    const ok = await refreshToken();
    if (ok) {
      const r2 = await fetch('/api/auth/me', { headers: authHeader() });
      if (r2.ok) {
        const data = await r2.json();
        return { username: data.username, isAdmin: data.is_admin || false, role: data.role || 'parent', permissions: data.permissions || {} };
      }
    }
    _token = '';
    localStorage.removeItem('bi_token');
    return null;
  } catch (_) {
    return null;
  }
}

// —— apiFetch: 401 → refresh → retry → logout ——
//
// Bản cũ nuốt MỌI lỗi thành `null`, nên tầng UI không phân biệt được "mất mạng" với
// "server trả 200 nhưng chưa có dữ liệu". Trong một sản phẩm giám sát trẻ em đó không
// phải lỗi giao diện: phụ huynh sẽ tưởng con đang ngủ trong khi robot mất điện.
//
// `apiFetchResult()` là bản triển khai thật, trả về phong bì:
//     { data, error: null | 'network' | 'http' | 'empty', stale_at }
//   - 'network' : không tới được server (TypeError / AbortError / timeout).
//   - 'http'    : tới được server nhưng server từ chối (401 hết đường cứu, 402, 4xx/5xx khác).
//                 Đây KHÔNG phải 'empty' — một con 500 không có nghĩa là bé chưa học gì.
//   - 'empty'   : 200 nhưng thân rỗng (null / [] / {}).
//   - stale_at  : thời điểm lần cuối chính đường dẫn này trả dữ liệu thành công, để màn
//                 MẤT MẠNG ghi được "Số liệu bên dưới là của 14:02" thay vì giả làm rỗng.
//
// `apiFetch()` giữ nguyên contract cũ (trả thẳng data hoặc null) vì đang có ~152 nơi gọi trong
// file này + 4 trang ngoài phạm vi đợt này. Màn nào cần phân biệt lỗi thì gọi `apiFetchResult()`.
//
// `stale_at` là một `Date` (không phải chuỗi giờ) — tầng UI tự định dạng khi hiển thị.
const _LAST_OK_CAP = 200;
const _lastOkAt = new Map(); // `${method}:${path}` -> Date của lần 200-có-dữ-liệu gần nhất

function _okKey(path, opts) {
  return `${(opts.method || 'GET').toUpperCase()}:${path}`;
}

export function clearStaleTimestamps() {
  _lastOkAt.clear();
}

function _rememberOk(key, when) {
  // Map không giới hạn sẽ phình theo mọi path có id/query trong vòng đời SPA → chặn trần,
  // xoá entry cũ nhất (Map giữ thứ tự chèn).
  if (_lastOkAt.size >= _LAST_OK_CAP && !_lastOkAt.has(key)) {
    _lastOkAt.delete(_lastOkAt.keys().next().value);
  }
  _lastOkAt.set(key, when);
}

function _isEmptyBody(d) {
  if (d === null || d === undefined) return true;
  if (Array.isArray(d)) return d.length === 0;
  if (typeof d === 'object') return Object.keys(d).length === 0;
  return false;
}

function _fail(key, error) {
  return { data: null, error, stale_at: _lastOkAt.get(key) || null };
}

function _quotaEvent(res) {
  res
    .json()
    .then((body) => window.dispatchEvent(new CustomEvent('bi:quota', { detail: body?.detail || null })))
    .catch(() => { /* body không phải JSON — bỏ qua */ });
}

export async function apiFetchResult(path, opts = {}) {
  const key = _okKey(path, opts);
  let r;
  try {
    const h1 = { ...authHeader(), ...(opts.headers || {}) };
    r = await fetch(path, { ...opts, headers: h1 });

    if (r.status === 401) {
      const refreshed = _refreshToken ? await refreshToken() : false;
      if (!refreshed) {
        await logout();
        return _fail(key, 'http');
      }
      const h2 = { ...authHeader(), ...(opts.headers || {}) };
      r = await fetch(path, { ...opts, headers: h2 });
      // Sau khi làm mới token thành công, một phản hồi 404/500/402 KHÔNG có nghĩa là hết phiên.
      // Chỉ 401 lần hai mới là hết phiên. (Bản cũ logout với mọi retry !ok — đăng xuất oan.)
      if (r.status === 401) {
        await logout();
        return _fail(key, 'http');
      }
    }

    if (r.status === 402) {
      // Quota gói (Phase 3 cụm D): bắn sự kiện để AppShell hiện toast + gợi ý nâng cấp.
      _quotaEvent(r);
      return _fail(key, 'http');
    }
    if (!r.ok) return _fail(key, 'http');
  } catch (_) {
    // fetch() chỉ ném khi KHÔNG tới được server: DNS/offline/CORS/abort/timeout.
    return _fail(key, 'network');
  }

  // 204 No Content / thân rỗng là "rỗng" thật sự.
  if (r.status === 204 || r.headers.get('content-length') === '0') {
    return { data: null, error: 'empty', stale_at: _lastOkAt.get(key) || null };
  }

  const isJson = (r.headers.get('content-type') || '').includes('json');
  let data;
  try {
    data = await r.json();
  } catch (_) {
    // Server hứa JSON mà đọc không xong ⇒ thân bị cắt giữa chừng: đó là sự cố ĐƯỜNG TRUYỀN.
    // Server trả HTML/text ⇒ server sai, không phải mạng. Cả hai đều KHÔNG được coi là 'empty':
    // phía an toàn là báo lỗi + giữ số liệu cũ, chứ không phải nói "bé chưa học gì".
    return _fail(key, isJson ? 'network' : 'http');
  }

  if (_isEmptyBody(data)) {
    return { data, error: 'empty', stale_at: _lastOkAt.get(key) || null };
  }
  const now = new Date();
  _rememberOk(key, now);
  return { data, error: null, stale_at: now };
}

export async function apiFetch(path, opts = {}) {
  const { data } = await apiFetchResult(path, opts);
  return data;
}

// —— WebSocket: robot status ——
// V03 đợt 2: KHÔNG đưa JWT lên URL WebSocket nữa. Mỗi lần kết nối xin một
// ticket dùng-một-lần (TTL 45s) qua POST /api/ws/ticket (JWT trong header),
// rồi mở WS với ?auth=<ticket>. Reconnect phải xin ticket MỚI (ticket một-lần).
async function getWsTicket(channel) {
  const d = await apiFetch(`/api/ws/ticket?channel=${encodeURIComponent(channel)}`, { method: 'POST' });
  return d?.ticket || null;
}

let _ws = null;
let _wsDelay = 1000;
let _wsLoggedOut = false;
let _wsReconnectTimer = null;
let _wsOnEvent = null;
let _wsOnStatusChange = null;

export function connectWebSocket(onEvent, onStatusChange) {
  _wsOnEvent = onEvent;
  _wsOnStatusChange = onStatusChange;
  _wsLoggedOut = false;
  _doConnect();
}

function _scheduleWsReconnect() {
  if (_wsLoggedOut) return;
  _wsReconnectTimer = setTimeout(_doConnect, Math.min(_wsDelay, 12000));
  _wsDelay = Math.min(_wsDelay * 1.5, 12000);
}

async function _doConnect() {
  if (_wsLoggedOut || !_token) return;
  const ticket = await getWsTicket('events');
  if (_wsLoggedOut) return;
  if (!ticket) {
    _wsOnStatusChange && _wsOnStatusChange('offline');
    _scheduleWsReconnect();
    return;
  }
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  _ws = new WebSocket(`${proto}//${location.host}/ws?auth=${encodeURIComponent(ticket)}`);
  _ws.onopen = () => {
    _wsDelay = 1000;
    _wsOnStatusChange && _wsOnStatusChange('online');
  };
  _ws.onmessage = e => {
    try { _wsOnEvent && _wsOnEvent(JSON.parse(e.data)); } catch (_) {}
  };
  _ws.onclose = () => {
    _wsOnStatusChange && _wsOnStatusChange('offline');
    _scheduleWsReconnect();
  };
  _ws.onerror = () => _ws && _ws.close();
}

export function disconnectWebSocket() {
  _wsLoggedOut = true;
  if (_wsReconnectTimer) { clearTimeout(_wsReconnectTimer); _wsReconnectTimer = null; }
  if (_ws) { _ws.close(); _ws = null; }
}

// —— Mom-talk audio (protected behavior) ——
let _momMicActive = false;
let _momMediaStream = null;
let _momAudioWs = null;
let _momScriptProcessor = null;
let _momAudioCtx = null;

export async function startMomMic() {
  if (!_token) throw new Error('Vui lòng đăng nhập trước');
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Trình duyệt không hỗ trợ mic. Dùng Chrome/Firefox và truy cập qua HTTPS.');
  }
  try {
    _momMediaStream = await navigator.mediaDevices.getUserMedia({
      audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });
    const sr = await apiFetch('/api/mom/start', { method: 'POST' });
    if (!sr) throw new Error('Không thể báo server');
    // Ticket dùng-một-lần thay cho JWT trên URL (V03 đợt 2)
    const ticket = await getWsTicket('mom');
    if (!ticket) throw new Error('Không lấy được vé kết nối mic');
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    _momAudioWs = new WebSocket(`${proto}//${location.host}/api/mom/audio?auth=${encodeURIComponent(ticket)}`);
    _momAudioWs.binaryType = 'arraybuffer';
    await new Promise((res, rej) => {
      _momAudioWs.onopen = res;
      _momAudioWs.onerror = () => rej(new Error('WebSocket lỗi'));
      setTimeout(() => rej(new Error('Timeout')), 5000);
    });
    _momAudioCtx = new AudioContext({ sampleRate: 16000 });
    const source = _momAudioCtx.createMediaStreamSource(_momMediaStream);
    _momScriptProcessor = _momAudioCtx.createScriptProcessor(512, 1, 1);
    _momScriptProcessor.onaudioprocess = event => {
      if (!_momMicActive || !_momAudioWs || _momAudioWs.readyState !== WebSocket.OPEN) return;
      _momAudioWs.send(event.inputBuffer.getChannelData(0).buffer.slice(0));
    };
    const sg = _momAudioCtx.createGain();
    sg.gain.value = 0;
    source.connect(_momScriptProcessor);
    _momScriptProcessor.connect(sg);
    sg.connect(_momAudioCtx.destination);
    _momMicActive = true;
    return true;
  } catch (err) {
    stopMomMic();
    throw err;
  }
}

export function stopMomMic() {
  _momMicActive = false;
  if (_momScriptProcessor) { _momScriptProcessor.disconnect(); _momScriptProcessor = null; }
  if (_momAudioCtx) { _momAudioCtx.close(); _momAudioCtx = null; }
  if (_momMediaStream) { _momMediaStream.getTracks().forEach(t => t.stop()); _momMediaStream = null; }
  if (_momAudioWs) { _momAudioWs.close(); _momAudioWs = null; }
  if (_token) fetch('/api/mom/stop', { method: 'POST', headers: authHeader() }).catch(() => {});
}

export function isMomMicActive() { return _momMicActive; }

// —— Conversations (Tier 1) ——
export async function getConversations(limit = 20) {
  return apiFetch(`/api/conversations?limit=${limit}`);
}

export async function getConversation(id) {
  return apiFetch(`/api/conversations/${id}`);
}

// —— Tier 2: Backend-wired adapters with mock fallback ——

export async function getChildProfiles() {
  const data = await apiFetch('/api/children');
  if (data?.children?.length) {
    return data.children.map(c => ({
      id: c.child_id,
      name: c.name,
      age: c.age ?? 0,
      grade: c.grade || '',
      avatar: c.avatar || '👤',
      dailyLimit: 0,
    }));
  }
  return [];
}

export async function exportReport(fmt = 'csv', options = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);
  const format = (fmt === 'pdf') ? 'pdf' : 'csv';
  const r = await fetch('/api/reports/export', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({
      format,
      start_date: options.start_date || thirtyDaysAgo,
      end_date: options.end_date || today,
      sections: options.sections || ['events', 'conversations', 'emotions', 'education', 'tasks'],
      child_id: options.child_id || null,
    }),
  });
  if (!r.ok) return null;
  const blob = await r.blob();
  const start = options.start_date || thirtyDaysAgo;
  const end = options.end_date || today;
  return { blob, filename: `robot-bi-${start}--${end}.${format}` };
}

export async function getMonthlyEmotions(month) {
  const query = month ? `?month=${encodeURIComponent(month)}` : '';
  const data = await apiFetch(`/api/emotions/monthly${query}`);
  const weeks = data?.weeks || [];
  return weeks.map((w, i) => {
    const total = w.count || (w.happy + w.neutral + w.sad + w.stressed) || 1;
    const pct = v => Math.round((v / total) * 100);
    return {
      week: `Tuần ${i + 1}`,
      happy: pct(w.happy || 0),
      neutral: pct(w.neutral || 0),
      sad: pct(w.sad || 0),
      stressed: pct(w.stressed || 0),
    };
  });
}

export async function getRoomLocation() {
  // BLOCKED: no component renders this data yet
  return null;
}

export async function getRadioChannels() {
  const data = await apiFetch('/api/entertainment/radio');
  const items = data?.channels || data?.items || [];
  return items.map(ch => ({
    id: ch.content_id,
    name: ch.title,
    icon: '📻',
    genre: ch.tags?.[0] || ch.description || '',
    frequency: '',
    url: ch.source_url || '',
  }));
}

export async function getVideoLessons() {
  const data = await apiFetch('/api/entertainment/videos');
  const items = data?.videos || data?.items || [];
  return items.map(v => ({
    id: v.content_id,
    title: v.title,
    thumbnail: v.thumbnail_url || '🎬',
    subject: v.tags?.[0] || '',
    duration: v.duration || '',
    age: (v.age_min != null && v.age_max != null) ? `${v.age_min}-${v.age_max}` : '',
    url: v.source_url || '',
  }));
}

export async function getInteractiveGames() {
  const data = await apiFetch('/api/games/interactive');
  const items = data?.games || data?.items || [];
  return items.map(g => ({
    id: g.content_id,
    name: g.title,
    icon: '🎮',
    description: g.description || '',
    difficulty: 'Trung bình',
    age: (g.age_min != null && g.age_max != null) ? `${g.age_min}-${g.age_max}` : '',
    url: g.source_url || '',
    tags: g.tags || [],
  }));
}

export async function startWordQuiz(difficulty = 'easy') {
  return apiFetch('/api/game/word-quiz/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ difficulty }),
  });
}

export async function getWordQuizQuestion() {
  return apiFetch('/api/game/word-quiz/question');
}

export async function answerWordQuiz(answer) {
  return apiFetch('/api/game/word-quiz/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answer }),
  });
}

export async function endWordQuiz() {
  return apiFetch('/api/game/word-quiz/end', { method: 'POST' });
}

export async function startVoiceQuiz() {
  return apiFetch('/api/game/voice-quiz/start', { method: 'POST' });
}

export async function getVoiceQuizRiddle() {
  return apiFetch('/api/game/voice-quiz/riddle');
}

export async function answerVoiceQuiz(spoken) {
  return apiFetch('/api/game/voice-quiz/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ spoken }),
  });
}

export async function getGameScores() {
  return apiFetch('/api/game/scores');
}

export async function getSystemLogs() {
  const data = await apiFetch('/api/admin/logs');
  if (data?.logs) {
    return data.logs.map((entry, i) => ({
      id: i + 1,
      level: entry.level,
      message: entry.message,
      timestamp: entry.timestamp,
      source: entry.component || entry.source || '',
    }));
  }
  return [];
}

export async function addChildProfile(profileData) {
  return apiFetch('/api/children', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileData),
  });
}

export async function deleteChildProfile(childId) {
  return apiFetch(`/api/children/${childId}`, { method: 'DELETE' });
}

export async function getLearningModules(childId = '') {
  const q = childId ? `?child_id=${encodeURIComponent(childId)}` : '';
  return apiFetch(`/api/learning/modules${q}`);
}

// —— Learning Hub redesign (spec 007) ——
export async function getLearningSubjects() {
  const data = await apiFetch('/api/learning/subjects');
  return data?.subjects || [];
}
// Stub helpers — nối backend ở các lát sau (US4-US7):
export async function getMistakes(subject, childId = '') {
  const qs = new URLSearchParams();
  if (subject) qs.set('subject', subject);
  if (childId) qs.set('child_id', childId);
  const q = qs.toString();
  return apiFetch(`/api/learning/mistakes${q ? `?${q}` : ''}`);
}
export async function getTopicMastery(subject, childId = '') {
  const qs = new URLSearchParams();
  if (subject) qs.set('subject', subject);
  if (childId) qs.set('child_id', childId);
  const q = qs.toString();
  return apiFetch(`/api/learning/mastery${q ? `?${q}` : ''}`);
}
export async function getPracticeQuestions(subject, topic, limit = 10, childId = '') {
  const qs = new URLSearchParams({ subject, ...(topic ? { topic } : {}), limit: String(limit) });
  if (childId) qs.set('child_id', childId);
  return apiFetch(`/api/learning/practice?${qs.toString()}`);
}
export async function gradePractice(questionId, answer, childId = '', answerSeconds = 0) {
  return apiFetch('/api/learning/practice/grade', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question_id: questionId, answer, child_id: childId, answer_seconds: answerSeconds }),
  });
}
export async function askBiExplain({ question, childAnswer, correctAnswer, childId = '' }) {
  return apiFetch('/api/learning/explain', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question, child_answer: childAnswer, correct_answer: correctAnswer, child_id: childId,
    }),
  });
}
// Tải đề lên (spec 007 R3): dán/upload văn bản → AI tách câu hỏi để phụ huynh xem lại.
export async function parseExamText(text) {
  return apiFetch('/api/learning/exams/parse-text', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}

export async function getLearningLesson(lessonId, childId = '') {
  const q = childId ? `?child_id=${encodeURIComponent(childId)}` : '';
  return apiFetch(`/api/learning/lessons/${lessonId}${q}`);
}

export async function submitLearningLesson(lessonId, answers, childId = '') {
  return apiFetch(`/api/learning/lessons/${lessonId}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers, child_id: childId }),
  });
}

export async function getLearningProgress(childId = '') {
  const q = childId ? `?child_id=${encodeURIComponent(childId)}` : '';
  return apiFetch(`/api/learning/progress${q}`);
}

// —— Exam system (Phase 1): question bank, exam papers, attempts ——
export async function getExamSubjects() {
  return apiFetch('/api/learning/subjects');
}

export async function getExamTracks() {
  return apiFetch('/api/learning/tracks');
}

export async function getExams(filters = {}) {
  const qs = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => v != null && v !== '')
  ).toString();
  return apiFetch(`/api/learning/exams${qs ? `?${qs}` : ''}`);
}

export async function getExam(paperId) {
  return apiFetch(`/api/learning/exams/${paperId}`);
}

export async function submitExam(paperId, answers, timeSpentSeconds = 0, childId = '', answerSeconds = {}) {
  return apiFetch(`/api/learning/exams/${paperId}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      answers, time_spent_seconds: timeSpentSeconds, child_id: childId,
      answer_seconds: answerSeconds,
    }),
  });
}

// TOEIC Speaking & Writing: free-text grading (rubric + LLM, offline fallback).
// `responses` = written answers (writing skill); `transcripts` = spoken text
// (speaking skill). The backend reads the relevant map based on the paper skill.
// Speaking với AUDIO THẬT: upload từng clip ghi âm; server transcribe (Whisper) rồi chấm.
export async function submitToeicSpeakingAudio(paperId, { questionIds = [], blobs = [], timeSpentSeconds = 0, language = 'en', childId = '' } = {}) {
  const fd = new FormData();
  questionIds.forEach(q => fd.append('question_ids', q));
  blobs.forEach((b, i) => fd.append('files', b, `q${i}.webm`));
  fd.append('time_spent_seconds', String(timeSpentSeconds));
  fd.append('language', language);
  if (childId) fd.append('child_id', childId);
  return apiFetch(`/api/learning/exams/${paperId}/submit-speaking-audio`, { method: 'POST', body: fd });
}

export async function submitToeicSW(paperId, { responses = {}, transcripts = {}, timeSpentSeconds = 0, childId = '' } = {}) {
  return apiFetch(`/api/learning/exams/${paperId}/submit-toeic-sw`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ responses, transcripts, time_spent_seconds: timeSpentSeconds, child_id: childId }),
  });
}

// Custom exams: parent tạo đề riêng (gia đình); admin is_global=true → đề chung.
export async function createCustomExam(payload) {
  return apiFetch('/api/learning/exams/custom', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function deleteExam(paperId) {
  return apiFetch(`/api/learning/exams/${paperId}`, { method: 'DELETE' });
}

export async function adminListPapers() {
  const data = await apiFetch('/api/learning/admin/papers');
  return data?.papers || [];
}

export async function getExamSessions(limit = 50, childId = '') {
  const q = childId ? `&child_id=${encodeURIComponent(childId)}` : '';
  return apiFetch(`/api/learning/exams/sessions?limit=${limit}${q}`);
}

export async function getExamSession(sessionId) {
  return apiFetch(`/api/learning/exams/sessions/${sessionId}`);
}

// —— Admin content pipeline (is_admin only) ——
export async function adminGenerateQuestions(payload) {
  return apiFetch('/api/learning/admin/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function adminReviewQueue(params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v != null && v !== '')
  ).toString();
  return apiFetch(`/api/learning/admin/review${qs ? `?${qs}` : ''}`);
}

export async function adminReviewQuestion(questionId, action, edits = {}) {
  return apiFetch(`/api/learning/admin/review/${questionId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...edits }),
  });
}

export async function adminAssembleExam(payload) {
  return apiFetch('/api/learning/admin/exams', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function getSleepSchedule() {
  return apiFetch('/api/settings/sleep');
}

export async function saveSleepSchedule(schedule) {
  return apiFetch('/api/settings/sleep', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      enabled: schedule.enabled !== false,
      start_time: schedule.start_time || '21:00',
      end_time: schedule.end_time || '06:30',
      days: schedule.days || ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      timezone: schedule.timezone || 'Asia/Ho_Chi_Minh',
    }),
  });
}

export async function getTimeLimits(child_id = null) {
  const q = child_id ? `?child_id=${encodeURIComponent(child_id)}` : '';
  return apiFetch(`/api/settings/time-limits${q}`);
}

export async function saveTimeLimits(limits) {
  return apiFetch('/api/settings/time-limits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      child_id: limits.child_id || null,
      enabled: limits.enabled !== false,
      daily_limit_minutes: limits.daily_limit_minutes || 60,
      warning_minutes: limits.warning_minutes || 10,
      reset_time: limits.reset_time || '00:00',
    }),
  });
}

export async function getAgeFilter(child_id = null) {
  const q = child_id ? `?child_id=${encodeURIComponent(child_id)}` : '';
  return apiFetch(`/api/settings/age-filter${q}`);
}

export async function saveAgeFilter(filter) {
  return apiFetch('/api/settings/age-filter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      child_id: filter.child_id || null,
      enabled: filter.enabled !== false,
      min_age: filter.min_age || 5,
      max_age: filter.max_age || 12,
      blocked_topics: filter.blocked_topics || [],
      allowed_topics: filter.allowed_topics || [],
      strict_mode: filter.strict_mode !== false,
    }),
  });
}

export async function getNotificationSettings() {
  return apiFetch('/api/settings/notifications');
}

export async function savePushSettings(settings) {
  return apiFetch('/api/settings/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      enabled: settings.enabled !== false,
      event_types: settings.event_types || {},
      quiet_hours: settings.quiet_hours || {},
      channels: settings.channels || { in_app: true, web_push: false },
      push_subscription: settings.push_subscription || null,
    }),
  });
}

export async function getDeviceConnectionUrl(purpose = 'parent_app') {
  const data = await apiFetch(`/api/device/connection-qr?purpose=${encodeURIComponent(purpose)}&ttl_seconds=300`);
  return data?.qr || null;
}

export async function getRobotLocation() {
  return apiFetch('/api/robot/location');
}

// WiFi cho robot (ESP32) — backend wifi_router.py
export async function getWifiStatus() {
  return apiFetch('/api/wifi/status');
}

export async function addWifi({ ssid, password }) {
  return apiFetch('/api/wifi/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ssid, password }),
  });
}

// —— Gia đình & phân quyền (US7) — owner only ——
export async function createFamily(familyId, displayName) {
  return apiFetch('/api/family/create', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ family_id: familyId, display_name: displayName }),
  });
}
export async function getFamilyMembers() { return apiFetch('/api/family/members'); }
export async function addFamilyMember(username, role) {
  return apiFetch('/api/family/members/add', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, role }),
  });
}
export async function createChildAccount(childProfileId, pin) {
  return apiFetch('/api/family/members/child', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ child_profile_id: childProfileId, pin }),
  });
}
export async function setMemberRole(userId, role) {
  return apiFetch(`/api/family/members/${userId}/role`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
}
export async function removeFamilyMember(userId) {
  return apiFetch(`/api/family/members/${userId}`, { method: 'DELETE' });
}
export async function getFamilyPermissions() { return apiFetch('/api/family/permissions'); }
export async function setFamilyPermissions(perms) {
  return apiFetch('/api/family/permissions', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(perms),
  });
}

export async function getParentChatHistory(limit = 20) {
  return apiFetch(`/api/parent-chat?limit=${limit}`);
}

export async function sendParentChat(message) {
  return apiFetch('/api/parent-chat/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
}

// Camera stop signal — dispatches event so MonitorPage can set camOn=false
export function stopCamera() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('bi:stopcamera'));
  }
}

// Audio monitor cleanup alias
export function stopAudioMonitor() { stopMomMic(); }

// —— Admin: user account management (is_admin only) ——
export async function adminListUsers() {
  const data = await apiFetch('/api/admin/users');
  return data?.users || [];
}

export async function adminSetUserActive(userId, active) {
  return apiFetch(`/api/admin/users/${userId}/active`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ active }),
  });
}

export async function adminSetUserAdmin(userId, isAdmin) {
  return apiFetch(`/api/admin/users/${userId}/admin`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ is_admin: isAdmin }),
  });
}

export async function adminResetPassword(userId, newPassword) {
  return apiFetch(`/api/admin/users/${userId}/reset-password`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ new_password: newPassword }),
  });
}

export async function adminDeleteUser(userId) {
  return apiFetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
}

// —— Admin: public API keys + feature toggles (is_admin only) ——
export async function adminGetKeys() {
  const data = await apiFetch('/api/admin/config/keys');
  return data?.keys || [];
}

export async function adminSetKey(name, value) {
  return apiFetch(`/api/admin/config/keys/${name}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value }),
  });
}

export async function adminClearKey(name) {
  return apiFetch(`/api/admin/config/keys/${name}`, { method: 'DELETE' });
}

export async function adminTestKey(name) {
  return apiFetch(`/api/admin/config/keys/${name}/test`, { method: 'POST' });
}

export async function adminGetToggles() {
  const data = await apiFetch('/api/admin/config/toggles');
  return data?.toggles || [];
}

export async function adminSetToggle(name, enabled) {
  return apiFetch(`/api/admin/config/toggles/${name}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled }),
  });
}

// —— YouTube: allowlist GLOBAL (admin — mọi gia đình thấy) ——
export async function adminGetYoutubeChannels() {
  const data = await apiFetch('/api/admin/youtube/channels');
  return data || { channels: [], available: false, enabled: false, has_key: false };
}

export async function adminAddYoutubeChannel(channel) {
  return apiFetch('/api/admin/youtube/channels', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(channel),
  });
}

export async function adminRemoveYoutubeChannel(channelId) {
  return apiFetch(`/api/admin/youtube/channels/${channelId}`, { method: 'DELETE' });
}

// —— YouTube: kênh của GIA ĐÌNH (parent tự thêm) ——
export async function getMyYoutubeChannels() {
  const data = await apiFetch('/api/entertainment/youtube/channels');
  return data || { channels: [], global_count: 0, available: false };
}

export async function addMyYoutubeChannel(channel) {
  return apiFetch('/api/entertainment/youtube/channels', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(channel),
  });
}

export async function removeMyYoutubeChannel(channelId) {
  return apiFetch(`/api/entertainment/youtube/channels/${channelId}`, { method: 'DELETE' });
}

// —— Special Memories (Stage 2) — kỷ niệm đặc biệt, family-scoped ——
export async function getSpecialMemories() {
  const data = await apiFetch('/api/memories/special');
  return data?.memories || [];
}

export async function addSpecialMemory({ title, kind = 'other', memory_date = '', note = '' }) {
  return apiFetch('/api/memories/special', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, kind, memory_date, note }),
  });
}

export async function deleteSpecialMemory(memoryId) {
  return apiFetch(`/api/memories/special/${memoryId}`, { method: 'DELETE' });
}

export async function remindDueSpecialMemories() {
  return apiFetch('/api/memories/special/remind-due', { method: 'POST' });
}

// —— Radio Browser: admin tìm đài để duyệt (không phơi cho trẻ) ——
export async function adminRadioSearch(q, limit = 15) {
  const data = await apiFetch(`/api/admin/radio/search?q=${encodeURIComponent(q)}&limit=${limit}`);
  return data?.stations || [];
}

// —— Knowledge: tra cứu API ngoài an toàn (auth-gated, degrade ok:false) ——
export async function knowledgeQuery(name, params = {}) {
  const entries = Object.entries(params).filter(([, v]) => v !== '' && v != null);
  const qs = new URLSearchParams(entries).toString();
  const base = name === 'jokes' ? '/api/entertainment/jokes' : `/api/knowledge/${name}`;
  return apiFetch(`${base}${qs ? `?${qs}` : ''}`);
}

// —— An toàn trẻ (admin — GLOBAL) ——
export async function adminGetSafetyConfig() {
  const data = await apiFetch('/api/admin/safety/config');
  return data || { blocklist_words: [], blocked_topics: [], policy: {} };
}

export async function adminSetSafetyBlocklist(words) {
  return apiFetch('/api/admin/safety/blocklist', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ words }),
  });
}

export async function adminSetSafetyTopics(topics) {
  return apiFetch('/api/admin/safety/topics', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topics }),
  });
}

export async function adminSetSafetyPolicy(policy) {
  return apiFetch('/api/admin/safety/policy', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(policy),
  });
}

export async function adminGetSafetyStats(limit = 50) {
  const data = await apiFetch(`/api/admin/safety/stats?limit=${limit}`);
  return data || { counts: {}, recent: [] };
}

export async function adminResetSafetyStats() {
  return apiFetch('/api/admin/safety/stats/reset', { method: 'POST' });
}

// —— Nội dung GLOBAL (admin) ——
export async function adminListContent(type) {
  const qs = type ? `?type=${type}` : '';
  const data = await apiFetch(`/api/admin/content${qs}`);
  return data?.items || [];
}

export async function adminCreateContent(item) {
  return apiFetch('/api/admin/content', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
}

export async function adminUpdateContent(contentId, item) {
  return apiFetch(`/api/admin/content/${contentId}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
}

export async function adminDeleteContent(contentId) {
  return apiFetch(`/api/admin/content/${contentId}`, { method: 'DELETE' });
}

// —— Thống kê tổng quan (admin) ——
export async function adminGetStats() {
  return apiFetch('/api/admin/stats');
}

// —— Persona mặc định GLOBAL của Bi (admin) ——
export async function adminGetPersona() {
  const data = await apiFetch('/api/admin/persona');
  return data?.persona || null;
}

export async function adminSetPersona(updates) {
  return apiFetch('/api/admin/persona', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
}

// —— Nhật ký hệ thống (admin) với bộ lọc ——
export async function adminGetLogs({ level = '', component = '', limit = 100 } = {}) {
  const p = new URLSearchParams();
  if (level) p.set('level', level);
  if (component) p.set('component', component);
  p.set('limit', String(limit));
  const data = await apiFetch(`/api/admin/logs?${p.toString()}`);
  return data || { logs: [], total: 0 };
}

// —— Truyện kể (story_router) — trang Khám phá (009-rebuild) ——
export async function getStories(category = null) {
  const q = category ? `?category=${encodeURIComponent(category)}` : '';
  const data = await apiFetch(`/api/story/list${q}`);
  return data?.stories || null;
}

export async function tellStory({ storyId = null, customRequest = null, characterName = null } = {}) {
  return apiFetch('/api/story/tell', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ story_id: storyId, custom_request: customRequest, character_name: characterName }),
  });
}

export async function getBedtimeStory() {
  return apiFetch('/api/story/bedtime', { method: 'POST' });
}

// —— Nhạc trên robot (music_router) — trang Khám phá (009-rebuild) ——
export async function getMusicPlaylist(category = 'vietnamese') {
  const data = await apiFetch(`/api/music/playlist?category=${encodeURIComponent(category)}`);
  return data?.tracks || null;
}

export async function playMusicTrack(trackId = null, category = null) {
  return apiFetch('/api/music/play', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ track_id: trackId, category }),
  });
}

export async function musicCommand(cmd) {
  // cmd: stop | pause | next | previous | shuffle
  return apiFetch(`/api/music/${cmd}`, { method: 'POST' });
}

export async function setMusicVolume(level) {
  return apiFetch('/api/music/volume', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ level: Number(level) }),
  });
}

// —— Per-child (Phase 3 cụm A): tổng quan học tập mọi bé — tab Theo dõi ——
export async function getLearningOverview() {
  return apiFetch('/api/learning/overview');
}

// —— Upload đề file + sửa đề + upload câu hỏi (Phase 3 cụm B) ——
export async function uploadExamFile(file) {
  const fd = new FormData();
  fd.append('file', file);
  return apiFetch('/api/learning/exams/upload', { method: 'POST', body: fd });
}

export async function openUploadedExamFile(uploadId) {
  // File gốc cần JWT — fetch blob rồi mở tab (thẻ <a> trần không mang được header).
  const r = await fetch(`/api/learning/exams/uploads/${uploadId}/file`, { headers: authHeader() });
  if (!r.ok) return false;
  const blob = await r.blob();
  window.open(URL.createObjectURL(blob), '_blank', 'noopener');
  return true;
}

export async function getExamForEdit(paperId) {
  return apiFetch(`/api/learning/exams/${paperId}/edit`);
}

export async function updateCustomExam(paperId, payload) {
  return apiFetch(`/api/learning/exams/${paperId}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function uploadQuestionsText({ subject, topic = '', text }) {
  return apiFetch('/api/learning/questions/upload', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, topic, text }),
  });
}

// —— Quota + gói trả phí (Phase 3 cụm D) ——
export async function getBillingPlans() {
  return apiFetch('/api/billing/plans');
}

export async function getBillingPlan() {
  return apiFetch('/api/billing/plan');
}

export async function createBillingOrder(planId, method = 'vietqr') {
  return apiFetch('/api/billing/orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan_id: planId, method }),
  });
}

export async function getBillingOrder(orderId) {
  return apiFetch(`/api/billing/orders/${orderId}`);
}

// Admin: đối chiếu sao kê + xác nhận/hủy đơn + mở khóa tay
export async function adminBillingOrders(status = 'pending') {
  return apiFetch(`/api/admin/billing/orders?status=${encodeURIComponent(status)}`);
}
export async function adminConfirmOrder(orderId) {
  return apiFetch(`/api/admin/billing/orders/${orderId}/confirm`, { method: 'POST' });
}
export async function adminCancelOrder(orderId) {
  return apiFetch(`/api/admin/billing/orders/${orderId}/cancel`, { method: 'POST' });
}
export async function adminGrantPlan(familyId, planId, days = 0) {
  return apiFetch(`/api/admin/billing/families/${encodeURIComponent(familyId)}/grant`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan_id: planId, days }),
  });
}

// —— Social phụ huynh: kết bạn + chat + chia sẻ đề (Phase 3 cụm C) ——
export async function getFriends() {
  return apiFetch('/api/friends');
}
export async function sendFriendRequest(username) {
  return apiFetch('/api/friends/request', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });
}
export async function respondFriend(friendshipId, action) {
  // action: accept | decline | block
  return apiFetch(`/api/friends/${friendshipId}/${action}`, { method: 'POST' });
}
export async function unfriend(friendshipId) {
  return apiFetch(`/api/friends/${friendshipId}`, { method: 'DELETE' });
}
export async function getFriendMessages(friendshipId, afterId = 0) {
  return apiFetch(`/api/friends/${friendshipId}/messages?after_id=${afterId}`);
}
export async function sendFriendMessage(friendshipId, body) {
  return apiFetch(`/api/friends/${friendshipId}/messages`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
}
export async function shareExamWithFriend(friendshipId, paperId) {
  return apiFetch(`/api/friends/${friendshipId}/share-exam`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paper_id: paperId }),
  });
}
export async function createExamShareLink(paperId) {
  return apiFetch(`/api/learning/exams/${paperId}/share-link`, { method: 'POST' });
}
export async function previewSharedExam(token) {
  return apiFetch(`/api/exam-share/${encodeURIComponent(token)}`);
}
export async function claimSharedExam(token) {
  return apiFetch(`/api/exam-share/${encodeURIComponent(token)}/claim`, { method: 'POST' });
}

// —— Admin duyệt đề gia đình → promote kho global (Phase 3 cụm E) ——
export async function adminExamQueue(status = 'new') {
  return apiFetch(`/api/learning/admin/queue?status=${encodeURIComponent(status)}`);
}
export async function adminExamQueuePreview(paperId) {
  return apiFetch(`/api/learning/admin/queue/${paperId}/preview`);
}
export async function adminPromoteExam(paperId) {
  return apiFetch(`/api/learning/admin/queue/${paperId}/promote`, { method: 'POST' });
}
export async function adminDismissExam(paperId) {
  return apiFetch(`/api/learning/admin/queue/${paperId}/dismiss`, { method: 'POST' });
}

// —— Gamification + báo cáo học tập (Phase 3 cụm F — spec 007 US11-US13) ——
export async function getGamify(childId = '') {
  const q = childId ? `?child_id=${encodeURIComponent(childId)}` : '';
  return apiFetch(`/api/learning/gamify${q}`);
}

export async function setDailyGoal(dailyGoalXp, childId = '') {
  return apiFetch('/api/learning/gamify/goal', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ daily_goal_xp: dailyGoalXp, child_id: childId }),
  });
}

export async function getLearningReport(childId = '', days = 7) {
  const qs = new URLSearchParams({ days: String(days) });
  if (childId) qs.set('child_id', childId);
  return apiFetch(`/api/learning/report?${qs.toString()}`);
}

export async function requestLearningSummary(childId = '') {
  return apiFetch('/api/learning/report/summary', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ child_id: childId }),
  });
}

// —— V1 Cách học cá nhân hóa (IDEA_BACKLOG 2026-07-06) ——
export async function getMethodSettings(childId = '') {
  const q = childId ? `?child_id=${encodeURIComponent(childId)}` : '';
  return apiFetch(`/api/learning/method-settings${q}`);
}

export async function saveMethodSettings(payload) {
  // payload: {child_id?, session_size?, session_minutes?, review_ratio?, mastery_gate?, study_mode?, apply_method?}
  return apiFetch('/api/learning/method-settings', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function getMethodAdvice(childId = '') {
  const q = childId ? `?child_id=${encodeURIComponent(childId)}` : '';
  return apiFetch(`/api/learning/method-advice${q}`);
}

// —— V2 cách học: mốc phiên + cảm nhận + Bi trao đổi tuần ——
export async function startStudySession(kind = 'practice', subject = '', childId = '') {
  return apiFetch('/api/learning/study-sessions', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, subject, child_id: childId }),
  });
}

export async function endStudySession(sessionId, { questions = 0, correct = 0, feeling = '' } = {}) {
  return apiFetch(`/api/learning/study-sessions/${sessionId}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questions, correct, feeling }),
  });
}

export async function requestWeeklyCoach(childId = '') {
  return apiFetch('/api/learning/report/weekly-coach', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ child_id: childId }),
  });
}

// —— V3 cách học: Con dạy lại Bi + câu hỏi theo sở thích ——
export async function submitTeachBack(questionId, explanation, childId = '') {
  return apiFetch('/api/learning/teach-back', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question_id: questionId, explanation, child_id: childId }),
  });
}

export async function generatePersonalQuestions({ childId, subject, topic = '', count = 5 }) {
  return apiFetch('/api/learning/questions/generate-personal', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ child_id: childId, subject, topic, count }),
  });
}
