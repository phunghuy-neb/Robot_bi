# Learning Hub — Tầm Nhìn Đầy Đủ (Robot Bi)

> Cập nhật: 2026-07-05 (thêm mục "Ý tưởng mới 2026-07-05"); bản gốc 2026-05-19.
> File này mở rộng vision Learning Hub từ MVP Toán → tầm nhìn đầy đủ đa môn.
> MVP v1 vẫn giữ nguyên ở cuối file. Phần đầu là vision cuối cùng, triển khai sẽ chia giai đoạn.

---

## Ý Tưởng Mới — User chốt 2026-07-05 (đợt FE rebuild + BE alignment)

*Toàn bộ quyết định đã được user trả lời và duyệt qua 2 vòng hỏi trong Phase 0 discovery (2026-07-05). Không còn mục treo.*

### 1. Phụ huynh tự tải đề / câu hỏi lên
- **Luyện theo đề / luyện thi**: phụ huynh upload đề đầy đủ — dán văn bản hoặc file **PDF / DOCX / ảnh chụp (OCR)**; AI tách câu + lọc an toàn → phụ huynh review → lưu. **Lưu cả file gốc** để xem lại.
- OCR/trích chữ: PDF chữ dùng `pypdf`, Word dùng `python-docx`, ảnh + PDF scan dùng **Gemini vision** (đã trong stack) — user đã duyệt cài `pypdf`, `python-docx`.
- **Luyện theo bài**: phụ huynh upload **câu hỏi theo chủ đề** (đổ vào ngân hàng câu của gia đình — dùng cho luyện bài/sổ lỗi/mastery), không cần tạo đề.
- **Lộ trình (Duolingo-style) là nội dung cố định của hệ thống** — phụ huynh KHÔNG thêm/sửa được.
- Không cần duyệt trước khi dùng (phụ huynh là người duyệt tốt nhất; đề chỉ trong gia đình). **Có nút Sửa đề** (chỉnh từng câu, không phải xóa–tạo lại).
- Quyền: mặc định chỉ owner/parent; phụ huynh có thể **mở khóa cho con** quyền tự thêm đề, và quyền thêm đề cho người khác/em hoặc share đề.

### 2. Thông báo admin + kho đề hệ thống
- Khi gia đình upload đề mới → **thông báo cho admin**; admin thấy đề hay có thể duyệt/biên tập và **đưa vào kho đề global** cho mọi người dùng.
- AdminApp không đập lại nhưng **được thêm trang/section mới** cho luồng duyệt này (user cho phép).

### 3. Kết bạn & chia sẻ đề giữa các gia đình (tính năng mới)
- **Chỉ giữa tài khoản người lớn** (owner/parent) — tài khoản con KHÔNG có social (giữ nguyên tắc an toàn trẻ em).
- Có **màn hình chat riêng** giữa các phụ huynh đã kết bạn (kết bạn + nhắn tin + gửi đề).
- Kiến trúc: mọi gia đình nằm trên **cùng một server trung tâm** (không có server riêng mỗi nhà) → chia sẻ nội-hệ-thống; share ra ngoài (Facebook/Zalo/Telegram...) bằng link đề.
- Đề được chia sẻ = **copy vào kho đề của gia đình nhận** (toàn quyền sửa/xóa bản của mình, không ảnh hưởng bản gốc).

### 4. Dữ liệu học tập theo từng con (per-child)
- Nhà có bao nhiêu con thì tách dữ liệu học tập bấy nhiêu; tab **Theo dõi học tập** vào là thấy ngay tổng quan mọi con + mục xem chi tiết từng con.
- Trên tài khoản phụ huynh có bước chọn **"Bé nào đang học?"** trước khi vào đề (nhà 1 con tự chọn luôn); tài khoản con tự gắn đúng con.
- Dữ liệu hiện tại là **dữ liệu mẫu** (chưa có dữ liệu thật) → không cần migration/gán lại lịch sử cũ.
- "Lớp" = khối lớp hệ thống giáo dục VN: 1–5 tiểu học, 6–9 THCS, 10–12 THPT.

