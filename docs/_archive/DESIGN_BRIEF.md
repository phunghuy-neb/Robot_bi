# DESIGN BRIEF — Robot Bi (tài liệu cho Designer)

> LỖI THỜI — không đọc như sự thật hiện tại. Xem docs/INDEX.md.
>
> ⚠️ Lưu trữ 2026-07-22. Mục 7 ("Ràng buộc thiết kế ĐÃ CHỐT") **mâu thuẫn với `docs/DESIGN_SPEC.md`
> ở 3 điểm đã kiểm chứng bằng `frontend/parent_app/src/styles.css`**: (a) 4/5 màu nhóm môn sai
> (Ngôn ngữ · Xã hội · Năng khiếu · Kỹ năng); (b) còn ghi thang container 1200/1360/1520 vốn đã bỏ
> 2026-07-10; (c) còn ghi màu band mastery <60 là `[CHƯA QUYẾT]` trong khi đã chốt `var(--muted)`.
> Mục 8 (checklist thiết kế màn mới) đã gộp vào `docs/DESIGN_SPEC.md`.
> Nguồn sự thật thiết kế: `docs/DESIGN_SPEC.md` + `docs/UI_LAYOUT.md` + `docs/CALL_SPEC.md`.

> Cập nhật: 2026-07-09
> Mục đích: giúp designer hiểu TOÀN CẢNH dự án Robot Bi — sản phẩm là gì, ai dùng,
> robot làm được gì, web làm được gì, và những ý tưởng đang trên giấy chưa thực thi —
> để thiết kế trang web (Parent App) chuẩn nhất.
>
> Tài liệu gốc để tra sâu hơn: `PROJECT.md` (luật dự án), `docs/PRODUCT_PRINCIPLES.md`
> (10 nguyên tắc), `docs/PERSONA.md` (tính cách Bi), `docs/DESIGN_SPEC.md` (nguồn sự thật
> thiết kế), `docs/UI_LAYOUT.md` (wireframe + số đo 5 màn), `docs/CALL_SPEC.md` (mô hình gọi
> + camera), `docs/IDEA_BACKLOG.md` (kho ý tưởng), `SYSTEM_MAP.md` (bản đồ hệ thống hiện tại).
> Cập nhật 2026-07-10 theo quyết định phiên thiết kế 2026-07-09.

---

## 1. Robot Bi là gì?

**Robot Bi là một robot gia sư AI dành cho trẻ em 3–18 tuổi** (mầm non đến THPT),
chạy trên PC/laptop tại nhà, kèm phần cứng robot thật (ESP32, loa, 2 micro, bánh xe —
đang phát triển). Bi trò chuyện với bé bằng **giọng nói tiếng Việt**, dạy học, kể chuyện,
chơi trò chơi, an ủi khi bé buồn — và báo cáo mọi thứ cho phụ huynh qua một **web app**.

### Điểm khác biệt cốt lõi (định vị sản phẩm)

Bi **không phải app học, không phải trợ lý AI, không phải camera giám sát**.
Bi là **người bạn nhỏ của bé** — mọi tính năng khác (học tập, giám sát, giải trí)
đều phục vụ tình bạn đó:

- Bi không nói *"Làm 10 câu Toán"* — Bi nói *"Bi cần bé giúp mở cánh cổng Toán học nè,
  mình thử 5 câu nhẹ trước nha!"*
- Bi đồng hành cảm xúc: động viên khi sai, ăn mừng khi đúng, đề nghị nghỉ khi bé nản,
  liên hệ bài học với sở thích của bé ("bài Toán hôm nay có khủng long vì Bi biết bé thích mà!").
- Bi có "đời sống nhỏ": tự ngáp buổi tối, lắc lư khi nghe nhạc, "về nhà" (dock sạc) nghỉ ngơi —
  không phải thiết bị đứng chờ lệnh.
- Bi càng dùng lâu càng hiểu bé: nhớ sở thích, điểm mạnh/yếu, câu đùa riêng, mốc kỷ niệm
  (7 ngày làm bạn, sinh nhật, bài học đầu tiên).

### 3 nhóm người dùng

| Người dùng | Chạm vào sản phẩm qua | Điều họ cần |
|---|---|---|
| **Trẻ em 3–18** | Giọng nói với robot + màn hình robot (mặt biểu cảm) + một phần web (tab Học tập, Khám phá) | Vui, được đồng hành, không cảm thấy "bị học", an toàn tuyệt đối |
| **Phụ huynh** | **Parent App (web — đối tượng thiết kế chính)** | An tâm, thấy rõ mọi thứ, kiểm soát được, hiểu được trong 10 giây, không cần rành công nghệ |
| **Admin hệ thống** | AdminApp (khu vực riêng trong web, đã có, giữ nguyên) | Quản trị nội dung/người dùng/thanh toán toàn hệ thống |

### 4 nguyên tắc thiết kế bất khả xâm phạm (rút từ 10 nguyên tắc sản phẩm)

1. **An toàn trẻ em không thương lượng** — mọi nội dung AI qua bộ lọc an toàn trước khi
   đến tai/mắt bé; không giữ bí mật với phụ huynh; không thu thập thông tin định danh.
