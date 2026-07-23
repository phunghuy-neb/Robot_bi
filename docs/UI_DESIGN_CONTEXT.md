# UI_DESIGN_CONTEXT.md — Robot Bi Parent App

> Khảo sát & lập tài liệu — KHÔNG sửa code trong đợt này.
> Phạm vi: `frontend/parent_app/` (Parent App). AdminApp (`/quan-tri`) được khảo sát vì nó sống trong
> cùng repo/route table, nhưng theo `PROJECT.md` nó **GIỮ NGUYÊN**, không nằm trong phạm vi rebuild.
> Robot Display (`frontend/robot_display/`) **ngoài phạm vi** tài liệu này.
>
> ⚠ **Cập nhật 2026-07-23** (đảo ngược 2026-07-22): `frontend/parent_app/` **quay lại làm Parent App
> chính thức**; `frontend/parent_v2/` là tham chiếu thiết kế. File này là **bản kiểm kê hiện trạng
> code `parent_app`** (contract API, component, màn nào mock/thật, API mồ côi). Nhưng **mọi mô tả
> token và bố cục dưới đây là hiện trạng code, KHÔNG phải luật thiết kế hiện hành**: luật hiện hành
> (5 tab, 1 breakpoint 1024, container 1440px, `auto-fit`, FAB tròn, font theo bề mặt) nằm ở
> `docs/DESIGN_SPEC.md` + `docs/UI_LAYOUT.md` — code phải dựng lại dần theo đó.

## ⚠ Bối cảnh quan trọng trước khi đọc tiếp

Khảo sát này đọc **bản Parent App sau đợt đập-đi-xây-lại (Pha 1→4)**, không phải baseline cũ trên
`main`. Đợt redesign đó **nay đã được commit**. Vì vậy:

- Mục 9 (đề xuất sitemap) mô tả sitemap **ĐÃ được thiết kế lại một lần** — không đề xuất lại từ đầu,
  chỉ nêu phần còn lệch dựa trên chức năng thật.
- Mục 7 (đánh giá) chấm điểm bản DS v2 mới, không phải bản admin-dashboard cũ.

---

## 1. Mục tiêu sản phẩm và nhóm người dùng

**Robot Bi** là robot gia sư AI cho trẻ 3–18 tuổi (mở rộng từ 5–12, chốt 2026-07-06), chạy chủ yếu
trên PC/laptop Windows của gia đình, có thể gắn thêm phần cứng robot vật lý (tuỳ chọn). Sản phẩm
giải quyết 3 vấn đề chính:

1. **Học tập cá nhân hoá** — trò chuyện AI + luyện đề theo môn, theo lộ trình, theo tốc độ của từng bé.
2. **An toàn khi trẻ tương tác với AI** — SafetyFilter chạy post-LLM/pre-TTS, age-filter fail-closed,
   family isolation ở mọi tầng dữ liệu.
3. **Giám sát & đồng hành từ xa cho phụ huynh** — xem con đang làm gì, nói chuyện qua robot, nhận
   cảnh báo, theo dõi tiến độ học tập mà không cần ngồi cạnh con.

**3 nhóm người dùng** (role trong bảng `users.role`: `owner` / `parent` / `child`, cộng cờ
`is_admin` tách biệt):

| Nhóm | Vào bằng | Parent App phục vụ gì |
|---|---|---|
| Phụ huynh (`owner`/`parent`) | username + password | Gần như toàn bộ app: Trang chủ, Giám sát, Theo dõi, Nhật ký, Nhiệm vụ, Cách học, Nhịp sinh hoạt, Gia đình, Bạn bè, Tài khoản & gói, Cài đặt. `owner` có thêm quyền quản lý thành viên/quyền hạn mà `parent` thường không có (xem mục 3). |
| Trẻ em (`child`) | mã gia đình → chọn hồ sơ → PIN | Mặc định chỉ **Học tập** + **Khám phá** (`child: true` trong `nav.js`). Các màn khác chỉ hiện nếu phụ huynh bật cờ `family_permissions.child_can_*` tương ứng (Giám sát/Nhật ký) — mặc định **TẮT** (fail-closed). |
| Quản trị viên (`is_admin`, không phải role gia đình) | cùng đăng nhập username/password, cờ `is_admin` riêng | Route `/quan-tri` — layout hoàn toàn tách biệt, **ngoài** `AppShell`, dùng để vận hành toàn nền tảng (nhiều gia đình), không phải "quản lý gia đình mình". |

Bối cảnh sử dụng: robot (nếu có) đặt ở nhà, giao tiếp giọng nói trực tiếp với trẻ; Parent App chạy
trên điện thoại/máy tính bảng/PC của phụ huynh, kết nối cùng mạng hoặc qua Cloudflare Tunnel, để
theo dõi và cấu hình từ xa.

---

## 2. Kiến trúc frontend hiện tại

**Stack** (từ `package.json`):

| | |
|---|---|
| Framework | React 18 + Vite 5 (`type: module`) |
| Router | `react-router-dom` v7 — `BrowserRouter` toàn app + 1 `<Routes>` lồng riêng trong `HocTapPage.jsx` cho `/hoc-tap/*`. `AdminApp` **không dùng router** — chuyển tab bằng `useState` nội bộ, không deep-link được. |
| CSS | Tailwind CSS v4 (`@tailwindcss/vite`), token custom qua `@theme`/`@theme inline` trong `src/styles.css` (249 dòng) |
| Icon | `lucide-react`, lý thuyết chỉ qua 1 wrapper `src/components/Icon.jsx` — **thực tế bị vi phạm ở 17 file** (xem mục 7) |
| Biểu đồ | **Không có thư viện chart.** Mọi biểu đồ (cột tuần học, cảm xúc theo tuần) tự vẽ bằng `<div>`/CSS width%, không Chart.js/Recharts/D3 |
| State management | Không Redux/Zustand. 2 React Context tự viết (`AuthProvider`, `RobotProvider`) + `useState` cục bộ mỗi trang + `localStorage`/`sessionStorage` cho vài mốc (theme, active child, exam resume, family code) |
| Build | `vite build` → `dist/` |

**Đường dẫn thư mục** (`frontend/parent_app/src/`):