### 5. Quota + gói trả phí
- Upload/tạo đề có **quota miễn phí**; muốn nhiều hơn thì **trả phí theo cấp** — hệ thống xác nhận đã nhận tiền thì tự mở khóa; **admin có thể mở khóa thủ công**.
- Phương thức: **quét QR (VietQR chuyển khoản)** + **cổng thanh toán ZaloPay / VNPay / MoMo...** (lưu ý: cổng thanh toán cần user tự đăng ký tài khoản merchant; thiết kế dạng adapter — VietQR/xác nhận tay chạy trước, cổng gắn thêm sau khi có merchant).
- Bị gate theo gói (đã duyệt danh sách): số đề tự tạo/gia đình, số lượt AI tách đề mỗi tháng, dung lượng lưu file gốc, (có thể) số hồ sơ con. Bảng gói/giá cụ thể trình duyệt ở Phase 3.

### 6. Learning Hub Lớp 2 vào scope đợt này
- Gamification an toàn trẻ (streak/huy hiệu/XP, leaderboard chỉ trong gia đình), ôn tập giãn cách + adaptive, báo cáo phụ huynh nâng cao + "Bi tóm tắt ngày học", nội dung Lộ trình mở rộng — làm luôn trong đợt FE rebuild + BE alignment.

### 7. FE rebuild toàn bộ (trừ AdminApp + Robot Display)
- Parent App đập đi xây lại 100%; màn "Nhịp sinh hoạt" (Routine Mode) dựng sẵn UI trước cả khi backend Phase 4 xong; UI 100% tiếng Việt; **không được có khoảng trống bố cục vô nghĩa**.
- **`react-router-dom` được duyệt** cho bản FE mới (URL thật, F5/Back/deep-link, cần cho share link đề) — thay cơ chế activeTab cũ; lệnh cấm react-router trong constitution chỉ áp cho đợt redesign giữ-code-cũ trước đây.
- Phong cách: **một design system, hai "mood"** — màn phụ huynh gọn gàng mật độ cao, màn bé (Học tập, đăng nhập con) bật lớp playful (mascot, màu vui, bo góc to, animation thưởng). Design system mới đề xuất từ đầu ở Phase 1 (sau khi research web), thay thế docs/DESIGN_SYSTEM.md cũ.
- WIP FE chưa commit: giữ `ASSET/` + `reference-mockups/` làm tài liệu tham chiếu; code WIP bỏ (show diff trước khi xóa).

---

## Vision

Robot Bi không chỉ nói chuyện mà còn giúp trẻ học tập trực tiếp trên web/app theo cách vui vẻ, cá nhân hóa và có cảm giác như đang học cùng một người bạn.

**Khác với app học thông thường**:

Bi không chỉ đưa bài tập. Bi đồng hành cảm xúc:
- giao nhiệm vụ
- động viên
- gợi ý
- ăn mừng khi bé làm đúng
- an ủi khi bé sai
- đổi cách học nếu bé nản
- liên hệ bài học với sở thích của bé

**Ví dụ**:
Không nói: "Làm 10 câu Toán."
Mà nói: "Bi đang cần bé giúp mở cánh cổng Toán học nè. Mình thử 5 câu nhẹ trước nha!"

Robot Bi sẽ:
- nhớ điểm mạnh/yếu của trẻ
- cá nhân hóa bài tập
- dùng giọng nói để đồng hành
- động viên như một người bạn
- báo cáo tiến trình cho phụ huynh

---

## Goal

Cho phép trẻ luyện học trực tiếp trên web/app của Robot Bi.

Robot Bi:
- tạo bài tập
- theo dõi kết quả
- điều chỉnh độ khó
- nhớ tiến trình học
- nói chuyện/động viên

---

## MVP Scope (v1)

### 1. Luyện Toán trực tiếp
Chỉ tập trung:

- Toán lớp 1–5
- phép cộng
- trừ
- nhân
- chia
- bài toán logic cơ bản

Child có thể:

- làm bài trên web
- chọn độ khó
- nhận feedback ngay

---

### 2. AI Adaptive Difficulty

Robot tự tăng/giảm độ khó.

Ví dụ:

Làm đúng liên tục:
→ khó hơn

