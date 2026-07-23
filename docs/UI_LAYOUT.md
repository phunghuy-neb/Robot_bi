# Bố cục & Wireframe — Parent App Robot Bi

> Cập nhật: 2026-07-22 · Nguồn quyết định: phiên thiết kế 2026-07-22
> (`docs/_archive/DECISIONS_2026-07-22.md`) · Nguồn sự thật token/luật: `docs/DESIGN_SPEC.md`

Cách đọc tài liệu này:

- Parent shell = `frontend/parent_app/` (React + Vite, app chính thức). `frontend/parent_v2/` là tham chiếu thiết kế (không phát triển thêm, không xoá).
- Số đo chỉ mang tính thi công (phiên chốt chưa nêu) được đánh dấu **(đề xuất)** — được phép chỉnh khi dựng thật, miễn không phá luật đã chốt.
- Bố cục "Học tập" **không còn ở file này** — Học tập là shell/mode độc lập, spec ở `docs/LEARNING_SPACE.md`.
- Khung kẻ trong wireframe chỉ là **ranh giới vùng** để đọc bản vẽ.

---

## 0. Khung app chung

### 0.1 Điều hướng — MỘT breakpoint duy nhất

```
< 1024px   →  BỐ CỤC DỌC   — thanh tab dưới đáy
≥ 1024px   →  BỐ CỤC NGANG — sidebar trái 240px
```

Chỉ **1 breakpoint** trong toàn bộ parent shell. **Cấm thêm breakpoint thứ hai.**

Nav có **5 tab**, thứ tự cố định, icon Lucide outline — **tất cả 5 tab dùng icon thường cùng một bộ**:

| # | Tab | Ghi chú |
|---|---|---|
| 1 | Trang chủ | |
| 2 | Giám sát | |
| 3 | **Báo cáo** | đổi tên từ "Theo dõi" — route giữ `/theo-doi` |
| 4 | **Liên lạc** | gọi + nhắn tin |
| 5 | Thêm | gộp toàn bộ nhóm QUẢN LÝ |

**5 tab là trần cứng.** Thanh tab điện thoại không chịu được tab thứ 6.

**"Học tập" KHÔNG còn là tab.** Trở thành **shell/mode độc lập**, vào bằng nút **"Chế độ học cho bé"** đặt ở vị trí nổi bật, tách khỏi nhóm 5 tab. Ở <1024, nút này thành thanh ngang ngay trên thanh tab.

Lý do đổi "Theo dõi" → "Báo cáo": "theo dõi" mang sắc giám sát, trong khi nội dung tab thuần là báo cáo quá trình học. Chỉ đổi **nhãn hiển thị**, route path giữ nguyên.

Luật icon áp cho toàn app: chỉ một bộ Lucide outline; strokeWidth 1.5 với icon 20–24px, 1.75 với icon 16–18px; tô bằng `currentColor`; căn giữa bằng flex; mỗi hàng chỉ 1 icon. Trạng thái active của mục nav = **viên nền + nhãn đậm**, không dùng biến thể filled.

```
<1024 — thanh tab dính đáy                  ≥1024 — sidebar trái
┌──────────────────────────────┐            ┌─────────────┬──────────────────┐
│                              │            │   240px     │                  │
│        nội dung màn          │            │             │   nội dung       │
│                              │            │ [ ] Trang chủ                   │
│                              │            │ [ ] Giám sát │                  │
│ [ Chế độ học cho bé ]        │ thanh ngang│ [ ] Báo cáo  │                  │
├──────────────────────────────┤            │ [ ] Liên lạc │                  │
│ [Trang chủ][Giám sát][Báo    │            │ [ ] Thêm     │                  │
│  cáo][Liên lạc][Thêm]        │            │ ─────────── │                  │
└──────────────────────────────┘            │ [Chế độ học] │                  │
  vùng chạm mỗi mục ≥44px                   └─────────────┴──────────────────┘
```

### 0.2 Container & lề

| Thành phần | Giá trị |
|---|---|
| Breakpoint | `1024px` — duy nhất |
| `max-width` nội dung | **`1440px`** |
| Sidebar | `240px` cố định, từ 1024 |
| Padding trang | `clamp(16px, 3vw, 40px)` |
| Gap giữa khối | `clamp(12px, 2vw, 24px)` |
| Icon | `clamp(28px, 3vw, 40px)` |
| Thẻ trạng thái con | `minmax(300px, 1fr)` + `auto-fit` |
| Thẻ hành động | `minmax(180px, 1fr)` + `auto-fit` |
| Hẹp nhất hỗ trợ | `320px` |

