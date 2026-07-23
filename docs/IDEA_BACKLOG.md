# Learning Hub — Tầm Nhìn Đầy Đủ (Robot Bi)

> Cập nhật: 2026-07-10 (thêm mục "Ý tưởng mới 2026-07-09" — gắn kết gia đình quanh robot);
> trước đó 2026-07-05 (mục "Ý tưởng mới 2026-07-05"); bản gốc 2026-05-19.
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

## Ý Tưởng Mới — Cách học cá nhân hóa + Thư viện phương pháp học (user nêu 2026-07-06)

*Trạng thái: ĐÃ THẢO LUẬN, user chốt mở rộng độ tuổi **3–18**. CHƯA chốt scope triển khai —
phải trình plan và được duyệt trước khi code (change-control). Tổng hợp phương pháp dựa trên
sách/tác giả kinh điển (ghi tên để tra chéo); phiên tra web bị giới hạn quota nên chưa kèm link.*

### 1. Nguyên tắc nền (user + AI thống nhất khi thảo luận)
- KHÔNG dán nhãn "kiểu học" VAK (visual/auditory/kinesthetic) — lý thuyết này không có bằng
  chứng. Thay bằng **hồ sơ hành vi học** đo được: nhịp giờ học tốt, sức bền phiên, kiểu sai
  (vội vs khó), cảm xúc quanh giờ học, sở thích.
- Bi là **huấn luyện viên học tập**: gợi ý/thảo luận cách học với phụ huynh (và bé, giọng phù
  hợp tuổi) — số liệu quyết định, LLM chỉ diễn đạt, luôn qua SafetyFilter, không bao giờ nói
  kiểu "con học chậm". Phụ huynh thấy hết và tắt được.
- Mục tiêu độ khó: bé đúng ~80–85% ("khó vừa đủ" — vùng phát triển gần).

### 2. Thư viện phương pháp (chọn lọc từ người giỏi/sách kinh điển, gắn dải tuổi)

**Ghi nhớ & ôn tập**
| Phương pháp | Nguồn cảm hứng | Tuổi | Ghi chú áp dụng |
|---|---|---|---|
| Active recall (tự kiểm tra thay vì đọc lại) | *Make It Stick* (Roediger/McDaniel/Brown) | 6–18 | Đã là lõi Luyện theo bài/đề |
| Ôn giãn cách (spaced repetition) | Ebbinghaus → SuperMemo (Wozniak) → Anki | 6–18 | ĐÃ LÀM (review_queue SM-2, Phase 3F) |
| Trộn dạng bài (interleaving) | R. Bjork "desirable difficulties" | 8–18 | Đổi câu lệnh chọn câu trong phiên luyện |
| Dual coding (hình + lời) | Paivio | 3–12 | Flashcard emoji đã chớm; tăng hình minh họa |
| Cung điện ký ức (memory palace) | Joshua Foer *Moonwalking with Einstein*; các nhà vô địch trí nhớ | 12–18 | Thẻ hướng dẫn cho teen học thuộc Sử/Địa/từ vựng |

**Hiểu sâu**
| Feynman technique ("giảng lại đơn giản như dạy em bé") | Richard Feynman | 8–18 | = tính năng "Con dạy lại Bi" (Bi giả vờ không hiểu, bé giải thích — nói qua mic hoặc gõ) |
| Hỏi "tại sao?" (elaborative interrogation) | Dunlosky 2013 | 6–18 | Bi hỏi ngược 1 câu "vì sao đáp án này đúng?" sau câu trả lời đúng |
| Tự giải thích từng bước (self-explanation) | M. Chi | 8–18 | Trong Hỏi Bi/giải toán |
| 4 bước giải toán Pólya (hiểu đề → lập kế hoạch → làm → nhìn lại) | *How to Solve It* | 10–18 | Khung gợi ý của Bi khi bé kẹt bài toán |

**Tập trung & thói quen**
| Pomodoro (bản trẻ em 10–15′, teen 25′) | Francesco Cirillo | 6–18 | Timer phiên học + nhắc nghỉ |
| Focused/Diffuse mode (nghỉ đúng lúc, "ngủ trên bài khó") | Barbara Oakley *Learning How to Learn* (khóa Coursera lớn nhất thế giới) | 8–18 | Bi khuyên nghỉ khi 3 câu sai liên tiếp thay vì ép cày |
| Habit stacking + chuỗi nhỏ mỗi ngày | BJ Fogg *Tiny Habits*, James Clear *Atomic Habits* | 3–18 | Gắn với Nhiệm vụ & sao + streak/freeze đã có |
| Deep work (học không điện thoại, time-block) | Cal Newport | 13–18 | Thẻ hướng dẫn cho teen + chế độ Nhịp sinh hoạt "giờ học" |

