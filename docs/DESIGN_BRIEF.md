# DESIGN BRIEF — Robot Bi (tài liệu cho Designer)

> Cập nhật: 2026-07-09
> Mục đích: giúp designer hiểu TOÀN CẢNH dự án Robot Bi — sản phẩm là gì, ai dùng,
> robot làm được gì, web làm được gì, và những ý tưởng đang trên giấy chưa thực thi —
> để thiết kế trang web (Parent App) chuẩn nhất.
>
> Tài liệu gốc để tra sâu hơn: `PROJECT.md` (luật dự án), `docs/PRODUCT_PRINCIPLES.md`
> (10 nguyên tắc), `docs/PERSONA.md` (tính cách Bi), `docs/DESIGN_SPEC.md` +
> `docs/DESIGN_SYSTEM.md` (token thiết kế đã chốt), `docs/IDEA_BACKLOG.md` (kho ý tưởng),
> `SYSTEM_MAP.md` (bản đồ hệ thống hiện tại).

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
mobile-first (bottom-nav 5 mục < 768px, sidebar ≥ 768px).

### 5.1 Hai "mood" trong một design system (quyết định đã chốt)

- **Mood Phụ huynh**: gọn gàng, mật độ thông tin cao hơn, tin cậy, animation tối thiểu.
- **Mood Trẻ em** (tab Học tập, Khám phá, đăng nhập bé): playful — mascot, màu vui,
  bo góc to (20px), nút "clay" có đổ bóng khối, animation thưởng (confetti nhẹ, mascot nhún).

### 5.2 Vai trò & phân quyền (ảnh hưởng trực tiếp IA)

| Vai trò | Thấy gì |
|---|---|
| **Owner/Parent** | Toàn bộ app |
| **Child** (đăng nhập bằng mã gia đình → chọn hồ sơ → PIN) | Chỉ: Học tập, Khám phá, Cài đặt (rút gọn) + các mục được phụ huynh bật quyền (`child_can_*`: giám sát, nhật ký, nhịp sinh hoạt...) |
| **Admin** | Thêm mục "Quản trị" |

Phân quyền enforce ở server (bất biến bảo mật) — UI chỉ là lớp hiển thị.
Tài khoản con **không có social, không mở được web ngoài**.

### 5.3 Từng màn hình và chức năng

**🏠 Trang chủ `/`** — "liếc nhanh 10 giây" của phụ huynh
- Chào theo thời điểm + trạng thái robot (online/offline, đang làm gì).
- Cảnh báo realtime (bé khóc, an toàn) — banner nổi bật.
- Tóm tắt hôm nay: 4 chỉ số (phút học, bài làm, cảm xúc chủ đạo, sao thưởng) + trend.
- Vị trí robot trong nhà, hoạt động gần nhất, lối tắt.
- (Đang làm lại thành v2: thêm FAB "Hỏi Bi về hôm nay" — chat ngữ cảnh.)

**📚 Học tập `/hoc-tap`** — hub lớn nhất, mood trẻ em, bé và phụ huynh cùng dùng
- Bước chọn **"Bé nào đang học?"** (nhà nhiều con — dữ liệu học tách riêng từng bé).
- Lưới môn học 5 nhóm màu (Ngôn ngữ / Toán-KHTN / Xã hội / Năng khiếu / Kỹ năng).
- Mỗi môn: **Lộ trình** (kiểu Duolingo — module → bài học, nội dung cố định của hệ thống,
  có khóa mastery-gate 🔒 tùy chọn) · **Luyện theo bài** (câu hỏi từ ngân hàng gia đình,
  trộn ôn giãn cách SM-2 + trộn dạng bài) · **Luyện theo đề / HSG / chuyển cấp / thi thử**
  (có timer, resume giữa chừng) · **Sổ lỗi** (câu từng sai) · **Mastery** (điểm thạo
  từng chủ đề, weakest-first).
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

**📊 Theo dõi `/theo-doi`** — phân tích học tập
- Tổng quan mọi bé trong nhà (thẻ từng bé: streak, XP, huy hiệu) → chi tiết từng bé.
- Thống kê tuần/ngày, cảm xúc, tiến bộ. Kèm ngữ cảnh ("đúng 8/10, hơn hôm qua 2 câu").

**📹 Giám sát `/giam-sat`** — realtime, camera là hero
- Camera trực tiếp (khi có), **mom-talk** (nói qua loa robot), **joystick lái robot**,
  nút dừng khẩn.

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
- Màn hình mặt robot: mắt SVG biểu cảm nhiều mode, flashcard, thưởng sao, chấm phát âm —
  bản hiện tại hoạt động nhưng 2 trang phụ đã gãy kết nối, chờ đợt làm lại cùng backend display.
- Phong cách RIÊNG: playful, rực rỡ, cho trẻ — KHÔNG theo tone tối giản của app phụ huynh.

**💰 Cổng thanh toán tự động** — ZaloPay / VNPay / MoMo (adapter đã dựng chỗ, chờ tài khoản
merchant; hiện VietQR + admin xác nhận tay chạy trước).

**🔊 Phần cứng robot hoàn chỉnh** (`HARDWARE_FULL_PLAN.md` v2.0)
- Robot 2 bánh tự hành kiểu EMO/Vector: ESP32-S3 + màn hình tròn hiển thị mặt + loa +
  2 micro + pin/dock sạc. Audio truyền mạng, chống vọng — firmware sản xuất chưa có.