**Cấm đóng cứng px** cho icon / gap / padding.

Không để khoảng trắng thừa hai bên ở màn thường (~1080p). Lề chỉ xuất hiện khi vượt `max-width`.

### 0.3 Luật cuộn

| Màn | ≥1024 | <1024 |
|---|---|---|
| Trang chủ | nhắm vừa 1 màn (1–3 con); đông hơn → cuộn nhẹ | cuộn bình thường |
| Giám sát | vừa 1 màn | cuộn bình thường |
| Báo cáo | **được phép cuộn** (ngoại lệ có chủ đích) | cuộn bình thường |
| Liên lạc | trang không cuộn; chỉ cuộn TRONG khung tin nhắn | cuộn trong khung chat |
| Thêm | cuộn nếu dài | cuộn bình thường |

**Cấm tuyệt đối:** `overflow: hidden` để chặn cuộn · `100vh` (dùng `100dvh`).

Nhắm "vừa 1 màn" phải **chừa khoảng đệm ~5–10%** chiều cao để hấp thụ bookmark bar / zoom. Giữ `overflow-y: auto` làm van an toàn.

Không màn nào được cuộn ngang ở cấp trang.

### 0.4 Luật lưới thẻ

Dùng `grid-template-columns: repeat(auto-fit, minmax(Npx, 1fr))` cho các hàng thẻ. **Cấm `auto-fill`.**

Giá trị `minmax` theo bảng ở mục 0.2.

> **Ba luật lưới cũ đã BỎ** (2026-07-22) vì mâu thuẫn cơ học với `auto-fit`: trần thẻ `max-width 380px` · khe giữa thẻ cố định `16px` · "hàng cuối không được lẻ 1 thẻ". `auto-fit` cố ý cho thẻ giãn theo `1fr` và gap cố ý co giãn theo `clamp()`, nên ba luật này không thể cùng đúng. Luật "BỐN MÀN CHÍNH KHÔNG CÓ LƯỚI THẺ NÀO" và "số cột tường minh theo breakpoint" cũng đã bỏ.

### 0.5 Chống "mobile kéo giãn"

Bố cục desktop phải reflow **cả bên trong từng thẻ**, không chỉ đổi số cột ngoài cùng. Nội dung trong thẻ trải theo hàng ngang, không chồng dọc kiểu mobile.

Kiểm chứng: che sidebar, nếu vùng nội dung trông như trang điện thoại phóng to → sai.

### 0.6 Ràng buộc chữ – màu – mascot – FAB chi phối mọi wireframe bên dưới

**Chữ** — thang cỡ **14 / 16 / 20 / 40**, tối đa 4 mức mỗi màn. Line-height: 40 → **1.2** (sàn cứng để không cụt dấu tiếng Việt ế ữ ộ ằ), 20 → 1.4, 16 → 1.6, 14 → 1.5. Số liệu dùng `tabular-nums`. Nhãn KPI được phép 2 dòng và có min-height cố định.

**Cỡ chữ KHÔNG co giãn theo màn.** Type scale cố định ở mọi bề rộng. **Cấm** `clamp()`/`vw` cho `font-size`. Màn to hơn → lề rộng ra, chữ giữ nguyên.

Cỡ 40 dùng cho **tiêu đề trang / lời chào**, nhưng **không đếm cứng, không bắt buộc**. Màn không có phần tử cỡ 40 là hợp lệ.

**Font** — theo BỀ MẶT: parent shell dùng **Be Vietnam Pro**; Learning Space và robot display dùng **Baloo 2**. Bảng đầy đủ: `docs/DESIGN_SPEC.md`.

**Màu** — tím **#6D5FE8** là sắc bão hoà duy nhất của parent shell; **đỏ chỉ dành cho nút DỪNG và cảnh báo an toàn**; Trang chủ tối đa **2 sắc bão hoà**. Màu nhóm môn `--subj-*` **không còn thuộc parent shell** — chuyển sang `docs/LEARNING_SPACE.md`.

**Mascot Bi trong app** — avatar mặt Bi **32px**, ô vuông bo góc (là ảnh của màn hình vuông 1:1 thật của robot); được xuất hiện mọi nơi, kể cả cạnh cảnh báo. **Không** có Bi cỡ lớn ăn mừng. Animation chỉ dùng `transform` + `opacity`, bọc trong `prefers-reduced-motion`.