**Động lực & tư duy**
| Growth mindset (khen NỖ LỰC/CHIẾN LƯỢC, không khen "thông minh") | Carol Dweck | 3–18 | Sửa toàn bộ script khen của Bi theo chuẩn này |
| Deliberate practice (luyện đúng điểm yếu ở rìa năng lực) | Anders Ericsson *Peak* | 8–18 | Mastery + weak topics + mix 80–85% đã có nền |
| Mastery learning (chưa ≥N% chưa qua bài mới) | Bloom "2 sigma", Khan Academy | 6–18 | Gate tùy chọn trên Lộ trình |
| Metacognition wrapper (đoán kết quả trước/sau phiên) | nghiên cứu metacognition | 8–18 | 2 câu hỏi 30 giây trước/sau phiên |

**Đặc thù 3–5 tuổi (mầm non — MỚI theo scope 3–18)**: học qua chơi (play-based/Montessori),
đọc to tương tác (dialogic reading — Bi đọc truyện và HỎI bé), hội thoại qua-lại
(serve-and-return), bài hát/vần điệu; phiên siêu ngắn 3–5 phút, không điểm số, chỉ khích lệ.
Bi voice-first cực hợp dải tuổi này.

**Đặc thù 15–18 tuổi**: luyện đề thật + kỹ thuật làm bài (đã có HSG/chuyển cấp/IELTS-TOEIC),
sổ lỗi kỷ luật (đã có), blurting/Cornell notes/SQ3R (thẻ hướng dẫn), quản lý thời gian ôn thi,
teach-back với Bi.

### 3. Áp dụng vào dự án (đề xuất, chờ duyệt scope)
- **A. Thư viện "Cách học hay"** trong Parent App: mỗi phương pháp = 1 thẻ tiếng Việt
  (tinh thần 1 câu + 3 bước làm + hợp tuổi + nguồn cảm hứng) + nút **"Áp dụng cho bé"**.
- **B. Setup cách học per-child** (bảng mới `learning_method_settings`): độ dài phiên/pomodoro,
  cỡ phiên (số câu), tỷ lệ ôn/mới, mastery-gate on/off, teach-back on/off, kiểu khen growth-mindset,
  chế độ "chậm mà chắc" vs "thử thách". Bi đọc setup khi sinh phiên + khi trò chuyện.
- **C. Bi gợi ý phương pháp TỪ DỮ LIỆU (rule-based trước, LLM chỉ diễn đạt)**: sai-vì-vội →
  "đọc đề 2 lần + Bi đọc to"; quên sau 1 tuần → tăng ôn giãn cách; cuối phiên tụt điểm →
  Pomodoro ngắn hơn; cảm xúc nản → script growth mindset + hạ độ khó; đúng >90% → tăng độ khó.
  Kênh: nâng cấp "Bi tóm tắt ngày học" thành "Bi trao đổi cách học" hàng tuần với phụ huynh
  (parent-chat hỏi tiếp được).
- **D. 3 tín hiệu đo mới (rẻ, giá trị)**: thời gian trả lời TỪNG câu (phân biệt vội/khó),
  mốc bắt đầu-kết thúc phiên, cảm nhận sau phiên (dễ/vừa/khó).
- **E. Mở rộng độ tuổi 3–18 (user chốt 2026-07-06 "3-18 luôn")** — ✅ **ĐÃ LÀM** (V2; xác minh lại
  2026-07-11): `_validate_age()` (`control_router.py:250-256`) chấp nhận 3–18, ngoài dải → 422;
  persona/giọng theo tuổi (`src/ai/age_style.py`); test khẳng định 3 và 17 hợp lệ, 2 và 19 → 422
  (`run_tests.py` Group 114) + persona theo tuổi (Group 116); `PROJECT.md`/SRS đã ghi 3–18.
  ⚠ **Còn treo**: *giá trị MẶC ĐỊNH* của bộ lọc nội dung vẫn `min_age 5 / max_age 12`
  (`resources/safety_config.json` → `policy.age`; `AgeFilterIn` — `control_router.py:114-115`).
  **Cố ý chưa nới**: đây là default khi CHƯA biết tuổi bé → phải fail-closed về tầng lọc NGHIÊM
  NHẤT (bé nhất), không phải nới rộng ra teen. Nguyên tắc + hướng xử lý: `docs/CODE_REVIEW_STATE.md`
  §3.1 (giải quyết ở PHASE 5).
