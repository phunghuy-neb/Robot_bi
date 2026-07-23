# DESIGN_SPEC.md — Đặc tả thiết kế Parent App Robot Bi

> Cập nhật: 2026-07-22 (đồng bộ quyết định phiên thiết kế 2026-07-22)
> **Đây là nguồn sự thật về thiết kế parent shell. UI lệch so với file này được coi là bug.**
> Wireframe + số đo từng màn: `docs/UI_LAYOUT.md`. Mô hình gọi + camera: `docs/CALL_SPEC.md`.
> Bố cục + màu nhóm môn của khu Học tập: `docs/LEARNING_SPACE.md`.
>
> **Phạm vi: parent shell = `frontend/parent_app/`** (React + Vite, app chính thức lại từ 2026-07-23).
> `frontend/parent_v2/` là tham chiếu thiết kế (không phát triển thêm, không xoá). Bảng token bên dưới
> mô tả bộ token đã chốt; phần "đã có trong code" phản ánh `parent_app/src/styles.css` — code phải
> được dựng lại dần theo bộ token này.

Stack: React 18 + Vite 5 + **Tailwind CSS v4** (token khai báo trong `src/styles.css` bằng
`:root`/`.dark` + `@theme inline`, **không có tailwind.config.js**), react-router-dom v7, lucide-react.
Cấm hex cứng trong JSX — component chỉ dùng class Tailwind map từ semantic token.

### Font — hai họ, chia theo BỀ MẶT (2026-07-22)

| Bề mặt | Font |
|---|---|
| Parent shell (`parent_app`) | **Be Vietnam Pro** |
| Learning Space (bé) | **Baloo 2** |
| Robot display | **Baloo 2** |

**Ranh giới theo BỀ MẶT, không theo thành phần.** Trong parent shell dùng Be Vietnam Pro cho
mọi thứ, kể cả nội dung nói về con. Cấm trộn font theo từng component — đó chính là lý do luật
cũ từng khoá một họ duy nhất.

**Việc phát sinh:** không còn — `parent_app` (parent shell chính thức) đã dùng **Be Vietnam Pro**,
đúng luật. (`parent_v2` — nay chỉ là tham chiếu thiết kế — dùng Baloo 2, không còn liên quan.)

Type scale giữ nguyên: 14 / 16 / 20 / 40px. Không đổi.

---

## 1. Theme & Màu

### Nguyên tắc

- Bề mặt học tập/của bé mặc định **light theme** (nền sáng). Dark là tùy chọn phụ — đã có sẵn
  trong code qua class `.dark` trên `<html>`, token semantic tự đổi giá trị.
- **Tím `#6D5FE8` là SẮC MÀU BÃO HOÀ DUY NHẤT của app** (2026-07-09). Mọi màu bão hoà khác phải
  có lý do sống còn (an toàn, ngữ nghĩa trạng thái) — không trang trí.
- **Trang chủ tối đa 2 sắc màu bão hoà** (2026-07-09) — điều kiện dừng số 5.
- **Đỏ chỉ dùng cho nút `DỪNG` và cảnh báo an toàn. Không nơi nào khác** (2026-07-09).
- Semantic: done = xanh lá, in-progress/chú ý = vàng. **Luôn kèm icon/chữ, không bao giờ chỉ dựa
  màu** (band mastery, badge trạng thái luôn có text).

### Token thật (light / dark)

| Token | Light | Dark | Dùng |
|---|---|---|---|
| `--bg` | `#F7F7FB` | `#121320` | Nền trang — trắng ngả lavender rất nhạt |
| `--surface` | `#FFFFFF` | `#1A1B2A` | Nền thẻ (card) |
| `--surface-2` | `#F1F1F8` | `#222438` | Khối lồng trong card |
| `--overlay` | `#FFFFFF` | `#2B2D45` | Modal/dropdown |
| `--ink` | `#1E1E2E` | `#ECECF6` | Chữ chính |
| `--ink-2` | `#3F3F54` | `#C6C7DA` | Chữ phụ đậm |
| `--muted` | `#64647E` | `#9C9DB6` | Chữ phụ |
| `--faint` | `#8A8AA3` | `#787A96` | Chữ mờ/label |
| `--line` / `--line-2` | `#E4E4EF` / `#D4D4E4` | `#2C2E48` / `#3A3C5C` | Viền mảnh / viền đậm |
| `--brand` | `#6D5FE8` | `#8B7CF2` | **Brand tím Bi** |
| `--brand-strong` | `#5947D1` | `#ADA0F7` | Hover/pressed |
| `--ok` / `--ok-soft` | `#16A34A` / `#DCFCE7` | `#4ADE80` / `#123524` | Done / thành công |
| `--warn` / `--warn-soft` | `#F59E0B` / `#FEF3C7` | `#FBBF24` / `#3A2C0E` | In-progress / chú ý |
| `--err` / `--err-soft` | `#DC2626` / `#FEE2E2` | `#F87171` / `#3D1515` | CHỈ nút DỪNG + cảnh báo an toàn (2026-07-09) |
| `--info` / `--info-soft` | `#0EA5E9` / `#E0F2FE` | `#38BDF8` / `#12314A` | Thông tin |
| `--color-star` | `#FFC400` | `#FFC400` | Sao thưởng |

