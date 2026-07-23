# DECISIONS_2026-07-22.md — Biên bản quyết định phiên thiết kế

> ⚠ §1 (parent_v2 thay parent_app) ĐÃ BỊ ĐẢO NGƯỢC ngày 2026-07-23 — parent_app quay lại làm
> app chính thức. Các mục còn lại vẫn hiệu lực.

> ĐÃ HỢP NHẤT vào DESIGN_SPEC.md + UI_LAYOUT.md ngày 2026-07-22. Không đọc như spec hiện hành.
>
> Đủ 19 dòng checklist §15 đã thực hiện. Nơi nhận từng phần: `docs/DESIGN_SPEC.md` (font theo bề
> mặt, breakpoint 1024, lưới `auto-fit`, IA 5 tab, FAB tròn, điều kiện dừng) · `docs/UI_LAYOUT.md`
> (khung app 0.1–0.7, bố cục 5 tab + Chi tiết từng con + Cuộc gọi, trạng thái lỗi/offline, quy tắc
> "sắp ra mắt", nghiệm thu 16 tổ hợp) · `docs/LEARNING_SPACE.md` (bố cục Học tập tách ra + token
> `--subj-*`) · `docs/STATUS_MAP.md` §2 + `SYSTEM_MAP.md` + `docs/ARCHITECTURE.md` §4.1
> (parent_v2 thay parent_app) · `docs/IDEA_BACKLOG.md` (§14 việc còn mở + 4 mục chưa định vị).
>
> Ba quyết định thi công phát sinh khi hợp nhất, KHÔNG có trong file này: bảng nhãn FAB thành
> `aria-label` (WCAG bắt buộc cho nút chỉ-icon) · bỏ điều kiện dừng #1/#2/#3 (mâu thuẫn cơ học
> với `auto-fit`), §4.6 là bộ nghiệm thu BỔ SUNG chứ không thay trọn · bố cục Học tập tách sang
> file riêng thay vì xoá.

> Nguồn: phiên thiết kế 2026-07-22.
> **Mục đích: file trung chuyển.** Nội dung ở đây phải được hợp nhất vào `DESIGN_SPEC.md`,
> `UI_LAYOUT.md`, `STATUS_MAP.md`, `SYSTEM_MAP.md`. Sau khi hợp nhất xong → chuyển `_archive/`.
> Đây KHÔNG phải nguồn sự thật lâu dài.
>
> **⚠ Nhiều quyết định dưới đây ĐÈ LÊN luật đã khóa 2026-07-09/10.** Mỗi chỗ đè đều ghi rõ
> "THAY THẾ". Người hợp nhất phải xoá luật cũ, không để hai luật cùng tồn tại.

---

## 1. KIẾN TRÚC — `parent_v2` thay `parent_app`

**Quyết định:** `frontend/parent_v2/` là Parent App chính thức. `frontend/parent_app/` chuyển
trạng thái **DEPRECATED**.

**Ràng buộc bắt buộc:**
- `parent_app` **KHÔNG xoá ngay**. Giữ làm tham chiếu cho tới khi `parent_v2` nối API thật xong.
- Lý do: `parent_app/src/services/api.js` chứa ~150 hàm đã khớp contract thật (JWT/ticket auth,
  camera, WebSocket, quyền `child_can_*`, family scoping). `parent_v2` hiện **mock 100%**.
  Xoá trước khi port xong = mất lớp nối API, phần đắt nhất.
- Chỉ được xoá `parent_app` sau khi `parent_v2` chạy được trên API thật.
- `parent_app` từ nay **không phát triển thêm** — chỉ đọc để port.

**Cập nhật vào:** `STATUS_MAP.md` §2 (26 mục 🟢 của parent_app cần gắn nhãn DEPRECATED) ·
`SYSTEM_MAP.md` · `ARCHITECTURE.md` §4.1

---

## 2. FONT — hai họ, chia theo BỀ MẶT

**THAY THẾ** luật `DESIGN_SPEC`: *"một họ duy nhất Be Vietnam Pro"*.

| Bề mặt | Font |
|---|---|
| Parent shell (`parent_v2`) | **Be Vietnam Pro** |
| Learning Space (bé) | **Baloo 2** |
| Robot display | **Baloo 2** |

**Ranh giới theo BỀ MẶT, không theo thành phần.** Trong parent shell dùng Be Vietnam Pro cho
mọi thứ, kể cả nội dung nói về con. Cấm trộn font theo từng component — đó chính là lý do luật
cũ khoá một họ duy nhất.

