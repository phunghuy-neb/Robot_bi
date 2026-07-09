# BÁO CÁO ĐỒNG BỘ API — FE ↔ BE ↔ API_CONTRACT.md

> Ngày rà soát: 2026-07-07 · Nhánh: `009-parent-app-rebuild`
> Phạm vi: CHỈ ĐỌC code + đối chiếu. Không sửa code, không đổi endpoint, không commit.
> Phương pháp: dump toàn bộ route thật từ app FastAPI (tương đương `/openapi.json`) + đọc handler
> từng endpoint FE gọi + đọc nơi FE tiêu thụ dữ liệu (4 agent đối chiếu song song theo cụm router,
> mọi kết luận đều có dẫn chứng file:dòng).

---

## BƯỚC 1 — Nguồn chuẩn

**Kết luận: `/docs` và `/openapi.json` ĐANG BẬT, ở đường dẫn mặc định.**

- `src/api/server.py:95` tạo app bằng `FastAPI(title="Robot Bi — Parent App API", version="2.0")`
  — **không** truyền `docs_url=None` / `redoc_url=None` / `openapi_url=None`, nên FastAPI mở mặc định:
  - Swagger UI: `GET /docs`
  - ReDoc: `GET /redoc`
  - Schema: `GET /openapi.json`
  (đã xác nhận cả 3 route xuất hiện trong bảng route runtime của app.)
- Không có prefix toàn cục: `app.include_router(...)` (server.py:106-133) không truyền `prefix=`;
  mỗi router tự khai path đầy đủ (`/api/...`, `/auth/...`, `/ws`, `/health`, `/`).
- Danh sách endpoint thật dùng trong báo cáo này được sinh bằng cách import `src.api.server:app`
  và liệt kê `app.routes` (chính là dữ liệu nguồn của `/openapi.json` + 3 WebSocket route mà
  OpenAPI không mô tả): **~230 route HTTP + 3 WebSocket** (`/ws`, `/api/audio/stream`, `/api/mom/audio`).

→ Nguồn chuẩn cho HÌNH DẠNG API (path, method, request model) là OpenAPI tự sinh — không thể lỗi thời
vì sinh từ code. Hạn chế cần biết: đa số handler trả `dict` thường (không khai `response_model`),
nên **hình dạng response** vẫn phải đọc code; và OpenAPI **không mô tả WebSocket**.

---

## BƯỚC 2 — FE LỆCH BE (kết quả chính)

Đối chiếu **toàn bộ** lời gọi trong `frontend/parent_app/src/services/api.js` (lớp gọi API duy nhất)
+ các trang gọi `apiFetch` trực tiếp (`TrangChuPage`, `GiamSatPage`, `NhiemVuPage`, `TheoDoiPage`)
với handler thật. Ở mức **path/method: FE khớp 100%** — không có endpoint nào FE gọi mà BE thiếu.
Toàn bộ lệch nằm ở **tên field / hình dạng dữ liệu / ngữ nghĩa giá trị**.

### 2.1. Lệch gây hỏng chức năng nhìn thấy được