Thang brand đầy đủ (primitive cố định trong code): `b-50 #F1EFFE` → `b-100 #E4E0FD` → `b-200 #CCC5FB`
→ `b-300 #ADA0F7` → `b-400 #8B7CF2` → `b-500 #6D5FE8` → `b-600 #5947D1` → `b-700 #4838AC`
→ `b-800 #392D85` → `b-900 #2B2263`.

### Màu nhóm môn — KHÔNG thuộc parent shell

Nhóm token `--subj-*` đã **chuyển sang `docs/LEARNING_SPACE.md`** (2026-07-22). Học tập giờ là
shell độc lập, nên màu nhóm môn không còn là token của parent shell.

Parent shell giữ: tím `#6D5FE8` là sắc bão hoà duy nhất; đỏ chỉ dành cho nút DỪNG và cảnh báo
an toàn.

### Nút chính

- Nút `pri` = **brand phẳng** (`--brand`, chữ `--on-brand`) — theo code. ✓ Đã chốt 2026-07-07,
  không đổi.

### Ví dụ đúng/sai

- ✅ Badge "Hoàn thành" = nền `--ok-soft` + chữ tối + icon check.
- ❌ Chấm tròn xanh lá đứng một mình để báo "done" (màu là tín hiệu duy nhất).
- ❌ `style={{color:'#6d5fe8'}}` trong JSX — phải dùng class token (`text-brand`).

---

## 2. Thẻ & Độ nổi

### Nguyên tắc — thẻ là NGOẠI LỆ, không phải mặc định (2026-07-09)

Một khối chỉ được là **thẻ** khi thoả cả ba: **(1) bấm được**, **(2) là vật rời sắp xếp lại
được**, **(3) nổi lên trên nội dung**. KHÔNG là thẻ: nhóm chỉ số, tiêu đề khu, danh sách hàng,
biểu đồ.

- Bo góc thẻ **16px** (mood playful được lên 20px).
- Shadow mềm khuếch tán, **không bóng đen gắt**. Dark mode: shadow tăng alpha ~0.4–0.55 hoặc thay
  bằng viền + thang surface.
- **Trên nền tối, độ nổi = nền thẻ sáng hơn nền trang + viền mảnh (`--line`), KHÔNG dựa drop-shadow.**
  Code đã đúng tinh thần: dark elevation đi bằng thang surface `#121320 → #1A1B2A → #222438 → #2B2D45`.

### Token shadow thật (light)

| Token | Giá trị | Dùng |
|---|---|---|
| `--shadow-c-sm` | `0 1px 2px rgba(30,30,46,.06)` | Hover nhẹ, chip |
| `--shadow-c-md` | `0 4px 12px rgba(30,30,46,.08)` | Thẻ nổi (khi đúng là thẻ) |
| `--shadow-c-lg` | `0 12px 32px rgba(30,30,46,.12)` | Modal, popover |
| `--shadow-clay` | `0 4px 0 var(--clay-color)` (`rgba(72,56,172,.85)`) | Chỉ nút mood playful |

> ✓ Đã chốt 2026-07-07 (không đổi): shadow ink trung tính `rgba(30,30,46,.08)`.

### Hover

- Thẻ tương tác được: `translateY(-2px)` + shadow lên một nấc (`md` → `lg`) **(chưa có utility
  trong code — thêm class dùng chung `.card-lift`)**. Chỉ áp cho thẻ bấm được — khối thuần hiển thị
  không hover-lift (tránh báo hiệu sai khả năng click).
- Transition chỉ trên `transform` + `box-shadow`, ~150–200ms ease-out.

---

## 3. Icon (tóm tắt — hệ thống đầy đủ ở mục 13)

- **Một bộ duy nhất: Lucide outline** (lucide-react). KHÔNG trộn bộ khác, KHÔNG biến thể filled.
- `strokeWidth: 1.5` ở cỡ 20–24px, `1.75` ở cỡ 16–18px (2026-07-09 — thay mặc định stroke 2px).
- **KHÔNG mua bộ icon 3D ở giai đoạn này.** (Icon môn học thuộc Learning Space — xem
  `docs/LEARNING_SPACE.md`.)
- **Emoji bị xoá khỏi TẦNG DỮ LIỆU** (2026-07-09 — chưa có trong code): cột `emoji` trong
  `MODULE_META`, `learning_items`, `LESSONS` đổi thành cột `icon` chứa tên Lucide. GIỮ emoji trong
  NỘI DUNG bài học (🐘 trên flashcard là nội dung, không phải giao diện).
- Mascot Bi & logo: xem mục 14 (đã quyết — không còn "nguồn quyết sau").

---

