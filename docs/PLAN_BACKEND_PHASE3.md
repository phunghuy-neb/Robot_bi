# PLAN_BACKEND_PHASE3.md — Phase 3 BE Alignment (sáng kiến FE Rebuild + BE Alignment)

> Soạn: 2026-07-06 · Trạng thái (cập nhật 2026-07-10): **ĐÃ THI CÔNG XONG đủ 6 cụm A–F
> (2026-07-06, user duyệt)** — commit `0d647de`(A) `cd9a88e`(B) `9a9f6dc`(D) `962a57c`(C)
> `add53d5`(E) `92318b1`(F) + `badd483` fix FE + `aaeb7e1` chỉnh cụm E ("Duyệt đề"→"Đề gia
> đình", không có cổng duyệt). Còn mở duy nhất: adapter cổng ZaloPay/VNPay/MoMo (chờ merchant).
> Scope gốc: `docs/IDEA_BACKLOG.md` mục "Ý Tưởng Mới — User chốt 2026-07-05" (7 cụm đã duyệt 2 vòng).
> Điều khoản freeze Learning contract (`docs/PLAN_BACKEND_V1.md` §6.7) được MỞ đúng cho các cụm này
> (ghi trong PROJECT.md mục Active Initiative).

## 0. Phạm vi

**TRONG phase này** (theo IDEA_BACKLOG đã chốt):
- A. Dữ liệu học tập theo từng con (per-child)
- B. Upload đề/câu hỏi bằng file PDF/DOCX/ảnh OCR + lưu file gốc + sửa đề
- C. Kết bạn + chat + chia sẻ đề giữa phụ huynh (con không có social)
- D. Quota + gói trả phí (VietQR trước, adapter cổng ZaloPay/VNPay/MoMo sau)
- E. Notify admin + duyệt/promote đề vào kho global (AdminApp thêm section)
- F. Learning Hub Lớp 2 (spec 007 US11–US14)

**NGOÀI phase này** (thuộc `PLAN_BACKEND_V1.md`, triển khai riêng): Routine engine (màn
/nhip-sinh-hoat đang là UI placeholder), robot_id/device registry, Display WS, ESP32-S3 audio, ops.

**Bất khả xâm phạm** (Protected Fixes): SafetyFilter post-LLM pre-TTS; family isolation
(mọi query mới `WHERE family_id = <từ JWT>`, không bao giờ nhận family_id từ request);
auth/JWT/rate-limit; schema `tasks`/`conversations`; chuỗi LLM provider; secrets từ `.env`;
runtime files không git-track. Con (role child) bị chặn server-side khỏi toàn bộ API social/billing.

## 1. Hiện trạng đã verify trên code (2026-07-06)

| Thứ | Hiện trạng |
|---|---|
| `question_bank` | Có sẵn `family_id` (NULL = global), `status` draft/review/published, `topic`, `question_type` |
| `exam_papers` / `exam_paper_questions` | Có `source` + `family_id`; parse-text (`POST /api/learning/exams/parse-text`) + tạo đề custom (`/exams/custom`) + xóa đề đã chạy |
| `exam_sessions` | **family-scoped, KHÔNG có child_id**; sổ lỗi + mastery suy từ `answers_json` × `question_bank.answer` |
| `learning_progress` | `UNIQUE(family_id, lesson_id)` — **không tách được theo con** nếu không rebuild bảng |
| `learning_streaks` | `UNIQUE(family_id)` — streak/XP chung cả nhà |
| `child_profiles` | Có sẵn (child_id, family_id, name, grade, avatar…); `users.child_profile_id` gắn tài khoản con 1↔1 hồ sơ |
| TOEIC speaking upload | Đã có multipart upload audio → Whisper — pattern upload file dùng lại được |
| FE mới (Phase 2) | Đã chừa sẵn: nút "Tải file PDF/Word/ảnh (sắp có)", bộ chọn bé ở /theo-doi, stub /ban-be /tai-khoan, form sửa từng câu trong ExamBuilderPanel |
| Dữ liệu hiện tại | User xác nhận là **dữ liệu mẫu** → không cần migration/gán lại lịch sử |

## 2. Cụm A — Per-child learning data (LÀM ĐẦU TIÊN)

Làm trước để mọi cụm sau ghi dữ liệu mới đã có `child_id` từ đầu, không retrofit.

### 2.1 Schema
- Thêm cột `child_id TEXT NOT NULL DEFAULT ''` (`''` = dữ liệu cũ/cả nhà) vào:
  `exam_sessions`, `learning_progress`, `learning_streaks`, `game_scores`, `education_sessions`.
- Rebuild 2 bảng có UNIQUE (SQLite không ALTER được constraint — CREATE mới → copy → DROP → RENAME
  trong 1 transaction):
  - `learning_progress`: `UNIQUE(family_id, lesson_id)` → `UNIQUE(family_id, child_id, lesson_id)`
  - `learning_streaks`: `UNIQUE(family_id)` → `UNIQUE(family_id, child_id)`
- Dữ liệu mẫu cũ giữ nguyên `child_id=''` — vẫn đọc được ở chế độ "Cả nhà", không migration.

### 2.2 API
- Mọi endpoint learning (exams submit/sessions, practice grade, lessons submit, mistakes, mastery,
  streak, education/summary) nhận `child_id` (query với GET, body với POST):
  - Tài khoản **con**: server tự resolve từ `users.child_profile_id`, **bỏ qua** child_id client gửi.
  - Tài khoản **phụ huynh**: validate `child_id` thuộc family (404 nếu không); thiếu → `''` (cả nhà,
    tương thích cũ).
- Endpoint mới `GET /api/learning/overview` → tổng quan MỌI con cho tab /theo-doi:
  `{children: [{child_id, name, avatar, streak, xp, exams_done, accuracy, weak_topics[]}], family_totals}`.

### 2.3 FE
- Bước chọn **"Bé nào đang học?"** trước khi vào đề/luyện trên tài khoản phụ huynh (nhà 1 con →
  tự chọn, không hỏi); lưu sessionStorage; tài khoản con tự gắn.
- /theo-doi: bỏ banner "chưa hỗ trợ", bộ chọn bé dùng dữ liệu thật.

## 3. Cụm B — Upload đề file + OCR + sửa đề + lưu file gốc

### 3.1 Dependency & lưu trữ
- Cài `pypdf`, `python-docx` (user đã duyệt); OCR ảnh + PDF scan qua **Gemini vision** (key sẵn trong stack).
- File gốc: `runtime/uploads/exams/{family_id}/{upload_id}.{ext}` (runtime/ vốn không git-track).
- Bảng mới `exam_uploads`: `upload_id PK · family_id · uploaded_by(user_id) · paper_id NULL(gắn sau)
  · original_name · mime · size_bytes · extract_method('text'|'pypdf'|'docx'|'gemini_vision')
  · status('uploaded'|'parsed'|'attached'|'failed') · created_at`.

### 3.2 API
| API | Auth | Hành vi |
|---|---|---|
| `POST /api/learning/exams/upload` (multipart) | owner/parent (con nếu được mở quyền — xem 3.4) | Validate mime thật (sniff) + đuôi PDF/DOCX/PNG/JPG/WEBP + size ≤ **10 MB** (đề xuất) → lưu file → trích text (PDF chữ: pypdf; DOCX: python-docx; ảnh hoặc PDF scan/ít text: Gemini vision) → tái dùng pipeline parse-text (AI tách câu) + lọc an toàn nội dung → `{upload_id, questions[], warnings[]}` cho FE review |
| `POST /api/learning/exams/custom` | như hiện tại | MỞ RỘNG: nhận thêm `upload_id` optional → gắn file gốc vào đề (`exam_uploads.paper_id`) |
| `GET /api/learning/exams/uploads/{upload_id}/file` | owner/parent cùng family | Tải/xem lại file gốc |
| `PUT /api/learning/exams/{paper_id}` | owner/parent, chỉ đề `source='custom'` của family | **Nút Sửa đề**: đổi title/duration/pass_percent + sửa/thêm/xóa từng câu (upsert vào question_bank family + exam_paper_questions; không phải xóa–tạo lại) |
| `POST /api/learning/questions/upload` | owner/parent | **Luyện theo bài**: dán text/file câu hỏi theo `subject`+`topic` → AI tách → review → đổ vào `question_bank` (family_id set, status published) — dùng cho luyện bài/sổ lỗi/mastery, không cần tạo đề |

### 3.3 An toàn
- SafetyFilter quét text câu hỏi trước khi trả cho FE review (tái dùng filter sẵn); cap số câu/lần
  parse; Gemini vision prompt chỉ-trích-chữ (không suy diễn); không bao giờ thực thi/render file gốc
  phía server; giới hạn tổng dung lượng theo gói (cụm D).

### 3.4 Quyền
- Mặc định owner/parent. Thêm cờ `family_permissions.child_can_upload_exam` (mặc định 0) —
  phụ huynh mở thì tài khoản con được tự thêm đề (đúng IDEA_BACKLOG mục 1).

## 4. Cụm C — Social: kết bạn + chat + chia sẻ đề

### 4.1 Nguyên tắc
- CHỈ tài khoản owner/parent; role child → **403 server-side toàn bộ nhóm API này**.
- Mọi gia đình cùng 1 server trung tâm (đã chốt) → share nội-hệ-thống; share ra ngoài bằng link.
- Đề share = **COPY** sang kho gia đình nhận (độc lập, sửa/xóa tự do, không ảnh hưởng bản gốc).

### 4.2 Schema mới
- `friendships`: `id PK · requester_user_id · addressee_user_id · status('pending'|'accepted'|'blocked')
  · created_at · responded_at · UNIQUE(cặp user chuẩn hóa min,max)`
- `friend_messages`: `id PK · friendship_id · sender_user_id · kind('text'|'exam_share')
  · body TEXT · paper_id NULL · created_at · is_read` (cap 2.000 ký tự, rate-limit gửi)
- `exam_share_links`: `token PK · paper_id · owner_family_id · created_by · expires_at NULL · revoked`

### 4.3 API
| API | Hành vi |
|---|---|
| `GET /api/friends` · `POST /api/friends/request {username}` | Tìm đúng username chính xác (không list user hệ thống); gửi lời mời |
| `POST /api/friends/{id}/accept` · `/decline` · `/block` · `DELETE /api/friends/{id}` | Vòng đời kết bạn |
| `GET /api/friends/{id}/messages?after=` · `POST /api/friends/{id}/messages` | Chat 1-1 (V1 **polling** ~5s khi mở màn chat; WS nâng cấp sau nếu cần) |
| `POST /api/friends/{id}/share-exam {paper_id}` | Copy đề (papers + paper_questions + bản sao câu family trong question_bank) sang family bạn, `source='shared'`; kèm message `kind=exam_share` |
| `POST /api/learning/exams/{paper_id}/share-link` · `DELETE .../share-link` | Sinh/thu hồi link `/de/{token}` (FB/Zalo/Telegram…); người nhận đăng nhập → xem preview → "Nhận đề" → copy như trên |

### 4.4 FE
- /ban-be dựng thật: danh sách bạn + lời mời + màn chat + nút "Gửi cho bạn" trong danh sách đề.

## 5. Cụm D — Quota + gói trả phí

### 5.1 Schema mới
- `plans`: `plan_id PK · name · price_vnd · duration_days · limits_json` — limits (đã duyệt danh mục):
  `custom_papers_max` · `ai_parse_per_month` · `upload_storage_mb` · `child_profiles_max`
- `family_subscriptions`: `family_id · plan_id · status('active'|'expired') · started_at · expires_at
  · activated_by('auto'|'admin')`
- `payment_orders`: `order_id PK · family_id · plan_id · amount_vnd · method('vietqr'|'zalopay'|'vnpay'|'momo')
  · status('pending'|'paid'|'failed'|'canceled') · ref_code(duy nhất, in trong nội dung CK)
  · created_at · paid_at · confirmed_by NULL(admin user_id nếu xác nhận tay) · raw_callback_json`

### 5.2 Bảng gói ĐỀ XUẤT (con số chờ user chốt — xem §9)
| Gói | Giá | Đề tự tạo | AI tách/tháng | File gốc | Hồ sơ con |
|---|---|---|---|---|---|
| Miễn phí | 0 | 10 | 20 lượt | 50 MB | 2 |
| Gia đình | 49.000đ/tháng | 100 | 200 lượt | 500 MB | 5 |
| Không giới hạn | 99.000đ/tháng | ∞ | 1.000 lượt | 2 GB | ∞ |

### 5.3 Thanh toán — kiến trúc adapter
- Interface `PaymentProvider`: `create_order() → {qr_payload/redirect_url, ref_code}` ·
  `handle_callback()` · `manual_confirm()`.
- **V1 chạy trước: VietQR** — sinh QR chuyển khoản (bank BIN + số TK + số tiền + ref_code từ `.env`:
  `PAY_BANK_BIN`, `PAY_BANK_ACCOUNT`, `PAY_ACCOUNT_NAME`; **không hardcode**); không có webhook ngân
  hàng → đơn nằm `pending`, **admin xác nhận tay** trong AdminApp (đối chiếu sao kê) → kích hoạt gói.
- ZaloPay/VNPay/MoMo: adapter gắn sau khi user đăng ký merchant (chỉ thêm class + config, không đổi schema).
- **Admin mở khóa tay** độc lập thanh toán: grant gói trực tiếp cho family (đã chốt).

### 5.4 Enforcement + API
- Helper `check_quota(family_id, kind)` gọi tại: tạo đề custom, AI parse (text + file), upload file,
  thêm hồ sơ con → vượt hạn trả **HTTP 402** `{detail, quota: {kind, used, limit, plan}}` để FE hiện
  màn nâng cấp. Đếm dùng bảng sẵn có (`exam_papers` source=custom, `exam_uploads` size, counter
  tháng cho AI parse — bảng nhỏ `usage_counters(family_id, month, kind, count)`).
- API: `GET /api/billing/plan` (gói + usage) · `GET /api/billing/plans` · `POST /api/billing/orders`
  · `GET /api/billing/orders/{id}` · admin: `GET /api/admin/billing/orders?status=` ·
  `POST /api/admin/billing/orders/{id}/confirm` · `POST /api/admin/billing/families/{family_id}/grant`.
- FE: /tai-khoan dựng thật (gói hiện tại, 4 vạch usage, bảng gói, luồng QR + "tôi đã chuyển khoản").

## 6. Cụm E — Notify admin + promote đề vào kho global

- Bảng `admin_exam_queue`: `paper_id PK · family_id · status('new'|'promoted'|'dismissed')
  · created_at · reviewed_at · reviewed_by` — ghi tự động khi gia đình tạo đề custom mới.
- API admin (is_admin): `GET /api/admin/exams/queue?status=` · `GET /api/admin/exams/{paper_id}/preview`
  (xem đủ câu + đáp án) · `POST /api/admin/exams/{paper_id}/promote` → **copy** thành đề global
  (`family_id=NULL, source='global'`; admin biên tập tiếp bằng trang Exams sẵn có; bản gốc gia đình
  giữ nguyên) · `POST .../dismiss`.
- **AdminApp thêm section "Duyệt đề"** (được phép thêm — không đập AdminApp): danh sách chờ, preview,
  nút Promote/Bỏ qua. Ghi chú minh bạch: admin đọc được nội dung đề gia đình upload (hệ quả tất yếu
  của luồng duyệt user đã chốt ở IDEA_BACKLOG mục 2).

## 7. Cụm F — Learning Hub Lớp 2 (spec 007 US11–US14)

- **US11 Gamification**: cột mới trên `learning_streaks` per-child (`daily_goal_xp`, `freeze_count`,
  `last_freeze_date`); bảng `child_badges(child_id, badge_key, earned_at)` — badge key cố định trong
  code (mốc streak/XP/đề hoàn thành); `GET /api/learning/leaderboard` **chỉ các con trong 1 gia đình**
  (không toàn cầu). Phần thưởng quy đổi vẫn do phụ huynh tự quy ước (như Nhiệm vụ & sao).
- **US12 Ôn giãn cách + adaptive**: bảng `review_queue(family_id, child_id, question_id, due_at,
  interval_days, ease)` — SM-2 rút gọn, cập nhật mỗi lần trả lời câu (đúng → giãn, sai → về 1 ngày);
  `GET /api/learning/practice` ưu tiên: câu đến hạn ôn > chủ đề yếu (mastery thấp) > mới; thêm field
  `difficulty` thích ứng theo tỉ lệ đúng gần đây.
- **US13 Báo cáo nâng cao**: `GET /api/learning/report?child_id=&days=` (thời gian học/ngày, chủ đề
  mạnh–yếu mã màu, xu hướng tuần); **"Bi tóm tắt ngày học"**: 1 call LLM (chuỗi provider sẵn) tóm tắt
  → qua SafetyFilter → ghi `events` type `learning` cho phụ huynh (chạy khi có hoạt động trong ngày,
  trigger lúc bé kết thúc phiên học hoặc theo giờ tối).
- **US14 Nội dung lộ trình môn mới**: việc **soạn nội dung** (không phải code) — seed module dạng
  JSON cùng format `learning_lessons/learning_items` cho 1–2 môn đầu (đề xuất: `vietnamese`, `logic`);
  làm cuối cùng, tách được khỏi các cụm khác.

## 8. Thứ tự triển khai (vertical slice — mỗi slice: code → `.venv/bin/python tests/run_tests.py` PASS → commit → handoff)

| # | Slice | Phụ thuộc | Cỡ |
|---|---|---|---|
| 1 | **A** per-child (schema rebuild + API + FE child picker + /theo-doi thật) | — | L |
| 2 | **B** upload file + OCR + sửa đề + file gốc + quyền con (FE nối nút sắp-có) | 1 | L |
| 3 | **D1** quota Free + enforcement 402 + usage counters (chưa thanh toán) | 2 | M |
| 4 | **D2** VietQR + đơn hàng + admin confirm/grant + FE /tai-khoan | 3 | M |
| 5 | **C** kết bạn + chat polling + share đề + share link + FE /ban-be | 1 | L |
| 6 | **E** admin queue + promote + AdminApp section "Duyệt đề" | 2 | S |
| 7 | **F1** US11 gamification + **F2** US12 ôn giãn cách/adaptive | 1 | M |
| 8 | **F3** US13 báo cáo + Bi tóm tắt ngày · **F4** US14 nội dung môn mới | 7 | M |

Effort dự kiến khi thực thi: slice 1–2 **high không ultracode** (schema/API phụ thuộc chặt);
slice 4–6 có thể cân nhắc fan-out nhẹ sau khi contract đóng (sẽ trình lại theo effort_policy từng slice).

## 9. Quyết định user — ĐÃ CHỐT 2026-07-06 ("1 ok 2 tôi điền sau 3 ok 4 websocket 5 ok 6 ok")

1. **Bảng giá gói** §5.2: DUYỆT nguyên 3 mức Free / 49k / 99k + hạn mức đề xuất.
2. **VietQR**: user tự điền `PAY_BANK_BIN`/`PAY_BANK_ACCOUNT`/`PAY_ACCOUNT_NAME` vào `.env` sau;
   backend đọc từ env, thiếu biến → /tai-khoan hiện "chưa cấu hình thanh toán" (degrade trung thực).
3. **Upload**: 10 MB/file DUYỆT.
4. **Chat: WebSocket ngay từ V1** — thiết kế: KHÔNG mở socket mới; tái dùng kênh WS notifier sẵn có
   (đã auth token): khi có tin nhắn mới server đẩy event `friend_message` {friendship_id, message_id}
   tới user nhận → FE đang mở màn chat fetch tin mới; fallback tự động về polling khi WS rớt.
5. **US14**: seed `vietnamese` + `logic` DUYỆT.
6. **Admin đọc nội dung đề khi duyệt**: XÁC NHẬN OK.

## 10. Rủi ro chính

- **Rebuild 2 bảng UNIQUE** (learning_progress/learning_streaks): kỹ thuật CREATE→copy→DROP→RENAME
  trong transaction (đã có tiền lệ kế hoạch ở PLAN_BACKEND_V1 §5.5); dữ liệu là mẫu nên rủi ro thấp.
- **Gemini vision OCR** phụ thuộc quota key hiện có → luôn có đường lui "dán text" (đã chạy).
- **Xác nhận tay VietQR** = độ trễ mở gói phụ thuộc admin — chấp nhận ở V1 (user đã chốt), cổng tự
  động gắn sau.
- **Test suite**: mọi slice thêm test mới cho family-isolation + child-ownership + 402 quota;
  chạy bằng `.venv/bin/python` (python3 hệ thống thiếu dependency).