| # | Nơi FE (file:dòng) | FE gọi/đọc gì | BE thật là gì (file:dòng) | Loại lệch | Hậu quả |
|---|---|---|---|---|---|
| 1 | `pages/TrangChuPage.jsx:155` so `lastEvent.type === 'cry' \|\| 'safety'` (frame WS thô từ `app/robot.jsx:15`) | Mong frame realtime có `type: "cry"` | Notifier phát frame realtime dạng `{"type":"notification","event_type":"cry","message":...}` — `src/infrastructure/notifications/notifier.py:115-121`. Chỉ **backlog unread lúc connect** mới có `type:"cry"` (`streaming_router.py:103-112`). Ngoài ra backend **không bao giờ phát** `type/event_type = "safety"` (các type thật: `cry/stranger/motion/known_face/chat` — `src/main.py:261-286`, `notifier.py:154`) | Sai hình dạng field response (WS) | **Cảnh báo "Bé đang khóc!" không hiện realtime** — chỉ hiện nếu reload/reconnect khi còn event chưa đọc. Nhánh `safety` là code chết. Đây là tính năng an toàn chủ lực của Trang chủ. |
| 2 | `pages/NhatKyPage.jsx:77,174-175,341-356` — tab "Bài tập" lọc `c.is_homework`, badge loại theo `c.is_homework` | Mong mỗi conversation trong list có `is_homework` | `GET /api/conversations` chỉ SELECT/trả `session_id, title, started_at, ended_at, turn_count` — `conversation_router.py:102,119-130`. Field `is_homework` có trong DB nhưng không được trả | FE đọc field BE không trả | **Tab "Bài tập" luôn rỗng** ("chưa có dữ liệu" giả); tab "Trò chuyện" hiện lẫn cả hội thoại bài tập; badge luôn là kiểu "Trò chuyện". (BE có sẵn `GET /api/conversations/homework` nhưng FE không dùng.) |
| 3 | `pages/TrangChuPage.jsx:113,211` đọc `daily.learning_minutes` | Card "Phút học hôm nay" | `GET /api/analytics/daily` chỉ trả `{family_id, date, conversations, events, tasks_completed}` — `analytics_router.py:171-177` | FE đọc field BE không trả | Card "Phút học hôm nay" **luôn 0/—** dù bé có học. |
| 4 | `pages/TrangChuPage.jsx:233` đọc `weekly.homework_count` | Ô "Bài tập" card Tuần này | `GET /api/analytics/weekly` trả `conversations, turns, tasks_completed, hours, words, stories, avg_emotion, daily_activity, emotion, learning` — `analytics_router.py:123-136`; không có `homework_count` | FE đọc field BE không trả | Ô "Bài tập" tuần **luôn 0**. |
| 5 | `pages/TrangChuPage.jsx:232` fallback `weekly.total_minutes ?? weekly.minutes ?? weekly.hours` gắn nhãn "Phút học" | Mong số phút | BE chỉ có `hours = round(conversations*0.1, 1)` (số **giờ ước lượng**) — `analytics_router.py:47,131` | Lệch ngữ nghĩa/đơn vị | Số **giờ** hiển thị dưới nhãn **"Phút học"** → giá trị sai đơn vị, gây hiểu nhầm. |
| 6 | `pages/TrangChuPage.jsx:114,212` đổ `emotion.dominant` thẳng vào ô cảm xúc (kỳ vọng emoji, fallback `'😊'`) | Mong emoji | `GET /api/emotion/today` trả `dominant` là **chuỗi enum** `"happy"/"neutral"/"sad"...` — `src/emotion/emotion_analyzer.py:233-237`; cũng không có field `dominant_emotion` (nhánh fallback chết) | Lệch kiểu giá trị | Ô cảm xúc hiện chữ tiếng Anh thô ("neutral") thay vì emoji. |
| 7 | `services/api.js:381` map `duration: v.duration \|\| ''` cho video Khám phá | Mong `duration` mỗi video | `_content_row_to_dict` không có key `duration` (chỉ `content_id/type/title/description/source_url/thumbnail_url/age_min/age_max/language/tags/enabled`) — `game_router.py:36-49` | FE đọc field BE không trả | Thời lượng video **luôn rỗng** trên UI. |

### 2.2. Lệch nhỏ / nhánh chết (không hỏng chức năng nhưng nên dọn)

| # | Nơi FE | FE | BE thật | Hậu quả |
|---|---|---|---|---|
| 8 | `pages/CaiDatPage.jsx:88` `if (res?.child_id \|\| res?.ok)` | đọc `res.child_id` top-level | `POST /api/children` trả `{ok: true, child: {child_id, ...}}` — `control_router.py:765` | Nhánh `child_id` chết; được cứu bởi `res.ok`. |
| 9 | `pages/TrangChuPage.jsx:261,269`, `pages/GiamSatPage.jsx:267` fallback `evt.db_id`, `evt.created_at` | — | Event trả `id` và `timestamp` — `src/infrastructure/sessions/state.py:100-108` | Fallback không bao giờ dùng (nhánh chính `evt.id`/`evt.timestamp` khớp). |
| 10 | `services/api.js:787-797` `getParentChatHistory`/`sendParentChat` | wrapper tồn tại | `parent_chat_router.py` hoạt động bình thường | **Không page nào import/gọi** → dead code phía FE (màn chat với Bi của phụ huynh chưa được dựng lại sau rebuild). |
| 11 | `services/api.js:728-735` `getDeviceConnectionUrl`, `getRobotLocation`; `api.js:354-356` `getRoomLocation` trả `null` cứng | wrapper tồn tại | endpoint tồn tại | Không page nào gọi — wrapper mồ côi sau rebuild. |