## 4. Typography

Font theo BỀ MẶT — bảng ở đầu file. Parent shell: **Be Vietnam Pro**.

### Thang chữ

| Cỡ | line-height | Vai trò |
|---|---|---|
| **40** | **1.2 — SÀN CỨNG** (để dấu tiếng Việt ế ữ ộ ằ không bị cắt; cấm 1.1) | Tiêu đề trang / lời chào — **không đếm cứng, không bắt buộc**. Màn không có phần tử cỡ 40 là hợp lệ. |
| 20 | 1.4 | Câu phụ, tiêu đề khu |
| 16 | 1.6 | Body — mobile không nhỏ hơn 16 |
| 14 | 1.5 | Nhãn, meta, chú thích |

- **Cỡ chữ KHÔNG co giãn theo màn**: type scale cố định ở mọi bề rộng. **Cấm** `clamp()`/`vw` cho
  `font-size`. Màn to hơn → lề rộng ra, chữ giữ nguyên.
- Tối đa **4 mức chữ mỗi màn** (thang trên là toàn bộ kho).
- Số liệu dùng `tabular-nums` (utility `.tabular` có sẵn trong code).
- **Nhãn KPI được xuống 2 dòng, `min-height` cố định** để mọi KPI cùng hàng cùng chiều cao.
- Nhãn phụ (vd "12 đề") phải **nhỏ VÀ mờ hơn tên chính rõ rệt**: 14px + màu `--muted`/`--faint` —
  không bao giờ cùng cỡ-cùng-màu với tên chính.

### Spacing (gộp từ bảng token v2)

