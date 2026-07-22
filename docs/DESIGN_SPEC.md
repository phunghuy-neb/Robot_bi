# DESIGN_SPEC.md — Đặc tả thiết kế Parent App Robot Bi

> Cập nhật: 2026-07-10 (đồng bộ quyết định phiên thiết kế 2026-07-09)
> **Đây là nguồn sự thật về thiết kế. UI lệch so với file này được coi là bug.**
> Wireframe + số đo từng màn: `docs/UI_LAYOUT.md`. Mô hình gọi + camera: `docs/CALL_SPEC.md`.
>
> File này đã GỘP phần còn giá trị của bảng token v2 cũ (`DESIGN_SYSTEM.md`, user duyệt 2026-07-05 —
> file đó đã gộp về đây và bị gỡ 2026-07-10). Các quyết định 2026-07-07 bị phiên 2026-07-09 lật
> được ghi chú tại chỗ và liệt kê trong `.claude/handoff.md` mục "Đã lật quyết định cũ".
>
> Quy ước nhãn: giá trị không nhãn = **đã có trong code** (`styles.css`). Nhãn
> **(2026-07-09 — chưa có trong code)** = quyết định mới, cần áp khi implement.

Stack thật: React 18 + Vite 5 + **Tailwind CSS v4** (token khai báo trong `src/styles.css` bằng
`:root`/`.dark` + `@theme inline`, **không có tailwind.config.js**), react-router-dom v7, lucide-react.
Font: **MỘT họ duy nhất — Be Vietnam Pro** (400/500/600/700, Google Fonts, subset vietnamese)
**(2026-07-09 — chưa có trong code)**: hệ hai họ chữ cũ (display riêng + body riêng) bị bỏ;
khi implement, `--font-display` trỏ về cùng Be Vietnam Pro rồi gỡ dần. Cấm hex cứng trong JSX —
component chỉ dùng class Tailwind map từ semantic token.

---

## 1. Theme & Màu

### Nguyên tắc

- Bề mặt học tập/của bé mặc định **light theme** (nền sáng). Dark là tùy chọn phụ — đã có sẵn
  trong code qua class `.dark` trên `<html>`, token semantic tự đổi giá trị.
- **Tím `#6D5FE8` là SẮC MÀU BÃO HOÀ DUY NHẤT của app** (2026-07-09). Mọi màu bão hoà khác phải
  có lý do sống còn (an toàn, ngữ nghĩa trạng thái) — không trang trí.
- **Trang chủ tối đa 2 sắc màu bão hoà** (2026-07-09) — điều kiện dừng số 5.
- **Đỏ chỉ dùng cho nút `DỪNG` và cảnh báo an toàn. Không nơi nào khác** (2026-07-09).
- Màu nhóm môn **mã hóa nhóm, không ngẫu nhiên**, nhưng bị hạ cấp thành **nền pastel + màu glyph**
  và **CHỈ sống trong khu Học tập** — không xuất hiện ở Trang chủ / Giám sát / Theo dõi (2026-07-09).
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

### Màu nhóm môn

Bộ token mới **`--subj-*`** (chốt 2026-07-10 — thay thế các token `--color-cat-*` cũ; mỗi nhóm
một cặp màu đậm cho glyph + màu `-soft` pastel cho nền ô icon, giá trị TƯỜNG MINH, không dùng
`color-mix`):

| Token | Glyph (đậm) | Nền `-soft` (pastel) | Nhóm |
|---|---|---|---|
| `--subj-ngonngu` | `#EC4899` (hồng) | `#FCE7F3` | Ngôn ngữ |
| `--subj-toankh` | `#0D9488` (teal) | `#CCFBF1` | Toán – KHTN |
| `--subj-xahoi` | `#D97706` (hổ phách) | `#FEF3C7` | Xã hội |
| `--subj-nangkhieu` | `#8B5CF6` (tím nhạt) | `#EDE9FE` | Năng khiếu |
| `--subj-kynang` | `#059669` (xanh ngọc) | `#D1FAE5` | Kỹ năng |