**Trợ lý Bi (FAB)** — FAB **hình tròn**, chỉ icon, không chữ (kiểu nút liên hệ trên web thương mại điện tử). Lý do đổi từ pill: pill chiếm nhiều chiều ngang, che nội dung bên dưới.

Giữ nguyên từ luật cũ:

- Có mặt ở **mọi breakpoint**; không có khung chat ghim cạnh nào
- Vị trí mặc định góc **phải dưới**; **ngoại lệ màn Giám sát: góc TRÁI** (xa nút DỪNG)
- Ở <1024, đáy FAB cách mép dưới đủ để không đè thanh tab; tôn trọng safe-area
- Khi bé đang làm bài: FAB **bị gỡ khỏi DOM** (không phải ẩn bằng CSS); nộp bài xong quay lại
- Nguyên tắc bất biến: **Bi giúp HỌC, không giúp QUA BÀI** — khoá lúc làm, mở lúc chữa

**Nhãn theo ngữ cảnh → `aria-label` / tooltip.** Nút chỉ-icon bắt buộc có tên khả truy cập theo WCAG, nên bảng nhãn cũ trở thành tên khả truy cập, không phải chữ hiển thị:

| Màn | `aria-label` |
|---|---|
| Trang chủ | "Hỏi Bi về hôm nay" |
| Hub học tập | "Hỏi Bi nên học gì" |
| Trang môn | "Hỏi Bi cách học" |
| Màn setup luyện/đề | "Hỏi Bi nên chọn cấu hình nào" |
| **TRONG lúc làm bài** | **Gỡ khỏi DOM** |
| Sau khi nộp / hết giờ | Gắn lại: "Hỏi Bi cách giải" |

### 0.7 Trục người dùng ảnh hưởng hiển thị

Ba trục **độc lập** nhau:

1. **Trình độ nội dung** theo NGƯỜI HỌC (3–18 tuổi) — quyết định đề/bài/lộ trình hiển thị.
2. **Role** `child` / `member` / `owner` — quyết định quyền; mặt nạ quyền làm **bằng cờ, không bằng route**.
3. **Mood giao diện** theo NGƯỜI XEM: người học ≤10 tuổi → playful, ≥11 → gọn; phụ huynh có quyền ghi đè.

Role `member` **không thấy Giám sát** → nav của member còn **4 mục trên tổng 5** (Trang chủ · Báo cáo · Liên lạc · Thêm). Thứ tự các mục còn lại giữ nguyên.

Bộ chọn người học chỉ hiện khi gia đình có **>1 người học**.

---

## 1. Trang chủ

### 1a. Nguyên tắc

**Thuần hiển thị thông tin. KHÔNG chứa nút hành động** — ngoại lệ duy nhất: **khối cảnh báo được phép có nút** (Mở camera / Đã xử lý), vì cảnh báo cần xử lý tức thì.

Chỉ hiện **tổng quan**. Chi tiết từng con nằm ở lớp sau (bấm vào thẻ con).

**Ba nút hành động nhanh cũ (Tạm dừng / Giao bài / Hỏi Bi) bị GỠ khỏi Trang chủ:**

- Tạm dừng robot → Giám sát
- Giao bài cho con → màn chi tiết từng con
- Hỏi Bi về con → lối tắt trong sidebar

### 1b. Thứ tự khối

**Không cảnh báo (mặc định thường ngày):**

1. Lời chào — nội dung đổi theo trạng thái ("mọi thứ đều ổn")
2. Trạng thái các con — mỗi con một dòng ngang
3. Ô "Vị trí robot" (placeholder) + "Nhắc nhở hôm nay" — hai ô cạnh nhau

**Có cảnh báo:**

1. Lời chào — đổi thành "Có N việc cần bạn xem"
2. **Khối cảnh báo** — chèn ngay sau lời chào, nổi trội nhất
3. Trạng thái các con
4. Vị trí robot + Nhắc nhở

```
≥1024
┌─────────┬──────────────────────────────────────────────────────┐
│ sidebar │ Lời chào / "Có N việc cần bạn xem"                   │
│  240px  ├──────────────────────────────────────────────────────┤
│         │ KHỐI CẢNH BÁO (chỉ khi có) — xếp chồng kiểu iPhone   │
│         ├──────────────────────────────────────────────────────┤
│         │ ┌ thẻ con ────┐ ┌ thẻ con ────┐ ┌ thẻ con ────┐      │
│         │ └─────────────┘ └─────────────┘ └─────────────┘      │
│         │   auto-fit minmax(300px, 1fr)                        │
│         ├──────────────────────────────────────────────────────┤
│         │ ┌ Vị trí robot (Sắp có) ┐ ┌ Nhắc nhở hôm nay ──────┐ │
│         │ └───────────────────────┘ └────────────────────────┘ │
└─────────┴──────────────────────────────────────────────────────┘
                                              ( Bi ) FAB tròn, góc phải dưới
```

