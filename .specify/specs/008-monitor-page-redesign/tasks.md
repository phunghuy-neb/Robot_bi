# Tasks: Monitor Page ("Giám sát") Redesign

> Spec: [spec.md](./spec.md) · Plan: [plan.md](./plan.md) · Created 2026-07-01
> Build theo LÁT (khớp plan.md L1-L7), mỗi lát/phase = 1 increment độc lập: commit riêng + `npm run build` + cập nhật `.claude/handoff.md`. Backend không đổi gì → `python tests/run_tests.py` chỉ chạy 1 lần cuối (sanity, Mandatory Rule 5), không chạy sau mỗi lát.

## Quyết định chốt tại tasks
- `EVENT_TYPE_META` đặt INLINE trong `MonitorPage.jsx` (không tách file riêng) — chỉ 1 trang dùng, tách ra là abstraction thừa.
- Joystick: interval gửi lệnh **150ms** (dư margin so với watchdog firmware 500ms) + **dead-zone ~8% bán kính** quanh tâm để chống rung tay gửi lệnh lắt nhắt khi gần như đứng yên — chi tiết implementation, không đổi hợp đồng dừng/chạy của FR-003.
- Icon: "Về đế sạc" = `Home`, nút "Dừng" riêng = `Square` (lucide). Badge sự kiện: 1 icon chung `Bell` (trung tính) + `AlertTriangle` màu đỏ riêng cho `stranger`/`cry` — chốt OQ "icon riêng theo type" trong plan.md theo phương án đơn giản đã đề xuất.
- "Về đế sạc" giữ VỊ TRÍ cạnh joystick từ US2 (T011) nhưng nối API thật ở US3 (T013) — tránh 2 lần sửa cùng 1 vùng JSX.

---

## Phase 1: Setup
- [x] T001 Baseline: `cd frontend/parent_app && npm run build` PASS trên `MonitorPage.jsx` hiện tại (trước khi viết lại) — file: `frontend/parent_app/`
- [x] T002 `npm install lucide-react` (cập nhật `package.json` + `package-lock.json`) — file: `frontend/parent_app/package.json`
  **Note thực thi**: thử stash riêng `package.json`/`package-lock.json` để tách khỏi Tailwind WIP trước, nhưng
  `vite.config.js` (dirty, import `@tailwindcss/vite`) khiến Tailwind toolchain là hard prerequisite để build —
  không tách được. Đã pop lại + commit CHUNG Tailwind wiring (`package.json`+`package-lock.json`+`vite.config.js`)
  với lucide-react trong 1 commit `chore` riêng (`201bc91`, TRƯỚC commit T002 thật), tách bạch khỏi commit feature
  008. `styles.css` + `learning/*.jsx` vẫn để dirty nguyên, không đụng.

## Phase 2: Foundational (blocking)
- [x] T003 `MonitorPage.jsx`: thay outer JSX bằng khung lưới Tailwind (region rỗng cho hero / camera+mic / events+control / 3-accordion cuối trang); bỏ import `CollapsibleSection`/`SectionState`; GIỮ NGUYÊN 100% state/hooks/handler hiện có (`camOn, camError, momMicOn, eventsState, events, loadEvents, handleStartMomMic, handleStopMomMic, handleToggleCam, sendMotor, token`, `useEffect` cho `bi:stopcamera`) — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T004 Header hero: tiêu đề "Giám sát" (`ShieldCheck`) + subtitle + banner tip (`Star`) + `desk.png` — file: `frontend/parent_app/src/pages/MonitorPage.jsx`

**Note thực thi (T003-T018)**: viết lại như 1 lượt liên tục (không tách incremental file state theo từng
phase — JSX 1 file không chia nhỏ có ý nghĩa trong 1 phiên) rồi verify + commit theo 2 khối thật: `Joystick.jsx`
(`5ca387e`) và `MonitorPage.jsx` (`31371c9`). Checkbox dưới đây đánh dấu theo NỘI DUNG đã có trong 2 commit đó,
không phải theo thứ tự commit riêng từng T.

---