2. **Privacy by design** — dữ liệu của bé thuộc về gia đình, lưu local, tách biệt tuyệt đối
   giữa các gia đình.
3. **Phụ huynh an tâm, không lo lắng** — báo cáo đơn giản dễ đọc, không phải dashboard
   analytics phức tạp.
4. **Học qua chơi, không ép** — gamification nhẹ (sao, streak, huy hiệu), động lực nghiêng
   "tiến bộ/làm chủ" chứ không "đua điểm/ranking".

---

## 2. Nhân vật Bi (persona — ảnh hưởng trực tiếp đến tone giao diện)

- Tên mặc định **Bi** (phụ huynh đổi được). Bi thừa nhận mình là robot nhưng khẳng định
  tình bạn là thật. Xưng **"Bi"**, gọi **"bé"**.
- Tính cách adaptive theo ngữ cảnh: **Chơi** (hồn nhiên, "Oa!", "Wow!") · **Dạy học**
  (kiên nhẫn, từng bước) · **An ủi** (ấm áp, lắng nghe trước) · **Giận dỗi** (hờn nhẹ kiểu
  trẻ con, hết giận ngay).
- Giọng theo tuổi: 4 dải 3–5 / 6–10 / 11–14 / 15–18 — bé mầm non nghe câu ngắn vui nhộn,
  teen nghe giọng tôn trọng hơn (đã chạy thật trong code).
- **Ranh giới cảm xúc cứng**: Bi được nhớ bé nhưng KHÔNG được tạo cảm giác tội lỗi
  ("Bi cô đơn lắm..." = cấm). Copywriting trên web cũng phải theo tinh thần này —
  lời của Bi trong app không bao giờ gây áp lực.
- Khen theo **growth mindset**: khen nỗ lực/chiến lược, không khen "thông minh",
  không bao giờ nói "con học chậm".

→ **Hệ quả cho designer**: mascot Bi và microcopy là một phần của sản phẩm, không phải
trang trí. Empty state, màn ăn mừng, lời nhắc — tất cả nói bằng giọng Bi.

---

## 3. Hệ sinh thái sản phẩm (4 bề mặt)

```
┌─────────────────────────────────────────────────────────────┐
│  PC/laptop tại nhà (server trung tâm — nhiều gia đình dùng   │
│  chung 1 server khi triển khai)                              │
│                                                              │
│  • "Bộ não" robot: nghe (STT) → nghĩ (LLM) → lọc an toàn     │
│    → nói (TTS)                                               │
│  • API server (FastAPI) phục vụ web                          │
│  • Database cục bộ (SQLite + ChromaDB)                       │
└──────────────┬───────────────────────────┬──────────────────┘
               │                           │
   ┌───────────▼───────────┐   ┌───────────▼───────────────────┐
   │ PARENT APP (web SPA)  │   │ ROBOT DISPLAY (màn hình robot) │
   │ = ĐỐI TƯỢNG THIẾT KẾ  │   │ Mặt biểu cảm + flashcard        │
   │ Phụ huynh + 1 phần bé │   │ Dành cho bé, giữ nguyên đợt này │
   └───────────────────────┘   └────────────────────────────────┘
               │
   ┌───────────▼───────────┐   ┌────────────────────────────────┐
   │ ADMINAPP (/quan-tri)  │   │ PHẦN CỨNG ROBOT (ESP32)         │
   │ Đã có, giữ nguyên,    │   │ Bánh xe + loa + 2 micro;        │
   │ chỉ thêm section mới  │   │ robot 2 bánh tự hành (đang làm) │
   └───────────────────────┘   └────────────────────────────────┘
```

---

## 4. TOÀN BỘ chức năng ROBOT làm được (hiện đã chạy thật)

### 4.1 Trò chuyện bằng giọng nói (lõi sản phẩm)

- **Nghe – hiểu – trả lời liên tục bằng tiếng Việt**: micro thu giọng bé → nhận dạng
  giọng nói (faster-whisper) → AI trả lời (chuỗi 5 nhà cung cấp LLM dự phòng lẫn nhau,
  không bao giờ "chết" vì 1 dịch vụ sập) → **bộ lọc an toàn trẻ em** (chặn chủ đề cấm,
  từ xấu, giới hạn độ dài câu) → đọc thành giọng nói (edge-tts, có fallback offline).
- Phát âm thanh theo **luồng chunk** — bé nghe câu đầu gần như ngay, không đợi cả đoạn.
- **Wake word "Bi ơi"** (đang tắt mặc định — fuzzy match, chưa phải model luyện riêng).
- Tự đặt **tiêu đề phiên trò chuyện** để phụ huynh xem lại dễ.
- **Persona tùy chỉnh per-family**: tên robot, giới tính giọng, ngôn ngữ, nét tính cách.

### 4.2 Trí nhớ & cá nhân hóa

- **RAG memory theo gia đình** (ChromaDB): Bi nhớ sở thích, chuyện bé kể, dùng lại
  tự nhiên trong hội thoại. Tối đa 500 ký ức/gia đình, tách biệt tuyệt đối giữa các nhà.