### 1c. Khối cảnh báo — xếp chồng kiểu iPhone

- **1 cảnh báo bung đầy đủ** (tiêu đề, mô tả, thời gian, nút) + các cảnh báo còn lại là **vệt mỏng phía dưới** + dòng "Còn N cảnh báo khác · Xem tất cả".
- **3 hay 10 cảnh báo phải chiếm CÙNG chiều cao.** Đây là điều kiện để Trang chủ vừa 1 màn.
- 0 cảnh báo → khối **không chiếm chỗ**.
- Nút: `Mở camera ngay` (chính) · `Đã xử lý` (phụ).

### 1d. Ngôn ngữ cảnh báo

Khung **"dấu hiệu của X"**, không khẳng định.

- Đúng: "Dấu hiệu tiếng khóc kéo dài gần Bi Đậu"
- Sai: "Tôm đang khóc"

Mô tả chỉ nêu **cái Bi quan sát được** và **cái Bi đã làm**. Không suy diễn trạng thái tâm lý.

### 1e. Thẻ trạng thái con

Mỗi con **một dòng ngang**: avatar chữ cái · tên + badge trạng thái · một dòng thông tin gộp (hoạt động · vị trí · thời lượng · pin) · mũi tên phải.

**KHÔNG đưa vào Trang chủ:** ô số liệu lớn (35 phút, 3/3) · dòng nhận xét cảm xúc của Bi. Những thứ này thuộc màn chi tiết từng con.

Con có cảnh báo → viền cảnh báo + badge "Cần chú ý", nối cảnh báo với đúng đứa trẻ.

Số con **tùy gia đình** → dùng `auto-fit`.

### 1f. Nhắc nhở hôm nay

Cố định **3–4 dòng** + link "Xem tất cả". Không nở theo số lượng.

### 1g. Điện thoại

Một cột dọc, cuộn bình thường. Nút trong cảnh báo xếp dọc full width. Ô "Vị trí robot" rút thành **một dòng mỏng**, đặt **sau** Nhắc nhở (nội dung thật ưu tiên hơn placeholder). Nút "Chế độ học cho bé" thành thanh ngang ngay trên thanh tab.

---

## 2. Giám sát

**Nguyên tắc:** camera là nhân vật chính. Phụ huynh vào đây trước tiên để *xem con đang làm gì*.

**Một con tại một thời điểm**, đổi bằng segmented control ở đầu màn → màn cố định, không nở theo số con.

**Cấu trúc desktop:**

```
┌─────────┬──────────────────────────────────────────────────────┐
│ sidebar │ [ Tôm | Bi Đậu ]  segmented · robot · phòng · pin    │
│  240px  ├────────────────────────────────┬─────────────────────┤
│         │ ┌ camera 16:10 ──────────────┐ │ Hoạt động gần đây   │
│         │ │ ● Trực tiếp                │ │  ·                  │
│         │ │                            │ │  ·                  │
│         │ └────────────────────────────┘ │  ·                  │
│         │ [Tạm dừng][Nghe][Nói][Chụp]    │ Xem tất cả          │
│         │ [◄][►][▲][▼]  [Về dock]        │                     │
│         │            ~2/3                │        ~1/3         │
└─────────┴────────────────────────────────┴─────────────────────┘
 ( Bi ) FAB tròn — GÓC TRÁI dưới, xa nút điều khiển bên phải
```

**Nút:** Tạm dừng · Nghe · Nói · **Chụp ảnh** · cụm 4 phím di chuyển · **Về dock** (chưa có phần cứng — xem mục 9)

**KHÔNG đưa nút gọi video vào Giám sát.** Gọi đã chuyển sang tab Liên lạc. Lý do: xem camera là **quan sát thụ động**, gọi video là **tương tác chủ động** (con biết, phải nhận cuộc gọi). Để lẫn cùng hàng nút gây bấm nhầm.

**Điện thoại:** camera đổi sang **4:3**. Cụm phím di chuyển phóng to **52×44px** mỗi phím (desktop dùng chuột nên nhỏ được; ngón tay cần ≥44px).

---

## 3. Báo cáo

### 3a. Nguyên tắc nền

> **Bi được ĐẾM và TRÍCH DẪN, không được ĐOÁN.**