**Việc phát sinh:** `parent_v2` hiện dùng **Baloo 2** — SAI, nó là parent shell.
Phải đổi sang Be Vietnam Pro.

**Type scale giữ nguyên:** 14 / 16 / 20 / 40px. Không đổi.

---

## 3. ĐIỀU HƯỚNG — 5 tab

**THAY THẾ** danh sách tab cũ (Trang chủ · Giám sát · Học tập · Theo dõi · Thêm).

| # | Tab | Ghi chú |
|---|---|---|
| 1 | Trang chủ | |
| 2 | Giám sát | |
| 3 | **Báo cáo** | đổi tên từ "Theo dõi" — route giữ `/theo-doi` |
| 4 | **Liên lạc** | MỚI — gọi + nhắn tin. Nâng cấp từ "Bạn bè & tin nhắn" trong Thêm |
| 5 | Thêm | gộp toàn bộ nhóm QUẢN LÝ |

**Thay đổi kèm theo:**
- **"Học tập" KHÔNG còn là tab.** Trở thành **shell/mode độc lập**, vào bằng nút
  "Chế độ học cho bé" đặt ở vị trí nổi bật, tách khỏi nhóm 5 tab.
- Lý do đổi "Theo dõi" → "Báo cáo": "theo dõi" mang sắc giám sát, trong khi nội dung tab thuần
  là báo cáo quá trình học. Chỉ đổi **nhãn hiển thị**, route path giữ nguyên.
- **5 tab là trần cứng.** Thanh tab điện thoại không chịu được tab thứ 6.

---

## 4. LUẬT MÀN HÌNH — THAY THẾ TOÀN BỘ `UI_LAYOUT` §0.1–0.4

> ⚠ Đây là chỗ đè nhiều nhất. Luật cũ phải xoá, không giữ song song.

### 4.1 Breakpoint — MỘT mốc duy nhất

**THAY THẾ** mô hình 3 hình thái (<768 bottom-nav · 768–1439 icon-rail 76px · ≥1440 sidebar 240px).

```
< 1024px   →  BỐ CỤC DỌC   — thanh tab dưới đáy
≥ 1024px   →  BỐ CỤC NGANG — sidebar trái 240px
```

Chỉ **1 breakpoint** trong toàn bộ parent shell. Cấm thêm breakpoint thứ hai.

### 4.2 Bảng giá trị

| Thành phần | Giá trị | Ghi chú |
|---|---|---|
| Breakpoint | `1024px` | duy nhất |
| `max-width` nội dung | **`1440px`** | **THAY THẾ** 1200px |
| Sidebar | `240px` cố định | từ 1024 (không phải từ 1440) |
| Padding trang | `clamp(16px, 3vw, 40px)` | |
| Gap giữa khối | `clamp(12px, 2vw, 24px)` | |
| Icon | `clamp(28px, 3vw, 40px)` | |
| Thẻ trạng thái con | `minmax(300px, 1fr)` + `auto-fit` | |
| Thẻ hành động | `minmax(180px, 1fr)` + `auto-fit` | |
| Hẹp nhất hỗ trợ | `320px` | |

### 4.3 Lưới — CHO PHÉP `auto-fit`

**THAY THẾ** luật cũ: *"BỐN MÀN CHÍNH KHÔNG CÓ LƯỚI THẺ NÀO"* + *"Không dùng lưới tự co giãn"*
+ số cột tường minh theo breakpoint.

Luật mới: dùng `grid-template-columns: repeat(auto-fit, minmax(Npx, 1fr))` cho các hàng thẻ.
Cấm `auto-fill`.

### 4.4 Cỡ chữ KHÔNG co giãn theo màn

Type scale cố định 14/16/20/40 ở mọi bề rộng. **Cấm** `clamp()`/`vw` cho `font-size`.
Màn to hơn → lề rộng ra, chữ giữ nguyên.

**Luật cũ "đúng MỘT phần tử cỡ 40 mỗi màn": CẦN QUYẾT** — xem §12 Việc còn mở.

### 4.5 Cuộn

| Màn | ≥1024 | <1024 |
|---|---|---|
| Trang chủ | nhắm vừa 1 màn (1–3 con); đông hơn → cuộn nhẹ | cuộn bình thường |
| Giám sát | vừa 1 màn | cuộn bình thường |
| Báo cáo | **được phép cuộn** (ngoại lệ có chủ đích) | cuộn bình thường |
| Liên lạc | trang không cuộn; chỉ cuộn TRONG khung tin nhắn | cuộn trong khung chat |
| Thêm | cuộn nếu dài | cuộn bình thường |

