# PLAN BACKEND/SYSTEM V1 — ROBOT BI

> Home Hub, Single-Family, Multi-Robot-Ready
> Ngày: 2026-07-03 · Người lập: Fable 5 (plan-only) · Người duyệt scope: user
> Mọi nhận định hiện trạng đã xác minh trực tiếp trên code (file:line), không lấy từ docs.
> File này là plan thực thi; PROJECT.md vẫn là source of truth về rules/protected fixes.

## 0. Quyết định đã chốt (user, 2026-07-03)

| # | Câu hỏi | Quyết định |
|---|---|---|
| 1 | DeepSeek giữ hay bỏ? | **GIỮ** làm provider thứ 6 (last resort). Phase 0 sửa Protected Fix trong PROJECT.md từ 5-provider → 6-provider chain. User chấp nhận rủi ro privacy (hội thoại trẻ có thể tới DeepSeek API khi 5 provider trước đều fail) — ghi nhận là accepted risk, có ghi chú trong PROJECT.md. |
| 2 | Robot Display V1 chạy trên gì? | **CHỜ MÀN THẬT** (ESP32/màn vật lý). Phase 3 chỉ làm phía backend (WS device + events) và verify bằng browser trên LAN; client display vật lý làm khi có phần cứng. |
| 3 | Hướng kết nối motor (đảo chiều robot→hub ngay hay 2 bước)? | **ĐẢO CHIỀU ROBOT→HUB NGAY** khi sửa firmware. Không làm transition handshake 2 bước nếu đã nạp firmware mới; firmware motor sẽ làm client kết nối về hub bằng device token. |
| 4 | Cần remote access không? | **CÓ** — bố mẹ truy cập Parent App khi đi làm. Giữ Cloudflare **named tunnel** (không dùng quick tunnel cho sử dụng thật); siết quy tắc: device endpoints LAN-only, mọi surface qua tunnel đều JWT + rate-limit; Cloudflare Access là hardening tùy chọn Phase 5. |
| 5 | Video call V1? | **CHUYỂN V2**. Không đưa video call vào V1 để tránh mở thêm bề mặt camera/audio/UI khi nền device/display/routine chưa xong. |
| 6 | Dock / "về đế sạc" V1? | **CHUYỂN DOCK THẬT SANG V2**. V1 chỉ sửa contract/UI để không giả vờ "về đế" khi firmware hiện chỉ stop motor. |
| 7 | Family Routine Mode? | **V1 MUST-HAVE**. Đây là lớp trải nghiệm gia đình cốt lõi, làm sau contract/device/display backend. |
| 8 | Ambient Life / Solo Play Mode? | **V2** sau khi màn hình robot vật lý ổn định và nối backend thật. |
| 9 | Gateway Orange Pi? | **KHÔNG DÙNG V1**. PC/laptop giữ vai trò Home Hub. |
| 10 | Camera/vision? | **KHÔNG DÙNG V1**. Camera mua và tích hợp sau; không làm camera AI/vision trong V1. |

---

## 1. Executive Summary

**Hướng làm đúng nhất:** backend-first theo trình tự **contract → foundation → vertical slice**, không code theo chiều rộng.

- **Contract trước:** 3 client (Parent App, Robot Display, firmware ESP32) đang nói 3 "ngôn ngữ" khác nhau với backend — Robot Display expect message type không tồn tại, firmware register không có auth trong khi backend đòi JWT, event face phát ra dưới dạng `str(dict)` không parse chuẩn được. Build tính năng mới trên nền contract lệch là làm lại hai lần. Phase 0-1 chốt source-of-truth và đóng băng contract API/event.
- **Foundation tiếp theo:** `robot_id` + device registry + device token là nền của gần như mọi mục V1 (display, motor, routine, ESP32-S3 audio, multi-robot V2). Làm sớm (Phase 2) để mọi slice sau "sinh ra đã có robot_id", không retrofit.
- **Vertical slice sau cùng:** mỗi tính năng lớn (Display integration, Routine Mode, Ops) làm trọn một lát dọc DB→API→event→test rồi mới sang lát kế, để FE (user tự làm) luôn có contract ổn định để bám.

**Vì sao không code mọi ý tưởng cùng lúc:** (1) FE đang được thiết kế song song — contract đổi giữa chừng phá cả hai phía; (2) codebase có nhiều Protected Fixes đan xen (safety pipeline, WS fail-closed, auth rotation) — thay đổi rộng cùng lúc dễ regress những thứ đã hardening kỹ; (3) test suite là 1 file tuần tự 9.594 dòng — mỗi đợt thay đổi lớn phải xanh toàn bộ trước khi chồng tiếp; (4) nhiều mục phụ thuộc phần cứng chưa tồn tại (ESP32-S3 audio/màn hình) — code trước khi có contract phần cứng là code chết.

---

## 2. Current-State Backend Reality (đã xác minh trên code)

### 2.1 Đã có thật (chắc, đang chạy)

| Mảng | Bằng chứng |
|---|---|
| Auth đầy đủ | Argon2id + JWT HS256, access 60′ + refresh 30 ngày, rotation + reuse-detection thu hồi toàn bộ (`auth.py:282-347`), `token_version`, claim `role` (owner/parent/child), `require_role` (`auth.py:391-406`), rate-limit login 5 sai/15′ qua `login_attempts` |
| Family isolation | WS broadcast fail-closed khi thiếu family_id (`state.py:62-69`); RAG `where={"family_id":...}` (`rag_manager.py:212`); router chính scope theo family từ JWT; `delete_family_record` dọn đủ bảng con |
| LLM chain | `ai_engine.py:23` — **6 provider**: Cerebras → Groq → Sambanova → Gemini → Cloudflare → **DeepSeek (last resort)**; model từ `config.json`; cooldown Cerebras/Groq |
| Safety 4 module + thứ tự cố định | EmotionRiskDetector chạy **trước** PIIFilter (`main.py:610,816`), ManipulationGuard 2 chiều, SafetyFilter 3 lớp post-LLM/pre-TTS (`main.py:678,951`) — đúng Protected Fix |
| API bề mặt rộng | 23 router (`server.py:103-125`): learning hub/exam (spec 007 Lớp 1), education, memories + special memories, events/notes, settings, family/permissions, admin (9 mảng), knowledge, game/music/story, motor (clamp 5s), wifi, parent-chat |
| WS hiện có | `/ws` (event, family-scoped), `/api/audio/stream`, `/api/mom/audio` — cả 3 auth bằng **ticket một-lần TTL 45s** qua `?auth=`, xin trước bằng `POST /api/ws/ticket?channel=events\|audio\|mom`; JWT trên URL bị từ chối, close 1008 (`streaming_router.py:63-83`) |
| Ops một phần | `/health` probe DB; HTTPS self-signed tự sinh; Cloudflare named tunnel + quick tunnel fallback (`ops_router.py:58-142`) |
| Test | `tests/run_tests.py` ~106 group, chạy headless không cần hardware, gần nhất 740/740 PASS |

### 2.2 Partial (có nhưng lệch/dở)