| Được phép | CẤM |
|---|---|
| Đếm hành vi quan sát được: "cười 11 lần", "im lặng 5 phút" | Suy nội tâm từ sắc mặt: "trông buồn", "có vẻ mệt" |
| Trích nguyên văn lời trẻ: "con mỏi mắt" | Diễn giải thành tình trạng: "có dấu hiệu suy nhược" |
| Dữ liệu đo được: thời lượng, giờ giấc, số lần | Mọi kết luận, chẩn đoán, đánh giá sức khỏe |

**CẤM TUYỆT ĐỐI:** điểm số cảm xúc ("Chỉ số vui vẻ 78/100") · trạng thái tổng kết sức khỏe ("Bình thường"/"Bất thường") · chẩn đoán qua ngoại hình/sắc mặt/camera · mọi thang đo quy trạng thái nội tâm của trẻ thành con số.

**Lý do:** rủi ro lớn nhất không phải báo động nhầm mà là **trấn an nhầm** — phụ huynh thấy "bình thường" nên bỏ qua dấu hiệu con ốm thật.

### 3b. Cấu trúc

Đầu màn: chọn con + chọn phạm vi **Ngày / Tuần / Tháng** (mặc định Tuần).

Ba khối, thứ tự cố định — từ dữ liệu chắc chắn nhất đến suy luận mềm nhất:

**Khối 1 — Học tập:** 3 ô số (tổng thời gian · việc hoàn thành · ngày học đều) + biểu đồ cột theo ngày + dòng tóm tắt môn học.

**Khối 2 — Dấu hiệu cảm xúc ghi nhận được:** danh sách quan sát, **không phải biểu đồ, không phải điểm số**. Mỗi dòng có mô tả + thời điểm + **nguồn ghi nhận** ("qua giọng nói", "qua hội thoại") để phụ huynh tự đánh giá độ tin cậy.

**Khối 3 — Nhịp sinh hoạt** *(tên bắt buộc, KHÔNG dùng "Sức khỏe")*:

- Ô trái: thời gian trung bình mỗi ngày (học · chơi · học liên tục dài nhất)
- Ô phải: **"Con có nhắc đến"** — trích nguyên văn lời trẻ + thời điểm + ngữ cảnh
- Dòng bắt buộc: *"Đây là lời con nói với Bi, chưa qua diễn giải. Bi không đánh giá tình trạng sức khỏe của con."*

**Cuối trang — dòng miễn trừ bắt buộc:** *"Báo cáo ghi lại những gì Bi quan sát được, không phải chẩn đoán. Bi có thể bỏ sót hoặc hiểu nhầm. Nếu bạn lo lắng về sức khỏe hay tâm lý của con, hãy trao đổi trực tiếp với con và với bác sĩ."*

### 3c. Mô hình cảnh báo hai tầng

Áp dụng khi trẻ **tự nói** về tình trạng của mình.

| Tầng | Nội dung | Xử lý |
|---|---|---|
| **CỨNG** | đau, sốt, nôn, chảy máu, khó thở, ngã | **Cảnh báo ngay lần đầu**, không chờ lặp |
| **MỀM** | mệt, mỏi mắt, buồn ngủ, không muốn học | Ghi Báo cáo; cảnh báo khi lặp đủ ngưỡng |
| **TÙY CHỈNH** | phụ huynh tự thêm | Phụ huynh chọn xếp tầng cứng hay mềm |

- Danh sách tầng CỨNG **thêm được, KHÔNG xoá được, KHÔNG tắt được**.
- Ngưỡng lặp tầng MỀM: phụ huynh tự đặt, **mặc định 2 lần/ngày** (fail-closed).
- Mọi lời trẻ nói đều **ghi vào Báo cáo**, bất kể có đủ ngưỡng cảnh báo hay không.

**Lý do tầng cứng không chờ lặp:** trẻ 3–5 tuổi thường nói một lần rồi thôi, không biết nhắc lại. Chờ lặp = có trường hợp không bao giờ báo.

### 3d. Điện thoại

Ba ô số xếp ngang, rút gọn chữ ("4g20", "việc xong"). Hai ô Nhịp sinh hoạt xếp dọc. Dòng môn học gộp một dòng ngắn.

---

## 4. Liên lạc

**Nguyên tắc:** gọi thoại, gọi video, nhắn tin giữa phụ huynh và con, **đi qua robot**.

**Liên lạc với phụ huynh KHÔNG BAO GIỜ là phần thưởng.** Cấm gán điều kiện sao, thành tích học tập, hay hành vi để mở khoá quyền gọi/nhắn.