## Phase 3: US1 (P1) — Visual rebuild, zero behavior change · Test: bật/tắt camera, bắt đầu/kết thúc nói chuyện, refresh sự kiện cho kết quả giống hệt trước redesign
- [x] T005 [US1] Rebuild card camera chính (giữ nguyên `<img>` + token auth + toggle + error state), KHÔNG còn ô Camera phụ — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T006 [US1] Rebuild card "Nói chuyện với Bi" (giữ nguyên `handleStartMomMic`/`handleStopMomMic` + trạng thái đang nói) — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T007 [US1] `EVENT_TYPE_META`: bảng tra 8 `type` đã biết (`motion, stranger, known_face, cry, chat, system, homework, special_memory_due`) → nhãn+màu; fallback trung tính "Sự kiện"/`Bell`; `stranger`/`cry` → `AlertTriangle` đỏ — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T008 [US1] Rebuild "Sự kiện gần đây": lưới 2 cột ≥640px / 1 cột mobile + badge từ `EVENT_TYPE_META` + trạng thái loading/error/empty inline (thay `SectionState`) — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T009 [US1] `npm run build` OK. **Kiểm tay bị giới hạn**: môi trường này không có browser/screenshot tool
  (đã `ToolSearch` xác nhận) và MonitorPage nằm sau auth gate (`App.jsx` cần token thật) nên không load được qua
  headless Chrome mà không dựng backend + đăng nhập — việc đó bị coi là quá mức so với phạm vi. Thay vào đó đã
  verify bằng cách so sánh TỪNG DÒNG state/handler mới với bản gốc (xác nhận `camOn, camError, momMicOn,
  eventsState, events, loadEvents, handleStartMomMic, handleStopMomMic, handleToggleCam, sendMotor, token` +
  2 useEffect giữ NGUYÊN VĂN, không đổi 1 ký tự nào ngoài vị trí trong file) — tương đương review, không phải
  chạy tay thật. Đã báo rõ giới hạn này cho user. — file: `frontend/parent_app/`

## Phase 4: US2 (P1) — Joystick robot control · Test: giữ/kéo chạy liên tục không cần click lại; thả trong/ngoài vùng hoặc bấm Dừng đều dừng ngay, mọi lần
- [x] T010 [P] [US2] `components/monitor/Joystick.jsx` — Pointer Events + `setPointerCapture`, interval 150ms khi giữ (đọc vx/vy từ `useRef`), dead-zone ~8% quanh tâm, reset khi `onPointerUp/Cancel/LostPointerCapture`; props `onMove(vx,vy)/onStop()/forceStop/disabled` — file: `frontend/parent_app/src/components/monitor/Joystick.jsx`
- [x] T011 [US2] Gắn `Joystick` vào card "Điều khiển robot" thay d-pad cũ: `onMove={(vx,vy)=>sendMotor(vx,vy)}` (tái dùng nguyên `sendMotor`, không sửa công thức), `onStop={()=>sendMotor(0,0)}`; thêm nút "Dừng" riêng (`Square`) luôn bấm được, dùng `forceStop` (token tăng dần) ép reset joystick giữa chừng; đặt sẵn vị trí nút "Về đế sạc" (nối API ở T013) — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T012 [US2] **Kiểm tay bị giới hạn** (lý do như T009 — không có browser tool + auth gate). Thay vào đó đã
  trace code kỹ từng nhánh: `setPointerCapture` đảm bảo pointerup/cancel/lostcapture luôn bắn về đúng element kể
  cả thả ngoài vùng (browser guarantee, không phụ thuộc vị trí con trỏ lúc release); `forceStop` (T011) gọi
  `stop()` KHÔNG qua điều kiện `active` nên luôn thắng bất kể đang giữ hay không, kể cả multi-touch (ngón khác
  bấm Dừng trong khi ngón kia vẫn giữ joystick — pointermove sau đó bị chặn bởi `if (!active) return`); tap
  target joystick 128×128px, nút Dừng/Về đế sạc kế thừa `button{min-height:var(--tap-min)}` (48px) có sẵn toàn
  cục. Đã sửa 1 lỗi phát hiện khi trace: bỏ `role="slider"`+`aria-valuenow={0}` (ARIA sai vì giá trị không bao
  giờ cập nhật) → còn `aria-label` đơn giản. — file: `frontend/parent_app/src/`

## Phase 5: US3 (P2) — Return-to-dock + connection status · Test: "Về đế sạc" ra lệnh thật + feedback đúng/sai; panel trạng thái phản ánh đúng kết nối thật, không giá trị bịa
- [x] T013 [US3] Nối nút "Về đế sạc" (`Home`, đã đặt vị trí ở T011) gọi `apiFetch('/api/motor/home', {method:'POST'})`, hiển thị thành công/thất bại qua `showToast` (đúng pattern các hành động robot khác trong file) — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T014 [US3] Accordion "Thiết bị & kết nối": gọi `GET /api/motor/status` + `getWifiStatus()` khi mở (`onToggle`, fetch 1 lần/lượt mở); hiện `connected/mode/last_command.command`; **đã kiểm tra source `wifi_router.py`** — `ssid/rssi/security/band/dns/mac` LUÔN `None` ở backend hiện tại nên KHÔNG render (tránh hiện giá trị luôn-rỗng gây hiểu nhầm là dữ liệu thật); chỉ render `ip`/`port` (thật, khác `/api/motor/status`); trạng thái offline rõ ràng "Không kết nối" — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T015 [US3] **Kiểm tay bị giới hạn** (lý do như T009). Verify qua source: `POST /api/motor/home` trả
  `{"ok": bool}` (`motor_router.py:52-55`) → nhánh `res?.ok` đúng/sai đã khớp shape thật; `GET /api/motor/status`
  trả `{connected, mode, last_command}` (`motor_controller.py:199-205`) → field dùng trong JSX khớp chính xác
  tên field thật, không đoán. — file: `frontend/parent_app/src/`