- Thang spacing bội số 4: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64`.
- **Khoảng cách phải TƯƠNG PHẢN** (2026-07-09): trong nhóm 4–8px, giữa nhóm 32–48px.
  Khoảng cách đều nhau là nguyên nhân cơ học của cảm giác "trống trải".
- Gap giữa khối: `clamp(12px, 2vw, 24px)` (xem mục 5).

---

## 5. Responsive & Lưới (2026-07-22)

### Breakpoint — MỘT mốc duy nhất

```
< 1024px   →  BỐ CỤC DỌC   — thanh tab dưới đáy
≥ 1024px   →  BỐ CỤC NGANG — sidebar trái 240px
```

Chỉ **1 breakpoint** trong toàn bộ parent shell. **Cấm thêm breakpoint thứ hai.**

### Bảng giá trị

| Thành phần | Giá trị | Ghi chú |
|---|---|---|
| Breakpoint | `1024px` | duy nhất |
| `max-width` nội dung | **`1440px`** | |
| Sidebar | `240px` cố định | từ 1024 |
| Padding trang | `clamp(16px, 3vw, 40px)` | |
| Gap giữa khối | `clamp(12px, 2vw, 24px)` | |
| Icon | `clamp(28px, 3vw, 40px)` | |
| Thẻ trạng thái con | `minmax(300px, 1fr)` + `auto-fit` | |
| Thẻ hành động | `minmax(180px, 1fr)` + `auto-fit` | |
| Hẹp nhất hỗ trợ | `320px` | |

**Cấm đóng cứng px** cho icon / gap / padding.

### Lưới — dùng `auto-fit`

`grid-template-columns: repeat(auto-fit, minmax(Npx, 1fr))` cho các hàng thẻ. **Cấm `auto-fill`.**

> Luật lưới cũ đã BỎ (2026-07-22): số cột tường minh theo breakpoint · trần thẻ `max-width 380px`
> · khe cố định `16px` · "hàng cuối không lẻ 1 thẻ" · "bốn màn chính không có lưới thẻ nào".
> Lý do: mâu thuẫn cơ học với `auto-fit` (thẻ cố ý giãn theo `1fr`, gap cố ý co giãn theo `clamp`).

### Chống "mobile kéo giãn"

Bố cục desktop phải reflow **cả bên trong từng thẻ**, không chỉ đổi số cột ngoài cùng. Nội dung
trong thẻ trải theo hàng ngang, không chồng dọc kiểu mobile.

Kiểm chứng: che sidebar, nếu vùng nội dung trông như trang điện thoại phóng to → sai.

Không để khoảng trắng thừa hai bên ở màn thường (~1080p). Lề chỉ xuất hiện khi vượt `max-width`.

### Nguyên tắc chung

- Dùng `dvh` thay `vh`; `env(safe-area-inset-bottom)` cho thanh tab; **không cuộn ngang ở mọi cỡ**.
- Vùng đọc chữ dài: **600–700px** (~65–75 ký tự/dòng).

### Luật nội dung theo màn

- Cùng một tập thông tin trên mọi cỡ màn — **chỉ đổi cách bày**, không đổi lượng thông tin.
- Được phép: desktop hiện sẵn thứ mobile giấu sau "Xem thêm".
- Không được phép: thêm thông tin mới chỉ vì desktop có chỗ.
- **Phép thử**: "nếu sản phẩm chỉ có mobile, có nhét khối này không?" — không → bỏ.

---

## 6. Điều hướng (IA)

- **5 tab, giống hệt nhau trên mọi màn và mọi cỡ**: Trang chủ / Giám sát / **Báo cáo** /
  **Liên lạc** / Thêm. Sidebar desktop KHÔNG hiện nhiều mục hơn — cùng đúng 5 tab.
  **5 tab là trần cứng** — thanh tab điện thoại không chịu được tab thứ 6.
  "Báo cáo" đổi tên từ "Theo dõi"; **route giữ `/theo-doi`**, chỉ đổi nhãn hiển thị.
- **"Học tập" KHÔNG còn là tab** (2026-07-22): trở thành **shell/mode độc lập**, vào bằng nút
  **"Chế độ học cho bé"** đặt ở vị trí nổi bật, tách khỏi nhóm 5 tab. Spec riêng:
  `docs/LEARNING_SPACE.md`.
- Nhóm **"Thêm"**: QUẢN LÝ (Gia đình & Quyền · Robot · Cài đặt · Gói & Tài khoản) · KHÁC
  (Trợ giúp · Về Robot Bi · Đăng xuất); thẻ tài khoản đặt cuối. Danh sách đầy đủ + bốn mục
  chưa định vị: `docs/UI_LAYOUT.md` mục 5.
- Mỗi màn xếp theo **việc chính** của nó (bố cục chi tiết: mục 11 + `docs/UI_LAYOUT.md`):
  - Trang chủ = liếc nhanh, thuần thông tin; Giám sát = camera là nhân vật chính;
  - Báo cáo = đếm + trích dẫn; Liên lạc = gọi/nhắn qua robot; Thêm = menu một cột hẹp.
- Luôn hiện "đang ở đâu": mục nav active = **viên nền brand-tint + nhãn đậm** (không đổi icon sang
  filled) + breadcrumb cho trang sâu.
- Điều hướng bằng react-router-dom, URL thật tiếng Việt không dấu (`/hoc-tap`, `/giam-sat`,
  `/theo-doi`…) — F5/Back/deep-link phải hoạt động. Tab của tài khoản con lọc theo role +
  `family_permissions` (server-side là gate thật — Protected Fixes trong PROJECT.md).
- **Ba trục người dùng độc lập**: trình độ nội dung theo NGƯỜI HỌC (3–18 tuổi) ·
  role `child` / `member` / `owner` · mood giao diện `playful` / `gọn` theo NGƯỜI XEM.
  Mood mặc định: người học ≤10 → playful, ≥11 → gọn; phụ huynh ghi đè được.
  **`member` KHÔNG phải `parent`**: không thấy Giám sát (nav còn **4 mục trên tổng 5**), không đọc
  Nhật ký của người khác, không sửa cờ `child_can_*`. Mặt nạ quyền **bằng cờ, không bằng route**.
  Bộ chọn người học chỉ hiện khi có >1 người học.

---

## 7. Trợ lý Bi (chat ngữ cảnh)

- Bi có mặt ở mọi màn nội dung dưới dạng **FAB HÌNH TRÒN, chỉ icon, không chữ** — ở MỌI breakpoint
  (2026-07-22). Lý do đổi từ pill: pill chiếm nhiều chiều ngang, che nội dung bên dưới.
  Không có khung chat ghim cạnh nào — chỉ FAB, bấm mở sheet/khung nổi rồi đóng lại.
- FAB đặt góc dưới PHẢI, trên thanh tab, tôn trọng safe-area. **Riêng màn Giám sát: FAB nằm góc
  TRÁI** để không đứng gần nút `DỪNG`.
- Khi bé đang làm bài: **FAB bị GỠ KHỎI DOM** — không phải `opacity:0`, không phải `display:none`.
  Nộp bài / hết giờ mới gắn lại.
- Nhãn theo ngữ cảnh trở thành **`aria-label` / tooltip** (2026-07-22): nút chỉ-icon **bắt buộc**
  có tên khả truy cập theo WCAG, nên bảng nhãn cũ thành tên khả truy cập chứ không phải chữ hiển thị:

| Màn | `aria-label` |
|---|---|
| Trang chủ | "Hỏi Bi về hôm nay" |
| Hub học tập | "Hỏi Bi nên học gì" |
| Trang môn | "Hỏi Bi cách học" |
| Màn setup luyện/đề | "Hỏi Bi nên chọn cấu hình nào" |
| **TRONG lúc làm bài** | **Gỡ khỏi DOM** |
| Sau khi nộp / hết giờ | Gắn lại: "Hỏi Bi cách giải" |

- Nguyên tắc bất biến: **Bi giúp HỌC, không giúp QUA BÀI** — khóa lúc làm, mở lúc chữa.
  (Hành vi chưa có trong code.)

---

## 8. Chuyển động

- Micro-interaction: thẻ hover nhấc nhẹ (mục 2); chuyển trang fade/slide nhẹ; **đang tải dùng
  skeleton** (không màn trắng rồi nhảy nội dung).
- **Mọi animation chỉ dùng `transform` + `opacity`** — không animate layout/width/height/top,
  không hiệu ứng vẽ 3D thời gian thực, không confetti lớn (xem mục 14: Bi cỡ lớn ăn mừng = KHÔNG).
- Bọc trong `@media (prefers-reduced-motion: no-preference)`. Code đã có lưới an toàn toàn cục
  trong `styles.css` (`prefers-reduced-motion: reduce` → `animation: none; transition: none`) —
  animation mới vẫn phải viết theo hướng no-preference, không dựa mãi vào lưới `!important` này.
- Animation nhẹ, chậm, **không chớp nhanh** (không nhấp nháy >3 lần/giây).
- Mood `gọn`: animation tối thiểu. Mood `playful`: được khích lệ nhiều hơn — nhưng vẫn trong luật
  transform+opacity ở trên. (Mood theo NGƯỜI XEM — mục 6, không theo màn.)

---

## 9. Empty state & Tiến độ

- Trạng thái rỗng **có chủ đích**: avatar Bi + một câu mời gọi ấm áp + **đúng 1 nút hành động**.
  KHÔNG để số 0 lạnh, không khoảng trắng trơ, không kẹt spinner vô hạn. Placeholder trung thực
  "chưa hỗ trợ" cho phần chưa có backend.
  - ✅ "Bi chưa thấy đề nào ở đây. Tải đề đầu tiên lên nhé!" + nút "Tải đề lên".
  - ❌ "0 đề" giữa trang trắng.
- **Lỗi mạng KHÔNG được đội lốt trạng thái rỗng** (2026-07-09): mất mạng → số liệu cũ mờ đi + ghi
  giờ ("số liệu của 14:02"), tuyệt đối không đổi thành "chưa có dữ liệu". (Nợ hiện trạng: `apiFetch`
  đang nuốt lỗi mạng — ghi ở handoff, sửa trong đợt code.)
- **Không con số nào được hiện ra mà thiếu nguồn**, trừ khi có ghi chú trung thực bên dưới
  ("42 phút · chưa tính giờ học với robot") (2026-07-09). Component nhận `child_id` + `source`
  ngay cả khi hôm nay là hằng số — thiết kế trước, dữ liệu sau.
- Cân nhắc **dữ liệu mẫu cho tài khoản mới** (gắn nhãn rõ là mẫu) **(quyết khi làm onboarding)**.
- Cảm giác tiến độ: khối **"Tiếp tục học"** ở đầu trang môn; streak; huy hiệu; thanh %/vòng tiến độ.
  Động lực nghiêng **"tiến bộ/làm chủ"** hơn "đua điểm" — band mastery giữ 4 bậc + luôn màu + chữ:
  <60 "Cần cố gắng" · 60–79 "Khá" · 80–89 "Thạo" (sky soft) · ≥90 "Làm chủ" (xanh soft).
- **Band mastery `<60%` = `var(--muted)` — ĐÃ CHỐT 2026-07-10.** KHÔNG phải `var(--err)`.
  **Điểm thấp không phải lỗi.** Cùng lý do streak có "ngày băng": sản phẩm này **không trừng phạt**.
  `--err` chỉ dành cho `DỪNG` và cảnh báo an toàn — không nơi nào khác trong app (mục 1).

---

## 10. An toàn trẻ em

- **Không phơi dữ liệu nhạy cảm của bé** ra UI ngoài vùng đã phân quyền (family isolation +
  `family_permissions` server-side là bất biến — PROJECT.md Protected Fixes).
- Số liệu kèm **ngữ cảnh** ("đúng 8/10, hơn hôm qua 2 câu") thay vì số trần.
- **Vùng chạm ≥ 44×44px** (mục tiêu 48px) — đã là quy ước nút (`min-height 44px`).
- Tương phản chữ đạt **WCAG AA — LUẬT bắt buộc, đo bằng công cụ** (điều kiện dừng số 6). Chữ cảnh
  báo/nhãn nhỏ **KHÔNG được dùng `--warn` (#F59E0B) làm màu chữ trên nền trắng** (lỗi P0 audit UI
  2026-07-06 từng bắt ~1.93:1). Bắt buộc một trong hai: **(a)** nền `--warn-soft` + chữ tối ≥4.5:1,
  hoặc **(b)** `--warn` chỉ cho icon/viền, chữ dùng `--ink`. Áp cho mọi text cảnh báo ở light theme.
- Luật tương tự cho semantic khác ở cỡ chữ nhỏ trên nền trắng (`--ok`, `--info`, `--err`):
  ưu tiên biến `-soft` làm nền + chữ tối, không dùng màu semantic trần làm màu chữ nhỏ.
- Focus ring có sẵn trong code: `outline: 3px solid color-mix(in srgb, var(--brand) 45%, transparent)`,
  offset 2px — không được tắt.
- Child role không mở web ngoài out-of-flow (không `window.open` external — Protected Fix V04).

---

## 11. Bố cục theo màn (2026-07-22)

Wireframe + số đo đầy đủ: `docs/UI_LAYOUT.md`.

- **Trang chủ**: **thuần hiển thị thông tin, KHÔNG chứa nút hành động** — ngoại lệ duy nhất là
  khối cảnh báo (Mở camera / Đã xử lý). Thứ tự: lời chào → [khối cảnh báo nếu có] → thẻ trạng thái
  các con (`auto-fit`) → Vị trí robot (placeholder "Sắp có") + Nhắc nhở hôm nay. Khối cảnh báo
  xếp chồng kiểu iPhone: **3 hay 10 cảnh báo phải chiếm CÙNG chiều cao**; 0 cảnh báo → không
  chiếm chỗ.
- **Giám sát**: **camera là nhân vật chính**. Một con tại một thời điểm (segmented control).
  ≥1024: cột trái ~2/3 khung camera 16:10 + hàng nút; cột phải ~1/3 "Hoạt động gần đây".
  Nút: Tạm dừng · Nghe · Nói · Chụp ảnh · cụm 4 phím di chuyển · Về dock.
  **KHÔNG có nút gọi video** — gọi đã chuyển sang tab Liên lạc.
- **Báo cáo**: nguyên tắc **"Bi được ĐẾM và TRÍCH DẪN, không được ĐOÁN"**. Ba khối cố định:
  Học tập → Dấu hiệu cảm xúc ghi nhận được (danh sách, **không biểu đồ, không điểm số**) →
  Nhịp sinh hoạt. Dòng miễn trừ bắt buộc ở cuối trang.
- **Liên lạc**: ≥1024 ba cột (sidebar | danh sách liên lạc | khung trò chuyện). Quyền nhắn tin
  **mặc định TẮT cho mọi bé** (fail-closed). Dòng bắt buộc: *"Tin nhắn hiển thị trên màn hình
  [tên robot]"*.
- **Thêm**: một cột hẹp canh giữa. QUẢN LÝ (Gia đình & Quyền · Robot · Cài đặt · Gói & Tài khoản)
  · KHÁC (Trợ giúp · Về Robot Bi · Đăng xuất); thẻ tài khoản cuối.
- **Chi tiết từng con** (mở từ thẻ con ở Trang chủ): nơi chứa mọi thứ đã cắt khỏi Trang chủ.
  **Màn này ĐƯỢC PHÉP có nút hành động.**

---

## 12. Khung app & luật cuộn (2026-07-22)

- **Khung nav 2 hình thái** (mục 5): thanh tab dính đáy `<1024` · sidebar trái `240px` `≥1024`.
  Cùng 5 tab ở cả hai hình thái. Một breakpoint duy nhất.
- **Container nội dung `max-width: 1440px`**, canh giữa; bề rộng dư đi ra lề ngoài.
- **Cuộn theo màn** (bảng đầy đủ: `docs/UI_LAYOUT.md` mục 0.3): Trang chủ và Giám sát nhắm vừa
  1 màn ở ≥1024; Báo cáo được phép cuộn; Liên lạc chỉ cuộn TRONG khung tin nhắn; Thêm cuộn nếu dài.
  **Cấm tuyệt đối** `overflow: hidden` để chặn cuộn và `100vh` (dùng `100dvh`).
  Nhắm "vừa 1 màn" phải chừa đệm ~5–10% chiều cao; giữ `overflow-y: auto` làm van an toàn.
- **Khoảng cách tương phản**: trong nhóm 4–8px, giữa nhóm 32–48px (mục 4).
- Bi FAB tròn: mọi màn, góc phải; riêng Giám sát góc trái (mục 7).

### Quy ước component (gộp từ bảng token v2)

- Nút: biến thể `pri` (brand phẳng) / `sec` / `ghost`; mood playful thêm biến thể `kid`
  (clay `--shadow-clay`). `min-height 44px`.
- Toast: singleton, một toast một lúc, tự tắt, không chồng.
- Date picker / số liệu ngày giờ: định dạng vi-VN.

### Quy ước code FE (gộp từ bảng token v2)

- `src/services/api.js` là **lớp gọi API duy nhất** — page/component không tự `fetch`.
- Đặt tên: component PascalCase, route kebab-case tiếng Việt không dấu.
- Deploy phải fallback deep-link về `index.html` (react-router).
- `npm run build` phải PASS trước khi giao.

---

## 13. Hệ thống icon (2026-07-09)

- **Lucide outline duy nhất.** `strokeWidth: 1.5` ở 20–24px, `1.75` ở 16–18px.
- **Cỡ icon = cỡ chữ + 4** (chữ 16 → icon 20). Luôn `currentColor`. Căn bằng flex center,
  không theo baseline. **Một icon mỗi hàng** — không xếp chuỗi icon trang trí.
- Trạng thái active (nav, tab): **viên nền + độ đậm nhãn** — KHÔNG đổi sang biến thể `-filled`.
- **Nav 5 tab dùng icon thường, cùng một bộ Lucide** (2026-07-22). Luật cũ "tab Giám sát dùng SVG
  mặt Bi" đã bỏ.
- Cỡ icon trong khung app: `clamp(28px, 3vw, 40px)` — cấm đóng cứng px (mục 5).
- **Nút `DỪNG` không có icon** — chỉ hình bát giác + chữ.
- **KHÔNG mua bộ icon 3D lúc này.** Icon môn học thuộc Learning Space — `docs/LEARNING_SPACE.md`.
- **Emoji**: xoá khỏi tầng dữ liệu (cột `emoji` → `icon` tên Lucide trong `MODULE_META`,
  `learning_items`, `LESSONS`); giữ trong nội dung bài học (flashcard).

---

## 14. Mascot Bi (2026-07-09)

- **Mặt Bi = màn hình VUÔNG tỉ lệ 1:1** (phần cứng không mua được màn tròn). Không vòng tròn,
  không ăng-ten, không thân.
- **Không có miệng.** Mọi trạng thái là **3 tham số của cùng một đôi mắt**: chiều cao / độ cong /
  độ nghiêng. **5 trạng thái**: ngủ · thức · nghe · vui · buồn.
- **Trên robot**: mắt sáng trên nền đen. **Màn tối = Bi ngủ = camera không chạy.** KHÔNG có LED
  riêng — màn hình chính là đèn báo. (Chi tiết camera 3 trạng thái: `docs/CALL_SPEC.md`.)
- **Trong app**: ô vuông bo góc = ảnh của cái màn thật. **Avatar 32px được phép xuất hiện mọi
  nơi** kể cả cạnh cảnh báo. **Bi cỡ lớn đang ăn mừng thì KHÔNG.**
- **Logo = mặt Bi ở mức đơn giản nhất.**
- Animation mascot chỉ `transform` + `opacity`, bọc `prefers-reduced-motion` (mục 8).
- **Màu mắt Bi: TRẮNG `#FFFFFF` trên nền tối — ĐÃ CHỐT 2026-07-10** (token `--bi-eye: #FFFFFF`).

