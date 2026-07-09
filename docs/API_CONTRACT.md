# API_CONTRACT.md — v2 (chỉ semantics: quyền, giao thức, ý nghĩa field)

> Cập nhật: 2026-07-10 · Thay trọn bản v1.0 (2026-05-15) theo audit `docs/BAO_CAO_DONG_BO_API.md`.
>
> **NGUỒN SỰ THẬT CHO HÌNH DẠNG API LÀ OPENAPI TỰ SINH** — mở `https://<host>:8443/docs`
> hoặc `GET /openapi.json` (đang BẬT). File này KHÔNG liệt kê endpoint/path/method nữa —
> nó chỉ ghi những gì OpenAPI **không** diễn tả được: phân quyền, giao thức WebSocket/ticket,
> ngữ nghĩa field dễ hiểu nhầm, quy ước lỗi.
> Chỉ cập nhật file này khi đổi **phân quyền, giao thức, hoặc ngữ nghĩa** — không cập nhật
> khi thêm/xoá endpoint thường.

---

## 1. Mô hình xác thực

- **JWT access + refresh rotation**: đăng nhập username/password (Argon2id) → access token
  (Bearer) + refresh token (lưu hash trong `auth_tokens`, xoay vòng khi refresh, thu hồi khi
  logout). Chi tiết bất biến: PROJECT.md Protected Fixes.
- **Token role fail-closed**: access token thiếu/sai claim `role` bị từ chối 401. Role hợp lệ:
  `owner` / `parent` / `child` (`_KNOWN_FAMILY_ROLES`). Không có mặc định ngầm.
- **Ticket một-lần thay JWT-trên-URL** (V03/V05 — 2026-07-06/07): trình duyệt không gắn được
  header cho `<img>`/WebSocket, nên các bề mặt đó dùng **ticket ngắn hạn, dùng một lần,
  TTL ~45 giây**, truyền qua query `?auth=<ticket>`:
  - Camera: `POST /api/camera/ticket` → dùng cho stream/snapshot camera.
  - WebSocket: `POST /api/ws/ticket?channel=events|audio|mom` → dùng cho 3 WS (mục 3).
  - **JWT đầy đủ đặt trên URL bị TỪ CHỐI** (camera: 401; WS: close 1008). Cấm quay lại mô hình cũ.
  - Ticket store hiện in-memory đơn tiến trình (Known Gap — vỡ khi chạy nhiều worker).
- **Rate-limit chống dò**:
  - `POST /api/auth/login`: 5 lần sai → khóa 15 phút theo IP (bảng `login_attempts`).
  - `POST /api/auth/child-profiles`: rate-limit theo IP cùng cơ chế; chỉ trả tên gọi rút gọn +
    avatar; **mã gia đình sai trả kết quả GIỐNG HỆT mã đúng-nhưng-0-hồ-sơ** (không làm oracle
    dò mã gia đình).
- **Whitelist công khai** rất hẹp (`/health`, login, child-profiles…). Bản v1.0 ghi
  `/api/status` và `/api/mom/status` là public — **SAI**: cả hai giờ đòi JWT
  (mom/status còn là adult-only). Tra danh sách thật qua `/docs`.

## 2. Phân quyền endpoint (tri thức V01–V05 — OpenAPI không thể hiện)

Nguyên tắc: **server-side là gate thật** (`require_role` / `require_adult_or_perm`);
FE (`PhuHuynhGate`, ẩn menu) chỉ là lớp hiển thị. Mỗi endpoint con-xem-được gắn đúng MỘT cờ,
điều kiện "người lớn HOẶC con-có-đúng-cờ-đó" — **quyền không dính chùm**.

| Cờ `family_permissions` | Mở cho role `child` các cụm |
|---|---|
| `child_can_monitor` | camera ticket/stream, GET events, clips list, webrtc offer/close, GET robot/location |
| `child_can_journal` | GET conversations + homework/chats, emotion today/summary/monthly, GET memories |
| `child_can_sleep` | GET settings/sleep |
| `child_can_safety` | GET age-filter, time-limits, usage/today |
| `child_can_device` | wifi/status, motor/status, device/connection-qr |
| `child_can_upload_exam` | upload đề/câu hỏi (exam_upload) |
| `child_can_notifications` | ⚠ cờ mồ côi — chưa gate endpoint nào (Known Gap, chờ quyết) |
| `child_can_members` | ⚠ cờ mồ côi — chưa gate endpoint nào (Known Gap, chờ quyết) |