**Cấm tuyệt đối:** `overflow: hidden` để chặn cuộn · `100vh` (dùng `100dvh`) · đóng cứng px
cho icon/gap/padding.

Nhắm "vừa 1 màn" phải **chừa khoảng đệm ~5–10%** chiều cao để hấp thụ bookmark bar / zoom.
Giữ `overflow-y: auto` làm van an toàn.

### 4.6 Bốn mốc nghiệm thu (KHÔNG phải điều kiện rẽ nhánh)

| Mốc | Bố cục | Vùng nội dung | Kỳ vọng thẻ con |
|---|---|---|---|
| 390 | dọc | 390 | 1 cột |
| 1024 | ngang | ~784 | 2 cột |
| 1366 | ngang | ~1126 | 3 cột |
| 1920 | ngang | 1200 (chạm max-width) | 3 cột + lề |

Mỗi mốc × 4 trạng thái (1 con / 3 con / 0 cảnh báo / 3 cảnh báo) = **16 tổ hợp bắt buộc pass**.
Test 1366 phải **bật thanh bookmark**.

Máy ngoài 4 mốc không có luật riêng — tự rơi vào một trong hai bố cục. Máy lạ vỡ → sửa
`minmax`/`clamp`, **KHÔNG thêm `@media`**.

### 4.7 Chống "mobile kéo giãn"

Bố cục desktop phải reflow **cả bên trong từng thẻ**, không chỉ đổi số cột ngoài cùng. Nội dung
trong thẻ trải theo hàng ngang, không chồng dọc kiểu mobile.

Kiểm chứng: che sidebar, nếu vùng nội dung trông như trang điện thoại phóng to → sai.

Không để khoảng trắng thừa hai bên ở màn thường (~1080p). Lề chỉ xuất hiện khi vượt `max-width`.

---

## 5. TRANG CHỦ

### 5.1 Nguyên tắc

**Thuần hiển thị thông tin. KHÔNG chứa nút hành động** — ngoại lệ duy nhất: **khối cảnh báo
được phép có nút** (Mở camera / Đã xử lý), vì cảnh báo cần xử lý tức thì.

Chỉ hiện **tổng quan**. Chi tiết từng con nằm ở lớp sau (bấm vào thẻ con).

**Ba nút hành động nhanh cũ (Tạm dừng / Giao bài / Hỏi Bi) bị GỠ khỏi Trang chủ:**
- Tạm dừng robot → Giám sát
- Giao bài cho con → màn chi tiết từng con
- Hỏi Bi về con → lối tắt trong sidebar

### 5.2 Thứ tự khối

**Không cảnh báo (mặc định thường ngày):**
1. Lời chào — nội dung đổi theo trạng thái ("mọi thứ đều ổn")
2. Trạng thái các con — mỗi con một dòng ngang
3. Ô "Vị trí robot" (placeholder) + "Nhắc nhở hôm nay" — hai ô cạnh nhau

**Có cảnh báo:**
1. Lời chào — đổi thành "Có N việc cần bạn xem"
2. **Khối cảnh báo** — chèn ngay sau lời chào, nổi trội nhất
3. Trạng thái các con
4. Vị trí robot + Nhắc nhở

### 5.3 Khối cảnh báo — xếp chồng kiểu iPhone

- **1 cảnh báo bung đầy đủ** (tiêu đề, mô tả, thời gian, nút) + các cảnh báo còn lại là **vệt
  mỏng phía dưới** + dòng "Còn N cảnh báo khác · Xem tất cả".
- **3 hay 10 cảnh báo phải chiếm CÙNG chiều cao.** Đây là điều kiện để Trang chủ vừa 1 màn.
- 0 cảnh báo → khối **không chiếm chỗ**.
- Nút: `Mở camera ngay` (chính) · `Đã xử lý` (phụ).

### 5.4 Ngôn ngữ cảnh báo

Khung **"dấu hiệu của X"**, không khẳng định.
- Đúng: "Dấu hiệu tiếng khóc kéo dài gần Bi Đậu"
- Sai: "Tôm đang khóc"

Mô tả chỉ nêu **cái Bi quan sát được** và **cái Bi đã làm**. Không suy diễn trạng thái tâm lý.

### 5.5 Thẻ trạng thái con

Mỗi con **một dòng ngang**: avatar chữ cái · tên + badge trạng thái · một dòng thông tin gộp
(hoạt động · vị trí · thời lượng · pin) · mũi tên phải.

**KHÔNG đưa vào Trang chủ:** ô số liệu lớn (35 phút, 3/3) · dòng nhận xét cảm xúc của Bi.
Những thứ này thuộc màn chi tiết từng con.