### 14.1. Luật `--bi-face` KHÔNG đảo theo theme (chốt 2026-07-10)

> **`--bi-face` KHÔNG đảo theo theme. Mặt Bi luôn tối, ở cả light lẫn dark.**
> Nó là ảnh của một **thiết bị**, không phải một bề mặt UI. **`--bi-eye` luôn trắng.**

Hệ quả thi công: `--bi-face` **không được** khai báo là `var(--ink)` — làm thế thì `.dark` lật nó
sáng lên. Nó phải là **giá trị tối cố định** (`#1E1E2E`) trong `:root`, và **cố ý vắng mặt** trong
khối `.dark`. `--bi-eye` cũng vậy: `#FFFFFF` cố định, không có bản dark. Mọi bề mặt UI khác đảo
theo theme như thường — riêng khuôn mặt Bi thì không, vì cái màn hình thật của robot không đổi
màu khi phụ huynh bật dark mode.
- KHÔNG thuê designer vẽ thân robot ở giai đoạn này. 9 PNG mascot hiện có trong code coi là
  placeholder cho tới khi có SVG mặt Bi theo mục này.

---

## Bảng "Token cần khóa"

### Đã có trong code (`src/styles.css`) — coi là khóa

| Nhóm | Token | Giá trị |
|---|---|---|
| Brand | `--brand` light/dark | `#6D5FE8` / `#8B7CF2` + thang b-50…b-900 |
| Nền/chữ | `--bg` `--surface` `--surface-2` `--overlay` `--ink` `--ink-2` `--muted` `--faint` `--line` `--line-2` | xem mục 1 |
| Semantic | `--ok` `--warn` `--err` `--info` + biến `-soft` | xem mục 1 (đỏ: chỉ DỪNG + an toàn) |
| Sao thưởng | `--color-star` | `#FFC400` |
| Shadow | `--shadow-c-sm/md/lg`, `--shadow-clay` | xem mục 2 |
| Breakpoint | xs→3xl | 360/480/768/1024/1440/1920/2560 |
| Base | body 16px/1.6, focus ring 3px brand 45%, reduced-motion kill-switch | có sẵn |
| Utility | `.kid-surface`, `.tabular` | có sẵn |