### 2.3. Sai cách xác thực

**Không phát hiện.** FE đã theo đúng chuẩn mới: camera dùng ticket một-lần (`GiamSatPage.jsx:91` xin
`POST /api/camera/ticket`, `:188` gắn `?auth=<ticket>`); cả 3 WebSocket xin ticket qua
`POST /api/ws/ticket` (`api.js:174,208,251`); không còn JWT trên URL ở bất kỳ đâu trong Parent App.
Hai chỗ **docstring backend nói sai** (dễ đánh lừa người bảo trì, không ảnh hưởng runtime):

- `streaming_router.py:7` ghi `GET /api/mom/status — (no auth)` nhưng handler thật đòi
  `require_role("owner","parent")` (`streaming_router.py:252-253`).
- `ops_router.py:336` ghi camera nhận `?auth=<JWT>` nhưng `_camera_auth` chỉ nhận **ticket**
  (`ops_router.py:211-230`).

### 2.4. Các cụm đã xác minh KHỚP (không cần sửa)

- **Auth** (login v2 / child-login / child-profiles / me / refresh / logout): response trả top-level
  `username, is_admin, role, permissions...` đúng như FE đọc (`auth_router.py:299-308,622-629` ↔ `api.js:39,119`).
- **Learning Hub + Exam + Upload đề + Billing + Social** (5 router lớn nhất, ~90 endpoint FE dùng):
  khớp toàn bộ tên field request/response — practice/grade/explain/submit/toeic-sw/speaking-audio/
  custom/upload/edit/overview/gamify/report/method-settings/study-sessions/teach-back/
  billing plans-orders-QR-poll/friends-messages-share-claim đều đối chiếu từng field, không lệch.