- **Ký ức đặc biệt** (structured): sinh nhật, cột mốc, món yêu thích — có nhắc "hôm nay
  đến hạn" (ví dụ sinh nhật bé) đẩy sự kiện lên Parent App.
- Phụ huynh xem/thêm/xóa/xuất ký ức của Bi qua web.

### 4.3 Cảm xúc & an toàn chủ động

- **Phân tích cảm xúc** hội thoại theo ngày/tuần/tháng → nhật ký cảm xúc cho phụ huynh.
- **Phát hiện tiếng khóc** (mô hình âm thanh YAMNet, micro riêng) → báo phụ huynh ngay +
  Bi hỏi thăm bé.
- **Cảnh báo tự động lên Parent App**: bé khóc, bé nói không khỏe, bé hỏi chủ đề nguy hiểm,
  bộ lọc an toàn kích hoạt, hành vi sai nghiêm trọng.
- **Mom-talk**: phụ huynh nói chuyện trực tiếp qua loa robot từ xa (thu âm trên web,
  phát qua robot) — robot tự tạm dừng nghe bé khi mẹ đang nói.

### 4.4 Học tập qua giọng nói + màn hình robot

- Nhận diện hội thoại **làm bài tập** (đánh dấu homework để phụ huynh xem lại).
- **Flashcard** trên màn hình robot (tiếng Anh: động vật, màu, số, đồ dùng; Toán: cộng, hình).
- Chấm **phát âm** (pronunciation scoring), gia sư ngôn ngữ cơ bản, lịch học, từ vựng.
- **Teach-back (kỹ thuật Feynman)**: Bi giả vờ chưa hiểu, bé giảng lại bằng nói hoặc gõ.
- **Hỏi Bi vì sao sai**: giải thích kiểu Socratic sau khi bé làm bài.

### 4.5 Giải trí an toàn

- **Nhạc**: playlist tiếng Việt / tiếng Anh / nhạc ru, điều khiển đầy đủ (play/pause/next/
  shuffle/volume) từ giọng nói hoặc web.
- **Kể chuyện**: cổ tích, ngụ ngôn, truyện ru ngủ, truyện cá nhân hóa theo tên/sở thích bé.
- **Trò chơi giọng nói**: đố từ (word quiz), câu đố nói (voice quiz), tính điểm.
- **Video bài học YouTube** qua danh sách kênh giáo dục được duyệt (allowlist 2 tầng:
  admin toàn hệ thống + phụ huynh từng nhà), tiêu đề video lọc qua bộ lọc an toàn.
- **Radio** và kho **tri thức an toàn** (8 nguồn API công khai: từ điển, quốc gia, thời tiết,
  vũ trụ NASA, động vật, Pokémon, truyện cười chế độ an toàn...).

### 4.6 Cơ thể robot (phần cứng hiện có)

- **Di chuyển**: firmware ESP32 điều khiển động cơ 2 bánh — tiến/lùi/xoay, joystick từ web,
  có watchdog tự dừng (giới hạn an toàn 5 giây/lệnh).
- **Loa + 2 micro INMP441 trên ESP32-S3**: đã có firmware test thu-phát; truyền âm thanh
  qua mạng đang phát triển.
- **Camera (tùy chọn, đang tắt)**: khi bật có stream MJPEG/WebRTC lên web, clip sự kiện.
  Mô hình riêng tư đã chốt 2026-07-09 — camera có đúng **3 trạng thái**: **Ngủ** (màn đen,
  camera không chạy) · **Thức** (mắt sáng, hình xử lý tại PC trong nhà) · **Bố mẹ xem**
  (nhìn GIỐNG HỆT Thức, cố ý không có tín hiệu riêng). Bé học đúng một câu: *"Bi thức thì
  Bi thấy."* Không LED riêng — màn hình chính là đèn báo. Chi tiết: `docs/CALL_SPEC.md`.
- **"Đời sống nhỏ" (living layer)**: trạng thái nội tâm (tò mò, buồn ngủ, vui...),
  khoảnh khắc tự phát có giới hạn nghiêm (không làm phiền khi bé học/ngủ), chủ động
  bắt chuyện khi cảm nhận có người ở gần.

### 4.7 Vận hành

- Nhiệm vụ hằng ngày + **sao thưởng** (task manager — Bi nhắc việc, bé tích sao).
- **Puppet mode**: phụ huynh gõ chữ trên web → robot nói câu đó bằng giọng Bi.
- Giờ ngủ (bedtime guard), giới hạn thời gian dùng/ngày, bộ lọc nội dung theo tuổi.
- Truy cập từ xa qua Cloudflare Tunnel (dùng app ngoài mạng nhà).

---

## 5. TOÀN BỘ chức năng WEB (Parent App) — đối tượng thiết kế chính

Stack: React SPA, URL tiếng Việt không dấu, **100% tiếng Việt**, dark/light mode,
mobile-first. Khung nav 3 hình thái (2026-07-09): **bottom-nav 5 mục <768** ·
**icon-rail 76px ở 768–1439** · **sidebar đầy đủ ≥1440**.