- **Robot Display**: `index.html` (màn mặt chính, 480×320) **không có WebSocket nào** — chỉ điều khiển qua `window.RobotDisplay.*` + demo bar. `face.html`/`flashcard.html` có WS nhưng nối `/ws/display` — **endpoint không tồn tại**; và expect type `speaking/listening/state_change/emotion/flashcard_*` trong khi backend phát `{"type":"notification","event_type":"face_mode","message":"<str(dict)>"}` (`notifier.py:109-124`, `face_animator.py:37-70`). Hai bên hoàn toàn không khớp.
- **Firmware register**: firmware POST `/api/motor/register` **không auth header** (`Robot_BI.ino:50-53`), TLS `setInsecure()`; backend đòi JWT (`wifi_router.py:34`) → flow đăng ký tự động hiện **gãy** (chỉ chạy được nếu gọi register thủ công bằng JWT).
- **Motor WS**: robot là WS **server** port 81 **không auth** (`Robot_BI.ino:259-299`) — ai trong LAN cũng điều khiển được motor. Watchdog thật là **2000ms** (`Robot_BI.ino:40`), không phải 500ms như ghi chú spec 008.
- **Pairing**: bảng `device_pairing_codes` + `GET /api/device/connection-qr` đã có (`control_router.py:1199`, purposes `parent_app|robot_display|esp32`) nhưng **không có bước claim** — code sinh ra chưa đổi được thành credential thiết bị.
- **WebRTC/video call**: router tồn tại, chưa test thiết bị thật.
- **Wake word**: disabled mặc định, chưa train.
- **TTS**: edge-tts cần internet, fallback pyttsx3.

### 2.3 Placeholder (không được coi là chức năng thật)

- `follow_me.py`, `dock_charger.py`, `face_recognizer.py`, `fall_detector.py` — stub.
- Firmware `go_home` = **chỉ stop motor** (`Robot_BI.ino:280`) → nút "Về đế sạc" trong MonitorPage gọi `/api/motor/home` thực chất chỉ dừng. Placeholder đang **lộ ra như chức năng thật** — vi phạm tiêu chí V1.
- MonitorPage: "Lịch sử di chuyển", "Thời gian online" — placeholder trung thực (đã ghi "chưa hỗ trợ", OK).

### 2.4 Thiếu hẳn

- **robot_id / device registry / device token**: grep = 0 kết quả. Robot là singleton theo env `FAMILY_ID` + env `MOTOR_WS_URL`.
- **Routine engine**: không có module morning/study/play/quiet/bedtime nào. Gần nhất: role modes AI (`role_manager.py`), sleep schedule settings, living state 7 trạng thái, bedtime guard 22:00-07:00 trong micro moments.
- **Backup tự động** DB/Chroma: không có.
- **Network audio endpoint cho ESP32-S3**: không có (audio WS hiện chỉ phục vụ browser).
- **Service/auto-restart** cho robot runtime: không có trong repo (chỉ `start_robot.bat` Windows).

---

## 3. Scope Freeze

Giữ nguyên phân nhóm trong brief đã chốt: **V1 Must-have** 14 mục; **V1 Optional** 7 mục; **V2/Later** 13 mục; **Not Now** 9 mục. Plan chỉ phục vụ đúng scope này.

### Điều chỉnh scope đã chốt

