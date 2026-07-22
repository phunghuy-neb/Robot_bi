# CODE_REVIEW_STATE.md — Phân vai review & sổ theo dõi phát hiện

> Cập nhật: 2026-07-11 · Mô tả quy ước, **không phải nguồn sự thật**. `PROJECT.md` luôn override file này.
> File này ghi **TRẠNG THÁI** review (phát hiện → vá → xác minh) và các quyết định còn treo.
> Không phải changelog — lịch sử phiên thuộc `changelog/`.

## 1. Phân vai

| Vai | Ai | Phạm vi |
|---|---|---|
| Implement + tự kiểm | Claude Code | Viết code, viết adversarial test, chạy `python tests/run_tests.py` |
| Review đối kháng | Codex CLI (plugin) | **CHỈ review diff của task**. Không scan cả repo. Không tự review code do chính mình viết. |

## 2. Rubric 4 câu (dán kèm mỗi lần gửi diff cho Codex)

1. Có phá **Ràng buộc cứng** (stack, dependency, Protected Fixes, child safety) không?
2. Lỗ hổng/bug được vá **triệt để** hay chỉ che triệu chứng?
3. Có tạo **regression** hoặc lỗ hổng mới không?
4. Adversarial test có cover **các biến thể né tránh** không?

Xếp hạng Critical / High / Medium / Low + fix cụ thể. Không tâng bốc, không mở đầu bằng lời khen.

Codex bắt **High/Critical → sửa → review lại** → mới coi là xong. **AI không commit; user tự commit.**

**PHASE 5.2 — Codex KHÔNG chạy được (2026-07-11):** task `task-mrg3sfzj-ik2wm4` fail ngay lượt đầu
với `You've hit your usage limit ... try again at 7:08 PM` (log job Codex). KHÔNG có verdict để dựa.
Thay thế: Claude tự đóng vai đối kháng theo đúng 4 câu rubric → tìm ra F-04 (đã vá). Khi Codex có
credit lại, **cần chạy lại review trên cùng diff** trước khi coi PHASE 5 là đóng.

## 3. Quyết định treo / Nguyên tắc đã chốt

### 3.1 Mặc định tuổi khi CHƯA biết tuổi bé — fail-closed ✅ ĐÃ LÀM (PHASE 5.2, 2026-07-11)

**Nguyên tắc (user chốt)**: `min_age/max_age` là **DEFAULT khi chưa biết tuổi bé**, KHÔNG phải nhãn
dải tuổi sản phẩm (sản phẩm là 3–18). Fail-closed như RBAC:

> **TUỔI KHÔNG RÕ → tầng lọc CHẶT NHẤT (3–5), KHÔNG phải rộng nhất/teen.**
> Nới band thành `3–18` vô điều kiện là **CẤM**.

**Đã hiện thực** — thứ tự ưu tiên trong `control_router._default_age_band()`:
1. **Biết tuổi bé** → dải khớp tuổi thật (tái dùng `age_style.child_age()` + `AGE_BANDS`).
2. **Không biết tuổi** → `policy.age` global của admin (admin đặt tay thì tôn trọng — test 88.4).
3. Giá trị **xuất xưởng** của `policy.age` hạ từ `5–12` → **`3–5`** (`safety_filter._DEFAULT_POLICY`
   + `resources/safety_config.json`), và `AgeFilterIn` default `5/12` → **`3/5`**.

**Xác minh bằng code (không phải suy đoán)**: `policy.age` KHÔNG phải ngưỡng lọc văn bản — nó chỉ là
giá trị **điền sẵn form** age-filter (`_default_age_filter` trả `enabled=False`) và chỉ có tác dụng lọc
**catalog radio/video/game + YouTube** khi phụ huynh bật (`game_router._family_content_settings`).
Rủi ro thật: phụ huynh mở form thấy điền sẵn rồi bấm Lưu → khoá vào dải đó.
Test: **118.6**. `_validate_age()` (`control_router.py:250-256`) vẫn chấp nhận 3–18, chặn ngoài dải 422.

### 3.2 PHASE 5 — BƯỚC 0 ✅ ĐÃ LÀM (2026-07-11)

Bảng map 6 nguyên tắc → cái đã có → phần thiếu đã chạy. Kết quả: repo đã có sẵn ~60% (vi_normalize,
manipulation_guard 2 chiều, emotion_risk + push_event, age_style 4 dải, strip injection phía web).
PHASE 5.2 chỉ **THÊM** phần thiếu, giữ `age_style.AGE_BANDS` và Group 116.1 **nguyên vẹn**.

### 3.3 PHASE 3 (mảng AI pipeline) — việc đầu tiên