```
app/        — App.jsx (route table), AppShell.jsx (layout), nav.js (menu),
              auth.jsx (AuthProvider), robot.jsx (WS), theme.js, activeChild.js
components/ — Icon.jsx, BiFace.jsx, Toast.jsx, ExamBuilder.jsx,
              YouTubeChannelManager.jsx, admin/Toggle.jsx
pages/      — 15 trang top-level + pages/hoctap/* (8 view) + pages/cachhoc/*
              + pages/admin/* (11 trang + admin-legacy.css)
services/   — api.js (~150 hàm gọi backend, 1298 dòng)
ui/         — Joystick.jsx, StateBox.jsx
styles.css  — design token + base layer
```

**Layout**: `AppShell.jsx` dựng 3 breakpoint điều hướng — bottom-nav dính đáy (`<768`), icon-rail
76px (`768–1439`), sidebar đầy 240px (`≥1440`) — cộng topbar (tiêu đề trang + toggle dark mode),
content container **1200px cố định** (không nới theo breakpoint lớn hơn — quyết định 2026-07-09),
FAB "Hỏi Bi" dạng pill ở mọi breakpoint, panel "Thêm" (modal phủ, 1 cột 560px canh giữa, 4 nhóm).

⚠ **`/quan-tri` (AdminApp) đứng NGOÀI cấu trúc này hoàn toàn** — `App.jsx` render nó như route anh
em (sibling) của cụm `AppShell`, không lồng trong `RobotProvider`/`AppShell`. Nó có sidebar riêng
248px, không router con, và bộ CSS riêng (`admin-legacy.css`, xem mục 6).

**Responsive**: breakpoint hệ Robot Bi tự định nghĩa trong `@theme` (không phải mặc định Tailwind):
`xs 360 · sm 480 · md 768 · lg 1024 · xl 1440 · 2xl 1920 · 3xl 2560`. `admin-legacy.css` có breakpoint
riêng, tách biệt (collapse sidebar ở `@media` cuối file).

**Design token hiện có** (nguồn: `src/styles.css`, đối chiếu `docs/DESIGN_SPEC.md`):

- **Màu**: token semantic đổi theo `.dark` — `--bg/--surface/--surface-2/--ink/--ink-2/--muted/--faint/--line`,
  `--brand #6d5fe8` (sắc bão hoà **DUY NHẤT** ngoài khu Học tập), `--ok/--err/--warn/--info` + biến
  thể `-soft`. 5 token `--subj-*` (ngonngu/toankh/xahoi/nangkhieu/kynang) — **chỉ** sống trong khu
  Học tập, làm nền pastel + màu icon, **không bao giờ** làm màu chữ (ghi rõ lý do: dưới ngưỡng AA
  4.5:1). `--bi-face`/`--bi-eye` **không đảo theo theme** (mặt Bi luôn tối ở cả 2 theme — nó là ảnh
  một thiết bị, không phải bề mặt UI).
- **Font**: MỘT họ `Be Vietnam Pro` duy nhất (`--font-display` trỏ về `--font-body`, Baloo 2 đã bỏ
  khỏi CSS, còn sót tên trong vài comment).
- **Thang chữ**: 4 mức cứng `14/16/20/40px`, line-height riêng từng mức (40→1.2 là sàn cứng vì dấu
  tiếng Việt), luật "không quá 1 phần tử cỡ 40/màn".
- **Spacing**: dùng thang Tailwind mặc định nhưng có convention riêng ("tương phản" — trong nhóm
  4–8px, giữa nhóm 32–48px, không đều tăm tắp).
- **Radius**: `rounded-xl`/`rounded-2xl` Tailwind mặc định là chủ đạo, không token riêng.
- **Shadow**: `--shadow-c-sm/md/lg` (mềm, dùng toàn app) + `--shadow-clay` (chỉ mood "playful",
  khu Học tập — hiệu ứng nút 3D kiểu Duolingo).
- **Focus ring**: `outline: 3px solid var(--brand)` đặc (không pha loãng — bản 45% cũ chỉ đạt
  ~1.8–2.1:1, dưới ngưỡng AA 3:1 của WCAG 2.2 Focus Appearance).

⚠ **`admin-legacy.css` (714 dòng) là một bộ token HOÀN TOÀN RIÊNG**, không kế thừa token trên:
`--primary: #6366F1` (khác `--brand #6d5fe8`), `--success/--warning/--danger/--info` riêng,
`--radius-lg/md/sm/modal` riêng, `--side-w: 248px`, gradient riêng (`--grad-primary/--grad-hero/--grad-mint`),
font-size scale riêng (`--font-body/btn/section/heading`). Comment đầu file tự nhận: *"CSS legacy cho
AdminApp (GIU NGUYEN giao dien cu) — tach tu styles.css truoc rebuild... Scope trong `.admin-legacy`
de khong ro ri vao DS v2 moi."* → đây là **2 design system song song trong cùng 1 sản phẩm**, cố ý
theo quyết định dự án, không phải lỗi.

---

## 3. Danh sách toàn bộ màn hình

Ký hiệu người dùng: **P**=phụ huynh (`owner`/`parent`), **O**=chỉ `owner`, **C**=trẻ em (`child`),
**A**=admin (`is_admin`). Trạng thái L/E/Er/Off = Loading/Empty/Error/Offline có xử lý hay không.
Ảnh chụp: `ui-audit/screenshots/<tên>-{desktop-1440x900,mobile-390x844}.png` (48 ảnh, xem mục 10).

### 3a. Xác thực (ngoài AppShell)

| Màn / route | Mục đích | Người dùng | Loading/Empty/Error | Modal | Liên kết |
|---|---|---|---|---|---|
| **Đăng nhập** `/dang-nhap` | Đăng nhập phụ huynh (user/pass) hoặc trẻ em (mã gia đình → chọn hồ sơ → PIN, 3 bước) | Mọi người (chưa đăng nhập) | `busy` + `ErrorBox` per-form; hồ sơ rỗng → thông báo riêng | Không | Sau đăng nhập → `/` (P) hoặc `/hoc-tap` (C) |

### 3b. 4 mục nav chính (trong AppShell)

