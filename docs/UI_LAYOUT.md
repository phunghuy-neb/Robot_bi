# Bố cục & Wireframe — Parent App Robot Bi

> Cập nhật: 2026-07-10 · Nguồn quyết định: phiên thiết kế 2026-07-09 · Nguồn sự thật token/luật: docs/DESIGN_SPEC.md

Cách đọc tài liệu này:

- Mọi con số và luật đã chốt trong phiên 2026-07-09 được giữ nguyên từng chữ.
- Số đo chỉ mang tính thi công (phiên chốt chưa nêu) được đánh dấu **(đề xuất)** — được phép chỉnh khi dựng thật, miễn không phá luật đã chốt.
- Mọi điểm trong file này **đã được chốt**. Những gì còn phải quyết khi dựng màn tương ứng được ghi thẳng vào `docs/IDEA_BACKLOG.md` mục "Câu hỏi thi công còn mở", không để lửng trong bản vẽ.
- Wireframe vẽ ở 2 mốc đại diện cho mỗi màn: **mobile 375px** (đại diện dải <768) và **desktop 1366px** (đại diện dải ≥1024, dùng icon-rail 76px). Từ ≥1440 icon-rail được thay bằng sidebar đầy đủ — bố cục nội dung không đổi, chỉ đổi hình thái điều hướng.
- Khung kẻ trong wireframe chỉ là **ranh giới vùng** để đọc bản vẽ; vùng nào không phải "thẻ" theo luật ở mục 0.4 thì khi dựng thật **không có viền, không có nền nổi**.

---

## 0. Khung app chung

### 0.1 Điều hướng — 3 hình thái theo bề rộng

| Dải bề rộng | Hình thái | Số đo |
|---|---|---|
| <768 | bottom-nav dính đáy | cao 64px **(đề xuất)** + vùng an toàn của thiết bị |
| 768–1439 | icon-rail dọc bên trái | rộng **76px** (đã chốt) |
| ≥1440 | sidebar đầy đủ (icon + nhãn chữ) | rộng 240px **(đề xuất)** |

Nav có **5 mục**, thứ tự cố định, icon Lucide outline — riêng tab Giám sát dùng **SVG mặt Bi**:

1. `house` — Trang chủ
2. **SVG mặt Bi** — Giám sát (màu mắt Bi trong SVG: **trắng `--bi-eye: #FFFFFF` trên nền tối `--bi-face` — đã chốt 2026-07-10**)
3. `book-open` — Học tập
4. `trending-up` — Theo dõi
5. `menu` — Thêm

Luật icon áp cho toàn app: chỉ một bộ Lucide outline; strokeWidth 1.5 với icon 20–24px, 1.75 với icon 16–18px; cỡ icon = cỡ chữ đi kèm + 4; tô bằng `currentColor`; căn giữa bằng flex; mỗi hàng chỉ 1 icon. Trạng thái active của mục nav = **viên nền + nhãn đậm**, không dùng biến thể filled.

Role `member` **không thấy Giám sát** → nav của member chỉ còn 4 mục, giữ nguyên thứ tự còn lại.

```
<768 — bottom-nav (dính đáy)                 768–1439 — icon-rail          ≥1440 — sidebar đầy đủ
┌──────────────────────────────┐            ┌────┬──────────────┐         ┌─────────────┬──────────┐
│                              │            │ 76 │              │         │  240px (đề  │          │
│        nội dung màn          │            │────│   nội dung   │         │  xuất)      │ nội dung │
│        (cuộn dọc)            │            │ [house]          │         │ [house] Trang chủ      │
│                              │            │ [mặt Bi]         │         │ [mặt Bi] Giám sát      │
├──────────────────────────────┤            │ [book-open]      │         │ [book-open] Học tập    │
│ [house][mặtBi][book][trend]  │ 64px       │ [trending-up]    │         │ [trending-up] Theo dõi │
│            [menu]            │ (đề xuất)  │ [menu]           │         │ [menu] Thêm            │
└──────────────────────────────┘            └────┴──────────────┘         └─────────────┴──────────┘
  vùng chạm mỗi mục ≥44px                     mỗi ô rail ≥44px              mục active: viên nền
```

### 0.2 Container & lề

- Container nội dung **max-width 1200px cố định**, canh giữa bằng `margin-inline: auto`. *(Sửa 2026-07-10: thang mở rộng 1200 / 1360 / 1520 đã bỏ — xem `docs/DESIGN_SPEC.md` bảng token.)*
- **Bề rộng dư đi ra lề ngoài** — không bao giờ đổ vào thẻ hay khe.
- Khoảng cách **tương phản**: trong cùng một nhóm 4–8px; giữa các nhóm 32–48px. Khoảng cách đều tăm tắp là lỗi — chính nó gây cảm giác trống trải.

### 0.3 Luật cuộn

- Mọi màn **cuộn dọc bình thường**.
- **Ngoại lệ duy nhất — Giám sát**: ở ≥1024 dùng `100dvh` **không cuộn**; ở <1024 cuộn bình thường + **thanh hành động dính đáy** (Mic / Gọi / DỪNG).
- **Van an toàn**: khi vùng nội dung khả dụng cao <600px hoặc người dùng zoom → Giám sát trả lại chế độ cuộn bình thường.
- Không màn nào được cuộn ngang ở cấp trang.

### 0.4 Luật lưới thẻ (chỉ dành cho bề mặt con — BỐN MÀN CHÍNH KHÔNG CÓ LƯỚI THẺ NÀO)

Bốn màn chính (Trang chủ, Giám sát, Học tập, Theo dõi) **không có lưới thẻ**. Luật dưới đây chỉ áp cho bề mặt con có lưới thẻ thật sự (ví dụ kho đề trong tab "Luyện theo đề"):