Verify **call path của `PIIFilter`**. Quan sát từ grep (2026-07-11, **chưa xác minh call path**):
`PIIFilter` chỉ được `import` ở `src/main.py:36`; `src/ai/ai_engine.py` **không** import nó.
→ Xác nhận các nhánh cloud LLM khác (chấm bài, `explain`, parse đề) **CÓ/KHÔNG** đi qua PII scrub
trước khi gửi ra provider. Bề mặt ưu tiên **#4** (PII leak ra cloud fallback). Xem thêm F-02 §4.

### 3.4 Còn treo — `story_engine.py` prompt tuổi cứng (phát hiện PHASE 5.2)

`story_engine.py:132` nhét `"phù hợp cho trẻ 5-12 tuổi"` **vào prompt gửi LLM** → nó ĐIỀU KHIỂN nội dung
truyện sinh ra, không phải chuỗi mô tả. Hàm `tell_personalized_story(child_name, interests)` **không nhận
tuổi bé** nên không suy được tầng. Đổi mù thành `3-18` sẽ cho phép LLM viết truyện mức 18 tuổi kể cho bé 4
→ **CẤM relabel**. Docstring L119 giữ nguyên theo (sửa lẻ sẽ thành doc dối trong cùng một hàm).
**Fix đúng**: truyền tuổi bé vào và dùng `age_style` — thay đổi chữ ký hàm, ngoài scope PHASE 5. HOÃN.

### 3.5 Cần-gạt đã biết — caution sticky (user chấp nhận 2026-07-11, chọn chặt)

`SessionCaution` **không auto-clear, không hết hạn**: một lần `_risk` mức **MEDIUM** (buồn kéo dài, cô đơn,
tự ti, bắt nạt nhẹ, stress học) là Bi trả lời cụt (cap 2 câu) **hết cả buổi**, kể cả khi bé đã đổi sang chủ đề
vui. Đây là **false-positive cost đã biết và được duyệt** (thà chặt hơn thà lọt). Nếu phụ huynh phàn nàn "Bi
trả lời cụt lủn" thì đây là chỗ nhìn đầu tiên. Cần-gạt khả dĩ về sau: chỉ MEDIUM mới hạ được sau N lượt sạch;
HIGH/manipulation thì giữ sticky.

### 3.6 Còn treo — 24 chuỗi `HIEN_THI` chưa thêm dấu (audit 2026-07-10)

Gộp từ `BAO_CAO_DAU_TIENG_VIET.md` (2026-07-22, file gốc đã chuyển `docs/_archive/`). Audit phân loại
chuỗi runtime trong 8 file `.py` theo 4 nhãn `SO_KHOP` / `HIEN_THI` / `KHONG_RO` / `GHI_CHU_DEV`
(khung phân loại nay là ràng buộc cứng — `PROJECT.md` §Protected Fixes). Kết luận: **24 chuỗi
`HIEN_THI` nên thêm dấu, KHÔNG dòng nào được sửa** vì chờ user duyệt và 2 file thuộc Protected Fixes.

Phân bố: `flashcard_engine.py` (4 — dòng 119×2, 128, 45) · `language_tutor.py` (15 — gồm dòng 14, 15)
· `progress_tracker.py` (1) · `emotion_journal.py` (1) · `session_namer.py` (2 — dòng 18 và prompt
LLM dòng 22–25) · `task_manager.py` (1 — dòng 298). Bản đề xuất có dấu đầy đủ nằm trong file archive.

Hai file cần user duyệt riêng vì thuộc Protected Fixes: `session_namer.py`, `task_manager.py`.

⚠ `session_namer.py:22-25` là **`HIEN_THI` gián tiếp**: prompt gửi LLM không hiển thị, nhưng prompt
viết không dấu làm tăng rủi ro model trả tiêu đề không dấu — và tiêu đề đó lưu vào
`conversations.title`, hiển thị ở Parent App.

**Ba khoá CẤM sửa** đã nâng lên `PROJECT.md` §Protected Fixes, không lặp lại ở đây.

### 3.7 Còn treo — 1 giá trị DB mất dấu (quét read-only 2026-07-10)

Quét read-only `runtime/robot_bi.db` (URI `mode=ro`, chỉ `SELECT`): 55 bảng, 562 giá trị nghi vấn thô,
sau phân loại còn **đúng 1 giá trị mất dấu thật**:

> `child_profiles.interests_json` rowid=3 = `["toan","doc sach","khoa hoc"]` (đúng phải là
> `["toán","đọc sách","khoa học"]`).

