# Implementation Plan: Monitor Page ("Giám sát") Redesign

> Spec: [spec.md](./spec.md) · Constitution: [constitution.md](../../memory/constitution.md) v1.0.0 · Created 2026-07-01 · Feature dir `.specify/specs/008-monitor-page-redesign/`
> Convention plan gọn (như 004/005/006/007) — 1 file, không tách `research.md`/`data-model.md`/`contracts/`/`quickstart.md` riêng: đây là đổi presentation-only, không có entity hay API mới cần đặc tả riêng. Branch: `main` (theo quy ước 004-007, không tạo feature branch riêng — chỉ 001-003 dùng branch).
> `.specify/scripts/`, `.specify/extensions.yml` không tồn tại trong repo này (đã xác nhận lại); `CLAUDE.md` không có marker `SPECKIT START/END` và không được sửa tay (PROJECT.md Mandatory Rule 2) → các bước setup-script/hook-check/agent-context-update của outline chung được bỏ qua có chủ đích, không phải thiếu sót.

## Technical Context

- **Stack (theo yêu cầu user)**: React 18 + Vite (đã có), Tailwind CSS v4 (đã cài — `@tailwindcss/vite` + `@import "tailwindcss"` + khối `@theme` trong `styles.css`, brand purple `--color-brand-50..900`, `500 = #6D5FE8`). Không thêm thư viện mới trừ khi thật sự cần cho trình bày.
- **`lucide-react` CHƯA có** trong `package.json`/`package-lock.json` (đã grep toàn bộ `src/` + lockfile — 0 kết quả import, 0 kết quả trong lockfile). Đây đúng là trường hợp "thật sự cần" mà user đã pre-approve, và Nguyên tắc VI hiến pháp bắt buộc icon UI thường dùng `lucide-react` → cần `npm install lucide-react` ở lát L1.
- **Tailwind utility CHƯA được dùng thật ở bất kỳ trang/component nào trong codebase** (đã grep `flex items-center`, `grid-cols-`, `bg-brand-`, `rounded-2xl`, `space-y-`... trên toàn `src/*.jsx` — 0 kết quả, dù v4 đã cài từ trước qua WIP song song của user). `MonitorPage.jsx` sẽ là trang ĐẦU TIÊN dùng Tailwind utility thật trong repo này → không có convention nội bộ để soi theo; radius/shadow/spacing trong plan này được ước lượng bám theo token cũ (`--radius-lg:24px`, `--clay-shadow`) để không lệch tông quá xa với các trang còn lại (vẫn CSS thuần) trong lúc chờ các trang khác cũng được redesign.
- **`CollapsibleSection.jsx`/`SectionState.jsx` là component DÙNG CHUNG, KHÔNG được sửa**: `CollapsibleSection` đang dùng ở `MonitorPage.jsx` + `components/learning/MasteryByTopic.jsx`; `SectionState` dùng ở ít nhất 9 file khác (`SettingsOverlay`, `MasteryByTopic`, `SubjectGrid`, `ErrorBook`, `LearningPage`, `JournalPage`, `HomePage`, `MorePage`, `FamilyMembers`, `QuestionRunner`). Sửa style/behavior của 2 file này sẽ rò rỉ ảnh hưởng sang nhiều trang ngoài phạm vi feature 008. **Quyết định**: `MonitorPage.jsx` bỏ hẳn 2 import này, tự viết local Tailwind equivalent (accordion bằng `<details className="group">`, state rỗng/lỗi/loading bằng conditional render inline). Giữ đúng FR-012 (không đụng shared/global rule trang khác phụ thuộc) và Nguyên tắc IV (viết lại hoàn toàn, không patch lên component cũ).
- **9 asset robot đã xác nhận tồn tại** tại `src/assets/robot/`: `desk.png, flag.png, logo.png, pin.png, reading.png, room.png, trophy.png, wave.png, writing.png`. Quyết định dùng trong trang này: `desk.png` cho hình minh hoạ hero đầu trang (khớp mockup — Bi đứng cạnh bàn có sách/bút), `logo.png` cho icon robot nhỏ (đúng chỉ định trong brief gốc của user).
- **Backend đã xác nhận bằng cách đọc source, KHÔNG cần đổi gì phía backend**:
  - `POST /api/motor/joystick {left, right}` (`motor_router.py:71-77`) → `motor_controller.drive(left, right)`. Đây chính là endpoint `sendMotor` hiện tại đã gọi — joystick TÁI DÙNG y nguyên hàm `sendMotor` và công thức `forward/turn/left/right` của nó, không sửa gì trong hàm này. Vì `vx,vy` từ joystick là giá trị liên tục trong [-1,1] (không chỉ -1/0/1 như nút bấm cũ), công thức hiện có tự nhiên cho tốc độ tỉ lệ theo độ kéo — hiệu ứng analog "miễn phí", không cần thêm logic.
  - `motor_controller.py:176-179` — `drive()`: firmware ESP32 có **watchdog tự dừng motor sau 500ms** không nhận lệnh mới. Joystick PHẢI gửi lại lệnh trong chu kỳ rõ ràng nhỏ hơn mốc này khi đang giữ (chọn ~150ms, dư khoảng 3.3× trong cửa sổ 500ms).
  - `_MAX_DURATION_MS = 5000` (`motor_router.py:15`) chỉ áp dụng cho `forward/backward/spin` (theo `duration_ms`), **KHÔNG áp dụng cho `/api/motor/joystick`** (không có tham số duration — chỉ nhận left/right tức thời). Xác nhận từ source, không phải giả định: an toàn cho joystick phụ thuộc hoàn toàn vào watchdog 500ms + logic dừng phía FE, không có cap phía server. Hành vi backend này giữ nguyên, chỉ ghi nhận rủi ro (xem Risks).
  - `POST /api/motor/home` (`motor_router.py:52-55`) → `motor_controller.go_home()` → `{"ok": bool}`. Dùng cho nút "Về đế sạc" (FR-006) — CHƯA từng được gọi từ FE trước đợt này.
  - `GET /api/motor/status` (`motor_router.py:87-94`) → `motor_controller.get_status()` → `{"connected": bool, "mode": "serial"|"simulation", "last_command": ...}`. Dữ liệu THẬT cho panel "Thiết bị & kết nối" (FR-007) — panel này **không phải placeholder**, khác với 2 panel còn lại ở hàng cuối.
  - `getWifiStatus()` (`services/api.js:688`, `GET /api/wifi/status`) — hàm đã có, chưa được gọi ở trang này; có thể ghép thêm vào cùng panel "Thiết bị & kết nối" nếu tăng giá trị hiển thị (spec cho phép "if useful", không bắt buộc).
  - `GET /api/robot/location` (`control_router.py:1255-1267`) — **đã kiểm tra kỹ vì dễ nhầm là nguồn cho "lịch sử di chuyển"**: bảng `robot_location_metadata` chỉ lưu **1 snapshot vị trí hiện tại** mỗi family (`INSERT OR REPLACE`, không có timestamp lịch sử/timeline nhiều điểm) → KHÔNG phải nguồn hợp lệ cho panel "Lịch sử di chuyển". Việc này XÁC NHẬN LẠI (không phải bỏ sót) quyết định để placeholder trong spec.md FR-008/Assumptions là đúng, không phải do chưa tìm kỹ.
  - `events.type` (cột trong bảng `events`, dùng qua `GET /api/events`) là enum đóng đã biết trong `control_router.py:162-171`: `motion, stranger, known_face, cry, chat, system, homework, special_memory_due`. Dùng bảng tra cứu nhãn/màu pill cho sự kiện (dữ liệu THẬT, không fabricate) — có fallback nhãn trung tính "Sự kiện" cho type lạ/thiếu để không vỡ UI nếu BE thêm type mới sau này.