> ⚠ **Lật quyết định (2026-07-09)**: quyết định 2026-07-07 "giữ Toán & KHTN = tím theo code" bị
> lật — Toán–KHTN đổi sang `#0D9488` để tím là sắc bão hoà duy nhất của thương hiệu.
> Đồng thời cách dùng đổi: 5 màu nhóm không còn là màu "tô cả app" — chúng chỉ còn sống dưới dạng
> **nền pastel của ô icon môn + màu glyph**, và **chỉ trong khu Học tập**.
> Bổ sung 2026-07-10: bảng gán màu đủ cả 5 nhóm ở trên đã chốt (trước đó 4 nhóm ngoài Toán–KHTN
> còn [CHƯA QUYẾT]); các token `--color-cat-*` cũ trong code sẽ được thay dần bằng `--subj-*`.

**LUẬT AA cho màu nhóm môn**: màu nhóm **KHÔNG BAO GIỜ làm màu chữ** — ví dụ `--subj-toankh`
trên `--surface` chỉ đạt 3.4:1, dưới ngưỡng WCAG AA 4.5:1. Chỉ dùng làm nền pastel + màu glyph.
Giá trị `-soft` cho dark mode: **[CHƯA QUYẾT]**.

### Nút chính

- Nút `pri` = **brand phẳng** (`--brand`, chữ `--on-brand`) — theo code. ✓ Đã chốt 2026-07-07,
  không đổi.

### Ví dụ đúng/sai

- ✅ Badge "Hoàn thành" = nền `--ok-soft` + chữ tối + icon check.
- ❌ Chấm tròn xanh lá đứng một mình để báo "done" (màu là tín hiệu duy nhất).
- ❌ Thẻ môn Toán tô tím trên Trang chủ (màu nhóm ra khỏi khu Học tập).
- ❌ `style={{color:'#6d5fe8'}}` trong JSX — phải dùng class token (`text-brand`).

---

## 2. Thẻ & Độ nổi

### Nguyên tắc — thẻ là NGOẠI LỆ, không phải mặc định (2026-07-09)

Một khối chỉ được là **thẻ** khi thoả cả ba: **(1) bấm được**, **(2) là vật rời sắp xếp lại
được**, **(3) nổi lên trên nội dung**. KHÔNG là thẻ: nhóm chỉ số, tiêu đề khu, danh sách hàng,
biểu đồ. **Bốn màn chính (Trang chủ / Giám sát / Học tập / Theo dõi) không có lưới thẻ nào.**

- Bo góc thẻ **16px** (mood playful được lên 20px).
- Thẻ có trần **`max-width: 380px`** ở mọi bề rộng màn (2026-07-09) — điều kiện dừng số 1.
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
- **Icon môn học**: ô vuông bo 16px, nền pastel của NHÓM, ruột là glyph Lucide màu đậm của nhóm
  (2026-07-09). ⚠ Lật quyết định: hướng "bộ icon 3D có khối (3dicons CC0)" cũ bị bỏ —
  **KHÔNG mua bộ icon 3D ở giai đoạn này.**
- **Emoji bị xoá khỏi TẦNG DỮ LIỆU** (2026-07-09 — chưa có trong code): cột `emoji` trong
  `MODULE_META`, `learning_items`, `LESSONS` đổi thành cột `icon` chứa tên Lucide. GIỮ emoji trong
  NỘI DUNG bài học (🐘 trên flashcard là nội dung, không phải giao diện).
- Mascot Bi & logo: xem mục 14 (đã quyết — không còn "nguồn quyết sau").

---

## 4. Typography

Font trong code hiện tại: hai họ (`--font-display` riêng + `--font-body: 'Be Vietnam Pro'`).
**Quyết định 2026-07-09 (chưa có trong code): MỘT họ Be Vietnam Pro cho toàn app** — bỏ họ display
cũ khỏi spec; khi implement, mọi token font trỏ về Be Vietnam Pro.

### Thang chữ (2026-07-09 — thay trọn thang cũ 7 mức)

| Cỡ | line-height | Vai trò |
|---|---|---|
| **40** | **1.2 — SÀN CỨNG** (để dấu tiếng Việt ế ữ ộ ằ không bị cắt; cấm 1.1) | Câu chủ đề của màn — **KHÔNG QUÁ MỘT phần tử cỡ 40 mỗi màn. Hai cái = lỗi; không có cái nào là hợp lệ khi màn chưa có chữ để nói (đang tải).** |
| 20 | 1.4 | Câu phụ, tiêu đề khu |
| 16 | 1.6 | Body — mobile không nhỏ hơn 16 |
| 14 | 1.5 | Nhãn, meta, chú thích |