- **Phân đợt**: ✅ **V1 ĐÃ LÀM (2026-07-06, commit 9c64f14)** — trang /cach-hoc (thư viện
  14 thẻ + setup per-child + Bi gợi ý 6 rule) + mastery gate + review_ratio/session_size
  áp vào phiên + growth-mindset trong prompt & màn kết quả; ✅ **V2 ĐÃ LÀM (2026-07-06, commit 6c3e838)** — question_attempts (giây/câu) +
  study_sessions (mốc phiên + cảm nhận 😄🙂😖) + 4 rule mới (vội/khó/giờ vàng/cảm nhận) +
  weekly-coach idempotent theo tuần + tuổi 3–18 (validation + age-filter + PROJECT.md);
  ✅ **PERSONA THEO TUỔI ĐÃ LÀM (2026-07-06, commit 822788a)** — src/ai/age_style.py
  4 dải directive, giọng nói theo bé ACTIVE (PersonaManager), Hỏi Bi/teach-back/sinh câu
  theo tuổi bé;
  ✅ **V3 ĐÃ LÀM (2026-07-06, commit c592353)** — teach-back (gõ/nói Web Speech vi-VN,
  +2 XP, toggle trong Cách học) + generate-personal theo interests hồ sơ bé + interleaving
  round-robin trong /practice. **TOÀN BỘ Ý TƯỞNG CÁCH HỌC V1+V2+V3 HOÀN TẤT.**

---

## Ý Tưởng Mới — Phiên thiết kế 2026-07-09 (gắn kết gia đình quanh robot; chưa code)

> Bối cảnh: đợt thiết kế lại Parent App + mô hình gọi (`docs/CALL_SPEC.md`). Sáu ý tưởng dưới
> đã được user chốt đưa vào backlog 2026-07-09; thứ tự trong danh sách = thứ tự ưu tiên đề xuất.

1. **Lời nhắn thoại một chiều** — ƯU TIÊN CAO NHẤT, **đã đủ hạ tầng hiện tại** (đường mom-talk
   thu âm trên web → phát qua loa robot đã chạy): phụ huynh/người thân được duyệt gửi lời nhắn
   giọng nói, Bi phát cho bé; là bậc 1 của mô hình gọi 3 bậc (`docs/CALL_SPEC.md` mục 7).
2. **Nghi thức trước giờ ngủ** — chuỗi ngắn Bi dẫn bé vào giấc ngủ (chào, kể chuyện ru, đèn màn
   giảm dần → Bi ngủ = màn tối, camera tắt); gắn với bedtime guard + trạng thái "Cho Bi ngủ".
3. **"Bé làm được điều này — mời bố mẹ khen"** — bé bấm nút thu 5 giây khoe thành quả; clip/lời
   thoại gửi lên app phụ huynh; phụ huynh đáp lại một câu, phát qua **puppet mode** bằng giọng Bi
   (hạ tầng puppet đã có).
4. **Sao do bố mẹ xác nhận trong thông báo** — thông báo thành tích trên app có nút xác nhận
   thưởng sao ngay trong thông báo; sao "bố mẹ trao" đứng cạnh sao Bi tự chấm (chống lạm phát sao,
   kéo phụ huynh vào vòng khen).
5. **Bi kể lại tuần của bé** — bản tin thoại ~60 giây mỗi tuần, Bi tổng hợp tiến bộ/khoảnh khắc
   đáng nhớ bằng giọng nói cho cả nhà nghe (đầu vào: dữ liệu report/weekly-coach sẵn có; đầu ra
   qua SafetyFilter như mọi nội dung TTS).
6. **Album của Bi** — ảnh chụp từ nút `Chụp` màn Giám sát lưu trên PC tại nhà (không cloud,
   không tự đồng bộ), gom thành album trong Nhật ký; **bé cũng xem được** (`docs/CALL_SPEC.md`
   mục 10).