Con có cảnh báo → viền cảnh báo + badge "Cần chú ý", nối cảnh báo với đúng đứa trẻ.

Số con **tùy gia đình** → dùng `auto-fit`.

### 5.6 Nhắc nhở hôm nay

Cố định **3–4 dòng** + link "Xem tất cả". Không nở theo số lượng.

### 5.7 Điện thoại

Một cột dọc, cuộn bình thường. Nút trong cảnh báo xếp dọc full width. Ô "Vị trí robot" rút
thành **một dòng mỏng**, đặt **sau** Nhắc nhở (nội dung thật ưu tiên hơn placeholder).
Nút "Chế độ học cho bé" thành thanh ngang ngay trên thanh tab.

---

## 6. GIÁM SÁT

**Nguyên tắc:** camera là nhân vật chính. Phụ huynh vào đây trước tiên để *xem con đang làm gì*.

**Một con tại một thời điểm**, đổi bằng segmented control ở đầu màn → màn cố định, không nở
theo số con.

**Cấu trúc desktop:**
- Đầu màn: segmented chọn con + dòng thông tin robot (tên · phòng · pin)
- Cột trái (~2/3): khung camera 16:10, badge "Trực tiếp" góc trên trái
- Dưới camera: hàng nút điều khiển
- Cột phải (~1/3): "Hoạt động gần đây" + "Xem tất cả"

**Nút:** Tạm dừng · Nghe · Nói · **Chụp ảnh** · cụm 4 phím di chuyển · **Về dock** (chưa có
phần cứng — xem §11)

**KHÔNG đưa nút gọi video vào Giám sát.** Gọi đã chuyển sang tab Liên lạc.
Lý do: xem camera là **quan sát thụ động**, gọi video là **tương tác chủ động** (con biết, phải
nhận cuộc gọi). Để lẫn cùng hàng nút gây bấm nhầm.

**Điện thoại:** camera đổi sang **4:3**. Cụm phím di chuyển phóng to **52×44px** mỗi phím
(desktop dùng chuột nên nhỏ được; ngón tay cần ≥44px).

---

## 7. BÁO CÁO

### 7.1 Nguyên tắc nền

> **Bi được ĐẾM và TRÍCH DẪN, không được ĐOÁN.**

| Được phép | CẤM |
|---|---|
| Đếm hành vi quan sát được: "cười 11 lần", "im lặng 5 phút" | Suy nội tâm từ sắc mặt: "trông buồn", "có vẻ mệt" |
| Trích nguyên văn lời trẻ: "con mỏi mắt" | Diễn giải thành tình trạng: "có dấu hiệu suy nhược" |
| Dữ liệu đo được: thời lượng, giờ giấc, số lần | Mọi kết luận, chẩn đoán, đánh giá sức khỏe |

**CẤM TUYỆT ĐỐI:** điểm số cảm xúc ("Chỉ số vui vẻ 78/100") · trạng thái tổng kết sức khỏe
("Bình thường"/"Bất thường") · chẩn đoán qua ngoại hình/sắc mặt/camera · mọi thang đo quy
trạng thái nội tâm của trẻ thành con số.

**Lý do:** rủi ro lớn nhất không phải báo động nhầm mà là **trấn an nhầm** — phụ huynh thấy
"bình thường" nên bỏ qua dấu hiệu con ốm thật.

### 7.2 Cấu trúc

Đầu màn: chọn con + chọn phạm vi **Ngày / Tuần / Tháng** (mặc định Tuần).

Ba khối, thứ tự cố định — từ dữ liệu chắc chắn nhất đến suy luận mềm nhất:

**Khối 1 — Học tập:** 3 ô số (tổng thời gian · việc hoàn thành · ngày học đều) + biểu đồ cột
theo ngày + dòng tóm tắt môn học.