Sai nhiều:
→ dễ hơn

Mục tiêu:
Không quá chán.
Không quá khó.

---

### 3. Learning Memory

Robot nhớ:

- môn yếu
- môn mạnh
- lỗi hay gặp
- tốc độ học
- kiểu bài thích

Ví dụ:

"Con đang yếu phép chia"

Bi sẽ:

"Bi thấy phép chia hơi khó với con, hôm nay mình luyện nhẹ hơn nhé."

---

### 4. Robot Companion Mode

Robot Bi đồng hành khi học.

Ví dụ:

Đúng:
"Giỏi quá!"

Sai:
"Không sao, mình thử lại nhé."

Mất tập trung:
"Bi thấy con nghỉ hơi lâu rồi đó 😛"

---

### 5. Parent Report v1

Ba mẹ xem được:

- số bài làm
- độ chính xác
- môn mạnh/yếu
- thời gian học
- tiến bộ theo tuần

---

## NOT IN V1

Không làm ngay:

❌ map learning  
❌ confetti animation  
❌ mascot emotion system  
❌ 10 môn học  
❌ multiplayer  
❌ social learning  
❌ full gamification  
❌ ranking

---

## Success Metric

PASS nếu:

1. Bé học được 10–15 phút liên tục.
2. Robot nhớ điểm yếu của trẻ.
3. Độ khó thay đổi hợp lý.
4. Phụ huynh xem được báo cáo cơ bản.
5. Bé muốn quay lại học hôm sau.

---

## Priority

HIGH

Nhưng chỉ bắt đầu sau khi:

Robot Bi sustain 15-minute conversation.

---

---

# Learning Hub — Tầm Nhìn Đầy Đủ (Vision Cuối)

*Phần này là vision cuối cùng — triển khai sẽ chia giai đoạn từ MVP v1 trở đi.*

---

## Môn Học Trong Vision Cuối

| Môn | Nội dung chính |
|---|---|
| Toán | Số học, hình học, logic, đại số cơ bản (lớp 1–5) |
| Tiếng Anh | Từ vựng, ngữ pháp, đọc hiểu, phát âm |
| Tiếng Việt | Chính tả, đọc hiểu, ngữ pháp, tập làm văn |
| Khoa học | Tự nhiên, cơ thể người, động vật, thực vật |
| Lịch sử | Lịch sử Việt Nam cơ bản theo độ tuổi |
| Địa lý | Bản đồ, vùng miền, thế giới cơ bản |
| Logic | Tư duy phản biện, giải đố, lập luận |
| Kỹ năng cảm xúc | Gọi tên cảm xúc, biết ơn, tự tin, giao tiếp |

---

## Thành Phần Đầy Đủ Của Learning Hub

### Nội dung
- Bài học ngắn (5–10 phút mỗi module)
- Bài luyện tập và câu hỏi trắc nghiệm
- Câu hỏi tự luận ngắn phù hợp độ tuổi
- Flashcard tương tác
- Bài học kết hợp hình ảnh + giọng nói

### Hệ thống động lực
- Nhiệm vụ hằng ngày do Bi giao
- Điểm kinh nghiệm (tích lũy theo bài)
- Huy hiệu theo thành tích
- Chuỗi ngày học liên tục (streak)
- Cấp độ theo từng môn
- Ăn mừng khi đạt mốc mới

### Cá nhân hóa
- Điều chỉnh độ khó theo năng lực thực tế
- Ghi nhớ lỗi hay sai → tự động gợi ý ôn tập
- Liên hệ bài học với sở thích của bé
- Phát hiện bé nản → đổi cách giải thích hoặc đề nghị nghỉ

### Mục tiêu phụ huynh
- Phụ huynh đặt mục tiêu cụ thể (15 phút Toán/ngày, 10 từ Anh/ngày...)
- Bi dùng mục tiêu để nhắc nhẹ và lựa chọn bài phù hợp
- Báo cáo tiến độ so với mục tiêu
- Bi đề xuất điều chỉnh nếu mục tiêu quá khó

### Báo cáo cho phụ huynh
- Số bài làm và độ chính xác
- Thời gian học theo ngày/tuần
- Môn mạnh và môn yếu
- Tiến bộ theo tuần/tháng
- Gợi ý hỗ trợ cụ thể