- → Ảnh mascot/minh họa robot trong web nên khớp hình dáng robot thật tương lai
  (thân cầu-tròn, 2 bánh, mặt màn hình tròn).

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
- Video call qua robot (đã có khung API, chưa hoàn thiện trải nghiệm).
- Quyền `child_can_*` per-child (hiện là chung cả nhà), mã gia đình entropy cao hơn.
- Override chế độ sinh hoạt bằng giọng phụ huynh (V2 routine).
- Nhiều robot một nhà + LLM chạy local khi phần cứng đủ mạnh (privacy tối đa).
- Dữ liệu mẫu cho tài khoản mới / onboarding (chưa quyết — cần designer góp ý).

---

## 7. Ràng buộc thiết kế ĐÃ CHỐT (không đổi nếu không có phê duyệt)

> Nguồn: `docs/DESIGN_SPEC.md` (nguồn sự thật thiết kế — UI lệch file đó là bug)
> + `docs/DESIGN_SYSTEM.md` v2. Dưới đây là tóm tắt; designer làm việc chi tiết phải đọc 2 file gốc.

### Đã khóa (giữ nguyên)

| Hạng mục | Quyết định |
|---|---|
| Brand | Tím Bi `#6D5FE8` (dark `#8B7CF2`), thang b-50→b-900; nút chính brand PHẲNG (không gradient) |
| Font | **Baloo 2** (display/heading) + **Be Vietnam Pro** (body) — subset vietnamese; body ≥16px |
| Màu nhóm môn | Ngôn ngữ xanh trời `#0EA5E9` · Toán-KHTN tím `#6D5FE8` · Xã hội cam `#F97316` · Năng khiếu hồng `#EC4899` · Kỹ năng xanh lá `#16A34A` — một nhóm một tông cố định toàn app |
| Semantic | done xanh lá / chú ý vàng / cần cải thiện đỏ — LUÔN kèm icon/chữ, không bao giờ chỉ dựa màu |
| Theme | Light mặc định, dark đầy đủ (4 tầng surface; trên nền tối độ nổi = nền sáng hơn + viền, không drop-shadow) |
| Bo góc / shadow | Card 16px (mood bé 20px); shadow mềm ink trung tính `rgba(30,30,46,.08)` |
| Icon | lucide outline duy nhất cho UI (không trộn bộ); minh họa môn hướng 3D bo tròn trong container pastel |
| Breakpoint | 360/480/768/1024/1440/1920/2560; bottom-nav→sidebar tại 768; container 1200/1360/1520 |
| Responsive | Mobile-first; màn rộng thêm lề + thêm cột — KHÔNG giãn thẻ, KHÔNG nhồi khối lấp chỗ trống; không cuộn ngang |
| IA | 5 mục nav chính + nhóm "Thêm"; Học tập là HUB có tab con, màn học chi tiết không leo lên nav toàn cục; breadcrumb cho trang sâu |
| Chat Bi ngữ cảnh | Bi có mặt mọi màn (FAB mobile / panel phải desktop), nhãn đổi theo ngữ cảnh; **ẨN hoàn toàn khi đang làm bài** — "Bi giúp HỌC, không giúp QUA BÀI" |
| Motion | Chỉ `transform`+`opacity`, tôn trọng reduced-motion, không chớp >3 lần/giây; skeleton khi tải (không màn trắng) |
| Empty state | Mascot Bi + 1 câu ấm áp + đúng 1 nút hành động; không "0 đề" giữa trang trắng; placeholder trung thực cho phần chưa có backend |
| Accessibility (LUẬT) | Vùng chạm ≥44px; WCAG AA — CẤM chữ nhỏ màu `--warn`/`--info`/`--ok`/`--err` trần trên nền trắng (dùng nền `-soft` + chữ tối, màu chỉ cho icon/viền); focus ring không được tắt |
| Typography | Tối đa ~4 mức chữ/màn; nhãn phụ nhỏ VÀ mờ hơn tên chính rõ rệt; số liệu `tabular-nums` |
| An toàn trẻ | Con không mở web ngoài; PIN kiểu password; số liệu kèm ngữ cảnh thay vì số trần |

### Đang MỞ — cần designer đề xuất / user quyết

1. **Bộ mascot Bi + logo dạng vector/SVG** (9 PNG hiện tại là placeholder) — cần bộ nhất quán
   đổi tư thế + animate được, khớp hình robot thật (mục 6.1).
2. **Bộ icon 3D minh họa môn học** (hướng 3dicons CC0) — nguồn asset cụ thể chưa chốt.
3. **Onboarding + dữ liệu mẫu** cho tài khoản mới: có hay không, phạm vi, cách gắn nhãn "mẫu".
4. Hình hóa Lộ trình học (list hiện tại → tiến hóa hướng bản đồ phiêu lưu?).

---

## 8. Checklist khi thiết kế màn mới (tóm tắt cho designer)

1. Màn này của **mood nào** (phụ huynh gọn gàng / bé playful)? Role nào thấy được?
2. Phụ huynh có **hiểu trong 10 giây** không? Bé 5 tuổi có bắt đầu được trong 30 giây không?
3. Nội dung giống nhau mọi cỡ màn — chỉ đổi cách bày. "Nếu chỉ có mobile, có nhét thẻ này không?"
4. Empty / loading / error đều có thiết kế (mascot + 1 CTA / skeleton / lỗi nói thật).
5. Copywriting bằng giọng Bi: ấm, không áp lực, không tạo cảm giác tội lỗi, khen nỗ lực.
6. Kiểm tra tương phản AA + vùng chạm 44px + không chỉ-dựa-màu.
7. Có chỗ cho chat Bi ngữ cảnh chưa? (và nhớ: ẩn khi đang làm bài.)