**Adult-only tuyệt đối** (`require_role("owner","parent")`, con 403 kể cả có cờ): motor/* (9 lệnh),
events notes CRUD, DELETE clips, DELETE conversation, POST homework, POST/export memories,
POST wifi/add, parent_chat, conversations/parent*, /api/children*, settings/notifications,
reports/export, analytics daily/weekly, billing, entertainment/youtube/channels, persona/update,
mom start/stop/status, toàn bộ social (kết bạn/chat/chia sẻ đề), sửa `family_permissions`.

**Admin**: endpoint quản trị (families, duyệt đề global, thanh toán) đòi `is_admin`.
**Family isolation**: mọi truy vấn dữ liệu scoped theo `family_id` từ token — bất biến.

> Ghi chú thiết kế 2026-07-09 (chưa có trong code): role `member` (người lớn không phải phụ huynh
> quản lý) — không Giám sát, không đọc Nhật ký người khác, không sửa cờ `child_can_*`.
> Khi implement phải thêm vào `_KNOWN_FAMILY_ROLES` + bảng trên.

## 3. WebSocket contract (OpenAPI không tả WS)

3 endpoint WS, **auth duy nhất bằng ticket** (mục 1): `?auth=<ticket>`; sai/thiếu/JWT-đầy-đủ →
close **1008**.

| WS | Kênh ticket | Ai xin được ticket | Ghi chú |
|---|---|---|---|
| `/ws` (events + motor) | `events` | mọi role đã đăng nhập | **Lệnh motor gửi qua `/ws` bị BỎ QUA nếu ticket role không phải owner/parent** (nhất quán REST motor adult-only) |
| `/api/audio/stream` | `audio` | mọi role đã đăng nhập | audio robot |
| `/api/mom/audio` | `mom` | **adult-only** (nhất quán `/api/mom/start`) | mom-talk |

**Hai hình dạng frame của `/ws`** (nguồn bug "cảnh báo cry không hiện" — BAO_CAO #1):

1. **Backlog lúc connect**: các event thô từ DB — `{"type": "cry"|"stranger"|"motion"|"known_face"|"chat", ...}`.
2. **Frame realtime** (notifier): `{"type": "notification", "event_type": "cry"|..., "message": ...}` —
   `type` luôn là `notification`, loại sự kiện nằm ở `event_type`.

FE phải đọc `evt.event_type || evt.type`. **Không tồn tại** `type: "safety"` phía backend.
Reconnect: mỗi lần connect lại phải xin ticket MỚI (ticket dùng một lần).

## 4. Ngữ nghĩa field dễ hiểu nhầm

- `analytics weekly.hours` = **ước lượng** `số hội thoại × 0.1` — KHÔNG phải phút học đo thật;
  không được dán nhãn "Phút học". Số phút học thật lấy từ `/api/learning/report`.
- `learning_minutes` / `homework_count` **không tồn tại** trong analytics (nguồn thật: learning report).
- `emotion.dominant` = enum CHUỖI (`happy`…) — không phải emoji; FE tự map.
- Event: key là `id` + `timestamp`; danh mục `type` thật: `cry / stranger / motion / known_face / chat`.
- `GET /api/tasks` trả **list trần** với key `id` (không bọc `{tasks:[...]}`, không phải `task_id`).
- `GET /api/conversations` hiện KHÔNG trả `is_homework` (BAO_CAO #2 — tab "Bài tập" phải dùng
  `/api/conversations/homework` hoặc chờ BE thêm cột vào SELECT).
- Settings sleep: shape thật `{enabled, start_time, end_time, days, timezone}`.
- `POST /api/reports/export` là **POST** (v1.0 ghi GET — sai).

## 5. Quy ước lỗi

```json
{ "detail": "Mô tả lỗi" }
```

| Mã | Ý nghĩa |
|---|---|
| 400 | Bad request — sai tham số |
| 401 | Thiếu/sai/hết hạn token; ticket sai/tái dùng/hết hạn; JWT trên URL |
| **402** | **Hết quota gói** (đề custom / AI parse / dung lượng / hồ sơ con) — FE bắn event `bi:quota` để hiện toast nâng gói |
| 403 | Có token nhưng không đủ quyền (role/cờ `child_can_*`/khác family/cần admin) |
| 404 | Not found (dùng cả cho chống dò: bạn bè tìm username sai → 404 chung chung) |
| 409 | Conflict — đã tồn tại / đã xử lý |
| 422 | Validation error — sai format (tuổi ngoài 3–18, payload thiếu field) |
| 500 | Internal server error |
| 503 | Service unavailable (thiếu aiortc, thiếu cấu hình PAY_*, AI offline) |
| WS 1008 | Đóng WebSocket: auth thất bại (ticket sai/thiếu/JWT trên URL) |

## 6. Thiết bị / firmware

- `POST /api/motor/register` ĐÒI JWT nhưng firmware ESP32 (`Robot_BI.ino`) gọi **không có**
  Authorization header → luồng tự-đăng-ký của thiết bị hiện **gãy** (401). Chờ quyết định
  device-auth (đề xuất: shared secret `X-Device-Key` từ `.env`) — xem PROJECT.md Known Gaps.
- Motor firmware hardcode IP server (`192.168.40.107:8443`) — đổi tay theo deployment.
- WiFi provisioning: portal trên ESP32 (NVS) + `POST /api/wifi/add` (adult-only) từ app.
- Robot Display (`face.html`/`flashcard.html`) còn hardcode `?token=` kiểu cũ và trỏ WS không
  tồn tại — đã gãy từ trước, chờ phase Robot Display (không sửa lẻ).

## 7. Việc mở liên quan contract (không phải lỗi tài liệu)

- 7 lệch FE↔BE của audit 2026-07-07 (`docs/BAO_CAO_DONG_BO_API.md` Bước 2) **chưa vá** —
  nặng nhất: frame realtime cry (mục 3) và `is_homework` (mục 4). Vá trong đợt code, không
  phải đợt docs.
- Tính năng GỌI 3 vòng + camera 3 trạng thái (thiết kế 2026-07-09): contract API sẽ bổ sung
  khi code — spec nghiệp vụ ở `docs/CALL_SPEC.md` (bản ghi quyền theo liên hệ, ticket duyệt
  cuộc gọi, hạ bậc 20s, ba đồng hồ mic — trong đó đồng hồ nhịp tim 10s là thiết kế watchdog
  cho nợ `/api/mom/start` treo `_mom_talking`).