| Màn / route | Mục đích | Người dùng | Dữ liệu vào | Loading/Empty/Error/Offline | Modal | Liên kết |
|---|---|---|---|---|---|---|
| **Trang chủ** `/` | 1 câu trạng thái + cảnh báo an toàn + việc cần làm + 3 chỉ số + hoạt động gần nhất + lối tắt robot | P (child bị `HomeGate` redirect sang `/hoc-tap`) | **⚠ 100% mock** — `trangchu/mockData.js`, KHÔNG gọi API nào (xem mục 5) | Có đủ 4 trạng thái (loading/empty/offline xử lý bằng fixture, không phải API thật) | Không | `/gia-dinh` (empty state), lối tắt robot (data-driven) |
| **Giám sát** `/giam-sat` | Camera trực tiếp, mic 2 chiều, sự kiện gần đây, joystick điều khiển robot | P luôn; C nếu `child_can_monitor` | `/api/events`, `/api/camera/ticket`, `/api/motor/*`, mic WS `/api/mom/audio` | `StateBox` cho events; state machine riêng cho motor/wifi; camera có `onError` fallback riêng | Không | Không |
| **Học tập** `/hoc-tap/*` | Router con — xem mục 3d | P + C (mặc định, `kid: true`) | — | — | — | — |
| **Theo dõi** `/theo-doi/*` | Tiến độ học từng bé + cả nhà: streak/XP/đề đã làm/mastery/chủ đề yếu | P luôn; C bị chặn (không có `childPerm`) | `/api/education/summary`, `getLearningOverview`, `getExamSessions`, `getGamify`, `getLearningReport`, `requestLearningSummary` | `StateBox` mọi khối | Không | `/cach-hoc` |

### 3c. Bảng "Thêm" — 4 nhóm, 9 màn

**Nhóm "Theo dõi hằng ngày"**

| Màn / route | Mục đích | Người dùng | Loading/Empty/Error | Modal | Liên kết |
|---|---|---|---|---|---|
| **Nhật ký** `/nhat-ky` | 3 tab: hội thoại với Bi (có phát lại giọng), cảm xúc theo tuần (biểu đồ cột chồng), ký ức đặc biệt (sinh nhật/mốc, có nhắc-đến-hạn) | P luôn; C nếu `child_can_journal` | Mỗi tab 1 state machine riêng qua `StateBox` | Không (form thêm ký ức là panel mở rộng, không phải overlay) | Không |
| **Nhiệm vụ & sao** `/nhiem-vu` | Việc nhà hằng ngày đổi sao thưởng; thêm/xoá/đánh dấu xong | Route chặn C (comment trong `App.jsx` ghi rõ IA chưa chốt); nội bộ có sẵn logic `canManage` cho C nhưng không route nào bật nó | `StateBox` cho danh sách; optimistic update có rollback | Không (`window.confirm` khi xoá) | Không |
| **Cách học** `/cach-hoc` | Cấu hình phương pháp học theo từng bé (chế độ/độ dài phiên/tỉ lệ ôn/mastery gate/teach-back) + thư viện phương pháp học kinh điển + lời khuyên từ Bi | P/O — tự chặn C bằng thông báo | `StateBox` cho settings + advice list | Không | Không |

**Nhóm "Robot Bi"**

| Màn / route | Mục đích | Người dùng | Loading/Empty/Error | Modal | Liên kết |
|---|---|---|---|---|---|
| **Nhịp sinh hoạt** `/nhip-sinh-hoat` | 5 chế độ hành vi robot theo khung giờ (Buổi sáng/Giờ học/Giờ chơi/Yên tĩnh/Giờ ngủ) + lịch tự động | Route chặn C; **⚠ 100% mock UI** — mọi nút bấm → toast "chưa hỗ trợ", backend Routine API chưa tồn tại | Không có state machine — mọi hành động gọi `notReady()` | Không | Không |
| **Khám phá** `/kham-pha` | Video học, nhạc/radio, game (Word Quiz/Voice Quiz), truyện kể, tra cứu tri thức an toàn (từ điển/wiki/thời tiết/pokemon/facts/jokes/APOD) | P + C (`kid: true`, `child: true`) | Mỗi khối `StateBox`; rỗng và lỗi mạng **không phân biệt được** (comment tự nhận trong code) | `GameModal` (quiz), overlay đọc truyện | `window.open` ngoài (chỉ P; C bị chặn + toast "nhờ bố mẹ mở giúp") |

**Nhóm "Gia đình"**

| Màn / route | Mục đích | Người dùng | Loading/Empty/Error | Modal | Liên kết |
|---|---|---|---|---|---|
| **Gia đình** `/gia-dinh` | Danh sách thành viên, thêm người lớn, tạo tài khoản con (PIN), bật/tắt 8 cờ `child_can_*` | Route chặn C; trong trang, chỉ **O** thêm/xoá/sửa quyền, **P** thường chỉ xem | `StateBox` toàn trang | Không (`window.confirm` khi xoá) | Không |
| **Bạn bè & tin nhắn** `/ban-be/*` | Kết bạn giữa phụ huynh, chat 1:1, chia sẻ đề tự tạo | Route chặn C hoàn toàn ("con không có social", server 403) | `StateBox` cho list + chat; WS realtime qua `RobotProvider` + poll 10s dự phòng | `SharePicker` (chọn đề để gửi) | Không |

**Nhóm "Tài khoản"**

| Màn / route | Mục đích | Người dùng | Loading/Empty/Error | Modal | Liên kết |
|---|---|---|---|---|---|
| **Tài khoản & gói** `/tai-khoan` | Xem hạn mức gói hiện tại, nâng cấp, thanh toán VietQR (đối soát tay bởi admin) | P/O — tự chặn C | `StateBox` toàn trang | Overlay QR thanh toán, poll trạng thái đơn 10s | Không |
| **Cài đặt** `/cai-dat` | Hồ sơ trẻ (CRUD), giờ hoạt động, giới hạn thời gian + age-filter, WiFi robot, thông báo (placeholder) | P + C (`child: true`, nội dung khác nhau theo role) | Mỗi khối `StateBox` riêng | Không (`window.confirm` khi xoá hồ sơ) | Không |

### 3d. Học tập — router con `/hoc-tap/*`