- Số cột **tường minh** theo breakpoint: `<768 = 1 cột · 768–1023 = 2 · 1024–1439 = 3 · ≥1440 = 4`. **Không dùng lưới tự co giãn theo bề rộng.**
- Thẻ **max-width 380px**; khe giữa thẻ **cố định 16px**, không đổi theo bề rộng; bề rộng dư ra lề ngoài (mục 0.2).
- `grid-auto-rows: 1fr` → thẻ cùng hàng cùng chiều cao; tên thẻ line-clamp 1 dòng.
- **Hàng cuối không được lẻ 1 thẻ** — tiêu chí nghiệm thu là không còn hàng chỉ có 1 thẻ đơn độc. Cơ chế xử lý cụ thể chốt **khi dựng bề mặt có lưới thẻ đầu tiên** (kho đề, tab "Luyện theo đề"); ghi ở `docs/IDEA_BACKLOG.md`.
- Chỉ được làm thẻ khi đủ cả 3 điều kiện: (1) bấm được, (2) là vật rời sắp xếp lại được, (3) nổi lên trên nền. **KHÔNG là thẻ**: nhóm chỉ số, tiêu đề khu, danh sách hàng, biểu đồ.

### 0.5 Ràng buộc chữ – màu – mascot – FAB chi phối mọi wireframe bên dưới

**Chữ** — một họ duy nhất **Be Vietnam Pro**; thang cỡ **14 / 16 / 20 / 40**, tối đa 4 mức mỗi màn; **KHÔNG QUÁ MỘT phần tử cỡ 40 trên mỗi màn** (hai cái là lỗi; **không cái nào** là hợp lệ ở trạng thái chưa có chữ để nói — đang tải chỉ có khung xương giữ chỗ 48px). Line-height: 40 → **1.2** (sàn cứng để không cụt dấu tiếng Việt ế ữ ộ ằ), 20 → 1.4, 16 → 1.6, 14 → 1.5. Số liệu dùng `tabular-nums`. Nhãn KPI được phép 2 dòng và có min-height cố định.

**Màu** — tím **#6D5FE8** là sắc bão hoà duy nhất của app; 5 màu nhóm môn = nền pastel + màu glyph và **chỉ xuất hiện trong khu Học tập**, không bao giờ làm màu chữ; **đỏ chỉ dành cho nút DỪNG và cảnh báo an toàn**; Trang chủ tối đa **2 sắc bão hoà**. Đủ 5 nhóm đã chốt 2026-07-10 (token `--subj-*`): Ngôn ngữ `#EC4899` · Toán–KHTN `#0D9488` · Xã hội `#D97706` · Năng khiếu `#8B5CF6` · Kỹ năng `#059669` (bảng đầy đủ kèm nền `-soft`: `docs/DESIGN_SPEC.md` mục "Màu nhóm môn").

**Mascot Bi trong app** — avatar mặt Bi **32px**, ô vuông bo góc (là ảnh của màn hình vuông 1:1 thật của robot); được xuất hiện mọi nơi, kể cả cạnh cảnh báo. **Không** có Bi cỡ lớn ăn mừng. Animation chỉ dùng `transform` + `opacity`, bọc trong `prefers-reduced-motion`.

**Trợ lý Bi (FAB)** — FAB dạng **pill** ở **mọi** breakpoint; không có khung chat ghim cạnh nào. Cao 48px, chữ 16 + icon 20 **(đề xuất)**, cách mép phải/dưới 24px **(đề xuất)**; ở <768 đáy FAB cách mép dưới 80px (64px bottom-nav + 16px) **(đề xuất)**. Vị trí mặc định: góc **phải dưới**; **ngoại lệ màn Giám sát: góc TRÁI** (xa nút DỪNG). Khi bé đang làm bài: FAB **bị gỡ khỏi DOM** (không phải ẩn bằng CSS); nộp bài xong FAB quay lại với nhãn **"Hỏi Bi cách giải"**.

**Khuôn chung 4 màn chính** — từ trên xuống: một câu cỡ 40 → thứ đang sống → việc làm được → danh sách hàng cuộn được → Bi FAB.

### 0.6 Trục người dùng ảnh hưởng hiển thị

Ba trục **độc lập** nhau:

1. **Trình độ nội dung** theo NGƯỜI HỌC (3–18 tuổi) — quyết định đề/bài/lộ trình hiển thị.
2. **Role** `child` / `member` / `owner` — quyết định quyền: `member` không thấy Giám sát; mặt nạ quyền làm **bằng cờ, không bằng route**.
3. **Mood giao diện** theo NGƯỜI XEM: người học ≤10 tuổi → playful, ≥11 → gọn; phụ huynh có quyền ghi đè.

Bộ chọn người học chỉ hiện khi gia đình có **>1 người học**; vị trí đặt bộ chọn: đầu container, cùng hàng với câu cỡ 40 **(đề xuất)**.

---

## 1. Trang chủ

### 1a. Mẫu bố cục

Theo khuôn chung 4 màn: dải "việc cần làm" (chỉ hiện khi có việc — và là chỗ **DUY NHẤT** trên màn được dùng màu bão hoà) → avatar Bi 32px + câu "Bé ổn." (cỡ 40) + câu phụ (cỡ 20) → **3 chỉ số trần không thẻ** (phút học · bài làm · sao) → vùng 2 cột **2fr/1fr** (trái: hoạt động gần nhất cuộn được | phải: robot + lối tắt). Không có lưới thẻ.

**Mobile 375px (<768):**

```
┌─────────────────────────────────────────┐ 375px, cuộn dọc
│ ██ Việc cần làm: Duyệt đề Toán       ▸ │ 56px (đề xuất) — nền tím #6D5FE8,
│                                         │ chỉ hiện khi có việc
├─ cách 32px ─────────────────────────────┤
│ (Bi 32px)  Bé ổn.                       │ câu cỡ 40, line-height 1.2 → dòng 48px
│ Hôm nay Minh học 25 phút với Bi.        │ câu phụ cỡ 20/1.4, cách câu chính 8px
├─ cách 40px ─────────────────────────────┤
│    25           3           12          │ 3 chỉ số TRẦN — không thẻ, không viền;
│  phút học     bài làm      sao          │ số cỡ 20 tabular-nums, nhãn cỡ 14
├─ cách 40px ─────────────────────────────┤
│ HOẠT ĐỘNG GẦN NHẤT                      │ tiêu đề khu cỡ 16 đậm (không phải thẻ)
│ 14:02  Học từ vựng tiếng Anh            │ hàng danh sách cao 56px (đề xuất),
│ 13:40  Làm 5 câu Toán                   │ cách nhau 4px (trong nhóm)
│ 11:05  Nghe Bi kể chuyện                │ cuộn theo trang, không cuộn riêng
├─ cách 40px ─────────────────────────────┤
│ ROBOT & LỐI TẮT                         │
│ (Bi 32px) Robot đang thức · pin 82%     │
│ [ Giao bài ]  [ Xem nhật ký ]           │ vùng chạm ≥44px
├─────────────────────────────────────────┤
│ [house][mặtBi][book][trend][menu]       │ bottom-nav 64px
└─────────────────────────────────────────┘
                        ( Bi · Hỏi Bi )    FAB pill 48px, GÓC PHẢI,
                                           đáy cách mép dưới 80px (đề xuất)
```