**Quyền nhắn tin:**

- **Mặc định TẮT cho mọi bé** (fail-closed)
- **Phụ huynh tự bật cho từng bé** — không tự động mở theo tuổi
- Bé chưa bật: hiển thị "Chỉ gọi được", **không hiện ô nhập tin nhắn**
- Bé chưa có robot: không liên lạc được, ghi rõ lý do
- Cài đặt quyền đặt trong **"Thêm"**

```
≥1024 — 3 cột
┌─────────┬──────────────────┬───────────────────────────────────┐
│ sidebar │ danh sách liên   │ [tên con]        [Gọi thoại][Gọi  │
│  240px  │ lạc              │                          video]   │
│         │ · avatar         ├───────────────────────────────────┤
│         │ · tên · tuổi     │                                   │
│         │ · tin cuối HOẶC  │   khung trò chuyện (CHỈ vùng này  │
│         │   trạng thái     │   được cuộn)                      │
│         │   quyền          │                                   │
│         │ · badge chưa đọc ├───────────────────────────────────┤
│         │                  │ "Tin nhắn hiển thị trên màn hình  │
│         │                  │  [tên robot]"                     │
└─────────┴──────────────────┴───────────────────────────────────┘
```

**Điện thoại — 2 màn tách rời:** màn danh sách (có thanh tab) → màn chat (**ẩn thanh tab**, có mũi tên quay lại, nút gọi thu thành icon).

**Dòng bắt buộc trong khung chat:** *"Tin nhắn hiển thị trên màn hình [tên robot]"* — vì con không có thiết bị riêng.

---

## 5. Thêm

Một cột hẹp canh giữa. Mỗi mục là một hàng danh sách (không phải thẻ). Nhóm phân tách bằng **KHOẢNG CÁCH**, không bằng khung/viền.

**Danh sách mục (chốt 2026-07-22):**

| Nhóm | Mục |
|---|---|
| **QUẢN LÝ** | Gia đình & Quyền · Robot · Cài đặt · Gói & Tài khoản |
| **KHÁC** | Trợ giúp · Về Robot Bi · Đăng xuất |

**Thẻ tài khoản** (avatar, vai trò, đăng xuất) đặt **cuối**.