| Sub-route | View | Mục đích |
|---|---|---|
| `/hoc-tap` (index) | `SubjectGridView` | Lưới môn học theo 5 nhóm + tìm kiếm — "cửa trước" của tab |
| `/hoc-tap/mon/:key` | `SubjectHomeView` | Hub theo môn: 4 thẻ chế độ (Lộ trình/Luyện theo bài/Luyện theo đề [+HSG/chuyển cấp/thi thử]/Sổ lỗi) + bảng mastery theo chủ đề |
| `/hoc-tap/mon/:key/lo-trinh` | `RoadmapView` | Lộ trình từng bước kiểu Duolingo (chỉ có ý nghĩa với 5 môn trong `ROADMAP_SUBJECTS`) |
| `/hoc-tap/mon/:key/luyen-bai` | `PracticeView` | Luyện từng câu, chấm ngay + giải thích; có "Hỏi Bi vì sao", "Con dạy lại Bi" (Feynman), upload câu hỏi (P hoặc C có quyền) |
| `/hoc-tap/mon/:key/so-loi` | `ErrorBookView` | Sổ lỗi — luyện lại câu hay sai, gom theo chủ đề |
| `/hoc-tap/mon/:key/de?che-do=...` | `ExamListView` → `ExamRunner` | Danh sách đề (thường/HSG/chuyển cấp/thi thử) + trình tạo đề (upload PDF/ảnh OCR/dán văn bản) + làm đề có tính giờ, hỗ trợ cả TOEIC Speaking&Writing với ghi âm |

Trước mỗi màn còn có `ChildGate` (không phải route) — bắt chọn "bé nào đang học" nếu tài khoản
phụ huynh có ≥2 hồ sơ con; tài khoản con tự động gắn, không hỏi.

### 3e. Quản trị `/quan-tri` (layout riêng, ngoài AppShell)

11 tab chuyển bằng state nội bộ (không route, refresh luôn về tab đầu): Tài khoản (`UsersAdminPage`),
Khoá API (`ApiKeysPage`), Đề thi (`ExamsAdminPage`), Hàng chờ duyệt đề (`ReviewExamsAdminPage`),
YouTube (`YouTubeAdminPage`), An toàn (`SafetyAdminPage`), Persona mặc định (`PersonaAdminPage`),
Nội dung (`ContentAdminPage`), Nhật ký hệ thống (`LogsAdminPage`), Thống kê (`StatsAdminPage`),
Thanh toán (`BillingAdminPage`). Toàn bộ dùng chung `Toast.jsx` + bộ class `.admin-*` từ
`admin-legacy.css`, **không dùng `StateBox`** (dùng spinner/text thô).

### 3f. Khác

| Màn / route | Mục đích | Người dùng | Ghi chú |
|---|---|---|---|
| **Nhận đề** `/de/:token` | Xem trước + nhận 1 bản copy đề được bạn chia sẻ (link FB/Zalo/Telegram) | P/O — tự chặn C | `StateBox state="empty"` cho link hỏng/hết hạn |
| **404** `path="*"` (trong AppShell) | Trang không tìm thấy — trung thực, không giả dữ liệu | Mọi role đã đăng nhập | Badge tĩnh "Đang xây dựng — đợt rebuild 2026-07" |

---

## 4. Luồng người dùng chính

**Đăng nhập & thiết lập ban đầu** — `/dang-nhap` (tab Phụ huynh hoặc Cho bé, 3 bước cho trẻ: mã
gia đình → chọn hồ sơ → PIN) → `RequireAuth` chờ `checkExistingSession()` → điều hướng theo role
(`homePathFor()`: `owner`/`parent` → `/`, `child` → `/hoc-tap`).

**Kết nối Robot Bi** — cấu hình WiFi robot tại `/cai-dat` (`WifiSection`, chỉ P có form đầy đủ, C chỉ
xem trạng thái); `RobotProvider` mở 1 WebSocket `/ws` (ticket-auth) ngay khi vào `AppShell`, hiển thị
online/offline trong nhiều màn. Hàm `getDeviceConnectionUrl()` (QR kết nối) tồn tại trong `api.js`
nhưng **chưa xác định được UI nào gọi nó** (xem mục 10).

**Xem tổng quan của trẻ** — `/` (Trang chủ, hiện mock-only) → đi sâu vào `/theo-doi` (đa-bé + cả nhà)
hoặc `/giam-sat` (trực tiếp).

**Học tập và luyện đề** — `/hoc-tap` → `ChildGate` chọn bé (nếu >1 hồ sơ) → `SubjectGridView` chọn
môn → `SubjectHomeView` chọn 1 trong 4 chế độ → làm bài → kết quả → quay về hub môn hoặc chọn tiếp.

**Theo dõi hoạt động** — `/theo-doi` xem streak/XP/mastery/chủ đề yếu theo từng bé hoặc cả nhà, có
lối tắt sang `/cach-hoc` để chỉnh phương pháp học khi thấy điểm chưa tốt.

**Xem báo cáo** — `api.js` có `exportReport(fmt, options)` (xuất CSV/PDF) nhưng **không tìm thấy nút
UI nào gọi hàm này** trong toàn bộ khảo sát — cần xác nhận với đội dự án (mục 10).

**Xem camera và bản đồ** — `/giam-sat`: xin ticket 1 lần dùng (`/api/camera/ticket`) → `<img>` stream;
joystick gọi `/api/motor/joystick`. **Không có "bản đồ"** — `getRoomLocation()` trong `api.js` trả
`null` cứng kèm comment `// BLOCKED: no component renders this data yet`; không màn nào render nó.

**Nhận và xử lý cảnh báo** — sự kiện realtime qua WS `/ws` (`RobotProvider`) → hiển thị ở "Sự kiện
gần đây" (`/giam-sat`); Trang chủ có `AlertStrip` (mock hiện tại) làm dải cảnh báo ưu tiên cao nhất
màn hình; sự kiện chạm hạn mức gói bắn `window` event `bi:quota` → toast toàn app.

**Quản lý hồ sơ trẻ và cài đặt** — `/cai-dat` (hồ sơ/giờ hoạt động/an toàn/wifi/thông báo),
`/gia-dinh` (thành viên + 8 cờ `child_can_*` — chỉ **O** sửa được).

---

## 5. Dữ liệu thật và API

`src/services/api.js` (~150 hàm, 1298 dòng) là tầng service duy nhất — mọi trang gọi qua đây, không
trang nào tự `fetch()` (trừ vài chỗ tải blob file cần header — `openUploadedExamFile`,
`exportReport`). `apiFetchResult()` phân biệt rõ 3 loại lỗi (`network`/`http`/`empty`) — xem mục 2
của `.claude/handoff.md` để biết lý do thiết kế (tránh nhầm "mất mạng" thành "chưa có dữ liệu").

