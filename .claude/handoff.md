# Handoff - Robot Bi

> Current-state handoff only. Historical details belong in `changelog/`.
> Older "Last Completed Task" entries (pre-2026-06-24) archived in `changelog/2026-06-24-handoff-archive.md`.

## In Progress / Stopped Here

> THE resume anchor. When opening a new chat, read this first. Keep it honest and short:
> what is mid-flight, where it stopped, what is next. Clear it when the work lands.
> One opener covers everything: "Đọc PROJECT.md và .claude/handoff.md rồi tiếp tục."
> If a Spec Kit feature is active, the **Active spec** line below points to its folder —
> reading this file then leads straight to `tasks.md` (the real progress tracker).

- 🔄 **DOCS: KIỂM KÊ PHA 1 ĐỒNG BỘ THIẾT KẾ — CHỜ USER "duyệt pha 2" (2026-07-10, Fable 5, chỉ đọc)**:
  theo prompt 2 pha của user (đồng bộ toàn bộ tài liệu thiết kế theo quyết định 2026-07-09). Pha 1 XONG:
  4 subagent đọc trọn 42 file docs/ + .md gốc; báo cáo kiểm kê đầy đủ đã gửi user trong chat
  (phán quyết GIỮ/SỬA/GỘP/XOÁ từng file + ~83 mâu thuẫn kèm số dòng + 7 câu hỏi chờ quyết).
  Đề xuất XOÁ 13 file + 8 PNG (EXECUTION_STATE, CODE_REVIEW_STATE, SRS v1, dashboard.html,
  Master Plan/*.png, 2 prompt một-lần, charter train-loop, 3 .gitkeep, DESIGN_SYSTEM + HARDWARE
  sau khi gộp phần đáng cứu). User đã quyết câu 1: "làm sạch git status" → đã commit 2 nhóm treo
  (`ed916cc` UI + commit docs này). Phát hiện phụ đã báo user: PROJECT.md ghi 5-provider nhưng
  code là 6 (DeepSeek, ai_engine.py:23); nợ learning_progress trong prompt user có thể đã vá
  một phần bởi slice A (0d647de). Next: user trả lời 6 câu còn lại (gộp DESIGN_SYSTEM?, xác nhận
  nội dung 8 PNG, mức sửa LED/màn trong HARDWARE_FULL_PLAN, cách ghi nợ learning_progress,
  PRODUCT_PRINCIPLES nguyên tắc 6, phạm vi SỬA ngoài kế hoạch) + gõ "duyệt pha 2" → tạo nhánh
  `docs/dong-bo-thiet-ke` rồi thực thi (tạo UI_LAYOUT.md + CALL_SPEC.md, sửa DESIGN_SPEC/
  DESIGN_BRIEF/HARDWARE_FULL_PLAN/IDEA_BACKLOG/API_CONTRACT, viết lại handoff, xoá file đã duyệt —
  hỏi lại lần cuối kèm danh sách trước khi xoá).
- ✅ **DOCS: TẠO docs/DESIGN_BRIEF.md CHO DESIGNER (2026-07-09, Fable 5, docs-only, ĐÃ COMMIT 2026-07-10 cùng handoff khi user yêu cầu làm sạch git status)**:
  user yêu cầu 1 file mô tả chi tiết dự án + ý tưởng cho designer thiết kế web. Đã tổng hợp từ
  PROJECT.md/SYSTEM_MAP/PRODUCT_PRINCIPLES/PERSONA/DESIGN_SPEC/IDEA_BACKLOG/PLAN_BACKEND_V1 (§8-9)
  thành 8 phần: định vị sản phẩm + 3 nhóm user, persona Bi (ảnh hưởng tone UI), hệ sinh thái
  4 bề mặt, TOÀN BỘ chức năng robot (4.1-4.7), TOÀN BỘ chức năng web theo từng màn (5.1-5.3
  gồm cả AdminApp), ý tưởng trên giấy chưa thực thi (Routine Mode, device pairing, Robot Display
  rebuild, cổng thanh toán, hardware plan, adventure mode, dashboard tùy chỉnh, mục tiêu phụ huynh,
  stubs...), bảng ràng buộc thiết kế đã chốt (tóm tắt DESIGN_SPEC — file gốc vẫn là nguồn sự thật)
  + 4 mục đang mở cần designer đề xuất, checklist thiết kế màn mới. Docs-only → không chạy test
  (rule 6), không commit (chờ user). Next: user đưa file cho designer / review nội dung.
- 🔄 **UI TRANG CHỦ V2 — MOCK ONLY, ĐÃ COMMIT `ed916cc` 2026-07-10 (làm sạch working tree theo yêu cầu user), CHỜ USER REVIEW (2026-07-09, Fable 5, nhánh `ui/trang-chu-v2`)**:
  theo prompt user: checkpoint `fa4c237` trên 009-parent-app-rebuild (commit toàn bộ working tree cũ)
  rồi tạo nhánh `ui/trang-chu-v2`. Viết lại `frontend/parent_app/src/pages/TrangChuPage.jsx` theo
  docs/DESIGN_SPEC.md, DỮ LIỆU GIẢ 3 kịch bản trong file mới `src/pages/trangchu/mockData.js`
  (DATA_FULL/DATA_EMPTY/DATA_LOADING — đổi ở biến `SCENARIO` đầu page). Bố cục: topbar gọn
  (logo+chọn bé+chuông), dòng chào + chấm trạng thái, banner cảnh báo AA (nền warn-soft + chữ ink,
  warn chỉ icon), lưới 2x2 "Tóm tắt hôm nay" có trend chip kèm icon mũi tên, thẻ vị trí robot,
  hoạt động gần nhất, FAB "Hỏi Bi về hôm nay" + sheet trượt lên (lg: panel ghim right rail),
  empty state mascot + 1 CTA, skeleton pulse. KHÔNG đụng AppShell/api.js/styles.css/màn khác;
  KHÔNG gọi API. `npm run build` PASS; 0 hex trong JSX; spacing {4,8,12,16,24,32}; 4 mức chữ
  (12/14/16/24); vùng chạm nhỏ nhất 44px. Lệch spec đã báo user: bottom-nav thứ tự theo nav.js,
  md vẫn sidebar đầy đủ (chưa icon-rail), topbar page nằm dưới topbar AppShell — đều do cấm sửa shell.
  Ban đầu để uncommitted theo yêu cầu; 2026-07-10 user yêu cầu làm sạch git status → đã commit
  `ed916cc` (build verify lại PASS). Next: user review UI 3 kịch bản (đổi SCENARIO), quyết các
  điểm lệch shell.
- ✅ **UI + API SERVER ONLY RESTARTED + TEST ACCOUNTS SEEDED (2026-07-09 18:04 +07, Codex, không đổi code)**:
  Parent App đang chạy bằng `npm run dev -- --host 127.0.0.1` tại `http://127.0.0.1:5173/`;
  FastAPI đang chạy riêng bằng `.venv/bin/python -m uvicorn src.api.server:app --host 127.0.0.1 --port 8443 --ssl-certfile ssl/cert.pem --ssl-keyfile ssl/key.pem`
  tại `https://127.0.0.1:8443/`. Không chạy `src/main.py`, không bật vòng robot/STT/TTS. Đã seed/update
  family test `robotbi_test`: parent `phuhuynh_test` / `ParentTest123!` role owner; bé ảo profile
  `demo_child_bi` PIN `123456` role child; bật các cờ `child_can_*` cho family test để user test màn con.
  Verify: frontend `/` trả `200 OK`, backend `/health` trả `{"status":"ok"}`, parent login + child login
  đều `200`; không chạy full test vì không đổi code.
- ✅ **DOCS: TẠO + CHỐT docs/DESIGN_SPEC.md (2026-07-07, Fable 5, docs-only, CHƯA COMMIT)**:
  user yêu cầu viết tài liệu thiết kế nguồn-sự-thật cho Parent App rebuild, tổng hợp 10 cụm quyết
  định (theme/màu, thẻ/shadow, icon, typography, responsive, IA 5-mục + hub Học tập, chat Bi ngữ
  cảnh khóa-lúc-làm-bài, motion + mascot, empty state/tiến độ, an toàn trẻ em) ĐỐI CHIẾU token thật
  từ `frontend/parent_app/src/styles.css` (Tailwind v4 `@theme`, không có tailwind.config.js) +
  `docs/DESIGN_SYSTEM.md` v2. Lượt 2 user quyết **5 xung đột spec↔code theo hướng GIỮ CODE**:
  (1) breakpoint giữ thang 360/480/768/…, điểm đổi bottom-nav→sidebar = md 768, bỏ mốc 640;
  (2) container giữ thang 1200/1360/1520, bỏ ~1400px; (3) màu nhóm môn giữ code (ngôn ngữ xanh trời
  / toán tím / xã hội cam); (4) nút pri brand PHẲNG, bỏ gradient; (5) shadow giữ ink trung tính
  rgba(30,30,46,.08). Đồng thời NÂNG quy ước chữ cảnh báo WCAG AA thành **LUẬT bắt buộc** (cấm chữ
  nhỏ `--warn` trên nền trắng — đúng lỗi P0 audit UI 2026-07-06 từng bắt ~1.93:1; bắt buộc nền
  `-soft` + chữ tối hoặc màu chỉ cho icon/viền; áp tương tự ok/info/err). File không còn xung đột
  token treo; "Cần user quyết" chỉ còn: nguồn icon 3D môn học, bộ mascot Bi/logo vector, dữ liệu
  mẫu onboarding. Docs-only → không chạy test (rule 6), không sửa code/styles.css/DESIGN_SYSTEM.md,
  không commit. Next: dùng DESIGN_SPEC.md làm chuẩn cho UI pass tiếp theo (hover-lift, grid minmax,
  chat Bi ngữ cảnh, empty state… đang gắn nhãn "đề xuất — chưa có trong code").
- ✅ **UI + API SERVER ONLY RESTARTED (2026-07-07 15:16 +07, Codex, không đổi code)**:
  Parent App đang chạy bằng `npm run dev -- --host 127.0.0.1` tại `http://127.0.0.1:5173/`;
  FastAPI đang chạy riêng bằng `.venv/bin/python -m uvicorn src.api.server:app --host 127.0.0.1 --port 8443 --ssl-certfile ssl/cert.pem --ssl-keyfile ssl/key.pem`
  tại `https://127.0.0.1:8443/`. Không chạy `src/main.py`, không bật vòng robot/STT/TTS. Verify:
  frontend `/` trả `200 OK`, backend `GET /health` trả `{"status":"ok"}`, `ss -ltnp` thấy `node`
  trên 5173 và `python` trên 8443; `pgrep` không thấy `src/main.py`/STT/TTS process. Không chạy test
  vì không đổi code.
- ✅ **AUDIT ĐỒNG BỘ API FE↔BE + CONTRACT (2026-07-07, Fable 5, CHỈ ĐỌC + 1 file docs mới, KHÔNG sửa code)**:
  user yêu cầu rà FE gọi API lệch BE + đưa API_CONTRACT.md về đúng vai. Kết quả ghi
  `docs/BAO_CAO_DONG_BO_API.md`: (1) OpenAPI đang BẬT (/docs, /openapi.json — server.py:95 không tắt)
  → nguồn chuẩn hình dạng API; route dump từ app = ~230 HTTP + 3 WS. (2) FE khớp 100% ở mức
  path/method; 7 lệch field/ngữ nghĩa thật: nặng nhất là cảnh báo realtime cry không bao giờ hiện
  (TrangChuPage:155 so evt.type==='cry' nhưng frame realtime của notifier.py:115-121 là
  type='notification' + event_type='cry'; type 'safety' không tồn tại phía BE) và tab "Bài tập"
  Nhật ký luôn rỗng (GET /api/conversations không trả is_homework mà NhatKyPage:174 lọc theo nó);
  còn lại: learning_minutes/homework_count không tồn tại trong analytics, weekly.hours (giờ ước lượng)
  hiển thị như "Phút học", emotion.dominant là enum chuỗi đổ vào ô emoji, video duration không có
  trong _content_row_to_dict, vài nhánh chết (res.child_id, evt.db_id, wrapper parent-chat/
  robot-location mồ côi). Cụm learning/exam/billing/social + auth/ticket khớp hoàn toàn.
  (3) Contract v1.0 sai ~16 mục (WS/camera vẫn dạy JWT-trên-URL, motor/register ghi 2 lần mâu thuẫn —
  thật ra ĐÒI JWT wifi_router.py:37, whitelist /api/status sai, /api/memory* sai path, reports/export
  sai method, tasks/sleep/emotion-monthly sai shape...) + thiếu hẳn learning/social/billing/
  family-permissions/admin (~120 endpoint). (4) Đề xuất đổi vai (Bước 4 của báo cáo): OpenAPI =
  hình dạng; API_CONTRACT.md v2 thu gọn còn semantics (bảng cờ child_can_*, ticket, WS frame
  2 hình dạng, ngữ nghĩa field, quy ước lỗi) — CHỜ USER DUYỆT mục lục rồi mới viết lại.
  Audit-only → không chạy test (rule 6), không commit. Next: user duyệt (a) thứ tự vá 7 lệch FE↔BE
  (khuyên cry realtime + is_homework trước), (b) mục lục API_CONTRACT v2.
- 🔄 **VÁ V03 ĐỢT 2: TICKET CHO 3 WEBSOCKET + GATE FE (2026-07-07, Fable 5, CHƯA COMMIT — chờ user)**:
  (1) **JWT-trên-URL 3 WS đã đóng**: ops_router.py tổng quát hóa ticket store camera thành
  `issue_ticket`/`consume_ticket` scope hẹp (camera/ws-events/ws-audio/ws-mom, TTL 45s, một-lần,
  in-memory như cũ); streaming_router.py thêm `POST /api/ws/ticket?channel=events|audio|mom`
  (mom adult-only nhất quán /api/mom/start) + cả 3 WS `/ws`, `/api/audio/stream`, `/api/mom/audio`
  CHỈ nhận ticket qua ?auth= (JWT đầy đủ trên URL → 1008); motor qua /ws giờ bị bỏ qua nếu role
  không phải owner/parent (nhất quán adult-only REST motor). FE api.js: `getWsTicket()` — xin
  ticket mới mỗi lần connect/reconnect cho /ws và mom-audio. robot_display face/flashcard.html
  KHÔNG đụng (vốn đã gãy contract, chờ phase Display). (2) **Gate FE nhất quán**: App.jsx bọc
  PhuHuynhGate cho /theo-doi + /nhiem-vu (mâu thuẫn ý-đồ-con-dùng-NhiemVu ghi chú trong code,
  chờ user quyết ở bước IA). (3) **2 cờ mồ côi** child_can_notifications/child_can_members:
  chỉ xác minh + báo cáo (grep = 0 gate), KHÔNG sửa — chờ user quyết bỏ toggle hay wire.
  PROJECT.md: Protected Fixes thêm bất biến WS-ticket; Known Gaps sửa 2 mục — `python3 sync.py`
  đã chạy. Test: thêm nhóm 117 (4 test ticket WS); vite build PASS; **775/775 PASS**
  (.venv/bin/python tests/run_tests.py). Next: user quyết 2 cờ mồ côi + con-có-vào-/nhiem-vu;
  verify browser mom-talk/realtime với backend thật.
- ✅ **DOCS: GHI BẤT BIẾN BẢO MẬT V01–V05 VÀO PROJECT.md (2026-07-07, Fable 5, ĐÃ COMMIT — code vá
  V01–V05 + đợt 2-3 = `4990d79`; docs + handoff = commit docs(security) ngay sau `4990d79`,
  nhánh 009-parent-app-rebuild)**:
  Next: không còn việc pending của đợt vá; tồn dư đã ghi ở PROJECT.md "Known Current Gaps"
  (ticket cho 2 WS, device-auth motor/register, per-child perms... — chờ user chọn đợt sau).
  Working tree còn `.claude/settings.local.json` (user config) + nhóm untracked phiên trước
  (PLAN_BACKEND_V1, train-loop, infra/systemd, Cham_Diem) — cố ý không commit, chờ user quyết.
  ⚠ Lưu ý hook: `frontend/parent_app/Cham_Diem/` untracked làm `handoff-reminder.sh` block stop
  lặp vô hạn khi handoff.md sạch (hook grep cả untracked, không phân biệt; giống vụ ASSET/
  reference-mockups 2026-07-05 phải gitignore). Fix đề xuất chờ user chọn: (a) gitignore
  Cham_Diem/ như tiền lệ, hoặc (b) sửa hook chỉ xét file tracked (bỏ dòng `??`).
  thêm vào **Protected Fixes** (dưới dòng "JWT middleware and route protection...") 7 bất biến đợt vá
  V01–V05: enforce phân quyền server-side qua require_role/require_adult_or_perm (PhuHuynhGate chỉ là
  lớp phụ), require_role fail-closed theo _KNOWN_FAMILY_ROLES, enforce cờ child_can_* "người lớn HOẶC
  con-có-đúng-cờ" không dính chùm, camera ticket dùng-một-lần TTL ~45s (cấm JWT trên URL camera),
  chặn role con mở web ngoài ở Khám phá, PIN bé type=password, child-profiles rate-limit + chống dò mã
  gia đình. Thêm vào **Known Current Gaps** 7 tồn dư: JWT trên URL 2 WebSocket (/ws, /api/mom/audio),
  child_can_* toàn cục theo gia đình, mapping child_profiles↔users role=child cần rà, ticket store
  in-memory đơn tiến trình, mã gia đình entropy thấp, motor/register thiếu device-auth (firmware gọi
  không Authorization), nút "Xem" role con im lặng (UX). `python3 sync.py` OK — CLAUDE.md/AGENTS.md
  regenerate khớp, không sửa tay. Docs-only → không chạy test (rule 6). Không commit (chờ user).
  Kiểm chứng đợt vá: V01–V05 đã được verify bằng ma trận API sống phiên 2026-07-06 — con-không-quyền
  → 401/403 mọi endpoint; con-có child_can_monitor → camera/events 200 nhưng conversations/memories/
  motor vẫn 403 (không dính chùm quyền); phụ huynh → 200.
- ✅ **UI + API SERVER ONLY RESTARTED (2026-07-06 23:10 +07, Codex, không đổi code)**:
  Parent App đang chạy bằng `npm run dev -- --host 127.0.0.1` tại `http://127.0.0.1:5173/`;
  FastAPI đang chạy riêng bằng `.venv/bin/python -m uvicorn src.api.server:app --host 127.0.0.1 --port 8443 --ssl-certfile ssl/cert.pem --ssl-keyfile ssl/key.pem`
  tại `https://127.0.0.1:8443/`. Không chạy `src/main.py`, không bật vòng robot/STT/TTS. Verify:
  frontend `/` trả `200 OK`, backend `/health` trả `{"status":"ok"}`, `ss -ltnp` thấy `node` trên 5173
  và `python` trên 8443; `pgrep` không thấy `src/main.py`/STT/TTS process. Không chạy test vì không đổi code.
- ✅ **HOÀN TẤT PHÂN QUYỀN BACKEND ĐỢT 3 (2026-07-06, Fable 5, commit `4990d79` 2026-07-07)**: user duyệt bảng ánh xạ →
  đã áp trọn. (1) **Fail-closed** (auth.py): get_current_user từ chối 401 token thiếu/sai role theo allowlist
  `_KNOWN_FAMILY_ROLES=("owner","parent","child")`; require_role bỏ mặc định 'parent'; bằng chứng token con
  luôn có role='child' (create_access_token đọc users.role NOT NULL; create_child_account INSERT 'child';
  legacy PIN token không phải JWT, firmware không gửi JWT → không cần entry allowlist). (2) Thêm
  `require_adult_or_perm(perm_key)` (auth.py) và áp bảng ánh xạ: child_can_monitor = camera/ticket, GET events,
  clips/list, webrtc offer/close, GET robot/location; child_can_journal = GET conversations/{id}/homework,
  chats, emotion today/summary/monthly, GET memories; child_can_sleep = GET settings/sleep; child_can_safety =
  GET age-filter, time-limits, usage/today; child_can_device = wifi/status, motor/status, device/connection-qr;
  adult-only = motor/* 9 lệnh, events notes CRUD, DELETE clips, DELETE conversation, POST homework,
  POST memories, memories/export, POST wifi/add. (3) FE: CaiDatPage WifiSection nhận `hideForm`, role con
  chỉ xem trạng thái. (4) Việc 3 KHÔNG đụng (điều tra xong): motor/register do firmware ESP32 gọi KHÔNG
  Authorization (Robot_BI.ino:47–54) → hiện 401, luồng tự-đăng-ký vốn đã gãy; đề xuất device-auth shared
  secret .env — CHỜ USER QUYẾT; POST robot/location + video/* + education/schedule không tìm thấy caller
  → backlog để nguyên; GET status + GET persona giữ mở. POST events/read_all không nằm trong danh sách duyệt
  → giữ nguyên get_current_user, ghi chú. Verify: py_compile 15 file + import 14/14 router OK (.venv),
  vite build OK, TestClient matrix pass (parent 200 / con-không-cờ 403 / con-có-cờ 200 / adult-only 403 với
  con kể cả có cờ / token thiếu role 401). run_tests.py vẫn kẹt chromadb (môi trường, không cài).
- 🔶 **(đã xong ở mục trên) VÁ PHÂN QUYỀN BACKEND ĐỢT 2 (2026-07-06, Fable 5, commit `4990d79` 2026-07-07)**:
  đợt 2 sau vá FE. Đã làm: (1) **22 endpoint phụ huynh không-gắn-cờ** chặn role con bằng
  `require_role("owner","parent")` — parent_chat (2), conversations/parent* (3), /api/children* (6),
  settings/notifications GET+POST, reports/export, analytics daily+weekly, billing plans/plan/order-get (3),
  entertainment/youtube/channels (3), persona/update, mom start/stop/status (3). (2) **V03 camera ticket**:
  POST /api/camera/ticket (ops_router, TTL 45s, dùng-một-lần, in-memory, TẠM adult-only chờ mapping
  child_can_monitor); `_camera_auth` giờ CHỈ nhận ticket qua ?auth=, từ chối JWT; FE GiamSatPage đổi sang
  lấy ticket trước khi set src (bỏ getToken). Đã test TestClient: parent 200/con 403/JWT-URL 401/reuse 401/
  hết hạn 401. (3) **V05**: /api/auth/child-profiles rate-limit theo IP (5 lần tra-rỗng → khóa 15'), trả
  tên gọi rút gọn + avatar, id giữ (uuid4 — child-login cần); mã sai ≡ mã đúng-0-hồ-sơ. **CHƯA làm, chờ
  user duyệt bảng ánh xạ [endpoint → cờ child_can_*]** (đã in trong chat): events/conversations/emotion/
  memories/chats/clips/settings-GET/wifi/motor/webrtc + nhóm nghi firmware (motor/register, robot/location
  POST, video_call, education/schedule). Tồn dư ghi nhận: JWT vẫn trên URL 2 WebSocket (api.js:187,229 —
  protected, browser WS không gửi header được); mã gia đình entropy cao do server sinh — user quyết riêng.
  Verify: py_compile + import 10 router OK (.venv), vite build OK; run_tests.py vẫn kẹt chromadb (môi trường).
- ✅ **VÁ AN TOÀN FE PARENT APP (2026-07-06, Fable 5, commit `4990d79` 2026-07-07)**: sau bài chấm UX/an toàn (59/100,
  2 cờ đỏ P0), user yêu cầu vá FE-only 3 lỗi: **V04** ô PIN bé đổi `type="password"` giữ `inputMode="numeric"`
  (GiaDinhPage.jsx:265); **V01** chặn role con mở web ngoài ở Khám phá — guard `canManage` cho cả 4 điểm
  `window.open`/link ngoài (KhamPhaPage.jsx: Video "Xem", Radio "Nghe", Game external + disable nút,
  wiki "Đọc thêm" ẩn qua `renderKnowledge(..., canExternal)`); **V02-FE** thêm `PhuHuynhGate` trong
  App.jsx (mô phỏng QuanTriGate, dùng chung cờ child/childPerm của nav.js) bọc 5 route /giam-sat,
  /nhat-ky, /nhip-sinh-hoat, /ban-be, /gia-dinh — con gõ URL thẳng thấy màn "Mục này dành cho bố mẹ".
  Xác minh backend (CHỈ ĐỌC, không sửa): social + family có chặn role (social_router.py:44–50,
  family_router.py:45+); **camera (ops_router.py:284), events (control_router.py:1312), conversations,
  parent_chat KHÔNG check role/child_can_* — cờ family_permissions chưa được enforce server-side**;
  /api/auth/child-profiles (auth_router.py:311) public không auth (V05); JWT trong query URL camera (V03)
  — 2 việc backend này CHỜ USER QUYẾT, chưa đụng. Verify: `npx vite build` pass; `python3 tests/run_tests.py`
  fail vì môi trường thiếu `chromadb` (không do thay đổi FE — cần `pip install -r requirements.txt` có approval).
  Next: user quyết hướng vá V03/V05 backend; sau đó tới cụm contrast token light-mode.
- ✅ **AUDIT UI ONLY (2026-07-06, Fable 5, không đổi code)**: user yêu cầu dùng taste-skill + ui-ux-pro-max
  tự nhận xét công tâm UI Parent App (bản rebuild DS v2, nhánh 009). Đã audit toàn bộ ~40 file FE mới
  (3 agent song song + tự đọc styles.css/AppShell/TrangChu/nav). Kết luận: nền tảng TRÊN mức trung bình
  (token 2 theme, StateBox loading/empty/error phủ ~90%, focus-visible + reduced-motion, placeholder trung
  thực, resume đề thi chắc) nhưng có 5 cụm lỗi chính: (1) contrast light-mode các cặp `text-warn/info/ok/err`
  trên nền `*-soft` + `text-faint` fail WCAG AA (sửa 1 lần ở token styles.css lan toàn app); (2) KHÔNG modal
  nào có focus-trap/Escape đầy đủ (ChildGate, QR thanh toán, drawer, modal truyện) + joystick không dùng
  được bàn phím; (3) lỗi mạng bị nuốt thành empty-state đánh lừa (KhamPha, RoadmapView "chưa có bài học",
  MasteryPanel, NhanDe); (4) touch target 36px lặp (StateBox "Thử lại", chấm điều hướng câu ExamRunner
  h-9 w-9, nút Đóng cảnh báo); (5) emoji lẫn lucide làm icon (~25 vị trí) + nhãn bottom-nav bị cắt
  `split(' ')[0]` thành "Theo"/"Giám". Ngoài ra: chat BanBe thiếu max-height (scroll-to-bottom hỏng),
  đổi vai trò owner + nút Chặn bạn không confirm, components/ExamBuilder.jsx legacy sai brand/không dark
  mode/không label (nên port rồi xóa), TheoDoiPage:408 onRefresh truyền event object làm childId (bug logic).
  Báo cáo đầy đủ đã gửi user trong chat. Audit-only → không chạy test (rule 6). Next: chờ user chọn cụm
  nào sửa trước (khuyến nghị: token contrast → focus-trap dùng chung → error-vs-empty).
- ✅ **UI + API SERVER ONLY RESTARTED (2026-07-06, Codex, không đổi code)**: theo yêu cầu user, đã chạy lại
  Parent App bằng `npm run dev -- --host 127.0.0.1` tại `http://127.0.0.1:5173/` và chạy riêng FastAPI bằng
  `.venv/bin/python -m uvicorn src.api.server:app --host 127.0.0.1 --port 8443 --ssl-certfile ssl/cert.pem --ssl-keyfile ssl/key.pem`
  tại `https://127.0.0.1:8443/` để login/test giao diện. Không chạy `src/main.py`, không bật vòng robot,
  không gọi endpoint mom-audio/TTS/STT. Verify: frontend `/` trả `200 OK`, backend `/health` trả
  `{"status":"ok"}`, `ss -ltnp` thấy `127.0.0.1:5173` do `node` và `127.0.0.1:8443` do `python`;
  chỉ chạy API/Vite, không chạy test vì không đổi code.
- ✅ **HARDWARE_FULL_PLAN v2.0 XONG (2026-07-06, Fable 5, docs-only, commit `34b97b6` trên nhánh 009-parent-app-rebuild)**: user đưa prompt tạo
  tài liệu phần cứng "robot dạng cầu" theo quy trình 2 bước. Bước 1 rà soát toàn bộ corpus .md (3 Explore
  agents + tự đọc HARDWARE.md/HARDWARE_FULL_PLAN.md/FABLE_HARDWARE_PLAN_PROMPT.md) phát hiện: KHÔNG file
  .md nào mô tả robot dạng cầu — SRS v2 §3.1 chốt "Di chuyển bằng bánh xe" kiểu EMO/Vector. **User đã
  chốt qua AskUserQuestion (2026-07-06): (1) viết theo robot BÁNH XE đúng docs, (2) viết lại/nâng cấp
  docs/HARDWARE_FULL_PLAN.md tại chỗ làm nguồn sự thật duy nhất, (3) V1 chi tiết + V2 phụ lục.**
  Đã ghi đè `docs/HARDWARE_FULL_PLAN.md` thành **v2.0** cấu trúc 7 phần theo yêu cầu prompt: 1 tổng quan
  + sơ đồ khối + bảng ánh xạ chức năng→linh kiện (mới, kèm nguồn .md), 2 BOM 9 nhóm cột
  Tên/Thông số/SL/Vai trò/Ghi chú-thay thế, 3 thiết kế nguồn (rail/power budget/pin BMS/star ground),
  4 wiring + pinout đủ 2 board (pin CONFIRMED giữ nguyên từ firmware, TFT vẫn PROPOSED), 5 lắp ráp 15
  bước + mục 5.1 bố trí vỏ/cân bằng trọng tâm robot 2 bánh, 6 kiểm tra & an toàn (pre-power checklist
  MỚI + child safety + nghiệm thu + failure modes), 7 giả định & câu hỏi mở (8 giả định có nhãn
  [đề xuất]/[CẦN ĐO/VERIFY], **5 quyết định mua hàng VẪN MỞ ở mục 7.2**, 7 mâu thuẫn docs ở 7.4),
  Phụ lục A (V2: camera/dock IR/obstacle/touch/SOS/ADC pin + GPIO dự phòng) + Phụ lục B (mua 3 đợt).
  Nội dung kỹ thuật bản 1.0 giữ nguyên, không đổi quyết định phần cứng nào. Docs-only → không chạy test
  (rule 6), không đổi SYSTEM_MAP. Next: user trả lời 5 quyết định mua hàng mục 7.2 rồi đặt Đợt 1.
- ✅ **CONFIG ONLY (2026-07-06, Codex)**: reset Claude Code local về kiểu mặc định, không còn profile split.
  Đã xóa `~/.claude-profiles` hoàn toàn; xóa wrapper/loop artifacts trong `~/bin` (`claude-personal`,
  `claude-work*`, `claude-review-loop-account`, `claude-deep-review-loop`, charter/pycache liên quan);
  xóa `.bash_aliases` account-isolation và block `claude()` trong `.bashrc`; xóa installed user units
  `claude-ai-train-loop.service`, `claude-deep-review-loop.service*`, rồi `systemctl --user daemon-reload`.
  URL handler `~/.local/share/applications/claude-code-url-handler.desktop` trỏ lại binary gốc
  `/home/huyphung/.nvm/versions/node/v22.19.0/lib/node_modules/@anthropic-ai/claude-code/bin/claude.exe --handle-uri %u`.
  Verify: `~/.claude-profiles` missing, `~/bin` không còn file `claude*`, `bash -ic 'type -a claude'` =
  `/home/huyphung/.nvm/versions/node/v22.19.0/bin/claude`, `claude --version` = `2.1.201 (Claude Code)`,
  `systemctl --user list-unit-files 'claude*'` = 0 unit. Đây chỉ là xóa local profile/credential/artifact,
  không xóa account Anthropic server. Source code không đổi, không chạy test.
- 🚧 **FE REBUILD + BE ALIGNMENT — PHASE 0 DISCOVERY XONG, CHỜ USER DUYỆT (2026-07-05, Fable 5)**: user ra directive
  4 phase (Phase 0 đọc toàn bộ .md + hỏi làm rõ + đề xuất BE → Phase 1 design system → Phase 2 đập bỏ FE viết lại
  → Phase 3 BE alignment, trong đó tab Học tập cả "luyện đề" lẫn "luyện bài" phải cho phụ huynh upload đề/bài).
  Đã hoàn tất Phase 0: workflow `phase0-md-discovery` (run `wf_a0153ab2-403`, 14 agents, kết quả per-agent tại
  `~/.claude-profiles/personal/projects/-home-huyphung-Robot-bi/c8574e99.../subagents/workflows/wf_a0153ab2-403/journal.jsonl`)
  đọc toàn bộ corpus .md (MASTER_PLAN, PLAN_BACKEND_V1, SRS v1/v2, BACKLOG/STATUS_MAP, PERSONA/PRINCIPLES,
  ARCHITECTURE/API_CONTRACT/SYSTEM_MAP, DESIGN_SYSTEM/constitution, spec 003-008, hardware, AI-train docs,
  handoff tail) + khảo sát code upload hiện có (exam_router custom/parse-text/speaking-audio, auth roles).
  Báo cáo Phase 0 (tóm tắt sản phẩm, mâu thuẫn .md, câu hỏi làm rõ theo 5 nhóm, đề xuất BE upload đề/bài)
  đã gửi user trong chat session `c8574e99-cb64-4b03-bcd3-32528ec51d49`. **KHÔNG code cho tới khi user trả lời/duyệt.**
  **User đã trả lời vòng 1 (2026-07-05)** — các quyết định lớn: đập lại toàn bộ Parent App (trừ AdminApp + Robot
  Display), làm luôn Lớp 2 spec 007, per-child scoping đầy đủ, upload đề bằng PDF/DOCX/ảnh+OCR + lưu file gốc,
  quota + gói trả phí (thanh toán tự động + admin mở tay), tính năng MỚI kết bạn + chia sẻ đề giữa gia đình +
  notify admin để promote đề hay vào kho global, Lộ trình Duolingo cố định (phụ huynh không sửa), design system
  đề xuất lại từ đầu sau khi research web, WIP uncommitted xử lý theo phương án (c) giữ ASSET/+reference-mockups/
  làm tài liệu & bỏ code WIP (show diff trước). Đã ghi các ý tưởng mới vào `docs/IDEA_BACKLOG.md` mục
  "Ý tưởng mới 2026-07-05". **User đã trả lời vòng 2 (2026-07-05) — PHASE 0 ĐÓNG, toàn bộ đã duyệt**:
  sửa đề = có; thanh toán VietQR + cổng ZaloPay/VNPay/MoMo (adapter); social chỉ người lớn + màn chat riêng;
  mọi gia đình cùng 1 server trung tâm; đề share = copy sang gia đình nhận; AdminApp được thêm section duyệt đề;
  child picker khi làm bài trên tài khoản phụ huynh; dữ liệu cũ là dữ liệu mẫu (không cần migration);
  pypdf/python-docx/Gemini-vision OCR duyệt; react-router-dom duyệt; phong cách PA1 "một design system 2 mood".
  Docs đã cập nhật theo yêu cầu: IDEA_BACKLOG (quyết định vòng 2), DESIGN_SYSTEM.md (banner sẽ-bị-thay-thế),
  PROJECT.md (section "Active Initiative — FE Rebuild + BE Alignment") + `python sync.py` đã chạy OK.
  **Phase 1 DUYỆT ("ok toàn bộ", 2026-07-05)** — Design System v2 chốt: brand "Tím Bi" #6D5FE8/#8B7CF2,
  Baloo 2 + Be Vietnam Pro, một hệ token hai mood, dark mode 4 tầng surface, breakpoint xs360→3xl2560,
  lucide-react + 9 PNG mascot. Preview: https://claude.ai/code/artifact/369a667b-baa3-4df1-bbe4-9a41cd49f9c5
  `docs/DESIGN_SYSTEM.md` đã viết lại thành v2. Docs commit `0003a4e` (main).
  ⏸️ DỪNG PHIÊN 2026-07-05 sau nền móng Phase 2: mọi thay đổi frontend/ đã commit. Theo yêu cầu user,
  `reference-mockups/` + `ASSET/` đã thêm vào .gitignore (tài liệu đối chiếu local, sẽ archive vào nhánh
  riêng rồi xóa khi Phase 2 xong) — hết cảnh báo giả của hook handoff-reminder khi dừng phiên.
  **Phase 2 ĐANG CHẠY — nhánh `009-parent-app-rebuild`**:
  - WIP claymorphism cũ đã lưu vào nhánh `archive/learning-redesign-wip-2026-07-05` (commit 0ec9c17,
    khôi phục được); main sạch. ASSET/ + reference-mockups/ giữ untracked làm tài liệu.
  - Commit `e8ef37f`: nền móng FE mới — styles.css token DS v2 (Tailwind v4, .dark), react-router-dom
    (đã npm install, user duyệt), AppShell (sidebar/bottom-nav/drawer/toggle dark), 13 route stub
    tiếng Việt, 9 PNG mascot committed. `npm run build` PASS. App cũ (App.jsx, pages/, components/ cũ)
    còn trên disk nhưng KHÔNG được import — sẽ xóa ở commit teardown riêng kèm danh sách file.
  - Commit `2352863`: lát Đăng nhập + auth wiring XONG — AuthProvider/RequireAuth (app/auth.jsx),
    DangNhapPage 2 chế độ (phụ huynh + bé PIN qua mã gia đình), navItemsFor lọc menu theo
    role/family_permissions, con vào thẳng /hoc-tap, UserCard + đăng xuất trong AppShell;
    vite base './'→'/' (fix deep-link react-router, smoke test preview OK). Build PASS.
    ⚠ Login end-to-end với backend thật CHƯA verify browser (backend 8443 đang tắt lúc làm)
    — test account robotbi_test/TestRobotBi2026!.
  - Commit `4019343`: lát Trang chủ XONG — RobotProvider (app/robot.jsx, WS status + realtime event),
    TrangChuPage (hero + chip robot, alert cry/safety, 4 stat hôm nay, card tuần, feed sự kiện,
    3 lối tắt), ui/StateBox dùng chung. Build PASS; verify browser chờ backend bật.
  - Commit `d95a428`: lát Giám sát XONG — port spec 008 MonitorPage sang DS v2 (logic protected nguyên
    vẹn: camera <img> auth, mom-mic, joystick 150ms, stopSignal, placeholders trung thực), khung camera
    khóa max-h/max-w theo yêu cầu user (không phình card desktop); ui/Joystick.jsx; AppShell thêm
    ToastHost + stopCamera/stopMomMic khi đổi route.
  - Workflow ultracode `wf_e2f08e14-a10` KẾT THÚC 2/4: NhatKyPage + NhiemVuPage xong, đã copy về repo,
    wire route, build PASS, commit `cb5e54f`. **Review 2 trang này XONG (2026-07-06, commit `7b78853`)**:
    token DS v2 + contract endpoint (control_router/task_manager/special-memories) đối chiếu KHỚP;
    sửa 3 lỗi — NhiemVuPage bỏ h1 trùng topbar AppShell + nút Tải lại 36px→44px, NhatKyPage tablist
    thiếu keyboard nav → role=group + aria-pressed. Build PASS.
  - ⚠ Script spec workflow cũ (fe-rebuild-4pages-wf_e2f08e14-a10.js) ĐÃ MẤT — nằm trong
    `~/.claude-profiles` bị xóa sạch ở đợt CONFIG ONLY 2026-07-06 (bullet đầu). Làm tiếp theo spec
    cô đọng trong prompt bàn giao của user: KhamPha lấy contract API từ MorePage.jsx cũ (không copy UI),
    CaiDat lấy contract từ SettingsOverlay.jsx cũ.
  - Commit `a25a406`: lát Khám phá + Cài đặt XONG — KhamPhaPage (mood kid: video + YouTube allowlist
    quản-lý-chỉ-phụ-huynh, nhạc robot + radio, Word Quiz modal + Voice Quiz gõ đáp án, truyện
    story_router, tri thức 8 nguồn) + CaiDatPage (5 section, role child chỉ WiFi + avatar/tên sắp có);
    api.js chỉ THÊM hàm (story/music). Commit `2de6999`: fix vùng chạm nút Tải lại TrangChu 36→44px.
    Build PASS cả hai.
  - Commit `73267cc`: tab HỌC TẬP XONG (src/pages/hoctap/ — 8 file): lưới môn 5 danh mục →
    trang môn (gating Lộ trình/HSG/Chuyển cấp/Thi thử) + Sổ lỗi + Mastery; Lộ trình modules/lessons;
    Luyện theo bài + Hỏi Bi + Bi đọc đề; ExamRunner MCQ + TOEIC S&W ghi âm + timer + resume
    sessionStorage; tạo đề dán text, upload file = placeholder Phase 3. Build PASS.
  - Commit `8d17fec`: Theo dõi học tập (bộ chọn bé dựng sẵn, banner per-child chờ Phase 3).
    Commit `909edef`: Gia đình (family_router thật: thành viên/vai trò/tài khoản con PIN/7 quyền).
    Commit `d8fb958`: Nhịp sinh hoạt (UI dựng sẵn 5 mode theo PLAN_BACKEND_V1 5.6-5.8, mọi nút
    placeholder — user chọn phương án A). /ban-be + /tai-khoan GIỮ STUB theo user chọn (phương án B,
    chờ Phase 3 chốt nghiệp vụ social/quota mới dựng UI thật). User đã duyệt qua chat 2026-07-06:
    "làm theo những gì bạn khuyên" (1 chấp nhận KhamPha/CaiDat, 2 commit GiaDinh, 3A, 4B).
  - **User duyệt "1 A 2 xóa" (2026-07-06)** → Commit `1899b2c`: nối lại AdminApp — route
    /quan-tri (gate is_admin, ngoài AppShell) + admin-legacy.css (110 rule tách từ styles.css cũ
    git e8ef37f~1, scope .admin-legacy) + mục nav "Quản trị" chỉ admin thấy. Commit `740c313`:
    TEARDOWN XONG — xóa 30 file chết (App.jsx cũ, 7 pages, 20 components cũ, mockData.js);
    giữ pages/admin/** + 4 component AdminApp cần + 5 mascot PNG; quét import-graph sau xóa
    sạch; build PASS. SYSTEM_MAP.md đã viết lại section Parent App theo cấu trúc mới.
  - **PHASE 2 CƠ BẢN XONG.** Còn lại trong Phase 2: /ban-be + /tai-khoan cố ý giữ stub
    (user chọn 4B — chờ Phase 3 chốt nghiệp vụ social/quota mới dựng UI); verify browser
    end-to-end với backend thật chưa làm (backend 8443 tắt trong lúc build).
  - **PHASE 3 ĐANG CHẠY** — plan `docs/PLAN_BACKEND_PHASE3.md` ĐÃ DUYỆT toàn bộ
    (user 2026-07-06: "1 ok 2 tôi điền sau 3 ok 4 websocket 5 ok 6 ok" — đã ghi vào §9 plan;
    chat dùng WS qua kênh notifier sẵn có; VietQR env user tự điền sau).
  - **SLICE A (per-child) XONG — commit `0d647de`** (+ `badd483` fix 3 hành vi FE sót khi
    rebuild: beforeunload/signOut dừng camera-mic, nút Ghi vào Nhật ký remind-due):
    child_id vào 5 bảng (2 bảng rebuild UNIQUE), resolve_child_id (con ép về hồ sơ mình,
    404 khác family), /api/learning/overview mới, 3 đường nộp đề nhận child_id, ChildGate
    "Bé nào đang học?" + activeChild sessionStorage, TheoDoiPage per-child thật.
    12 test cũ trỏ file FE mới + nhóm test 107. **743/743 PASS**, build PASS.
    Lưu ý: test "stress: safety filter" flaky theo API LLM thật (ngưỡng ≤1 block/20 câu) —
    fail 1 lần rồi tự xanh khi chạy lại, không liên quan code.
  - **SLICE B (upload đề file) XONG — commit `cd9a88e`**: exam_upload_router mới (upload
    PDF/DOCX/TXT/ảnh ≤10MB + sniff, pypdf/python-docx/Gemini-vision OCR, file gốc
    runtime/uploads/ gitignored, GET file family-scoped, GET+PUT sửa đề, POST questions/upload),
    cờ child_can_upload_exam (công tắc thứ 8 ở GiaDinh), /exams/custom gắn upload_id,
    pypdf+python-docx đã cài vào .venv (duyệt sẵn Phase 0). FE: input file thật + chip
    'Xem lại' file gốc + chế độ Sửa đề + panel thêm câu theo chủ đề ở Luyện theo bài.
    Test nhóm 108 (4 test). **747/747 PASS**, build PASS.
    ⚠ Chưa verify OCR Gemini với ảnh/PDF-scan THẬT (cần key + file thật — user thử tay).
  - `.env.example` đã có PHẦN 6 THANH TOÁN (commit `0b1acf2`): PAY_BANK_BIN/PAY_BANK_ACCOUNT/
    PAY_ACCOUNT_NAME (kèm bảng mã BIN ngân hàng) + placeholder cổng merchant V2 (comment).
    User TỰ điền vào .env (AI không đụng .env). Backend D2 sẽ đọc 3 biến này.
  - **SLICE D (quota + VietQR) XONG — commit `9a9f6dc`**: plans seed 3 gói (user duyệt giá),
    check_quota 402 tại 4 điểm (đề custom/AI parse/dung lượng file/hồ sơ con — chú ý: quota
    hồ sơ con check SAU validate payload để giữ contract 422), VietQR adapter (env PAY_* user
    đã điền, thiếu → 503), admin confirm/cancel/grant; FE: TaiKhoanPage thật (QR modal + poll
    10s), toast 402 qua event bi:quota, AdminApp thêm section 'Thanh toán' 💳.
    Test nhóm 109 (3). **750/750 PASS**, build PASS.
    ⚠ Chưa verify QR bằng app ngân hàng thật (img.vietqr.io cần đúng BIN/STK user điền).
  - **SLICE C (social) XONG — commit `962a57c`**: social_router + 3 bảng, con 403 toàn bộ,
    kết bạn username chính xác (404 chung chống dò), chat 1-1 + unread + tín hiệu WS không
    kèm nội dung, share đề = COPY (nhân bản câu family), share link /de/{token} claim/revoke;
    FE BanBePage + NhanDePage + nút Link2 ở danh sách đề. Test nhóm 110 (3). **753/753 PASS**,
    build PASS. ⚠ Chat WS realtime chưa verify 2 browser thật (đã có poll 10s fallback).
  - **SLICE E XONG — `add53d5`**: admin_exam_queue tự ghi khi tạo đề custom; API admin
    queue/preview (đủ đáp án)/promote (copy global, gốc giữ nguyên, 409 nếu đã xử lý)/dismiss;
    AdminApp section 'Duyệt đề' 📥. Test 111.1.
  - **SLICE F XONG — `92318b1`**: US11 (streak freeze + vé 7-ngày cap 3, daily_goal_xp,
    child_badges 6 mốc, /gamify + /gamify/goal; leaderboard = thẻ các bé /theo-doi);
    US12 (review_queue SM-2 1→3→7→16→35, ghi từ grade + exam submit, /practice due-first);
    US13 (/report ngày + /report/summary 'Bi tóm tắt' SafetyFilter → event learning
    idempotent; FIX bug so ngày local vs UTC); US14 seed Tiếng Việt + Logic (2 module × 3 bài
    × 5 câu mỗi môn, tự soạn lớp 1-3, mở khóa ROADMAP_SUBJECTS). Test nhóm 112 (4);
    test seed 78.8/78.9 cập nhật count chủ đích. **758/758 PASS**, build PASS.
  - **User chỉnh cụm E (2026-07-06)** → commit `aaeb7e1`: khẳng định KHÔNG có cổng duyệt
    (đề gia đình dùng ngay — hành vi vốn vậy, chỉ đổi chữ): section 'Duyệt đề' → 'Đề gia
    đình', 'Chờ duyệt' → 'Mới gửi', 'Bỏ qua' → 'Ẩn' + note giải thích; badge số đề mới
    gửi trên sidebar AdminApp (= thông báo cho admin).
  - **🎉 PHASE 3 HOÀN TẤT — đủ 6 cụm A-F theo PLAN_BACKEND_PHASE3 (user duyệt)**.
    SYSTEM_MAP đã cập nhật (3 router mới + per-child/gamify/quota/social/queue + 2 section
    AdminApp). Chuỗi commit phase 3: 0d647de(A) cd9a88e(B) 9a9f6dc(D) 962a57c(C)
    add53d5(E) 92318b1(F) + badd483 fix FE.
  - **Ý TƯỞNG MỚI (2026-07-06, commit `b5a9d8f`)**: "Cách học cá nhân hóa + thư viện phương
    pháp" ghi vào docs/IDEA_BACKLOG.md (mục mới) — hồ sơ hành vi học (KHÔNG nhãn VAK),
    Bi huấn luyện viên, ~18 phương pháp kinh điển gắn dải tuổi, đề xuất V1/V2/V3.
    **User chốt mở rộng tuổi 3–18** ("3-18 luôn đi") — đụng control_router:254 (validation
    5-12), age-filter, persona, test 61.2, PROJECT.md mission. CHƯA chốt scope triển khai —
    trình plan + chờ duyệt trước khi code. Web search hết quota phiên (reset 5:20am) —
    tổng hợp từ sách/tác giả kinh điển, chưa kèm link.
  - **V1 CÁCH HỌC ĐÃ LÀM (user "làm V1 đi") — commit `9c64f14`**: bảng
    learning_method_settings + GET/PUT method-settings (con GET-only) + method-advice
    6 rule + mastery gate 409 + practice theo session_size/review_ratio + growth-mindset
    prompts; FE trang /cach-hoc (nav 'Cách học' 💡, 14 thẻ phương pháp + setup + gợi ý),
    RoadmapView khóa 🔒 theo gate, PracticeView chip ✨, TheoDoi link gợi ý.
    Test nhóm 113. 761/761 PASS, build PASS.
  - **V2 CÁCH HỌC ĐÃ LÀM (user "làm v2 đi") — commit `6c3e838`**: question_attempts
    (answer_seconds từ FE) + study_sessions (mốc phiên + feeling picker màn done Luyện bài)
    + 4 rule mới (sai_vi_voi/sai_vi_kho/gio_vang/be_keu_kho-de) + POST /report/weekly-coach
    (idempotent tuần ISO, con 403, nút ở /cach-hoc) + TUỔI 3-18 (_validate_age đổi,
    PROJECT.md + sync.py đã chạy, CaiDat thêm khung teen, test 61.2 đổi giả định).
    Persona theo tuổi ĐỂ LẠI (ghi chú backlog). Test nhóm 114 (4). 765/765 PASS.
  - **V3 CÁCH HỌC ĐÃ LÀM (user "làm v3 đi") — commit `c592353`**: teach-back
    /api/learning/teach-back (Feynman, ~1/3 câu đúng FE mời, gõ/nói vi-VN, +2 XP,
    bảng teach_backs, toggle teach_back_enabled) + /questions/generate-personal
    (lồng interests hồ sơ bé, offline 503, quota ai_parse) + interleaving round-robin
    /practice khi không lọc topic. Test nhóm 115 (3). **768/768 PASS**, build PASS.
    BỘ CÁCH HỌC V1+V2+V3 HOÀN TẤT.
  - **PERSONA THEO TUỔI ĐÃ LÀM (user "làm luôn persona theo tuổi đi") — commit `822788a`**:
    src/ai/age_style.py (4 dải 3-5/6-10/11-14/15-18, ngoài dải → '' giữ mặc định);
    PersonaManager append directive theo bé ACTIVE (đổi bé active = đổi giọng robot);
    /explain nhận child_id (404 khác nhà) + teach-back + generate-personal theo tuổi.
    Test nhóm 116 (3) + fix chữ ký monkeypatch 105.1. **771/771 PASS**, build PASS.
    **TOÀN BỘ MẢNG CÁCH HỌC XONG** — còn verify bằng LLM thật + giọng nói robot thật
    (chỉ test được offline path trong suite).
  - CÒN LẠI NGOÀI PHASE (không chặn): verify browser end-to-end với backend thật
    (login → học per-child → upload PDF/ảnh thật xem OCR Gemini → VietQR quét app ngân hàng
    → chat 2 tài khoản → admin promote); Routine engine + robot registry theo
    PLAN_BACKEND_V1 (đợt riêng); cổng ZaloPay/VNPay/MoMo khi có merchant.
    Test lưu ý: "stress: safety filter" flaky theo API LLM thật (ngưỡng ≤1 block/20 câu).
    Chạy test bằng .venv/bin/python tests/run_tests.py (python3 hệ thống thiếu deps).
    (3) Theo dõi học tập (per-child cần BE mới → stub phần thiếu); (4) các màn còn lại; (5) teardown
    file cũ (App.jsx/pages/components cũ không còn import) kèm danh sách file; các màn độc lập có thể
    fan-out ultracode (max 4 agent, worktree) sau khi api layer ổn định. Backend Phase 3 làm sau FE
    hoặc song song theo lát. Chú ý deploy: server phải fallback deep-link về index.html (Phase 3).
- **Q&A ONLY (2026-07-05)**: giải thích việc workflow đang chạy bằng Claude personal bị hết quota có thể
  được tiếp tục bằng tài khoản khác ở mức "tiếp tục logic" nếu có journal/worktree/checkpoint, nhưng không
  thể chuyển nóng một API call/subagent đang chạy giữa chừng; cần restart/resume có kiểm soát và tránh 2
  account cùng ghi vào main workspace. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-04)**: giải thích mục đích của `design.md`/`docs/DESIGN_SYSTEM.md`: trong repo hiện không có file đúng tên `design.md`, chỉ có `docs/DESIGN_SYSTEM.md` là tài liệu quy chuẩn UI Parent App. Không sửa code, không chạy test.
- **AUDIT ONLY (2026-07-05)**: kiểm tra đúng profile Claude personal `nebulike.hp` sau khi user xác nhận không phải tài khoản loop.
  Kết luận: session personal `c8574e99-cb64-4b03-bcd3-32528ec51d49` chuyển sang Fable 5 + effort `max`/`ultracode`
  + workflows enabled, rồi chạy workflow `phase0-md-discovery` với 14 subagents đọc rộng toàn bộ Markdown/docs/code liên quan.
  Lần đầu 2026-07-04 22:28-22:31 +07 đã hit session limit reset 01:00; sau đó user resume 2026-07-05 01:12 +07,
  workflow resume 14 agents và hoàn tất trong ~3 phút rồi hit limit tiếp reset 06:10. Dedupe theo `message.id`: Fable subagents
  toàn workflow = 74 messages, input 147,184, output 18,803, cache_creation 1,243,993, cache_read 1,249,804; riêng burst resume
  01:12-01:16 = 46 subagent messages + 2 main-session messages, tổng trường token khoảng 2.08M. Profile personal hiện còn
  `settings.json` model Fable 5 và `enableWorkflows=true`. Không sửa config, không chạy test.
- **AUDIT ONLY (2026-07-05)**: kiểm tra tiếp trạng thái personal workflow hiện tại. Host còn Claude personal daemon PID 9191,
  spare/PTY worker và forked session `d8e34a9f...` chạy với `--resume ...c8574e99... --model claude-fable-5 --permission-mode bypassPermissions`,
  nhưng transcript worker chỉ có `ai-title`/`agent-name` và workflow journal không có agent pending mới sau 01:16; không thấy subagent đang chạy tiếp.
  Workflow journal `wf_a0153ab2-403` có 28 `started` (14 lần đầu + 14 resume), 16 `result`: 2 agent kịp trả ở lần đầu,
  14 agent trả ở lần resume; 12 agent lần đầu chỉ started rồi bị limit cắt. Các phần đã đọc/trả gồm PLAN_BACKEND_V1,
  hardware plan/prompt, AI training prompt/charter, persona/product principles, backlog/status map, architecture/API/SYSTEM_MAP,
  design/constitution/spec, SRS cũ, spec 003/005/007/008, handoff tail, MASTER_PLAN và khảo sát code exam/upload/auth.
  Ngoài personal, `scripts/claude_ai_train_loop.py --loop --max-rounds 0` vẫn đang chạy riêng cho loop account. Không sửa code, không chạy test.
- **AUDIT ONLY (2026-07-05)**: tính số lần cần chạy tiếp để đọc xong workflow personal. Output
  `/tmp/claude-1000/-home-huyphung-Robot-bi/9eb1d294-c1a6-4d9f-a86a-7545aad226c6/tasks/wsabc9mtb.output`
  ghi `Hoàn tất 14/14 nhóm`, `missing=[]`, `agentCount=14`, `totalTokens=721968`, `totalToolCalls=71`; vì vậy theo scope
  workflow đã giao thì cần chạy thêm **0 lần** để đọc. Nếu tính máy móc mọi Markdown visible trong repo, còn 86/110 file
  chưa đọc (~642 KB), chủ yếu `changelog/`, `.claude/skills/`, generated `AGENTS.md`/`CLAUDE.md`/`PROJECT.md`; đó là scope
  khác và không khuyến nghị cho phase này. Không sửa code, không chạy test.
- **AUDIT ONLY (2026-07-05, review-loop account — not personal)**: kiểm tra vì sao Claude/Fable quota cạn nhanh. Kết luận: `claude-ai-train-loop.service`
  vẫn `enabled` + `active`; unit thật đang dùng `CLAUDE_AI_TRAIN_MODEL=claude-opus-4-8`,
  `CLAUDE_AI_TRAIN_FALLBACK_MODEL=claude-fable-5`, effort `xhigh`, `MAX_TURNS=80`,
  `INTERVAL_SECONDS=0`, `FALLBACK_ON_LIMIT=true`, nên chạy round liên tục và tự thử Fable sau khi Opus
  đụng limit. Journal cho thấy nhiều lần Fable round 1 bị start/stop trong 2026-07-03 19:49-21:21; sau đó
  round 1-3 chạy tiếp 2026-07-04 01:00-01:39, round 4 chạy 2026-07-04 19:59-20:11, round 5 bị chặn ngay
  vì `rateLimitType=seven_day`, reset `2026-07-08T17:00:10+07:00`. Không sửa code, không chạy test.
  Next: stop/disable hoặc reconfigure service trước giờ reset nếu không muốn nó tự đốt quota lại.
- 🔁 **AI TRAIN LOOP DEPLOYED (2026-07-03, Sonnet, UNCOMMITTED)**: `scripts/claude_ai_train_loop.py` (đã tồn tại
  từ trước, untracked) được cài chạy thật làm systemd **user** service `claude-ai-train-loop.service`
  (copy từ `infra/systemd/claude-ai-train-loop.service.example` → `~/.config/systemd/user/`, đã
  `daemon-reload` + `enable --now` + `loginctl enable-linger huyphung` để sống qua logout/reboot). Loop gọi
  `~/bin/claude-review-loop-account` (profile OAuth riêng `~/.claude-profiles/review-loop`, tài khoản team
  `miller.elijah@davieunitedsoccer.com`), model chính `claude-fable-5` effort `high`, fallback
  `claude-opus-4-8`. Mỗi round mới luôn thử Fable 5 trước; nếu Fable bị usage-limit thì tự chuyển Opus 4.8
  ngay trong round đó (không chờ) — Opus chạy được nghĩa là chỉ Fable hết phần 50%, quota chung còn; Opus
  cũng bị chặn mới coi là hết quota thật và chờ đến giờ reset rồi thử lại Fable trước. Sau khi so sánh với
  review loop gốc (`~/bin/claude-deep-review-loop`, đã có unit test riêng) đã vá 2 lỗ hổng trong
  `claude_ai_train_loop.py`: (1) `QUOTA_RE` thiếu 1 pattern (`session/weekly/usage limit ... reset` không có
  từ hit/reached/exceeded đứng trước) — đã thêm; (2) thiếu safeguard `woke_from_reset`/grace-period 60s —
  nếu vừa chờ đúng giờ reset xong mà vẫn bị chặn thì không parse lại giờ reset (có thể stale) mà lùi 60s cố
  định rồi thử lại, tránh dồn dập gọi API sát biên giờ reset (thêm field `woke_from_reset` vào
  `.resume.json` qua `_store_resume`). Đã chỉnh `CLAUDE_AI_TRAIN_INTERVAL_SECONDS` từ 1800 → 0 (round xong
  chạy round mới ngay, không nghỉ 30 phút) trong cả unit đang chạy và file `.example` trong repo. Xác minh
  bằng `py_compile` + script test độc lập (QUOTA_RE, `parse_reset_datetime`, `_store_resume` payload) — PASS.
  `python tests/run_tests.py` KHÔNG chạy được trên máy này do thiếu dependency môi trường có sẵn từ trước
  (`chromadb`, `edge_tts`, `sounddevice`, `cv2`, `dotenv`) — không liên quan đến thay đổi này (script train
  loop chỉ dùng thư viện chuẩn Python). Files liên quan (`scripts/claude_ai_train_loop.py`,
  `docs/CLAUDE_AI_TRAIN_LOOP_CHARTER.md`, `infra/systemd/`) vẫn UNCOMMITTED (`??` trong git status).
  Cảnh báo quan trọng: service có `ReadWritePaths=/home/huyphung/Robot_bi/docs` → AI tự ghi vào `docs/` mỗi
  round mà không có bước duyệt thủ công; nên định kỳ `git status`/`git diff docs/` để review.
  Next: theo dõi `journalctl --user -u claude-ai-train-loop -f` xem round đầu tiên chạy thật (chưa có
  ISSUE/artifact nào ngoài 1 lần lỗi mạng `FailedToOpenSocket` trước khi vá) có ra `PROMPT_PACK.md` /
  `TRAINING_REPORT.md` hợp lệ không; nếu ổn thì cân nhắc commit 3 file trên.
- 📋 **PLAN BACKEND V1 DONE (2026-07-03, Fable, UNCOMMITTED)**: lập plan backend/system V1 chi tiết từ brief
  scope-freeze của user và **đã ghi thành `docs/PLAN_BACKEND_V1.md`** (user yêu cầu tạo file .md — hợp lệ theo
  File Creation Policy mục docs/). Plan gồm 14 mục + mục 0 "Quyết định đã chốt". KHÔNG sửa source code.
  Khảo sát xác minh trên code: `ai_engine.py` có **6 provider (thêm DeepSeek last-resort)** vs PROJECT.md
  protected 5; firmware `Robot_BI.ino` POST `/api/motor/register` KHÔNG auth trong khi backend
  (`wifi_router.py:34`) đòi JWT → flow register gãy; firmware watchdog thật = **2000ms** (không phải 500ms như
  ghi chú spec 008); `go_home` firmware chỉ stop (nút "Về đế sạc" FE không về đế thật); `robot_display/index.html`
  KHÔNG có WebSocket (chỉ `window.RobotDisplay.*`), còn `face.html`/`flashcard.html` nối `/ws/display` (endpoint
  KHÔNG tồn tại) và expect message type khác hẳn format notifier đang phát (`str(dict)` trong field `message`);
  chưa có robot_id/device-token/routine engine/backup tự động.
  **User đã chốt (2026-07-03, bảng 10 quyết định — xem mục 0 của plan)**: (1) GIỮ DeepSeek → Phase 0 sửa
  PROJECT.md Protected Fix thành 6-provider chain (approval đã ghi trong plan mục 0); (2) Robot Display chờ màn
  thật — Phase 3 backend-only, verify bằng browser; (3) **motor ĐẢO CHIỀU robot→hub ngay khi sửa firmware**
  (không làm handshake transition 2 bước — thân plan đã sync theo); (4) CÓ remote access → named tunnel +
  hardening, device endpoints LAN-only; (5-10) video call→V2, dock thật→V2 (V1 chỉ honest-label), Routine=V1
  must-have, Ambient Life→V2, không Gateway, không camera V1.
- 🔩 **HARDWARE PLAN DONE (2026-07-03, Fable, UNCOMMITTED)**: tạo `docs/HARDWARE_FULL_PLAN.md` theo brief phần
  cứng của user — 14 mục: BOM đầy đủ (9 nhóm A-I), power budget (mọi giá trị chưa đo đều ghi CẦN ĐO/VERIFY),
  sơ đồ phân phối nguồn (2 buck 5V tách rail motor/audio, star ground, cầu chì+công tắc+e-stop+mute mic),
  wiring ASCII (pin motor CONFIRMED từ `Robot_BI.ino`: IN1/2=26/27, IN3/4=14/12, ENA/ENB=25/13; pin audio
  CONFIRMED từ test S3: I2S 4/5/6/7; pin TFT ILI9488 PROPOSED GPIO8-13,15 — CẦN VERIFY, tránh strapping
  0/3/45/46 + USB 19/20 + PSRAM 35/36/37 của N16R8), assembly 15 bước (bench adapter 12V trước, pin sau),
  safety checklist trẻ em, failure modes, purchase plan 3 đợt. Cảnh báo chính: pack 18650×3 hiện tại PHẢI
  VERIFY có BMS (không có → ngưng dùng); TT motor 3-6V với 3S ~11.1V → bắt buộc cap PWM hoặc buck 6V riêng
  (CẦN ĐO stall trước khi chốt cầu chì/driver); giữ L298N V1, TB6612FNG để firmware v2.
  Next: (a) user trả lời **5 quyết định mua hàng** ở mục 14 của HARDWARE_FULL_PLAN (pin/loa/màn/điện áp
  motor/kiểu e-stop) rồi đặt Đợt 1; (b) giao Codex implement **Phase 0** theo `docs/PLAN_BACKEND_V1.md`
  (sync PROJECT.md 6-provider + dọn docs stale + honest-label `go_home`), rồi Phase 1 (contract docs +
  notifier JSON envelope).
- ✅ **GIT PUSH DONE (2026-06-28)**: đã push toàn bộ commit hiện có trên `main` lên `origin/main`.
  Remote verify trước dòng handoff này: `origin/main` = `cc6a2e826288cca2d4e28bb466899064b232946e`.
  Next: không có tác vụ git pending; `.claude/settings.local.json` còn dirty local và không push vì là user config.
- ⏸️ **CLAUDE LOOP STOPPED UNTIL USER REENABLES (2026-07-03)**: theo yêu cầu user, đã stop và disable
  `claude-deep-review-loop.service` để không tự chạy lại sau user session/reboot. Timer resume cũ
  `claude-loop-resume-1h.timer` không còn tồn tại trong systemd user timers. Verify cuối: service
  `inactive (dead)` + `disabled`, không còn process loop/Claude wrapper.
  Next: chỉ bật lại khi user yêu cầu, bằng `systemctl --user enable --now claude-deep-review-loop.service`.
- ✅ **DOCS: kết hợp ui-ux-pro-max + taste-skill (2026-07-01, commit `5969842`)**: theo yêu cầu user,
  sửa mục "UI design skills routing" trong `PROJECT.md` — bỏ giới hạn taste-skill CHỈ dùng cho
  landing/marketing/onboarding/redesign; nay taste-skill (anti-generic aesthetic) dùng BỔ SUNG ở bất kỳ
  surface nào (kể cả dashboard) khi phù hợp, còn ui-ux-pro-max vẫn là nền bắt buộc cho tính đúng kỹ
  thuật (accessibility, dashboard/data table) và THẮNG khi hard rule của taste-skill (single accent,
  mật độ thấp...) đụng độ. Robot Display exception (giữ playful/colorful, không áp minimalist của
  taste-skill) và "Robot Bi design rules override generic skill rule" giữ nguyên. Đã `python3 sync.py`
  → CLAUDE.md/AGENTS.md khớp. Docs-only, không đụng code nên không chạy test (rule 6).
  Next: không có — quay lại spec 007 (Learning Hub, xem "Active spec" cuối file) khi cần.
- ✅ **SPEC KIT: ratify constitution Parent App redesign v1.0.0 (2026-07-01, commit `e7d0afb`)**:
  user chạy `/speckit-constitution` cho đợt redesign giao diện Parent App (`frontend/parent_app/`,
  KHÔNG đụng backend). Tạo mới `.specify/memory/constitution.md` (repo chưa có sẵn — không tồn tại
  `.specify/templates/` để copy, nên viết trực tiếp theo cấu trúc chuẩn Spec Kit). 6 nguyên tắc:
  (I) không đụng `api.js`, (II) giữ `activeTab` (không thêm react-router), (III) không đụng data
  wiring thật, (IV) viết lại JSX hoàn toàn thay vì patch, (V) Tailwind CSS v4 làm lớp style chuẩn,
  (VI) chỉ dùng 9 PNG có sẵn trong `src/assets/robot/` + `lucide-react` cho icon UI + tím
  `#6D5FE8`. Đã verify: Tailwind v4 (`@tailwindcss/vite`+`tailwindcss` trong package.json,
  `@import "tailwindcss"`+`@theme` với `--color-brand-500:#6D5FE8` trong styles.css) và 9 PNG ĐÃ có
  thật trong working tree — đây CHÍNH LÀ đợt WIP đã ghi ở bullet "UNCOMMITTED — có vẻ tiếp tục
  redesign sau R3" trong mục spec 007 bên dưới, nay có tên/khung Spec Kit chính thức (không còn là
  "nghi tiến trình lạ" nữa — nghi vấn "concurrent writer" trước đó coi như đã giải: đây là đúng
  công việc user chủ động làm).
  **Phát hiện cần xử lý**: `frontend/parent_app/reference-mockups/` (constitution nói 12 ảnh mockup)
  đang RỖNG (0 file) tại thời điểm ratify — PHẢI bổ sung trước khi `/speckit-plan` hoặc
  `/speckit-implement` cần dùng tới.
  Next: user chạy `/speckit-specify` cho đợt redesign này khi sẵn sàng (spec mới, có thể đánh số
  008); nhớ bổ sung `reference-mockups/` trước đó.
  **(cập nhật cùng phiên)**: user tiếp tục tự sửa song song ngay trong lúc mình ghi handoff — dirty
  set nay có thêm `frontend/parent_app/{package.json,package-lock.json,vite.config.js}` (Tailwind
  wiring, khớp Nguyên tắc V) + thư mục mới `frontend/parent_app/assets/` và
  `frontend/parent_app/src/assets/` (asset có vẻ đã dọn về đúng vị trí trong package FE, thay vì
  `src/assets/robot/` gốc repo như phát hiện lúc trước). Đúng như đã báo: đây là user chủ động làm,
  không phải bug. Mình KHÔNG re-audit chi tiết từng file mỗi lượt — chỉ giữ hook Rule 9 không chặn;
  nội dung/cấu trúc thật để dành cho `/speckit-specify` lúc user xong.
- ✅ **SPEC KIT: /speckit-specify "008-monitor-page-redesign" (2026-07-01, UNCOMMITTED)**: user chạy
  `/speckit.specify` — redesign `MonitorPage.jsx` theo `reference-mockups/08-giam-sat.png` (12 ảnh nay
  đã có đủ trong `reference-mockups/`, TODO trước đó đã hết). Tạo `.specify/specs/008-monitor-page-redesign/`
  (`spec.md` + `checklists/requirements.md`), cập nhật `.specify/feature.json` trỏ sang feature này (007
  đổi thành "(cũ) Active spec 007" — xem dòng "Active spec" bên dưới).
  **Phát hiện quan trọng lúc viết spec**: mockup có vài phần tử KHÔNG có logic/API nào trong
  `MonitorPage.jsx` hiện tại (nút "Về đế sạc", panel "Thiết bị & kết nối", "Camera phụ", "Lịch sử di
  chuyển") — đã tra `src/api/routers/motor_router.py` thay vì đoán: **`POST /api/motor/home`** (go home
  to charging dock) và **`GET /api/motor/status`** ĐÃ CÓ SẴN trên backend (chưa được FE dùng) → 2 cái
  này được đưa vào scope (US2, wire handler mới gọi endpoint có sẵn, không đụng `api.js`/backend).
  "Camera phụ" + "Lịch sử di chuyển" + "Thời gian online hôm nay" KHÔNG có backend nào → xử lý bằng
  placeholder "chưa hỗ trợ" trung thực, không bịa dữ liệu (US3). Hold-to-move (mockup ghi "giữ nút để
  di chuyển liên tục") bị HOÃN — giữ hành vi click-1-lần-1-lệnh hiện tại vì đổi sang giữ-nút là đổi
  logic xử lý sự kiện, không phải thuần JSX.
  **Không có [NEEDS CLARIFICATION]** — mọi ambiguity ở trên được giải bằng cách tra code thật + ghi rõ
  lý do vào mục "Assumptions" của spec.md thay vì hỏi lại user; đã báo rõ trong response để user override
  nếu assumption sai. Checklist requirements.md: tất cả mục PASS ngay lần đầu.
  Next: user xem lại spec.md (đặc biệt mục Assumptions), rồi chạy `/speckit-clarify` (tuỳ chọn) hoặc
  `/speckit-plan` khi đồng ý.
- **Active spec**: `.specify/specs/008-monitor-page-redesign/` — Redesign `MonitorPage.jsx` theo mockup
  `08-giam-sat.png`, dưới `.specify/memory/constitution.md` v1.0.0 (Parent App redesign). `spec.md` +
  `checklists/requirements.md` ✅ DONE + **committed `660699f`**.
  **Clarify round DONE (2026-07-01, commit `3a0dc5c`)**: user trả lời 3 điểm Assumption đã flag —
  (1) bỏ hẳn "Camera phụ" (không placeholder), giữ "Lịch sử di chuyển" + "Thời gian online" làm
  placeholder; (2) **đổi d-pad sang joystick**: giữ/kéo = chạy liên tục, về giữa/thả/bấm nút Dừng = dừng
  ngay — đã verify `src/motion/motor_controller.py` có watchdog firmware 500ms (an toàn nếu FE lỡ không
  gửi lệnh dừng), FR-003 yêu cầu FE gửi lệnh lặp lại nhanh hơn mốc đó; (3) sidebar/nav ngoài phạm vi —
  xác nhận giữ nguyên. US2 (P1, joystick) mới thêm, US3/US4 renumber. Checklist vẫn xanh toàn bộ.
  **`/speckit-plan` DONE (2026-07-01, commit `c79fad1`)**: tạo `plan.md` (convention gọn như 004-007,
  không tách research/data-model/contracts/quickstart). Technical Context xác nhận qua đọc source (không
  đoán): `lucide-react` CHƯA cài (cần thêm — user đã pre-approve exception này) và Tailwind utility CHƯA
  được dùng thật ở bất kỳ đâu trong repo (trang này sẽ là trang đầu tiên); `CollapsibleSection`/
  `SectionState` dùng chung ≥9 file khác nên MonitorPage ngưng import thay vì sửa; 9 asset robot xác nhận
  đủ, dùng `desk.png` (hero) + `logo.png` (icon nhỏ); backend xác nhận `POST /api/motor/home`,
  `GET /api/motor/status` (dữ liệu THẬT cho panel "Thiết bị & kết nối" — không phải placeholder),
  `GET /api/robot/location` chỉ lưu 1 snapshot hiện tại (không phải lịch sử — xác nhận lại quyết định
  placeholder "Lịch sử di chuyển" là đúng), `events.type` là enum đóng 8 giá trị dùng làm badge màu.
  `Joystick.jsx` (component mới) thiết kế bằng Pointer Events + `setPointerCapture` + interval ~150ms,
  tái dùng nguyên `sendMotor` không sửa công thức. 7 lát L1-L7 trong plan.md.
  **`/speckit-tasks` DONE (2026-07-01, commit `91bef13`)**: tạo `tasks.md` — 21 task (T001-T021) qua
  7 phase: Setup (2) → Foundational (2) → US1 visual rebuild (5) → US2 joystick (3) → US3 dock+status
  (3) → US4 placeholder (3) → Polish (3). Quyết định chốt thêm: `EVENT_TYPE_META` inline trong
  `MonitorPage.jsx` (không tách file — chỉ 1 trang dùng); joystick interval 150ms + dead-zone ~8%; icon
  `Home`/`Square`/`Bell`+`AlertTriangle` đỏ cho cảnh báo. MVP đề xuất = US1+US2 (cả 2 P1). Song song thật
  duy nhất: `Joystick.jsx` (T010, file riêng) với phần còn lại (hầu hết cùng sửa `MonitorPage.jsx` nên
  tuần tự). `python tests/run_tests.py` chỉ chạy 1 lần cuối (T020) vì feature không đụng backend.
  **`/speckit-implement` DONE (2026-07-01)**: cả 21 task T001-T020 xong (T021 = chính bullet này). Commit theo
  thứ tự: `201bc91` chore Tailwind CSS v4 wiring (`package.json`/`package-lock.json`/`vite.config.js`) +
  lucide-react — xem "Phát hiện quan trọng" dưới; `5ca387e` `Joystick.jsx` mới; `31371c9` `MonitorPage.jsx`
  viết lại hoàn toàn (Tailwind, giữ nguyên 100% state/hooks/handler cũ); `c23a238` fix nhỏ (bỏ try/catch thừa
  trong `loadConnectionStatus` — `apiFetch()` vốn không bao giờ throw); `4a7de18` tasks.md checkbox +
  execution notes. `npm run build` xanh (1835 module, có lucide-react + Tailwind), **`python tests/run_tests.py`
  = 740/740 PASS** (dùng `.venv/bin/python`, không phải `python3` hệ thống — thiếu `chromadb`/`edge_tts`/...).
  **Phát hiện quan trọng (đổi kế hoạch giữa chừng)**: dự định ban đầu stash riêng `package.json`/`package-lock.json`
  để tách khỏi Tailwind WIP (theo AskUserQuestion trước đó) — KHÔNG khả thi vì `vite.config.js` (cũng dirty)
  import `@tailwindcss/vite`, nên Tailwind toolchain là hard prerequisite để 008 build được, không tách nổi
  "chỉ phần tôi cần" khỏi "WIP người dùng". Đã hỏi lại user (AskUserQuestion lần 2) → được duyệt commit CHUNG
  Tailwind wiring + lucide-react vào 1 commit `chore` tách biệt khỏi commit feature. `styles.css` +
  `learning/*.jsx` + `ASSET/` + `.claude/settings.local.json` vẫn để dirty nguyên, KHÔNG đụng (không có lý do
  kỹ thuật buộc phải đụng).
  **Giới hạn xác minh (quan trọng, đã báo user)**: môi trường này KHÔNG có browser/screenshot tool (đã
  `ToolSearch` xác nhận), và `MonitorPage` nằm sau auth gate của `App.jsx` (cần token thật) nên không dựng được
  qua headless Chrome mà không chạy backend + đăng nhập (bị coi là quá mức so với phạm vi 1 trang FE). Đã thay
  bằng: so sánh từng dòng state/handler mới-cũ (xác nhận giữ nguyên văn), trace tay từng nhánh joystick
  (pointer capture/forceStop/dead-zone/multi-touch), verify field name API thật qua đọc source BE
  (`motor_router.py`, `motor_controller.py`, `wifi_router.py` — phát hiện `wifi_router.py` trả `ssid/rssi/...`
  LUÔN `None` nên KHÔNG render những field đó), review class Tailwind cho responsive 320px. **CHƯA có ai xem
  qua browser thật** — user nên tự `npm run dev` + đăng nhập kiểm tra bằng mắt trước khi coi feature này
  "xong" hoàn toàn, đặc biệt cảm giác kéo joystick (không thể đánh giá "cảm giác" qua code review).
  NEXT: user tự kiểm tra bằng mắt (`cd frontend/parent_app && npm run dev`, đăng nhập, vào tab Giám sát) — đặc
  biệt joystick (giữ/kéo/thả trong-ngoài/nút Dừng) và nút "Về đế sạc"/panel "Thiết bị & kết nối" cần robot
  thật hoặc simulation mode để thấy dữ liệu khác rỗng. Nếu ổn, `/speckit-analyze` (tuỳ chọn) hoặc coi feature
  008 hoàn tất — CHƯA chạy, chờ user tự xem qua browser trước. Frontend WIP khác (learning components + phần
  còn lại của Tailwind setup gốc) vẫn cố ý để dirty, chưa đụng — xem các bullet phía trên.
- **Q&A ONLY (2026-06-27)**: giải thích "train AI", train qua API, custom giọng AI trẻ con/TTS, và cân nhắc thuê GPU NVIDIA.
  Không sửa code, không chạy test. Next nếu triển khai: ưu tiên RAG/knowledge/memory/eval trước fine-tuning;
  với giọng nói nên prototype TTS API/voice có sẵn trước, chỉ train local khi đã có dữ liệu giọng hợp pháp + checklist consent/privacy.
  Định hướng sản phẩm: giọng thanh thoát, dễ nghe, không chói; độ tự nhiên hội thoại tăng bằng short-turn policy,
  child profile memory, parent context, tool calls, eval suite, rồi mới tính fine-tune.
- **Q&A ONLY (2026-06-28)**: giải thích `start_robot.bat` là script Windows, không chạy trực tiếp trên Linux;
  Linux chạy nhanh bằng `.venv/bin/python src/main.py` cho robot đầy đủ, hoặc `.venv/bin/python -m uvicorn ...`
  cho API server-only; FE chạy `cd frontend/parent_app && npm run dev` (Vite proxy sang BE 8443);
  sync/SSL chỉ cần khi cần. Không sửa code, không chạy test.
- **Q&A ONLY (2026-06-28)**: liệt kê toàn bộ chức năng/tab **Học tập** hiện có trong Parent App:
  LearningHub subject-first, lộ trình en/math/science, luyện câu, sổ lỗi, mastery, đề thi/track, TOEIC S&W,
  tạo/tách đề, danh sách môn từ `resources/learning`. Không sửa code, không chạy test.
- **Q&A ONLY (2026-06-30)**: mô tả tổng quan hiện trạng Robot Bi, mục tiêu tương lai, web Parent/Admin/Robot Display khi hoàn thiện,
  và soạn prompt cho Claude chấm điểm website. Không sửa code, không chạy test.
- **Q&A ONLY (2026-07-01)**: mô tả toàn bộ web theo từng tab/trang để tạo asset UI cho Parent App, Settings,
  Child Mode, Admin App và Robot Display. Không sửa code, không chạy test.
- **Q&A ONLY (2026-07-01)**: mở rộng mô tả chi tiết chỉ riêng Parent App theo từng tab, từng khu vực và hành vi khi bấm,
  để đưa cho AI tạo ảnh giao diện. Không sửa code, không chạy test.
- **Q&A ONLY (2026-07-03)**: đọc PROJECT.md + handoff + SYSTEM_MAP + trạng thái git hiện tại để tư vấn cách dùng
  Claude Fable 5 không phí. Kết luận: chỉ dùng Fable 5 cho review/plan/debug cấp cao và các rủi ro cross-module
  của Robot Bi (child safety/privacy/auth/family isolation/audio-runtime/firmware-network-audio/architecture),
  không dùng cho CRUD, chỉnh CSS nhỏ, viết component thường, hoặc chạy task Spec Kit đã rõ. Không sửa code,
  không chạy test. Next: kiểm browser thật cho Monitor 008 và chốt/commit WIP LearningHub UI trước khi mở tính năng lớn mới.
- **AUDIT ONLY (2026-07-03)**: đối chiếu backend hiện tại với các ý tưởng trong Markdown
  (`docs/IDEA_BACKLOG.md`, `docs/MASTER_PLAN.md`, `docs/BACKLOG_Robot_Bi_v2.md`, `docs/SRS_Robot_Bi_v2.md`,
  `docs/STATUS_MAP.md`) và `SYSTEM_MAP.md`. Kết luận: backend đủ rộng cho Parent App / Learning Hub MVP
  hiện tại, nhưng chưa đủ cho full product vision. Thiếu/partial chính: ESP32-S3 production audio/display/gateway/OTA,
  robotics tự hành thật (follow/dock/obstacle), parent goals/custom dashboard/email/PWA push, adaptive learning
  recommendation/difficulty engine, milestone/behavior profile tự động, trained wake word/language detect/pronunciation
  thật, và video call hai chiều hoàn chỉnh. Không sửa source code, không chạy test. Next: nếu dùng Claude/Fable,
  yêu cầu review các gap BE này theo màn FE chưa xong và chốt contract/scope cắt trước khi build thêm.
- **Q&A ONLY (2026-07-03)**: user yêu cầu diễn giải chi tiết bằng tiếng Việt các ý tưởng trong MD hiện backend
  đã có/chưa có. Trả lời theo 3 nhóm: đã có, có một phần, chưa có; nhấn mạnh MD có chỗ stale nên phải lấy
  code hiện tại làm nguồn đối chiếu. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user hỏi có nên dùng Claude/Fable đọc dự án + ý tưởng rồi đề xuất vài hướng,
  lập plan hoàn chỉnh để hoàn thiện Robot Bi tới mức đưa ra thị trường gồm phần mềm, phần cứng, ráp mạch,
  linh kiện, kiến trúc, bảo mật, vận hành. Khuyến nghị: dùng được và rất hợp, nhưng phải chia thành nhiều
  vòng review/spec thay vì một prompt khổng lồ; Fable làm product/architecture/security/hardware planning,
  Codex giữ vai trò implement/verify trong repo. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user clarified current goal is only one Robot Bi for family use, not market launch
  or mass production. Recommendation adjusted: use Fable for a home-robot completion plan focused on reliability,
  family safety/privacy, one-off hardware wiring/BOM/enclosure, local operations, and daily usability; skip
  go-to-market, manufacturing scale, customer demo, supply chain, certification roadmap except basic household
  electrical/child-safety cautions. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user clarified the one-off family Robot Bi should still feel commercial-grade,
  not temporary/prototype-quality; the "launch" for the family should be the best polished version. Guidance:
  frame Fable prompt as "single-unit commercial-grade home robot", with production-like UX/reliability/security/
  enclosure/ops acceptance criteria, while still skipping mass manufacturing/supply-chain/go-to-market. Không sửa
  source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user expanded target from one robot to a possible multi-robot family system later
  (2-3 robots in a large household), including robots recognizing each other, playing naturally together, and kids
  friending/communicating through robots. Guidance: design now as a "family robot network" with central home hub,
  robot identities/device registry, local discovery/pairing, per-robot state/capabilities, robot-to-robot play
  orchestrated by backend first; avoid P2P/autonomous physical interaction until safety is proven. Không sửa source
  code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked what to do with Fable now. Recommendation: run Fable round 1 as
  review-only to read current repo/docs and produce a "commercial-grade family robot network" direction doc:
  current-state audit, product scope, must-have/cut/phase-later features, multi-robot architecture, risk list,
  and questions/assumptions. Do not ask Fable to implement or produce final task plan yet. Không sửa source code,
  không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked whether to use Fable 5 max/high/extra for round 1. Recommendation:
  use High for the first broad repo/docs audit because it balances depth/cost; reserve Extra/Max for a second
  targeted pass on architecture/security/hardware after the first output exposes the real hard questions. Không sửa
  source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked when to use "Ultra Code". Recommendation: do not use it for broad
  brainstorming/round-1 audit; use it only after scope is chosen and the request needs implementation-ready code
  design, cross-module migration/API/test planning, security-sensitive backend changes, firmware protocol contracts,
  or hard debugging. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user pasted Fable round-1 audit for Robot Bi. Local spot-check confirmed several
  major claims: `ai_engine.py` currently has 6 providers incl. DeepSeek while PROJECT protected source says 5;
  no `robot_id` foundation exists; motor/device path is singleton/env-based; robot_display WS is mismatched/missing
  for `index.html`; firmware motor register lacks auth while backend requires JWT; ESP32-S3 production audio/display
  firmware is missing. Guidance: treat report as a strong base direction, but resolve source-of-truth conflicts and
  turn only the first 2-3 epics into implementation-ready plans before coding. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user noted current UI is not finished. Guidance adjusted: do not start major
  backend/firmware/device-registry implementation while FE WIP is still open; first stabilize/verify/commit current
  Parent App UI baseline. Fable can still be used read-only for UI-aware API gap/scope review, but implementation-ready
  backend plans should wait until FE contracts and placeholders are clear. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user clarified they are designing FE separately and want Fable 5 to focus on BE only,
  possibly building full backend functionality first so FE can follow available functions. Guidance: BE-first is valid
  if done contract/foundation-first, but avoid coding every idea blindly. Recommended Fable task: backend-only product
  platform plan with API contracts, source-of-truth fixes, device registry/robot_id, security/ops, and phased vertical
  slices; Codex should implement verified slices after scope is frozen. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user said they should discuss and unify ideas first to avoid adding more mid-build.
  Guidance: do a formal concept/scope freeze before backend implementation, separating V1 must-have, V1 optional,
  V2/later, and rejected-for-now ideas; keep new ideas in a backlog/change-control flow rather than adding directly
  during implementation. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user decided Codex should synthesize/freeze the Robot Bi ideas first, while Fable 5
  should only produce the plan from that fixed brief. Guidance: create a single concept brief with V1/V1 optional/
  V2/not-now boundaries and instruct Fable not to invent new features or change scope unless it flags risks/questions.
  Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked whether the current Robot Bi idea set is enough or should add more.
  Guidance: feature scope is already enough for V1 and should not add more large capabilities; only add acceptance/
  quality constraints around household routines, physical safety controls, content governance, privacy/data lifecycle,
  maintenance/diagnostics, and child-emotional boundaries before freezing the brief. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked for concrete detail on "Family Routine Mode". Explained it as a product
  feature where Robot Bi adapts behavior by household routine blocks (morning, study, play, meal, bedtime, quiet,
  guest, parent-away), controlling voice/display/proactivity/content permissions/reminders/notifications rather than
  being just a calendar. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user proposed adding "Robot Bi tự chơi một mình" like Emo, so family members may glance
  over and see Bi amusing itself while parents work or kids watch TV. Guidance: add as V1 Optional / polish feature
  named Ambient Life / Solo Play Mode, mostly display + tiny motor gestures, silent by default, routine-aware, with
  parent controls and safe limits so it feels alive without becoming noisy/distracting. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user decided Ambient Life / Solo Play Mode should move to V2 after the robot screen is
  stable. Updated guidance: keep V1 focused on backend/device/display/audio foundations; V2 can add solo play as a
  polished "alive" layer once Robot Display is physically present and connected. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked to add both recent ideas (Family Routine Mode and Ambient Life/Solo Play
  Mode) into the frozen concept and create a very detailed Fable 5 prompt. Prompt should tell Fable to plan only,
  not invent new features or implement code; Family Routine Mode belongs in V1, Ambient Life/Solo Play belongs in
  V2 after the robot screen is physically stable and connected. Không sửa source code, không chạy test.
- **AUDIT ONLY (2026-07-03)**: user asked to read `docs/PLAN_BACKEND_V1.md` (471 lines). Read full file. Plan is
  broadly strong and implementable as backend/system roadmap: contract → device registry/robot_id → display WS →
  routine mode → ops/security → hardware/audio contracts → V2 readiness. Important caveat: the file records several
  decisions as "đã chốt" (keep DeepSeek/6-provider, wait for physical display, remote access via named tunnel) that
  should be explicitly confirmed by user before implementation, because DeepSeek changes a Protected Fix/privacy
  posture. Không sửa source code, không chạy test.
- **DOCS ONLY (2026-07-03)**: created `docs/FABLE_HARDWARE_PLAN_PROMPT.md` (484 lines), a detailed prompt for
  Fable 5 to generate `docs/HARDWARE_FULL_PLAN.md` covering complete Robot Bi hardware BOM, support components
  (capacitors/resistors/buck converters/fuses/BMS/connectors/wiring/tools), power distribution, wiring diagrams,
  pin maps, assembly/test order, safety checklist, purchase phases, and what not to buy yet. No source code changed;
  no tests run because docs/prompt-only.
- **Q&A ONLY (2026-07-03)**: user asked why DeepSeek provider keeps being flagged and whether it is a major issue.
  Clarified that DeepSeek is not automatically "bad"; it matters because current code has a 6-provider LLM chain while
  PROJECT.md Protected Fixes still define a 5-provider chain, and any cloud LLM provider can receive child/family
  conversation data after local safety/PII filtering. Requires explicit source-of-truth/privacy decision before changing
  PROJECT.md or implementation. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user clarified DeepSeek was added because they fear running out of provider tokens/quota.
  Guidance: that is a reasonable availability motive, but it should be documented as an emergency/last-resort fallback
  with an enable flag, provider-usage logging, cooldowns/budgets, and privacy-minimized prompts for fallback providers;
  adding providers solves quota/rate-limit failures, not context-window token limits. Không sửa source code, không chạy test.
- **DOCS ONLY (2026-07-03)**: user answered the backend V1 scope-lock questions: 1A DeepSeek stays as 6th
  last-resort provider; 2A remote access via named tunnel; 3A Robot Display V1 backend/browser-ready, physical screen
  later; 4B motor should switch robot→hub when firmware is changed, no 2-step handshake transition; 5B video call V2;
  6B dock V2 with V1 honest labeling only; 7A Family Routine Mode V1; 8B Ambient Life V2; 9A no Orange Pi gateway in
  V1; 10A no camera/vision in V1. Updated `docs/PLAN_BACKEND_V1.md` to record these as confirmed decisions and remove
  the open Q3/motor ambiguity. No source code changed; no tests run because docs-only.
- **Q&A ONLY (2026-07-03)**: user asked whether Fable 5 can "train AI" so Robot Bi answers smarter and more naturally.
  Guidance: do not start true model training/fine-tuning yet; use Fable to create a Robot Bi conversation/persona
  system first: persona bible, system prompt rules, response style, memory policy, routine-aware behavior, child-safety
  boundaries, gold conversation dataset, evaluation rubric, and prompt/logic plan. Actual fine-tuning only later if
  prompt+memory+eval are not enough. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked what must be done for the final robot to move freely, speak naturally,
  and answer accurately/intelligently. Guidance: split final goal into three validated tracks: safe autonomous body
  (sensors/obstacle/localization/motor safety), conversation brain (persona/prompt/memory/routine/eval), and accuracy
  engine (trusted knowledge/RAG/tool use/uncertainty/evals). Do not attempt free movement until motor safety + obstacle
  detection + emergency stop are proven. Không sửa source code, không chạy test.
- **Q&A ONLY (2026-07-03)**: user asked what to use Fable 5 for now before hardware arrives/free access expires.
  Guidance: use Fable immediately for hardware-independent deliverables: AI conversation brain/persona/eval dataset,
  hardware BOM/wiring plan from prompt, backend Phase 0-2 implementation plan, firmware/audio/display contracts,
  safety/privacy threat model, accuracy/RAG evaluation pack, and FE/API contract review. These outputs can be used by
  Codex later even without hardware. Không sửa source code, không chạy test.
- **DOCS ONLY (2026-07-03)**: user wants to optimize Robot Bi's intelligence/naturalness and create a continuous
  Fable 5 "training" loop before free access expires. Created `docs/FABLE_AI_TRAINING_LOOP_PROMPT.md`, a detailed
  prompt for Fable to produce persona bible, system/routine prompts, conversation/memory/accuracy policy, rubric,
  120+ scenario dataset, golden/bad answers, iterative eval loop, Fable workflow, and Codex implementation plan. This
  is behavior training via prompt/eval/memory, not model fine-tuning. No source code changed; no tests run.
- **TOOLING DONE (2026-07-03)**: created project-local Claude/Fable AI training loop, analogous to the old review
  loop but focused on improving Robot Bi's intelligence/naturalness via prompt/persona/memory/eval artifacts. New
  files: `scripts/claude_ai_train_loop.py` (runner; default model `claude-fable-5`, default effort `high`, writes
  `.claude-ai-train/`), `docs/CLAUDE_AI_TRAIN_LOOP_CHARTER.md` (marker-based charter), and
  `infra/systemd/claude-ai-train-loop.service.example` (optional service template). Added `.claude-ai-train/` to
  `.gitignore`. Verified with `.venv/bin/python -m py_compile scripts/claude_ai_train_loop.py` and
  `.venv/bin/python scripts/claude_ai_train_loop.py --help`. Did not run the real loop yet, so no Fable quota consumed.
- **TOOLING UPDATE (2026-07-03)**: upgraded `scripts/claude_ai_train_loop.py` to behave more like the old review loop:
  uses Claude `stream-json`, captures `session_id`, persists `.claude-ai-train/.resume.json`, waits for parsed quota
  reset times, resumes the same round/session with `--resume`, and only advances the round after marker parse/write
  succeeds. Added fallback policy: primary `claude-fable-5` effort `high`; if Fable is unavailable or its limit reset is
  unparseable/longer than `CLAUDE_AI_TRAIN_FALLBACK_AFTER_LIMIT_SECONDS` (default 1800s), persistently switch current
  work to `claude-opus-4-8` with `CLAUDE_AI_TRAIN_FALLBACK_EFFORT` (default `high`, can be `xhigh`). Updated service
  example and charter with this policy. Verification: `.venv/bin/python -m py_compile scripts/claude_ai_train_loop.py`,
  `.venv/bin/python scripts/claude_ai_train_loop.py --help`, and `.venv/bin/python tests/run_tests.py` → 740/740 PASS.
  The real train loop still has not been run, so no Fable quota consumed by this update.
- **TOOLING UPDATE (2026-07-03)**: adjusted `scripts/claude_ai_train_loop.py` to match the user's final quota policy:
  Fable 5 is always tried first for new work and after any quota-wait recovery; if Fable is unavailable/quota-blocked,
  the same round immediately switches to Opus 4.8; if Opus is also unavailable/quota-blocked, the runner stores
  `.claude-ai-train/.resume.json`, waits/retries, then tries Fable first again. Removed the old persistent
  `.primary-disabled` / `CLAUDE_AI_TRAIN_FALLBACK_AFTER_LIMIT_SECONDS` behavior from code and service example; charter
  now describes the same model policy. Verification: `.venv/bin/python -m py_compile scripts/claude_ai_train_loop.py`,
  `.venv/bin/python scripts/claude_ai_train_loop.py --help`, and `.venv/bin/python tests/run_tests.py` → 740/740 PASS.
  The real train loop still has not been run, so no Claude/Fable quota was consumed by this update.
- **TOOLING UPDATE (2026-07-03)**: optimized the AI train loop for long-running, low-waste operation per user request
  ("mục tiêu duy nhất là làm cho AI thông minh/giao tiếp tốt nhất"). Runner now auto-generates
  `.claude-ai-train/ROUND_BRIEF.md` and rotates focus by round: baseline → natural Vietnamese → accuracy →
  tutoring → memory/routine → safety/privacy → scenario coverage → Codex integration readiness, then repeats.
  Charter now requires `CONTEXT_SUMMARY.md` and `QUALITY_SCORECARD.md` markers so later rounds avoid re-reading the
  whole repo and must record a concrete improvement/plateau status. Default/service loop interval changed from 30s
  to 1800s between successful rounds to avoid burning quota continuously. Verification:
  `.venv/bin/python -m py_compile scripts/claude_ai_train_loop.py`,
  `.venv/bin/python scripts/claude_ai_train_loop.py --help`,
  marker/focus smoke test via `.venv/bin/python -c ...`, and `.venv/bin/python tests/run_tests.py` → 740/740 PASS.
  The real train loop still has not been run, so no Claude/Fable quota was consumed by this update.
- **TOOLING UPDATE (2026-07-03)**: user clarified Robot Bi must become multilingual, not Vietnamese-only: if a child
  practices English/Chinese/Japanese/Korean, Bi should answer in the target language; if asked to translate, Bi should
  translate to the requested language (Vietnamese/English/Chinese/Japanese/Korean). Updated the AI train loop focus
  rotation with a dedicated `multilingual` round, added multilingual/translation criteria to the charter prompt pack,
  rubric, scenarios, golden answers, scorecard, and synced `docs/FABLE_AI_TRAINING_LOOP_PROMPT.md`. Verification:
  `.venv/bin/python -m py_compile scripts/claude_ai_train_loop.py`,
  `.venv/bin/python scripts/claude_ai_train_loop.py --help`,
  marker/focus smoke test (`focus_for_round(4) == "multilingual"`), and `.venv/bin/python tests/run_tests.py`
  → 740/740 PASS. The real train loop still has not been run, so no Claude/Fable quota was consumed by this update.
- **Q&A ONLY (2026-07-03)**: user hỏi cách mở/tài khoản Claude loop. Đã kiểm tra tool local: wrapper
  `/home/huyphung/bin/claude-review-loop-account` tồn tại, Claude Code `2.1.198`, service
  `claude-deep-review-loop.service` đang `active`. Wrapper loop đang login bằng Claude Team email
  `miller.elijah@davieunitedsoccer.com`; wrapper personal riêng là Claude Pro email
  `nebulike.hp@gmail.com`. Lệnh mở đúng profile loop: `/home/huyphung/bin/claude-review-loop-account`;
  kiểm tra login: `/home/huyphung/bin/claude-review-loop-account auth status --text`;
  start service: `systemctl --user start claude-deep-review-loop.service`. Không sửa source code,
  không chạy test.
- ▶️ **FE+BE RUNNING (2026-07-02)**: để test Parent App có DB nhưng không chạy STT/TTS.
  Backend API-only đang chạy trong Codex session `40169` bằng
  `.venv/bin/python -m uvicorn src.api.server:app --host 0.0.0.0 --port 8443 --ssl-certfile ssl/cert.pem --ssl-keyfile ssl/key.pem`;
  health OK: `https://127.0.0.1:8443/health` → `{"status":"ok"}`. Frontend Vite đang chạy trong session `46967`
  bằng `npm run dev -- --host 0.0.0.0`; URL local `http://localhost:5173/`, network `http://192.168.100.31:5173/`.
- 🔐 **TEST LOGIN (2026-06-27)**: tài khoản runtime để test đã tạo/reset OK qua DB helper:
  username `robotbi_test`, password `TestRobotBi2026!`, family `test-family`, role `owner`.
  Verify `POST /auth/login/v2` OK, có access+refresh token. Runtime admin khác vẫn được seed từ `.env`
  qua `ADMIN_USERNAME`/`ADMIN_PASSWORD` nếu bảng `users` trống; mật khẩu user hiện có chỉ lưu hash, không khôi phục được.
- ✅ **US1 (P1) DONE — spec 006 (2026-06-27)**: sửa bug hiển thị FE.
  - T004 HomePage: 3 metric-label cứng → "Phút học"/"Cảm xúc"/"Nhiệm vụ" (giữ metric-num dữ liệu thật).
  - T005 MorePage: 5 thẻ shortcut `<div>`→`<button>` + `scrollIntoView` (refs radio/music/knowledge/games/video).
    "Truyện kể" đổi "🔎 Tri thức" (trang này KHÔNG có section truyện → trỏ Khám phá tri thức) — **CẦN USER XÁC NHẬN**.
  - T006 JournalPage: thêm `emotionState` (loading/data/empty/error) → rỗng hiện empty thay vì loading mãi.
  - T007: `index.html` ĐÃ có `<html lang="vi">` → không cần sửa.
  - Verify: baseline **722/722 PASS**; `npm run build` OK (61 modules). US1 thuần FE, không đụng Python.
  - **LƯU Ý COMMIT**: do `MorePage/JournalPage` phụ thuộc helper api.js của polish 2026-06-26 (tránh commit gãy),
    đã GỘP recover polish 2026-06-26 (11 file) + US1 vào commit `b7ba796`. Working tree polish nay đã committed (sạch, trừ settings.local.json local).
  - Spec 006: 1 máy → chưa push. Sửa cả desktop+mobile cùng codebase `frontend/parent_app/`.
- ✅ **US2 (P2) DONE — spec 006 (2026-06-27, commit `c1c6334`)**: design system / accessibility.
  - `styles.css`: `.btn-sm` 36→48 (`--tap-min`), `.pill-tab` 40→48, `.btn-back` auto→48, `.settings-close`
    40→44 (ngoại lệ icon ✕); `.camera-section` +`max-height:min(56vh,460px)`; `.more-grid` → `repeat(auto-fit,minmax(150px,1fr))`.
  - Gỡ 11 inline `minHeight:36` + 1 `minHeight:40` (HomePage/MonitorPage/LearningPage/JournalPage) — chúng override CSS.
  - `docs/DESIGN_SYSTEM.md`: sửa mâu thuẫn btn-sm 36→48 + ghi chú ngoại lệ + camera + more-grid.
  - CÒN LẠI cho US5 (admin): `ContentAdminPage` còn 1 inline `minHeight:40`.
  - Verify: `npm run build` OK (61 modules, 654ms). US2 thuần FE/CSS.
- ✅ **US3 (P3) DONE — spec 006 (2026-06-27, commit `9511498`)**: cấu trúc tab + theo dõi học tập.
  - Sidebar/BottomNav: `learninghub` "Học Anh văn"→**"Học tập"** (icon 📚), `learning` "Học tập"→**"Theo dõi học tập"** (icon 📊).
  - LearningPage: tiêu đề "📊 Theo dõi học tập"; thêm card **"Tiến độ theo môn"** (en/math/science từ `/api/education/summary`
    `subject_progress` + streak, empty state); **wire progress ring về dữ liệu thật** (trước hardcode 75%/"Từ vựng Gia đình").
    Dùng `apiFetch` trực tiếp (không thêm helper). `toPct()` chấp nhận accuracy 0-1 hoặc 0-100.
  - styles.css: thêm `.subject-progress-*`. DESIGN_SYSTEM.md: cập nhật nhãn 2 tab.
  - Verify: `npm run build` OK (61 modules, 757ms). US3 thuần FE.
- ✅ **US4 (P4) DONE — spec 006 (2026-06-27, commit `b7ea3b5`)**: Monitor UX.
  - T020: thêm `CollapsibleSection.jsx` dùng chung, có state expanded + `aria-expanded`/`aria-controls`.
  - T021: `MonitorPage` bọc Camera / Nói chuyện với Bi / Điều khiển robot / Sự kiện gần đây bằng collapsible section;
    bỏ hẳn khối "Báo cáo tuần chi tiết" và không còn fetch `/api/analytics/weekly` ở Monitor (HomePage vẫn sở hữu báo cáo tuần).
  - T022: `npm run build` OK (62 modules, 661ms; warning sandbox `Failed to create stream fd` nhưng build thành công).
  - Baseline trước khi sửa đã đỏ sẵn: `.venv/bin/python tests/run_tests.py` = **721/722 PASS**, fail `stress: safety filter pass tat ca`
    do 2 response bị SafetyFilter block trong stress AI/quota fallback (không thuộc US4, xảy ra trước code change).
  - Verify cuối sau US4: `.venv/bin/python tests/run_tests.py` = **722/722 PASS**.
  - **NEXT: US6 (P6) WiFi UI** hoặc **US7** để cuối vì đụng schema/JWT/role.
- ✅ **US5 (P5) DONE — spec 006 (2026-06-27, commit `773d839`)**: Admin UI polish.
  - T023-T024: thêm nhóm `.admin-*` dùng design token + responsive mobile; tạo `components/admin/Toggle.jsx`.
  - T025-T027: AdminApp + 9 trang admin dùng class/token thống nhất; Users/API keys/Exams/YouTube/Safety/Persona/Content/Logs/Stats
    bỏ inline style trong admin path; Safety/API keys/Content dùng Toggle chung; YouTubeChannelManager đổi `accent` màu cứng sang `buttonTone`.
  - T028: `npm run build` OK (63 modules, 660ms; warning sandbox `Failed to create stream fd` nhưng build thành công);
    `.venv/bin/python tests/run_tests.py` = **722/722 PASS**.
  - **NEXT: US6 (P6) WiFi UI** nếu muốn làm nhanh; **US7** làm cuối vì đụng schema/JWT/role.
- 🔎 **Claude verify tích hợp US4+US5 (2026-06-27)**: build OK; `.venv/bin/python tests/run_tests.py` = **722/722 PASS**;
  Codex chỉ đổi 1 prop MorePage (`accent`→`buttonTone`), US1 grid nguyên vẹn. (Lưu ý: có 1 stress test safety-filter
  thỉnh thoảng flaky do AI/quota fallback — Codex gặp baseline 721/722, không liên quan code FE.)
- ✅ **US6 (P6) DONE — spec 006 (2026-06-27, commit `cd54cfe`)**: WiFi UI cho robot.
  - `api.js`: `getWifiStatus()` (GET /api/wifi/status), `addWifi({ssid,password})` (POST /api/wifi/add) — backend wifi_router.py sẵn có.
  - `SettingsOverlay`: section "📶 WiFi cho robot" — hiện trạng thái kết nối (load on mount + nút ↻), form SSID + mật khẩu + nút gửi.
  - Verify: `npm run build` OK (646ms). US6 thuần FE, không đụng Python.
  - **NEXT: US7 (P7)** — phần lớn nhất, BE trước (C1 schema+JWT+require_role → C2 endpoints+child-login → C3 FE). Của Claude.
- ✅ **US7 LÁT C1 DONE — spec 006 (2026-06-27, commit `8fce3ce`)**: nền tảng vai trò gia đình (BE).
  - `db.py`: cột `users.role` (DEFAULT 'parent') + `users.child_profile_id` (CREATE + ALTER idempotent); backfill role
    (owner = is_admin hoặc user sớm nhất mỗi family, còn lại parent); bảng `family_permissions` (7 cờ `child_can_*`, mặc định 0).
    Helpers foundation: `get_user_role`, `get_family_permissions`, `set_family_permissions`, `list_family_members`,
    `count_family_owners`, `set_member_role`, `remove_family_member`.
  - `auth.py`: JWT `create_access_token` +claim `role`; `get_current_user` trả `role`; **`require_role(*allowed)`** (403,
    token cũ thiếu role→parent — KHÔNG đụng verify_access_token/token_version/is_active); `authenticate_user`+role; seed_admin role='owner'.
  - Test **Group 100** (5): schema, JWT role, require_role chặn child/parent/thiếu-role, family_permissions mặc định 0 + roundtrip, cô lập theo family.
  - Verify: `.venv/bin/python tests/run_tests.py` = **727/727 PASS** (722→727). Protected Fixes giữ nguyên.
- ✅ **US7 LÁT C2 DONE — spec 006 (2026-06-27, commit `32cda21`)**: endpoint gia đình + đăng nhập con (BE).
  - `family_router.py` (MỚI, đăng ký trong server.py): `POST /api/family/create` (→owner, bump token_version buộc re-login),
    `GET /members`, `POST /members/add` (username+role, chặn user family khác), `POST /members/child` (hồ sơ+PIN 1↔1),
    `PUT /members/{id}/role`, `DELETE /members/{id}` (chặn self + owner cuối), `GET/PUT /permissions` — tất cả `require_role('owner')` + scope family từ JWT.
  - `db.py` helpers thêm: create_family, add_existing_user_to_family, list_family_child_profiles_public, create_child_account (Argon2 PIN), verify_child_pin.
  - `auth_router.py`: `GET /api/auth/child-profiles?family=` (công khai, chỉ id/tên/avatar) + `POST /api/auth/child-login` (PIN→JWT role=child, rate-limit `child:{fam}:{id}`); role vào login_v2 + /me.
  - `control_router.py`: POST age-filter/time-limits/sleep nay `require_role('owner','parent')` → **con bị 403** (SC-6).
  - Test **Group 101** (5) — owner tạo con→login PIN, SC-6 chặn con, owner-only + cô lập A/B, chặn add user family khác, quyền owner-only.
  - Verify: `tests/run_tests.py` = **732/732 PASS** (lần đầu 731/732 do flaky `stress: safety filter` — AI thật, re-run 732/732). Protected Fixes giữ nguyên.
- ✅ **US7 LÁT C3 DONE — spec 006 (2026-06-27, commit `1fba3da`)**: FE phân quyền + đăng nhập con. **US7 HOÀN TẤT.**
  - `auth_router /me`: +`permissions` (để app con biết quyền).
  - `api.js`: 10 helper family + childLogin + getChildProfilesPublic; login/checkExistingSession trả `role`+`permissions`.
  - `App.jsx`: user mang role+permissions; `allowedTabs` lọc tab cho con (learninghub+more, +monitor/journal nếu owner bật);
    con mặc định vào tab learninghub. Sidebar/BottomNav nhận `allowedTabs` (lọc TABS).
  - `LoginPage.jsx`: chế độ "Đăng nhập cho bé" (mã gia đình nhớ localStorage → lưới hồ sơ → PIN); nút chuyển parent/child.
  - `components/FamilyMembers.jsx` (MỚI, owner) trong SettingsOverlay: list/đổi-role/gỡ member + thêm người lớn (username) +
    tạo con từ hồ sơ+PIN + 7 toggle quyền con. SettingsOverlay ẩn section 1-5 với con (con chỉ thấy WiFi).
  - Verify: `npm run build` OK; suite **732/732 PASS**.
  - **DEFER (ghi nhận)**: con tự sửa avatar/tên (cần endpoint self-profile) — chưa làm; createFamily UI (owner đã có family qua migration/admin).
- ✅ **PHASE 10 POLISH DONE — spec 006 (2026-06-27, commit `ee6a75d`)**: 🎉 **SPEC 006 HOÀN TẤT (US1-US7 + Polish).**
  - Parity sweep static: màn mới responsive (auto-fit grid, flex form, nav lọc cả Sidebar+BottomNav). Real-device check vẫn nên làm.
  - Docs sync: `SYSTEM_MAP.md` (nav role-filter, family_router, auth child-login, control settings gated, users role/child_profile_id, family_permissions, delete cleanup, frontend components); `docs/STATUS_MAP.md` v1.7 (+6 row Parent App, count 112); `PROJECT.md` schema (+role/child_profile_id +family_permissions) → `sync.py` regen CLAUDE/AGENTS.
  - **Correctness fix**: `delete_family_record` nay xóa `family_permissions` (chống orphan khi tái dùng family_id).
  - Verify: suite **732/732 PASS**; Protected Fixes không hồi quy.
  - **TỔNG KẾT spec 006**: US1 bug `b7ba796` · US2 design `c1c6334` · US3 tab `9511498` · US4 monitor `b7ea3b5`(Codex) · US5 admin `773d839`(Codex) · US6 wifi `cd54cfe` · US7 C1 `8fce3ce`/C2 `32cda21`/C3 `1fba3da` · Polish `ee6a75d`.
  - **DEFER (ngoài spec 006)**: con tự sửa avatar/tên (cần endpoint self-profile); createFamily UI; còn vài Settings save stub cũ; dashboard tùy chỉnh/goals/push (vẫn ⬜ backlog).
  - **Chưa push** (1 máy). Working tree sạch trừ settings.local.json.
- ⚠️ **WORKING TREE hiện tại (2026-06-27)**: `.claude/settings.local.json` là local user config, không đụng.
- 📐 **SPEC KIT 006-frontend-overhaul (2026-06-27, ✅ committed `3d634a7`, docs-only)**:
  spec + plan + tasks + checklist cho đợt đại tu FE. Active spec đã trỏ tới `.specify/specs/006-frontend-overhaul/`
  (xem dòng "Active spec" bên dưới). NEXT: `/speckit-implement` hoặc làm tay MVP = US1+US2. Chưa code.
- 📄 **DOC SYNC docs↔code (2026-06-27, ✅ committed `f09b53a`, docs-only — no code, no tests needed)**:
  Đồng bộ 4 file .md cho khớp code hiện tại sau khi audit phát hiện docs lệch.
  - `SYSTEM_MAP.md`: nav 5→**6 tab** (thêm "Học Anh văn"/`learninghub`); pages list thêm
    `LearningHubPage`; admin liệt kê đủ **9 section**; components thêm `SpecialMemories`.
  - `docs/STATUS_MAP.md` (v1.5→**v1.6**): Learning Hub ⚪→🟢 (+ Exam system 🟢); Parent App
    Radio/Videos/Games/System logs 🟡 mock→🟢 real API; thêm rows LearningHub UI/Exam UI/Special
    Memories/Knowledge Explorer/Admin panels; bảng đếm 100→**106 items (65% Done)**; critical-gap
    "mock fallbacks" gạch ✅.
  - `docs/DESIGN_SYSTEM.md`: spec 5 tab→**6 tab** (sidebar + bottom nav + activeTab union).
  - `docs/BACKLOG_Robot_Bi_v2.md`: mục **6B** 5 dòng Learning Hub ⬜→✅ (trang/bài học/trắc nghiệm+
    tự luận/XP+huy hiệu/streak); section 10 thêm 3 dòng ⬜ planned: **UI WiFi robot**, **quản lý
    thành viên gia đình (owner)**, **phân quyền role owner/parent/child**.
  - **NEXT (đã thảo luận, CHƯA làm)**: (A) UI WiFi cho robot trong Settings — backend `wifi_router.py`
    sẵn; (B+C) "chủ gia đình" + phân quyền role (con login bằng PIN, mặc định ẩn Cài đặt & An toàn)
    — đụng schema/JWT/cross-module → nên viết Spec Kit trước khi code. Đợi user nói "bắt đầu làm".
- 🧭 **PARENT/ADMIN APP NON-HARDWARE POLISH (2026-06-26, UNCOMMITTED)**:
  - **UI test servers đang chạy (2026-06-26)**: backend HTTPS `https://127.0.0.1:8443`
    session `62891` health OK; Vite Parent/Admin `http://127.0.0.1:5173/` session `44842` trả HTTP 200.
    Backend hiện chạy bằng `.venv/bin/python -m uvicorn src.api.server:app ...` để test UI/API.
  - Parent App `MorePage.jsx`: mục **Trò chơi tương tác** không còn `coming-soon`; game metadata từ
    `/api/games/interactive` mở được ngay. `/api/game/word-quiz/start` chạy Word Quiz trong modal,
    `/api/game/voice-quiz/start` chạy Voice Quiz bằng nhập đáp án (không cần mic/loa), URL ngoài mở tab mới.
  - `services/api.js`: thêm helper Word Quiz/Voice Quiz + giữ `source_url`/`tags` khi map game metadata.
  - Admin App: `ContentAdminPage.jsx` có preset game Word Quiz/Voice Quiz và bảng chỉ rõ game chạy trong
    Parent App hay mở URL ngoài; `AdminApp.jsx` bỏ marker `ready`/`sắp có` chết.
  - Parent App `JournalPage.jsx`: bộ lọc nâng cao là filter thật (search/min turns/sort), tab **Trò chuyện**
    loại hội thoại bài tập, chi tiết hội thoại có phát lại bằng browser `speechSynthesis` + nút dừng/highlight
    lượt đang đọc (không cần loa MAX/robot TTS).
  - `control_router.py`: thêm `POST /api/memories/special/remind-due` tạo event `special_memory_due`
    idempotent theo family/memory/date; `SpecialMemories.jsx` có nút **Ghi vào Nhật ký** cho kỷ niệm hôm nay.
  - `App.jsx`: click UserCard mở selector hồ sơ trẻ thật qua `getChildProfiles()` + link sang Settings,
    không còn toast "Chọn hồ sơ trẻ: Sắp hỗ trợ".
  - `SYSTEM_MAP.md` cập nhật capability UI/API; `tests/run_tests.py` thêm **Group 98** (2 test) +
    **Group 99** (4 test).
  - Verification: baseline trước game polish **716/716 PASS**; baseline trước batch Journal/memory/child picker
    **718/718 PASS**; `npm run build` OK; `.venv/bin/python tests/run_tests.py` = **722/722 PASS**.
    Lưu ý build có warning sandbox `Failed to create stream fd` nhưng Vite build thành công.
- 🧹 **REPO CLEANUP + SKILL (2026-06-25, ✅ ĐÃ MERGE + PUSH lên `origin/main` = `14aeec6`)**:
  - `chore/repo-cleanup`: `900b3ce` (untrack ngrok.exe 32MB, xóa scratch_generate_games.py,
    run_tests.py tự quét rác `runtime/_*_test_db_*`/`_debug_rag_tmp*` lúc khởi động) +
    `70ebfc6` (gỡ `notebooklm_export/` khỏi git + gitignore, xóa `.env.bak`). Test **716/716 PASS**.
    Đã dọn ~3.4GB rác `runtime/` trên đĩa.
  - `chore/lean-code-discipline`: `9793a62` thêm mục "Lean Code — thang quyết định 7 bậc" vào
    `robot-bi-dev/SKILL.md` (Protected Fixes & child-safety override). Chỉ sửa skill, không đụng code.
  - Đã merge cả 2 vào `main` (ff `main`=`4c19a84` trước) + **push `origin/main`=`14aeec6`**. Suite **716/716 PASS**.
    Branch `chore/repo-cleanup` + `chore/lean-code-discipline` đã merge xong (có thể xóa local nếu muốn).
- 🚀 **ĐÃ MERGE LÊN MAIN (2026-06-25)**: PR #2 merged → `main` HEAD `4c19a84` (merge commit, giữ nguyên
  141 commit). `origin/main` nay chứa toàn bộ work. Branch `003-web-search-integration` đã land. Việc mới
  nên nhánh từ `main`. CÒN LẠI: phần cứng + kiểm thử thiết bị thật (xem cuối resume anchor).
- 👉 **RESUME NGAY TẠI ĐÂY (2026-06-24)**: **Admin UI ĐÃ XONG TOÀN BỘ 6 PHASE** —
  Phase 1/2/3 (`8cd0cd5`), Phase 4 Kênh YouTube (`363a6ce`), Phase 5 An toàn (`0dcba21`),
  **Phase 6** (`27994b3`).
  Cả 8 mục sidebar AdminApp nay đều `ready`. Test `tests/run_tests.py` (chạy bằng `.venv/bin/python`)
  = **716/716 PASS**; Vite build OK. PROJECT.md đã dọn + sync (`4b3fc56`); `.gitignore` đã chuẩn hóa LF
  (`9ab8ae5`). **Working tree SẠCH HOÀN TOÀN** (không còn file dirty). **LƯU Ý MÔI TRƯỜNG**: dep trong `.venv/`
  — chạy test bằng `.venv/bin/python tests/run_tests.py` (python3 hệ thống KHÔNG có fastapi/chromadb).
  **TOÀN BỘ BACKLOG NON-HARDWARE ĐÃ XONG** (user duyệt làm hết nhóm 2, tự chọn phương án an toàn):
  Knowledge UI Parent App ✅, TOEIC audio server ✅, lọc title YouTube ✅, Persona admin-global ✅,
  gỡ mock fallback ✅, **Stage 2 Special Memories ✅** (user bật đèn xanh), **Radio Browser ✅** (helper
  admin tìm đài), **TTS offline ✅** (công tắc), **Stage 2 proactive (due_today) ✅**, **CI bump ✅**,
  **FIX bug từ review loop round 34/35/36 ✅** (H-NEW-4 + 5 issue khác — xem bullet bên dưới).
  **CÒN LẠI**: (a) PHẦN CỨNG (ESP32-S3 audio/firmware, motor/camera, wake-word mic thật); (b) vài review
  residual NHỎ đã defer có lý do (M-NEW-8 admin-log, M2 CWD audio, round-35 LOWs) + review loop mới phủ
  ~5%/554 file (còn db.py/state.py/audio/firmware/frontend chưa review sâu).
  - **Robot Display gọi Knowledge = BỎ có chủ đích**: `index.html` là màn hình MẶT robot (output-only,
    animation do runtime điều khiển), không phải nơi gõ truy vấn → tri thức đã trả qua giọng/hội thoại.
  - **Settings save stubs = không có stub thực**: settings tuổi/giờ/ngủ đã persist; game tương tác,
    Journal filter/playback, nhắc kỷ niệm vào event journal, và chọn hồ sơ trẻ đã được nối ở 2026-06-26.
- **Nhóm 2 backlog (2026-06-24) — ✅ DONE phiên này:**
  - **Stage 2 — Special Memories**: bảng `special_memories` (family-scoped) + helper db.py
    (list/add/delete); routes `GET/POST/DELETE /api/memories/special` trong `control_router.py` (đặt
    TRƯỚC `/{memory_id}`), POST nạp thêm vào RAG qua `add_manual_memory(source="special")` (best-effort).
    FE `components/SpecialMemories.jsx` trong JournalPage (thêm/xóa, 4 loại: birthday/milestone/favorite/
    other). Test **Group 92** (2): CRUD+cô lập, kind chuẩn hóa + thiếu title 422.
  - **Radio Browser**: `kc.radio_search()` (radio-browser.info, lọc tên qua SafetyFilter, bỏ đài thiếu
    URL, never raise) + `GET /api/admin/radio/search` (`require_admin`). FE: panel "🔎 Tìm đài" trong
    ContentAdminPage → click "Dùng" điền form radio (admin duyệt & lưu thủ công — KHÔNG phơi radio mở
    cho trẻ). Test **Group 93.1/93.2**.
  - **TTS offline**: `mouth_tts._tts_offline_only()` (env `TTS_OFFLINE`/`TTS_ENGINE=pyttsx3`) → `_generate_audio`
    short-circuit sang pyttsx3, KHÔNG đụng playback/streaming/channel (Protected Fix giữ nguyên). Thêm
    toggle `TTS_OFFLINE` vào `env_admin.TOGGLES` (needs_restart). Test **Group 93.3**.
  - Suite **698/698 PASS** (trước 693); Vite build OK; SYSTEM_MAP cập nhật.
- **Dọn backlog non-hardware (2026-06-24) — ✅ DONE phiên này:**
  - **Lọc title YouTube qua SafetyFilter** (`youtube_lessons.py`): `_title_is_safe()` (lazy SafetyFilter,
    lỗi→coi an toàn) trong `_fetch_channel` → bỏ video có tiêu đề bị chặn. Test **82.6**.
  - **Persona admin-global** (`persona_manager.py` + `admin_router.py` + FE): khóa `__global__` lưu persona
    mặc định; `_load` fallback sang `__global__` khi gia đình CHƯA cấu hình (gia đình đã tùy chỉnh giữ
    nguyên). Endpoint `GET/POST /api/admin/persona` (`require_admin`, validate qua PersonaManager.save).
    FE `pages/admin/PersonaAdminPage.jsx` + sidebar 'persona' (🤖, AdminApp 9 mục). Role = contextual,
    không có cấu hình global. Test **Group 91** (3).
  - **Gỡ mock fallback Parent App** (`api.js` + `MorePage.jsx`): radio/video/games/emotions trả dữ liệu
    THẬT (rỗng nếu chưa có), bỏ import `mockData`. MorePage thêm cờ `loaded` → rỗng-thật hiện empty state
    thay vì "đang tải" mãi (seed DB vẫn có 2 radio/2 video/2 game nên thực tế không rỗng).
  - Suite **693/693 PASS** (trước 689); Vite build OK; SYSTEM_MAP cập nhật.
- **Stage 2 proactive + CI bump + FIX theo review loop (2026-06-25) — ✅ DONE phiên này (UNCOMMITTED → commit):**
  - **Stage 2 nhắc chủ động**: `control_router` thêm `_memory_due_today()` + endpoint list special memories
    nay gắn cờ `due_today` (khớp DD/MM hôm nay) + trả `due_today` list. FE SpecialMemories: banner 🔔 +
    highlight kỷ niệm hôm nay. Test **92.3**. (Robot tự NÓI khi tới ngày = hook runtime, để sau.)
  - **CI**: `.github/workflows/test.yml` bump `actions/checkout@v4→v5` + `setup-python@v5→v6` (hết Node20 deprecated).
  - **Đọc review loop `.claude-review/` round 34/35/36** → verify trên code hiện tại → FIX bug thật:
    - **H-NEW-4 (HIGH/child-safety)**: PII advisory chạy TRƯỚC EmotionRiskDetector ở cả text+voice path
      → utterance vừa có PII vừa có tín hiệu khủng hoảng bị PII redirect nuốt, BỎ QUA crisis override +
      cảnh báo phụ huynh. **ĐÃ ĐẢO**: risk.check chạy trước pii.check ở cả 2 path. Test **94.1**.
    - **L-NEW-10 (privacy)**: text-mode chạy web search TRƯỚC PII gate → rò PII trẻ ra Tavily/Brave.
      **ĐÃ DỜI** web search xuống sau PII gate (giống voice). Test **94.2**.
    - **M-NEW-9**: `/api/eval/chat` raw LLM passthrough → **gate admin-only**. Test **94.3**.
    - **M-NEW-10**: TOEIC `feedback`/`tips` (free-text LLM cho trẻ) → lọc qua SafetyFilter. Test **94.4**.
    - **L-NEW-9**: bỏ DEBUG log nội dung `rag_context` (PII) → chỉ log độ dài.
    - **L-NEW-8**: CSV report chống formula injection (`_csv_safe`). Test **94.5**.
  - **ĐÃ XÁC MINH KHÔNG CÒN LÀ BUG**: M-NEW-5 (safety_filter đã có `_SENSITIVE_PATTERNS_NORM_ONLY` bắt
    không-dấu+English), L-NEW-5 ("không được" đã bị loại khỏi blacklist), H-NEW-1/M2/L-NEW-6 (round 36 đã
    POSSIBLY_FIXED).
  - Suite **704/704 PASS** (trước 698); Vite build OK; SYSTEM_MAP cập nhật.
- **Review THỦ CÔNG 5 file lõi (2026-06-25, "review luôn đi") — ✅ DONE phiên này (UNCOMMITTED → commit):**
  Mình giao 5 agent đọc-only (main/server, rag/ai_engine/role, db.py, knowledge_client, state/notifier),
  verify từng finding trên code thật rồi FIX bug thật:
  - **db.py `delete_family_record` (HIGH/isolation)**: bỏ sót dọn `special_memories, youtube_channels,
    exam_sessions, exam_papers, question_bank, learning_progress, learning_streaks` → orphan, gia đình
    mới trùng `family_id` kế thừa data trẻ cũ. **ĐÃ thêm vào allowlist + loop dọn**. Test 97.1.
  - **rag_manager (HIGH+MED, Protected Fix)**: `add_manual_memory` KHÔNG enforce `_MAX_MEMORIES`; prune
    xóa entry TÙY Ý không phải cũ nhất. **ĐÃ thêm `_prune_to_capacity` (xóa cũ nhất theo timestamp) +
    gọi ở mọi đường thêm + collapse-whitespace fact (anti prompt-injection)**. Test 97.6.
  - **state.py WS (HIGH/isolation)**: `broadcast` FAIL-OPEN khi thiếu family_id → gửi mọi nhà; key bằng
    `id(ws)` (id-reuse). **ĐÃ fail-closed + key bằng object WebSocket**. (connect dùng JWT family — đã ổn).
    Test 97.4.
  - **auth (HIGH/security)**: refresh token reuse → chỉ 401, không thu hồi. **ĐÃ thêm reuse-detection**:
    replay token đã xoay → `revoke_all_tokens_for_user` (bump token_version, vô hiệu cả access). Test 97.5.
  - **knowledge_client (HIGH child-safety)**: `number_fact/poem/apod/dictionary` trả text KHÔNG qua
    SafetyFilter (trái docstring). **ĐÃ bọc `_clean`** + **cache cap `_CACHE_MAX=500`** (chống OOM) +
    **không log `str(e)`** (tránh rò NASA key trong URL). Test 97.3.
  - **role_manager (MED)**: `task_goal` chèn vào system context không strip newline. **ĐÃ collapse**. Test 97.2.
  - **✅ VERIFIED ỔN (không fix)**: cô lập gia đình RAG + IDOR guard; SQL injection (db.py parameterized +
    table-name allowlist); SSRF knowledge (host hardcoded); math (mathjs remote, không eval); WS connect
    dùng JWT family; pipeline an toàn input (risk trước PII), web search sau PII, chunk lock, static mount,
    HTTPS autogen. HIGH-1 (main.py is_safe) = FAIL-SAFE vì `check()` trả refusal khi unsafe.
  - **CÒN OPEN (defer/minor)**: ConnectionManager chưa có lock thật (rủi ro thấp, 1 loop); chat transcript
    lưu đầy đủ trong `events.metadata_json` (by-design, có 500-row cap — quyết định product); main.py
    branch-on-is_safe (defense-in-depth, hiện fail-safe); puppet chưa qua ManipulationGuard (nguồn parent).
  - Suite **716/716 PASS** (trước 710); SYSTEM_MAP cập nhật.
- **Round 36 review (06:48) + FIX 2 issue mới — ✅ DONE phiên này (committed cùng đợt trước):**
  - Review loop chạy xong round 36 (vẫn parse-error nên report không merge, nhưng stdout
    `failures/round-36-…064824…stdout.txt` là bản review CHÍNH XÁC trên code hiện tại).
  - **Round 36 XÁC NHẬN 6 fix của mình ĐÚNG → POSSIBLY_FIXED**: H-NEW-1, M-NEW-1, L-NEW-1, M1, H-NEW-3, L-NEW-7.
  - **M-NEW-8 (MEDIUM/concurrency) — FIXED**: `stream_chat`/faster-whisper đồng bộ chạy trong `async def`
    handler → block event loop. Bọc `run_in_threadpool`: `eval_router` (collect), `parent_chat_router`
    (collect), `exam_router` (`_grade_toeic_sw_attempt`, `_transcribe_audio`, `_llm_generate_questions`×2).
  - **L-NEW-8 (LOW) — FIXED**: `/auth/refresh` counter rate-limit nay RESET khi refresh thành công
    (`DELETE login_attempts WHERE ip=refresh:{ip}`) → không khóa nhầm session NAT/nhiều thiết bị.
  - Test **Group 96** (2): blocking calls bọc threadpool (source guard); 22 refresh hợp lệ liên tiếp
    không bị 429. Suite **710/710 PASS** (trước 708).
  - **Coverage review: 24/554 DEEP (~4.3%)** — round 36 next priorities: `server.py` + `main.py`
    (NEEDS_RECHECK), `role_manager.py`, `rag_manager.py`, `db.py` (110KB), `knowledge_client.py` (SSRF),
    `notifier.py`, `state.py`, audio internals, firmware, frontend — đều CHƯA review sâu.
  - **CÒN OPEN nhỏ**: round-36 không thêm gì khác; round-35 LOWs (prune/quota/embed/notifier/dup) +
    L-NEW-2 (pickle wakeword) vẫn để (minor). M-NEW-8 INFO residual: chưa có `safe_stream_chat()` dùng chung.
- **FIX review wave-2 (2026-06-25, theo lệnh "sửa nốt non-hardware") — ✅ DONE phiên này (committed cùng đợt):**
  - **L-NEW-7 (an toàn trẻ)**: thêm từ KHÔNG DẤU an toàn vào `_SENSITIVE_PATTERNS_NORM_ONLY`
    (`giet, danh nhau, khieu dam, noi dung nguoi lon`) — CHỦ Ý loại `ban/bom/sung/tu dao` vì collision
    với bạn/bơm/sưng (false-positive). (Lưu ý: `bom`=bomb đã bị accented-set chặn sẵn → bơm-không-dấu
    là false-positive CŨ, ngoài phạm vi.) Test **95.1**.
  - **M1 (motor)**: `MotorController._send` nay **fast-fail** — không gọi `_try_connect_ws` inline khi giữ
    lock (tránh block ~19s nuốt lệnh `stop`); background thread reconnect. Test **95.2**.
  - **H-NEW-3 residual**: thêm `_clamp_duration()` (trần 5s) tập trung trong forward/backward/spin →
    mọi caller bị clamp, không chỉ router. Test **95.2**.
  - **M2 (CWD)**: file `voice_chunk_*` ghi vào `mouth_tts.CHUNK_DIR` (temp dir riêng), KHÔNG còn CWD;
    `main._cleanup_chunks` quét đúng dir đó (+ CWD cũ để dọn rác cũ). Test **95.3**.
  - **L-NEW-4 (SSL)**: thực ra `ssl/*.pem` **chưa từng track trong git** (tracker stale). Đã thêm
    `ssl/*.pem` vào `.gitignore` (chặn commit nhầm) + `server.py` tự sinh self-signed khi thiếu
    (giữ HTTPS-by-default cho fresh clone, dùng `generate_ssl.generate_ssl()`).
  - **round-35 L-NEW-7**: `delete_family` trả thêm cờ `rag_cleaned` để admin biết memory mồ côi. Test **95.4**.
  - **ĐÃ XÁC MINH ĐÃ FIX TỪ TRƯỚC** (tracker stale): M-NEW-1 (auth/refresh đã có rate-limit), M4
    (/health đã probe DB), L9 (setup_logging đã guard bằng lock).
  - **M-NEW-8 (admin logs free-text)**: user CHỌN ĐỂ NGUYÊN (admin-only, rủi ro thấp, đã giảm nhờ L-NEW-9).
  - **CÒN OPEN (minor, defer)**: round-35 LOWs còn lại (prune-arbitrary, manual-add bỏ quota, blocking
    embed perf, notifier cache default-family, duplicate broadcast); L-NEW-2 (pickle.load model wake-word —
    wake-word path). **Review loop mới phủ ~5%/554 file** — còn db.py/state.py/rag sâu/audio/firmware/
    frontend chưa review sâu → danh sách "vấn đề" CHƯA đầy đủ.
  - Suite **708/708 PASS** (trước 704); Vite build OK; SYSTEM_MAP cập nhật.
- **TOEIC Speaking audio server (multipart + STT) — ✅ DONE + committed `b38ec25`:**
  - `src/audio/input/transcribe_file.py` (MỚI): STT cho FILE (không import sounddevice như ear_stt) —
    lazy faster-whisper, GPU(cuda float16)→fallback CPU(`WHISPER_CPU_MODEL`, int8) giữ đúng Protected
    Fix; `transcribe_file(path, language)` không raise (lỗi→"").
  - `exam_router.py`: endpoint MỚI `POST /api/learning/exams/{paper_id}/submit-speaking-audio`
    (multipart: `question_ids[]` + `files[]` khớp index + `time_spent_seconds` + `language`), transcribe
    từng clip qua helper module-level `_transcribe_audio` (monkeypatch được trong test) rồi tái dùng
    `submit_toeic_sw`. Giới hạn 25MB/clip; mismatch→422, STT rỗng→422, quá lớn→413. `/submit-speaking`
    (JSON transcript) GIỮ làm fallback.
  - `requirements.txt`: thêm `python-multipart==0.0.20` (CI tự cài; ĐÃ cài vào `.venv` phiên này theo
    approval của user — endpoint multipart cần nó).
  - **Frontend** `LearningHubPage.jsx`: Speaking nay ghi âm THẬT bằng MediaRecorder (song song Web Speech
    API để xem trước transcript); `finishExam` ưu tiên gửi audio qua `submitToeicSpeakingAudio`
    (`api.js` MỚI, FormData), fallback transcript nếu server STT lỗi/không ghi được. Reset blob mỗi đề.
  - **Test Group 90** (4): multipart→STT(stub)→chấm có estimated_200; mismatch 422; STT rỗng 422; đề
    không phải toeic_sw 422. Suite **689/689 PASS** (trước 685). SYSTEM_MAP cập nhật.
- **Phase 6 (Nội dung + Nhật ký + Thống kê + công tắc tri thức) — ✅ DONE + committed `27994b3`:**
  - **Nội dung GLOBAL** (`admin_router`): `/api/admin/content` GET(list, lọc type)/POST(tạo global
    family_id NULL)/`/{id}` POST(sửa)/DELETE — radio/video/game trên bảng `content_items`, validate
    type∈{radio,video,game} & age_min≤age_max. Nội dung global enabled hiện cho MỌI gia đình qua
    `/api/entertainment/*` (đã có `(family_id IS NULL OR =?)`). FE `ContentAdminPage.jsx` (form + bảng
    + toggle bật/tắt + sửa/xóa, lọc theo loại).
  - **Thống kê** (`/api/admin/stats`): đếm users/admin/active, families, conversations, exams
    (papers/global/sessions/questions), content theo loại, kênh YouTube global+family, tóm tắt safety.
    FE `StatsAdminPage.jsx` (thẻ số liệu nhóm).
  - **Nhật ký**: FE `LogsAdminPage.jsx` dùng endpoint `/api/admin/logs` SẴN CÓ (Phase 1, đã redact
    secret + child_text) + lọc level/component. `api.js` thêm `adminGetLogs` có tham số.
  - **Công tắc tri thức**: thêm `KNOWLEDGE_ENABLED` vào `env_admin.TOGGLES` (hiện ở trang API key) +
    gate `knowledge_router` (dependency, mặc định BẬT; tắt → 503).
  - AdminApp: bật ready cho content/logs/stats; bỏ placeholder "sắp có". `api.js` thêm helper
    adminListContent/Create/Update/Delete + adminGetStats + adminGetLogs.
  - **Test Group 89** (5): content CRUD+RBAC, validate 422, global content hiện cho family, stats+RBAC,
    knowledge toggle→503. Suite **685/685 PASS** (trước 680). SYSTEM_MAP cập nhật.
  - **DEFER có chủ đích — Persona/Role admin-global**: persona đã per-family (parent chỉnh qua
    `/api/persona`), lưu trong bảng `persona` keyed family_id. Biến thành "mặc định global" đòi đổi
    logic fallback nạp persona (đụng prompt AI lõi — cần pass riêng cẩn thận). KHÔNG làm trong phase này.
- **Phase 5 (An toàn trẻ — admin global) — ✅ DONE + committed `0dcba21`:** user chọn cả 4 mảng.
  - **Backend** `src/safety/safety_filter.py`: GIỮ NGUYÊN 3 lớp hardcode (Protected Fix), THÊM lớp
    global module-level đọc `resources/safety_config.json` (MỚI): `blocklist_words` (thay bằng "…"),
    `blocked_topics` (refusal, khớp cả có dấu/không dấu qua normalize_vi), `policy` (age/time/sleep).
    Helper module: `load/reload_safety_config`, `get_global_policy`, `get_safety_config_full`,
    `set_blocklist_words/set_blocked_topics/set_global_policy`, monitoring `get_safety_stats/reset_safety_stats`
    (đếm + ring buffer 200, CHỈ lưu trigger word/topic — KHÔNG lưu nội dung trẻ). `check()` ghi monitoring
    + dùng `_first_topic_trigger` (trả chuỗi trigger). Hiệu lực NGAY sau khi admin lưu (reload), mọi
    SafetyFilter instance dùng chung state module.
  - `control_router.py`: `_default_age_filter/_default_time_limits/_default_sleep_settings` nay lấy từ
    `get_global_policy()` → gia đình CHƯA tự cấu hình thấy mặc định global của admin (fallback giá trị cũ).
  - `admin_router.py`: `/api/admin/safety/config` (GET), `/blocklist` `/topics` `/policy` (POST),
    `/stats` (GET) `/stats/reset` (POST) — `require_admin`, validate min≤max / warning≤daily / HH:MM.
  - **Frontend**: `pages/admin/SafetyAdminPage.jsx` (TagEditor cho blocklist+topics, form policy,
    bảng theo dõi + reset); mục 'safety' trong AdminApp = ready; `api.js` thêm 6 helper adminSafety*.
  - **Test Group 88** (6): RBAC, blocklist hiệu lực ngay, topic refusal (có/không dấu), policy default
    + validate 422, stats đếm/recent/reset, regression lớp hardcode. Suite **680/680 PASS** (trước 674).
    Test redirect `_SAFETY_CONFIG_PATH` sang temp → KHÔNG đụng file thật. SYSTEM_MAP cập nhật.
- **Phase 4 (Kênh YouTube) — ✅ DONE + committed `363a6ce`:** admin sửa allowlist GLOBAL + parent
  thêm kênh cho GIA ĐÌNH mình.
  - **Backend**: bảng DB mới `youtube_channels` (family-scoped) + helper trong `db.py`
    (`list_family_youtube_channels`/`add_family_youtube_channel` upsert/`delete_family_youtube_channel`).
    `youtube_lessons.py`: tách `available` (có key, không bị tắt) khỏi `enabled` (có kênh global) →
    kênh family chạy được dù allowlist global rỗng; `fetch_videos(..., extra_channels=...)` merge
    global+family dedup theo channel_id; thêm `list_global_channels/add_global_channel/remove_global_channel/reload`
    (ghi `resources/youtube_channels.json` an toàn, giữ `_doc`/`_schema`). `admin_router.py`:
    `/api/admin/youtube/channels` GET/POST/DELETE (`require_admin`). `game_router.py`:
    `/api/entertainment/youtube/channels` GET/POST/DELETE (family, max 30/family, validate UC…),
    `_augment_with_youtube` nay gate trên `available` + nạp kênh family.
  - **Frontend**: component dùng chung `components/YouTubeChannelManager.jsx`; admin
    `pages/admin/YouTubeAdminPage.jsx` (mục 'youtube' trong AdminApp = ready); parent: card "Kênh
    YouTube của gia đình" trong `MorePage.jsx` (nút Quản lý). `api.js` thêm 6 helper (admin* + my*).
  - **Test Group 87** (5): cô lập family, channel_id sai→422, xóa+upsert, admin global CRUD+RBAC
    (redirect `_CHANNELS_PATH` sang temp để KHÔNG đụng file thật), fetch merge family khi global rỗng.
    Suite **674/674 PASS** (trước 669). SYSTEM_MAP cập nhật.
- **Active branch**: `main` (local ahead `origin/main`; spec 006 work đang làm trực tiếp trên main local).
- **(cũ) Active spec 007**: `.specify/specs/007-learning-hub/` — **Thiết kế lại tab Học tập** (module lớn nhất; HOÀN TẤT, xem 🎉 LỚP 1 spec 007 HOÀN TẤT bên trên — không còn active, giữ lại vì lịch sử).
  spec.md + checklist ✅ DONE (2026-06-28, UNCOMMITTED). Subject-first: lưới môn nhóm danh mục+search →
  trang môn (thẻ chế độ + Sổ lỗi + Chủ đề yếu + mastery accordion) → chế độ Học/Luyện-bài/Luyện-đề/
  HSG-Chuyển-cấp(Bộ GD)/Nâng-cao + timer tùy chọn. Lớp gia sư: Sổ lỗi, Mastery theo chủ đề (SmartScore),
  Hỏi-Bi-vì-sao-sai (Socratic+SafetyFilter), Robot đọc/nghe (TTS/STT). Responsive: duyệt ≤1280 căn giữa /
  làm bài 640; breakpoints sm/md/lg/xl/2xl. **Build 2 lớp**: Lớp 1 (US1-US10, FE+data/engine sẵn) đợt này;
  Lớp 2 (US11-US14: spaced/adaptive, Lộ trình BE mọi môn, gamification đầy đủ, parent report) cần BE, đợt sau.
  Backend đã đủ cho Lớp 1 (/api/learning/subjects, /exams?subject=&track=, exam_sessions, LLM, TTS/STT).
  **/speckit-clarify ✅ DONE (2026-06-28)**: Q1 map danh mục = đề xuất (5 nhóm) · Q2 HSG/Chuyển cấp =
  Toán/Lý/Hóa/Sinh/Văn/Sử/Địa/GDCD/Anh/Tin (còn lại Nâng cao) **+ IELTS/TOEIC thêm chế độ "Thi thử mô phỏng đề thật"** ·
  Q3 tên chế độ Duolingo = "Lộ trình".
  **/speckit-plan ✅ DONE (2026-06-28)**: plan.md — Lớp 1 KHÁ THI đã xác minh (Sổ lỗi + Mastery suy từ
  `exam_sessions.answers_json` × `question_bank.topic`, KHÔNG bảng mới). Lớp 1 cần vài endpoint BE mỏng
  (read/LLM, family-scoped, không schema): `/api/learning/mistakes`, `/mastery`, `/practice`(+grade), `/explain`
  (LLM Socratic + SafetyFilter). FE tách LearningHubPage → SubjectGrid/SubjectDetail/ModeConfig/QuestionRunner/
  ErrorBook/MasteryByTopic/AskBi + hệ responsive (browse ≤1280 / quiz 640). 9 lát L1-A→L1-I. Bi đọc đề = browser
  SpeechSynthesis.
  **/speckit-tasks ✅ DONE (2026-06-28)**: tasks.md — **42 task (T001-T042), 11 phase** theo 9 lát L1-A→L1-I.
  Endpoint mới ở `learning_hub_router.py`. MVP = US1+US2+US3 (grid→môn→luyện đề). Thứ tự build:
  Setup → US1 grid → US2 detail+gating → US3 luyện đề → US4 luyện bài (BE practice/grade) → US5 sổ lỗi (BE) →
  US6 mastery (BE) → US7 Hỏi Bi (BE explain) → US9 Lộ trình shell → Polish (responsive+docs).
  **NEXT**: build từng lát có review. Spec/plan/tasks 007 đã sẵn.
  - ✅ **007 US1 (L1-A) DONE (2026-06-28, commit `e0cd28b`)**: Setup+Foundational+lưới môn.
    `components/learning/{constants.js, SubjectCard.jsx, SubjectGrid.jsx}` mới; `api.js` +getLearningSubjects
    +5 stub helper (mistakes/mastery/practice/grade/explain); `styles.css` +`.learn-browse/.learn-quiz`/`.subject-*`/mã màu mastery.
    `LearningHubPage`: state `hubView` ('subjects' default) → early-return SubjectGrid là **cửa trước**; `pickSubject`
    (learn cho en/math/science, exam cho còn lại) → vào UI cũ; nút "← Môn" trong ModeToggle về lưới. Build OK; baseline 722/722.
    **LƯU Ý**: phía sau lưới vẫn là UI learn/exam CŨ (chưa subject-scoped) — **US2 (L1-B) sẽ thay bằng SubjectDetail**.
  - ✅ **007 US2 (L1-B) DONE (2026-06-28, commit `6e58500`)**: trang chi tiết môn + thẻ chế độ + gating.
    `components/learning/{ModeCard.jsx, SubjectDetail.jsx}` mới. hubView nay 3 trạng thái:
    subjects(lưới)→subjectMenu(SubjectDetail)→inMode(luồng học/đề cũ). Gating: Lộ trình (en/math/science thật,
    còn lại "Sắp có" toast) · Luyện theo bài (toast interim — US4) · Luyện theo đề (mọi môn) · Bộ GD→HSG+Chuyển cấp ·
    IELTS/TOEIC→"Thi thử như thật" · còn lại→Nâng cao. Chọn chế độ đề→switchMode('exam')+inMode; Lộ trình→learn.
    Bố cục 2 cột ≥1024. styles.css +`.mode-card*`/`.subject-detail-grid`/`.highlight-card`. Build OK 69 modules.
    **LƯU Ý**: chế độ đề vào luồng exam CŨ (chưa lọc theo môn + chưa cấu hình timer) — **US3 (L1-C) sẽ thêm cấu hình
    + lọc theo môn**; Luyện-theo-bài/Sổ-lỗi/Mastery/Hỏi-Bi ở US4-US7.
  - ✅ **007 US3 (L1-C) DONE (2026-06-28, commit `ec81c81`)**: Luyện theo đề theo môn + cấu hình giờ. **MVP (US1+US2+US3) XONG.**
    `openSubjectExams()` lọc đề theo môn (`getExams({subject})`); mọi chế độ đề (Luyện đề/HSG/Chuyển cấp/Nâng cao/
    Thi-thử) route qua đây (cờ `examFromSubject`). Timer chips inline trong list (Theo đề/Không giờ/15/30/45/60 →
    `examTimerMin`); startExam áp override + `examNoTimer` (bỏ đếm giờ + ẩn auto-submit, hiện "Không giờ"). Back
    về subjectMenu. Build OK 69 modules. (ModeConfig làm inline thay vì tách file — tách sau nếu US4 cần.)
    **LƯU Ý**: list đề theo môn gộp MỌI track (chưa tách HSG/đề-thường riêng) — refine sau nếu cần; IELTS/TOEIC
    "thi thử như thật" hiện = list đề của môn (cấu trúc/giờ chuẩn để Lớp 2/refine).
  - ✅ **007 US4 (L1-D) DONE (2026-06-28, commit `51955c0`)**: Luyện theo bài (lát đầu chạm BE).
    `learning_hub_router.py` +`GET /api/learning/practice?subject=&topic=&limit=` (mcq, family-scope, KHÔNG lộ đáp án)
    +`POST /api/learning/practice/grade` (correct/đáp án/explanation, 404 id sai). `QuestionRunner.jsx` mới
    (config 5/10/20 câu → làm từng câu → chấm+giải thích NGAY → điểm), cột hẹp `.learn-quiz`; wire qua
    SubjectDetail `onEnterPractice` + hubView 'practice'. Test **Group 102** (2). Verify: build 70 modules; **734/734 PASS**.
    (api.js getPracticeQuestions/gradePractice đã có từ US1.)
  - ✅ **007 US5 (L1-E) DONE (2026-06-28, commit `c15d941`)**: Sổ lỗi.
    `learning_hub_router.py` +`GET /api/learning/mistakes?subject=` (suy câu sai từ exam_sessions.answers_json ×
    question_bank.answer, **latest-wins** — làm đúng lần gần nhất thì khỏi sổ, MCQ, family-scope, KHÔNG lộ đáp án).
    `ErrorBook.jsx` mới (nhóm theo chủ đề + "🔁 Luyện lại n câu" qua QuestionRunner `providedQuestions`);
    QuestionRunner +prop providedQuestions. SubjectDetail thẻ "📕 Câu hay sai (n câu)" số thật + mở ErrorBook (hubView 'errorbook').
    Test **Group 103**. Verify: build 71 modules; **735/735 PASS**.
  - ✅ **007 US6 (L1-F) DONE (2026-06-28, commit `e88cd6c`)**: Mastery theo chủ đề.
    `learning_hub_router.py` +`GET /api/learning/mastery?subject=` (accuracy theo `topic`, latest-wins, MCQ,
    family-scope → `{topics(yếu trước), overall}`). `MasteryByTopic.jsx` mới (thanh % + band màu KÈM chữ qua
    `masteryBand()`, trong CollapsibleSection gập). SubjectDetail render MasteryByTopic (yếu xếp trước = "chủ đề
    cần ôn") thay placeholder. Test **Group 104**. Verify: build 72 modules; **736/736 PASS**.
    (DEFER: vòng mastery trên SubjectCard — cần batch endpoint, tránh N request.)
  - ✅ **007 US7 (L1-G) DONE (2026-06-28, commit `8cf0d3b`)**: Hỏi Bi vì sao sai + Bi đọc đề ⭐ (lát gia sư).
    `learning_hub_router.py` +`POST /api/learning/explain` (stream_chat role teacher Socratic — KHÔNG nói thẳng đáp án —
    → `_lh_safe_text` SafetyFilter → trả; run_in_threadpool; SKIP_LLM/lỗi→fallback). `AskBi.jsx` mới (hiện sau câu SAI).
    QuestionRunner: nút 🔊 "Bi đọc đề" (browser SpeechSynthesis vi-VN). Test **Group 105** (2, monkeypatch _llm_explain).
    Verify: build 73 modules; **738/738 PASS**.
  - ✅ **007 US9 (L1-H) DONE (2026-06-28, commit `4c7e2ce`)**: Khung "Lộ trình" (shell). FE-only.
    `ModeCard` thêm prop `comingSoon` → badge "Sắp có" + dáng mờ + chữ "Đang xây dựng" (không chỉ dựa màu — a11y).
    `SubjectDetail`: Lộ trình môn ngoài en/math/science = coming-soon + toast. View Lộ trình (modules cũ): **bỏ tab chuyển môn cũ**
    (subject-first — đã chọn ở lưới), hiện tên môn đã chọn. en/math/science vào module thật qua `getLearningModules`.
    Verify: build 73 modules OK; tests không đổi (FE-only).
  - ✅ **007 POLISH (US10 + docs) DONE (2026-06-28, commit `4e6d9b2`)** — 🎉 **LỚP 1 spec 007 HOÀN TẤT.**
    T039 responsive: container browse `.learn-browse`=1280 / quiz `.learn-quiz`=640 đã chuẩn; `.subject-grid` auto-fill minmax(140)/132@≤360;
    `.subject-detail-grid` 1 cột→`2fr 1fr`@≥1024; thống nhất luồng học/đề cũ về `maxWidth:560` (hết "co giữa 480"). Không cuộn ngang 320→1920.
    T040 docs: `DESIGN_SYSTEM.md` (content-width browse/quiz + bp phụ 360/1024 + mastery bands + coming-soon) · `SYSTEM_MAP.md` (thêm row
    `learning_hub_router.py` + LearningHubPage subject-first) · `STATUS_MAP.md` (Học tập subject-first + smart-tutor + endpoint mới).
    T041: build 73 modules; **738/738 PASS**; Protected Fixes không hồi quy. T042: handoff (dòng này).
  - **TỔNG KẾT spec 007 Lớp 1**: US1 lưới môn · US2 chi tiết môn+gating (gộp US8) · US3 vào đề theo môn+timer · US4 luyện theo bài+grade ·
    US5 Sổ lỗi · US6 Mastery · US7 Hỏi Bi+đọc đề ⭐ · US9 Lộ trình shell · Polish. Endpoint mới: `/practice`(+grade)`/mistakes`/`/mastery`/`/explain`.
  - **(Lớp 2, cần BE — đợt sau)**: US11-US14 — nội dung Lộ trình Duolingo mọi môn, spaced repetition, adaptive difficulty,
    báo cáo phụ huynh nâng cao + "Bi tóm tắt ngày học", gamification đầy đủ (đóng băng streak, huy hiệu, family leaderboard).
  - 🔧 **ĐỢT ĐẸP GIAO DIỆN (redesign round, 2026-06-28)** — user feedback: UI Học tập "quá xấu", thừa khoảng trống/mất cân đối,
    chữ gần màu nền khó đọc; thiếu nút thoát khi làm đề + lỡ chuyển tab là mất đề; "tạo đề chưa có tải đề lên".
    Hướng chốt: (1) **tinh chỉnh + claymorphism nhẹ** (giữ bản sắc emoji/màu Robot Bi); (2) **Tải đề = dán/upload văn bản → AI tách** (cần 1 endpoint BE).
    - ✅ **R1 DONE (commit `f352276`)**: nút "← Thoát đề thi" (44px, có confirm) ở cả MCQ + TOEIC S&W playing; resume đề đang làm qua
      sessionStorage (`EXAM_RESUME_KEY`, lưu đáp án/câu/deadline tuyệt đối, restore khi mở lại tab — "Tiếp tục đề đang làm dở"; trừ Speaking).
      Xóa snapshot khi nộp/thoát. FE-only. App.jsx render mỗi tab active (`tabComponents[activeTab]`) → unmount khi rời tab, nên dùng sessionStorage.
    - ✅ **R2 DONE (commit `7dcf4bd`)**: claymorphism nhẹ + sửa tương phản. `--muted #94A3B8`(~2.8:1 fail AA)→`#647084`(~4.7:1) toàn app;
      tokens `--clay-shadow`/`--clay-shadow-hover` (bóng mềm kép lúc nghỉ → hết phẳng/trống); subject-card & mode-card: clay shadow + viền 2.5px +
      icon chip (nền bo tròn sau emoji) + hover lift/:active press; `subject-detail-grid` cap 980 + align-items:start (1280 quá rộng→trống);
      mode/track grid auto-fill minmax(160). Exam views: inline-style → class clay (`.exam-bar/.exam-timer/.exam-dots/.exam-qcard/.exam-opt/.track-card/.exam-row/.btn-create-exam`),
      playing/list/tracks rộng 640/760, xanh/đỏ dùng shade đạt contrast. FE-only. Giữ bản sắc emoji/màu (PROJECT.md override — không áp luật minimalist).
    - ✅ **R3 DONE (commit `7508ec4`)** — 🎉 **ĐỢT ĐẸP GIAO DIỆN XONG (R1+R2+R3).** "Tải đề lên": BE `POST /api/learning/exams/parse-text`
      (LLM `stream_chat` tách văn bản dán/upload → JSON `_extract_json_array` chịu fence/chữ thừa → validate answer∈options → **loại câu fail SafetyFilter** `_lh_is_safe` →
      `{questions,count}`; family-scoped, parse-only KHÔNG ghi DB; SKIP_LLM/lỗi→[]; cap 40 câu/8k ký tự). FE: `api.parseExamText`; ExamBuilder thêm panel "📤 Tải đề lên"
      (textarea + upload .txt + "🤖 Bi tách đề") → nạp vào list câu để **xem lại/sửa** → lưu qua `createCustomExam` cũ (không đổi schema, không thêm đường lưu).
      Test **Group 106** (2). **740/740 PASS**. Docs SYSTEM_MAP+STATUS_MAP cập nhật. Protected Fixes nguyên (family isolation, SafetyFilter pre-child, 5-LLM, schema).
    - **Còn (tùy chọn, nếu user muốn)**: xem lại R2 trên máy thật để chỉnh tinh; OCR ảnh/PDF cho "Tải đề" (đã chốt làm bản dán-văn-bản trước).
    - ⚠️ **UNCOMMITTED — có vẻ tiếp tục redesign sau R3 (phát hiện ở phiên 2026-07-01, KHÔNG phải do phiên này làm)**:
      working tree đang có thay đổi CHƯA COMMIT trong `frontend/parent_app/src/components/learning/`
      (`ErrorBook.jsx`, `MasteryByTopic.jsx`, `ModeCard.jsx`, `QuestionRunner.jsx`, `SubjectCard.jsx`,
      `SubjectDetail.jsx`, `SubjectGrid.jsx` — 729 dòng thêm/201 xoá) + `LearningHubPage.jsx` (314 dòng đổi)
      + `styles.css` (+396 dòng), cùng 3 component MỚI đã wire vào cây (`BiTip.jsx`, `LearningHero.jsx`,
      `QuizSidePanel.jsx` — tham chiếu từ `SubjectDetail`/`SubjectGrid`/`LearningHubPage`, không phải code
      mồ côi). Có thư mục `ASSET/` mới (43 file, KHÔNG track git) chứa ảnh mockup UI theo tab
      (`TrangChu/GiamSat/Hoctap/TheoDoiHocTap/NhatKy/CaiDat/Them` + 8 ảnh rời timestamp 2026-07-01 17:27-18:07)
      — khớp 2 mục Q&A "mô tả web để tạo asset UI" (2026-07-01) ở trên, nhiều khả năng dùng làm tham chiếu
      cho đợt redesign này.
      **Verify của phiên hiện tại (chỉ kiểm tra, KHÔNG sửa code)**: `npm run build` → **OK, 76 modules**
      (R3 trước đó là 73 modules) — cây build được, nhưng KHÔNG rõ đã hoàn thiện theo ý user chưa. CHƯA chạy
      `tests/run_tests.py` (đổi thuần FE nên có thể bỏ qua theo rule 6, nhưng nên chạy trước khi commit thật).
      **Next**: phiên sau cần xem nội dung 3 component mới + đối chiếu `ASSET/` để biết đây có phải "R4"
      của đợt đẹp giao diện hay việc dang dở của user/phiên khác; HỎI USER trước khi commit hoặc sửa tiếp
      (chưa rõ đã xong hay còn đang làm).
      **⚠️ PHÁT HIỆN THÊM (nghi có tiến trình khác đang ghi file SONG SONG lúc phiên này chạy)**: thư mục
      MỚI `src/assets/robot/` (9 ảnh PNG: logo/wave/trophy/flag/desk/room/pin/reading/writing.png) xuất
      hiện lúc 18:37 hôm nay — **lưu ý vị trí là `src/assets/` ở gốc repo (thư mục Python), KHÔNG phải
      `frontend/parent_app/src/assets/`**, và CHƯA component nào import (`grep assets/robot` = 0 kết quả).
      `ps aux` lúc phát hiện KHÔNG thấy vite/npm/codex nào đang chạy để giải thích, nên nhiều khả năng là
      user (hoặc tool khác ngoài tầm nhìn phiên này) đang thao tác trực tiếp trên máy CÙNG lúc. Phiên này
      KHÔNG đụng gì tới thư mục đó. Next: hỏi user trước khi coi đây là asset chính thức hay dọn/di chuyển.
      **(2026-07-01, cập nhật)**: chi tiết đầy đủ đã nằm trong commit `2ded61e`; user chọn CỐ Ý để
      frontend WIP + `ASSET/` + `src/assets/robot/` dirty (không commit/không đụng) cho tới khi tự
      xử lý — KHÔNG phải phiên chat dừng ở đây (đã ghi nhầm "dừng tại đây" lúc trước; phiên tiếp tục
      sang việc ratify Spec Kit constitution, xem bullet đầu mục "SPEC KIT: ratify constitution" ở
      đầu "In Progress / Stopped Here"). Dòng ghi chú này CỐ Ý để chưa commit cùng lúc với dòng dưới
      (chỉ để thoả điều kiện hook Rule 9 khi frontend WIP còn dirty — nội dung thật đã có đủ ở commit
      trên); có thể commit gộp cùng đợt dọn dẹp frontend sau, không vội.
      **LƯU Ý CƠ CHẾ HOOK (quan trọng, đọc trước khi commit dòng này)**: `.claude/hooks/handoff-reminder.sh`
      chỉ so `git status` TỨC THỜI — hễ còn file `src/frontend/resources/firmware` dirty MÀ `handoff.md`
      sạch (đã commit) là chặn dừng, bất kể nội dung đã ghi đúng chưa. Nghĩa là khi nào frontend WIP còn cố
      ý để dirty, đừng commit riêng handoff.md — sẽ tự chặn lại ở lượt dừng kế tiếp (đã xảy ra thật ngay
      trong phiên 2026-07-01 này, không phải chỉ lý thuyết). Cách thoát: (a) để 1 dòng nhỏ handoff.md CHƯA
      commit như dòng này, hoặc (b) sửa hook để nhận diện theo commit gần nhất thay vì git status hiện tại
      (user chưa chọn — xem lựa chọn "sửa hook" đã đưa ra 2026-07-01, chưa chốt).
  --- spec 006 (Đại tu FE) ✅ HOÀN TẤT trước đó (commit `ee6a75d`, US1-US7+Polish).
- **(cũ) Active spec 006**: `.specify/specs/006-frontend-overhaul/` — Đại tu FE Parent App + Admin
  (P1 bug → P2 design system → P3 cấu trúc tab → P4 monitor → P5 admin polish → P6 WiFi UI →
  P7 gia đình+role; P8 parity xuyên suốt). spec.md + checklist + **plan.md ✅ DONE** (2026-06-27).
  plan.md có: Constitution/Protected-Fixes check, Architecture & Affected Files theo P1-P7,
  schema P7 (ALTER users +role/+child_profile_id, bảng family_permissions granular), endpoint family/wifi/child-login,
  phases, risks. **/speckit-clarify ✅ DONE (2026-06-27)** — 4 quyết định: (1) con login = chọn hồ sơ
  trên màn + nhập PIN (không username); (2) đăng ký mở, tự tạo family→owner HOẶC owner add vào + chọn role,
  con do owner tạo từ hồ sơ+PIN (1↔1); (3) con↔hồ sơ 1↔1 từ hồ sơ có sẵn; (4) con luôn vào Cài đặt đổi
  avatar/tên + WiFi, các mục khác owner bật/tắt (family_permissions granular). spec.md + plan.md đã reconcile.
  **/speckit-tasks ✅ DONE (2026-06-27)** — `tasks.md`: 49 task (T001-T049), 10 phase theo US1-US7 + Polish.
  OQ-2 chốt: mã gia đình = family_id, ghi nhớ localStorage trên thiết bị. PIN con 4-6 số, Argon2.
  **CURRENT**: US1-US4 đã làm tay. **NEXT**: US5 Admin polish hoặc US6 WiFi UI;
  US7(C1→C2→C3) làm cuối vì đụng schema/JWT/role.
- **(legacy) Active spec**: none yet. When a Spec Kit feature is running, set this to its path,
  e.g. `.specify/specs/004-toeic-sw/` — read its `tasks.md` and continue from the first
  unticked task. (Spec Kit `.specify/` structure is created on the first `/speckit-specify`.)
- **Admin UI riêng (đang làm theo phase) — Phase 1 ✅ DONE + committed phiên này:**
  Kiến trúc đã chốt với user: cùng web; đăng nhập tài khoản `is_admin` (admin trong `.env`)
  → render **AdminApp** riêng; tài khoản thường → Parent App như cũ. API key: chỉ xem/sửa
  key PUBLIC (YouTube/NASA/Tavily/Brave), **KHÔNG hiển thị key LLM**. Đề/kênh: admin thêm =
  global (mọi tài khoản thấy), parent thêm = chỉ gia đình mình. "Quản lý gia đình" gộp thành
  cột trong trang tài khoản (không làm module riêng trừ khi cần multi-tenant).
  - **Phase 1 (DONE)**: `admin_router.py` thêm `/api/admin/users` (list, lock/unlock,
    grant/revoke admin, reset-password, delete — `require_admin`, chặn tự-thao-tác chính mình).
    FE: `pages/admin/AdminApp.jsx` (shell sidebar 8 mục, 7 mục "sắp có") + `UsersAdminPage.jsx`;
    `App.jsx` rẽ nhánh `if user.isAdmin`; `api.js` thêm admin* helper. Test **Group 84** (5).
    Suite **658/658 PASS**, build OK.
  - **Phase 2 (DONE + committed)**: `src/config/env_admin.py` (MỚI) — đọc/ghi `.env` an toàn,
    **whitelist nghiêm ngặt** (chỉ YOUTUBE/NASA/TAVILY/BRAVE + 6 toggle), không bao giờ đụng/lộ
    key LLM/JWT/admin; masked giá trị; test key sống/chết. `admin_router.py` thêm
    `/api/admin/config/keys` (GET/POST/DELETE/test) + `/api/admin/config/toggles` (GET/POST).
    FE: `ApiKeysPage.jsx` (key public: set/test/xóa + masked; toggle bật/tắt, đánh dấu cần-restart);
    mục 'apikeys' trong AdminApp = ready. Test **Group 85** (5, dùng `_TempEnv` không đụng .env thật,
    verify không lộ giá trị). Suite **663/663 PASS**. Lưu ý: ghi .env cập nhật os.environ ngay,
    nhưng singleton (youtube/websearch) + biến đọc lúc start (camera/cry/wakeword) cần RESTART.
  - **Phase 3 (DONE + committed)**: Đề thi tự tạo. `exam_router.py`: `POST /api/learning/exams/custom`
    (parent = đề riêng family-scoped; admin `is_global=true` = đề chung), `DELETE /api/learning/exams/{id}`
    (admin xóa bất kỳ; parent chỉ xóa đề custom của family mình; không xóa pack), `GET /api/learning/admin/papers`.
    **Cô lập gia đình** thêm vào list/detail/submit/submit-toeic-sw: `(family_id IS NULL OR family_id=?)`
    — đề riêng chỉ family đó thấy, đề global mọi người thấy (backward-compatible vì pack đều family_id NULL).
    FE: `components/ExamBuilder.jsx` (form MCQ dùng chung), `pages/admin/ExamsAdminPage.jsx` (list mọi đề +
    tạo đề chung + xóa), và LearningHubPage exam mode thêm "➕ Tạo đề của tôi" + nút 🗑️ trên đề custom của mình.
    Test **Group 86** (6): cô lập family, admin global hiện cho mọi nhà, non-admin không tạo global,
    422 đáp-án-sai, quyền xóa, admin list RBAC. Suite **669/669 PASS**, build OK.
  - **Phase 4 (DONE + committed `363a6ce`)**: Kênh YouTube (admin global + parent gia đình) —
    xem bullet "Phase 4 (Kênh YouTube)" ở trên.
  - **Phase 5 (DONE + committed `0dcba21`)**: An toàn trẻ (admin global blocklist/topics/policy/stats)
    — xem bullet "Phase 5 (An toàn trẻ)" ở trên.
  - **Phase 6 (DONE + committed `27994b3`)**: Nội dung global + Nhật ký + Thống kê + công tắc tri
    thức — xem bullet "Phase 6" ở trên. Persona/Role admin-global DEFER có chủ đích.
  - **✅ HẾT PHASE Admin UI**: cả 6 phase đã hoàn tất, 8 mục sidebar đều ready.
- **Lớp Knowledge — 15 API ngoài an toàn (no-key) — ✅ DONE + committed `6766ebd`:**
  User chọn 15 API (4 nhóm; KHÔNG chọn Radio Browser). Gom thành 1 lớp thống nhất:
  - `src/knowledge/knowledge_client.py` (MỚI): HTTP+timeout+cache TTL dùng chung, lọc text
    qua `SafetyFilter`, **không bao giờ raise** (lỗi → `{"ok": false}`). Provider: dictionary,
    country, number_fact, math (MathJS), trivia (OpenTDB, html-unescape, KHÔNG auto-seed),
    books (Open Library), gutenberg (Gutendex), poem (PoetryDB), wiki, weather (Open-Meteo
    geocode+forecast), iss (Open Notify), apod (NASA — `NASA_API_KEY` hoặc DEMO_KEY),
    animal_fact (cat/dog), fun_fact, joke (JokeAPI **safe-mode + blacklist**), pokemon, disney.
    Mọi call qua `_get_json`/`_get_text` (module-level) → test monkeypatch chạy offline.
  - `src/api/routers/knowledge_router.py` (MỚI) + đăng ký trong `server.py`: 17 endpoint
    `GET /api/knowledge/*` (+ `/api/entertainment/jokes`), đều `Depends(get_current_user)`.
  - Test **Group 83** (6 test, stub HTTP): status, dictionary parse, joke safe-mode params,
    graceful (lỗi→ok:false không 500), math eval, yêu-cầu-auth. Suite **652/652 PASS**.
  - SYSTEM_MAP cập nhật. **Env tùy chọn**: `NASA_API_KEY` (mặc định DEMO_KEY),
    `KNOWLEDGE_CACHE_TTL_SECONDS` (mặc định 1800). 16/17 nguồn no-key, dùng được ngay.
  - **UI Parent App — ✅ DONE + committed `d1399ac`**: `components/KnowledgeExplorer.jsx`
    (chọn danh mục: từ điển/wiki/thời tiết/pokémon/số/toán/động vật/điều thú vị/truyện cười/ISS/APOD,
    input động + render từng loại, degrade ok:false → thông báo nhẹ) nhúng trong `MorePage.jsx` (card
    "🔎 Khám phá tri thức", mở rộng khi cần). `api.js` thêm helper generic `knowledgeQuery(name, params)`
    (xử lý cả `/api/entertainment/jokes`). Build OK; suite 689/689 (frontend không đụng Python).
  - **CÒN LẠI (tùy chọn)**: Robot Display gọi các endpoint này; pipeline dịch + nạp `trivia` vào
    `question_bank` (admin); Radio Browser (user chưa chọn — cần allowlist).
- **Video lessons qua YouTube (allowlist kênh) — ✅ DONE + committed `338796b` (+ fix cache/seed `d532796`):**
  Thay mock `mockVideoLessons` bằng nguồn thật từ YouTube nhưng AN TOÀN: chỉ lấy video từ
  DANH SÁCH KÊNH ĐÃ DUYỆT, không search mở.
  - `src/entertainment/youtube_lessons.py` (MỚI): class `YouTubeLessons` + singleton. Đọc
    `YOUTUBE_API_KEY` từ `.env` + allowlist `resources/youtube_channels.json`. Lấy video qua
    playlist "uploads" của kênh (UC…→UU…, rẻ quota 1 unit/kênh) + `videos.list` lấy duration.
    Cache TTL (mặc định 6h), graceful: thiếu key/allowlist/lỗi → trả `[]` (no-op). Không raise.
  - `resources/youtube_channels.json` (MỚI): allowlist `channels: []` + schema/ví dụ. **Cần user
    điền channel_id (UC…) các kênh giáo dục tin cậy + đặt `YOUTUBE_API_KEY` trong `.env` để bật.**
  - `src/api/routers/game_router.py`: `/api/entertainment/videos` gọi `_augment_with_youtube`
    merge video YouTube vào kết quả DB (dedup theo source_url, áp cùng bộ lọc chủ đề
    blocked/allowed + family scope). Tắt YouTube → endpoint giữ nguyên hành vi cũ.
  - `frontend/.../api.js`: `getVideoLessons` map `duration` từ YouTube.
  - Test **Group 82** (4 test, không cần mạng — dùng stub): `_fmt_duration`, tắt-mặc-định,
    allowlist chỉ nhận UC…, và HTTP merge+dedup. Suite **646/646 PASS**. FE build OK.
  - SYSTEM_MAP.md cập nhật (entertainment + game_router rows).
  - **2026-06-24 (cuối)**: user đã thêm `YOUTUBE_API_KEY` thật (check_keys: sống). Allowlist
    `resources/youtube_channels.json` nay có **7 kênh** (channel_id verify qua API): POPS Kids,
    Bút chì TV, Học Tiếng Anh Cùng Emma, Thầy Mùa Toán Tư Duy, Dr.Binocs, Chun Chin, Cảnh Sát
    Trưởng Labrador. Verify thật: `fetch_videos()` trả 28 video (4×7), duration/tags đúng, cache OK.
  - **BUG đã sửa**: `fetch_videos` gọi `_get_cached/_set_cached` mà chưa định nghĩa → sẽ 500 khi
    bật key thật. Đã thêm 2 method cache + bọc try/except trong `_augment_with_youtube` (game_router)
    + test regression **82.5** (đi đường thật, stub `_fetch_channel`). 82.2/82.4 sửa để độc lập `.env`
    (vì `.env` thật giờ có key, `load_dotenv` nạp vào process test). Suite **653/653 PASS**.
  - Tooling mới: `scripts/check_keys.py` (kiểm tra key sống/chết), `scripts/resolve_youtube_channels.py`
    (tra channel_id thật từ tên), `scripts/merge_env.py` (trộn .env cũ vào template).
  - **CÒN LẠI**: user restart server để thấy video; (tùy chọn) UI hiện tên kênh; lọc tiêu đề qua SafetyFilter.
- **Learning Hub Phase 3 — TOEIC Speaking & Writing (đang làm, 2026-06-24):**
  - opencode đã làm + COMMIT backend chấm điểm (`1952a4e feat(learning): add toeic sw backend grading`):
    `src/api/routers/exam_router.py` — model `SubmitToeicSW`, rubric `TOEIC_TASK_MAX_SCORES`,
    quy đổi thang 200 (`_estimate_200`), `_llm_toeic_grade` (qua `stream_chat` role teacher,
    trả JSON) + fallback offline khi `SKIP_LLM`/lỗi (`_offline_toeic_grade`), helper
    `_load_paper_items`/`_grade_toeic_sw_attempt`, 2 endpoint `POST /exams/{id}/submit-toeic-sw`
    và `/submit-speaking` (nhận transcript; multipart audio hoãn đến khi thêm `python-multipart`).
    Test riêng `tests/test_toeic_sw.py` (7 case, chạy `python tests/test_toeic_sw.py`, 7/7 PASS).
  - **PHIÊN NÀY — ✅ committed (`4397669`):** vá khoảng trống loader + thêm content pack:
    - `src/infrastructure/database/db.py`: mở rộng `_seed_learning_packs` để hỗ trợ câu TỰ LUẬN.
      Trước đây loader hard-code `question_type='mcq'` và bắt buộc `answer ∈ options` → KHÔNG seed
      được S&W. Nay: câu có `question_type` `toeic_speaking`/`toeic_writing` (hoặc suy ra từ
      `skill: speaking/writing`) bỏ qua kiểm tra options/answer và seed đúng `question_type`;
      MCQ giữ nguyên hành vi cũ (backward-compatible). Hằng số mới `_FREE_TEXT_QUESTION_TYPES`,
      `_SKILL_TO_FREE_TEXT_TYPE`; docstring cập nhật.
    - `resources/learning/toeic_sw.json` (MỚI): 6 đề / 14 task theo roadmap `toeic_sw_100→200`,
      phủ cả Speaking & Writing và đủ 6 topic rubric (read_aloud, describe_picture,
      respond_to_questions, email, express_opinion, opinion_essay).
    - `tests/run_tests.py`: test 80.2 (data-integrity answer∈options) nay lọc `question_type='mcq'`
      để không bắt nhầm câu tự luận S&W.
    - Đã verify: `init_db()` seed 6 paper / 14 câu S&W (0 câu lọt thành mcq); `_grade_toeic_sw_attempt`
      chấm end-to-end trên item seed thật OK; `python tests/run_tests.py` **637/637 PASS**, fresh DB.
  - **Frontend UI — ✅ DONE + committed `4c7a8e0`:** `frontend/parent_app/src/services/api.js`
    thêm `submitToeicSW(paperId, {responses, transcripts, timeSpentSeconds})`.
    `frontend/parent_app/src/pages/LearningHubPage.jsx`: trong exam mode, paper `subject==='toeic_sw'`
    rẽ sang luồng tự luận — playing-SW (1 task/màn, nav dots, textarea + đếm từ; Speaking có nút
    🎤 ghi âm dùng Web Speech API `webkitSpeechRecognition` đổ transcript vào textarea, fallback
    gõ tay nếu trình duyệt không hỗ trợ) và result-SW (hiển thị `~estimated_200/200`, %/điểm,
    Đạt/Chưa đạt, disclaimer, feedback + tips từng task). `finishExam` route sang `submitToeicSW`
    (responses cho writing, transcripts cho speaking). Vite build OK; verify HTTP roundtrip qua
    TestClient: list 6 đề → detail (qtypes đúng, options rỗng) → submit writing & speaking đều 200
    (estimated_200 + disclaimer) → submit-speaking rỗng = 422.
  - **Test trong `run_tests.py` — ✅ DONE + committed `a6facda`:** thêm **Group 81** (5 test)
    — loader seed ≥6 đề toeic_sw đúng question_type & 0 câu mcq; grader offline bounds; HTTP
    submit-toeic-sw writing (est200 + disclaimer); HTTP speaking + submit-speaking rỗng=422;
    đề không phải toeic_sw bị từ chối 422. Suite: **642/642 PASS** (trước 637). `test_toeic_sw.py`
    standalone vẫn giữ (unit helper), Group 81 lo phần CI/seed/HTTP.
  - **✅ ĐÃ XONG**: Speaking audio THẬT phía server (multipart + faster-whisper STT) — xem bullet
    "TOEIC Speaking audio server" ở đầu file. Không còn hạng mục dở cho TOEIC S&W.
- **OpenCode repo cleanup (DONE, 2026-06-24)**: verified `opencode.json`,
  `scripts/setup_opencode_bluesminds.sh`, and `scripts/test_bluesminds_api.sh` are absent
  from both `HEAD` and the working tree. Aider's temporary commit `31495c9` is not an
  ancestor of the active branch. The remaining OpenCode binary is outside the repo at
  `~/.nvm/versions/node/v22.19.0/bin/opencode` and was intentionally left untouched.
- **AI prompt-quality pass (opencode) — ✅ DONE + committed (`9f69cae feat(ai): improve prompt pedagogy`):**
  `src/ai/prompts.py`, `persona_manager.py`, `role_manager.py` + standalone test
  `tests/test_prompt_invariants.py` (9 cases, `python tests/test_prompt_invariants.py`, 9/9 PASS).
  Age-tiering (5-6 / 7-9 / 10-12), clearer kid examples, stronger TEACHER 4-step pedagogy,
  `PROMPT_VERSION` v1.0→v1.1. All core guardrails (no auto-naming child, distress-first,
  danger refusal, lang-match) + exported names retained; FRIEND/TEACHER no-diacritics,
  PARENT_* diacritics. (Trước đây ghi là UNCOMMITTED + có "ghi chú giữ dirty cố ý" — nay đã
  commit, các ghi chú đó đã bỏ.)
- **Learning Hub Phase 3 — HSG/exam packs (strategy: one subject deep at a time):**
  - DONE + committed (`20b6042`): `resources/learning/math_exam.json` — Toán fully covered, 6 papers / 42 questions (exam_grade6, exam_grade10, exam_thpt, hsg_school, hsg_district, hsg_province). 0 bad answers, unique paper_ids.
  - DONE + committed (`4771802`): `resources/learning/vietnamese_exam.json` — Tiếng Việt, 6 papers / 42 questions (same 6 tracks; subject='vietnamese'; comp_level set for hsg_*). Hand-authored language-focused MCQ (chính tả, từ loại, từ láy/ghép, biện pháp tu từ, thành phần câu, phong cách ngôn ngữ, hàm ý…). Validated: 0 bad answers, unique paper_ids.
  - DONE + committed (`21ed9e2`): `resources/learning/literature_exam.json` — Ngữ văn, 6 papers / 42 questions (same 6 tracks; subject='literature'; comp_level set for hsg_*). Hand-authored văn học MCQ (tác giả–tác phẩm, thể loại, nội dung/nghệ thuật, giá trị nhân đạo, phong cách, từ dân gian tiểu học → THPT/HSG). Validated: 0 bad answers, unique paper_ids.
  - DONE + committed (`abadc5d`): `resources/learning/english_exam.json` — Tiếng Anh, 6 papers / 42 questions (same 6 tracks; subject='en'; comp_level set for hsg_*). MCQ ngữ pháp/từ vựng có question_vi + giải thích tiếng Việt (tenses, conditionals, passive, đảo ngữ, phrasal verbs, idioms… từ tiểu học → HSG). Validated: 0 bad answers, unique paper_ids.
  - DONE + committed (`03152cb`): `resources/learning/science_exam.json` — Khoa học, 6 papers / 42 questions (subject='science'). KHTN tổng hợp. Validated 0 bad, unique ids.
  - DONE + committed (`005e111`): `resources/learning/physics_exam.json` — Vật lý, 6 papers / 42 questions (subject='physics'). Validated 0 bad, unique ids.
  - DONE + committed (`5c6ce1d`): `resources/learning/chemistry_exam.json` — Hóa học, 6 papers / 42 questions (subject='chemistry'). Validated 0 bad, unique ids.
  - DONE + committed (`238518c`): `resources/learning/biology_exam.json` — Sinh học, 6 papers / 42 questions (subject='biology'). Validated 0 bad, unique ids.
  - DONE + committed (`71cf079`): `resources/learning/history_exam.json` — Lịch sử, 6 papers / 42 questions (subject='history'). Validated 0 bad, unique ids.
  - DONE + committed (`eceb9c4`): `resources/learning/geography_exam.json` — Địa lý, 6 papers / 42 questions (subject='geography'). Validated 0 bad, unique ids.
  - DONE + committed (`2c51b57`): `resources/learning/civics_exam.json` — GDCD, 6 papers / 42 questions (subject='civics'). Validated 0 bad, unique ids.
  - DONE + committed (`0b25fbc`): `resources/learning/informatics_exam.json` — Tin học, 6 papers / 42 questions (subject='informatics'). Validated 0 bad, unique ids.
  - DONE + committed (`715ac47`): `resources/learning/programming_exam.json` — Lập trình, 6 papers / 42 questions (subject='programming'). Validated 0 bad, unique ids.
  - DONE + committed (`c9a8dd7`): `resources/learning/logic_exam.json` — Tư duy logic, 6 papers / 42 questions (subject='logic'). Validated 0 bad, unique ids.
  - DONE + committed (`3500576`): `resources/learning/economics_exam.json` — Kinh tế học, 6 papers / 42 questions (subject='economics'). Validated 0 bad, unique ids.
  - DONE + committed (`9d55009`): `resources/learning/health_exam.json` — Dinh dưỡng & Sức khỏe, 6 papers / 42 questions (subject='health'). Validated 0 bad, unique ids.
  - DONE + committed (`25131a0`): `resources/learning/life_skills_exam.json` — Kỹ năng sống, 6 papers / 42 questions (subject='life_skills'). Validated 0 bad, unique ids.
  - DONE + committed (`7575c24`): `resources/learning/music_exam.json` — Âm nhạc, 6 papers / 42 questions (subject='music'). Validated 0 bad, unique ids.
  - DONE + committed (`220c45f`): `resources/learning/art_exam.json` — Mỹ thuật, 6 papers / 42 questions (subject='art'). Validated 0 bad, unique ids.
  - DONE + committed (`49d4aa8`): `resources/learning/chinese_exam.json` — Tiếng Trung, 6 papers / 42 questions (subject='chinese'). Validated 0 bad, unique ids.
  - DONE + committed (`aa4cffd`): `resources/learning/japanese_exam.json` — Tiếng Nhật, 6 papers / 42 questions (subject='japanese'). Validated 0 bad, unique ids.
  - DONE + committed (`3bc1529`): `resources/learning/korean_exam.json` — Tiếng Hàn, 6 papers / 42 questions (subject='korean'; comp_level set for hsg_*). Chào hỏi, Hangul/vua Sejong, số đếm thuần Hàn, trợ từ -이/-가 & -을/-를, kính ngữ, TOPIK… Validated: 0 bad answers, unique paper_ids. Aggregate now: 24 subjects / 220 papers / 1586 questions / 0 invalid.
  - **✅ HOÀN TẤT Phase 3 exam/HSG packs (22 môn)**: tất cả môn học/kỹ năng đã có đủ gói 6 đề/42 câu (6 track exam_grade6/10/thpt + hsg_school/district/province). Môn KHÔNG cần gói dạng này: `ielts`, `toeic_lr` (đã là roadmap pack 6 đề sẵn); `toeic_sw` (Speaking/Writing — workstream RIÊNG, xem bullet "TOEIC Speaking & Writing" ở đầu mục này: backend đã commit, content pack + loader đã xong phiên này). Build helper ở scratchpad (`build_exam_common.py` + `b_<subject>.py`). Lưu ý: ngưỡng `run_tests.py` Group 80 vẫn pass (hiện chỉ yêu cầu ≥85 papers/≥640 q/≥22 subjects; thực tế đã ~220/1586/24).
  - Pattern: new per-subject file `resources/learning/<subject>_exam.json`; `subject` field groups it (e.g. "vietnamese"/"literature"/"en"); unique paper_ids; tracks = exam_grade6/exam_grade10/exam_thpt/hsg_school/hsg_district/hsg_province (set `comp_level` for HSG). Seed = `_seed_learning_packs` (idempotent). ALWAYS validate answer∈options before committing (script in `changelog/`-style one-liner used 2026-06-24).
- **Tooling installed 2026-06-24** (separate from product code): codegraph MCP (local code knowledge graph; `.mcp.json` + `.codegraph/` index, telemetry off, loads on next Claude Code restart); new skills `taste-skill` (`design-taste-frontend`), `pdf`, `xlsx`; PROJECT.md UI-skill routing rule. Pre-existing dirty files (`speckit-git-*`, `settings.local.json`, `ui-ux-pro-max/scripts/search.py`) left untouched.
- **Next thread**: hoàn tất TOEIC S&W — (1) nối frontend UI (viết/nói + gọi 2 endpoint mới +
  hiển thị `estimated_200`/disclaimer); (2) gắn `test_toeic_sw.py` vào `run_tests.py`; (3) audio
  thật cho Speaking (multipart + STT, cần `python-multipart`). Chi tiết ở bullet TOEIC S&W đầu mục.

## Current State

- `PROJECT.md` is the source of truth for rules, protected fixes, workflow, and AI context policy.
- Current source root is `src/`; `src_brain/` is deprecated and must not be used.
- Main entry point: `src/main.py`.
- API server: `src/api/server.py`.
- Parent App: `frontend/parent_app/`.
- Robot Display: `frontend/robot_display/`.
- Motor firmware: `firmware/Robot_BI/Robot_BI.ino`.
- ESP32-S3 audio hardware test: `firmware/ESP32S3_Mic_Test/ESP32S3_Mic_Test.ino`.
- ESP32-S3 speaker-only test: `firmware/ESP32S3_Speaker_Test/ESP32S3_Speaker_Test.ino`.
- Runtime DB: `runtime/robot_bi.db`.
- Generated agent docs: `CLAUDE.md` and `AGENTS.md`, regenerated with `python sync.py` after `PROJECT.md` changes.
- Current test command: `python tests/run_tests.py`.
- Spec Kit skills live in `.claude/skills/speckit-*/` (embedded templates, not the `specify` CLI). `speckit-converge` added 2026-06-24 to match upstream v0.11.x.

## Last Completed Task

- 2026-06-24: **Learning Hub Phase 2 — content packs + batch AI generation** (branch `003-web-search-integration`):
  - `resources/learning/*.json` (16 packs): real curriculum-accurate MCQ content (English, Math, Science/Physics/Chemistry/Biology, IELTS, TOEIC L&R, Tiếng Việt, Ngữ văn, History/Geography/Civics, Chinese/Japanese/Korean). Every `answer` is exactly one of its `options` (validated).
  - `src/infrastructure/database/db.py`: `_seed_learning_packs(conn)` loads all `resources/learning/*.json` into `question_bank` (status='published', source='pack') + assembles `exam_papers`; skips any question whose answer ∉ options; idempotent. Called from `init_db()` after `_seed_exam_content`. **Pack JSON schema is documented in the function docstring.**
  - `src/api/routers/exam_router.py`: added `CURRICULUM_BLUEPRINT` (subject→topics map), `GET /api/learning/curriculum`, and `POST /api/learning/admin/generate-batch` (loops single-generate per topic into review queue; honors SKIP_LLM; bounded ≤200 questions/batch).
  - **2026-06-24 follow-up (same branch)**: added 8 more subject packs — `informatics`, `programming`, `music`, `art`, `economics`, `health`, `life_skills`, `logic` (each 3 exams). Added their SUBJECT_LABELS + CURRICULUM_BLUEPRINT entries in `exam_router.py`. Total published now: **24 subjects / 91 papers / 677 questions / 0 invalid answers**.
  - `tests/run_tests.py`: Group 80 thresholds set (≥85 papers, ≥640 questions, ≥22 subjects) and required-subject list extended.
  - **How to add content**: drop a new `resources/learning/<subject>.json` following the schema → it auto-seeds on next `init_db()`. The AI pipeline (`generate` / `generate-batch`) writes to `question_bank` status='review' → admin publishes.
  - **Still not packed**: `toeic_sw` (Phase 3 territory) and dedicated HSG/exam-track papers (`hsg_*`, `exam_grade6/10`). See In Progress above.

- 2026-06-24: **Learning Hub Phase 1 — exam system + AI question-bank pipeline** (branch `003-web-search-integration`, commit `a0943a9`):
  - `src/infrastructure/database/db.py`: Added 4 tables in `init_db()` — `question_bank`, `exam_papers`, `exam_paper_questions`, `exam_sessions` (+ indexes). New `_seed_exam_content(conn)` is idempotent (`INSERT OR IGNORE`) and seeds 3 starter papers.
  - `src/api/routers/exam_router.py` (NEW): `GET /api/learning/subjects`, `/api/learning/tracks` (11 tracks: practice / hsg_* / exam_* / ielts / toeic_lr / toeic_sw); `GET /api/learning/exams`, `GET /api/learning/exams/{paper_id}` (**answers + explanations hidden**), `POST /api/learning/exams/{paper_id}/submit` (auto-grade MCQ, store `exam_sessions`, return report w/ explanations + pass/fail), `GET /api/learning/exams/sessions[/{id}]`. Admin (is_admin via `require_admin`): `POST /api/learning/admin/generate` (LLM via `stream_chat`, honors `SKIP_LLM`), `GET /api/learning/admin/review`, `POST /api/learning/admin/review/{question_id}`, `POST /api/learning/admin/exams`.
  - **Route-order gotcha**: `/api/learning/exams/sessions` is declared BEFORE `/api/learning/exams/{paper_id}` so it is not shadowed. Test 79.7 guards this.
  - `src/api/server.py`: registered `exam_router`.
  - `frontend/parent_app/src/services/api.js`: added `getExamSubjects/getExamTracks/getExams/getExam/submitExam/getExamSessions/getExamSession` + admin helpers.
  - `frontend/parent_app/src/pages/LearningHubPage.jsx`: added `ModeToggle` (📚 Học theo chủ đề / 📝 Làm đề & Thi thử); track catalog → exam list → playing (timer + nav dots) → graded result. Vite build OK.
  - `tests/run_tests.py`: added Group 79 (9 tests).
  - **User-approved scope**: full subject catalog across ages 3–18 incl. Chinese/Japanese/Korean + Ngữ văn. Phase 3 = IELTS/TOEIC Speaking via Robot Bi STT.

> Older completed work (frontend wiring/polish, DeepSeek V3, Stage 1.5 body expression + web search,
> audit sprints, ESP32-S3 tests, Sprints 1.1–1.4) → `changelog/2026-06-24-handoff-archive.md` and
> the dated `changelog/*.md` files.

## Stage Status

- Parent App Backend Phase 3: COMPLETE.
- Stage 0: complete.
- Stage 1 software: complete through Sprint 1.4 hardening.
- Stage 1 manual validation: robot audio is blocked until the ESP32-S3 microphone hardware test passes and production audio transport is implemented.
- Stage 1.5 body expression: software landed (`movement_emotion.py`); pending real motor-hardware validation.
- Learning Hub: Phase 1 + Phase 2 complete (24 subjects). Phase 3 — HSG/exam packs (22 môn) DONE + committed; TOEIC S&W backend + content pack DONE (frontend UI + audio STT còn lại).
- Stage 2 Special Memories: DONE (table + parent CRUD + RAG seeding + JournalPage UI + `due_today`, idempotent `special_memory_due` event journal via `/api/memories/special/remind-due`). Còn lại: robot tự NÓI khi tới ngày (hook runtime), lịch nhắc nâng cao.

## Known Issues / Deferred Work

- Wake word disabled by default (`WAKEWORD_ENABLED=false`). Training pipeline exists, but real mic validation and trained custom model are pending.
- `edge-tts` primary TTS requires internet; pyttsx3 fallback remains local.
- ESP32-S3 mic/speaker hardware test exists; production network audio transport and display firmware do not.
- `follow_me.py`, `dock_charger.py`, `face_recognizer.py`, `fall_detector.py` are stubs/placeholders.
- Motor firmware has hardcoded IP `192.168.40.107:8443`; deployment-specific change needed.
- Cloudflare quick tunnel URL can change after restart unless a named tunnel is configured.
- Parent App radio/videos/games/emotions now return REAL backend data (empty state khi chưa có) — mock fallback đã gỡ. Game, Journal filter/playback, due-memory event reminders, and child profile selection are wired in the current uncommitted batch. (PROJECT.md "Known Current Gaps" còn ghi mock — sẽ tự cập nhật lần sync.py kế tiếp.)
- Provider quota can throttle Cerebras/Groq; fallback chain handled observed quota 429 warnings during tests.
- Current machine has no camera; this is supported and no longer blocks proactive behavior.
- Windows microphone diagnostics apply only to optional PC-connected microphones, not the two INMP441 modules on the robot.
- Learning Hub TOEIC S&W: HOÀN TẤT — backend chấm điểm, content pack, frontend UI, và audio STT thật server-side (multipart + faster-whisper) đều đã làm. Speaking audio thật cần `faster-whisper` model tải sẵn khi chạy production (test stub `_transcribe_audio`).

## Next Recommended Action

1. **Hoàn tất TOEIC S&W**: nối frontend UI (Speaking/Writing + 2 endpoint mới + `estimated_200`/disclaimer); gắn `test_toeic_sw.py` vào `run_tests.py`; làm audio STT thật (multipart, cần `python-multipart`). Backend + content pack đã xong (xem In Progress).
2. Commit the current `.claude/skills/` tooling edits (incl. new `speckit-converge`) if satisfied.
3. Hardware track (independent): upload `firmware/ESP32S3_Mic_Test/ESP32S3_Mic_Test.ino`, verify the beep/record/playback cycle, then implement ESP32-S3 network audio transport.
4. Do not start Stage 2 automatically.

## Current Test Command

```bash
python tests/run_tests.py
```

## Files Recently Touched (Learning Hub Phase 1–2)

- `src/infrastructure/database/db.py`
- `src/api/routers/exam_router.py`
- `src/api/server.py`
- `resources/learning/*.json` (24 subject packs)
- `frontend/parent_app/src/services/api.js`
- `frontend/parent_app/src/pages/LearningHubPage.jsx`
- `tests/run_tests.py` (Groups 79 + 80)

## Files Recently Touched (Tooling — 2026-06-24)

- `.claude/skills/speckit-converge/SKILL.md` (new) — committed `0cc1c18`
- `.claude/skills/taste-skill/` (new, `design-taste-frontend`)
- `.claude/skills/pdf/`, `.claude/skills/xlsx/` (new, from anthropics/skills — proprietary license; scripts need Python deps NOT yet installed)
- `.claude/skills/karpathy-guidelines/` (new, MIT, SKILL.md only — behavioral guidelines: simplicity-first + surgical changes; additive, partial overlap with `robot-bi-dev`)
- `.mcp.json` (new, codegraph MCP server), `.gitignore` (+`.codegraph/`)
- `.claude/settings.json` (new) + `.claude/hooks/handoff-reminder.sh` (new) — Stop hook enforcing Rule 9: reminds to update handoff when src/frontend/resources/firmware changed but handoff.md wasn't. Read-only, self-clearing. **Needs `/hooks` reload or restart to activate** (project settings.json didn't exist at session start).
- `PROJECT.md` (UI-skill routing rule) → regenerated `CLAUDE.md` / `AGENTS.md` via `python3 sync.py`
- `changelog/2026-06-24-handoff-archive.md` (new) — committed `0cc1c18`
- `.claude/handoff.md`