**Khối 2 — Dấu hiệu cảm xúc ghi nhận được:** danh sách quan sát, **không phải biểu đồ, không
phải điểm số**. Mỗi dòng có mô tả + thời điểm + **nguồn ghi nhận** ("qua giọng nói", "qua hội
thoại") để phụ huynh tự đánh giá độ tin cậy.

**Khối 3 — Nhịp sinh hoạt** *(tên bắt buộc, KHÔNG dùng "Sức khỏe")*:
- Ô trái: thời gian trung bình mỗi ngày (học · chơi · học liên tục dài nhất)
- Ô phải: **"Con có nhắc đến"** — trích nguyên văn lời trẻ + thời điểm + ngữ cảnh
- Dòng bắt buộc: *"Đây là lời con nói với Bi, chưa qua diễn giải. Bi không đánh giá tình trạng
  sức khỏe của con."*

**Cuối trang — dòng miễn trừ bắt buộc:** *"Báo cáo ghi lại những gì Bi quan sát được, không
phải chẩn đoán. Bi có thể bỏ sót hoặc hiểu nhầm. Nếu bạn lo lắng về sức khỏe hay tâm lý của
con, hãy trao đổi trực tiếp với con và với bác sĩ."*

### 7.3 Mô hình cảnh báo hai tầng

Áp dụng khi trẻ **tự nói** về tình trạng của mình.

| Tầng | Nội dung | Xử lý |
|---|---|---|
| **CỨNG** | đau, sốt, nôn, chảy máu, khó thở, ngã | **Cảnh báo ngay lần đầu**, không chờ lặp |
| **MỀM** | mệt, mỏi mắt, buồn ngủ, không muốn học | Ghi Báo cáo; cảnh báo khi lặp đủ ngưỡng |
| **TÙY CHỈNH** | phụ huynh tự thêm | Phụ huynh chọn xếp tầng cứng hay mềm |

- Danh sách tầng CỨNG **thêm được, KHÔNG xoá được, KHÔNG tắt được**.
- Ngưỡng lặp tầng MỀM: phụ huynh tự đặt, **mặc định 2 lần/ngày** (fail-closed).
- Mọi lời trẻ nói đều **ghi vào Báo cáo**, bất kể có đủ ngưỡng cảnh báo hay không.

**Lý do tầng cứng không chờ lặp:** trẻ 3–5 tuổi thường nói một lần rồi thôi, không biết nhắc
lại. Chờ lặp = có trường hợp không bao giờ báo.

### 7.4 Điện thoại

Ba ô số xếp ngang, rút gọn chữ ("4g20", "việc xong"). Hai ô Nhịp sinh hoạt xếp dọc.
Dòng môn học gộp một dòng ngắn.

---

## 8. LIÊN LẠC

**Nguyên tắc:** gọi thoại, gọi video, nhắn tin giữa phụ huynh và con, **đi qua robot**.

**Liên lạc với phụ huynh KHÔNG BAO GIỜ là phần thưởng.** Cấm gán điều kiện sao, thành tích học
tập, hay hành vi để mở khoá quyền gọi/nhắn.

**Quyền nhắn tin:**
- **Mặc định TẮT cho mọi bé** (fail-closed)
- **Phụ huynh tự bật cho từng bé** — không tự động mở theo tuổi
- Bé chưa bật: hiển thị "Chỉ gọi được", **không hiện ô nhập tin nhắn**
- Bé chưa có robot: không liên lạc được, ghi rõ lý do
- Cài đặt quyền đặt trong **"Thêm"**

**Desktop — 3 cột:** sidebar · danh sách liên lạc (avatar, tên · tuổi, tin cuối hoặc trạng thái
quyền, badge chưa đọc) · khung trò chuyện (header có nút `Gọi thoại` + `Gọi video`).

**Điện thoại — 2 màn tách rời:** màn danh sách (có thanh tab) → màn chat (**ẩn thanh tab**, có
mũi tên quay lại, nút gọi thu thành icon).

**Dòng bắt buộc trong khung chat:** *"Tin nhắn hiển thị trên màn hình [tên robot]"* — vì con
không có thiết bị riêng.

---

## 9. CHI TIẾT TỪNG CON

Mở khi bấm thẻ con ở Trang chủ. **Đây là nơi chứa mọi thứ đã cắt khỏi Trang chủ.**

**Màn này ĐƯỢC PHÉP có nút hành động** — nguyên tắc "thuần thông tin" chỉ áp cho Trang chủ.

1. **Header** — nút quay lại · avatar · tên + badge trạng thái · dòng thông tin (tuổi · lớp ·
   robot · phòng · pin)
2. **Ba ô số** — phút học hôm nay · việc đã xong · chuỗi ngày học
3. **Bi ghi nhận hôm nay** — quan sát + lời trẻ nói, mỗi dòng có nguồn và thời điểm; kèm dòng
   *"Bi ghi lại điều quan sát được, không đánh giá tình trạng của con."*
4. **Hoạt động hôm nay** — timeline + "Xem tất cả"
5. **Hàng nút** — Xem [tên] · Nhắn cho [tên] · Giao bài · Báo cáo đầy đủ

Áp dụng nguyên tắc §7.1.

---

## 10. CUỘC GỌI

### Đang gọi (phía phụ huynh)
- Header: tên con · "Qua [robot] · [phòng]" · đồng hồ đếm
- Khung video + ô tự xem nhỏ góc dưới phải · badge "Đang kết nối"
- **Dòng bắt buộc:** *"[tên con] đang thấy bạn trên màn hình [robot]"* — phân biệt rõ gọi hai
  chiều với xem camera ở Giám sát
- Nút: Tắt mic · Tắt camera · Chỉ thoại · **Chụp màn hình** · Kết thúc

**Nút chụp màn hình CHỈ dành cho phụ huynh.** Người gọi vòng ngoài (ông bà, người thân) **KHÔNG**
được chụp. Quyền gắn với **vai trò người gọi**, không gắn với màn hình.

### Chờ duyệt (người gọi KHÔNG nằm trong danh sách đã duyệt trước)
- Banner "Cần bạn duyệt" · avatar + tên người gọi + "muốn gọi video cho [tên con]"
- **Đếm ngược + nói trước hậu quả:** *"Còn N giây để duyệt. Hết thời gian, cuộc gọi tự chuyển
  thành chỉ thoại."*
- **Ba lựa chọn:** Cho gọi video · Chỉ cho gọi thoại · Từ chối

### Đã hạ cấp
- Banner "Đã chuyển sang chỉ thoại" + giải thích lý do
- **Nút "Bật video" vẫn còn** — phụ huynh đổi ý lúc nào cũng được

### Quy tắc
- **Hết giờ = HẠ CẤP, không phải TỪ CHỐI.** Cuộc gọi vẫn diễn ra, chỉ mất video.
  Lý do: phụ huynh bận không kịp bấm thì bà ngoại vẫn nói chuyện được với cháu — không cắt đứt
  liên lạc gia đình. Nhưng video, thứ nhạy cảm hơn, không tự mở khi chưa ai duyệt.
- Chi tiết cơ chế quyền: `CALL_SPEC.md`. Mục này chỉ mô tả **giao diện**.

---

## 11. TRẠNG THÁI LỖI / OFFLINE

### Bốn nguyên tắc bắt buộc

1. **"Không có dữ liệu" KHÔNG BAO GIỜ được trông giống "mọi thứ ổn".** Robot offline = phụ huynh
   đang không giám sát được con → phải nổi bật như một cảnh báo, không phải icon xám nhỏ.
2. **Luôn ghi mốc thời gian của dữ liệu cuối.** "Thông tin cuối lúc 15:40". Không có mốc này,
   số liệu cũ trông y hệt số liệu mới.
3. **Nói cần làm gì, không chỉ báo lỗi.** Kèm hành động khắc phục.
4. **Không hiển thị lỗi kỹ thuật.** Không mã lỗi, không "connection timeout".

### Các trạng thái

| Màn | Trạng thái | Nội dung |
|---|---|---|
| Trang chủ | Robot mất kết nối | Khối nổi bật: "Không kết nối được [robot] từ [giờ]" + "Trong lúc này Bi không ghi nhận được gì về [tên con]" + nút Thử lại / Cách khắc phục |
| Thẻ con | Robot offline | Badge "Mất kết nối", avatar xám, "Thông tin cuối lúc [giờ]" |
| Giám sát | Mất kết nối | Khung camera thay bằng "Không xem được [robot]" + lý do + nút Thử lại |
| Báo cáo | Chưa đủ dữ liệu | "[tên con] mới học cùng Bi được N ngày" + nút "Xem báo cáo theo ngày" |
| Mọi màn | Phụ huynh mất mạng | "Bạn đang ngoại tuyến · Thông tin hiển thị là lúc [giờ], có thể đã cũ" |

### Pin và dock — SHIP ĐƯỢC NGAY

Ba mức, không phải một:

| Mức | Hiển thị |
|---|---|
| ~25% | Nhắc nhẹ: "[robot] còn 25% pin — khoảng 45 phút nữa sẽ tắt · Đặt Bi lên dock sạc khi con nghỉ." |
| ~12% | Cảnh báo: "[robot] còn 12% pin — khoảng 20 phút nữa sẽ tắt · Đặt Bi lên dock sạc giúp con." |
| Đã tắt | "[robot] đã tắt vì hết pin lúc [giờ] · Trong lúc này Bi không ghi nhận được gì về [tên con]." |

Thời gian còn lại tính từ % pin + tốc độ tiêu hao. **Không cần phần cứng mới.**

### Pin và dock — TƯƠNG LAI, KHÔNG IMPLEMENT

> Cần **LIDAR** + **điều hướng tự động**. Cả hai chưa có (`STATUS_MAP` ghi auto-dock /
> navigation / follow-me đều 🔴 Stub). LIDAR mới ở mức kế hoạch.

- "[robot] còn 15% pin — đang tự về dock sạc · Còn khoảng N phút nữa Bi về tới nơi."
- "[robot] đã về dock và đang sạc · Khoảng N phút nữa đầy pin."
- "[robot] không tìm thấy dock sạc · Bi đã tìm quanh nhưng không thấy dock. Có thể dock bị che
  hoặc đã chuyển chỗ. Đặt Bi lên dock sạc giúp con." + nút Tìm lại / Đặt lại vị trí dock

**Lưu ý thiết kế:** câu kết *"Đặt Bi lên dock sạc giúp con"* giống nhau ở cả hai nhóm. Khi có
điều hướng tự động, **thêm nhánh mới vào trước**, không sửa nhánh hiện tại.

---

## 12. QUY TẮC CHO TÍNH NĂNG CHƯA CÓ PHẦN CỨNG

Ranh giới: **hành động thì giấu được tới lúc bấm, thông tin thì không.**

| Loại | Cách làm |
|---|---|
| **Nút hành động** (Về dock…) | Hiển thị **bình thường**, không làm mờ. Bấm vào → thông báo **"Chức năng sắp ra mắt"** |
| **Thẻ/ô hiển thị giá trị** (Vị trí robot…) | Hiển thị **"Sắp có"** ngay từ đầu, viền đứt, tông mờ |

**Lý do:** nút chết chỉ gây hụt hẫng lúc bấm. Nhưng ô thông tin trông như bình thường khiến phụ
huynh **tưởng đang nhìn dữ liệu thật ngay khi liếc qua** — với app giám sát trẻ, hiểu nhầm vị
trí con là nghiêm trọng.

**Áp dụng ngay:**
- Ô "Vị trí robot" trên Trang chủ = **placeholder "Sắp có"**. CẤM vẽ sơ đồ mặt bằng nhà, CẤM
  hiển thị vị trí trên bản đồ, CẤM tạo dữ liệu giả.
- Nút "Về dock" ở Giám sát = hiển thị bình thường, bấm hiện "Chức năng sắp ra mắt".

---

## 13. NGUYÊN TẮC XUYÊN SUỐT (không đổi, nhắc lại để hợp nhất)

- **Fail-closed:** mọi quyền, phê duyệt, mặc định tuổi đều ở trạng thái hạn chế nhất.
- **WCAG AA bắt buộc** cho màu chữ cảnh báo/warning.
- **Ngôn ngữ "dấu hiệu"** cho mọi nội dung cảnh báo do AI suy luận.
- **Toàn bộ giao diện tiếng Việt.**
- Không hiển thị chỉ báo riêng khi phụ huynh đang xem camera (mô hình riêng tư đã khoá).

---

## 13B. NĂM LUẬT CŨ — ĐÃ QUYẾT

> Đây là các luật khoá 2026-07-09/10 mà bản phác hôm nay không có. Đã chốt xử lý từng cái.

### 13B.1 Luật "đúng MỘT phần tử cỡ 40 mỗi màn" — **BỎ**

**THAY THẾ** `UI_LAYOUT` §0.5: *"KHÔNG QUÁ MỘT phần tử cỡ 40 trên mỗi màn (hai cái là lỗi;
không cái nào là hợp lệ ở trạng thái chưa có chữ để nói)"*.