## Constitution Check (v1.0.0)

| # | Nguyên tắc | Đánh giá kế hoạch |
|---|---|---|
| I | Không đụng `api.js`/backend | ✅ Không đổi signature/hành vi hàm nào trong `api.js`; mọi gọi API mới (dock/status) dùng thẳng `apiFetch(...)` tại chỗ, đúng pattern `sendMotor` hiện tại đang làm — không đổi backend |
| II | `activeTab`, không router | ✅ Không đụng `App.jsx`/điều hướng |
| III | Dữ liệu thật không đổi | ✅ `loadEvents`, `handleStartMomMic/handleStopMomMic`, `handleToggleCam`, `useEffect` lắng nghe `bi:stopcamera` giữ nguyên logic/side-effect; panel mới (status/dock) chỉ ĐỌC thêm dữ liệu thật, không mock |
| IV | Viết lại hoàn toàn, không patch | ✅ Toàn bộ JSX/className viết lại bằng Tailwind; bỏ import `CollapsibleSection`/`SectionState` thay vì patch lên chúng (xem Technical Context) |
| V | Tailwind v4 chuẩn | ✅ Toàn bộ trình bày mới dùng Tailwind utility + `@theme` brand tokens; chỉ thêm CSS thuần vào `styles.css` nếu utility không đáp ứng (vd hiệu ứng ping quanh nút mic — ưu tiên thử `animate-ping`/`animate-pulse` có sẵn của Tailwind trước) |
| VI | Kỷ luật asset & icon | ✅ Chỉ `desk.png`/`logo.png` (trong đúng 9 file cho phép) cho hình Bi; `lucide-react` (mới cài, pre-approved) cho toàn bộ icon UI khác |