### 5.1 Ba trục người dùng ĐỘC LẬP (quyết định 2026-07-09 — thay mô hình "mood theo màn" cũ)

Trước đây ba thứ này bị gộp làm một; nay tách hẳn:

1. **Trình độ nội dung** — theo NGƯỜI HỌC, 3–18 tuổi (quyết định bài nào, từ vựng nào).
2. **Role** — `child` / `member` / `owner` (quyết định thấy mục nào — bảng 5.2).
3. **Mood giao diện** — `playful` / `gọn`, theo NGƯỜI XEM (quyết định bo góc, mascot,
   mật độ). Mặc định: người học ≤10 → `playful`; ≥11 → `gọn`. Phụ huynh ghi đè được.

Mood KHÔNG gán theo màn hình: cùng màn Học tập, bé 7 tuổi thấy playful, bé 15 tuổi thấy gọn.
Bộ chọn người học chỉ hiện khi có >1 người học.

### 5.2 Vai trò & phân quyền (ảnh hưởng trực tiếp IA)

| Vai trò | Thấy gì |
|---|---|
| **Owner** | Toàn bộ app, quản lý thành viên + cờ quyền |
| **Member** (người lớn trong nhà nhưng KHÔNG phải phụ huynh quản lý) | KHÔNG thấy Giám sát, KHÔNG đọc Nhật ký của người khác, KHÔNG sửa cờ `child_can_*` (2026-07-09) |
| **Child** (đăng nhập bằng mã gia đình → chọn hồ sơ → PIN) | Chỉ: Học tập, Khám phá, Cài đặt (rút gọn) + các mục được phụ huynh bật quyền (`child_can_*`: giám sát, nhật ký, nhịp sinh hoạt...) |
| **Admin** | Thêm mục "Quản trị" |

Phân quyền enforce ở server (bất biến bảo mật) — UI chỉ là lớp hiển thị; mặt nạ quyền
bằng cờ, không bằng route. Tài khoản con **không có social, không mở được web ngoài**.

### 5.3 Từng màn hình và chức năng

**🏠 Trang chủ `/`** — "liếc nhanh 10 giây" của phụ huynh (khuôn 2026-07-09 — `docs/UI_LAYOUT.md`)
- Dải "việc cần làm" (chỉ hiện khi có — chỗ DUY NHẤT trên màn được dùng màu bão hoà).
- Avatar Bi 32px + câu chủ đề cỡ 40 ("Bé ổn.") + câu phụ cỡ 20.
- **3 chỉ số TRẦN, không thẻ**: phút học · bài làm · sao.
- 2 cột 2fr/1fr: hoạt động gần nhất (cuộn được) | robot + lối tắt.
- Bốn trạng thái: có-việc-cần-làm · bình-yên · rỗng · MẤT MẠNG (số liệu cũ mờ đi + ghi giờ
  "số liệu của 14:02" — tuyệt đối không đổi thành "chưa có dữ liệu").
- FAB "Hỏi Bi về hôm nay" (chat ngữ cảnh — FAB pill ở mọi breakpoint).

**📚 Học tập `/hoc-tap`** — hub lớn nhất, bé và phụ huynh cùng dùng (mood theo người xem — 5.1)
- Bước chọn **"Bé nào đang học?"** (chỉ hiện khi nhà >1 người học — dữ liệu học tách riêng).
- **Master-detail TRONG CÙNG MỘT ROUTE** (2026-07-09): ≥1024 cột trái 280px danh sách môn
  xếp theo 5 nhóm (danh sách hàng, cuộn được) + trang môn bên phải; <1024 danh sách → chạm →
  trang môn thay thế + nút back. KHÔNG lưới thẻ. Màu nhóm môn chỉ sống ở khu này (pastel + glyph).
- Trang môn: tên môn (cỡ 40) + **4 tab con: Lộ trình / Luyện theo bài / Luyện theo đề / Thi thử**.
  - **Lộ trình**: kiểu Duolingo — module → bài học, nội dung cố định của hệ thống,
    có khóa mastery-gate 🔒 tùy chọn.
  - **Luyện theo bài**: câu hỏi từ ngân hàng gia đình, trộn ôn giãn cách SM-2 + trộn dạng bài.
  - **Luyện theo đề / Thi thử**: gồm cả HSG/chuyển cấp; có timer, resume giữa chừng.
  - **Sổ lỗi** (câu từng sai) + **Mastery** (điểm thạo từng chủ đề, weakest-first): chức năng
    giữ nguyên; vị trí đặt trong trang môn **[CHƯA QUYẾT]** (không còn là tab ngang hàng).
- **Làm bài**: trắc nghiệm + TOEIC Speaking/Writing ghi âm thật (chấm qua STT máy chủ).
- **Tải đề lên**: dán văn bản hoặc upload **PDF / Word / ảnh chụp (AI OCR)** → AI tách câu +
  lọc an toàn → phụ huynh review/sửa từng câu → lưu (lưu cả file gốc để xem lại).
- **Gamification an toàn**: XP, streak + vé "đóng băng streak", huy hiệu 6 mốc, mục tiêu
  XP/ngày — leaderboard CHỈ trong gia đình, không xếp hạng với người lạ.