Luật mới: cỡ 40 dùng cho **tiêu đề trang / lời chào**, nhưng **không đếm cứng, không bắt buộc**.
Màn không có phần tử cỡ 40 là hợp lệ.

Type scale giữ nguyên 4 mức 14/16/20/40.

### 13B.2 Bi FAB — **GIỮ, đổi từ pill sang HÌNH TRÒN**

**THAY THẾ** `UI_LAYOUT` §0.5: *"FAB dạng pill ở mọi breakpoint… cao 48px, chữ 16 + icon 20"*.

Luật mới: FAB **hình tròn** (kiểu nút liên hệ trên web thương mại điện tử), chỉ icon, không chữ.
Lý do đổi: pill chiếm nhiều chiều ngang, che nội dung bên dưới.

Giữ nguyên từ luật cũ:
- Có mặt ở **mọi breakpoint**
- Vị trí mặc định góc **phải dưới**; **ngoại lệ màn Giám sát: góc TRÁI** (xa nút DỪNG)
- Ở <1024, đáy FAB cách mép dưới đủ để không đè thanh tab
- Khi bé đang làm bài: FAB **bị gỡ khỏi DOM** (không phải ẩn bằng CSS); nộp bài xong quay lại
- Không có khung chat ghim cạnh nào

### 13B.3 Icon tab Giám sát — **ĐỔI sang icon thường**