**Bảng tổng hợp theo màn** (✅ nối API thật · ⚠ có API thật nhưng 1 phần hardcode/thiếu · ❌ hoàn
toàn mock/placeholder):

| Màn | Trạng thái | Ghi chú |
|---|---|---|
| Trang chủ `/` | **❌ 100% mock** | `trangchu/mockData.js`, comment `TODO: nối apiFetchResult()` ngay trong code. Tài khoản thật luôn fail-closed về `DATA_EMPTY`; chỉ username `test_parent` thấy fixture đầy đủ. |
| Giám sát `/giam-sat` | ✅ | Camera ticket, mic WS, motor, events, wifi status — đều gọi API/WS thật |
| Học tập `/hoc-tap/*` | ✅ (rộng nhất) | Modules/lessons/practice/exams/mistakes/mastery/gamify/method-settings đều wired |
| Theo dõi `/theo-doi` | ✅ | |
| Nhật ký `/nhat-ky` | ✅ | |
| Nhiệm vụ & sao `/nhiem-vu` | ✅ | "Đổi sao lấy thưởng" là card tĩnh, tự nhận "chưa hỗ trợ đổi tự động" |
| Cách học `/cach-hoc` | ✅ | |
| **Nhịp sinh hoạt** `/nhip-sinh-hoat` | **❌ 100% placeholder** | UI đầy đủ nhưng mọi nút → toast; backend "Routine" API chưa tồn tại (comment trỏ `PLAN_BACKEND_V1` mục 5.6–5.8) |
| Khám phá `/kham-pha` | ✅ nhưng rỗng≠lỗi | Video/nhạc/radio/game/truyện đều gọi API thật; game chỉ 2 loại cứng (Word Quiz/Voice Quiz) |
| Gia đình `/gia-dinh` | ✅ | |
| Bạn bè `/ban-be` | ✅ | WS + poll dự phòng |
| Tài khoản & gói `/tai-khoan` | ✅ | VietQR + đối soát tay qua admin |
| Cài đặt `/cai-dat` | ⚠ | Mọi khối trừ "Thông báo" (`ThongBaoSection`, tĩnh "chưa hỗ trợ") và "Bé tự chỉnh" (`BeTuChinhSection`, tĩnh "sắp có") |

**Realtime thật**: WebSocket `/ws` (robot status + event stream, ticket-auth), `/api/mom/audio` (mic
2 chiều, `MediaRecorder`/`AudioContext` + WS binary), camera qua `<img>` poll ticket ngắn hạn.

**API mồ côi / chưa xác nhận có UI gọi**: `getRoomLocation()` (trả `null` cứng, 0 component gọi),
`exportReport()` (0 UI nút tìm thấy), `getDeviceConnectionUrl()` (0 UI tìm thấy — QR kết nối robot).

---

## 6. Component inventory

**Component dùng chung (DS v2, `src/components/` + `src/ui/`)**:

- `Icon.jsx` — wrapper Lucide duy nhất *theo lý thuyết* (registry cố định, `strokeWidth` 1.5/1.75
  theo cỡ). **Bị vi phạm ở 17 file** — xem mục 7.
- `BiFace.jsx` — SVG mặt Bi (màn vuông, chỉ mắt, 5 trạng thái `ngu/thuc/nghe/vui/buon`).
- `StateBox.jsx` — khung loading/error/empty chuẩn DS v2. Dùng khắp Trang chủ/Giám sát/Theo
  dõi/Nhật ký/Nhiệm vụ/Cách học/Khám phá/Gia đình/Bạn bè/Tài khoản/Cài đặt/toàn bộ Học tập.
  **KHÔNG dùng trong AdminApp** (11 trang admin tự viết spinner/text thô).
- `Joystick.jsx` — điều khiển động cơ robot (pointer events, dead-zone, gửi lệnh mỗi 150ms).
- `ExamBuilder.jsx` — form tạo đề đơn giản (paste text/`.txt`), dùng bởi `ExamsAdminPage` (cờ
  `isGlobal`).

**Component riêng từng tính năng**:

- `YouTubeChannelManager.jsx` — CRUD allowlist kênh, tham số hoá qua prop `loadFn/addFn/removeFn` —
  **tái dùng đúng cách** giữa `YouTubeAdminPage` (phạm vi toàn nền tảng) và trang gia đình tự thêm
  kênh (không phải trùng lặp, là 1 pattern tốt).
- `admin/Toggle.jsx` — switch chỉ dùng trong `admin-legacy.css` styling, không chia sẻ với DS v2.
- `pages/hoctap/shared.jsx` — không phải component đơn lẻ mà là module tiện ích cho cả cụm Học tập
  (`SubHeader`, `SpeakButton`, `useSubject()`, `loadSubjects()` cached).

**Component TRÙNG LẶP thật sự (2 chỗ)**:

1. **Toast**: `components/Toast.jsx` (dùng bởi `AdminApp`) và `ToastHost` (định nghĩa **inline**
   ngay trong `app/AppShell.jsx`, dùng cho toàn bộ Parent App còn lại). Cả 2 subscribe cùng
   `registerToast()`/`showToast()` singleton trong `api.js` nhưng là 2 implementation JSX khác nhau
   (markup/class khác nhau: `toast-container notif-banner` kiểu admin-legacy vs `rounded-2xl
   bg-overlay ... shadow-c-lg` kiểu DS v2). Có chủ đích (2 design system khác nhau) nhưng vẫn là
   trùng lặp logic đáng ghi nhận.
2. **Trình tạo đề (exam builder)**: `components/ExamBuilder.jsx` (đơn giản, chỉ paste-text/`.txt`,
   dùng bởi admin) **khác** `ExamBuilderPanel` (định nghĩa nội bộ trong
   `pages/hoctap/ExamListView.jsx`, đầy đủ hơn — upload PDF/ảnh OCR, sửa đề đã có, xem lại file gốc).
   2 luồng tạo đề độc lập, không chia sẻ code, dễ lệch tính năng theo thời gian.

**Asset**:

- 9 ảnh minh hoạ robot: `src/assets/robot/{desk,flag,logo,pin,reading,room,trophy,wave,writing}.png`
  — dùng ở empty state/đăng nhập/ăn mừng theo đúng quyết định "ảnh robot đầy đủ chỉ ở đây".