### Cần đổi/thêm khi implement (quyết định 2026-07-09)

| Token/utility | Giá trị |
|---|---|
| Font | Theo BỀ MẶT: parent shell Be Vietnam Pro · Learning Space + robot display Baloo 2 (bảng đầu file) |
| Thang chữ | 14/16/20/40 + line-height 1.5/1.6/1.4/1.2 (mục 4); **cấm `clamp()`/`vw` cho `font-size`** |
| Brand soft | `--brand-soft: #ECE9FD` |
| Mặt Bi | `--bi-eye: #FFFFFF` (mắt trắng, luôn trắng) · `--bi-face: #1E1E2E` (nền mặt, **luôn tối, không đảo theo theme** — mục 14.1) |
| Lưới thẻ | `repeat(auto-fit, minmax(Npx, 1fr))`; **cấm `auto-fill`**; thẻ trạng thái con `minmax(300px,1fr)`, thẻ hành động `minmax(180px,1fr)` |
| Breakpoint | **`1024px` — duy nhất**; cấm thêm breakpoint thứ hai |
| Nav | thanh tab dính đáy `<1024` · sidebar `240px` `≥1024` |
| Radius thẻ | card 16px, card mood playful 20px, nút/input 12px, pill 999 |
| Hover-lift thẻ | `.card-lift`: `translateY(-2px)` + shadow md→lg, transition 150–200ms |
| Max-width vùng đọc | 600–700px |
| Container | **1440px** + `margin-inline:auto`; bề rộng dư ra lề ngoài |
| Padding / gap / icon | `clamp(16px,3vw,40px)` · `clamp(12px,2vw,24px)` · `clamp(28px,3vw,40px)` — cấm đóng cứng px |
| Icon | Lucide stroke 1.5/1.75; 5 tab dùng icon thường cùng bộ |
| Chữ cảnh báo AA — LUẬT | nền `-soft` + chữ tối ≥4.5:1, hoặc màu semantic chỉ icon/viền (mục 10) |
| FAB | hình tròn, chỉ icon; nhãn ngữ cảnh → `aria-label` (mục 7) |