**THAY THẾ** `UI_LAYOUT` §0.1: *"riêng tab Giám sát dùng SVG mặt Bi (màu mắt `--bi-eye: #FFFFFF`
trên nền `--bi-face`)"*.

Luật mới: dùng icon thường, cùng bộ với 4 tab kia.

### 13B.4 Role `member` — **GIỮ tinh thần, đổi con số**

Luật cũ: member không thấy Giám sát → nav 4 mục (trên tổng 5).
Luật mới: member không thấy Giám sát → nav **4 mục trên tổng 5** (Trang chủ · Báo cáo · Liên lạc
· Thêm). Thứ tự các mục còn lại giữ nguyên.

Mặt nạ quyền làm **bằng cờ, không bằng route** (giữ nguyên luật cũ).

### 13B.5 Màu nhóm môn `--subj-*` — **CHUYỂN sang Learning Space**

Luật cũ: 5 màu nhóm môn chỉ xuất hiện trong khu Học tập, không bao giờ làm màu chữ.

Học tập giờ là **shell độc lập** → gỡ toàn bộ nhóm token `--subj-*` khỏi `DESIGN_SPEC` của parent
shell, chuyển sang spec của Learning Space khi viết.

Parent shell giữ: tím `#6D5FE8` là sắc bão hoà duy nhất; đỏ chỉ dành cho nút DỪNG và cảnh báo
an toàn.