- `frontend/parent_app/{manifest.json,icon-192.png,icon-512.png,sw.js}` nằm ở **gốc thư mục**, nhưng
  `index.html` trỏ `/static/manifest.json` và `/static/icon-192.png` — **đường dẫn KHÔNG khớp**, có
  thể gây 404 tuỳ cấu hình static serving (xem mục 7).
- `frontend/parent_app/reference-mockups/` — 12 ảnh PNG tham chiếu thiết kế Học tập (không phải
  asset production, không được import ở đâu trong `src/`).
- `frontend/parent_app/Cham_Diem/` — **~130 ảnh chụp màn hình thủ công** (2026-07-06/07), git-tracked,
  không có doc giải thích mục đích còn dùng hay không (mục 10).

---

## 7. Đánh giá giao diện hiện tại

### Điểm tốt

- Bộ token có **luật rõ ràng và được ghi lại bằng comment ngay trong CSS** (1 sắc bão hoà, thang chữ
  4 mức, focus ring đặc đạt AA) — mức chi tiết này hiếm gặp, giảm hẳn "trôi thiết kế" theo thời gian.
- `apiFetchResult()` phân biệt `network`/`http`/`empty` — tránh đúng lỗi kinh điển "coi mất mạng là
  chưa có dữ liệu", đặc biệt quan trọng với sản phẩm giám sát trẻ em (phụ huynh không được tưởng
  nhầm "con đang ngủ yên" trong khi thực ra "robot mất điện").
- `StateBox` được dùng nhất quán trong toàn bộ DS v2 — không phải spinner tuỳ tiện từng trang.
- Layout 3-breakpoint (bottom-nav/icon-rail/sidebar) là pattern điều hướng trưởng thành, ít gặp ở
  app quy mô này.
- `ChildGate` tách rõ "ai đang đăng nhập" khỏi "đang xem dữ liệu học của bé nào" — đúng nhu cầu nhà
  nhiều con, và tự động bỏ qua với tài khoản con (server tự gắn `child_profile_id`).

### Vấn đề, xếp theo mức ưu tiên

**Critical**

- **Trang chủ — màn đầu tiên phụ huynh thấy sau đăng nhập — chạy 100% dữ liệu giả.** Mọi tài khoản
  thật đều fail-closed về `DATA_EMPTY`; chỉ 1 username cụ thể (`test_parent`) thấy giao diện đầy đủ.
  Đây là **mock có chủ đích** (đã ghi trong `.claude/handoff.md`, không phải bug), nhưng vẫn là rủi
  ro cao nhất trong toàn bộ khảo sát nếu bị hiểu nhầm là "đã xong".
- **2 design system song song trong cùng 1 sản phẩm** (`--brand #6d5fe8` của DS v2 vs `--primary
  #6366F1` của `admin-legacy.css`). Đây chính là kiểu "màn giống admin dashboard, chưa phù hợp sản
  phẩm gia đình/EdTech" — nhưng theo quyết định dự án, AdminApp **giữ nguyên có chủ đích**, không
  phải sai sót cần sửa ngay.

**High**

- **PWA gãy do lệch đường dẫn**: `index.html` trỏ `/static/manifest.json` + `/static/icon-192.png`,
  nhưng file thật nằm ở gốc `frontend/parent_app/`. Theo `CALL_SPEC.md` §5.1, "chưa có Web Push ⇒
  chưa mở camera vòng ngoài" — một lỗi đường dẫn nhỏ đang khoá cả một nhánh tính năng (camera cho
  người ngoài gia đình).
- **Luật "chỉ 1 wrapper Icon.jsx" bị vi phạm ở 17/~50 file** (`GiaDinhPage`, `NhanDePage`,
  `DangNhapPage`, `CaiDatPage`, `TheoDoiPage`, `GiamSatPage`, `KhamPhaPage`, `TaiKhoanPage`,
  `NhipSinhHoatPage`, `NhatKyPage`, `BanBePage`, `NhiemVuPage`, `SubjectGridView`, `ExamRunner`,
  `ExamListView`, `shared.jsx`, `CachHocPage`) — import `lucide-react` trực tiếp thay vì qua
  `Icon.jsx`. Luật kiến trúc tồn tại trên giấy nhưng không được cưỡng chế (không lint rule/CI check).
- **Nhịp sinh hoạt hoàn toàn placeholder** — giao diện đầy đủ, tự tin, nhưng mọi hành động đều toast
  "chưa hỗ trợ". Rủi ro: phụ huynh tưởng tính năng đã hoạt động.

**Medium**

- 2 luồng tạo đề độc lập (`ExamBuilder.jsx` vs `ExamBuilderPanel` trong `ExamListView.jsx`) — năng
  lực khác nhau (chỉ 1 bản có upload PDF/OCR), dễ lệch hành vi giữa admin và phụ huynh theo thời gian.
- `getRoomLocation()` là API mồ côi (trả `null` cứng, 0 component gọi) — "bản đồ" trong yêu cầu gốc
  audit này **không tồn tại** trong sản phẩm hiện tại.
- `exportReport()` (xuất báo cáo CSV/PDF) không tìm thấy UI nào gọi trong toàn bộ khảo sát — cần
  xác nhận với đội dự án đây là tính năng dở dang hay đã bị gỡ khỏi UI mà quên xoá khỏi `api.js`.
- 2 implementation Toast song song (mục 6) — chấp nhận được vì có lý do (2 design system), nhưng nên
  ghi chú rõ trong code để người sau không tưởng nhầm là trùng lặp cần dọn.

**Low**

- `reference-mockups/` (12 ảnh) + `Cham_Diem/` (~130 ảnh chụp màn hình) nằm ngay trong thư mục
  source production, tăng dung lượng repo, không có doc giải thích còn cần giữ hay không.
- Vài chỗ còn tên "Baloo 2" trong comment code dù đã đổi hẳn sang Be Vietnam Pro (đã ghi nhận là nợ
  kỹ thuật nhẹ trong `.claude/handoff.md`, không lặp lại chi tiết ở đây).

### Accessibility & Responsive — chỉ đọc code, CHƯA đo bằng công cụ