- **Teach-back**: nút "dạy lại Bi" sau câu đúng (gõ hoặc nói).
- Sinh câu hỏi cá nhân hóa theo sở thích bé (AI).

**💡 Cách học `/cach-hoc`** — thư viện phương pháp học
- 14 thẻ phương pháp kinh điển (active recall, Pomodoro trẻ em, Feynman, cung điện ký ức...)
  mỗi thẻ: tinh thần 1 câu + 3 bước + dải tuổi hợp.
- Cài đặt cách học **per-child**: độ dài phiên, số câu, tỷ lệ ôn/mới, mastery-gate,
  teach-back, kiểu khen.
- **Bi gợi ý từ dữ liệu thật** (10 rule: sai-vì-vội, giờ vàng, bé kêu khó...) + nút
  "Bi trao đổi cách học tuần này" (báo cáo coach hàng tuần).

**📊 Theo dõi `/theo-doi`** — phân tích học tập (khuôn 2026-07-09 — `docs/UI_LAYOUT.md`)
- Câu KẾT LUẬN cỡ 40 thay tiêu đề ("Minh tiến bộ ở Toán, chững lại ở Tiếng Anh.").
- **4 KPI trần** (không thẻ), nhãn được 2 dòng + min-height cố định; bộ chọn người học
  chỉ hiện khi >1 bé.
- Biểu đồ 2fr (flex:1 + min-height, cấm height px cứng) + "cần ôn lại" 1fr. Biểu đồ dán nhãn
  thẳng đầu đường, KHÔNG chú giải, phân biệt nét liền/nét đứt.
- MỘT nút hành động: "Giao cho Minh ôn". Kèm ngữ cảnh ("đúng 8/10, hơn hôm qua 2 câu").

**📹 Giám sát `/giam-sat`** — realtime (khuôn 2026-07-09 — `docs/UI_LAYOUT.md` + `docs/CALL_SPEC.md`)
- Câu cỡ 40 ("Minh đang học từ vựng.") → **HAI Ô SỐNG cùng cỡ**: "mặt Bi đang chiếu"
  (gương flashcard) | "Bi đang thấy" (camera chạy sẵn, không phải bấm gì).
- Ô camera có thanh điều khiển icon+chữ ≥44px: `Mic` (gạt — mom-talk) · `Gọi` · `Chụp`.
  Ba chế độ **Xem / Nói / Gọi** — mỗi nút mở thêm một chiều (`docs/CALL_SPEC.md`).
- Nhóm "thân thể Bi" tách riêng ≥52px: `Lái robot ▸` (gập lại, joystick) · `Cho Bi ngủ` ·
  `DỪNG` (bát giác 64px, tô đặc — nút đỏ duy nhất của app).
- Trạng thái "Bi đang ngủ": hai ô sống biến mất, còn một câu + nút "Đánh thức Bi".
- ≥1024 dùng 100dvh không cuộn; <1024 cuộn + thanh hành động dính đáy. Bi FAB nằm góc TRÁI.

**📔 Nhật ký `/nhat-ky`**
- Lịch sử trò chuyện của bé với Bi (theo phiên, có tiêu đề AI đặt), đánh dấu bài tập về nhà.
- Nhật ký cảm xúc theo ngày/tháng. Ký ức đặc biệt (sinh nhật, cột mốc). Ghi chú của
  phụ huynh trên từng sự kiện.

**🔔 Sự kiện/cảnh báo** (đổ vào Trang chủ + Nhật ký)
- Dòng thời gian: tiếng khóc, an toàn, hệ thống, nhắc ký ức, báo cáo học — lọc, đánh dấu đã đọc.

**⏰ Nhịp sinh hoạt `/nhip-sinh-hoat`** — ⚠ UI đã dựng, backend CHƯA có (xem mục 6)
- 5 chế độ sinh hoạt gia đình (Học / Chơi / Yên tĩnh / Đi ngủ / Bình thường).

**✅ Nhiệm vụ & sao `/nhiem-vu`**
- Danh sách việc hằng ngày (giờ nhắc, Bi nhắc bằng giọng), sao thưởng tích lũy.

**🧭 Khám phá `/kham-pha`** — mood trẻ em
- Video bài học (kênh YouTube duyệt), nhạc + radio phát qua robot, đố vui (word/voice quiz
  chơi ngay trên web), truyện, tri thức 8 nguồn. Role con: không mở link ngoài.

**👨‍👩‍👧 Gia đình `/gia-dinh`**
- Thành viên + vai trò (owner/parent/child), tạo tài khoản con (PIN), 8 công tắc quyền
  cho con (`child_can_*`).

**🤝 Bạn bè `/ban-be`** — social CHỈ người lớn
- Kết bạn phụ huynh↔phụ huynh (username chính xác), **chat 1-1**, **chia sẻ đề thi**
  (đề copy sang nhà nhận, toàn quyền sửa), share link đề ra ngoài `/de/{token}`.

**💳 Tài khoản & gói `/tai-khoan`**
- 3 gói (Miễn phí / Gia đình 49k / Không giới hạn 99k) — quota: số đề tự tạo, lượt AI
  tách đề/tháng, dung lượng file, số hồ sơ con.