**Desktop 1366px (≥1024):**

```
┌────┬────────────────────────────────────────────────────────────────────┐ 1366px
│rail│  lề trái 45px │◄──────── container 1200px ────────►│ lề phải 45px  │
│ 76 │ ██ Việc cần làm: Duyệt đề Toán                                  ▸  │ 56px
│    ├─ cách 32px ───────────────────────────────────────────────────────┤
│    │ (Bi 32px)  Bé ổn.                          ← câu cỡ 40/1.2         │
│    │ Hôm nay Minh học 25 phút với Bi.           ← câu phụ cỡ 20         │
│    ├─ cách 40px ───────────────────────────────────────────────────────┤
│    │    25 phút học        3 bài làm        12 sao   ← 3 chỉ số trần    │
│    ├─ cách 40px ───────────────────────────────────────────────────────┤
│    │ ┌ HOẠT ĐỘNG GẦN NHẤT ── 2fr ──────────┐   ┌ ROBOT & LỐI TẮT 1fr ┐ │
│    │ │ 14:02  Học từ vựng tiếng Anh        │   │ (Bi 32) đang thức    │ │
│    │ │ 13:40  Làm 5 câu Toán               │   │ pin 82%              │ │
│    │ │ 11:05  Nghe Bi kể chuyện            │   │ ─ cách nhóm 32px ─   │ │
│    │ │ 09:30  Ôn bảng cửu chương           │   │ [ Giao bài ]         │ │
│    │ │ (danh sách hàng, cuộn theo trang)   │   │ [ Xem nhật ký ]      │ │
│    │ └─────────────────────────────────────┘   └──────────────────────┘ │
│    │              khe giữa 2 cột: 32px                                  │
└────┴────────────────────────────────────────────────────────────────────┘
                                                       ( Bi · Hỏi Bi ) FAB
                                                  góc phải dưới, cách mép 24px
```

### 1b. Số cột theo breakpoint

| Dải | Bố cục |
|---|---|
| <768 | 1 cột dọc; 3 chỉ số xếp ngang trên 1 hàng |
| 768–1023 | 1 cột dọc **(đề xuất)**; vùng dưới chưa tách 2 cột |
| ≥1024 | vùng dưới tách 2 cột **2fr/1fr** (đã chốt); phần trên vẫn 1 cột |

Không có lưới thẻ ở màn này (luật 4 màn chính).

### 1c. Phần tử cỡ 40 — đúng MỘT

Câu trạng thái cạnh avatar Bi 32px: **"Bé ổn."** (biến thể theo trạng thái, ví dụ "Bé cần bố mẹ giúp một việc."). Không phần tử nào khác trên màn được dùng cỡ 40.

### 1d. Các trạng thái

Màn này có **năm trạng thái nghiệp vụ đã chốt**: cảnh-báo-an-toàn · có-việc-cần-làm · bình-yên · rỗng · MẤT MẠNG; cộng trạng thái kỹ thuật đang-tải.

| Trạng thái | Hành vi |
|---|---|
| **Cảnh báo an toàn** | Dải cảnh báo trên cùng, **chỗ DUY NHẤT trên Trang chủ được dùng `--err`** (nền `--err-soft`, glyph + viền `--err`, chữ `--ink` — theo LUẬT AA ở DESIGN_SPEC mục 10; đỏ đặc trên chữ trắng không đạt AA ở dark mode). Một nút chính dẫn thẳng sang Giám sát. Câu cỡ 40 nói việc phải làm ("Bé cần bố mẹ xem ngay."), không nói số. |
| Đầy — có việc cần làm | Dải tím #6D5FE8 hiện trên cùng; phần còn lại như wireframe. |
| Đầy — bình yên | Dải "việc cần làm" **không render**; màn bắt đầu bằng câu "Bé ổn." |
| Rỗng (chưa có hoạt động nào) | Câu cỡ 40 đổi thành lời mời bắt đầu (ví dụ "Chào bố mẹ, hãy cho Bi gặp bé nhé."); **3 chỉ số biến mất hoàn toàn — KHÔNG hiện `0`**; đúng **một nút** hành động. Đây là chỗ **DUY NHẤT trên Trang chủ** được vẽ Bi minh hoạ cỡ lớn (ảnh robot đầy đủ — dùng cho empty state/onboarding theo DESIGN_SPEC mục 14). |
| MẤT MẠNG | Số liệu cũ **Ở LẠI**, hạ xuống `var(--muted)` + ghi giờ chốt: "Không kết nối được với robot. Số liệu bên dưới là của 14:02." + nút **[Thử lại]**. **TUYỆT ĐỐI không** đổi thành "chưa có dữ liệu" — phụ huynh sẽ tưởng con đang ngủ trong khi robot mất điện. **Chỉ hạ DỮ LIỆU** — lối tắt/nút là hành động, giữ nguyên độ đậm và vẫn bấm được. Mất mạng dùng chữ trung tính, **không** dùng đỏ (đỏ chỉ cho cảnh báo an toàn). |
| Đang tải | Khung xương xám giữ đúng kích thước thật của từng khối (câu 40 = 48px, hàng = 56px); nhấp nháy chỉ bằng `opacity`, tắt khi `prefers-reduced-motion`. Màn này có **0 phần tử cỡ 40** — hợp lệ theo luật "không quá một". |