Đọc code cho thấy các dấu hiệu tích cực: focus trap + trả tiêu điểm ở mọi dialog (`useDialog()` hook
dùng chung trong `AppShell.jsx`), `:focus-visible` đạt AA theo tính toán trong comment, `role`/`aria-*`
được gắn khá đầy đủ ở `StateBox`/dialog/toast. **Không phát hiện vấn đề nghiêm trọng qua đọc code**,
nhưng đây **không thay thế được** việc đo thật bằng công cụ (contrast checker,
`getBoundingClientRect()`) — `.claude/handoff.md` ghi rõ "7 điều kiện dừng — Pha 3 mới chỉ dựng,
chưa đo". 48 ảnh chụp desktop 1440×900 + mobile 390×844 đã lưu ở `ui-audit/screenshots/` để xem
nhanh, nhưng đo AA/breakpoint thật vẫn là việc còn mở.

---

## 8. Ràng buộc khi redesign

**Phải giữ nguyên**:

- Toàn bộ contract API trong `services/api.js` — route path, method, payload shape, JWT/ticket auth
  flow (mã hoá 1-lần cho camera/WS), scoping theo `family_id`, model quyền `child_can_*`.
- Protected Fixes trong `PROJECT.md` chạm tới FE: mom-talk audio behavior, camera delay fix (thread
  riêng), SafetyFilter post-LLM/pre-TTS (BE nhưng ảnh hưởng luồng UI), JWT/refresh/logout flow,
  `require_role` fail-closed, ticket-based camera/WebSocket auth, child PIN input phải
  `type="password"`, không `window.open` ngoài cho role `child`.
- **AdminApp (`/quan-tri`) GIỮ NGUYÊN theo quyết định dự án** — không nằm trong phạm vi rebuild của
  Active Initiative hiện tại. Bất kỳ đề xuất nào đụng tới nó cần hỏi lại trước.
- `react-router-dom`, Tailwind CSS, React 18 — stack đã duyệt, không đổi trừ khi có lệnh rõ ràng.

**Được tự do đổi**: mọi thứ trong cụm route lồng `AppShell` (đã đổi 1 lần ở Pha 1→4, xem
`.claude/handoff.md`) — token, layout, component, animation — miễn giữ route path và hành vi API/quyền.

**Phụ thuộc kỹ thuật đã duyệt** (Active Initiative, `PROJECT.md`): `react-router-dom` (override quyết
định constitution cũ từng cấm router), `pypdf`/`python-docx` (đọc đề, phía BE), OCR ảnh qua Gemini
vision. Không thêm dependency FE mới ngoài danh sách này mà không hỏi.

**Quyết định cần hỏi chủ dự án trước khi làm tiếp**:

1. Trang chủ nối API thật khi nào — hiện là mock có chủ đích, "chờ yêu cầu" theo comment trong code.
2. Fix đường dẫn `manifest.json`/icon (mục 7) có nằm trong scope hiện tại không — nó chặn cả Web
   Push lẫn camera vòng ngoài theo `CALL_SPEC.md`.
3. 2 luồng tạo đề (`ExamBuilder.jsx` vs `ExamBuilderPanel`) có nên hợp nhất, hay giữ tách vì admin
   và phụ huynh có nhu cầu khác nhau thật sự?
4. `reference-mockups/` và `Cham_Diem/` (~140 ảnh) có xoá được khỏi thư mục source không?
5. `exportReport()`/`getDeviceConnectionUrl()`/`getRoomLocation()` — API mồ côi, giữ cho tính năng
   tương lai hay dọn khỏi `api.js`?

---

## 9. Đề xuất sitemap mới

**⚠ Sitemap đã được thiết kế lại một lần** (Pha 1→4, `nav.js` hiện tại phản ánh quyết định
2026-07-09/10) — mục này KHÔNG đề xuất lại từ đầu, chỉ trình bày sitemap hiện tại làm baseline và
nêu các điểm còn lệch dựa trên chức năng thật đang có.

**Sitemap hiện tại** (`app/nav.js`):

```
4 mục chính:  Trang chủ · Giám sát (childPerm) · Học tập (kid,child) · Theo dõi
"Thêm" (mục thứ 5, mở panel — không phải route), 4 nhóm:
  Theo dõi hằng ngày : Nhật ký (childPerm) · Nhiệm vụ & sao · Cách học
  Robot Bi           : Nhịp sinh hoạt · Khám phá (kid,child)
  Gia đình           : Gia đình · Bạn bè & tin nhắn
  Tài khoản          : Tài khoản & gói · Cài đặt (child)
Ngoài menu, route riêng: Quản trị /quan-tri (chỉ is_admin, layout tách biệt hoàn toàn)
```

**Nhận xét dựa trên chức năng thật đang có** (không bịa thêm):

- "Học tập" và "Theo dõi" **đã tách đúng** theo yêu cầu đề bài — Học tập là nơi trẻ làm bài trực
  tiếp, Theo dõi là nơi phụ huynh xem tiến độ tổng hợp. Không cần đổi thêm.
- **Nhiệm vụ & sao** có sẵn logic `canManage` phân biệt theo role (ý đồ cho trẻ tự đánh dấu hoàn
  thành việc nhà), nhưng route hiện chặn hoàn toàn trẻ vào (không `childPerm` nào mở nó, comment
  trong `App.jsx` tự ghi "chưa quyết cho con vào"). Đây là 1 quyết định IA còn treo, không phải lỗi.
- **`/quan-tri`** hiện được xếp cùng "nhóm chức năng phụ huynh" về mặt route table, nhưng bản chất nó
  phục vụ vai trò khác hẳn (vận hành nhiều gia đình, không phải "quản lý tài khoản gia đình mình").
  Về mặt sitemap, nó không thực sự thuộc cây điều hướng Parent App — nó là 1 ứng dụng B2B/vận hành
  ẩn sau cùng URL, đúng như thiết kế hiện tại đã cô lập nó (ngoài `AppShell`, CSS riêng).
- Không phát hiện tính năng thật nào đang tồn tại mà thiếu chỗ đứng trong sitemap hiện tại — 22 route
  (không tính `/quan-tri` và sub-route Học tập) đã bao phủ toàn bộ 150 hàm API trong `services/api.js`
  ngoại trừ 3 API mồ côi đã nêu ở mục 5/7.

---

## 10. Phụ lục

### Cây thư mục rút gọn