### Cần user quyết (chưa chốt)

- ~~Màu mắt Bi~~ → **ĐÃ CHỐT 2026-07-10: trắng `#FFFFFF`** (mục 14).
- ~~Màu band mastery <60 thay cho đỏ~~ → **ĐÃ CHỐT 2026-07-10: `var(--muted)`** (mục 9).
- Giá trị dark mode cho `--brand-soft`: [CHƯA QUYẾT].
- Dữ liệu mẫu cho tài khoản mới: có/không, phạm vi.

---

## Điều kiện dừng (nghiệm thu — thay mọi tiêu chí "khi thấy đẹp")

1. Trang chủ không quá 2 sắc màu bão hoà.
2. Qua WCAG AA (đo bằng công cụ, không bằng mắt) — gồm cả `aria-label` của FAB tròn.
3. Không vỡ ở 390 / 1024 / 1366×768 / 1920.

Kèm **bộ nghiệm thu bổ sung 16 tổ hợp** (4 mốc × 4 trạng thái) — `docs/UI_LAYOUT.md` mục 10a.

> **Bốn điều kiện dừng cũ đã BỎ 2026-07-22**: thẻ ≤380px · khe cố định 16px · hàng cuối không lẻ
> 1 thẻ (cả ba mâu thuẫn cơ học với `auto-fit`) · "không quá một phần tử cỡ 40 mỗi màn".