## Phase 6: US4 (P3) — Placeholder cho panel chưa có backend · Test: 2 panel đọc rõ "chưa hỗ trợ" (không như lỗi/loading treo); không còn dấu vết Camera phụ ở bất kỳ đâu
- [x] T016 [US4] Accordion "Thời gian online hôm nay" — placeholder trung thực "chưa hỗ trợ", không gọi API nào — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T017 [US4] Accordion "Lịch sử di chuyển" — placeholder trung thực "chưa hỗ trợ", không gọi API nào (KHÔNG dùng `/api/robot/location` — chỉ là snapshot vị trí hiện tại, không phải lịch sử; xem plan.md Technical Context) — file: `frontend/parent_app/src/pages/MonitorPage.jsx`
- [x] T018 [US4] Rà toàn trang xác nhận không còn phần tử/text nào nhắc "Camera phụ" — `grep -rn "Camera phụ\|camera-phu\|secondaryCam"` trên `MonitorPage.jsx` + `components/monitor/` → 0 kết quả — file: `frontend/parent_app/src/pages/MonitorPage.jsx`

## Phase 7: Polish & Cross-Cutting
- [x] T019 [P] Responsive sweep 320px→desktop — **review theo class, không phải browser thật** (cùng giới hạn
  môi trường như T009/T012/T015). Xác nhận qua đọc lại toàn bộ className: mọi grid dùng `grid-cols-1` mặc định
  + `sm:`/`md:`/`lg:` mở rộng (không có cột cố định dưới breakpoint); `desk.png` hero ẩn hẳn dưới `sm` (`hidden
  sm:block`) tránh chật; không có `w-[Npx]` cố định nào vượt quá ~130px (joystick 128px là lớn nhất) nên không
  có nguy cơ tràn ngang ở 320px; event row dùng `min-w-0 flex-1` + `truncate` trên text (tránh lỗi flexbox
  overflow kinh điển khi thiếu min-w-0); joystick 128×128px + nút Dừng/Về đế sạc kế thừa `min-height:48px`
  toàn cục. Rủi ro nhỏ CÒN LẠI (chưa xác nhận được vì không có browser): nút "Về đế sạc" có thể xuống 2 dòng ở
  ~320px do label dài — không vỡ layout, chỉ là thẩm mỹ, cần user tự xem lại nếu quan tâm. — file:
  `frontend/parent_app/src/`
- [x] T020 `npm run build` PASS (bản cuối, xem log dưới). `python tests/run_tests.py` — file: `frontend/parent_app/`, `tests/`
- [ ] T021 Cập nhật `.claude/handoff.md` (Rule 9) — file: `.claude/handoff.md`

---

## Dependencies & thứ tự
- Phase 1 → 2 → US theo ưu tiên: P1 (US1, US2) → P2 (US3) → P3 (US4) → Polish.
- T003 (khung shell) phải xong trước MỌI task khác trong `MonitorPage.jsx` (T004-T018 đều sửa cùng file này → về cơ bản tuần tự, không song song thật với nhau dù khác vùng JSX).
- T010 (`Joystick.jsx`) là file riêng biệt — có thể phát triển song song với T003-T009, merge vào `MonitorPage.jsx` ở T011.
- US3 phụ thuộc VỊ TRÍ nút "Về đế sạc" đã đặt ở T011 (US2) — nối API thật ở T013, tránh sửa cùng 1 vùng JSX hai lần.
- US4 độc lập, có thể làm bất kỳ lúc nào sau T003 (Foundational).

## Parallel opportunities
- T010 (`Joystick.jsx`, file riêng) có thể làm song song với T003-T009 (`MonitorPage.jsx`), merge ở T011.
- T019 (responsive sweep) chạm nhiều vùng đã xong — làm cuối, sau khi mọi US khác hoàn tất.
- Phần lớn task còn lại đều sửa chung 1 file `MonitorPage.jsx` → khuyến nghị làm tuần tự theo Phase trong cùng phiên để tránh conflict, dù giá trị người dùng của từng US là độc lập.

## MVP / Independent test
- **MVP** = US1 + US2 (cả 2 đều P1): xem camera/mic/sự kiện y như cũ VÀ điều khiển robot bằng joystick — đã là bản dùng được đầy đủ cho việc giám sát + điều khiển.
- US3 (dock + trạng thái kết nối) và US4 (2 placeholder trung thực) là gia tăng, không chặn MVP.

## Independent test criteria (tóm tắt)
- US1: camera/mic/sự kiện giống hệt hành vi trước redesign (visual khác, hành vi/dữ liệu không đổi).
- US2: giữ joystick chạy liên tục không cần click lại; thả (trong hoặc ngoài vùng) hoặc bấm Dừng đều dừng ngay, mọi lần.
- US3: "Về đế sạc" ra lệnh thật + feedback rõ ràng; panel kết nối luôn phản ánh dữ liệu thật, không giá trị bịa.
- US4: 2 placeholder đọc rõ "chưa hỗ trợ"; không còn Camera phụ ở đâu trên trang.