- Thanh toán **VietQR** (quét QR chuyển khoản → admin xác nhận → tự mở khóa), poll trạng thái.
- Chạm quota → thông báo 402 thân thiện + gợi ý nâng gói.

**⚙️ Cài đặt `/cai-dat`**
- Hồ sơ bé (tên, tuổi 3–18, sở thích), giờ ngủ, bộ lọc nội dung theo tuổi, giới hạn thời
  gian/ngày, thông báo, WiFi robot, persona Bi (tên/giọng/tính cách), QR ghép thiết bị.

**🔐 Đăng nhập `/dang-nhap`** — 2 chế độ
- Phụ huynh: username/password. Bé: mã gia đình → chọn hồ sơ (avatar) → PIN (ẩn).

**🛠 Quản trị `/quan-tri`** (AdminApp — đã có, GIỮ NGUYÊN look riêng, ngoài scope redesign)
- 11 section: Người dùng, API keys, Đề thi, YouTube allowlist toàn cục, An toàn (blocklist/
  chính sách), Persona mặc định, Nội dung (radio/video/game), Logs, Thống kê,
  **Thanh toán** (xác nhận VietQR, cấp gói tay), **Đề gia đình** (xem đề mới của các nhà,
  promote đề hay vào kho chung).

---

## 6. Ý TƯỞNG TRÊN GIẤY — chưa thực thi (designer cần biết để thiết kế có tương lai)

### 6.1 Đã có kế hoạch chi tiết, sẽ làm (gần)

**⏰ Nhịp sinh hoạt / Routine Mode** (plan đầy đủ `PLAN_BACKEND_V1.md` §8 — UI mock đã dựng)
- 5 chế độ gia đình: khi vào chế độ "Học", robot trả lời ngắn gọn hướng bài học, chặn
  game/nhạc với con (server-side); "Đi ngủ" → giọng nhẹ, gợi ý ngủ, display dịu.
- Chạy theo **lịch tuần** (xử lý qua đêm 21:00→06:30) + **override tay có hạn giờ**
  ("Yên tĩnh 1 tiếng"). Ưu tiên: override > lịch > bình thường.
- Khi đổi chế độ, Bi nói đúng **một câu** dịu (template duyệt sẵn, không gây áp lực).
- → Designer: màn này cần UI đặt lịch tuần + nút override nhanh + hiển thị "đang ở chế độ nào".

**🤖 Ghép & quản lý thiết bị robot** (plan `PLAN_BACKEND_V1.md` §9)
- Luồng pairing: tạo robot → mã ghép/QR (hết hạn 5 phút) → thiết bị claim → có thể thu hồi
  khi mất thiết bị. Chuẩn bị sẵn cho **nhiều robot/nhà** (V2).
- → Designer: cần flow "Thêm robot mới" + thẻ trạng thái thiết bị (online, pin, thu hồi).

**🖥 Robot Display làm lại** (phase riêng, sau Parent App)
- Màn hình mặt robot: flashcard, thưởng sao, chấm phát âm — bản hiện tại hoạt động nhưng
  2 trang phụ đã gãy kết nối, chờ đợt làm lại cùng backend display.
- **Mặt Bi theo spec mới (2026-07-09)**: chỉ đôi mắt sáng trên nền đen, 5 trạng thái
  (ngủ · thức · nghe · vui · buồn) là 3 tham số của cùng đôi mắt — xem mục 14 `docs/DESIGN_SPEC.md`.
  Màn tối = Bi ngủ = camera không chạy.
- Nội dung học/chơi (flashcard, thưởng sao) giữ phong cách RIÊNG: playful, rực rỡ, cho trẻ —
  KHÔNG theo tone gọn của app phụ huynh.

**💰 Cổng thanh toán tự động** — ZaloPay / VNPay / MoMo (adapter đã dựng chỗ, chờ tài khoản
merchant; hiện VietQR + admin xác nhận tay chạy trước).

**🔊 Phần cứng robot hoàn chỉnh** (`HARDWARE_FULL_PLAN.md` v2.0)
- Robot 2 bánh tự hành kiểu EMO/Vector: ESP32-S3 + **màn hình VUÔNG tỉ lệ 1:1 hiển thị mặt**
  (2026-07-09 — phần cứng không mua được màn tròn; góc bo do vỏ máy) + loa + 2 micro +
  pin/dock sạc. Audio truyền mạng, chống vọng — firmware sản xuất chưa có.
- → **Mascot trong web = ảnh của cái màn thật**: ô vuông bo góc, chỉ đôi mắt trên nền đen,
  không miệng, không ăng-ten, không thân. KHÔNG vẽ thân robot ở giai đoạn này
  (mục 14 `docs/DESIGN_SPEC.md`). Màu mắt Bi: **TRẮNG `#FFFFFF` — đã chốt 2026-07-10**.

### 6.2 Vision xa hơn (định hướng, chưa có plan code)