---

## Checklist khi thiết kế màn mới

> Gộp từ `DESIGN_BRIEF.md` mục 8 (2026-07-22, file gốc đã chuyển `docs/_archive/`).

1. NGƯỜI XEM màn này là ai → **mood nào** (`playful` ≤10 / `gọn` ≥11, phụ huynh ghi đè)?
   Role nào thấy được (child / member / owner)? Trình độ nội dung theo NGƯỜI HỌC nào?
2. Phụ huynh có **hiểu trong 10 giây** không? Bé 5 tuổi có bắt đầu được trong 30 giây không?
3. Nội dung giống nhau mọi cỡ màn — chỉ đổi cách bày. "Nếu chỉ có mobile, có nhét thẻ này không?"
4. Empty / loading / error đều có thiết kế (mascot + 1 CTA / skeleton / lỗi nói thật).
5. Copywriting bằng giọng Bi: ấm, không áp lực, không tạo cảm giác tội lỗi, khen nỗ lực.
6. Kiểm tra tương phản AA + vùng chạm 44px + không chỉ-dựa-màu.
7. Có chỗ cho chat Bi ngữ cảnh chưa? (và nhớ: ẩn khi đang làm bài.)

---

## Luật còn giữ nguyên qua các phiên

1. **Nút chính** — GIỮ nút `pri` brand phẳng. Không đổi.
2. **Màu shadow** — GIỮ `rgba(30,30,46,.08)` ink trung tính. Không đổi.
3. **Tím `#6D5FE8`** là sắc bão hoà duy nhất của parent shell; **đỏ chỉ cho `DỪNG` + cảnh báo
   an toàn**.
4. **Thang chữ 4 mức** 14/16/20/40 — không đổi qua cả ba phiên 07-07, 07-09, 07-22.

> Lịch sử các quyết định bị lật (breakpoint 3 hình thái, container 1200/1360/1520, màu nhóm môn
> `--subj-*` trong parent shell) nằm ở `docs/_archive/DECISIONS_2026-07-22.md` và
> `.claude/handoff.md` mục "Đã lật quyết định cũ".