```
frontend/parent_app/
├── src/
│   ├── app/            App.jsx, AppShell.jsx, nav.js, auth.jsx, robot.jsx, theme.js, activeChild.js
│   ├── components/     Icon.jsx, BiFace.jsx, Toast.jsx, ExamBuilder.jsx,
│   │                   YouTubeChannelManager.jsx, admin/Toggle.jsx
│   ├── pages/          15 trang top-level + admin/ (11 trang + admin-legacy.css)
│   │   ├── hoctap/      HocTapPage, ChildGate, SubjectGridView, SubjectHomeView, RoadmapView,
│   │   │                PracticeView, ErrorBookView, ExamListView, ExamRunner, shared.jsx, constants.js
│   │   └── cachhoc/      CachHocPage, methods.js
│   ├── services/api.js  ~150 hàm gọi backend
│   ├── ui/               Joystick.jsx, StateBox.jsx
│   ├── assets/robot/     9 ảnh minh hoạ
│   ├── styles.css        token + base layer
│   └── main.jsx
├── manifest.json, icon-192.png, icon-512.png, sw.js   (gốc — index.html trỏ sai path /static/...)
├── reference-mockups/    12 ảnh tham chiếu thiết kế (không import trong src/)
├── Cham_Diem/            ~130 ảnh chụp màn hình thủ công (git-tracked, mục đích chưa rõ)
└── vite.config.js
```

### Bảng route → page → API chính → view con

| Route | Page component | API/WS chính | View/component con |
|---|---|---|---|
| `/dang-nhap` | `DangNhapPage` | `getChildProfilesPublic`, `login`/`childLogin` (qua `auth.jsx`) | `ParentForm`, `ChildForm` |
| `/` | `TrangChuPage` | — (mock) | `AlertStrip`, `ActionStrip`, `Hero`, `StatRow`, `ActivityList`, `RobotColumn`, `EmptyHome` |
| `/giam-sat` | `GiamSatPage` | events, camera ticket, motor, mom-mic WS, wifi | `Joystick` |
| `/hoc-tap/*` | `HocTapPage` | (delegate) | xem bảng 3d |
| `/theo-doi/*` | `TheoDoiPage` | education/summary, learning/overview, exam sessions, gamify, report | — |
| `/nhat-ky` | `NhatKyPage` | conversations, monthly emotions, special memories | `TroChuyenTab`, `CamXucTab`, `KyUcTab` |
| `/nhiem-vu` | `NhiemVuPage` | tasks CRUD + complete | `TaskRow`, `AddTaskForm` |
| `/cach-hoc` | `CachHocPage` | method-settings, method-advice, weekly-coach | `SettingsPanel`, `AdviceList` |
| `/nhip-sinh-hoat` | `NhipSinhHoatPage` | — (placeholder) | — |
| `/kham-pha` | `KhamPhaPage` | videos, radio, music, games, stories, knowledge | `VideoSection`, `MusicRadioSection`, `GamesSection`, `StorySection`, `KnowledgeSection`, `GameModal` |
| `/gia-dinh` | `GiaDinhPage` | family/members, family/permissions | — |
| `/ban-be/*` | `BanBePage` | friends, messages, exam share | `ChatPanel`, `SharePicker` |
| `/tai-khoan` | `TaiKhoanPage` | billing/plan(s), orders | QR payment dialog |
| `/cai-dat` | `CaiDatPage` | children, sleep, time-limits, age-filter, wifi | `HoSoTreSection`, `GioHoatDongSection`, `AnToanSection`, `WifiSection`, `ThongBaoSection`, `BeTuChinhSection` |
| `/de/:token` | `NhanDePage` | exam-share preview/claim | — |
| `/quan-tri` | `AdminApp` | 11 tab, xem mục 3e | 11 trang admin/* |

### File quan trọng cần đọc khi triển khai redesign

`PROJECT.md`, `.claude/handoff.md`, `docs/DESIGN_SPEC.md`, `docs/UI_LAYOUT.md`, `docs/CALL_SPEC.md`,
`src/app/{App,AppShell,nav,auth,theme,activeChild,robot}.jsx`, `src/services/api.js`, `src/styles.css`.

### Những thông tin KHÔNG xác định chắc chắn trong đợt khảo sát này

- **`exportReport()`** (`api.js`) — không tìm thấy UI nào gọi trong toàn bộ 2 lượt khảo sát song
  song (mọi trang trong `src/pages/`). Có thể là tính năng dở dang, hoặc UI đã bị gỡ nhưng hàm quên
  xoá — cần hỏi lại đội dự án.
- **`getDeviceConnectionUrl()`** (QR kết nối robot) — tương tự, không tìm thấy UI gọi.
- **Mục đích thật của `Cham_Diem/`** (~130 ảnh chụp màn hình 2026-07-06/07) — không có doc giải
  thích, tên thư mục gợi ý "chấm điểm" (review) nhưng không rõ còn cần giữ trong source hay không.
- **Kết quả đo AA/contrast/responsive thật** — chỉ đọc code + xem ảnh chụp tĩnh, KHÔNG đo bằng công
  cụ (contrast checker, `getBoundingClientRect()` tại 375/768/1024/1366×768/1920). 7 điều kiện dừng
  trong `.claude/handoff.md` vẫn đang mở, đợt khảo sát này không đóng được điều kiện nào trong đó.
- **Phạm vi đầy đủ của việc vi phạm luật `Icon.jsx`** — đã đếm được 17 file qua `grep`, nhưng chưa
  xác nhận từng import có thực sự cần thiết (icon chưa có trong registry của `Icon.jsx`) hay chỉ là
  thói quen code không tuân luật.

---

## Lệnh đã chạy trong đợt khảo sát này

```bash
# Kiểm tra FE/BE local đang chạy (đã có sẵn từ phiên trước, không khởi động mới)
curl -sS -I http://127.0.0.1:5173
curl -k -sS https://127.0.0.1:8443/health

# Chụp 48 ảnh (22 route × 2 breakpoint) qua Chrome headless (CDP, cổng 9223) + mock fetch
# trong-trình-duyệt (KHÔNG ghi vào backend thật) — script: /tmp/robot_bi_ui_review.mjs
node /tmp/robot_bi_ui_review.mjs
# → "captured 48 screenshots" tại ui-audit/screenshots/
```

Không có lệnh nào sửa code, sửa dữ liệu thật, hoặc chạy hành động nguy hiểm. Toàn bộ dữ liệu hiển thị
trong ảnh chụp là dữ liệu demo được chèn qua `window.fetch` override trong chính script chụp ảnh, chỉ
tồn tại trong phiên trình duyệt headless tạm thời — không ghi vào `runtime/robot_bi.db`.