---

## 14. VIỆC CÒN MỞ — KHÔNG TỰ QUYẾT

1. Màn "Xem tất cả ghi nhận" (Báo cáo)
2. Nội dung Báo cáo khi phạm vi = Ngày hoặc Tháng (bản phác mới có Tuần)
3. Luồng con gọi cho phụ huynh (chiều ngược lại)
4. Lưu trữ / xoá lịch sử tin nhắn
5. Tên chính thức tab "Liên lạc"

---

## 15. CHECKLIST HỢP NHẤT

- [ ] `DESIGN_SPEC.md` — bỏ luật "một họ duy nhất", thêm bảng font theo bề mặt (§2)
- [ ] `UI_LAYOUT.md` §0.1 — thay 3 hình thái bằng 1 breakpoint 1024 (§4.1)
- [ ] `UI_LAYOUT.md` §0.2 — max-width 1200 → 1440 (§4.2)
- [ ] `UI_LAYOUT.md` §0.3 — cập nhật luật cuộn 5 màn (§4.5)
- [ ] `UI_LAYOUT.md` §0.4 — bỏ "bốn màn chính không có lưới thẻ", cho phép `auto-fit` (§4.3)
- [ ] `UI_LAYOUT.md` §0.1 — danh sách 5 tab mới (§3)
- [ ] `UI_LAYOUT.md` §1–5 — thay wireframe 5 màn theo §5–§9
- [ ] `UI_LAYOUT.md` — thêm mục trạng thái lỗi/offline (§11) và quy tắc "sắp ra mắt" (§12)
- [ ] `UI_LAYOUT.md` §0.5 — bỏ luật "đúng MỘT phần tử cỡ 40" (§13B.1)
- [ ] `UI_LAYOUT.md` §0.5 — FAB pill → FAB tròn, giữ các ràng buộc vị trí (§13B.2)
- [ ] `UI_LAYOUT.md` §0.1 — icon tab Giám sát: bỏ SVG mặt Bi (§13B.3)
- [ ] `UI_LAYOUT.md` §0.6 — role member: 4/5 tab (§13B.4)
- [ ] `DESIGN_SPEC.md` — gỡ nhóm token `--subj-*` khỏi parent shell (§13B.5)
- [ ] `UI_LAYOUT.md` §5 — sửa mâu thuẫn nội bộ đã phát hiện (2 danh sách khác nhau trong cùng mục)
- [ ] `STATUS_MAP.md` §2 — gắn nhãn DEPRECATED cho parent_app, thêm parent_v2
- [ ] `SYSTEM_MAP.md` — thêm parent_v2, ghi rõ quan hệ với parent_app
- [ ] `ARCHITECTURE.md` §4.1 — cập nhật (đang ghi "5 tabs" trong khi thực tế 14 route)
- [ ] `INDEX.md` — cập nhật cột Xác minh cho các file vừa sửa
- [ ] Sau khi hợp nhất xong: chuyển file này vào `docs/_archive/`
