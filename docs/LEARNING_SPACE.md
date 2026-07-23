# Learning Space — Bố cục & Wireframe

> Công cụ đang cân nhắc: xem `IDEA_BACKLOG.md` mục "Công cụ để dành cho Learning Space".

> Trích từ `docs/UI_LAYOUT.md` §3 ngày 2026-07-22, **chưa rà lại theo luật mới**.
>
> Lý do tách: quyết định 2026-07-22 (`_archive/DECISIONS_2026-07-22.md` §3) đưa "Học tập" ra khỏi
> nhóm 5 tab của parent shell, thành **shell/mode độc lập**. Spec bố cục của nó không được nằm
> trong file bố cục parent shell.
>
> ⚠ **Nội dung dưới đây giữ NGUYÊN VĂN bản UI_LAYOUT §3 (luật 2026-07-09/10).** Nó còn tham chiếu
> các luật đã bị thay ở parent shell — icon-rail 76px, container 1200px, "đúng MỘT phần tử cỡ 40",
> "không lưới thẻ", số cột tường minh. **Những luật đó nay chỉ còn hiệu lực trong phạm vi file
> này**, và phải được rà lại khi viết spec Learning Space đầy đủ. Đừng đọc chúng như luật của
> parent shell.
>
> Nhóm token `--subj-*` (màu nhóm môn) cũng đã chuyển về đây từ `DESIGN_SPEC.md`
> (`DECISIONS` §13B.5) — bảng giá trị ở cuối file.

---

## 1. Học tập

### 1a. Mẫu bố cục

**Master-detail trên CÙNG MỘT ROUTE.** ≥1024: cột trái **280px** là danh sách môn xếp theo **5 nhóm** (danh sách hàng, cuộn được) + trang môn bên phải. <1024: chỉ hiện danh sách; chạm một môn → trang môn **thay thế** danh sách + nút back. Trang môn: tên môn (cỡ 40) + **4 tab con: Lộ trình / Luyện theo bài / Luyện theo đề / Thi thử**. Bản thân màn **không có lưới thẻ**; nếu bề mặt con (ví dụ kho đề trong "Luyện theo đề") dùng lưới thẻ thì theo luật lưới thẻ. Màu nhóm môn (nền pastel + màu glyph) **chỉ dùng trong khu này**; đủ 5 nhóm đã chốt 2026-07-10: Ngôn ngữ `#EC4899` · Toán–KHTN `#0D9488` · Xã hội `#D97706` · Năng khiếu `#8B5CF6` · Kỹ năng `#059669`. Mặt nạ quyền theo role làm **bằng cờ, không bằng route**.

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
│    │ (glyph) T.Việt   │   lưới thẻ: 3 cột ở dải này, thẻ ≤380px,        │
│    │ (glyph) T.Anh    │   khe 16px)                                     │
│    │ …                │                                                 │
└────┴──────────────────┴─────────────────────────────────────────────────┘
      280px               vùng chi tiết = 1200 − 280 − 32 khe = 888px
                                              ( Bi · Hỏi Bi ) FAB góc phải, 24px
```

Hàng môn đang mở (●) dùng viên nền + nhãn đậm — cùng ngôn ngữ active với nav.

### 1b. Số cột theo breakpoint

| Dải | Bố cục |
|---|---|
| <768 | 1 vùng (danh sách HOẶC trang môn thay thế nhau) |
| 768–1023 | 1 vùng như <768 **(đề xuất — chưa đủ rộng cho master-detail)** |
| ≥1024 | 2 vùng: cột trái cố định **280px** + vùng chi tiết chiếm phần còn lại |

Lưới thẻ chỉ có ở bề mặt con (kho đề): 1 / 2 / 3 / 4 cột.

### 1c. Phần tử cỡ 40 — đúng MỘT

**Tên môn** trên trang môn (ví dụ "Toán"). Diễn giải thi công để giữ luật "đúng một": ở <1024, khi đang ở chế độ danh sách (chưa có trang môn), suất cỡ 40 thuộc về tiêu đề màn "Học tập"; khi trang môn thay thế, suất 40 chuyển cho tên môn. Ở ≥1024 (hai vùng cùng hiện) **chỉ tên môn** dùng cỡ 40 — đầu cột danh sách dùng cỡ 20.

### 1d. Các trạng thái

| Trạng thái | Hành vi |
|---|---|
| Đầy | Như wireframe. |
| Rỗng (người học chưa có môn nào) | Cột danh sách hiện một hàng hướng dẫn "Thêm môn cho bé"; vùng chi tiết hiện câu mời chọn môn (cỡ 20, không chiếm suất 40 — suất 40 khi đó thuộc tiêu đề "Học tập"). |
| MẤT MẠNG | Danh sách môn và tiến độ đã tải giữ nguyên, **mờ đi** + ghi giờ ("dữ liệu của 14:02"); tab cần dữ liệu mới hiển thị dòng báo mất kết nối; không hiển thị "chưa có dữ liệu". |
| Đang tải | Khung xương hàng 56px lặp trong danh sách; tên môn giữ chỗ 48px; chỉ `opacity`, tôn trọng `prefers-reduced-motion`. |

### 1e. Vị trí Bi FAB

Góc **phải dưới** (mặc định). **Khi bé đang làm bài (chế độ người học): FAB bị GỠ KHỎI DOM** — không phải ẩn bằng CSS. Nộp bài xong, FAB quay lại với nhãn **"Hỏi Bi cách giải"**.

---

## 2. Màu nhóm môn — token `--subj-*`

> Chuyển từ `docs/DESIGN_SPEC.md` ngày 2026-07-22 (`DECISIONS` §13B.5). Parent shell không còn
> dùng nhóm token này; nó chỉ sống trong Learning Space.

Mỗi nhóm một cặp: màu đậm cho glyph + màu `-soft` pastel cho nền ô icon. Giá trị TƯỜNG MINH,
không dùng `color-mix`.

| Token | Glyph (đậm) | Nền `-soft` (pastel) | Nhóm |
|---|---|---|---|
| `--subj-ngonngu` | `#EC4899` (hồng) | `#FCE7F3` | Ngôn ngữ |
| `--subj-toankh` | `#0D9488` (teal) | `#CCFBF1` | Toán – KHTN |
| `--subj-xahoi` | `#D97706` (hổ phách) | `#FEF3C7` | Xã hội |
| `--subj-nangkhieu` | `#8B5CF6` (tím nhạt) | `#EDE9FE` | Năng khiếu |
| `--subj-kynang` | `#059669` (xanh ngọc) | `#D1FAE5` | Kỹ năng |

**LUẬT AA cho màu nhóm môn**: màu nhóm **KHÔNG BAO GIỜ làm màu chữ** — ví dụ `--subj-toankh`
trên `--surface` chỉ đạt 3.4:1, dưới ngưỡng WCAG AA 4.5:1. Chỉ dùng làm nền pastel + màu glyph.
Giá trị `-soft` cho dark mode: **[CHƯA QUYẾT]**.

**Icon môn học**: một khuôn ô vuông bo `16px`, nền pastel của NHÓM, ruột là một glyph Lucide màu
đậm của nhóm. KHÔNG mua bộ icon 3D lúc này.