→ Không có vi phạm cần justify. Gate PASS. Không còn `NEEDS CLARIFICATION` nào (đã giải quyết hết qua investigation ở Technical Context + clarification round đã ghi trong spec.md).

## Architecture & Affected Files

### File bị đổi
- `frontend/parent_app/package.json` (+ `package-lock.json`): thêm dependency `lucide-react`.
- `frontend/parent_app/src/pages/MonitorPage.jsx`: viết lại HOÀN TOÀN phần JSX/className, giữ nguyên 100% state/hooks/hàm hiện có (`camOn, camError, momMicOn, eventsState, events, loadEvents, handleStartMomMic, handleStopMomMic, handleToggleCam, sendMotor, token`, `useEffect` cho `bi:stopcamera`). Bỏ 2 dòng import `CollapsibleSection`/`SectionState`. Thêm import `Joystick` (mới), icon từ `lucide-react`, `desk.png`/`logo.png`.
- `frontend/parent_app/src/components/monitor/Joystick.jsx` (MỚI): control joystick độc lập — chi tiết dưới.
- `frontend/parent_app/src/styles.css`: KHÔNG sửa rule dùng chung hiện có (FR-012). Chỉ thêm (nếu cần) 1 nhóm nhỏ CSS riêng cho hiệu ứng joystick/mic mà Tailwind utility mặc định không đáp ứng đủ — tối thiểu hoá, ưu tiên utility trước.

### File chủ động KHÔNG đụng (và lý do)
- `components/CollapsibleSection.jsx`, `components/SectionState.jsx` — dùng chung nhiều trang, `MonitorPage` ngưng import thay vì sửa.
- `src/services/api.js` — không thêm/sửa hàm; gọi API mới dùng thẳng `apiFetch` tại chỗ.
- `App.jsx`, `components/Sidebar.jsx`, `components/BottomNav.jsx` — app shell, ngoài phạm vi (Assumption đã xác nhận trong spec.md).

### `components/monitor/Joystick.jsx` — thiết kế
- Props: `onMove(vx, vy)` (vx,vy ∈ [-1,1], gọi lặp lại đều đặn trong lúc giữ), `onStop()` (gọi đúng 1 lần khi dừng), `forceStop` (giá trị/khoá đổi từ ngoài để ép reset — dùng cho nút Dừng riêng), `disabled?`.
- Dùng **Pointer Events** thống nhất (không tách mouse/touch riêng): `onPointerDown` → `setPointerCapture` + bắt đầu `setInterval` (~150ms) gọi `onMove(vx,vy)` đọc từ `useRef` (không tạo lại interval mỗi lần di chuyển — tránh churn). `onPointerMove` → tính vector từ tâm, clamp trong bán kính, cập nhật vị trí thumb (CSS transform) + cập nhật ref vx/vy. `onPointerUp` / `onPointerCancel` / `onLostPointerCapture` (bắt cả trường hợp thả ra NGOÀI vùng control, đúng theo FR-003/Edge Cases vì đã `setPointerCapture`) → clear interval, reset thumb về tâm, gọi `onStop()` đúng 1 lần.
- `MonitorPage` truyền `onMove={(vx, vy) => sendMotor(vx, vy)}` (tái dùng y nguyên `sendMotor`, không sửa công thức) và `onStop={() => sendMotor(0, 0)}`.
- Nút "Dừng" riêng cạnh joystick: luôn bấm được bất kể trạng thái joystick — gọi `sendMotor(0,0)` + đổi `forceStop` để `Joystick` tự reset thumb về tâm ngay cả khi đang giữa chừng kéo (đáp ứng Edge Case "stop button thắng ngay lập tức").