**🗺 Chế độ Nhiệm vụ Phiêu lưu** (vision cuối của Learning Hub — `IDEA_BACKLOG.md`)
- Mỗi bài học bọc trong câu chuyện: *"Giải 5 phép tính để mở cổng lâu đài!"*, *"Học 10 từ
  để giải cứu con rồng!"* — Bi là bạn đồng hành trong chuyến phiêu lưu, không phải giáo viên
  đứng ngoài. Có thể cần map learning, nhân vật, cốt truyện theo môn.
- → Đây là "ngôi sao phương bắc" về cảm xúc học tập — thiết kế hub Học tập hôm nay nên
  chừa đường tiến hóa thành dạng phiêu lưu (ví dụ: lộ trình dạng bản đồ thay vì list).

**📊 Dashboard phụ huynh tùy chỉnh** — bật/tắt từng thẻ báo cáo, chọn môn theo dõi kỹ,
so sánh mạnh/yếu, xem theo ngày/tuần/tháng. Giai đoạn đầu làm đơn giản, tùy chỉnh là vision sau.

**🎯 Mục tiêu phụ huynh đặt cho bé** — "15 phút Toán/ngày, 10 từ Anh/ngày"; Bi dùng mục tiêu
để nhắc nhẹ + chọn bài; báo cáo tiến độ so mục tiêu; Bi đề xuất hạ mục tiêu nếu quá khó.

**Khác (đã ghi nhận trong docs, chưa làm)**:
- Wake word "Bi ơi" bằng model luyện riêng (hiện là fuzzy match, đang tắt).
- Lớp lọc an toàn thứ 3: AI classifier chấm điểm output song song (PERSONA.md §5).
- Follow-me (robot đi theo bé), tự về dock sạc, nhận diện khuôn mặt, phát hiện té ngã —
  hiện là stub, chưa có logic thật.
- Tính năng GỌI 3 vòng (vòng trong gia đình · vòng ngoài người thân đã duyệt · bé↔bé) với
  bản ghi quyền theo từng liên hệ, fail-closed — spec đầy đủ: `docs/CALL_SPEC.md`. Ba bậc:
  lời nhắn thoại (đủ hạ tầng) → gọi tiếng 2 chiều (chờ firmware) → gọi video (chờ Robot
  Display + TURN server). Đợt này chỉ thiết kế UI.
- Quyền `child_can_*` per-child (hiện là chung cả nhà), mã gia đình entropy cao hơn.
- Override chế độ sinh hoạt bằng giọng phụ huynh (V2 routine).
- Nhiều robot một nhà + LLM chạy local khi phần cứng đủ mạnh (privacy tối đa).
- Dữ liệu mẫu cho tài khoản mới / onboarding (chưa quyết — cần designer góp ý).

---

## 7. Ràng buộc thiết kế ĐÃ CHỐT (không đổi nếu không có phê duyệt)

> Nguồn: `docs/DESIGN_SPEC.md` (nguồn sự thật thiết kế — UI lệch file đó là bug)
> + `docs/UI_LAYOUT.md` (wireframe 5 màn). Dưới đây là tóm tắt; designer làm việc chi tiết
> phải đọc file gốc. Đã đồng bộ theo quyết định 2026-07-09.

### Đã khóa (giữ nguyên)