> **Lật quyết định 2026-07-10 — bỏ `opacity: .4` cho số liệu cũ.** Luật cũ ("số liệu cũ mờ đi
> `opacity .4`") **không thể cùng đúng** với điều kiện dừng #6 (WCAG AA): `--ink` ở `.4` chỉ còn
> ~2.4:1 và `--muted` còn ~1.8:1, trong khi ngưỡng là 4.5:1. Ngay cả `.6` cũng chưa cứu được nhãn.
> Cách đúng: **không đụng vào opacity của chữ**, mà hạ *màu* số liệu từ `--ink` xuống `--muted`
> (4.7:1 — đạt AA). Trạng thái "cũ" được nói bằng **chữ** ("Số liệu bên dưới là của 14:02.") chứ
> không bằng việc làm chữ khó đọc. Một phụ huynh mắt kém vẫn phải đọc được con số cuối cùng robot
> gửi về.

### 1e. Vị trí Bi FAB

Góc **phải dưới**. Desktop: cách mép phải/dưới 24px **(đề xuất)**. Mobile: nổi trên bottom-nav, đáy cách mép dưới 80px **(đề xuất)**.

---

## 2. Giám sát

(Giữ nguyên tên "Giám sát". Role `member` không thấy màn này — chặn bằng cờ quyền, không bằng route.)

### 2a. Mẫu bố cục

Câu cỡ 40 kiểu **"Minh đang học từ vựng."** → **HAI Ô SỐNG CÙNG CỠ cạnh nhau**: ô "mặt Bi đang chiếu" (gương flashcard — ruột giữ tỉ lệ 1:1 vì màn robot vuông thật) | ô "Bi đang thấy" (camera, **chạy sẵn không cần bấm**; tỉ lệ ruột camera chốt khi dựng màn Giám sát — phụ thuộc cảm biến thật, ghi ở `docs/IDEA_BACKLOG.md`; phần thừa nền tối). Ô camera có thanh điều khiển icon+chữ: **Mic (công tắc gạt) · Gọi · Chụp**, vùng chạm ≥44px. Nhóm **"thân thể Bi"** tách riêng, cách phần trên **≥52px**: "Lái robot ▸" (gập lại được) · "Cho Bi ngủ" · **DỪNG** (hình bát giác, **64px**, tô đặc màu đỏ, **không icon** — chỉ chữ).

**Mobile 375px (<768) — cuộn bình thường + thanh hành động dính đáy:**

```
┌─────────────────────────────────────────┐ 375px, cuộn dọc
│ Minh đang học từ vựng.                  │ câu cỡ 40/1.2 (dòng 48px)
├─ cách 32px ─────────────────────────────┤
│ ┌ MẶT BI ĐANG CHIẾU ┐ ┌ BI ĐANG THẤY ┐  │ HAI Ô SỐNG CÙNG CỠ cạnh nhau,
│ │ gương flashcard   │ │ camera chạy   │  │ mỗi ô rộng 163px
│ │ ruột 1:1          │ │ sẵn           │  │ (= (375 − 2×16 lề − 16 khe) / 2)
│ └───────────────────┘ └───────────────┘  │ khe giữa 2 ô: 16px
│ [Mic ⊂gạt⊃] [Gọi] [Chụp]                │ icon+chữ, mỗi nút chạm ≥44px
├─ cách ≥52px ────────────────────────────┤
│ THÂN THỂ BI                             │ nhóm tách riêng
│ Lái robot ▸                (gập lại được)│
│ [ Cho Bi ngủ ]                          │
├─────────────────────────────────────────┤
│ [Mic] [Gọi]            /DỪNG 64px\      │ thanh hành động DÍNH ĐÁY, cao 80px
│                        \ bát giác /      │ (đề xuất), nằm trên bottom-nav
├─────────────────────────────────────────┤
│ bottom-nav 64px                         │
└─────────────────────────────────────────┘
 ( Bi · Hỏi Bi )                            FAB GÓC TRÁI — xa nút DỪNG,
                                            đáy cách mép dưới 160px (đề xuất:
                                            trên nav 64 + thanh dính 80 + 16)
```

**Desktop 1366px (≥1024) — 100dvh, KHÔNG cuộn:**

```
┌────┬────────────────────────────────────────────────────────────────────┐ cao 100dvh
│rail│  container 1200px canh giữa                                        │ không cuộn
│ 76 │ Minh đang học từ vựng.                     ← câu cỡ 40/1.2          │
│    ├─ cách 32px ───────────────────────────────────────────────────────┤
│    │ ┌ MẶT BI ĐANG CHIẾU (592px) ┐   ┌ BI ĐANG THẤY (592px) ─────────┐ │ hai ô sống
│    │ │                            │   │                               │ │ CÙNG CỠ,
│    │ │   gương flashcard          │   │   camera chạy sẵn             │ │ mỗi ô 592px
│    │ │   ruột 1:1 (màn robot)     │   │   (không cần bấm)             │ │ (=(1200−16)/2),
│    │ │                            │   │                               │ │ khe 16px;
│    │ │                            │   │ [Mic ⊂gạt⊃] [Gọi] [Chụp]      │ │ chiều cao flex:1
│    │ └────────────────────────────┘   └───────────────────────────────┘ │ theo 100dvh
│    ├─ cách ≥52px ──────────────────────────────────────────────────────┤
│    │ THÂN THỂ BI                                                       │
│    │ Lái robot ▸ (gập lại được)     [ Cho Bi ngủ ]      /DỪNG 64px\    │
│    │                                                    \ tô đặc  /    │
└────┴────────────────────────────────────────────────────────────────────┘
 ( Bi · Hỏi Bi ) FAB GÓC TRÁI dưới, cách mép 24px — xa nút DỪNG bên phải
```

Van an toàn: vùng nội dung <600px chiều cao hoặc người dùng zoom → bỏ 100dvh, cho cuộn lại bình thường.

### 2b. Số cột theo breakpoint

| Dải | Bố cục |
|---|---|
| <768 | dòng chảy 1 cột; riêng hai ô sống luôn **2 cột cạnh nhau, cùng cỡ** (đã chốt "cạnh nhau", không xếp chồng) |
| 768–1023 | như <768, ô sống rộng hơn theo container |
| ≥1024 | 1 cột dọc trong 100dvh; hai ô sống 2 cột cùng cỡ, khe 16px |

Không có lưới thẻ.

### 2c. Phần tử cỡ 40 — đúng MỘT

Câu hoạt động: **"Minh đang học từ vựng."** (ở trạng thái ngủ, suất cỡ 40 chuyển cho câu "Bi đang ngủ." — mỗi thời điểm màn chỉ có đúng một phần tử cỡ 40).

### 2d. Các trạng thái

| Trạng thái | Hành vi |
|---|---|
| Đầy | Như wireframe: câu 40 + hai ô sống + nhóm thân thể Bi. |
| **Bi đang ngủ** | **Hai ô sống biến mất**, màn còn một câu cỡ 40 "Bi đang ngủ." + nút **"Đánh thức Bi"**. Nút DỪNG và "Lái robot" ẩn theo (robot không hoạt động). |
| Rỗng (chưa từng kết nối robot) | Một câu cỡ 40 mời kết nối + hàng hướng dẫn ghép nối; không ô sống. |
| MẤT MẠNG | Hai ô sống giữ khung hình cuối, **mờ đi** + ghi giờ ("hình lúc 14:02"); Mic/Gọi/Chụp/Lái robot bị vô hiệu vì lệnh không tới robot; không hiển thị "chưa có dữ liệu". |
| Đang tải | Ô sống hiện khung xương đúng kích thước, chỉ nhấp nháy `opacity`; câu 40 giữ chỗ 48px. |

### 2e. Vị trí Bi FAB

**Góc TRÁI** ở mọi breakpoint của màn này — cố ý đặt xa nút DỪNG (DỪNG luôn ở phía phải). Desktop: cách mép trái/dưới 24px **(đề xuất)**. Mobile: nổi trên thanh hành động dính đáy.

---

## 3. Học tập

### 3a. Mẫu bố cục

**Master-detail trên CÙNG MỘT ROUTE.** ≥1024: cột trái **280px** là danh sách môn xếp theo **5 nhóm** (danh sách hàng, cuộn được) + trang môn bên phải. <1024: chỉ hiện danh sách; chạm một môn → trang môn **thay thế** danh sách + nút back. Trang môn: tên môn (cỡ 40) + **4 tab con: Lộ trình / Luyện theo bài / Luyện theo đề / Thi thử**. Bản thân màn **không có lưới thẻ**; nếu bề mặt con (ví dụ kho đề trong "Luyện theo đề") dùng lưới thẻ thì theo luật mục 0.4. Màu nhóm môn (nền pastel + màu glyph) **chỉ dùng trong khu này**; đủ 5 nhóm đã chốt 2026-07-10: Ngôn ngữ `#EC4899` · Toán–KHTN `#0D9488` · Xã hội `#D97706` · Năng khiếu `#8B5CF6` · Kỹ năng `#059669`. Mặt nạ quyền theo role làm **bằng cờ, không bằng route**.

**Mobile 375px (<768) — hai trạng thái của cùng một route:**

```
Trạng thái 1: DANH SÁCH                    Trạng thái 2: TRANG MÔN (thay thế)
┌───────────────────────────┐ 375px       ┌───────────────────────────┐ 375px
│ Học tập                   │ cỡ 40/1.2   │ ◄ Quay lại  (nút back ≥44px)│
├─ cách 32px ───────────────┤             ├─ cách 16px ───────────────┤
│ NHÓM TOÁN–KHTN  (#0D9488) │ nhãn 14     │ Toán                      │ cỡ 40/1.2
│ (glyph) Toán            ▸ │ hàng 56px   ├─ cách 32px ───────────────┤
│ (glyph) Khoa học        ▸ │ cách 4px    │ |Lộ trình|Luyện theo bài| │ 4 tab con,
├─ cách 32px (giữa nhóm) ───┤             │ |Luyện theo đề|Thi thử|   │ chạm ≥44px
│ NHÓM NGÔN NGỮ             │             ├─ cách 32px ───────────────┤
│ (glyph) Tiếng Việt      ▸ │             │ Bài 12 · Phép nhân      ▸ │ danh sách
│ (glyph) Tiếng Anh       ▸ │             │ Bài 13 · Phép chia      ▸ │ hàng 56px,
├─ cách 32px ───────────────┤             │ Bài 14 · Ôn tập         ▸ │ cuộn theo
│ … (3 nhóm còn lại,        │             │ …                         │ trang
│    danh sách cuộn theo    │             ├───────────────────────────┤
│    trang)                 │             │ bottom-nav 64px           │
├───────────────────────────┤             └───────────────────────────┘
│ bottom-nav 64px           │                     ( Bi · Hỏi Bi ) FAB góc phải
└───────────────────────────┘
        ( Bi · Hỏi Bi ) FAB góc phải
```

**Desktop 1366px (≥1024) — hai vùng cùng lúc:**

```
┌────┬──────────────────┬─────────────────────────────────────────────────┐
│rail│ DANH SÁCH MÔN    │  Toán                        ← tên môn cỡ 40/1.2 │
│ 76 │ (rộng 280px,     ├─ cách 32px ─────────────────────────────────────┤
│    │  cuộn riêng)     │  |Lộ trình|Luyện theo bài|Luyện theo đề|Thi thử| │
│    │                  ├─ cách 32px ─────────────────────────────────────┤
│    │ NHÓM TOÁN–KHTN   │  Bài 12 · Phép nhân                           ▸ │
│    │ (glyph) Toán  ●  │  Bài 13 · Phép chia                           ▸ │ hàng 56px,
│    │ (glyph) Khoa học │  Bài 14 · Ôn tập cuối chương                  ▸ │ cách 4px,
│    │ ─ giữa nhóm 32px─│  (nội dung tab: danh sách hàng, cuộn theo trang;│ cuộn theo
│    │ NHÓM NGÔN NGỮ    │   riêng kho đề ở tab "Luyện theo đề" được dùng  │ trang
│    │ (glyph) T.Việt   │   lưới thẻ theo luật mục 0.4: 3 cột ở dải này,  │
│    │ (glyph) T.Anh    │   thẻ ≤380px, khe 16px)                         │
│    │ …                │                                                 │
└────┴──────────────────┴─────────────────────────────────────────────────┘
      280px               vùng chi tiết = 1200 − 280 − 32 khe = 888px
                                              ( Bi · Hỏi Bi ) FAB góc phải, 24px
```

Hàng môn đang mở (●) dùng viên nền + nhãn đậm — cùng ngôn ngữ active với nav.

### 3b. Số cột theo breakpoint

| Dải | Bố cục |
|---|---|
| <768 | 1 vùng (danh sách HOẶC trang môn thay thế nhau) |
| 768–1023 | 1 vùng như <768 **(đề xuất — chưa đủ rộng cho master-detail)** |
| ≥1024 | 2 vùng: cột trái cố định **280px** + vùng chi tiết chiếm phần còn lại |

Lưới thẻ chỉ có ở bề mặt con (kho đề): 1 / 2 / 3 / 4 cột theo mục 0.4.

### 3c. Phần tử cỡ 40 — đúng MỘT

**Tên môn** trên trang môn (ví dụ "Toán"). Diễn giải thi công để giữ luật "đúng một": ở <1024, khi đang ở chế độ danh sách (chưa có trang môn), suất cỡ 40 thuộc về tiêu đề màn "Học tập"; khi trang môn thay thế, suất 40 chuyển cho tên môn. Ở ≥1024 (hai vùng cùng hiện) **chỉ tên môn** dùng cỡ 40 — đầu cột danh sách dùng cỡ 20.

### 3d. Các trạng thái

| Trạng thái | Hành vi |
|---|---|
| Đầy | Như wireframe. |
| Rỗng (người học chưa có môn nào) | Cột danh sách hiện một hàng hướng dẫn "Thêm môn cho bé"; vùng chi tiết hiện câu mời chọn môn (cỡ 20, không chiếm suất 40 — suất 40 khi đó thuộc tiêu đề "Học tập"). |
| MẤT MẠNG | Danh sách môn và tiến độ đã tải giữ nguyên, **mờ đi** + ghi giờ ("dữ liệu của 14:02"); tab cần dữ liệu mới hiển thị dòng báo mất kết nối; không hiển thị "chưa có dữ liệu". |
| Đang tải | Khung xương hàng 56px lặp trong danh sách; tên môn giữ chỗ 48px; chỉ `opacity`, tôn trọng `prefers-reduced-motion`. |

### 3e. Vị trí Bi FAB

Góc **phải dưới** (mặc định). **Khi bé đang làm bài (chế độ người học): FAB bị GỠ KHỎI DOM** — không phải ẩn bằng CSS. Nộp bài xong, FAB quay lại với nhãn **"Hỏi Bi cách giải"**.

---

## 4. Theo dõi

### 4a. Mẫu bố cục

**Câu KẾT LUẬN cỡ 40 thay cho tiêu đề** (ví dụ "Minh tiến bộ ở Toán, chững lại ở Tiếng Anh.") → **4 KPI trần** (không thẻ), nhãn được 2 dòng với min-height cố định → vùng **biểu đồ 2fr** (biểu đồ dùng `flex: 1` + `min-height`, **CẤM height px cứng**) + khối **"cần ôn lại" 1fr** → **MỘT nút hành động duy nhất: "Giao cho Minh ôn"**. Biểu đồ **dán nhãn thẳng đầu đường, KHÔNG chú giải**, phân biệt chuỗi bằng **nét liền / nét đứt**. Không có lưới thẻ.

**Mobile 375px (<768):**

```
┌─────────────────────────────────────────┐ 375px, cuộn dọc
│ Minh tiến bộ ở Toán,                    │ câu KẾT LUẬN cỡ 40/1.2,
│ chững lại ở Tiếng Anh.                  │ được xuống dòng (2 dòng = 96px)
├─ cách 40px ─────────────────────────────┤
│   320        24                         │ 4 KPI trần xếp 2×2 (đề xuất),
│ phút học   bài đã                       │ số cỡ 20 tabular-nums;
│ tuần này   làm xong                     │ nhãn cỡ 14, tối đa 2 dòng,
│   86%        5                          │ min-height nhãn 42px cố định
│ trả lời    ngày học                     │ (= 2 dòng × 14 × 1.5)
│ đúng       liên tiếp                    │
├─ cách 40px ─────────────────────────────┤
│ ┌ BIỂU ĐỒ ───────────────────────────┐  │ flex:1 + min-height 240px (đề xuất)
│ │        ______——— Toán              │  │ nhãn "Toán" dán thẳng đầu đường
│ │  _____/                            │  │ nét liền
│ │  - - - - - - - -  Tiếng Anh        │  │ nét đứt — KHÔNG chú giải rời
│ └────────────────────────────────────┘  │
├─ cách 32px ─────────────────────────────┤
│ CẦN ÔN LẠI                              │ tiêu đề khu 16 đậm
│ Phép nhân có nhớ                      ▸ │ hàng 56px, cách 4px
│ Từ vựng bài 7                         ▸ │
├─ cách 32px ─────────────────────────────┤
│ [ Giao cho Minh ôn ]                    │ MỘT nút hành động duy nhất, cao ≥44px
├─────────────────────────────────────────┤
│ bottom-nav 64px                         │
└─────────────────────────────────────────┘
                        ( Bi · Hỏi Bi ) FAB góc phải, đáy cách mép 80px
```

**Desktop 1366px (≥1024):**

```
┌────┬────────────────────────────────────────────────────────────────────┐
│rail│  container 1200px                                                  │
│ 76 │ Minh tiến bộ ở Toán, chững lại ở Tiếng Anh.   ← câu kết luận 40/1.2 │
│    ├─ cách 40px ───────────────────────────────────────────────────────┤
│    │   320          24           86%           5        ← 4 KPI trần    │
│    │ phút học     bài đã       trả lời      ngày học     1 hàng ngang;  │
│    │ tuần này     làm xong     đúng         liên tiếp    nhãn 2 dòng,   │
│    │                                                     min-height 42px│
│    ├─ cách 40px ───────────────────────────────────────────────────────┤
│    │ ┌ BIỂU ĐỒ (2fr) ────────────────────────┐  ┌ CẦN ÔN LẠI (1fr) ──┐ │
│    │ │            ______———— Toán            │  │ Phép nhân có nhớ ▸ │ │
│    │ │      _____/                           │  │ Từ vựng bài 7    ▸ │ │
│    │ │  ___/                                 │  │ Câu ghép         ▸ │ │
│    │ │  - - - - - - - - - - -  Tiếng Anh     │  │ (danh sách hàng,   │ │
│    │ │  (flex:1 + min-height 280px đề xuất — │  │  cuộn theo trang)  │ │
│    │ │   cấm height px cứng; nhãn dán đầu    │  │                    │ │
│    │ │   đường, không chú giải)              │  │                    │ │
│    │ └───────────────────────────────────────┘  └────────────────────┘ │
│    │              khe 2 cột: 32px                                      │
│    ├─ cách 32px ───────────────────────────────────────────────────────┤
│    │ [ Giao cho Minh ôn ]                 ← MỘT nút hành động duy nhất  │
└────┴────────────────────────────────────────────────────────────────────┘
                                                  ( Bi · Hỏi Bi ) FAB góc phải, 24px
```

### 4b. Số cột theo breakpoint

| Dải | Bố cục |
|---|---|
| <768 | 1 cột; 4 KPI xếp 2×2 **(đề xuất)**; biểu đồ rồi "cần ôn lại" xếp dọc |
| 768–1023 | 1 cột; 4 KPI 1 hàng ngang **(đề xuất)** |
| ≥1024 | KPI 1 hàng ngang; vùng giữa tách 2 cột **2fr/1fr** (đã chốt) |

Không có lưới thẻ — KPI là chỉ số trần, biểu đồ và danh sách hàng không phải thẻ.

### 4c. Phần tử cỡ 40 — đúng MỘT

**Câu kết luận thay tiêu đề**: "Minh tiến bộ ở Toán, chững lại ở Tiếng Anh." — nội dung câu do dữ liệu sinh ra, luôn là một câu nhận định, không phải nhãn tĩnh.

### 4d. Các trạng thái

| Trạng thái | Hành vi |
|---|---|
| Đầy | Như wireframe. |
| Rỗng (chưa đủ dữ liệu) | Câu cỡ 40 đổi thành "Chưa đủ dữ liệu để nhận xét."; 4 KPI hiện "—" (giữ min-height nhãn); vùng biểu đồ hiện một câu hướng dẫn (cỡ 16); nút "Giao cho Minh ôn" vẫn hiển thị nếu có bài giao được, ngược lại ẩn. |
| MẤT MẠNG | Toàn bộ số liệu và biểu đồ đã tải **mờ đi** + ghi giờ ("số liệu của 14:02"); không hiển thị "chưa có dữ liệu". |
| Đang tải | Khung xương: câu 40 giữ chỗ 48px, 4 ô KPI giữ đúng min-height, biểu đồ giữ min-height; chỉ `opacity`, tôn trọng `prefers-reduced-motion`. |

### 4e. Vị trí Bi FAB

Góc **phải dưới**, như mặc định (desktop cách mép 24px; mobile đáy cách mép dưới 80px — đều **(đề xuất)**).

---

## 5. Thêm

### 5a. Mẫu bố cục

**Một cột hẹp max-width 560px canh giữa** — đây là **mẫu ĐÚNG của màn này, không phải lỗi** (dư bề rộng đổ ra lề ngoài theo mục 0.2). Gồm **9 mục chia 4 nhóm**, mục **"Nhật ký" nằm ĐẦU** — đây là màn duy nhất ở đây phụ huynh mở hằng ngày. Mỗi mục là một hàng danh sách (không phải thẻ).

**Chốt 2026-07-10** — bốn nhóm, theo thứ tự: **Theo dõi hằng ngày** (Nhật ký · Nhiệm vụ & sao · Cách học) · **Robot Bi** (Nhịp sinh hoạt · Khám phá) · **Gia đình** (Gia đình · Bạn bè & tin nhắn) · **Tài khoản** (Tài khoản & gói · Cài đặt · Đăng xuất; thêm Quản trị nếu `is_admin`).

**Nhóm phân tách bằng KHOẢNG CÁCH 48px, không bằng khung/viền.** Không thẻ, không đường kẻ ngăn nhóm — chỉ khoảng trống. Trong một nhóm, các hàng cách nhau 4px.

**Mobile 375px (<768):**

```
┌─────────────────────────────────────────┐ 375px, cuộn dọc; cột nội dung
│ Thêm                                    │ chiếm hết (375 < 560)
├─ cách 32px ─────────────────────────────┤
│ THEO DÕI HẰNG NGÀY          (nhãn 14)   │
│ (icon) Nhật ký                        ▸ │ ← mục ĐẦU; hàng 56px, chạm ≥44px
│ (icon) Thông báo                      ▸ │ trong nhóm cách 4px
├─ cách 32px (giữa nhóm) ─────────────────┤
│ ROBOT BI                                │
│ (icon) Giấc ngủ của Bi                ▸ │
│ (icon) Thiết bị & kết nối             ▸ │
├─ cách 32px ─────────────────────────────┤
│ GIA ĐÌNH                                │
│ (icon) Thành viên                     ▸ │
│ (icon) An toàn & quyền của con        ▸ │
├─ cách 32px ─────────────────────────────┤
│ TÀI KHOẢN                               │
│ (icon) Gói & thanh toán               ▸ │
│ (icon) Trợ giúp                       ▸ │
│ (icon) Đăng xuất                      ▸ │
├─────────────────────────────────────────┤
│ bottom-nav 64px                         │
└─────────────────────────────────────────┘
                        ( Bi · Hỏi Bi ) FAB góc phải, đáy cách mép 80px
```

**Desktop 1366px (≥1024):**

```
┌────┬────────────────────────────────────────────────────────────────────┐
│rail│      lề ngoài co giãn      ┌─ cột 560px canh giữa ─┐               │
│ 76 │                            │ Thêm                  │               │
│    │                            ├─ cách 32px ───────────┤               │
│    │   (mẫu cột hẹp canh giữa   │ THEO DÕI HẰNG NGÀY    │               │
│    │    là ĐÚNG — không phải    │ (icon) Nhật ký      ▸ │ hàng 56px     │
│    │    lỗi; dư bề rộng đi ra   │ (icon) Thông báo    ▸ │               │
│    │    lề ngoài)               ├─ cách 32px ───────────┤               │
│    │                            │ ROBOT BI              │               │
│    │                            │ (icon) Giấc ngủ...  ▸ │               │
│    │                            │ (icon) Thiết bị...  ▸ │               │
│    │                            ├─ cách 32px ───────────┤               │
│    │                            │ GIA ĐÌNH              │               │
│    │                            │ (icon) Thành viên   ▸ │               │
│    │                            │ (icon) An toàn...   ▸ │               │
│    │                            ├─ cách 32px ───────────┤               │
│    │                            │ TÀI KHOẢN             │               │
│    │                            │ (icon) Gói & t.toán ▸ │               │
│    │                            │ (icon) Trợ giúp     ▸ │               │
│    │                            │ (icon) Đăng xuất    ▸ │               │
│    │                            └───────────────────────┘               │
└────┴────────────────────────────────────────────────────────────────────┘
                                                  ( Bi · Hỏi Bi ) FAB góc phải, 24px
```

### 5b. Số cột theo breakpoint

Mọi breakpoint: **1 cột duy nhất, max-width 560px, canh giữa**. Không tách cột ở bất kỳ bề rộng nào; không có lưới thẻ.

### 5c. Phần tử cỡ 40 — đúng MỘT

**Chốt 2026-07-10 — "Thêm" KHÔNG có phần tử cỡ 40.** Trong bản dựng hiện tại, "Thêm" là một **bảng phủ** lên trang đang mở, và trang bên dưới vẫn còn trong DOM cùng phần tử cỡ 40 của nó. Luật mới là **KHÔNG QUÁ MỘT** phần tử cỡ 40 mỗi màn (mục 0.5), nên tiêu đề "Thêm" dùng **cỡ 20**: màn hình vẫn chỉ có đúng một phần tử cỡ 40, và nó thuộc về trang bên dưới. Nếu về sau "Thêm" thành một route riêng (trang bên dưới bị gỡ khỏi DOM), tiêu đề "Thêm" nhận suất cỡ 40.

### 5d. Các trạng thái

| Trạng thái | Hành vi |
|---|---|
| Đầy | Menu tĩnh 9 mục, 4 nhóm như wireframe. Mục bị chặn theo role/cờ quyền thì **không render** (mặt nạ bằng cờ). |
| Rỗng | Không áp dụng theo nghĩa dữ liệu — menu là tĩnh, luôn đủ mục được phép. Với role `child` bị tắt hết cờ, màn vẫn còn tối thiểu Trợ giúp + Đăng xuất. |
| MẤT MẠNG | Menu vẫn bấm được; mục cần mạng (Gói & thanh toán, Thông báo) hiển thị ghi chú mờ "cần kết nối" ngay trên hàng; số liệu con nếu có thì mờ đi + ghi giờ, không hiển thị "chưa có dữ liệu". |
| Đang tải | Menu tĩnh hiện ngay; chỉ phần đếm phụ (ví dụ số thông báo chưa đọc) dùng khung xương nhỏ, nhấp nháy `opacity`. |

### 5e. Vị trí Bi FAB

Góc **phải dưới**, như mặc định (desktop cách mép 24px; mobile đáy cách mép dưới 80px — đều **(đề xuất)**).

---

## 6. Bảy điều kiện dừng — checklist nghiệm thu

Bản dựng chỉ được coi là xong khi qua đủ 7 điều sau (đo thật, không ước lượng bằng mắt):

- [ ] **1. Không thẻ nào rộng quá 380px ở mọi bề rộng.** Cách kiểm: mở bề mặt có lưới thẻ (kho đề), đo `offsetWidth` thẻ ở 375 / 768 / 1024 / 1366 / 1920.
- [ ] **2. Khe giữa thẻ luôn đúng 16px.** Cách kiểm: đo `gap` computed style ở mọi breakpoint — không được co giãn theo bề rộng.
- [ ] **3. Thẻ cùng hàng cùng chiều cao; hàng cuối không lẻ 1 thẻ.** Cách kiểm: đổ dữ liệu lệch độ dài tên + số lượng lẻ (7, 9, 13 thẻ) và soi hàng cuối.
- [ ] **4. KHÔNG QUÁ MỘT phần tử cỡ chữ 40px trên mỗi màn.** Cách kiểm: quét computed `font-size` toàn màn ở từng trạng thái (đầy / cảnh báo an toàn / rỗng / mất mạng / đang tải, và "Bi đang ngủ" với Giám sát) — đếm ra **0 hoặc 1**, không bao giờ ≥2. Trạng thái đang tải cho ra 0 và đó là đúng.
- [ ] **5. Trang chủ không quá 2 sắc màu bão hoà.** Cách kiểm: liệt kê mọi màu render trên Trang chủ ở trạng thái có-việc-cần-làm (trạng thái nhiều màu nhất), đối chiếu độ bão hoà.
- [ ] **6. Qua WCAG AA đo bằng công cụ.** Cách kiểm: chạy công cụ kiểm tra độ tương phản + tab thứ tự tiêu điểm trên cả 5 màn, hai mood playful/gọn.
  - Xung đột `opacity .4` ↔ AA **đã giải quyết 2026-07-10**: bỏ hẳn opacity trên chữ, hạ màu số
    liệu cũ xuống `--muted` (mục 1d). Không còn ngoại lệ nào cho điều kiện này.
- [ ] **7. Không vỡ ở 375 / 768 / 1024 / 1366×768 / 1920.** Cách kiểm: chụp cả 5 màn ở 5 mốc; riêng Giám sát kiểm thêm 1366×768 với thanh trình duyệt chiếm chỗ (van an toàn <600px phải kích hoạt cho cuộn lại) và trạng thái "Bi đang ngủ".