### Nợ kỹ thuật ghi nhận cùng phiên (bổ sung 2026-07-10 — chỉ GHI, chưa sửa code)

1. **Tách "khoá so khớp" khỏi "dạng hiển thị" trong `_VI_EN`** (`language_tutor.py`): chiều
   Anh→Việt đang trả thẳng giá trị không dấu ra UI (`"cat"` → `"con meo"`). Bảng từ khoá không
   dấu là thiết kế đúng cho SO KHỚP — cần thêm cột dạng-hiển-thị có dấu, không đụng khoá.
2. **Chuẩn hoá line-ending 12 file JSON trong `resources/`** (music, games, flashcards đang
   CRLF, phần còn lại repo là LF): thêm `.gitattributes` + chuẩn hoá, làm **PR riêng** để diff
   không lẫn với thay đổi nội dung.
3. **Sửa `manifest.json` (lỗi syntax) + `favicon.ico` 404**: PWA hỏng ⇒ Web Push không chạy ⇒
   theo ràng buộc cứng `docs/CALL_SPEC.md` mục 5.1, **chưa được mở quyền camera cho vòng ngoài**
   chừng nào chưa sửa xong món này.
4. **Watchdog `_mom_talking`**: `/api/mom/start` đặt `_mom_talking=True`, chỉ `/api/mom/stop`
   gỡ xuống — máy phụ huynh sập thì Bi câm vĩnh viễn. Thiết kế trả nợ = **đồng hồ nhịp tim 10s**
   (`docs/CALL_SPEC.md` mục 6.2).
5. **`child_id` cho bảng streak**: bảng streak còn khoá theo `family_id` — nhà nhiều bé dùng
   chung streak (anh nghỉ một hôm, streak của em cũng đứt). Lưu ý đã xác minh code: riêng
   `learning_progress` **ĐÃ per-child** từ slice A (`0d647de`) — chỉ còn streak. Quyết định:
   chưa gộp bây giờ, UI thiết kế như thể đã gộp (mọi hàm/component nhận `child_id` + `source`,
   ghi nợ `// TODO(child_id)`).
6. **Xoá emoji khỏi TẦNG DỮ LIỆU**: cột `emoji` trong `MODULE_META` / `learning_items` /
   `LESSONS` → đổi thành `icon` chứa tên Lucide. **GIỮ emoji trong NỘI DUNG bài học**
   (🐘 trên flashcard là nội dung, không phải giao diện).

### Câu hỏi thi công còn mở (chuyển từ `docs/UI_LAYOUT.md` 2026-07-10)

Hai câu hỏi dưới đây **không chặn** việc dựng Trang chủ; chúng chỉ có câu trả lời đúng khi dựng
đến đúng bề mặt của mình. Để chúng ở đây thay vì để lửng `[CHƯA QUYẾT]` giữa bản vẽ.

1. **Cơ chế chống "hàng cuối lẻ 1 thẻ"** — chốt khi dựng bề mặt có lưới thẻ đầu tiên (kho đề, tab
   "Luyện theo đề"). Tiêu chí nghiệm thu đã có: không còn hàng nào chỉ chứa 1 thẻ đơn độc.
   Bốn màn chính không có lưới thẻ nào nên chưa chạm tới.
2. **Tỉ lệ ruột ô camera** trên màn Giám sát — phụ thuộc cảm biến thật (chưa mua camera). Chốt khi
   dựng màn Giám sát; phần thừa quanh khung hình dùng nền tối.

### Việc còn mở từ phiên thiết kế 2026-07-22 — KHÔNG TỰ QUYẾT

Chuyển nguyên văn từ `docs/_archive/DECISIONS_2026-07-22.md` §14:

1. Màn "Xem tất cả ghi nhận" (Báo cáo)
2. Nội dung Báo cáo khi phạm vi = Ngày hoặc Tháng (bản phác mới có Tuần)
3. Luồng con gọi cho phụ huynh (chiều ngược lại)
4. Lưu trữ / xoá lịch sử tin nhắn
5. Tên chính thức tab "Liên lạc"

### Chưa định vị sau khi đổi 5 tab (ghi nhận 2026-07-22)