- Tối đa **4 mức chữ mỗi màn** (thang trên là toàn bộ kho).
- Số liệu dùng `tabular-nums` (utility `.tabular` có sẵn trong code).
- **Nhãn KPI được xuống 2 dòng, `min-height` cố định** để mọi KPI cùng hàng cùng chiều cao.
- Nhãn phụ (vd "12 đề") phải **nhỏ VÀ mờ hơn tên chính rõ rệt**: 14px + màu `--muted`/`--faint` —
  không bao giờ cùng cỡ-cùng-màu với tên chính.

### Spacing (gộp từ bảng token v2)

- Thang spacing bội số 4: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64`.
- **Khoảng cách phải TƯƠNG PHẢN** (2026-07-09): trong nhóm 4–8px, giữa nhóm 32–48px.
  Khoảng cách đều nhau là nguyên nhân cơ học của cảm giác "trống trải".
- Khe giữa thẻ trong lưới: **cố định 16px** (xem mục 5).

---

## 5. Responsive & Lưới

### Nguyên tắc gốc

- **Mobile-first**: thiết kế mobile trước rồi nới lên desktop.
- Màn rộng hơn → **thêm lề, không giãn nội dung**.
- Dùng `dvh` thay `vh`; `env(safe-area-inset-bottom)` cho bottom-nav; **không cuộn ngang ở mọi cỡ**.

### Ba luật lưới (2026-07-09 — thay trọn luật lưới cũ)

1. **Số cột TƯỜNG MINH theo breakpoint** — lưới kiểu `repeat(auto-fill/auto-fit, minmax(…))` đã bỏ,
   dùng cột tường minh (bản vá auto-fit chính là nguồn bug "thẻ bị kéo dãn"):
   `<768` = **1 cột** · `768–1023` = **2** · `1024–1439` = **3** · `≥1440` = **4**.
2. **Thẻ có trần `max-width: 380px`; khe giữa thẻ cố định `16px`**, không đổi theo bề rộng màn.
3. **Chiều rộng dư đi ra LỀ NGOÀI** (`max-width` container + `margin-inline: auto`) — không vào
   thẻ, không vào khe.

Kèm theo: `grid-auto-rows: 1fr` (thẻ cùng hàng cùng cao); tên thẻ `line-clamp: 1`;
**hàng cuối không được lẻ 1 thẻ** (điều kiện dừng số 3). KHÔNG nhồi thẻ/khối mới chỉ để lấp chỗ trống.

### Max-width nội dung

- Container nội dung: **1200px cố định**, canh giữa. ⚠ **LẬT 2026-07-10**: thang nới
  **1200 / 1360 (từ 2xl) / 1520 (từ 3xl)** chốt ngày 07-07 **đã bỏ**. Lý do: quyết định
  2026-07-09 ghi thẳng "chiều rộng dư đi ra LỀ NGOÀI, không vào thẻ, không vào khe"; giữ thang nới
  thì ở 1920px cột `1fr` của Trang chủ phình lên ~429px, vượt trần thẻ 380px.
- Vùng đọc chữ dài: **600–700px** (~65–75 ký tự/dòng) **(chưa có token trong code)**.

### Breakpoint & điều hướng khung

Token thật trong code (`@theme`): `xs 360px · sm 480px · md 768px · lg 1024px · xl 1440px · 2xl 1920px · 3xl 2560px`.

| Vùng | Mốc | Nav | Lưới thẻ |
|---|---|---|---|
| Mobile | < 768 | **bottom-nav 5 mục** | 1 cột |
| Tablet / laptop hẹp | 768 – 1439 | **icon-rail 76px** | 2 cột (768–1023) · 3 cột (1024–1439) |
| Desktop | ≥ 1440 | **sidebar đầy đủ** | 4 cột |

> ⚠ **Lật quyết định (2026-07-09)**: bảng cũ "768 đổi bottom-nav → sidebar; 1024 sidebar đầy +
> khung chat ghim cạnh phải" bị thay: 768 chỉ đổi sang **icon-rail 76px**, sidebar đầy đủ chỉ từ
> **≥1440**, và không có khung nào ghim cạnh phải (xem mục 7). Thang breakpoint của code giữ nguyên.

### Luật nội dung theo màn

- Cùng một tập thông tin trên mọi cỡ màn — **chỉ đổi cách bày**, không đổi lượng thông tin.
- Được phép: desktop hiện sẵn thứ mobile giấu sau "Xem thêm".
- Không được phép: thêm thông tin mới chỉ vì desktop có chỗ.
- **Phép thử**: "nếu sản phẩm chỉ có mobile, có nhét khối này không?" — không → bỏ.

---

## 6. Điều hướng (IA)

- **5 mục nav, giống hệt nhau trên mọi màn và mọi cỡ**: Trang chủ / Giám sát / Học tập / Theo dõi /
  Thêm. Sidebar desktop KHÔNG hiện nhiều mục hơn — cùng đúng 5 mục.
- Nhóm **"Thêm"**: 9 mục, 4 nhóm, **Nhật ký nằm ĐẦU** (2026-07-09); tiếp theo: Khám phá, Cách học,
  Nhịp sinh hoạt, Nhiệm vụ & sao, Bạn bè, Gia đình, Tài khoản & gói, Cài đặt.
- **Học tập là master-detail TRONG CÙNG MỘT ROUTE** (2026-07-09): ≥1024 cột trái 280px danh sách
  môn xếp theo 5 nhóm (danh sách hàng, cuộn được) + trang môn bên phải; <1024 danh sách → chạm →
  trang môn thay thế + nút back. Trang môn: tên môn (cỡ 40) + 4 tab con **Lộ trình / Luyện theo
  bài / Luyện theo đề / Thi thử**. KHÔNG lưới thẻ. Màn học chi tiết nằm trong hub, KHÔNG leo lên
  nav toàn cục. **Mặt nạ quyền bằng cờ, không bằng route.**
- Mỗi màn xếp theo **việc chính** của nó (bố cục chi tiết: mục 11 + `docs/UI_LAYOUT.md`):
  - Trang chủ = liếc nhanh; Giám sát = hai ô sống (mặt Bi đang chiếu | Bi đang thấy);
  - Học tập = master-detail; Theo dõi = kết luận + phân tích; Thêm = menu một cột hẹp.
- Luôn hiện "đang ở đâu": mục nav active = **viên nền brand-tint + nhãn đậm** (không đổi icon sang
  filled) + breadcrumb cho trang sâu.
- Điều hướng bằng react-router-dom, URL thật tiếng Việt không dấu (`/hoc-tap`, `/giam-sat`,
  `/theo-doi`…) — F5/Back/deep-link phải hoạt động. Tab của tài khoản con lọc theo role +
  `family_permissions` (server-side là gate thật — Protected Fixes trong PROJECT.md).
- **Ba trục người dùng độc lập** (2026-07-09): trình độ nội dung theo NGƯỜI HỌC (3–18 tuổi) ·
  role `child` / `member` / `owner` · mood giao diện `playful` / `gọn` theo NGƯỜI XEM.
  Mood mặc định: người học ≤10 → playful, ≥11 → gọn; phụ huynh ghi đè được.
  **`member` KHÔNG phải `parent`**: không thấy Giám sát, không đọc Nhật ký của người khác,
  không sửa cờ `child_can_*`. Bộ chọn người học chỉ hiện khi có >1 người học.

---

## 7. Trợ lý Bi (chat ngữ cảnh)

- Bi có mặt ở mọi màn nội dung dưới dạng **FAB kiểu pill — ở MỌI breakpoint** (2026-07-09).
  ⚠ Lật quyết định: phương án cũ "desktop ghim khung chat cạnh phải từ xl" bị bỏ hẳn — đây là
  mâu thuẫn nội bộ cũ của mục này, nay thống nhất: chỉ FAB, bấm mở sheet/khung nổi rồi đóng lại.
- FAB đặt góc dưới PHẢI, trên bottom-nav, tôn trọng safe-area. **Riêng màn Giám sát: FAB nằm góc
  TRÁI** để không đứng gần nút `DỪNG` (2026-07-09).
- Khi bé đang làm bài: **FAB bị GỠ KHỎI DOM** — không phải `opacity:0`, không phải `display:none`
  (2026-07-09). Nộp bài / hết giờ mới gắn lại.
- Nhãn nút **đổi theo ngữ cảnh**:

| Màn | Nhãn |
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

## 11. Bố cục theo màn (2026-07-09)

Khuôn chung 4 màn chính: **một câu cỡ 40 → thứ đang sống → việc làm được → danh sách hàng cuộn
được → Bi FAB.** Wireframe + số đo đầy đủ: `docs/UI_LAYOUT.md`.

- **Trang chủ**: dải "việc cần làm" (chỉ hiện khi có; là chỗ DUY NHẤT được dùng màu bão hoà) →
  avatar Bi 32px + câu "Bé ổn." (40) + câu phụ (20) → **3 chỉ số TRẦN, không thẻ** (phút học ·
  bài làm · sao) → 2 cột `2fr/1fr` (hoạt động gần nhất cuộn được | robot + lối tắt). Bốn trạng
  thái: có-việc-cần-làm · bình-yên · rỗng · **MẤT MẠNG** (số liệu cũ mờ + ghi giờ — mục 9).
- **Giám sát** (giữ nguyên tên): câu 40 ("Minh đang học từ vựng.") → **HAI Ô SỐNG cùng cỡ** cạnh
  nhau: "mặt Bi đang chiếu" (gương flashcard) | "Bi đang thấy" (camera, chạy sẵn, không phải bấm).
  Ô camera có thanh điều khiển icon+chữ: `Mic` (công tắc gạt) · `Gọi` · `Chụp`, vùng chạm ≥44px.
  Nhóm "thân thể Bi" tách riêng cách ≥52px: `Lái robot ▸` (gập lại) · `Cho Bi ngủ` · `DỪNG`
  (bát giác, 64px, tô đặc). Trạng thái "Bi đang ngủ": hai ô sống biến mất, còn một câu + nút
  "Đánh thức Bi". Ba chế độ Xem/Nói/Gọi + luật mic: `docs/CALL_SPEC.md`.
- **Học tập**: master-detail cùng route (mục 6). Không lưới thẻ.
- **Theo dõi**: câu KẾT LUẬN cỡ 40 thay tiêu đề ("Minh tiến bộ ở Toán, chững lại ở Tiếng Anh.") →
  4 KPI trần, nhãn 2 dòng `min-height` cố định → biểu đồ `2fr` (`flex:1` + `min-height`,
  **CẤM `height` px cứng**) + khối "cần ôn lại" `1fr`. Biểu đồ dán nhãn thẳng vào đầu đường,
  KHÔNG chú giải, phân biệt bằng nét liền/nét đứt. MỘT nút hành động: "Giao cho Minh ôn".
- **Thêm**: một cột hẹp `max-width: 560px` canh giữa — **đây là mẫu ĐÚNG, không phải lỗi**.
  9 mục, 4 nhóm, Nhật ký ở ĐẦU.

---

## 12. Khung app & luật cuộn (2026-07-09)

- **Khung nav 3 hình thái** (mục 5): bottom-nav <768 · icon-rail 76px ở 768–1439 · sidebar đầy
  ≥1440. Cùng 5 mục ở mọi hình thái.
- **Container nội dung `max-width: 1200px`**, canh giữa, `margin-inline: auto`; bề rộng dư đi ra
  lề ngoài.
- **Cuộn: mọi màn cuộn bình thường.** NGOẠI LỆ duy nhất — Giám sát: ≥1024 dùng `100dvh` không
  cuộn; <1024 cuộn bình thường + thanh hành động dính đáy (mic/gọi/DỪNG). **Van an toàn**: nội
  dung <600px chiều cao hoặc người dùng zoom → cho cuộn lại.
- **Khoảng cách tương phản**: trong nhóm 4–8px, giữa nhóm 32–48px (mục 4).
- Bi FAB: mọi màn, góc phải; riêng Giám sát góc trái (mục 7).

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
- **Nav 5 icon**: `house` · **SVG mặt Bi** (tab Giám sát) · `book-open` · `trending-up` · `menu`.
- **Nút `DỪNG` không có icon** — chỉ hình bát giác + chữ.
- **Icon môn học**: một khuôn ô vuông bo `16px`, nền pastel của NHÓM (mục 1), ruột là một glyph
  Lucide màu đậm của nhóm. KHÔNG mua bộ icon 3D lúc này.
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
| Font | MỘT họ Be Vietnam Pro — mọi token font trỏ về nó, gỡ họ display cũ |
| Thang chữ | 14/16/20/40 + line-height 1.5/1.6/1.4/1.2 (mục 4) |
| Màu nhóm môn | bộ token `--subj-*` + `--subj-*-soft` (đủ 5 nhóm, giá trị tường minh — bảng ở mục "Màu nhóm môn"); thay dần `--color-cat-*` cũ |
| Brand soft | `--brand-soft: #ECE9FD` |
| Mặt Bi | `--bi-eye: #FFFFFF` (mắt trắng, luôn trắng) · `--bi-face: #1E1E2E` (nền mặt, **luôn tối, không đảo theo theme** — mục 14.1) |
| Lưới thẻ | cột tường minh 1/2/3/4 theo breakpoint; thẻ `max-width 380px`; khe 16px; `grid-auto-rows:1fr` |
| Nav | icon-rail 76px (768–1439); sidebar đầy chỉ ≥1440 |
| Radius thẻ | card 16px, card mood playful 20px, nút/input 12px, pill 999 |
| Hover-lift thẻ | `.card-lift`: `translateY(-2px)` + shadow md→lg, transition 150–200ms |
| Max-width vùng đọc | 600–700px |
| Container | **1200px cố định** + `margin-inline:auto`. ⚠ Thang nới 1360/1520 ở 2xl/3xl **ĐÃ BỎ 2026-07-10**: ở 1920px nó làm cột `1fr` của Trang chủ phình lên ~429px, vượt trần 380px; và quyết định chốt ghi thẳng "chiều rộng dư đi ra LỀ NGOÀI" |
| Nền pastel ô icon môn | token `--subj-*-soft` tường minh (không dùng `color-mix`); giá trị dark mode [CHƯA QUYẾT] |
| Icon | Lucide stroke 1.5/1.75; cỡ = chữ + 4 |
| Chữ cảnh báo AA — LUẬT | nền `-soft` + chữ tối ≥4.5:1, hoặc màu semantic chỉ icon/viền (mục 10) |