1. **`robot_capabilities` và `robot_status` không tách bảng riêng** → cột `capabilities_json` + cụm cột status snapshot trên bảng `robots` (chi tiết mục 5).
2. **Video call cơ bản (V1 Optional #5) → V2**: webrtc_router chưa test thiết bị thật, chưa có camera/màn — giữ trong V1 chỉ tăng bề mặt test.
3. **Dock command (V1 Optional #6) → V2**: `go_home` firmware là fake, không có cảm biến dock; V1 chỉ làm "honest labeling" (đổi nhãn/ẩn nút).
4. **Bổ sung vào V1 Must-have #13**: xử lý nút "Về đế sạc" (fix nhãn/contract, không phải feature mới).
5. **Gateway Orange Pi và camera/vision → sau V1**: PC/laptop là Home Hub V1; camera mua/tích hợp sau, không làm vision trong V1.

---

## 4. Target Architecture

```
                ┌──────────────────── HOME HUB (PC, FastAPI src/api/server.py) ────────────────────┐
                │                                                                                    │
Parent App ──JWT──▶ REST /api/*      RoutineEngine (mới, src/routine/)   Runtime giọng nói (main.py) │
(React SPA,  ◀─WS /ws (JWT)── EventBus/notifier ─▶ envelope {type, family_id, robot_id, ts, data}   │
 local + named tunnel)                                                                               │
                │        ▲                                                                           │
Robot Display ─WS /ws/device (device token)──┘   SQLite runtime/robot_bi.db   ChromaDB runtime/chroma_db
(chờ màn thật; verify bằng browser LAN)          (families/users/robots/routine_*)  (family-scoped RAG)
                │                                                                                    │
ESP32 motor ──HTTPS register/heartbeat (device token)──▶ Device API /api/device/* (LAN-only)         │
            ──WS/WSS client bằng device token──▶ Hub gửi lệnh motor qua kênh device đã xác thực       │
ESP32-S3 audio (Phase 6, contract-only V1) ── WS binary PCM + control JSON (device token)            │
                └────────────────────────────────────────────────────────────────────────────────────┘
```

**Trục identity (4 tầng, cố định từ V1):**

- `family_id` — tenant. Mọi dữ liệu, event, thiết bị thuộc đúng 1 family. Giữ nguyên isolation hiện có.
- `user_id` (+ `role` owner/parent/child) — con người, đã có.
- `child_profile_id` — hồ sơ trẻ, đã có (1↔1 tài khoản con).
- `robot_id` — **mới**, định danh thiết bị vật lý. Một family có N robot; mỗi robot có tên, capabilities, token, status, last_seen, firmware_version.

**Nguyên tắc multi-robot-ready mà không làm multi-robot:** V1 chạy 1 robot = 1 record "default robot" tự tạo; mọi API/event mới đều **có chỗ** cho `robot_id` (cột DB, field event, param optional mặc định = robot duy nhất). V2 chỉ bỏ default hóa + thêm selector. Không P2P: mọi giao tiếp robot↔robot (V2) đi qua hub, dưới quyền phụ huynh.

**Robot Display:** là client "device" (không phải user) — kết nối WS bằng device token, chỉ **nhận** event nhóm display (face/routine/flashcard), không bao giờ nhận nội dung dành cho phụ huynh, không gửi lệnh. V1: backend sẵn sàng, verify bằng browser; màn vật lý làm khi có phần cứng (quyết định #2).

**Remote access (quyết định #4):** Parent App dùng được từ ngoài nhà qua **named tunnel** (URL cố định). Device endpoints (`/api/device/*`, claim/register/heartbeat) **LAN-only** — từ chối khi kết nối không phải IP private. Không dùng quick tunnel cho sử dụng thật.

---

## 5. Data Model Plan

Idiom migration: theo đúng kiểu hiện có của `db.py` — `CREATE TABLE IF NOT EXISTS` + `ALTER TABLE ADD COLUMN` guard bằng `PRAGMA table_info` (như `db.py:788-790`), seed idempotent `INSERT OR IGNORE`.

### 5.1 `robots` (mới)
- **Mục đích:** registry thiết bị robot của gia đình; nguồn sự thật cho tên/trạng thái/capabilities/firmware.
- **Cột:** `robot_id TEXT PK` (uuid4 hex) · `family_id TEXT NOT NULL` · `name TEXT` (mặc định "Bi") · `capabilities_json TEXT` (list: `["motor","display","audio_out","audio_in"]`) · `firmware_version TEXT` · `status TEXT` (`online|offline|disabled`) · `last_seen TEXT` · `battery_pct INTEGER NULL` · `ip TEXT NULL` · `port INTEGER NULL` · `is_active INTEGER DEFAULT 1` · `paired_at TEXT NULL` · `created_at TEXT`.
- **Quan hệ:** `family_id → families`. Không quan hệ trực tiếp user/child.
- **Rủi ro migration:** thấp (bảng mới). Cần **backfill 1 default robot** cho family của env `FAMILY_ID` khi init (idempotent).
- **Dữ liệu cũ:** không ảnh hưởng; `MOTOR_WS_URL` env trở thành giá trị runtime gắn với default robot.

### 5.2 `robot_tokens` (mới)
- **Mục đích:** credential thiết bị — mirror pattern `auth_tokens`.
- **Cột:** `token_id TEXT PK` · `robot_id TEXT NOT NULL` · `token_hash TEXT NOT NULL` (sha256 token thô; token thô chỉ trả 1 lần lúc claim/rotate) · `created_at` · `expires_at TEXT NULL` (NULL = không hết hạn, thiết bị trong nhà) · `revoked_at TEXT NULL` · `last_used_at TEXT NULL`.
- **Quan hệ:** `robot_id → robots` (family lấy qua JOIN — **không tin family từ request**).
- **Rủi ro:** thấp. Index `(token_hash)` để verify O(1).

### 5.3 `robot_status` — đề xuất KHÔNG tách bảng
Snapshot (`status/last_seen/battery/ip/port`) để trên `robots`, cập nhật qua heartbeat. Lịch sử nếu cần ghi `events` type `system`. Tách bảng chỉ khi V2 cần time-series thật.

### 5.4 `robot_capabilities` — đề xuất KHÔNG tách bảng
`capabilities_json` trên `robots`. Backend validate theo allowlist capability khi register/heartbeat.

### 5.5 `robot_location_metadata` (sửa)
- **Hiện tại:** PK = `family_id` (`db.py:1244`) — 1 vị trí/nhà.
- **Đích:** PK `(family_id, robot_id)`; thêm cột `robot_id` backfill = default robot.
- **Rủi ro migration: TRUNG BÌNH** — SQLite không đổi PK bằng ALTER; phải rebuild (CREATE mới → copy → DROP → RENAME) trong 1 transaction. Handler `GET/POST /api/robot/location` (`control_router.py:1255,1270`) đổi theo (nhận `robot_id` optional).
- **Dữ liệu cũ:** 1 dòng/family map sang default robot — không mất dữ liệu.

### 5.6 `routine_profiles` (mới)
- **Mục đích:** cấu hình hành vi cho 5 mode V1.
- **Cột:** `profile_id TEXT PK` · `family_id TEXT NOT NULL` · `mode_key TEXT CHECK IN ('morning','study','play','quiet','bedtime')` · `display_name TEXT` · `settings_json TEXT` · `is_enabled INTEGER DEFAULT 1` · `updated_at`. **UNIQUE(family_id, mode_key)** — V1 đúng 5 profile/family, seed mặc định an toàn khi init family.
- **`settings_json` schema (contract cho FE Settings):** `proactivity` (`off|low|normal`) · `tts` `{volume: 0-100, max_sentences: int, style: "normal"|"soft"}` · `content` `{games, videos, music, stories, quiz: bool}` · `display_state` (string map sang face mode/theme) · `motor_allowed` (bool — chỉ ảnh hưởng hành vi tự phát, KHÔNG chặn lệnh phụ huynh trực tiếp) · `reminders` (bool) · `notify_parent_on_enter` (bool) · `llm_directives` (text ngắn, inject vào system context).
- **Rủi ro:** validate settings_json server-side bằng schema cứng — cap độ dài + collapse newline cho `llm_directives` (chống prompt-injection từ chính UI, cùng lý do fix `role_manager` task_goal trước đây).

### 5.7 `routine_rules` (mới)
- **Mục đích:** lịch tự động kích hoạt mode.
- **Cột:** `rule_id TEXT PK` · `family_id` · `profile_id → routine_profiles` · `days_json` (list 0-6) · `start_time "HH:MM"` · `end_time "HH:MM"` (end < start = qua đêm — bắt buộc test) · `priority INTEGER` (lớn thắng) · `robot_id TEXT NULL` (V1 luôn NULL; chừa chỗ V2 per-robot) · `is_enabled`.
- **Rủi ro:** logic overlap/qua-đêm xử lý ở engine + test kỹ, không xử lý ở SQL.

### 5.8 `active_routine_state` (mới)
- **Mục đích:** trạng thái mode đang hiệu lực (nguồn sự thật runtime, sống qua restart).
- **Cột:** `family_id TEXT PK` (V2 rebuild sang `(family_id, robot_id)` — cùng kỹ thuật 5.5) · `mode_key TEXT NULL` (NULL = normal) · `profile_id` · `source ('schedule'|'manual')` · `activated_at` · `override_until TEXT NULL` · `updated_at`.

### 5.9 `routine_events` (mới)
- **Mục đích:** audit log routine — tách khỏi `events` vì `events.type` là enum đóng 8 giá trị FE đang map badge, và log routine tần suất cao không nên vào feed phụ huynh.
- **Cột:** `id INTEGER PK AUTOINCREMENT` · `family_id` · `robot_id NULL` · `mode_key` · `action ('enter'|'exit'|'override_start'|'override_end'|'content_blocked')` · `source` · `ts` · `metadata_json`.
- **Retention:** cap per-family (vd 2.000 dòng, dọn cũ nhất khi vượt).
- **Notification phụ huynh** (khi `notify_parent_on_enter=true`): ghi thêm 1 event vào `events` với `type='routine'` (**enum mới** — FE thêm 1 dòng badge meta; ghi rõ trong FE contract).

### 5.10 `ambient_life_settings` — KHÔNG tạo ở V1
V2 dùng key `ambient_life` trong settings_json per-robot. V1 chỉ reserve tên event (mục 7).

---

## 6. API Contract Plan

Quy ước: lỗi dạng FastAPI chuẩn `{"detail": ...}`; auth "JWT" = `Depends(get_current_user)`; "owner/parent" = `require_role('owner','parent')`; "device" = device token header `Authorization: Bearer <token>` (validate hash `robot_tokens`, robot `is_active`, cập nhật `last_used_at`). **Family isolation mặc định:** mọi truy vấn robot/routine đều `WHERE family_id = <family từ JWT hoặc từ robot của device token>` — không bao giờ nhận family_id từ request body.

### 6.1 Auth/Family — đã có, đóng băng contract
`POST /auth/login/v2`, `/auth/refresh`, `/auth/logout`, `GET /api/auth/me` (trả `role`+`permissions`), `GET /api/auth/child-profiles` (public), `POST /api/auth/child-login`, `POST/GET/PUT/DELETE /api/family/*` (owner). Không sửa — Protected Fixes. **FE:** LoginPage, FamilyMembers, SettingsOverlay.

### 6.2 Robot Registry (mới — Phase 2)

| API | Auth | Request | Response | Lỗi |
|---|---|---|---|---|
| `GET /api/robots` | JWT (mọi role) | — | `{robots: [{robot_id, name, capabilities, status, last_seen, battery_pct, firmware_version, is_active, paired_at}]}` | — |
| `POST /api/robots` | owner | `{name, capabilities?}` | robot object (chưa paired) | 422 name rỗng |
| `PATCH /api/robots/{robot_id}` | owner | `{name?, is_active?}` | robot object | 404 không thuộc family |
| `DELETE /api/robots/{robot_id}` | owner | — | `{deleted: true}` — revoke toàn bộ token + đóng WS device | 404; 409 robot duy nhất đang online (cần `?force=1`) |
| `POST /api/robots/{robot_id}/pairing-code` | owner | `{purpose: "esp32_motor"\|"robot_display"\|"esp32_audio", ttl_seconds?}` | `{pairing_code, expires_at}` (tái dùng `device_pairing_codes` + cột `robot_id`) | 404 |
| `POST /api/robots/{robot_id}/tokens/rotate` | owner | — | `{device_token}` (hiện 1 lần; token cũ grace 10′) | 404 |
| `POST /api/robots/{robot_id}/tokens/revoke` | owner | — | `{revoked: n}` | 404 |

**robot_id rule:** mọi path verify robot thuộc family của JWT. **FE:** Settings → "Robot của gia đình" (danh sách, đổi tên, pairing QR, revoke); tương lai robot selector.

### 6.3 Device Pairing (mới — Phase 2, phía thiết bị)

| API | Auth | Request | Response | Lỗi |
|---|---|---|---|---|
| `POST /api/device/claim` | **public + pairing code**; rate-limit theo IP; **LAN-only** (tái dùng `_is_private_ip`, `wifi_router.py:26`) | `{pairing_code, device_info: {kind, firmware_version, capabilities}}` | `{robot_id, device_token, ws_url}` | 400 code sai/hết hạn/đã dùng; 429; 403 IP không private |

Code single-use, TTL mặc định 5′, lưu hash (pattern `device_pairing_codes` sẵn có).

### 6.4 Robot Status/Health (mới — Phase 2)

| API | Auth | Request | Response |
|---|---|---|---|
| `POST /api/device/register` | device | `{ip, port, firmware_version?, capabilities?}` | `204` — thay thế `/api/motor/register`: set motor WS URL **cho đúng robot đó**, validate IP private |
| `POST /api/device/heartbeat` | device | `{status?, battery_pct?, firmware_version?}` | `204` — cập nhật `last_seen/status`; hub tự đánh `offline` khi quá 3× chu kỳ heartbeat (đề xuất 60s, khớp keepalive firmware) |
| `GET /api/robots/{robot_id}/status` | JWT | — | `{status, last_seen, battery_pct, ip, wifi, firmware_version}` |

**Transition:** `/api/motor/register` (JWT) giữ song song 1 phase rồi gỡ. **FE:** MonitorPage panel "Thiết bị & kết nối" chuyển sang `GET /api/robots/{id}/status`.

### 6.5 Motor/Monitor — đã có, thêm robot_id
- Giữ nguyên `POST /api/motor/forward|backward|left|right|stop|drive|joystick|spin`, `GET /api/motor/status`, clamp 5s.
- Thêm param optional `robot_id`. **Rule:** không truyền → robot duy nhất của family; family >1 robot mà không truyền → 409 (chỉ xảy ra V2).
- `POST /api/motor/home`: **đổi semantic thành "dừng an toàn"** hoặc trả `{supported: false}` khi robot không có capability `dock` — FE đổi nhãn nút. Không giả vờ về đế.
- **FE:** MonitorPage (joystick interval 150ms giữ nguyên — watchdog firmware thật 2000ms, xem Risk #9).

### 6.6 Robot Display WS — xem mục 7 (`WS /ws/device?token=<device_token>`).

### 6.7 Learning Hub — đã có, đóng băng contract

> ⚠️ Cập nhật 2026-07-10: điều khoản freeze dưới đây **ĐÃ ĐƯỢC MỞ** cho các cụm của sáng kiến
> FE Rebuild + BE Alignment (PROJECT.md mục Active Initiative, duyệt 2026-07-05) — Phase 3 đã
> thêm hợp lệ ~65 endpoint learning/upload/quota/social (xem `docs/PLAN_BACKEND_PHASE3.md`).
> Giữ nguyên văn dưới đây làm mốc lịch sử contract V1; KHÔNG còn hiệu lực cấm-thêm-endpoint.

`GET /api/learning/subjects|tracks|exams|mistakes|mastery|practice|progress|streak`, `POST /api/learning/practice/grade|explain|exams/parse-text|exams/custom`, exam submit (thường/TOEIC S&W/speaking-audio), `GET /api/education/*`. Không thêm endpoint mới V1 (adaptive difficulty V1 Optional — nếu làm chỉ thêm field `difficulty` vào `GET /api/learning/practice`). **FE:** LearningHubPage + components (helper `api.js` đã trỏ path thật).

### 6.8 Memories — đã có + 2 endpoint data-lifecycle (Phase 5)
Đã có: `GET/POST/PUT/DELETE /api/memories`, `GET /api/memories/export`, `GET/POST/DELETE /api/memories/special`, `POST /api/memories/special/remind-due`.
Bổ sung V1: `POST /api/family/export` (owner — gộp conversations/memories/settings thành 1 file) và `DELETE /api/family/data` (owner + confirm — dùng `delete_family_record` sẵn có). **FE:** JournalPage, SpecialMemories, Settings.

### 6.9 Notifications — đã có + 1 enum mới
`GET /api/events`, `POST /api/events/read_all`, notes CRUD, `GET/POST /api/settings/notifications`. Thêm `events.type = 'routine'`. PWA push (V1 Optional): bảng `push_subscriptions` sẵn — nếu làm chỉ thêm `POST /api/push/subscribe` + pywebpush.

### 6.10 Family Routine Mode (mới — Phase 4)

| API | Auth | Request → Response |
|---|---|---|
| `GET /api/routine/profiles` | JWT | → `{profiles: [5 × {mode_key, display_name, settings, is_enabled}]}` |
| `PUT /api/routine/profiles/{mode_key}` | owner/parent | `{settings, is_enabled?}` → profile; 422 schema sai |
| `GET /api/routine/rules` | JWT | → `{rules: [...]}` |
| `POST /api/routine/rules` | owner/parent | `{mode_key, days, start_time, end_time, priority?}` → rule; 422 giờ sai format |
| `PUT/DELETE /api/routine/rules/{rule_id}` | owner/parent | 404 khác family |
| `GET /api/routine/state` | JWT (con đọc được) | → `{mode_key, source, activated_at, override_until}` |
| `POST /api/routine/override` | owner/parent | `{mode_key, duration_minutes}` (cap 12h) → state |
| `DELETE /api/routine/override` | owner/parent | → state (về schedule) |
| `GET /api/routine/events?limit=` | owner/parent | → log |

**FE:** trang/section "Nhịp sinh hoạt": 5 card mode + toggle content + schedule editor + nút override nhanh ("Bật Study Mode 1 giờ").

### 6.11 Settings — đã có, đóng băng (`/api/settings/age-filter|time-limits|sleep|notifications`, WiFi, connection-qr).

### 6.12 Future multi-robot (V2 — chỉ reserve)
`GET /api/robots` đã multi sẵn; motor/routine/display có slot robot_id; robot-to-robot message V2 = `POST /api/robots/{id}/relay-message` (parent-approved, qua hub) — giữ chỗ tên, không thiết kế chi tiết.

---

## 7. WebSocket/Event Contract

**Envelope chuẩn (mọi event, cả 2 kênh):**
```json
{ "type": "<event_type>", "family_id": "<fid>", "robot_id": "<rid>|null",
  "ts": "<ISO8601>", "data": { } }
```

**Hai kênh:**
- `WS /ws?auth=<ticket>` — Parent App (đã có; ticket một-lần TTL 45s, **không phải JWT**). Nhận tất cả type. Fail-closed theo family_id (giữ nguyên `state.py`).
- `WS /ws/device?token=<device_token>` — **mới**, cho Robot Display (sau này ESP32-S3). Join theo family + tag robot_id. **Chỉ nhận** allowlist: `face_mode, face_emotion, routine_state, learning_flashcard, ambient_life_action` — **không bao giờ** nhận `notification`/`robot_status` (nội dung phụ huynh không xuống màn trẻ). Device socket là output-only ở V1 (không gửi lệnh).

**Fix bắt buộc ở notifier:** `data` phải là **JSON object thật** (hiện `notifier.py` phát `str(dict)` trong field `message`). Transition: giữ field `message` cũ song song 1 phase cho Parent App hiện tại.

| type | data | Sender → Receiver | Khi nào phát | Safety/auth |
|---|---|---|---|---|
| `face_mode` | `{mode: idle\|listening\|thinking\|talking\|sleeping}` | runtime (`face_animator`) → display + parent | mỗi lần đổi trạng thái hội thoại. Mapping: `speaking`≡`talking`; các type cũ của face.html bị thay bằng event này | family-scoped; display qua device token |
| `face_emotion` | `{emotion: happy\|sad\|excited\|angry\|surprised\|neutral}` | runtime → display + parent | sau phân tích cảm xúc câu trả lời | như trên |
| `routine_state` | `{mode_key: morning\|study\|play\|quiet\|bedtime\|null, source, override_until}` | RoutineEngine → display + parent | enter/exit/override mode. **Một event duy nhất thay cho 4 event study/play/quiet/bedtime riêng lẻ** | như trên |
| `robot_status` | `{status: online\|offline, battery_pct, firmware_version}` | hub (heartbeat watcher) → **parent only** | khi trạng thái đổi | KHÔNG xuống display |
| `notification` | `{event_type, message, event_id}` | notifier → **parent only** | như hiện tại (cry, special_memory_due, routine…) | KHÔNG xuống display |
| `learning_flashcard` | `{action: show\|next\|prev\|flip\|hide, card?: {emoji, word, phonetic, meaning, current, total, language, subject}, cards?}` | hub (learning runtime) → display | phiên flashcard — payload khớp `showFlashcard` mà `index.html:1501-1530` parse sẵn | family+robot-scoped |
| `ambient_life_action` | `{action, params}` — **reserved V2** | hub → display | V2 | quiet/bedtime/study chặn ở engine |

**`sleeping/speaking/listening/thinking`** là giá trị của `face_mode`, không phải event riêng — display render bằng `window.RobotDisplay.setMode()` có sẵn.

---

## 8. Family Routine Mode Plan

**Behavior model:** RoutineEngine (module mới `src/routine/routine_engine.py`) là state machine per-family: `resolve(now) = override đang hiệu lực → rule khớp giờ có priority cao nhất → normal`. Engine là nguồn sự thật duy nhất; subsystem **hỏi engine**, engine không gọi ngược lung tung.

**Routine priority:** `manual override > schedule rule (priority desc, rule tạo sau thắng khi bằng) > normal`. Override có `override_until` bắt buộc (không override vô hạn).

**Schedule rules:** đánh giá mỗi phút (asyncio task nền, không thêm dependency); xử lý qua-đêm (bedtime 21:00→06:30); timezone từ `sleep_schedule_settings.timezone` sẵn có.

**Manual override:** API 6.10. (Override bằng giọng phụ huynh = V2.)

**Parent controls:** chỉnh 5 profile + rules + override (owner/parent); con chỉ đọc `GET /api/routine/state`.

**Child experience:** khi đổi mode, Bi nói đúng **một câu** thông báo dịu (template cố định per mode, qua SafetyFilter như mọi TTS), display đổi theo `routine_state`. Không dùng ngôn ngữ tạo áp lực/tội lỗi (template được review, không sinh bằng LLM).

**Integration:**
1. **LLM system prompt:** `role_manager`/system context nhận block `llm_directives` + hint mode (Study: "trả lời ngắn, hướng về bài học"; Bedtime: "giọng nhẹ, gợi ý đi ngủ"). Inject **trước** LLM — SafetyFilter vẫn post-LLM, không đổi pipeline Protected.
2. **Content permissions:** enforcement **server-side** tại `game_router`/`music_router`/`story_router`/entertainment + trong runtime voice: dependency chung `require_content_allowed(kind)` đọc engine. Bị chặn → 403 message thân thiện + `routine_events(action='content_blocked')`. Chỉ chặn **tài khoản con và runtime robot**; phụ huynh không tự khóa mình.
3. **Display/TTS/motor:** phát `routine_state`; TTS nhận `volume/max_sentences/style` hint (tham số mới của speak, không đụng channel/streaming Protected); `micro_moments`/`proactive_behaviors` đọc `proactivity` (quiet/bedtime: chỉ cảnh báo quan trọng như cry). Bedtime guard 22:00-07:00 hiện có **giữ làm floor an toàn** — routine chỉ siết thêm, không nới lỏng.
4. **Notifications/events:** enter mode + `notify_parent_on_enter` → event `type='routine'`; toàn bộ enter/exit/override vào `routine_events`.

**Tests:** unit resolve() (override>rule>normal, priority, qua-đêm, hết hạn override, timezone); API CRUD + 403 role; content-gate (con gọi `/api/game/word-quiz/start` trong Study → 403, Play → 200); event `routine_state` đúng envelope; template announce qua SafetyFilter; regression pipeline safety ordering.

**Tiêu chí hoàn thành:** 5 mode chạy theo lịch thật qua đêm không lỗi; override + tự hết hạn đúng; content gate server-side có test; display đổi trạng thái qua event thật (browser verify); log/notify hoạt động; suite xanh toàn bộ.

---

## 9. Device Registry + Security Plan

**Pairing flow (chuẩn V1):** Owner mở Settings → tạo robot → "Ghép thiết bị" → backend sinh pairing code (TTL 5′, single-use, lưu hash — tái dùng `device_pairing_codes` + cột `robot_id`) → hiện QR/mã → thiết bị (firmware config portal hoặc display page) gọi `POST /api/device/claim` từ LAN → nhận `device_token` (random 32 byte, hiện đúng 1 lần) → lưu NVS/localStorage → mọi request/WS sau mang token.

**Token lifecycle:** không expiry mặc định; `last_used_at` theo dõi; **rotate** = token mới + token cũ grace 10′; **revoke** tức thời khi mất thiết bị (`is_active=false` → 401 mọi call + đóng WS device ngay). Token chỉ lưu hash; so sánh constant-time.

**Firmware register auth:** `Robot_BI.ino` thêm header token vào register/heartbeat; server URL bỏ hardcode → Preferences, nhập qua config portal WiFiManager sẵn có (thêm field "Server URL" + "Pairing code" vào portal `Robot-Bi-Setup`). Contract chốt ở Phase 2; firmware motor v2 triển khai theo hướng robot→hub đã chốt.

**Motor WS auth (đã chốt robot→hub):**
Robot làm WS/WSS client kết nối về `wss://hub/ws/device?token=<device_token>` hoặc endpoint device LAN tương đương, nhận lệnh motor qua kênh đã xác thực; bỏ mô hình robot mở WS server port 81 cho lệnh điều khiển. Lợi: không mở cổng điều khiển trên robot, tự reconnect, dùng chung identity/device-token với display/audio, và không cần code transition handshake 2 bước.

**Display/audio auth:** display page nhận token qua bước claim (nhập pairing code lần đầu, lưu localStorage); ESP32-S3 audio dùng cùng cơ chế (Phase 6 contract).

**Lost device handling:** owner revoke → token chết + robot `disabled` + event `system`; ghép lại bằng pairing code mới.

**LAN threat model (hiện tại → sau plan):** (a) điều khiển motor trái phép qua WS 81 không auth → bỏ WS server điều khiển trên robot, chuyển sang robot→hub bằng device token; (b) giả mạo register trỏ `MOTOR_WS_URL` sang máy attacker → device token + IP private check; (c) MITM do firmware `setInsecure()` → Phase 6 pin fingerprint cert self-signed trong Preferences (ghi chú kỹ thuật, không bắt buộc V1); (d) WS `/ws` token trên query string — chấp nhận (pattern hiện tại, TLS bảo vệ), ghi nhận rủi ro log URL.

**Cloudflare tunnel (đã chốt CÓ remote access — quyết định #4):**
- Dùng **named tunnel** (URL cố định, `CLOUDFLARE_TUNNEL_TOKEN` — code sẵn `ops_router.py:58-142`); quick tunnel chỉ cho thử nghiệm, không cho sử dụng thật.
- Surface qua tunnel = Parent App + API JWT-protected + rate-limit (đã có). **Device endpoints (`/api/device/claim|register|heartbeat`) LAN-only** — từ chối kết nối không phải IP private, và không tin `X-Forwarded-For` từ tunnel để "giả private".
- Hardening tùy chọn Phase 5: Cloudflare Access (email OTP của bố mẹ) đặt trước tunnel; kiểm tra không có endpoint public mới nào lộ qua tunnel (`/health`, `/`, child-profiles là public hiện hữu — rà lại và ghi nhận).

**Audit log:** create/rotate/revoke token, claim, register → `events` type `system` với `metadata_json` (không bảng mới; FE có badge `system` sẵn).

**Tests:** claim (đúng/sai/hết hạn/tái dùng code/từ IP public bị chặn); token 401 (sai/revoked); isolation (device token robot family A không đụng family B); rotate grace; heartbeat cập nhật status + auto-offline; WS device chỉ nhận allowlist; revoke đóng WS.

---

## 10. Phase Plan

### Phase 0 — Source-of-truth cleanup (docs + quyết định, gần như không code)
- **Mục tiêu:** hết mâu thuẫn PROJECT.md/docs/code trước khi xây tiếp.
- **Việc:** (1) **Provider: ĐÃ CHỐT GIỮ DeepSeek** → sửa Protected Fix trong PROJECT.md thành 6-provider chain (Cerebras → Groq → Sambanova → Gemini → Cloudflare → DeepSeek), ghi rõ DeepSeek là last-resort + accepted privacy risk (user duyệt 2026-07-03); chạy `python sync.py`. (2) Cập nhật PROJECT.md schema section (thiếu nhiều bảng so `db.py`), watchdog note 2000ms, đường dẫn Chroma `runtime/chroma_db`. (3) Sửa docs stale: STATUS_MAP (2 dòng wake-word mâu thuẫn), BACKLOG nhóm 15 (special memories đã xong), đánh dấu MASTER_PLAN là snapshot lịch sử. (4) Ghi quyết định contract cho 2 mismatch (Display WS, firmware register) — code ở Phase 2-3. (5) Honest labeling `go_home`.
- **Files:** `PROJECT.md` (+`sync.py`), `docs/STATUS_MAP.md`, `docs/BACKLOG_Robot_Bi_v2.md`, `docs/MASTER_PLAN.md`, `SYSTEM_MAP.md`.
- **Tests:** docs-only → không cần full suite (Rule 6); nếu đụng code → full suite.
- **Rủi ro:** thấp. Sửa Protected Fix có approval user ghi lại (mục 0 file này).
- **DoD:** không còn chỗ nào docs nói khác code về provider/schema/WS/firmware; quyết định contract được ghi.
- **Không làm:** không refactor code, không thêm bảng.

### Phase 1 — Backend contracts + tests (không cần hardware)
- **Mục tiêu:** contract API/event thành văn bản + notifier phát JSON chuẩn + test khung.
- **Việc:** viết `docs/API_CONTRACT.md` + `docs/EVENT_CONTRACT.md` (nội dung mục 6-7, human-facing cho FE); sửa notifier phát `data` JSON object (giữ `message` string song song); test group "contract shape" (envelope đủ type/family_id/robot_id=null/ts/data; face_mode đúng enum).
- **Files:** EventNotifier (`src/.../notifier.py`), `src/display/face_animator.py` (truyền dict thay str), `tests/run_tests.py` (+group), `docs/`.
- **Rủi ro:** HomePage/MonitorPage đang parse event hiện tại — giữ backward-compat field, có test.
- **DoD:** FE có 2 file contract để bám; event qua `/ws` parse được bằng `JSON.parse` ra object đủ field; suite xanh.
- **Không làm:** chưa robot_id thật, chưa WS device.

### Phase 2 — Device registry + robot_id
- **Mục tiêu:** nền tảng thiết bị theo mục 5-6, 9.
- **DB:** `robots`, `robot_tokens`, cột `robot_id` cho `device_pairing_codes`, rebuild `robot_location_metadata`, backfill default robot; bổ sung bảng mới vào allowlist `delete_family_record`.
- **API:** nhóm 6.2/6.3/6.4; motor thêm robot_id optional; thiết kế kênh device WS/WSS cho motor theo hướng robot→hub (contract + server side), không phát triển handshake tạm 2 bước.
- **Files:** `db.py`, router mới `robot_router.py` + `device_router.py`, `wifi_router.py` (compat/honest transition), `src/motion/motor_controller.py`, `streaming_router.py`, `state.py`, `server.py`, docs contract update.
- **Tests:** toàn bộ mục 9-tests + migration test (DB cũ có `robot_location_metadata` 1 dòng → mở bằng code mới không mất dữ liệu, chạy 2 lần idempotent).
- **Rủi ro:** rebuild bảng PK — transaction + test fixture; nhớ dọn orphan (bài học `delete_family_record` cũ).
- **DoD:** claim→token→heartbeat→status end-to-end bằng test không hardware; device WS motor channel contract có test server-side; Parent App có API thật cho danh sách robot; suite xanh.
- **Không làm:** chưa viết firmware audio/display; firmware motor v2 làm theo contract đã chốt ở Phase 6 hoặc đợt firmware kế tiếp.

### Phase 3 — Robot Display backend integration (backend-only theo quyết định #2)
- **Mục tiêu:** backend phát event display chuẩn qua kênh device; verify bằng browser LAN.
- **Việc:** endpoint `WS /ws/device` (device token, allowlist type, tag robot_id, channel riêng trong ConnectionManager — **giữ fail-closed**); runtime phát `face_mode/face_emotion` envelope mới; hook `routine_state` (placeholder chờ Phase 4); `learning_flashcard` phát từ flow flashcard education sẵn có.
- **FE contract (làm khi có màn thật):** hợp nhất về `index.html` — thêm WS client theo mục 7, map event → `window.RobotDisplay.setMode/setEmotion/showFlashcard` (API JS sẵn khớp payload); `face.html`/`flashcard.html` → deprecated. V1 chỉ cần 1 trang test tối giản (hoặc chính index.html mở bằng browser) để verify.
- **Files:** `streaming_router.py`, `state.py` (channel device), notifier, `face_animator.py`.
- **Tests:** WS device auth (đúng/sai/revoked), allowlist (device không nhận `notification`), face event end-to-end qua TestClient WS.
- **Rủi ro:** `state.py` là vùng đã fix isolation — giữ test Group 97.4 xanh.
- **DoD:** mở display page bằng browser trong LAN, pairing bằng code, thấy mặt Bi đổi trạng thái theo hội thoại thật. Màn vật lý KHÔNG chặn DoD phase này.
- **Không làm:** ambient life, per-robot persona, firmware màn hình.

### Phase 4 — Family Routine Mode
- Theo đúng mục 8. **Files:** `src/routine/` (mới), `db.py` (4 bảng 5.6-5.9), `routine_router.py`, hooks: `role_manager.py`, `mouth_tts.py` (tham số volume/style), `game_router.py`/`music_router.py`/`story_router.py` (+gate), `micro_moments.py`/`proactive_behaviors.py` (đọc proactivity), `main.py` (announce + engine tick), notifier.
- **Rủi ro:** đụng system prompt LLM và micro_moments — bedtime guard cũ giữ làm floor; template announce cố định.
- **DoD:** như mục 8. **Không làm:** per-robot routine, ambient life, mode ngoài 5 mode V1.

### Phase 5 — Operations/security hardening
- **Mục tiêu:** vận hành hằng ngày như sản phẩm.
- **Việc:** backup định kỳ SQLite (API backup online của sqlite3, không copy file WAL đang mở) + snapshot `runtime/chroma_db` khi idle, rotation N bản; systemd user service (Linux) / Task Scheduler note (Windows) cho backend + robot runtime, auto-restart; mở rộng `GET /api/ops/diagnostics` (owner): mic/loa/LLM providers/tunnel/robot online/dung lượng DB — message tiếng Việt dễ hiểu; **remote access hardening** (named tunnel bắt buộc, rà endpoint public qua tunnel, Cloudflare Access tùy chọn); export/delete family data (6.8); log rotation check.
- **Files:** `ops_router.py`, `scripts/backup.py` (hoặc trong ops), hướng dẫn service trong `docs/`, `db.py` helper backup.
- **Tests:** backup tạo file hợp lệ mở được; diagnostics đủ field; export/delete family roundtrip trên DB test.
- **Rủi ro:** backup Chroma khi đang ghi — chỉ chạy khi idle hoặc chấp nhận eventual consistency (ghi rõ).
- **DoD:** máy restart → robot tự chạy lại; backup hằng ngày tự động + đã thử restore; bố mẹ ở chỗ làm mở Parent App qua named tunnel thấy trạng thái robot; phụ huynh xem "robot có khỏe không" bằng 1 màn hình.
- **Không làm:** monitoring cloud, alert email (V2).

### Phase 6 — Hardware/audio contracts + firmware motor v2 (KHÔNG viết firmware audio đầy đủ)
- **Mục tiêu:** chốt contract để đợt firmware sau làm không mò.
- **ESP32-S3 network audio contract:** WS `wss://hub/ws/device?token=` — binary frame = PCM 16-bit mono 16 kHz (mic→hub) và 1 rate cố định cho hub→loa (chốt 22.05 hoặc 44.1 kHz); control frame JSON `{type: "audio_ctl", action: start_mic|stop_mic|play|stop, ...}`; **echo control V1 = half-duplex** (hub gửi `stop_mic` trước khi phát TTS, `start_mic` sau) — không làm AEC thật; latency target ghi thành số đo cần verify thiết bị thật.
- **Firmware motor v2:** bỏ IP hardcode (server URL + pairing qua config portal/Preferences), device token, **đảo chiều robot→hub**: firmware làm WS/WSS client về hub và nhận lệnh motor qua device channel; bỏ WS server port 81 cho điều khiển motor. Watchdog cân nhắc hạ 2000ms→~800ms (FE joystick gửi 150ms — dư an toàn ~5×); giữ clamp duration.
- **Files:** `docs/FIRMWARE_CONTRACT.md`, `firmware/Robot_BI/Robot_BI.ino` (v2), backend `streaming_router.py` (audio_ctl skeleton — có thể stub 501 đến khi có phần cứng).
- **Tests:** compile-verify firmware; backend contract test audio_ctl schema; manual checklist thiết bị thật.
- **Rủi ro:** phần cứng audio chưa lắp — chỉ đến mức contract + compile.
- **DoD:** một dev cầm ESP32-S3 + contract doc code được firmware audio không cần hỏi lại backend.
- **Không làm:** AEC, wake word trên thiết bị, display firmware.

### Phase 7 — V2 readiness (không build V2)
- **Việc:** rà mọi chỗ default-robot hóa (đánh dấu `# V2: robot selector`); migration plan `active_routine_state` PK (family, robot); reserve event `ambient_life_action` + settings key; design note robot-to-robot relay qua hub (parent-approved, không P2P); cập nhật SYSTEM_MAP toàn bộ.
- **DoD:** bật robot thứ 2 chỉ cần tạo robot record + pair — không migration phá vỡ.

---

## 11. Testing Strategy

- **Unit:** RoutineEngine resolve(); token hash/verify; envelope builder; settings_json validator.
- **Integration/API (TestClient, không hardware):** toàn bộ endpoint mới mục 6; content-gate theo mode; transition endpoints (register cũ/mới song song).
- **WebSocket:** TestClient WS cho `/ws` và `/ws/device` — auth, allowlist, fail-closed (giữ Group 97.4), envelope shape.
- **DB migration:** fixture DB "kiểu cũ" (có `robot_location_metadata` PK family) → mở bằng code mới → dữ liệu nguyên vẹn, bảng mới tồn tại, chạy 2 lần idempotent.
- **Security:** claim từ IP public bị chặn; token revoked 401 + WS đóng; isolation robot/routine giữa 2 family; rate-limit claim; audit event được ghi; rà surface public qua named tunnel.
- **No-hardware:** giữ triết lý suite hiện tại (headless, import-only audio) — mọi phase xanh `python tests/run_tests.py` bằng `.venv/bin/python`.
- **Hardware/manual checklist (khi có thiết bị):** pairing ESP32 qua portal; motor channel robot→hub bằng device token (client lạ trong LAN không còn cổng motor để điều khiển); watchdog dừng khi rớt WiFi; display trên màn thật đổi mặt theo hội thoại; TTS volume đổi theo Bedtime; heartbeat → offline khi rút điện robot; backup restore thử 1 lần; Parent App qua named tunnel từ mạng ngoài.
- **Hạ tầng test:** `run_tests.py` 9.594 dòng tuần tự — V1 chấp nhận, chỉ **thêm group theo pattern hiện có**, không refactor framework (tránh scope creep). Ghi nhận nợ kỹ thuật V2.

---

## 12. Risk Register

| # | Nhóm | Rủi ro | Mức | Tác động | Giảm thiểu | Phase |
|---|---|---|---|---|---|---|
| 1 | Auth/security | Motor WS không auth — ai trong LAN điều khiển robot | **Cao** | trẻ em + thiết bị vật lý | bỏ WS server điều khiển trên robot; robot→hub bằng device token | 2, 6 |
| 2 | Privacy | DeepSeek nhận hội thoại trẻ khi 5 provider trước fail | **Đã chấp nhận** (user 2026-07-03) | privacy trẻ em | ghi nhận trong PROJECT.md; PII gate trên input vẫn chạy trước LLM; theo dõi tần suất kích hoạt qua log provider | 0 |
| 3 | Firmware | Register flow đang gãy (no-auth vs JWT) → robot không tự đăng ký sau đổi IP | Cao | mất điều khiển motor sau restart router | device token P2 + firmware motor v2 robot→hub P6 | 2, 6 |
| 4 | FE contract | Notifier `str(dict)` — FE mới parse sai nếu bám format cũ | Cao | Display/Parent App | chuẩn hóa envelope P1, backward-compat 1 phase | 1 |
| 5 | Database | Rebuild PK `robot_location_metadata`/`active_routine_state` sai → mất dữ liệu | Trung | mất metadata vị trí | transaction + migration test + backup trước migrate | 2, 5 |
| 6 | Child safety | Routine `llm_directives` thành kênh prompt-injection từ chính parent UI | Trung | hành vi LLM lệch | schema cứng, cap độ dài, collapse newline; SafetyFilter vẫn post-LLM | 4 |
| 7 | Child safety | Câu announce đổi mode gây áp lực cảm xúc | Trung | trải nghiệm trẻ | template cố định được review, không LLM-generate | 4 |
| 8 | Backend | Đụng `state.py`/notifier — vùng Protected-adjacent (fail-closed) | Trung | vỡ isolation | giữ test Group 97.4 + test allowlist | 1, 3 |
| 9 | Hardware | Watchdog 2000ms — robot chạy tiếp tối đa 2s sau khi mất lệnh | Trung | an toàn vật lý | hạ ~800ms firmware v2; FE giữ 150ms interval | 6 |
| 10 | Daily ops | Không backup — hỏng đĩa mất toàn bộ ký ức gia đình | Trung | mất dữ liệu không khôi phục | backup tự động + restore test | 5 |
| 11 | Privacy | Named tunnel expose API ra internet (remote access ĐÃ chốt cần) | Trung | tấn công từ xa | device endpoints LAN-only; JWT + rate-limit toàn surface; rà endpoint public; Cloudflare Access tùy chọn | 2, 5 |
| 12 | FE contract | FE bám endpoint chưa freeze → rework | Trung | tốn công 2 phía | Phase 1 ra contract docs trước khi FE build màn mới | 1 |
| 13 | Scope creep | Routine engine phình thành "smart home rules engine" | Trung | trễ V1 | khóa 5 mode + settings schema đóng; ý mới vào backlog | 4 |
| 14 | Database | Quên dọn bảng mới trong `delete_family_record` → orphan (từng xảy ra) | Thấp | isolation | thêm robots/robot_tokens/routine_* vào allowlist + test | 2, 4 |
| 15 | Hardware | ESP32-S3 audio latency/echo không đạt khi làm thật | Thấp (V1 chỉ contract) | trễ V2 | half-duplex trước, đo đạc có số liệu | 6 |

---

## 13. Definition of Done — V1

- [ ] **Contract:** `docs/API_CONTRACT.md` + `docs/EVENT_CONTRACT.md` tồn tại, khớp code; FE build được mọi màn V1 chỉ từ 2 file này.
- [ ] **Source-of-truth:** PROJECT.md/STATUS_MAP/SYSTEM_MAP không còn mâu thuẫn với code (provider = 6-chain, schema, WS, firmware, watchdog).
- [ ] **Device registry:** pair→token→register→heartbeat→revoke end-to-end; Parent App hiện danh sách robot thật; robot thuộc đúng family (test isolation).
- [ ] **Robot Display (backend):** `/ws/device` phát `face_mode/face_emotion/routine_state/learning_flashcard` thật với device token, verify bằng browser LAN; không nhận nội dung phụ huynh. (Màn vật lý không chặn V1 — quyết định #2.)
- [ ] **Routine Mode:** 5 mode chạy theo lịch + override; content gate server-side; LLM/TTS/display/proactivity đổi theo mode; log + notify parent.
- [ ] **Security không thụt lùi:** SafetyFilter vẫn post-LLM/pre-TTS, thứ tự risk→PII giữ nguyên; WS fail-closed giữ nguyên; motor không còn điều khiển được bởi client LAN không auth; không secret hardcode mới.
- [ ] **Family isolation:** mọi bảng/endpoint/event mới đều family-scoped; `delete_family_record` dọn đủ bảng mới.
- [ ] **Remote access:** Parent App hoạt động qua named tunnel từ mạng ngoài (bố mẹ đi làm dùng được); device endpoints bị chặn từ ngoài LAN.
- [ ] **Ops:** backup DB+Chroma tự động + đã thử restore 1 lần; service auto-restart; `/api/ops/diagnostics` đọc hiểu được bằng tiếng Việt.
- [ ] **Honest surface:** không placeholder nào lộ ra như chức năng thật (gồm nút "Về đế sạc"); chỗ chưa hỗ trợ ghi rõ.
- [ ] **Tests:** `python tests/run_tests.py` xanh toàn bộ; có group mới cho registry/routine/WS device/migration/security.
- [ ] **Voice:** STT/TTS fallback (không mic → silent mode, mất mạng → pyttsx3) vẫn hoạt động — regression check.

---

## 14. Questions / Assumptions

**Câu hỏi còn mở:** không còn câu hỏi scope lớn đang mở tại thời điểm 2026-07-03. Các câu hỏi kỹ thuật chi tiết sẽ được xử lý trong từng phase.

**Đã chốt (xem mục 0):** DeepSeek = GIỮ (6-provider); Display V1 = backend/display WS sẵn sàng, màn vật lý sau; Remote access = CÓ, named tunnel + hardening; Motor = robot→hub ngay khi sửa firmware; Video call/Dock/Gateway/Camera = sau V1; Family Routine = V1; Ambient Life/Solo Play = V2.

**Assumptions (nếu sai, báo lại để chỉnh plan):**

- **1 hub = 1 gia đình** vận hành thật; multi-family isolation giữ nguyên trong code (phục vụ admin/test) nhưng không tối ưu thêm cho SaaS.
- SQLite + Chroma đủ cho V1/V2 quy mô 1 nhà, 2-3 robot — không đổi storage.
- Tiếng Việt là ngôn ngữ chính mọi surface; language auto-detect là V2.
- FE Parent App/Robot Display do user thiết kế, Codex implement — backend chỉ cam kết contract, không cam kết UI.
- Máy hub hiện tại là Linux dev (service = systemd user); khi deploy thật trên Windows PC dùng Task Scheduler tương đương (Phase 5 viết cho cả hai).