- **Tasks/Stars** (`/api/tasks` trả list với key `id` — FE dùng đúng `t.id`), **events chính**,
  **children**, **settings 4 nhóm** (sleep/time-limits/age-filter/notifications), **memories/special**
  (kể cả nút remind-due — `NhatKyPage.jsx:542` có gọi), **entertainment 3 loại** (trừ `duration` ở #7),
  **word/voice quiz**, **knowledge 8 nguồn**, **music**, **story**, **reports/export** (POST blob).

### 2.5. BE có mà FE chưa dùng (liệt kê — KHÔNG phải lỗi)

Nhóm theo lý do, để cân nhắc khi viết contract mới:

- **Dành cho vòng robot/firmware/hệ thống, Parent App không cần gọi**: `POST /api/motor/register`
  (firmware ESP32), `POST /api/robot/location`, `/api/puppet`, `/api/eval/chat` (tool eval),
  `GET /api/status`, `GET /api/mom/status`, `/api/auth/login` (PIN legacy), `/auth/register`.
- **FE rebuild chưa dựng lại UI tương ứng** (ứng viên nối lại hoặc xoá BE):
  `/api/conversations/parent*` (3 endpoint — đã bị thay bằng `/api/parent-chat` nhưng FE cũng chưa dùng
  parent-chat, xem #10), `/api/chats`, `/api/clips/list` + `DELETE /api/clips/{id}`,
  `/api/conversations/homework` + `POST {id}/homework` + `DELETE {id}`, event notes CRUD 4 endpoint +
  `POST /api/events/read_all`, `/api/memories` RAG CRUD + `/api/memories/export`,
  `/api/persona` + `/api/persona/update` (persona gia đình — AdminApp chỉ dùng `/api/admin/persona`),
  `/api/usage/today`, `GET /api/device/connection-qr`, `GET /api/robot/location`,
  WS `/api/audio/stream` (nghe phòng), `/api/webrtc/offer|close`, `/api/video/*` (5 endpoint),
  `/api/education/flashcard/*` + `vocabulary` + `schedule`, `/api/emotion/summary`,
  `/api/motor/forward|backward|left|right|stop|drive|spin` (FE chỉ dùng joystick/home/status),
  `/api/music/pause|repeat|status|lullaby`, `/api/story/personalized`,
  `/api/learning/curriculum`, `/api/learning/streak`, `/api/learning/admin/generate-batch`,
  `POST /api/learning/exams/{id}/submit-speaking` (biến thể JSON), `/api/admin/families*` (3 endpoint),
  10 route knowledge chưa phơi ra UI (`country, number-fact, math, trivia, books, gutenberg, poem, iss, disney, status`).
- **Field BE trả mà FE bỏ qua** (tham khảo khi làm giàu UI): weekly analytics 7 field
  (`turns/words/stories/avg_emotion/daily_activity/emotion/learning`), `overview.family_totals`,
  `report.strong_topics`, `gamify.longest_streak/total_xp`, `usage_today` trong GET time-limits.

---

## BƯỚC 3 — API_CONTRACT.md LỆCH CODE

`docs/API_CONTRACT.md` (v1.0, cập nhật 2026-05-15) tự nhận là "Source of truth cho tất cả REST
endpoints và WebSocket events" — hiện **sai vai trò lẫn sai nội dung**. Code thật có ~230 endpoint;
contract mô tả ~85. Các lệch chia 3 loại:

### 3.1. SAI (contract ghi khác code — nguy hiểm nhất)

| Mục contract | Contract ghi | Code thật | Trạng thái |
|---|---|---|---|
| WebSocket auth (dòng 24-25, 231, 252, 263) | `?token=<access_token>` hoặc `?auth=<access_token>` (JWT trên URL) | Cả 3 WS chỉ nhận **ticket một-lần TTL 45s** xin qua `POST /api/ws/ticket?channel=events\|audio\|mom`; JWT trên URL → close `1008` (`streaming_router.py:64-97,164-167,268-271`) | **SAI** (lỗ hổng V03 đã vá, contract vẫn dạy cách làm cũ) |
| Camera auth (dòng 27-28, 202-205) | Header Bearer hoặc `?auth=<token>` (JWT) | Chỉ nhận **ticket** từ `POST /api/camera/ticket` (adult hoặc con có `child_can_monitor`) qua `?auth=`; JWT bị từ chối (`ops_router.py:204-230`) | **SAI** |
| `POST /api/motor/register` ghi 2 lần: §8 (bảng motor, ngầm cùng auth JWT) và §16 (cột Auth = ❌ không cần) | Hai nơi mâu thuẫn nhau | Handler **đòi JWT** `Depends(get_current_user)` (`wifi_router.py:34-37`). Firmware gọi không kèm Authorization → flow tự đăng ký gãy (Known Gap) | **SAI + tự mâu thuẫn** — §16 sai; §8 đúng về auth nhưng không nói firmware không gọi được |
| Whitelist không cần token (dòng 21-22) | liệt kê `/api/status`, `/api/mom/status` | `/api/status` đòi JWT (`control_router.py:674-675`); `/api/mom/status` đòi role owner/parent (`streaming_router.py:252-253`) | **SAI** |
| `GET /auth/me` (dòng 41) | path `/auth/me` | Thật là `GET /api/auth/me` (`auth_router.py`; route dump không có `/auth/me`) | **SAI path** |
| `POST /auth/change-password` (dòng 42) | POST, path `/auth/...` | Thật là `PUT /api/auth/change-password` | **SAI method + path** |
| §17 `GET /api/stars` | `/api/stars` | Thật là `GET /api/tasks/stars` | **SAI path** |
| §17 RAG Memory `/api/memory`, `/api/memory/{id}`, `/api/memory/clear`, `/api/memory/export` | số ít `memory` | Thật là `/api/memories`, `/api/memories/{id}` (PUT/DELETE), `/api/memories/export`; **không tồn tại** `/api/memory/clear` | **SAI path + endpoint ma** |
| §17 Reports `GET /api/reports/export?format=...` | GET + query | Thật là **POST** body `{format, start_date, end_date, sections, child_id}` (`control_router.py:145-150,1197-1207`) | **SAI method + hình dạng request** |
| §17 `GET /api/tasks` → `{tasks: [...]}`, task có `task_id` | bọc trong `tasks`, key `task_id` | Trả **list trực tiếp**, mỗi task key `id` (map từ `task_id` — `task_manager.py:46`, `control_router.py:1716`) | **SAI hình dạng response** |
| §17 POST `/api/tasks` body `{name, remind_time?, stars?}` | có `stars` | Model chỉ nhận `{name, remind_time}` (`control_router.py:76-82`) | **SAI request** (field `stars` bị lờ) |
| §6 `/api/emotion/monthly` → `{month, breakdown}` | `breakdown` | Trả `{weeks: [{count, happy, neutral, sad, stressed}, ...]}` (`emotion_analyzer.py:356-382`) | **SAI response** |
| §17 sleep `{sleep_time, wake_time}` | 2 field cũ | Model `SleepScheduleIn`: `{enabled, start_time, end_time, days, timezone}` (`control_router.py:129-134`) | **SAI request/response** |
| §13 WS client→server motor commands (dòng 244-250) | mô tả như mọi client gửi được | Motor qua `/ws` bị **bỏ qua nếu ticket role không phải owner/parent** (V03 đợt 2) | **THIẾU điều kiện quyền** |
| §13 WS events server→client (dòng 236-242) | `{"type":"cry_detected"...}`, `{"type":"motion_detected"...}` | Type thật: `cry`, `stranger`, `motion`, `known_face`, `chat` (`src/main.py:261-286`); frame realtime bọc `{"type":"notification","event_type":...}` còn backlog lúc connect gửi event thô (`notifier.py:115-121`, `streaming_router.py:103-112`) | **SAI tên event + thiếu mô tả 2 hình dạng frame** (chính là nguồn gây bug #1 Bước 2) |
| §1 response login v2 (dòng 39) | `{access_token, refresh_token, token_type, user}` | Không có `user` nested; trả top-level `..., username, family_name, is_admin, role, expires_in` (`auth_router.py:299-308`) | **SAI response** |

### 3.2. THIẾU HẲN (code có, contract không nhắc — như user nghi ngờ)

- **Learning Hub + Exam + Upload đề**: ~65 endpoint `/api/learning/*` (subjects/tracks/exams CRUD/
  submit 4 biến thể/practice/mistakes/mastery/modules/lessons/overview/gamify/report/method-settings/
  method-advice/study-sessions/teach-back/generate-personal/questions/upload + admin
  generate/review/papers/queue/promote/dismiss) — **0 dòng trong contract**.
- **Social/friends**: `/api/friends*` (9), `/api/exam-share/{token}` (+claim), share-link — thiếu hẳn.
- **Quota/subscription**: `/api/billing/*` (4) + `/api/admin/billing/*` (4) — thiếu hẳn.
- **Family & permissions**: `/api/family/*` (7 endpoint kể cả `GET/PUT /api/family/permissions`) —
  thiếu hẳn; toàn bộ mô hình `child_can_*` 8 cờ không được contract nhắc tới.
- **Auth mới**: `/api/auth/child-profiles`, `/api/auth/child-login`, `/api/auth/logout-all`,
  `POST /api/ws/ticket`, `POST /api/camera/ticket`.
- **Admin mở rộng**: users (5), config keys/toggles (6), content (4), safety (6), youtube (3),
  radio/search, stats, persona — thiếu hẳn (contract §2 chỉ có families + logs).
- **Khác**: `/api/knowledge/*` (17), `/api/entertainment/jokes`, `/api/entertainment/youtube/channels` (3),
  `/api/parent-chat` (2), `/api/memories/special*` (4), `/api/emotions/monthly` (alias), `/api/chats`,
  `/api/eval/chat`, event notes CRUD + read_all, `/api/education/summary` field mới.

### 3.3. THỪA / MÔ TẢ CŨ

- `DELETE /api/memory/clear` — endpoint không tồn tại (mục duy nhất "thừa" thật sự).
- Các mục còn lại của contract (music, story, video call, webrtc, education flashcard, game, motor
  commands REST, wifi, conversations cơ bản) vẫn tồn tại trong code — nhưng nhiều response shape
  ghi đại khái (`{...}`, "Session info") nên không dùng làm chuẩn đối chiếu được.

---

## BƯỚC 4 — ĐỀ XUẤT ĐỔI VAI (mô tả, chưa thực hiện)

**Nguyên tắc: cái gì code tự sinh được thì không chép tay.** Hiện `API_CONTRACT.md` đang cố làm
"source of truth cho endpoints" — việc đó OpenAPI làm tốt hơn và không bao giờ lỗi thời. Giá trị
thật của một file contract viết tay là những gì OpenAPI **không** diễn tả được.

1. **OpenAPI tự sinh = nguồn chuẩn HÌNH DẠNG API.** Dev/AI mở `https://<host>:8443/docs` hoặc
   `GET /openapi.json` để tra path/method/request. Không duy trì bảng endpoint chép tay nữa.
   (Tuỳ chọn nâng dần, không bắt buộc: thêm `response_model` cho các handler quan trọng để
   `/openapi.json` mô tả được cả response — hiện đa số trả dict thường.)

2. **Thu gọn API_CONTRACT.md** (hoặc đổi tên `API_SEMANTICS.md`) chỉ còn phần OpenAPI mù:
   - **Bảng phân quyền endpoint → cờ `child_can_*`**: endpoint nào adult-only
     (`require_role("owner","parent")`), endpoint nào "người lớn HOẶC con có cờ X"
     (`require_adult_or_perm`), cờ nào gate cụm nào (monitor/journal/sleep/safety/device/upload_exam...).
     Đây là tri thức bảo mật V01–V05 mà OpenAPI không thể hiện — và là phần Protected Fixes.
   - **Các quyết định giao thức**: ticket một-lần TTL 45s cho camera + 3 WS (cấm JWT trên URL,
     kênh `mom` adult-only); motor qua `/ws` chỉ owner/parent; quota 402 → FE bắn event `bi:quota`;
     refresh-rotation; rate-limit login/child-profiles.
   - **Contract WebSocket** (OpenAPI không tả WS): 3 endpoint, cách auth, và **hai hình dạng frame**
     của `/ws` (backlog event thô lúc connect vs frame realtime `{"type":"notification","event_type":...}`)
     — chính vì không ghi rõ chỗ này mà sinh bug #1 Bước 2.
   - **Ngữ nghĩa field không hiển nhiên**: `hours` trong weekly analytics là ước lượng
     `conversations*0.1` (không phải phút đo thật); `emotion.dominant` là enum chuỗi; event key là
     `id`/`timestamp`; `GET /api/tasks` trả list trần với key `id`; danh mục `type` sự kiện thật
     (`cry/stranger/motion/known_face/chat`).
   - **Quy ước lỗi** (giữ từ contract cũ, thêm 402 quota + 1008 WS close).
   - **Ghi chú tích hợp thiết bị**: `POST /api/motor/register` đòi JWT nhưng firmware không gửi —
     flow gãy, chờ quyết định device-auth (link Known Gaps).
3. **Quy trình**: bỏ câu "Cập nhật file này khi thêm/xóa endpoint" — thay bằng "hình dạng API xem
   `/docs`; file này chỉ cập nhật khi đổi **phân quyền, giao thức, hoặc ngữ nghĩa**". Ít mục hơn
   → ít mục thối hơn.

**Mục lục file mới đề xuất** (chờ user duyệt rồi mới viết):

```
API_CONTRACT.md (v2 — semantics only)
  0. Vai trò file này vs /docs (OpenAPI)
  1. Mô hình xác thực: JWT + refresh rotation + ticket một-lần (camera/WS) + rate-limit
  2. Bảng phân quyền: endpoint ↔ require_role / require_adult_or_perm(cờ child_can_*)
  3. WebSocket contract: /ws, /api/audio/stream, /api/mom/audio (auth, 2 hình dạng frame, motor gating)
  4. Ngữ nghĩa field dễ hiểu nhầm (hours, dominant, tasks list, event keys, 2 whitelist thật)
  5. Quy ước lỗi: 4xx/5xx + 402 quota (event bi:quota) + WS 1008
  6. Thiết bị/firmware: motor/register, wifi, giới hạn hiện tại
```

---

## PHỤ LỤC — Việc nên làm tiếp (chờ user quyết, chưa làm gì)

Ưu tiên sửa theo giá trị nhìn thấy của phụ huynh (đều là fix nhỏ 1-2 file):

1. **#1 cảnh báo realtime cry** — quyết định chuẩn hoá về một hình dạng frame WS (khuyên: FE đọc
   `evt.event_type || evt.type`; hoặc BE phát event thô thống nhất) + bỏ/định nghĩa lại type `safety`.
2. **#2 tab Bài tập Nhật ký** — thêm `is_homework` vào SELECT của `GET /api/conversations` (1 dòng SQL)
   hoặc FE chuyển sang `/api/conversations/homework`.
3. **#3-#5 Trang chủ** — quyết định nguồn số liệu thật (learning_minutes/homework_count có thể lấy từ
   `/api/learning/report`), sửa nhãn "Phút học" cho `hours`.
4. **#6 emoji cảm xúc, #7 duration video** — map enum→emoji phía FE; bỏ cột duration hoặc thêm vào BE.
5. Dọn dead code FE (#8-#11) + 2 docstring backend (mục 2.3) trong một commit vệ sinh.
6. Viết lại API_CONTRACT.md theo Bước 4 sau khi user duyệt mục lục.