### Cần user quyết (chưa chốt)

- ~~Màu mắt Bi~~ → **ĐÃ CHỐT 2026-07-10: trắng `#FFFFFF`** (mục 14).
- ~~Màu band mastery <60 thay cho đỏ~~ → **ĐÃ CHỐT 2026-07-10: `var(--muted)`** (mục 9).
- Giá trị dark mode cho bộ `--subj-*-soft` và `--brand-soft`: [CHƯA QUYẾT].
- Dữ liệu mẫu cho tài khoản mới: có/không, phạm vi.

---

## Bảy điều kiện dừng (2026-07-09 — thay mọi tiêu chí "khi thấy đẹp")

1. Không thẻ nào rộng quá 380px, ở mọi bề rộng.
2. Khe giữa thẻ luôn đúng 16px, ở mọi bề rộng.
3. Mọi thẻ cùng hàng cùng chiều cao; hàng cuối không lẻ một thẻ.
4. **KHÔNG QUÁ MỘT phần tử** ở cỡ chữ 40px trên mỗi màn. Hai cái là lỗi; **không cái nào cũng hợp
   lệ** ở trạng thái không có chữ để nói (đang tải chỉ có khung xương giữ chỗ 48px).
5. Trang chủ không quá 2 sắc màu bão hoà.
6. Qua WCAG AA (đo bằng công cụ, không bằng mắt).
7. Không vỡ ở 375 / 768 / 1024 / 1366×768 / 1920.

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

## Lịch sử xung đột spec ↔ code (user quyết 2026-07-07) và trạng thái sau 2026-07-09

1. **Breakpoint** — thang code `360/480/768/1024/1440/1920/2560` GIỮ; nhưng hành vi nav đổi
   (2026-07-09): 768 → icon-rail (không phải sidebar đầy), sidebar đầy ≥1440.
2. **Max-width layout** — thang `1200/1360/1520` **BỊ LẬT 2026-07-10**: container **1200px cố định**,
   dư bề rộng ra lề ngoài (xem mục "Max-width nội dung").
3. **Màu nhóm môn** — quyết định 07-07 "Toán & KHTN = tím theo code" **BỊ LẬT 2026-07-09**:
   Toán–KHTN → `#0D9488`; màu nhóm chỉ còn sống trong khu Học tập dạng pastel + glyph.
4. **Nút chính** — GIỮ nút `pri` brand phẳng. Không đổi.
5. **Màu shadow** — GIỮ `rgba(30,30,46,.08)` ink trung tính. Không đổi.
