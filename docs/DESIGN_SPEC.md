# DESIGN_SPEC.md — Đặc tả thiết kế Parent App Robot Bi

> Cập nhật: 2026-07-07
> **Đây là nguồn sự thật về thiết kế. UI lệch so với file này được coi là bug.**
> File này tổng hợp các quyết định thiết kế đã chốt (2026-07-07) và ĐỐI CHIẾU với token thật
> đang có trong repo (`frontend/parent_app/src/styles.css` + `docs/DESIGN_SYSTEM.md` v2, user duyệt 2026-07-05).
>
> **Quan hệ với DESIGN_SYSTEM.md**: DESIGN_SYSTEM.md v2 là bảng token gốc (đã nằm trong code).
> DESIGN_SPEC.md bổ sung tầng nguyên tắc (responsive, IA, chat Bi, motion, empty state, an toàn trẻ em)
> và ghi nhận xung đột. Về **giá trị token**: 5 xung đột spec ↔ code đã được user quyết ngày
> **2026-07-07 theo hướng GIỮ GIÁ TRỊ CODE** — file không còn xung đột token treo (chi tiết ở mục
> "Xung đột spec ↔ code — ĐÃ GIẢI QUYẾT" cuối file). Khi mâu thuẫn về **nguyên tắc/hành vi UI**:
> file này thắng.
>
> Quy ước nhãn: giá trị không nhãn = **đã có trong code** (`styles.css`). Nhãn **(đề xuất — chưa có trong code)**
> = cần thêm khi implement. Nhãn **✓ Đã chốt** = từng là xung đột spec ↔ code, user đã quyết (2026-07-07).

Stack thật: React 18 + Vite 5 + **Tailwind CSS v4** (token khai báo trong `src/styles.css` bằng
`:root`/`.dark` + `@theme inline`, **không có tailwind.config.js**), react-router-dom v7, lucide-react.
Font: Baloo 2 (display 600/700) + Be Vietnam Pro (body 400/500/600). Cấm hex cứng trong JSX —
component chỉ dùng class Tailwind map từ semantic token.

---

## 1. Theme & Màu

### Nguyên tắc

- Bề mặt học tập/của bé mặc định **light theme** (nền sáng, thẻ nổi). Dark là tùy chọn phụ —
  đã có sẵn trong code qua class `.dark` trên `<html>`, token semantic tự đổi giá trị.
- Màu pastel **mã hóa nhóm, không ngẫu nhiên**: mỗi nhóm/môn một tông cố định. Icon minh họa môn
  đặt trong container nền pastel theo đúng tông nhóm.
- Semantic: done = xanh lá, in-progress/chú ý = vàng, cần cải thiện = đỏ. **Luôn kèm icon/chữ,
  không bao giờ chỉ dựa màu** (band mastery, badge trạng thái luôn có text).

### Token thật (light / dark)

| Token | Light | Dark | Dùng |
|---|---|---|---|
| `--bg` | `#F7F7FB` | `#121320` | Nền trang — trắng ngả lavender rất nhạt ✓ đúng quyết định |
| `--surface` | `#FFFFFF` | `#1A1B2A` | Nền thẻ (card) |
| `--surface-2` | `#F1F1F8` | `#222438` | Khối lồng trong card |
| `--overlay` | `#FFFFFF` | `#2B2D45` | Modal/dropdown |
| `--ink` | `#1E1E2E` | `#ECECF6` | Chữ chính |
| `--ink-2` | `#3F3F54` | `#C6C7DA` | Chữ phụ đậm |
| `--muted` | `#64647E` | `#9C9DB6` | Chữ phụ |
| `--faint` | `#8A8AA3` | `#787A96` | Chữ mờ/label |
| `--line` / `--line-2` | `#E4E4EF` / `#D4D4E4` | `#2C2E48` / `#3A3C5C` | Viền mảnh / viền đậm |
| `--brand` | `#6D5FE8` | `#8B7CF2` | **Brand tím Bi** — khớp quyết định #6D5FE8 |
| `--brand-strong` | `#5947D1` | `#ADA0F7` | Hover/pressed |
| `--ok` / `--ok-soft` | `#16A34A` / `#DCFCE7` | `#4ADE80` / `#123524` | Done / thành công |
| `--warn` / `--warn-soft` | `#F59E0B` / `#FEF3C7` | `#FBBF24` / `#3A2C0E` | In-progress / chú ý |
| `--err` / `--err-soft` | `#DC2626` / `#FEE2E2` | `#F87171` / `#3D1515` | Cần cải thiện / lỗi |
| `--info` / `--info-soft` | `#0EA5E9` / `#E0F2FE` | `#38BDF8` / `#12314A` | Thông tin |
| `--color-star` | `#FFC400` | `#FFC400` | Sao thưởng |