Bốn mục dưới đây **có trong "Thêm" cũ** nhưng quyết định 2026-07-22 không nhắc tới khi chốt danh
sách "Thêm" mới (QUẢN LÝ: Gia đình & Quyền · Robot · Cài đặt · Gói & Tài khoản — KHÁC: Trợ giúp ·
Về Robot Bi · Đăng xuất):

1. **Nhật ký**
2. **Nhiệm vụ & sao**
3. **Cách học**
4. **Nhịp sinh hoạt**

**Xử lý tạm**: giữ nguyên trong "Thêm" cho tới khi có quyết định. Không tự xếp vào tab nào, không
tự chuyển sang Learning Space.

Để so sánh — hai mục đã có nơi đến rõ ràng: "Bạn bè & tin nhắn" → tab **Liên lạc**;
"Khám phá" → **Learning Space**.

### `frontend/parent_v2/` — tham chiếu thiết kế (chốt 2026-07-23)

**Đã quyết (đảo ngược quyết định 2026-07-22)**: `frontend/parent_app/` quay lại làm Parent App
chính thức; `frontend/parent_v2/` giữ làm **tham chiếu thiết kế** (~90 ảnh chụp + hướng IA).
**KHÔNG phát triển thêm, KHÔNG xoá.** Lý do đảo ngược: `parent_app/src/services/` (~150 hàm) đã
khớp contract thật, bỏ đi = viết lại hàng tháng; còn lỗi "tràn dọc" của `parent_app` là do bố cục
cũ chưa theo spec, không phải bug kiến trúc — `parent_v2` dựng cùng kiểu cũng tràn y hệt.

`parent_v2` **dùng font Baloo 2** — nếu về sau tái dùng phần nào cho parent shell phải đổi sang
Be Vietnam Pro theo `DESIGN_SPEC.md` (font chia theo BỀ MẶT; Baloo 2 chỉ cho Learning Space và
robot display).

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

---

## Công cụ để dành cho Learning Space (ghi 2026-07-23)

### DavidHDev/react-bits — MIT + Commons Clause

140+ component animation React: text animation, background, UI element.
Mỗi component có 4 biến thể: JS-CSS, JS-TW, TS-CSS, TS-TW.
Dùng thương mại được; chỉ cấm bán lại chính thư viện.

- **KHÔNG dùng cho parent shell (`parent_app`)** — rào cản stack đã BIẾN MẤT (parent_app là
  React + Vite, không phải vanilla JS như bản `parent_v2` cũ), nhưng vẫn không dùng vì lý do
  **sản phẩm**: `PRODUCT_PRINCIPLES` Nguyên tắc 7 (báo cáo phụ huynh **đơn giản, dễ đọc**) +
  "thông tin > trang trí". Animation nặng đi ngược màn phụ huynh mật độ cao, gọn gàng.
- Learning Space hợp: React + Three.js/R3F, đối tượng trẻ em, `PRODUCT_PRINCIPLES`
  Nguyên tắc 4 "học qua chơi".
- ⚠ Hiệu ứng nặng (nền 3D, particle) cần test trên tablet đời thấp, không chỉ máy dev.

### Google Stitch (stitch-skills) — Apache-2.0

Bộ plugin sinh UI từ prompt/thiết kế, dùng qua Stitch MCP + API key Google.

- **Về stack: DÙNG ĐƯỢC cho parent shell** — `stitch-build` có `react-components` và
  `react-vite-dashboard`, khớp `parent_app` (React + Vite). Rào cản "đầu ra React không cắm vào
  vanilla JS" (của bản `parent_v2` cũ) đã BIẾN MẤT.
- **Giới hạn còn lại — quyết định KHÔNG dùng cho màn đã khoá design**: Stitch **chỉ thực thi token
  dương** (màu/font/bo góc) nạp qua `.stitch/DESIGN.md`; **KHÔNG có cơ chế nạp banned-list / luật
  cấu trúc** (1 breakpoint 1024, max-width 1440, `auto-fit`, "đúng 1 phần tử cỡ 40",
  `--subj-*` không làm màu chữ, sàn AA, aria-label FAB) — đúng phần chiếm phần lớn spec khoá.
- **Cân nhắc cho Learning Space** (greenfield, chấp nhận Stitch tự sinh nhiều hơn) — vẫn phải áp
  luật thiết kế bằng tay vì Stitch không nạp được luật cấm.
- Cài ở `~/.claude/plugins/` (user-global), `autoUpdate: true`; cần Stitch MCP + API key mới chạy.