| Hạng mục | Quyết định |
|---|---|
| Brand | Tím Bi `#6D5FE8` (dark `#8B7CF2`), thang b-50→b-900; nút chính brand PHẲNG (không gradient). Tím là SẮC BÃO HOÀ DUY NHẤT của app |
| Font | **MỘT họ duy nhất: Be Vietnam Pro** — subset vietnamese; body ≥16px |
| Thang chữ | 14/16/20/40; ĐÚNG MỘT phần tử cỡ 40 mỗi màn; line-height 40→1.2 (sàn cứng cho dấu tiếng Việt) · 20→1.4 · 16→1.6 · 14→1.5 |
| Màu nhóm môn | Ngôn ngữ `#0EA5E9` · **Toán-KHTN `#0D9488`** · Xã hội `#F97316` · Năng khiếu `#EC4899` · Kỹ năng `#16A34A` — hạ cấp thành nền pastel + màu glyph, CHỈ sống trong khu Học tập |
| Semantic | done xanh lá / chú ý vàng — LUÔN kèm icon/chữ. **Đỏ CHỈ cho nút DỪNG + cảnh báo an toàn** |
| Theme | Light mặc định, dark đầy đủ (4 tầng surface; trên nền tối độ nổi = nền sáng hơn + viền, không drop-shadow). Trang chủ ≤2 sắc bão hoà |
| Thẻ & lưới | Thẻ là NGOẠI LỆ (bấm được / vật rời / nổi lên) — bốn màn chính không có lưới thẻ. Cột TƯỜNG MINH: <768=1 · 768–1023=2 · 1024–1439=3 · ≥1440=4; thẻ ≤380px; khe cố định 16px; dư ra lề ngoài; hàng cuối không lẻ 1 thẻ |
| Bo góc / shadow | Card 16px (mood playful 20px); shadow mềm ink trung tính `rgba(30,30,46,.08)` |
| Icon | Lucide outline duy nhất; strokeWidth 1.5 (20–24px) / 1.75 (16–18px); cỡ icon = cỡ chữ + 4; icon môn = ô vuông bo 16px nền pastel nhóm + glyph Lucide đậm; KHÔNG icon 3D; emoji rời khỏi tầng dữ liệu (giữ trong nội dung bài học) |
| Khung app | bottom-nav <768 · icon-rail 76px 768–1439 · sidebar đầy ≥1440; container 1200px (thang 1200/1360/1520); breakpoint code 360/480/768/1024/1440/1920/2560 |
| Cuộn | Mọi màn cuộn bình thường; NGOẠI LỆ Giám sát ≥1024 = 100dvh không cuộn (<1024 cuộn + thanh hành động dính đáy; van an toàn <600px/zoom → cuộn lại) |
| Responsive | Mobile-first; màn rộng thêm lề — KHÔNG giãn thẻ, KHÔNG nhồi khối lấp chỗ trống; không cuộn ngang; khoảng cách tương phản (trong nhóm 4–8px, giữa nhóm 32–48px) |
| IA | 5 mục nav cố định mọi cỡ: Trang chủ / Giám sát / Học tập / Theo dõi / Thêm; Học tập master-detail cùng route + 4 tab con; "Thêm" = 1 cột hẹp 560px, 9 mục 4 nhóm, Nhật ký ở đầu |
| Trợ lý Bi | **FAB pill ở MỌI breakpoint** (không khung ghim cạnh nào), nhãn đổi theo ngữ cảnh; đang làm bài → **GỠ KHỎI DOM**; nộp xong → "Hỏi Bi cách giải"; màn Giám sát FAB góc TRÁI |
| Mascot Bi | Mặt = màn hình VUÔNG 1:1, chỉ đôi mắt (3 tham số: cao/cong/nghiêng), 5 trạng thái; không miệng/ăng-ten/thân; avatar 32px được mọi nơi, Bi cỡ lớn ăn mừng thì KHÔNG; logo = mặt Bi tối giản |
| Motion | Chỉ `transform`+`opacity`, tôn trọng reduced-motion, không chớp >3 lần/giây; skeleton khi tải (không màn trắng) |
| Empty state | Avatar Bi + 1 câu ấm áp + đúng 1 nút; không "0 đề" giữa trang trắng; MẤT MẠNG ≠ rỗng (số cũ mờ + ghi giờ); không con số nào thiếu nguồn trừ khi có ghi chú trung thực |
| Accessibility (LUẬT) | Vùng chạm ≥44px; WCAG AA đo bằng công cụ — CẤM chữ nhỏ màu `--warn`/`--info`/`--ok`/`--err` trần trên nền trắng (dùng nền `-soft` + chữ tối, màu chỉ cho icon/viền); focus ring không được tắt |
| An toàn trẻ | Con không mở web ngoài; PIN kiểu password; số liệu kèm ngữ cảnh thay vì số trần |
| Nghiệm thu | Bảy điều kiện dừng (cuối `docs/DESIGN_SPEC.md`) — thay mọi tiêu chí "khi thấy đẹp" |

### Đang MỞ — cần designer đề xuất / user quyết

1. **Onboarding + dữ liệu mẫu** cho tài khoản mới: có hay không, phạm vi, cách gắn nhãn "mẫu".
2. Hình hóa Lộ trình học (list hiện tại → tiến hóa hướng bản đồ phiêu lưu?).
3. Vị trí Sổ lỗi + Mastery trong trang môn (không còn là tab ngang hàng): [CHƯA QUYẾT].
4. Màu band mastery <60 thay cho đỏ (đỏ chỉ còn cho DỪNG/an toàn): [CHƯA QUYẾT].

(Ba mục MỞ cũ đã được QUYẾT: mascot = mặt Bi vuông chỉ-mắt, không thuê vẽ thân (2026-07-09);
KHÔNG mua bộ icon 3D — icon môn dùng glyph Lucide trên ô pastel (2026-07-09);
màu mắt Bi = **TRẮNG `#FFFFFF`** trên nền mặt tối (2026-07-10).)

---

## 8. Checklist khi thiết kế màn mới (tóm tắt cho designer)

1. NGƯỜI XEM màn này là ai → **mood nào** (`playful` ≤10 / `gọn` ≥11, phụ huynh ghi đè)?
   Role nào thấy được (child / member / owner)? Trình độ nội dung theo NGƯỜI HỌC nào?
2. Phụ huynh có **hiểu trong 10 giây** không? Bé 5 tuổi có bắt đầu được trong 30 giây không?
3. Nội dung giống nhau mọi cỡ màn — chỉ đổi cách bày. "Nếu chỉ có mobile, có nhét thẻ này không?"
4. Empty / loading / error đều có thiết kế (mascot + 1 CTA / skeleton / lỗi nói thật).
5. Copywriting bằng giọng Bi: ấm, không áp lực, không tạo cảm giác tội lỗi, khen nỗ lực.
6. Kiểm tra tương phản AA + vùng chạm 44px + không chỉ-dựa-màu.
7. Có chỗ cho chat Bi ngữ cảnh chưa? (và nhớ: ẩn khi đang làm bài.)