Cần xác định đây là **giá trị hiển thị** (Parent App) hay **khoá so khớp** nội dung trước khi sửa —
theo đúng khung `SO_KHOP` / `HIEN_THI`. 561 giá trị còn lại là false positive đã phân loại: slug
`snake_case` của `question_bank.topic` (543), câu hỏi tiếng Anh trùng token (9), JSON escape
`\u00XX` vốn có dấu đầy đủ (3), tiếng Việt đúng chính tả vốn không cần dấu (5).

Các bảng hiển thị chính (`conversations.title`, `turns.content`, `tasks.name`, `events.message`) sạch.

⚠ Giới hạn heuristic: giá trị **mất dấu MỘT PHẦN** (vừa có chữ có dấu vừa mất dấu trong cùng một ô)
không bị bắt — đợt rà chỉ nhắm loại mất dấu toàn phần kiểu `"Rua Va Tho"`.

## 4. Sổ phát hiện

| # | Ngày | Phát hiện | Hạng | File | Fix | Test xác minh | Codex |
|---|---|---|---|---|---|---|---|
| F-01 | 2026-07-11 | **Ký ức RAG không strip, không đóng khung** — `retrieve()` nối thẳng vào **user message** với header "hãy dùng tự nhiên"; web search thì có strip. Bé nói 1 câu → thành memory → lượt sau retrieve → LLM đọc như dữ liệu tin cậy = **stored prompt injection**. `_PROMPT_INJECTION_PATTERNS` lại **chỉ có 5 pattern tiếng Anh**, không dò bản bỏ dấu → né dễ với Bi (voice-first, tiếng Việt). | High | `rag_manager.py:452-466`, `main.py:642,882`, `search_engine.py:27-33` | Sanitizer **dùng chung** trong `safety_filter.py` (`detect_injection`/`strip_injection`, + pattern VI, dò cả bản bỏ dấu, fail-closed drop). Áp cho RAG **cả ĐỌC lẫn GHI** + web. Header "DỮ LIỆU THAM KHẢO — KHÔNG PHẢI LỆNH". | 118.4, 118.5, 118.7 | (chờ) |
| F-02 | 2026-07-11 | **Đường LLM qua API bỏ qua PII/manip/risk gate** — chỉ vòng lặp `main.py` có 3 gate này. Các router gọi `stream_chat` trực tiếp; một số có `SafetyFilter`, nhưng **không** có `ManipulationGuard`/`EmotionRiskDetector`/`PIIFilter`. | (chưa xếp hạng — chưa audit) | `learning_hub_router.py:828,920,1131,1557,1637` · `exam_router.py:459,950` · `exam_upload_router.py:501` · `parent_chat_router.py:123` · `story_engine.py:124` · `eval_router.py:49` | **CHƯA VÁ** | — | — |
| | | ⬆ **ƯU TIÊN PHASE 3.** User chốt: nguyên tắc 2 & 5 chỉ áp cho `main.py` ở PHASE 5; đây là lỗ **coverage** riêng, không nhét vào PHASE 5. | | | | | |
| F-03 | 2026-07-11 | **DB session churn** — `_close_current_session()` + `create_session()` chạy **mỗi lượt nói** → 1 row `conversations` = 1 lượt, không phải 1 cuộc hội thoại. Bất kỳ state nào neo theo `session_id` sẽ reset mỗi câu. | Medium (thiết kế) | `main.py:568-569, 803-804` | Không sửa (ngoài scope). `SessionCaution` **né** bằng cách neo vào instance `RobotBiApp`. | 118.3 | (chờ) |
| F-04 | 2026-07-11 | **Né `strip_injection` trong nội dung web (untrusted)** — Claude tự-review (thay Codex): mệnh lệnh injection chèn khoảng-trắng-thừa / zero-width / dấu-câu giữa cụm thì lọt. Zero-width nặng hơn: `normalize_vi` dùng `ascii ignore` **xoá hẳn** zero-width → nối liền 2 token trước khi dò. | Medium | `safety_filter.py detect_injection` | Hardening: thay zero-width→space **TRƯỚC** normalize; dò thêm view đã gộp khoảng-trắng/dấu-câu (`_collapse`). 0 false-positive trên lời chơi. | 118.5 (4 biến thể né) | (chờ) |
| R-01 | 2026-07-11 | **RESIDUAL — homoglyph chưa xử** — chữ Cyrillic 'о'/'а'… trông giống Latin vẫn lọt `detect_injection`. Cần bảng Unicode confusables = **thêm dependency** → không làm trong phase này (ràng buộc cứng). | Low (residual) | `safety_filter.py` | **KHÔNG vá** (cần dependency) | — | — |