```
┌─────────────────────────────┐
│ Thêm                        │
├─ cách nhóm ─────────────────┤
│ QUẢN LÝ                     │
│ (icon) Gia đình & Quyền   ▸ │
│ (icon) Robot              ▸ │
│ (icon) Cài đặt            ▸ │
│ (icon) Gói & Tài khoản    ▸ │
├─ cách nhóm ─────────────────┤
│ KHÁC                        │
│ (icon) Trợ giúp           ▸ │
│ (icon) Về Robot Bi        ▸ │
│ (icon) Đăng xuất          ▸ │
├─ cách nhóm ─────────────────┤
│ ┌ thẻ tài khoản ──────────┐ │
│ │ (avatar) tên · vai trò  │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

**Đã chuyển đi:** "Bạn bè & tin nhắn" → tab **Liên lạc** · "Khám phá" → **Learning Space**.

> ⚠ **Bốn mục CHƯA ĐỊNH VỊ**: Nhật ký · Nhiệm vụ & sao · Cách học · Nhịp sinh hoạt. Bốn mục này có trong "Thêm" cũ nhưng quyết định 2026-07-22 không nhắc tới. **Giữ nguyên trong "Thêm"** cho tới khi có quyết định — ghi ở `docs/IDEA_BACKLOG.md` mục "Chưa định vị sau khi đổi 5 tab".

Mục bị chặn theo role/cờ quyền thì **không render** (mặt nạ bằng cờ).

---

## 6. Chi tiết từng con

Mở khi bấm thẻ con ở Trang chủ. **Đây là nơi chứa mọi thứ đã cắt khỏi Trang chủ.**

**Màn này ĐƯỢC PHÉP có nút hành động** — nguyên tắc "thuần thông tin" chỉ áp cho Trang chủ.

1. **Header** — nút quay lại · avatar · tên + badge trạng thái · dòng thông tin (tuổi · lớp · robot · phòng · pin)
2. **Ba ô số** — phút học hôm nay · việc đã xong · chuỗi ngày học
3. **Bi ghi nhận hôm nay** — quan sát + lời trẻ nói, mỗi dòng có nguồn và thời điểm; kèm dòng *"Bi ghi lại điều quan sát được, không đánh giá tình trạng của con."*
4. **Hoạt động hôm nay** — timeline + "Xem tất cả"
5. **Hàng nút** — Xem [tên] · Nhắn cho [tên] · Giao bài · Báo cáo đầy đủ

Áp dụng nguyên tắc mục 3a.

---

## 7. Cuộc gọi

> Chi tiết cơ chế quyền: `docs/CALL_SPEC.md`. Mục này chỉ mô tả **giao diện**.

### 7a. Đang gọi (phía phụ huynh)

- Header: tên con · "Qua [robot] · [phòng]" · đồng hồ đếm
- Khung video + ô tự xem nhỏ góc dưới phải · badge "Đang kết nối"
- **Dòng bắt buộc:** *"[tên con] đang thấy bạn trên màn hình [robot]"* — phân biệt rõ gọi hai chiều với xem camera ở Giám sát
- Nút: Tắt mic · Tắt camera · Chỉ thoại · **Chụp màn hình** · Kết thúc

**Nút chụp màn hình CHỈ dành cho phụ huynh.** Người gọi vòng ngoài (ông bà, người thân) **KHÔNG** được chụp. Quyền gắn với **vai trò người gọi**, không gắn với màn hình.

### 7b. Chờ duyệt (người gọi KHÔNG nằm trong danh sách đã duyệt trước)

- Banner "Cần bạn duyệt" · avatar + tên người gọi + "muốn gọi video cho [tên con]"
- **Đếm ngược + nói trước hậu quả:** *"Còn N giây để duyệt. Hết thời gian, cuộc gọi tự chuyển thành chỉ thoại."*
- **Ba lựa chọn:** Cho gọi video · Chỉ cho gọi thoại · Từ chối

### 7c. Đã hạ cấp

- Banner "Đã chuyển sang chỉ thoại" + giải thích lý do
- **Nút "Bật video" vẫn còn** — phụ huynh đổi ý lúc nào cũng được

### 7d. Quy tắc

**Hết giờ = HẠ CẤP, không phải TỪ CHỐI.** Cuộc gọi vẫn diễn ra, chỉ mất video. Lý do: phụ huynh bận không kịp bấm thì bà ngoại vẫn nói chuyện được với cháu — không cắt đứt liên lạc gia đình. Nhưng video, thứ nhạy cảm hơn, không tự mở khi chưa ai duyệt.

---

## 8. Trạng thái lỗi / offline

### 8a. Bốn nguyên tắc bắt buộc

1. **"Không có dữ liệu" KHÔNG BAO GIỜ được trông giống "mọi thứ ổn".** Robot offline = phụ huynh đang không giám sát được con → phải nổi bật như một cảnh báo, không phải icon xám nhỏ.
2. **Luôn ghi mốc thời gian của dữ liệu cuối.** "Thông tin cuối lúc 15:40". Không có mốc này, số liệu cũ trông y hệt số liệu mới.
3. **Nói cần làm gì, không chỉ báo lỗi.** Kèm hành động khắc phục.
4. **Không hiển thị lỗi kỹ thuật.** Không mã lỗi, không "connection timeout".

### 8b. Các trạng thái

| Màn | Trạng thái | Nội dung |
|---|---|---|
| Trang chủ | Robot mất kết nối | Khối nổi bật: "Không kết nối được [robot] từ [giờ]" + "Trong lúc này Bi không ghi nhận được gì về [tên con]" + nút Thử lại / Cách khắc phục |
| Thẻ con | Robot offline | Badge "Mất kết nối", avatar xám, "Thông tin cuối lúc [giờ]" |
| Giám sát | Mất kết nối | Khung camera thay bằng "Không xem được [robot]" + lý do + nút Thử lại |
| Báo cáo | Chưa đủ dữ liệu | "[tên con] mới học cùng Bi được N ngày" + nút "Xem báo cáo theo ngày" |
| Mọi màn | Phụ huynh mất mạng | "Bạn đang ngoại tuyến · Thông tin hiển thị là lúc [giờ], có thể đã cũ" |

### 8c. Pin và dock — SHIP ĐƯỢC NGAY

Ba mức, không phải một:

| Mức | Hiển thị |
|---|---|
| ~25% | Nhắc nhẹ: "[robot] còn 25% pin — khoảng 45 phút nữa sẽ tắt · Đặt Bi lên dock sạc khi con nghỉ." |
| ~12% | Cảnh báo: "[robot] còn 12% pin — khoảng 20 phút nữa sẽ tắt · Đặt Bi lên dock sạc giúp con." |
| Đã tắt | "[robot] đã tắt vì hết pin lúc [giờ] · Trong lúc này Bi không ghi nhận được gì về [tên con]." |

Thời gian còn lại tính từ % pin + tốc độ tiêu hao. **Không cần phần cứng mới.**

### 8d. Pin và dock — TƯƠNG LAI, KHÔNG IMPLEMENT

> Cần **LIDAR** + **điều hướng tự động**. Cả hai chưa có (`STATUS_MAP` ghi auto-dock / navigation / follow-me đều 🔴 Stub). LIDAR mới ở mức kế hoạch.

- "[robot] còn 15% pin — đang tự về dock sạc · Còn khoảng N phút nữa Bi về tới nơi."
- "[robot] đã về dock và đang sạc · Khoảng N phút nữa đầy pin."
- "[robot] không tìm thấy dock sạc · Bi đã tìm quanh nhưng không thấy dock. Có thể dock bị che hoặc đã chuyển chỗ. Đặt Bi lên dock sạc giúp con." + nút Tìm lại / Đặt lại vị trí dock

**Lưu ý thiết kế:** câu kết *"Đặt Bi lên dock sạc giúp con"* giống nhau ở cả hai nhóm. Khi có điều hướng tự động, **thêm nhánh mới vào trước**, không sửa nhánh hiện tại.

---

## 9. Quy tắc cho tính năng chưa có phần cứng

Ranh giới: **hành động thì giấu được tới lúc bấm, thông tin thì không.**

| Loại | Cách làm |
|---|---|
| **Nút hành động** (Về dock…) | Hiển thị **bình thường**, không làm mờ. Bấm vào → thông báo **"Chức năng sắp ra mắt"** |
| **Thẻ/ô hiển thị giá trị** (Vị trí robot…) | Hiển thị **"Sắp có"** ngay từ đầu, viền đứt, tông mờ |

**Lý do:** nút chết chỉ gây hụt hẫng lúc bấm. Nhưng ô thông tin trông như bình thường khiến phụ huynh **tưởng đang nhìn dữ liệu thật ngay khi liếc qua** — với app giám sát trẻ, hiểu nhầm vị trí con là nghiêm trọng.

**Áp dụng ngay:**

- Ô "Vị trí robot" trên Trang chủ = **placeholder "Sắp có"**. CẤM vẽ sơ đồ mặt bằng nhà, CẤM hiển thị vị trí trên bản đồ, CẤM tạo dữ liệu giả.
- Nút "Về dock" ở Giám sát = hiển thị bình thường, bấm hiện "Chức năng sắp ra mắt".

---

## 10. Nghiệm thu

### 10a. Bốn mốc × bốn trạng thái = 16 tổ hợp bắt buộc pass

Đây là **bộ nghiệm thu BỔ SUNG**, không thay trọn các điều kiện dừng ở mục 10b.

| Mốc | Bố cục | Vùng nội dung | Kỳ vọng thẻ con |
|---|---|---|---|
| 390 | dọc | 390 | 1 cột |
| 1024 | ngang | ~784 | 2 cột |
| 1366 | ngang | ~1126 | 3 cột |
| 1920 | ngang | 1200 (chạm max-width) | 3 cột + lề |

Bốn trạng thái: **1 con · 3 con · 0 cảnh báo · 3 cảnh báo**.

Test 1366 phải **bật thanh bookmark**.

Máy ngoài 4 mốc không có luật riêng — tự rơi vào một trong hai bố cục. Máy lạ vỡ → sửa `minmax`/`clamp`, **KHÔNG thêm `@media`**.

### 10b. Điều kiện dừng còn hiệu lực

- [ ] **Trang chủ không quá 2 sắc màu bão hoà.** Cách kiểm: liệt kê mọi màu render trên Trang chủ ở trạng thái có cảnh báo (trạng thái nhiều màu nhất), đối chiếu độ bão hoà.
- [ ] **Qua WCAG AA đo bằng công cụ.** Cách kiểm: chạy công cụ kiểm tra độ tương phản + tab thứ tự tiêu điểm trên cả 5 tab, hai mood playful/gọn. Bao gồm `aria-label` của FAB tròn.
- [ ] **Không vỡ ở 390 / 1024 / 1366×768 / 1920.**

> Ba điều kiện dừng cũ đã BỎ 2026-07-22 (mâu thuẫn cơ học với `auto-fit` — xem mục 0.4): thẻ ≤380px · khe cố định 16px · hàng cuối không lẻ 1 thẻ. Điều kiện "không quá một phần tử cỡ 40" cũng đã bỏ (mục 0.6).