### Cấu trúc trang mới (khớp `08-giam-sat.png`, trừ 2 deviation đã chốt: joystick thay d-pad, bỏ Camera phụ)
1. **Header hero**: tiêu đề "Giám sát" (icon `ShieldCheck` lucide) + subtitle + banner tip (icon `Star`) + `desk.png` bên phải (thu nhỏ/ẩn ở màn hẹp nếu cần để không đẩy nội dung xuống quá xa).
2. **Row camera + mic**: card camera chính full-width bên trái/giữa (giữ nguyên `<img>` thật, token auth, error state) + card "Nói chuyện với Bi" bên phải (giữ nguyên `handleStartMomMic/Stop`). KHÔNG có ô Camera phụ ở đâu cả.
3. **Row events + control**: card "Sự kiện gần đây" bên trái/giữa — lưới 2 cột ≥640px / 1 cột mobile (khớp mockup), mỗi dòng có badge màu/nhãn tra từ `EVENT_TYPE_META[evt.type]` (fallback trung tính) — + card "Điều khiển robot" bên phải (Joystick + nút "Dừng" + nút "Về đế sạc" gọi `/api/motor/home`).
4. **3 accordion cuối trang**: "Thời gian online hôm nay" (placeholder honest-empty), "Lịch sử di chuyển" (placeholder honest-empty), "Thiết bị & kết nối" (DỮ LIỆU THẬT — `/api/motor/status` [+ `getWifiStatus()` nếu hữu ích]). Dùng `<details className="group">` + `<summary>`, chevron `ChevronDown` xoay bằng `group-open:rotate-180`.
5. **Responsive**: 1 cột <768px (stack đầy đủ), 2 cột ≥768/1024px theo tỉ lệ mockup. Joystick + nút Dừng giữ kích thước chạm ≥48px (dùng lại `--tap-min`/`min-h-12` Tailwind).

## Data / Schema changes

Không có. Trang này thuần trình bày, không thêm/sửa bảng hay cột nào (Nguyên tắc I, Out of Scope spec.md).

## API / Contracts

Không có endpoint backend mới. Bảng endpoint ĐÃ CÓ mà trang này gọi (không đổi hành vi backend nào):

| Method | Path | Trạng thái | Dùng cho |
|---|---|---|---|
| GET | `/api/events?limit=20` | đã có, không đổi | Sự kiện gần đây (FR-004) |
| — | `startMomMic()`/`stopMomMic()` (`api.js`) | đã có, không đổi | Nói chuyện với Bi (FR-002) |
| GET | `/api/camera?auth=...` | đã có, không đổi | Camera chính `<img>` (FR-001) |
| POST | `/api/motor/joystick {left,right}` | đã có, TÁI DÙNG với tần suất cao hơn khi giữ joystick | Joystick drive liên tục (FR-003) |
| POST | `/api/motor/home` | đã có, CHƯA từng gọi từ FE trước đợt này | Về đế sạc (FR-006) |
| GET | `/api/motor/status` | đã có, CHƯA từng gọi từ FE trước đợt này | Panel "Thiết bị & kết nối" (FR-007) |
| GET | `/api/wifi/status` (`getWifiStatus()`) | đã có, chưa dùng ở trang này | (tuỳ chọn) bổ sung panel "Thiết bị & kết nối" |