Thang brand đầy đủ (primitive cố định trong code): `b-50 #F1EFFE` → `b-100 #E4E0FD` → `b-200 #CCC5FB`
→ `b-300 #ADA0F7` → `b-400 #8B7CF2` → `b-500 #6D5FE8` → `b-600 #5947D1` → `b-700 #4838AC`
→ `b-800 #392D85` → `b-900 #2B2263`.

### Màu nhóm/môn (trong code)

| Token | Hex | Nhóm |
|---|---|---|
| `--color-cat-lang` | `#0EA5E9` (xanh trời) | Ngôn ngữ |
| `--color-cat-stem` | `#6D5FE8` (tím) | Toán & KHTN |
| `--color-cat-soc` | `#F97316` (cam) | Xã hội |
| `--color-cat-art` | `#EC4899` (hồng) | Năng khiếu |
| `--color-cat-skill` | `#16A34A` (xanh lá) | Kỹ năng & khác |

> **✓ Đã chốt (2026-07-07): giữ màu nhóm trong code** — ngôn ngữ = xanh trời `#0EA5E9`,
> toán & KHTN = tím `#6D5FE8`, xã hội = cam `#F97316`. Đề xuất đảo màu ("ngôn ngữ tím / toán xanh /
> xã hội vàng") bị bỏ — nó chỉ suy từ mockup, không có căn cứ hơn code; brand đã là tím.
> **Bất biến: một nhóm — một tông cố định trên toàn app.**

Nền pastel container icon theo nhóm **(đề xuất — chưa có trong code)**: dùng tint ~12–16% của màu nhóm
trên nền trắng, ví dụ `color-mix(in srgb, var(--color-cat-lang) 14%, white)`; dark mode dùng
`color-mix(... 22%, var(--surface))`.

### Nút chính

- Nút `pri` = **brand phẳng** (`--brand`, chữ `--on-brand`) — theo code + DESIGN_SYSTEM.
- **✓ Đã chốt (2026-07-07): nút chính brand phẳng**; bỏ đề xuất gradient tím. (Ghi chú: nếu sau này
  muốn thử gradient, chỉ đổi một biến — nhưng mặc định phẳng.)

### Ví dụ đúng/sai

- ✅ Badge "Hoàn thành" = nền `--ok-soft` + chữ `--ok` + icon check.
- ❌ Chấm tròn xanh lá đứng một mình để báo "done" (màu là tín hiệu duy nhất).
- ❌ `style={{color:'#6d5fe8'}}` trong JSX — phải dùng class token (`text-brand`).

---

## 2. Thẻ & Độ nổi

### Nguyên tắc

- Bo góc thẻ **16px** (token radius card trong DESIGN_SYSTEM; mood bé được lên 20–24px). Quyết định
  mới "16–20px" tương thích — chuẩn hóa: **card thường 16px, card mood bé 20px**.
- Shadow mềm khuếch tán, **không bóng đen gắt**.
- **Trên nền tối, độ nổi = nền thẻ sáng hơn nền trang + viền mảnh (`--line`), KHÔNG dựa drop-shadow.**
  Code đã đúng tinh thần này: dark elevation đi bằng thang surface `#121320 → #1A1B2A → #222438 → #2B2D45`.

### Token shadow thật (light)

| Token | Giá trị | Dùng |
|---|---|---|
| `--shadow-c-sm` | `0 1px 2px rgba(30,30,46,.06)` | Hover nhẹ, chip |
| `--shadow-c-md` | `0 4px 12px rgba(30,30,46,.08)` | **Card nổi mặc định** |
| `--shadow-c-lg` | `0 12px 32px rgba(30,30,46,.12)` | Modal, popover |
| `--shadow-clay` | `0 4px 0 var(--clay-color)` (`rgba(72,56,172,.85)`) | Chỉ nút mood bé |

> **✓ Đã chốt (2026-07-07): giữ shadow của code** (`rgba(30,30,46,.08)` — ink trung tính);
> bỏ đề xuất shadow ngả tím `rgba(80,70,180,.08)`. Hai giá trị rất gần nhau về cảm quan.

### Hover

- Thẻ tương tác được: `translateY(-2px)` + shadow lên một nấc (`md` → `lg`). **(đề xuất — chưa có
  utility trong code; thêm class dùng chung, ví dụ `.card-lift`)**. Chỉ áp cho thẻ bấm được — thẻ
  thuần hiển thị không hover-lift (tránh báo hiệu sai khả năng click).
- Transition chỉ trên `transform` + `box-shadow`, ~150–200ms ease-out.

---

## 3. Icon

Đây là **hướng đã chốt về nguyên tắc; nguồn asset cụ thể quyết sau.**

- **Icon giao diện**: một bộ outline nhất quán duy nhất — code đang dùng **lucide-react** (stroke 2px,
  đầu tròn) ✓. **KHÔNG trộn bộ khác** (không thêm Tabler/Heroicons/Font Awesome lẻ tẻ). Cỡ chuẩn
  20px trong dòng chữ, 24px đứng một mình **(đề xuất)**.
- **Icon minh họa môn/nhóm**: phong cách **3D bo tròn có khối** (hướng bộ 3dicons, CC0), đặt trong
  container pastel theo màu nhóm (mục 1). **Asset thật cần tải riêng về repo, không chụp/cắt từ
  mockup.** (đề xuất — code hiện dùng emoji môn học + 9 PNG mascot.)
- **Mascot Bi & logo**: cần bộ nhất quán, định hướng **vector/SVG** để đổi tư thế + animate được.
  Nguồn quyết sau — hiện code có 9 PNG mascot, coi là placeholder cho tới khi có bộ vector.

---

## 4. Typography

Font thật trong code: `--font-display: 'Baloo 2'` / `--font-body: 'Be Vietnam Pro'` (Google Fonts,
subset vietnamese). Body mặc định 16px / line-height 1.6; h1–h3 tự động dùng Baloo 2, line-height 1.15.

Thang đầy đủ (DESIGN_SYSTEM v2 — nguồn cho code):

| Role | Font / weight | Size / line-height |
|---|---|---|
| Display | Baloo 2 700 | clamp(30→44px) / 1.1 |
| H1 | Baloo 2 700 | 30 / 1.15 |
| H2 | Baloo 2 600 | 24 / 1.2 |
| H3 | Be Vietnam Pro 600 | 18 / 1.35 |
| Body | Be Vietnam Pro 400 | 16 / 1.6 — mobile không nhỏ hơn 16 |
| Small | Be Vietnam Pro 400 | 13.5 / 1.5 |
| Label | Be Vietnam Pro 600 | 12 / 1.4, uppercase, letter-spacing .1em |
| Số liệu | `tabular-nums` (utility `.tabular` có sẵn) | — |

**Luật mỗi màn hình (quyết định mới)**: tối đa **~4 mức chữ trên một màn** —
Display/hero · Section title · Card title · Label-meta. Thang trên là kho để chọn, không phải
giấy phép dùng cả 7 mức cùng lúc.

Nhãn phụ (vd "12 đề") phải **nhỏ VÀ mờ hơn tên chính rõ rệt**: dùng Small/Label với màu `--muted`
hoặc `--faint` — không bao giờ cùng cỡ-cùng-màu với tên chính.

- ✅ Card môn: tên môn H3 18px `--ink` + "12 đề" 13.5px `--muted`.
- ❌ "12 đề" 16px màu `--ink-2` ngay dưới tên 18px — không đủ tương phản thứ bậc.

---

## 5. Responsive

### Nguyên tắc gốc

- **Mobile-first**: thiết kế mobile trước rồi nới lên desktop. Mọi mốc lấy chuẩn theo **vùng chứa
  nội dung**, không theo viewport (trừ chiều rộng sidebar).
- Màn rộng hơn → **thêm lề, không giãn nội dung**.
- Dùng `dvh` thay `vh`; `env(safe-area-inset-bottom)` cho bottom-nav; **không cuộn ngang ở mọi cỡ**.

### Max-width nội dung

- Layout tổng: container theo bậc màn, canh giữa — **1200px (từ xl 1440) → 1360px (từ 2xl 1920) →
  khóa 1520px (từ 3xl 2560)** (chuẩn DESIGN_SYSTEM v2).
- Vùng đọc chữ dài: **600–700px** (~65–75 ký tự/dòng) **(đề xuất — chưa có token trong code)**.

> **✓ Đã chốt (2026-07-07): giữ thang container 1200/1360/1520**; bỏ đề xuất một mốc ~1400px.

### Breakpoint

Token thật trong code (`@theme`): `xs 360px · sm 480px · md 768px · lg 1024px · xl 1440px · 2xl 1920px · 3xl 2560px`.

Ánh xạ hành vi chuẩn theo mốc code:

| Vùng | Mốc code | Layout |
|---|---|---|
| Mobile | < `md` 768 | 1 cột, **bottom-nav 5 mục**; lưới môn 2 cột (≥`sm` 480: 3 cột) |
| Tablet | `md` 768 – `lg` 1024 | 2 cột, **sidebar thu icon** (icon-rail) thay bottom-nav |
| Desktop | `lg` 1024 – `xl` 1440 | 3 cột: sidebar đầy đủ + nội dung + right rail (panel Bi) |
| Rộng | > `xl` 1440 | Giữ 3 cột, áp max-width, phần thừa thành lề |

> **✓ Đã chốt (2026-07-07): dùng `md` 768 làm điểm đổi bottom-nav → sidebar, KHÔNG thêm mốc 640.**
> Giữ nguyên thang breakpoint của code (360/480/768/1024/1440/1920/2560); bảng hành vi trên là chuẩn.

### Lưới thẻ

- Lưới thẻ tự thêm cột: `grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))`
  **(đề xuất — chưa có utility trong code)**. Màn rộng → **thêm cột, thẻ KHÔNG kéo dài**.
- Chống khoảng trống bằng bộ ba: **max-width container + minmax + giữ đủ nội dung**.
  **KHÔNG nhồi thẻ/khối mới chỉ để lấp chỗ trống.**

### Luật nội dung theo màn

- Cùng một tập thông tin trên mọi cỡ màn — **chỉ đổi cách bày**, không đổi lượng thông tin.
- Được phép: desktop hiện sẵn thứ mobile giấu sau "Xem thêm" (progressive disclosure ngược).
- Không được phép: thêm thông tin mới chỉ vì desktop có chỗ.
- **Phép thử**: "nếu sản phẩm chỉ có mobile, có nhét thẻ này không?" — không → bỏ.

---

## 6. Điều hướng (IA)

- **5 mục chính, giống hệt nhau trên mọi màn**: Trang chủ / Giám sát / Học tập / Theo dõi / (Nhật ký)
  + nhóm **"Thêm"** gộp mục ít dùng: Khám phá, Cách học, Nhịp sinh hoạt, Nhiệm vụ & sao, Bạn bè,
  Gia đình, Tài khoản & gói.
- Mobile: **bottom-nav đúng 5 chỗ** (Nhật ký nằm trong "Thêm"). Desktop: sidebar được hiện nhiều mục hơn.
- **Học tập là HUB có tab con**: chọn môn → Lộ trình / Luyện theo bài / Luyện theo đề / Thi thử.
  Màn học chi tiết nằm **bên trong hub**, KHÔNG leo lên nav toàn cục.
- Mỗi màn xếp theo **việc chính** của nó:
  - Trang chủ = liếc nhanh (tóm tắt);
  - Giám sát = xem real-time (camera là hero);
  - Học tập = catalog (lưới 2 cột + "Xem tất cả" — **không cuộn ngang**);
  - Theo dõi = phân tích (biểu đồ + số liệu, `tabular-nums`);
  - Thêm = menu nhóm.
- Luôn hiện "đang ở đâu": mục nav active tô đậm (nền `--brand`-tint + chữ brand) + **breadcrumb cho
  trang sâu**.
- Điều hướng bằng react-router-dom, URL thật tiếng Việt không dấu (`/hoc-tap`, `/giam-sat`,
  `/theo-doi`, `/nhat-ky`…) — F5/Back/deep-link phải hoạt động. Tab của tài khoản con lọc theo
  role + `family_permissions` (server-side là gate thật — xem Protected Fixes trong PROJECT.md).

---

## 7. Chat Bi ngữ cảnh (luật hệ thống)

- Bi có mặt ở **mọi màn nội dung**: mobile = nút nổi (FAB) góc dưới (đặt trên bottom-nav, tôn trọng
  safe-area); desktop = panel ghim ở right rail (khớp DESIGN_SYSTEM: "panel chat Bi ghim phải" từ `xl`).
- Nhãn nút/panel **đổi theo ngữ cảnh**:

| Màn | Nhãn |
|---|---|
| Trang chủ | "Hỏi Bi về hôm nay" |
| Hub học tập | "Hỏi Bi nên học gì" |
| Trang môn | "Hỏi Bi cách học" |
| Màn setup luyện/đề | "Hỏi Bi nên chọn cấu hình nào" |
| **TRONG lúc làm bài** | **ẨN hoàn toàn** |
| Sau khi nộp / hết giờ | Hiện lại: "Hỏi Bi cách giải" |

- Nguyên tắc bất biến: **Bi giúp HỌC, không giúp QUA BÀI** — khóa lúc làm, mở lúc chữa.
  (Toàn bộ mục này là đề xuất hành vi — chưa có trong code.)

---

## 8. Chuyển động & Mascot động

- Micro-interaction làm web "sống": thẻ hover nhấc nhẹ (mục 2); chuyển trang fade/slide nhẹ;
  **đang tải dùng skeleton** (không màn trắng rồi nhảy nội dung); xong bài/đạt streak → hiệu ứng
  nhỏ ăn mừng (confetti nhẹ/mascot nhún).
- Mascot Bi động, chia mức chi phí:
  - **Mức rẻ (dùng khắp nơi)**: CSS animation — chớp mắt, nhún, ăng-ten nhấp nháy.
  - **Mức vừa**: Lottie cho vài khoảnh khắc đặc biệt (hoàn thành mốc lớn, lên hạng).
  - **KHÔNG làm 3D thời gian thực** ở giai đoạn này.
- **BẮT BUỘC (an toàn trẻ em + hiệu năng)**:
  - Mọi animation chỉ dùng `transform` + `opacity` — không animate layout/width/height/top.
  - Bọc trong `@media (prefers-reduced-motion: no-preference)`. Code đã có lưới an toàn toàn cục
    trong `styles.css`: `prefers-reduced-motion: reduce` → `animation: none; transition: none`
    trên mọi phần tử — animation mới vẫn phải viết theo hướng no-preference, không dựa mãi vào
    lưới `!important` này.
  - Animation nhẹ, chậm, **không chớp nhanh** (không nhấp nháy >3 lần/giây).
- Mood Phụ huynh: animation tối thiểu. Mood Trẻ em: được phép thưởng/khích lệ nhiều hơn.

---

## 9. Empty state & Tiến độ

- Trạng thái rỗng **có chủ đích**: mascot Bi xuất hiện + một câu mời gọi ấm áp + **đúng 1 nút hành
  động**. KHÔNG để số 0 lạnh, không khoảng trắng trơ, không kẹt spinner vô hạn (DESIGN_SYSTEM đã
  quy định: mọi vùng dữ liệu rỗng phải có empty state, placeholder trung thực "chưa hỗ trợ" cho phần
  chưa có backend).
  - ✅ "Bi chưa thấy đề nào ở đây. Tải đề đầu tiên lên nhé!" + nút "Tải đề lên".
  - ❌ "0 đề" giữa trang trắng.
- Cân nhắc **dữ liệu mẫu cho tài khoản mới** (gắn nhãn rõ là mẫu) **(đề xuất — quyết khi làm onboarding)**.
- Cảm giác tiến độ / "của tôi": khối **"Tiếp tục học"** (quay lại đúng chỗ đang dở) ở đầu hub Học tập;
  streak; huy hiệu; thanh % / vòng tiến độ. Động lực nghiêng **"tiến bộ/làm chủ"** hơn "đua điểm" —
  khớp band mastery hiện có: <60 "Cần cố gắng" (đỏ soft) · 60–79 "Khá" (vàng soft) · 80–89 "Thạo"
  (sky soft) · ≥90 "Làm chủ" (xanh soft), luôn màu + chữ.

---

## 10. An toàn trẻ em

- **Không phơi dữ liệu nhạy cảm của bé** ra UI ngoài vùng đã phân quyền (family isolation +
  `family_permissions` server-side là bất biến — PROJECT.md Protected Fixes).
- Số liệu kèm **ngữ cảnh** ("đúng 8/10, hơn hôm qua 2 câu") thay vì số trần.
- **Vùng chạm ≥ 44×44px** (mục tiêu 48px) — đã là quy ước nút trong DESIGN_SYSTEM (`min-height 44px`).
- Tương phản chữ đạt **WCAG AA** — **LUẬT (an toàn/accessibility — bắt buộc)** cho chữ cảnh báo:
  chữ cảnh báo/nhãn nhỏ **KHÔNG được dùng `--warn` (#F59E0B) làm màu chữ trên nền trắng** (không đạt
  WCAG AA — đây chính là lỗi P0 mà audit UI từng bắt: tương phản chữ cảnh báo chỉ ~1.93:1). Bắt buộc
  một trong hai: **(a)** nền `--warn-soft #FEF3C7` + chữ tối đạt ≥4.5:1 (vd amber-800), hoặc
  **(b)** `--warn` chỉ cho icon/viền, chữ dùng `--ink`. Áp cho **mọi text cảnh báo ở light theme**.
- Luật tương tự cho các semantic khác ở cỡ chữ nhỏ trên nền trắng (`--ok #16A34A`, `--info #0EA5E9`,
  `--err #DC2626` — info cùng vấn đề tương phản, ok/err sát ngưỡng): ưu tiên dùng biến `-soft` làm
  nền + chữ tối, không dùng màu semantic trần làm màu chữ nhỏ.
- Focus ring có sẵn trong code: `outline: 3px solid color-mix(in srgb, var(--brand) 45%, transparent)`,
  offset 2px — không được tắt.
- Child role không mở web ngoài out-of-flow (không `window.open` external — Protected Fix V04).

---

## Bảng "Token cần khóa"

### Đã có trong code (`src/styles.css`) — coi là khóa

| Nhóm | Token | Giá trị |
|---|---|---|
| Brand | `--brand` light/dark | `#6D5FE8` / `#8B7CF2` + thang b-50…b-900 |
| Nền/chữ | `--bg` `--surface` `--surface-2` `--overlay` `--ink` `--ink-2` `--muted` `--faint` `--line` `--line-2` | xem mục 1 |
| Semantic | `--ok` `--warn` `--err` `--info` + biến `-soft` | xem mục 1 |
| Sao thưởng | `--color-star` | `#FFC400` |
| Nhóm môn | `cat-lang/stem/soc/art/skill` | `#0EA5E9` `#6D5FE8` `#F97316` `#EC4899` `#16A34A` (✓ đã chốt giữ code) |
| Shadow | `--shadow-c-sm/md/lg`, `--shadow-clay` | xem mục 2 |
| Font | `--font-display` / `--font-body` | Baloo 2 / Be Vietnam Pro |
| Breakpoint | xs→3xl | 360/480/768/1024/1440/1920/2560 (✓ đã chốt, không thêm mốc 640) |
| Base | body 16px/1.6, focus ring 3px brand 45%, reduced-motion kill-switch | có sẵn |
| Utility | `.kid-surface`, `.tabular` | có sẵn |

### Chưa có trong code — cần thêm khi implement (tất cả "(đề xuất)")

| Token/utility | Giá trị đề xuất |
|---|---|
| Radius thẻ chuẩn hóa | card 16px, card mood bé 20px, nút/input 12px, pill 999 |
| Hover-lift thẻ | `.card-lift`: `translateY(-2px)` + shadow md→lg, transition 150–200ms |
| Lưới thẻ auto-fill | `repeat(auto-fill, minmax(220px, 1fr))` |
| Max-width vùng đọc | 600–700px (65–75 ký tự/dòng) |
| Max-width layout | thang 1200/1360/1520 theo bậc màn (✓ đã chốt — cần thêm token/utility container) |
| Nền pastel container icon nhóm | `color-mix(in srgb, var(--color-cat-*) 14%, white)`; dark: 22% trên `--surface` |
| Cỡ icon lucide | 20px inline / 24px đứng riêng |
| Chữ cảnh báo AA — **LUẬT bắt buộc** (mục 10) | nền `--warn-soft` + chữ tối ≥4.5:1, hoặc `--warn` chỉ icon/viền + chữ `--ink`; không chữ nhỏ `--warn` trên trắng |

### Cần user quyết (chưa chốt nguồn/giá trị)

- Bộ icon 3D minh họa môn: nguồn asset (hướng 3dicons CC0) — tải về repo, không cắt từ mockup.
- Bộ mascot Bi + logo vector/SVG: nguồn quyết sau; 9 PNG hiện tại là placeholder.
- Dữ liệu mẫu cho tài khoản mới: có/không, phạm vi.

## Xung đột spec ↔ code — ĐÃ GIẢI QUYẾT (user quyết 2026-07-07, hướng: giữ giá trị code)

1. **Breakpoint** — ✓ Giữ code: thang `360/480/768/1024/1440/1920/2560`, điểm chuyển bottom-nav →
   sidebar là `md` 768. Bỏ đề xuất mốc 640; không thêm breakpoint mới.
2. **Max-width layout** — ✓ Giữ thang DESIGN_SYSTEM: `1200px (xl) / 1360px (2xl) / 1520px (3xl)`
   canh giữa. Bỏ đề xuất một mốc `~1400px`.
3. **Màu nhóm môn** — ✓ Giữ code: `ngôn ngữ = xanh trời #0EA5E9, toán & KHTN = tím #6D5FE8,
   xã hội = cam #F97316, năng khiếu = #EC4899, kỹ năng = #16A34A`. Bỏ đề xuất đảo màu (chỉ suy từ
   mockup, không có căn cứ hơn code; brand đã là tím).
4. **Nút chính** — ✓ Giữ code/DESIGN_SYSTEM: nút `pri` brand **phẳng**. Bỏ đề xuất gradient tím
   (nếu sau này muốn thử, chỉ đổi một biến — mặc định phẳng).
5. **Màu shadow** — ✓ Giữ code: `rgba(30,30,46,.08)` (ink trung tính). Bỏ đề xuất ngả tím
   `rgba(80,70,180,.08)`; khác biệt cảm quan nhỏ.