---

## Chế Độ Nhiệm Vụ Phiêu Lưu (Vision Cuối)

*Đây là FINAL VISION — không bắt buộc làm ngay, nhưng là hướng học mà Robot Bi muốn hướng tới.*

Learning Hub không chỉ là danh sách bài tập. Ở chế độ phiêu lưu, mỗi bài học được bọc trong một câu chuyện:

| Môn | Nhiệm vụ | Ví dụ |
|---|---|---|
| Toán | Mở cánh cửa | "Giải 5 phép tính để mở cổng lâu đài!" |
| Tiếng Anh | Cứu nhân vật | "Học 10 từ để giải cứu con rồng!" |
| Đọc hiểu | Tìm manh mối | "Đọc đoạn văn để tìm manh mối vụ án!" |
| Khoa học | Sửa tàu vũ trụ | "Trả lời đúng để sửa động cơ tàu!" |
| Lịch sử | Du hành thời gian | "Trả lời về lịch sử để mở cổng thời gian!" |

**Vai trò của Bi trong chế độ này**:
Bi không phải giáo viên đứng ngoài giao bài. Bi là người bạn đồng hành trong chuyến phiêu lưu — cùng lo lắng, cùng ăn mừng, cùng vượt qua thử thách.

**Ví dụ Bi nói**:
> "Ôi nguy rồi! Cổng lâu đài đang đóng lại! Mình phải giải nhanh bài Toán này để mở cửa trước khi bị kẹt!"
> "Yayyy mình làm được rồi! Cổng mở rồi bé ơi!"

**Điều kiện làm chế độ này**:
- MVP Learning Hub (bài học cơ bản) phải ổn định trước
- Cần thiết kế nội dung câu chuyện cho từng môn
- Cần UI hiển thị được trên màn hình robot

---

## Bi Là Người Bạn Đồng Hành Cảm Xúc Trong Học Tập

*Điểm khác biệt lớn nhất giữa Learning Hub của Robot Bi và các app học thông thường.*

Bi **không chỉ là app quiz**. Bi đồng hành cảm xúc xuyên suốt quá trình học.

### Khi bé làm đúng
> "Wow bé giỏi quá! Bi cũng vui lây rồi! Thêm 1 bài nữa thôi, Bi tin bé làm được!"

### Khi bé làm sai
> "Không sao, sai rồi mới học được mà! Bi giải thích lại theo cách khác nhé..."

Không chỉ nói "Sai rồi, thử lại." — Bi điều chỉnh cách giải thích.

### Khi bé nản
Bi phát hiện bé không tập trung hoặc làm sai nhiều lần liên tiếp:
> "Bé có vẻ hơi mệt rồi. Nghỉ 5 phút không? Bi cũng muốn nghỉ một chút!"

Hoặc chuyển sang bài nhẹ hơn mà không cần bé yêu cầu.

### Khi bé đạt mốc
> "Oa! Bé vừa làm xong bài số 50 rồi! Bi tự hào lắm nè!"

### Khi bé học đều đặn
> "7 ngày liền rồi đó bé! Bi thấy bé giỏi lắm, không bỏ cuộc bao giờ!"

### Liên hệ bài học với sở thích
> "Hôm nay Toán có bài về khủng long vì Bi biết bé thích mà!"
> "Bài đọc hiểu hôm nay Bi chọn về vũ trụ vì hôm qua bé hỏi về sao Hỏa đó!"

---

## Dashboard Phụ Huynh — Vision

Phụ huynh có thể tùy chỉnh những gì muốn theo dõi:

- Bật/tắt từng loại thẻ báo cáo
- Chọn môn muốn theo dõi kỹ
- Xem tiến độ theo ngày/tuần/tháng
- So sánh môn mạnh và môn yếu
- Xem chuỗi ngày học
- Xem thời gian học trung bình
- Xem cảm xúc của bé theo ngày
- Xem gợi ý từ Bi

Giai đoạn đầu làm dashboard đơn giản. Tùy chỉnh mạnh hơn là vision sau.