Component contract (feature UI-only, không có API mới nên đây là "contract" duy nhất cần đặc tả): props của `Joystick` như mô tả ở Architecture.

## Phases (mỗi lát: build/preview thủ công + commit riêng, theo quy ước 004-007)

1. **L1 — Setup + header hero**: `npm install lucide-react`; dựng khung trang Tailwind (grid layout rỗng) + header hero (`desk.png`, tiêu đề, banner).
2. **L2 — Camera + Mic (US1 phần A)**: rebuild card camera chính (giữ `<img>`/token/error) + card mic; xoá hẳn Camera phụ.
3. **L3 — Sự kiện (US1 phần B)**: rebuild event list (lưới 2 cột) + `EVENT_TYPE_META` badge + trạng thái loading/error/empty inline (thay `SectionState`).
4. **L4 — Joystick (US2)**: `components/monitor/Joystick.jsx` + thay d-pad cũ + nút Dừng riêng; kiểm tay: giữ chạy liên tục không cần click lại, thả trong/ngoài vùng đều dừng, nút Dừng thắng ngay cả khi đang giữ.
5. **L5 — Dock + Trạng thái kết nối (US3)**: nút "Về đế sạc" (`/api/motor/home`) + panel trạng thái thật (`/api/motor/status` [+ `getWifiStatus()`]).
6. **L6 — 2 placeholder (US4)**: "Thời gian online hôm nay" + "Lịch sử di chuyển" honest-empty; xác nhận không còn dấu vết Camera phụ ở đâu trên trang.
7. **L7 — Responsive + parity pass**: rà 320px→desktop, tap target joystick/nút Dừng ≥48px, `npm run build` PASS, `python tests/run_tests.py` PASS (sanity — không kỳ vọng đổi kết quả vì thuần FE, nhưng chạy theo Mandatory Rule 5).

Mỗi lát: cập nhật `.claude/handoff.md` (Rule 9) ngay sau khi xong, không gộp chờ cuối phiên.

## Risks & Open Questions

- **Joystick là control hoàn toàn mới trong codebase này** (không có tiền lệ để tái dùng) — rủi ro lớn nhất về UX/an toàn của cả feature. Giảm thiểu: dựa vào watchdog 500ms có sẵn ở firmware làm backstop + interval gửi lệnh ~150ms khi giữ + gửi stop tường minh trên MỌI đường thoát pointer (up/cancel/lost-capture, kể cả thả ngoài vùng) + nút Dừng độc lập luôn hoạt động.
- **`/api/motor/joystick` không có safety cap phía server** (khác `forward/backward/spin` có `_MAX_DURATION_MS`) — xác nhận từ source, không phải giả định. An toàn khi giữ joystick phụ thuộc hoàn toàn vào watchdog 500ms (không đổi được, thuộc phạm vi firmware) + logic dừng phía FE (trong phạm vi feature này). Ghi nhận, không cần đổi gì backend.
- **Event type-badge**: bảng tra 8 giá trị `type` đã biết; nếu BE thêm type mới sau này, fallback nhãn "Sự kiện" trung tính (không vỡ UI, không cần sửa gì thêm).
- **Tailwind lần đầu dùng thật trong repo** → không có convention cũ để đối chiếu pixel-perfect; chấp nhận layout gần đúng mockup (spacing/radius suy từ token cũ) hơn là copy số đo tuyệt đối từ ảnh mockup.
- **Window/tab blur khi đang giữ joystick**: theo Edge Cases spec.md, đây là backstop của watchdog 500ms, KHÔNG bắt buộc FE tự xử lý thêm (tránh over-engineer ngoài FR-003) — chỉ pointer up/cancel/lost-capture mới bắt buộc gửi stop tường minh.
- **OQ — icon riêng theo từng loại sự kiện**: dùng 1 icon lucide chung (vd `Bell`, đổi màu riêng cho `stranger`/`cry` sang đỏ cảnh báo) hay icon khác nhau theo từng `type`? Đề xuất phương án đơn giản (1 icon chung + màu theo mức độ) trừ khi `/speckit-tasks` cần chi tiết hơn.
