# Báo cáo rà soát dấu tiếng Việt — nhánh `fix/dau-tieng-viet`

> LỖI THỜI — không đọc như sự thật hiện tại. Xem docs/INDEX.md.
>
> ⚠️ Lưu trữ 2026-07-22 (báo cáo audit theo thời điểm). Nội dung còn hiệu lực đã được nâng lên
> tài liệu sống trước khi lưu trữ: khung phân loại `SO_KHOP`/`HIEN_THI` và **3 khoá không dấu CẤM
> sửa** → `PROJECT.md` §Protected Fixes; 24 chuỗi `HIEN_THI` chờ duyệt → `docs/CODE_REVIEW_STATE.md`
> §3.6; giá trị DB mất dấu (`child_profiles.interests_json` rowid=3) → `docs/CODE_REVIEW_STATE.md`
> §3.7. File này giữ lại vì còn **bản đề xuất có dấu từng dòng** và phụ lục 562 giá trị thô.

> Ngày: 2026-07-10 · Phạm vi: 3 file JSON truyện (đã sửa) + 8 file `.py` (chỉ phân loại, KHÔNG sửa)
> + quét read-only `runtime/robot_bi.db` (chỉ SELECT, không có lệnh ghi nào).
> 4 file bảng từ khoá không dấu (`vi_normalize.py`, `emotion_analyzer.py`, `homework_classifier.py`,
> `pronunciation_checker.py`) KHÔNG được chạm — đúng thiết kế, ngoài phạm vi báo cáo này.

## Định nghĩa phân loại

| Nhãn | Ý nghĩa | Khuyến nghị |
|---|---|---|
| `SO_KHOP` | Chuỗi dùng để so sánh/tra cứu (có normalize/lower/so khớp gần đó) | GIỮ NGUYÊN |
| `HIEN_THI` | Chuỗi trả về UI, TTS, hoặc log người dùng đọc được | SỬA (kèm bản đề xuất) |
| `KHONG_RO` | Không đủ ngữ cảnh để phân loại | Liệt kê riêng |
| `GHI_CHU_DEV` | *(mở rộng)* Docstring/comment — chỉ dev đọc, không phải chuỗi runtime, không so khớp | Giữ nguyên đợt này; muốn thêm dấu thì làm đợt dọn riêng, không ảnh hưởng hành vi |

Nhãn `GHI_CHU_DEV` được thêm vì docstring/comment không khớp định nghĩa nào trong 3 nhãn gốc:
chúng không được so sánh và cũng không hiển thị cho người dùng lúc chạy.

## 0. Đã sửa (ngoài 8 file .py): 3 file JSON truyện

| File | Nội dung sửa |
|---|---|
| `resources/stories/fables/ngu_ngon.json` | 5 truyện ngụ ngôn: đủ dấu title/content/moral (Rùa và Thỏ, Kiến và Ve Sầu, Cáo và Chùm Nho, Cậu Bé Chăn Cừu, Sư Tử và Chuột Nhắt) |
| `resources/stories/bedtime/ru_ngu.json` | 3 truyện ru ngủ: Trăng Nhỏ Ngoài Hiên, Đám Mây Đi Ngủ, Khu Vườn Im Lặng |
| `resources/stories/fairy_tales/co_tich.json` | 5 truyện cổ tích: Cô Bé Lọ Lem, Cây Tre Trăm Đốt, Tấm Cám, Sự Tích Quả Dưa Hấu, Thánh Gióng |

Giữ nguyên cấu trúc JSON, `id`, `category`, các trường số. Chỉ đổi mặt chữ (thêm dấu; hạ "Và" → "và"
trong tiêu đề theo chính tả chuẩn). Không có từ nào phải đánh dấu "TODO: xác nhận chính tả" — toàn bộ
là truyện kinh điển, chính tả chắc chắn. `story_engine.py` đọc thẳng thư mục `resources/stories/`
lúc chạy (xác nhận `src/entertainment/story_engine.py:15,23`) — không cần re-seed DB.
Test chỉ phụ thuộc `story_id` + sự tồn tại file (`tests/run_tests.py:3099,3113-3115`) — không vỡ test.

---

## 1. `src/education/flashcard_engine.py`

### HIEN_THI — khuyến nghị SỬA

| Dòng | Chuỗi gốc | Vì sao | Đề xuất |
|---|---|---|---|
| 119 | `"Dung roi!"` | `feedback` trả về API → UI/TTS đọc cho bé | `"Đúng rồi!"` |
| 119 | `"Chua dung, minh on lai nhe."` | như trên | `"Chưa đúng, mình ôn lại nhé."` |
| 128 | `"Co loi khi cham bai."` | `feedback` nhánh lỗi, trả về UI | `"Có lỗi khi chấm bài."` |
| 45 | `"[FlashcardEngine] Khong the load deck %s/%s"` | log lỗi (ưu tiên thấp) | `"[FlashcardEngine] Không thể load deck %s/%s"` |

Đã grep `tests/`, `src/api/`, `frontend/`: không nơi nào so khớp `"Dung roi"`, `"Chua dung"`,
`"Co loi khi cham"` → sửa an toàn, không vỡ test.

### GHI_CHU_DEV — giữ nguyên đợt này

| Dòng | Chuỗi gốc (rút gọn) | Phân loại | Đề xuất |
|---|---|---|---|
| 2 | `FlashcardEngine - Engine hoc flashcard da mon, da ngon ngu.` | GHI_CHU_DEV | giữ nguyên |
| 4–5 | `Engine nay chi doc data JSON cuc bo... Khong goi LLM va khong dung network.` | GHI_CHU_DEV | giữ nguyên |
| 23 | `Quan ly mot session flashcard cho mot family.` | GHI_CHU_DEV | giữ nguyên |
| 26 | `Khoi tao engine voi family_id va thu muc resources.` | GHI_CHU_DEV | giữ nguyên |
| 36 | `Doc deck JSON theo subject/topic.` | GHI_CHU_DEV | giữ nguyên |
| 55 | `Bat dau session hoc. Returns session info.` | GHI_CHU_DEV | giữ nguyên |
| 84 | `Tra ve card tiep theo theo heuristic spaced repetition don gian.` | GHI_CHU_DEV | giữ nguyên |
| 107 | `Nop cau tra loi. Returns feedback va next action.` | GHI_CHU_DEV | giữ nguyên |
| 131 | `Ket thuc session. Returns summary.` | GHI_CHU_DEV | giữ nguyên |
| 154 | `Tra ve cac cards can on tap do da sai trong session.` | GHI_CHU_DEV | giữ nguyên |

---

## 2. `src/education/language_tutor.py`

### SO_KHOP — khuyến nghị GIỮ NGUYÊN

| Dòng | Chuỗi gốc | Vì sao giữ |
|---|---|---|
| 22–28 | `_VI_EN` = `{"xin chao": "hello", "tam biet": "goodbye", "cam on": "thank you", "con meo": "cat", "con cho": "dog", "mau do": "red", "so mot": "one"}` | Từ điển tra cứu 2 chiều của `translate()`: dòng 76 normalize input bằng `.strip().lower()` rồi `.get(key)` (dòng 78); chiều en→vi đảo dict (dòng 80–81) và trả **value không dấu** làm kết quả. Test `tests/run_tests.py:2908` gọi `translate("xin chao", "vi", "en")` — đổi key là vỡ test. ⚠ Hệ quả phụ: chiều en→vi trả chuỗi không dấu ra UI/TTS (`"cat"` → `"con meo"`); muốn sửa triệt để phải tách "khóa so khớp" khỏi "dạng hiển thị" — đó là thay đổi logic, ngoài phạm vi đợt này. |

### HIEN_THI — khuyến nghị SỬA

| Dòng | Chuỗi gốc | Vì sao | Đề xuất |
|---|---|---|---|
| 14 | `"name": "Tieng Anh"` | trả về UI qua `language_name` (dòng 45); tra cứu bằng mã `"en"`, không bằng name | `"Tiếng Anh"` |
| 15 | `"name": "Tieng Nhat"` | như trên | `"Tiếng Nhật"` |
| 16 | `"name": "Tieng Han"` | như trên | `"Tiếng Hàn"` |
| 17 | `"name": "Tieng Trung"` | như trên | `"Tiếng Trung"` |
| 18 | `"name": "Tieng Phap"` | như trên | `"Tiếng Pháp"` |
| 33 | `"tips": "Mo mieng ngan, am cuoi /t/ gon."` | hướng dẫn phát âm trả về UI/TTS | `"Mở miệng ngắn, âm cuối /t/ gọn."` |
| 34 | `"tips": "Keo dai am /ɔː/ nhe."` | như trên | `"Kéo dài âm /ɔː/ nhẹ."` |
| 35 | `"tips": "Nhan am thu hai."` | như trên | `"Nhấn âm thứ hai."` |
| 49 | `{"word": "hello", "meaning": "xin chao"}` | nội dung bài học trả về UI (literal độc lập, KHÔNG dùng tra cứu — khác `_VI_EN` dòng 22) | `"meaning": "xin chào"` |
| 50 | `{"word": "thank you", "meaning": "cam on"}` | như trên | `"meaning": "cảm ơn"` |
| 51 | `{"word": "goodbye", "meaning": "tam biet"}` | như trên | `"meaning": "tạm biệt"` |
| 65 | `"Cau tieng Anh nen viet hoa chu cai dau."` | thông báo lỗi ngữ pháp trả về UI | `"Câu tiếng Anh nên viết hoa chữ cái đầu."` |
| 66 | `"Cau nen ket thuc bang dau cau."` | như trên | `"Câu nên kết thúc bằng dấu câu."` |
| 71 | `"Khong the kiem tra grammar."` | thông báo lỗi trả về UI | `"Không thể kiểm tra grammar."` |
| 93 | `"tips": "Nghe mau va lap lai cham."` | tips mặc định trả về UI/TTS | `"Nghe mẫu và lặp lại chậm."` |

Lưu ý dòng 49–51: nếu sau này có nơi so đáp án của bé với `meaning`, phải kiểm tra lại trước khi sửa;
hiện tại (`get_lesson`) chỉ hiển thị.

### GHI_CHU_DEV — giữ nguyên đợt này

| Dòng | Chuỗi gốc (rút gọn) | Phân loại | Đề xuất |
|---|---|---|---|
| 11 | `Gia su ngon ngu cuc bo, khong phu thuoc LLM.` | GHI_CHU_DEV | giữ nguyên |
| 40 | `Tra ve bai hoc mau theo language va level.` | GHI_CHU_DEV | giữ nguyên |
| 59 | `Kiem tra grammar bang rule cuc nhe.` | GHI_CHU_DEV | giữ nguyên |
| 74 | `Dich mot so cum co ban bang tu dien cuc bo.` | GHI_CHU_DEV | giữ nguyên |
| 88 | `Tra ve huong dan phat am cho word.` | GHI_CHU_DEV | giữ nguyên |

---

## 3. `src/education/progress_tracker.py`

### HIEN_THI — khuyến nghị SỬA

| Dòng | Chuỗi gốc | Vì sao | Đề xuất |
|---|---|---|---|
| 59 | `"[ProgressTracker] Khong the tao schema"` | log lỗi (ưu tiên thấp) | `"[ProgressTracker] Không thể tạo schema"` |

### GHI_CHU_DEV — giữ nguyên đợt này

| Dòng | Chuỗi gốc (rút gọn) | Phân loại | Đề xuất |
|---|---|---|---|
| 15 | `Ghi nhan va tong hop tien do hoc tap theo family.` | GHI_CHU_DEV | giữ nguyên |
| 18 | `Khoi tao tracker va schema phu.` | GHI_CHU_DEV | giữ nguyên |
| 22 | `Tao bang education_sessions neu chua ton tai.` | GHI_CHU_DEV | giữ nguyên |
| 62 | `Ghi nhan mot phien hoc. child_id='' = phien chung...` | GHI_CHU_DEV | giữ nguyên |
| 88 | `Tong hop tien do theo mon hoc.` | GHI_CHU_DEV | giữ nguyên |
| 119 | `Tong hop tien do tat ca mon.` | GHI_CHU_DEV | giữ nguyên |
| 167 | `Tra ve cac mon co accuracy duoi 70%.` | GHI_CHU_DEV | giữ nguyên |
| 180 | `Tinh so ngay hoc lien tiep tu hom nay tro ve truoc.` | GHI_CHU_DEV | giữ nguyên |
| 204 | `Tao report hoc tap 7 ngay gan nhat.` | GHI_CHU_DEV | giữ nguyên |

(Comment dòng 39 đã có dấu sẵn — không thuộc diện rà.)

---

## 4. `src/communication/video_call.py`

Không có chuỗi runtime tiếng Việt nào (message người dùng thấy đều là English/log English).

### GHI_CHU_DEV — giữ nguyên đợt này

| Dòng | Chuỗi gốc (rút gọn) | Phân loại | Đề xuất |
|---|---|---|---|
| 13 | `Quan ly contacts va call sessions in-memory.` | GHI_CHU_DEV | giữ nguyên |
| 16 | `Khoi tao manager.` | GHI_CHU_DEV | giữ nguyên |
| 22 | `Returns call session info va WebRTC offer placeholder.` | GHI_CHU_DEV | giữ nguyên |
| 41 | `Them participant vao call.` | GHI_CHU_DEV | giữ nguyên |
| 54 | `Ket thuc call, optionally enforcing family ownership.` | GHI_CHU_DEV | giữ nguyên |
| 73 | `Lay danh ba cua family.` | GHI_CHU_DEV | giữ nguyên |
| 81 | `Them contact moi cho family.` | GHI_CHU_DEV | giữ nguyên |

---

## 5. `src/emotion/emotion_journal.py`

### HIEN_THI — khuyến nghị SỬA

| Dòng | Chuỗi gốc | Vì sao | Đề xuất |
|---|---|---|---|
| 44 | `"[EmotionJournal] Khong the tao schema"` | log lỗi (ưu tiên thấp) | `"[EmotionJournal] Không thể tạo schema"` |

### GHI_CHU_DEV — giữ nguyên đợt này

| Dòng | Chuỗi gốc (rút gọn) | Phân loại | Đề xuất |
|---|---|---|---|
| 15 | `Luu nhat ky cam xuc va tao bao cao don gian cho phu huynh.` | GHI_CHU_DEV | giữ nguyên |
| 18 | `Khoi tao journal va tao schema phu neu can.` | GHI_CHU_DEV | giữ nguyên |
| 22 | `Tao bang emotion_journal neu chua ton tai.` | GHI_CHU_DEV | giữ nguyên |
| 47 | `Them mot entry cam xuc cho family.` | GHI_CHU_DEV | giữ nguyên |
| 69 | `Lay entries trong so ngay gan nhat.` | GHI_CHU_DEV | giữ nguyên |
| 89 | `Tra ve so ngay lien tiep co emotion tu hom nay tro ve truoc.` | GHI_CHU_DEV | giữ nguyên |
| 115 | `Bao cao tuan gom emotion counts, dominant va streak.` | GHI_CHU_DEV | giữ nguyên |

(Các giá trị `"sad"`, `"stressed"`, `"neutral"` là khóa emotion tiếng Anh — không thuộc diện rà.)

---

## 6. `src/memory/learning_progress.py`

Không có chuỗi runtime tiếng Việt.

### GHI_CHU_DEV — giữ nguyên đợt này

| Dòng | Chuỗi gốc (rút gọn) | Phân loại | Đề xuất |
|---|---|---|---|
| 13 | `Facade de cac module memory truy cap tien do hoc tap.` | GHI_CHU_DEV | giữ nguyên |
| 16 | `Khoi tao facade cho mot family.` | GHI_CHU_DEV | giữ nguyên |
| 21 | `Ghi nhan ket qua flashcard vao progress tracker.` | GHI_CHU_DEV | giữ nguyên |
| 29 | `Tra ve summary tien do tong the.` | GHI_CHU_DEV | giữ nguyên |

---

## 7. `src/infrastructure/sessions/session_namer.py` ⚠ file thuộc Protected Fixes

Protected Fixes ghi: *"`session_namer.py` title generation: Groq non-streaming, 5s timeout, fallback
`user_text[:30]`"*. Hai mục HIEN_THI dưới đây chỉ đổi mặt chữ, không đổi hành vi — nhưng vì nằm trong
file protected, **cần user duyệt trước khi sửa**.

### SO_KHOP — khuyến nghị GIỮ NGUYÊN

| Dòng | Chuỗi gốc | Vì sao giữ |
|---|---|---|
| 28 | `groq_api_key.startswith("DIEN_")` | So khớp placeholder "chưa điền key" trong `.env`. Quy ước toàn repo (cùng pattern ở `src/ai/ai_engine.py:176,185,239,252,260,274,276`, `src/web_search/search_engine.py:83,87`). Đổi thành `"ĐIỀN_"` sẽ phá cơ chế phát hiện key chưa điền. |

### HIEN_THI — khuyến nghị SỬA (sau khi user duyệt vì file protected)

| Dòng | Chuỗi gốc | Vì sao | Đề xuất |
|---|---|---|---|
| 18 | `return fallback or "Cuoc tro chuyen"` | Tiêu đề fallback lưu vào `conversations.title`, hiển thị ở Parent App (danh sách hội thoại) | `"Cuộc trò chuyện"` |
| 22–25 | prompt LLM: `"Tom tat cau hoi sau thanh 3-5 tu tieng Viet ngan gon, khong dau cham cuoi.\n"` + `f"Cau hoi: {user_text}\n"` + `"Chi tra loi ten chu de, khong giai thich."` | HIEN_THI **gián tiếp**: prompt không hiển thị, nhưng quyết định tiêu đề LLM sinh ra (hiển thị ở Parent App); prompt không dấu làm tăng rủi ro model trả tiêu đề không dấu | `"Tóm tắt câu hỏi sau thành 3-5 từ tiếng Việt ngắn gọn, không dấu chấm cuối.\n"` + `f"Câu hỏi: {user_text}\n"` + `"Chỉ trả lời tên chủ đề, không giải thích."` |

---

## 8. `src/infrastructure/tasks/task_manager.py` ⚠ TaskManager thuộc Protected Fixes

### HIEN_THI — khuyến nghị SỬA (sau khi user duyệt vì module protected)

| Dòng | Chuỗi gốc | Vì sao | Đề xuất |
|---|---|---|---|
| 298 | `f"Bi nhac ban: {task['name']} nhe! Ban da lam chua?"` | Câu TTS robot đọc cho bé khi đến giờ nhắc nhiệm vụ | `f"Bi nhắc bạn: {task['name']} nhé! Bạn đã làm chưa?"` — lưu ý `task['name']` do phụ huynh nhập, dấu của tên nhiệm vụ phụ thuộc dữ liệu nhập |

### SO_KHOP — khuyến nghị GIỮ NGUYÊN

| Dòng | Chuỗi gốc | Vì sao giữ |
|---|---|---|
| 318–319 | `tm.add_task("Danh rang", "07:30")` + `assert task["name"] == "Danh rang"` | Cặp tự-kiểm trong khối `__main__`: dòng 319 so sánh bằng đúng literal dòng 318 — đổi phải đổi cả cặp. `tests/run_tests.py:332-333` cũng có cặp `"Danh rang"` độc lập tương tự. Không ảnh hưởng người dùng (chỉ chạy khi gọi trực tiếp file/test). |

### GHI_CHU_DEV — giữ nguyên đợt này

| Dòng | Chuỗi gốc (rút gọn) | Phân loại | Đề xuất |
|---|---|---|---|
| 2 | `task_manager.py - Quan ly nhiem vu hang ngay va sao thuong (SRS 4.4)` | GHI_CHU_DEV | giữ nguyên |
| 4–5 | `Phu huynh tao nhiem vu qua Parent App, robot nhac be qua loa dung gio, be hoan thanh duoc cong sao.` | GHI_CHU_DEV | giữ nguyên |
| 27–28 | `tts_callback: callable(text) - goi de Bi phat am nhac nho. Neu None, van hoat dong...` | GHI_CHU_DEV | giữ nguyên |
| 105–108 | `Them nhiem vu moi. name: ten nhiem vu, vi du "Danh rang"...` | GHI_CHU_DEV | giữ nguyên (dính literal `"Danh rang"` — nếu đổi cặp dòng 318–319 thì đổi luôn cho khớp) |
| 153–154 | `Danh dau nhiem vu hoan thanh, cong 1 sao. Returns True neu thanh cong...` | GHI_CHU_DEV | giữ nguyên |
| 179 | `Tra ve danh sach tat ca nhiem vu (ban copy).` | GHI_CHU_DEV | giữ nguyên |
| 212 | `Xoa nhiem vu theo ID. Returns True neu thanh cong.` | GHI_CHU_DEV | giữ nguyên |
| 227 | `Tong so sao tich luy tu tat ca nhiem vu.` | GHI_CHU_DEV | giữ nguyên |
| 262 | `Daemon thread: kiem tra gio nhac moi 30 giay, phat TTS neu den gio.` | GHI_CHU_DEV | giữ nguyên |
| 309 | `Dung reminder loop.` | GHI_CHU_DEV | giữ nguyên |

---

## KHONG_RO

Không có mục nào — mọi chuỗi trong 8 file đều đủ ngữ cảnh để phân loại.

## Tổng kết 8 file .py

| File | HIEN_THI (nên sửa) | SO_KHOP (giữ) | GHI_CHU_DEV |
|---|---|---|---|
| flashcard_engine.py | 4 | 0 | 10 |
| language_tutor.py | 15 | 1 (dict `_VI_EN`) | 5 |
| progress_tracker.py | 1 | 0 | 9 |
| video_call.py | 0 | 0 | 7 |
| emotion_journal.py | 1 | 0 | 7 |
| learning_progress.py | 0 | 0 | 4 |
| session_namer.py ⚠protected | 2 | 1 (`DIEN_`) | 0 |
| task_manager.py ⚠protected | 1 | 1 (cặp `"Danh rang"`) | 10 |
| **Tổng** | **24** | **3** | **52** |

**KHÔNG dòng nào được sửa trong đợt này** — chờ user duyệt danh sách HIEN_THI (đặc biệt 2 file protected).

---

## 9. Quét read-only `runtime/robot_bi.db`

**Phương pháp**: script Python (`re` + `sqlite3`), mở DB bằng URI `file:...?mode=ro` (SQLite từ chối
mọi lệnh ghi ở mode này). Chỉ chạy `SELECT` trên `sqlite_master`, `PRAGMA table_info`, và SELECT dữ liệu
từng bảng. **Không có UPDATE/INSERT/DELETE/ALTER nào được chạy.** Heuristic: giá trị text không chứa
ký tự có dấu tiếng Việt nhưng chứa ≥1 token "rất mạnh" hoặc ≥2 token "trung bình" của tiếng Việt
không dấu. Heuristic này cố tình nhạy (thà báo thừa) → có false positive, đã phân loại bên dưới.

**Kết quả**: 55 bảng đã quét, 562 giá trị nghi vấn thô, phân loại:

| Nhóm | Số lượng | Nhận định |
|---|---|---|
| `question_bank.topic` (543) + `plans.plan_id` (1: `khong_gioi_han`) | 544 | **Slug/mã máy** dạng `snake_case` (`van_hoc_nang_cao`, `tieng_viet_co_ban`…) — khóa tra cứu, cố tình ASCII. KHÔNG phải lỗi mất dấu. Giữ nguyên. |
| `question_bank.question` (9) | 9 | **False positive**: câu hỏi tiếng Anh (grammar/TOEIC), trúng token trùng chữ (`rang` trong "phone rang", `on`, `an`…). Không phải tiếng Việt. |
| `learning_items.options_json` (3) | 3 | **False positive**: JSON lưu escape `\u00XX` — nội dung THỰC RA có dấu đầy đủ ("Hình thoi", "Cái bóng"…), chỉ là cách mã hoá. Không phải lỗi. |
| `learning_items.question_vi` (4: "Con voi", "Con cua", "Anh/Em trai" ×2) + `question_bank.explanation` (1: "Anh/em trai = brother.") | 5 | **Tiếng Việt đúng chính tả vốn không cần dấu** — không phải lỗi. |
| `child_profiles.interests_json` rowid=3: `["toan","doc sach","khoa hoc"]` | 1 | ⚠ **Nghi vấn thật duy nhất**: sở thích của child profile bị mất dấu (đúng phải là `["toán","đọc sách","khoa học"]`). Cần xác định đây là giá trị hiển thị (Parent App) hay khóa so khớp nội dung trước khi sửa. KHÔNG sửa trong đợt này theo scope. |

**Kết luận DB**: chỉ 1 giá trị dữ liệu thật sự mất dấu (`child_profiles.interests_json` rowid=3).
Các bảng hiển thị chính (`conversations.title`, `turns.content`, `tasks.name`, `events.message`…)
không có giá trị nào bị mất dấu theo heuristic trên.

Lưu ý giới hạn heuristic: giá trị "mất dấu MỘT PHẦN" (vừa có chữ có dấu vừa có chữ mất dấu trong cùng
một ô) sẽ không bị bắt — đợt rà này nhắm loại mất dấu toàn phần kiểu "Rua Va Tho".

### Phụ lục: danh sách đầy đủ 562 giá trị thô (`bảng.cột.rowid: giá_trị`, cắt 100 ký tự)

```
child_profiles.interests_json.rowid=3: ["toan","doc sach","khoa hoc"]
learning_items.options_json.rowid=5: ["H\u00ecnh thoi", "H\u00ecnh tr\u00f2n", "Tam gi\u00e1c", "Ng\u00f4i sao"]
learning_items.question_vi.rowid=112: Con voi
learning_items.question_vi.rowid=118: Con cua
learning_items.question_vi.rowid=139: Anh/Em trai
learning_items.question_vi.rowid=149: Anh/Em trai
learning_items.options_json.rowid=196: ["C\u00e1i b\u00f3ng", "C\u00e1i m\u0169", "Con m\u00e8o", "Chi\u1ebfc d\u00e9p"]
learning_items.options_json.rowid=206: ["C\u00e1i b\u00f3ng", "C\u00e1i m\u0169", "Con m\u00e8o", "Chi\u1ebfc d\u00e9p"]
plans.plan_id.rowid=3: khong_gioi_han
question_bank.topic.rowid=34: my_thuat_co_ban
question_bank.topic.rowid=35: my_thuat_co_ban
question_bank.topic.rowid=36: my_thuat_co_ban
question_bank.topic.rowid=37: my_thuat_co_ban
question_bank.topic.rowid=38: my_thuat_co_ban
question_bank.topic.rowid=39: my_thuat_co_ban
question_bank.topic.rowid=40: my_thuat_co_ban
question_bank.topic.rowid=41: my_thuat_co_ban
question_bank.topic.rowid=42: my_thuat_co_ban
question_bank.topic.rowid=70: my_thuat_chuyen_sau
question_bank.topic.rowid=71: my_thuat_chuyen_sau
question_bank.topic.rowid=72: my_thuat_chuyen_sau
question_bank.topic.rowid=73: my_thuat_chuyen_sau
question_bank.topic.rowid=74: my_thuat_chuyen_sau
question_bank.topic.rowid=75: my_thuat_chuyen_sau
question_bank.topic.rowid=100: sinh_hoc_co_ban
question_bank.topic.rowid=101: sinh_hoc_co_ban
question_bank.topic.rowid=102: sinh_hoc_co_ban
question_bank.topic.rowid=103: sinh_hoc_co_ban
question_bank.topic.rowid=104: sinh_hoc_co_ban
question_bank.topic.rowid=105: sinh_hoc_co_ban
question_bank.topic.rowid=106: sinh_hoc_co_ban
question_bank.topic.rowid=107: sinh_hoc_co_ban
question_bank.topic.rowid=108: sinh_hoc_co_ban
question_bank.topic.rowid=109: sinh_hoc_thcs
question_bank.topic.rowid=110: sinh_hoc_thcs
question_bank.topic.rowid=111: sinh_hoc_thcs
question_bank.topic.rowid=112: sinh_hoc_thcs
question_bank.topic.rowid=113: sinh_hoc_thcs
question_bank.topic.rowid=114: sinh_hoc_thcs
question_bank.topic.rowid=115: sinh_hoc_thcs
question_bank.topic.rowid=116: sinh_hoc_thcs
question_bank.topic.rowid=117: sinh_hoc_thpt
question_bank.topic.rowid=118: sinh_hoc_thpt
question_bank.topic.rowid=119: sinh_hoc_thpt
question_bank.topic.rowid=120: sinh_hoc_thpt
question_bank.topic.rowid=121: sinh_hoc_thpt
question_bank.topic.rowid=122: sinh_hoc_thpt
question_bank.topic.rowid=123: sinh_hoc_thpt
question_bank.topic.rowid=124: sinh_hoc_nang_cao
question_bank.topic.rowid=125: sinh_hoc_nang_cao
question_bank.topic.rowid=126: sinh_hoc_nang_cao
question_bank.topic.rowid=127: sinh_hoc_nang_cao
question_bank.topic.rowid=128: sinh_hoc_nang_cao
question_bank.topic.rowid=129: sinh_hoc_nang_cao
question_bank.topic.rowid=130: sinh_hoc_nang_cao
question_bank.topic.rowid=131: sinh_hoc_nang_cao
question_bank.topic.rowid=132: sinh_hoc_nang_cao
question_bank.topic.rowid=133: sinh_hoc_nang_cao
question_bank.topic.rowid=134: sinh_hoc_nang_cao
question_bank.topic.rowid=135: sinh_hoc_nang_cao
question_bank.topic.rowid=136: sinh_hoc_chuyen_sau
question_bank.topic.rowid=137: sinh_hoc_chuyen_sau
question_bank.topic.rowid=138: sinh_hoc_chuyen_sau
question_bank.topic.rowid=139: sinh_hoc_chuyen_sau
question_bank.topic.rowid=140: sinh_hoc_chuyen_sau
question_bank.topic.rowid=141: sinh_hoc_chuyen_sau
question_bank.topic.rowid=166: hoa_hoc_co_ban
question_bank.topic.rowid=167: hoa_hoc_co_ban
question_bank.topic.rowid=168: hoa_hoc_co_ban
question_bank.topic.rowid=169: hoa_hoc_co_ban
question_bank.topic.rowid=170: hoa_hoc_co_ban
question_bank.topic.rowid=171: hoa_hoc_co_ban
question_bank.topic.rowid=172: hoa_hoc_co_ban
question_bank.topic.rowid=173: hoa_hoc_co_ban
question_bank.topic.rowid=174: hoa_hoc_co_ban
question_bank.topic.rowid=175: hoa_hoc_thcs
question_bank.topic.rowid=176: hoa_hoc_thcs
question_bank.topic.rowid=177: hoa_hoc_thcs
question_bank.topic.rowid=178: hoa_hoc_thcs
question_bank.topic.rowid=179: hoa_hoc_thcs
question_bank.topic.rowid=180: hoa_hoc_thcs
question_bank.topic.rowid=181: hoa_hoc_thcs
question_bank.topic.rowid=182: hoa_hoc_thcs
question_bank.topic.rowid=183: hoa_hoc_thpt
question_bank.topic.rowid=184: hoa_hoc_thpt
question_bank.topic.rowid=185: hoa_hoc_thpt
question_bank.topic.rowid=186: hoa_hoc_thpt
question_bank.topic.rowid=187: hoa_hoc_thpt
question_bank.topic.rowid=188: hoa_hoc_thpt
question_bank.topic.rowid=189: hoa_hoc_thpt
question_bank.topic.rowid=190: hoa_hoc_nang_cao
question_bank.topic.rowid=191: hoa_hoc_nang_cao
question_bank.topic.rowid=192: hoa_hoc_nang_cao
question_bank.topic.rowid=193: hoa_hoc_nang_cao
question_bank.topic.rowid=194: hoa_hoc_nang_cao
question_bank.topic.rowid=195: hoa_hoc_nang_cao
question_bank.topic.rowid=196: hoa_hoc_nang_cao
question_bank.topic.rowid=197: hoa_hoc_nang_cao
question_bank.topic.rowid=198: hoa_hoc_nang_cao
question_bank.topic.rowid=199: hoa_hoc_nang_cao
question_bank.topic.rowid=200: hoa_hoc_nang_cao
question_bank.topic.rowid=201: hoa_hoc_nang_cao
question_bank.topic.rowid=202: hoa_hoc_chuyen_sau
question_bank.topic.rowid=203: hoa_hoc_chuyen_sau
question_bank.topic.rowid=204: hoa_hoc_chuyen_sau
question_bank.topic.rowid=205: hoa_hoc_chuyen_sau
question_bank.topic.rowid=206: hoa_hoc_chuyen_sau
question_bank.topic.rowid=207: hoa_hoc_chuyen_sau
question_bank.topic.rowid=226: tieng_trung_so_cap
question_bank.topic.rowid=227: tieng_trung_so_cap
question_bank.topic.rowid=228: tieng_trung_so_cap
question_bank.topic.rowid=229: tieng_trung_so_cap
question_bank.topic.rowid=230: tieng_trung_so_cap
question_bank.topic.rowid=231: tieng_trung_so_cap
question_bank.topic.rowid=232: tieng_trung_so_cap
question_bank.topic.rowid=233: tieng_trung_so_cap
question_bank.topic.rowid=234: tieng_trung_so_cap
question_bank.topic.rowid=235: tieng_trung_trung_cap
question_bank.topic.rowid=236: tieng_trung_trung_cap
question_bank.topic.rowid=237: tieng_trung_trung_cap
question_bank.topic.rowid=238: tieng_trung_trung_cap
question_bank.topic.rowid=239: tieng_trung_trung_cap
question_bank.topic.rowid=240: tieng_trung_trung_cap
question_bank.topic.rowid=241: tieng_trung_trung_cap
question_bank.topic.rowid=242: tieng_trung_trung_cap
question_bank.topic.rowid=243: tieng_trung_thpt
question_bank.topic.rowid=244: tieng_trung_thpt
question_bank.topic.rowid=245: tieng_trung_thpt
question_bank.topic.rowid=246: tieng_trung_thpt
question_bank.topic.rowid=247: tieng_trung_thpt
question_bank.topic.rowid=248: tieng_trung_thpt
question_bank.topic.rowid=249: tieng_trung_thpt
question_bank.topic.rowid=250: tieng_trung_nang_cao
question_bank.topic.rowid=251: tieng_trung_nang_cao
question_bank.topic.rowid=252: tieng_trung_nang_cao
question_bank.topic.rowid=253: tieng_trung_nang_cao
question_bank.topic.rowid=254: tieng_trung_nang_cao
question_bank.topic.rowid=255: tieng_trung_nang_cao
question_bank.topic.rowid=256: tieng_trung_nang_cao
question_bank.topic.rowid=257: tieng_trung_nang_cao
question_bank.topic.rowid=258: tieng_trung_nang_cao
question_bank.topic.rowid=259: tieng_trung_nang_cao
question_bank.topic.rowid=260: tieng_trung_nang_cao
question_bank.topic.rowid=261: tieng_trung_nang_cao
question_bank.topic.rowid=262: tieng_trung_chuyen_sau
question_bank.topic.rowid=263: tieng_trung_chuyen_sau
question_bank.topic.rowid=264: tieng_trung_chuyen_sau
question_bank.topic.rowid=265: tieng_trung_chuyen_sau
question_bank.topic.rowid=266: tieng_trung_chuyen_sau
question_bank.topic.rowid=267: tieng_trung_chuyen_sau
question_bank.topic.rowid=292: dao_duc_co_ban
question_bank.topic.rowid=293: dao_duc_co_ban
question_bank.topic.rowid=294: dao_duc_co_ban
question_bank.topic.rowid=295: dao_duc_co_ban
question_bank.topic.rowid=296: dao_duc_co_ban
question_bank.topic.rowid=297: dao_duc_co_ban
question_bank.topic.rowid=298: dao_duc_co_ban
question_bank.topic.rowid=299: dao_duc_co_ban
question_bank.topic.rowid=300: dao_duc_co_ban
question_bank.topic.rowid=328: gdcd_chuyen_sau
question_bank.topic.rowid=329: gdcd_chuyen_sau
question_bank.topic.rowid=330: gdcd_chuyen_sau
question_bank.topic.rowid=331: gdcd_chuyen_sau
question_bank.topic.rowid=332: gdcd_chuyen_sau
question_bank.topic.rowid=333: gdcd_chuyen_sau
question_bank.topic.rowid=358: kinh_te_co_ban
question_bank.topic.rowid=359: kinh_te_co_ban
question_bank.topic.rowid=360: kinh_te_co_ban
question_bank.topic.rowid=361: kinh_te_co_ban
question_bank.topic.rowid=362: kinh_te_co_ban
question_bank.topic.rowid=363: kinh_te_co_ban
question_bank.topic.rowid=364: kinh_te_co_ban
question_bank.topic.rowid=365: kinh_te_co_ban
question_bank.topic.rowid=366: kinh_te_co_ban
question_bank.topic.rowid=394: kinh_te_chuyen_sau
question_bank.topic.rowid=395: kinh_te_chuyen_sau
question_bank.topic.rowid=396: kinh_te_chuyen_sau
question_bank.topic.rowid=397: kinh_te_chuyen_sau
question_bank.topic.rowid=398: kinh_te_chuyen_sau
question_bank.topic.rowid=399: kinh_te_chuyen_sau
question_bank.explanation.rowid=427: Anh/em trai = brother.
question_bank.question.rowid=472: Hardly ___ when the phone rang.
question_bank.topic.rowid=514: dia_ly_co_ban
question_bank.topic.rowid=515: dia_ly_co_ban
question_bank.topic.rowid=516: dia_ly_co_ban
question_bank.topic.rowid=517: dia_ly_co_ban
question_bank.topic.rowid=518: dia_ly_co_ban
question_bank.topic.rowid=519: dia_ly_co_ban
question_bank.topic.rowid=520: dia_ly_co_ban
question_bank.topic.rowid=521: dia_ly_co_ban
question_bank.topic.rowid=522: dia_ly_co_ban
question_bank.topic.rowid=550: dia_ly_chuyen_sau
question_bank.topic.rowid=551: dia_ly_chuyen_sau
question_bank.topic.rowid=552: dia_ly_chuyen_sau
question_bank.topic.rowid=553: dia_ly_chuyen_sau
question_bank.topic.rowid=554: dia_ly_chuyen_sau
question_bank.topic.rowid=555: dia_ly_chuyen_sau
question_bank.topic.rowid=580: suc_khoe_co_ban
question_bank.topic.rowid=581: suc_khoe_co_ban
question_bank.topic.rowid=582: suc_khoe_co_ban
question_bank.topic.rowid=583: suc_khoe_co_ban
question_bank.topic.rowid=584: suc_khoe_co_ban
question_bank.topic.rowid=585: suc_khoe_co_ban
question_bank.topic.rowid=586: suc_khoe_co_ban
question_bank.topic.rowid=587: suc_khoe_co_ban
question_bank.topic.rowid=588: suc_khoe_co_ban
question_bank.topic.rowid=616: suc_khoe_chuyen_sau
question_bank.topic.rowid=617: suc_khoe_chuyen_sau
question_bank.topic.rowid=618: suc_khoe_chuyen_sau
question_bank.topic.rowid=619: suc_khoe_chuyen_sau
question_bank.topic.rowid=620: suc_khoe_chuyen_sau
question_bank.topic.rowid=621: suc_khoe_chuyen_sau
question_bank.topic.rowid=646: lich_su_co_ban
question_bank.topic.rowid=647: lich_su_co_ban
question_bank.topic.rowid=648: lich_su_co_ban
question_bank.topic.rowid=649: lich_su_co_ban
question_bank.topic.rowid=650: lich_su_co_ban
question_bank.topic.rowid=651: lich_su_co_ban
question_bank.topic.rowid=652: lich_su_co_ban
question_bank.topic.rowid=653: lich_su_co_ban
question_bank.topic.rowid=654: lich_su_co_ban
question_bank.topic.rowid=682: lich_su_chuyen_sau
question_bank.topic.rowid=683: lich_su_chuyen_sau
question_bank.topic.rowid=684: lich_su_chuyen_sau
question_bank.topic.rowid=685: lich_su_chuyen_sau
question_bank.topic.rowid=686: lich_su_chuyen_sau
question_bank.topic.rowid=687: lich_su_chuyen_sau
question_bank.question.rowid=708: Choose the correct tense: 'While I ___ dinner, the phone rang.'
question_bank.topic.rowid=760: tin_hoc_co_ban
question_bank.topic.rowid=761: tin_hoc_co_ban
question_bank.topic.rowid=762: tin_hoc_co_ban
question_bank.topic.rowid=763: tin_hoc_co_ban
question_bank.topic.rowid=764: tin_hoc_co_ban
question_bank.topic.rowid=765: tin_hoc_co_ban
question_bank.topic.rowid=766: tin_hoc_co_ban
question_bank.topic.rowid=767: tin_hoc_co_ban
question_bank.topic.rowid=768: tin_hoc_co_ban
question_bank.topic.rowid=769: tin_hoc_thcs
question_bank.topic.rowid=770: tin_hoc_thcs
question_bank.topic.rowid=771: tin_hoc_thcs
question_bank.topic.rowid=772: tin_hoc_thcs
question_bank.topic.rowid=773: tin_hoc_thcs
question_bank.topic.rowid=774: tin_hoc_thcs
question_bank.topic.rowid=775: tin_hoc_thcs
question_bank.topic.rowid=776: tin_hoc_thcs
question_bank.topic.rowid=777: tin_hoc_thpt
question_bank.topic.rowid=778: tin_hoc_thpt
question_bank.topic.rowid=779: tin_hoc_thpt
question_bank.topic.rowid=780: tin_hoc_thpt
question_bank.topic.rowid=781: tin_hoc_thpt
question_bank.topic.rowid=782: tin_hoc_thpt
question_bank.topic.rowid=783: tin_hoc_thpt
question_bank.topic.rowid=784: tin_hoc_nang_cao
question_bank.topic.rowid=785: tin_hoc_nang_cao
question_bank.topic.rowid=786: tin_hoc_nang_cao
question_bank.topic.rowid=787: tin_hoc_nang_cao
question_bank.topic.rowid=788: tin_hoc_nang_cao
question_bank.topic.rowid=789: tin_hoc_nang_cao
question_bank.topic.rowid=790: tin_hoc_nang_cao
question_bank.topic.rowid=791: tin_hoc_nang_cao
question_bank.topic.rowid=792: tin_hoc_nang_cao
question_bank.topic.rowid=793: tin_hoc_nang_cao
question_bank.topic.rowid=794: tin_hoc_nang_cao
question_bank.topic.rowid=795: tin_hoc_nang_cao
question_bank.topic.rowid=796: tin_hoc_chuyen_sau
question_bank.topic.rowid=797: tin_hoc_chuyen_sau
question_bank.topic.rowid=798: tin_hoc_chuyen_sau
question_bank.topic.rowid=799: tin_hoc_chuyen_sau
question_bank.topic.rowid=800: tin_hoc_chuyen_sau
question_bank.topic.rowid=801: tin_hoc_chuyen_sau
question_bank.topic.rowid=820: tieng_nhat_so_cap
question_bank.topic.rowid=821: tieng_nhat_so_cap
question_bank.topic.rowid=822: tieng_nhat_so_cap
question_bank.topic.rowid=823: tieng_nhat_so_cap
question_bank.topic.rowid=824: tieng_nhat_so_cap
question_bank.topic.rowid=825: tieng_nhat_so_cap
question_bank.topic.rowid=826: tieng_nhat_so_cap
question_bank.topic.rowid=827: tieng_nhat_so_cap
question_bank.topic.rowid=828: tieng_nhat_so_cap
question_bank.topic.rowid=829: tieng_nhat_trung_cap
question_bank.topic.rowid=830: tieng_nhat_trung_cap
question_bank.topic.rowid=831: tieng_nhat_trung_cap
question_bank.topic.rowid=832: tieng_nhat_trung_cap
question_bank.topic.rowid=833: tieng_nhat_trung_cap
question_bank.topic.rowid=834: tieng_nhat_trung_cap
question_bank.topic.rowid=835: tieng_nhat_trung_cap
question_bank.topic.rowid=836: tieng_nhat_trung_cap
question_bank.topic.rowid=837: tieng_nhat_thpt
question_bank.topic.rowid=838: tieng_nhat_thpt
question_bank.topic.rowid=839: tieng_nhat_thpt
question_bank.topic.rowid=840: tieng_nhat_thpt
question_bank.topic.rowid=841: tieng_nhat_thpt
question_bank.topic.rowid=842: tieng_nhat_thpt
question_bank.topic.rowid=843: tieng_nhat_thpt
question_bank.topic.rowid=844: tieng_nhat_nang_cao
question_bank.topic.rowid=845: tieng_nhat_nang_cao
question_bank.topic.rowid=846: tieng_nhat_nang_cao
question_bank.topic.rowid=847: tieng_nhat_nang_cao
question_bank.topic.rowid=848: tieng_nhat_nang_cao
question_bank.topic.rowid=849: tieng_nhat_nang_cao
question_bank.topic.rowid=850: tieng_nhat_nang_cao
question_bank.topic.rowid=851: tieng_nhat_nang_cao
question_bank.topic.rowid=852: tieng_nhat_nang_cao
question_bank.topic.rowid=853: tieng_nhat_nang_cao
question_bank.topic.rowid=854: tieng_nhat_nang_cao
question_bank.topic.rowid=855: tieng_nhat_nang_cao
question_bank.topic.rowid=856: tieng_nhat_chuyen_sau
question_bank.topic.rowid=857: tieng_nhat_chuyen_sau
question_bank.topic.rowid=858: tieng_nhat_chuyen_sau
question_bank.topic.rowid=859: tieng_nhat_chuyen_sau
question_bank.topic.rowid=860: tieng_nhat_chuyen_sau
question_bank.topic.rowid=861: tieng_nhat_chuyen_sau
question_bank.topic.rowid=880: tieng_han_so_cap
question_bank.topic.rowid=881: tieng_han_so_cap
question_bank.topic.rowid=882: tieng_han_so_cap
question_bank.topic.rowid=883: tieng_han_so_cap
question_bank.topic.rowid=884: tieng_han_so_cap
question_bank.topic.rowid=885: tieng_han_so_cap
question_bank.topic.rowid=886: tieng_han_so_cap
question_bank.topic.rowid=887: tieng_han_so_cap
question_bank.topic.rowid=888: tieng_han_so_cap
question_bank.topic.rowid=889: tieng_han_trung_cap
question_bank.topic.rowid=890: tieng_han_trung_cap
question_bank.topic.rowid=891: tieng_han_trung_cap
question_bank.topic.rowid=892: tieng_han_trung_cap
question_bank.topic.rowid=893: tieng_han_trung_cap
question_bank.topic.rowid=894: tieng_han_trung_cap
question_bank.topic.rowid=895: tieng_han_trung_cap
question_bank.topic.rowid=896: tieng_han_trung_cap
question_bank.topic.rowid=897: tieng_han_thpt
question_bank.topic.rowid=898: tieng_han_thpt
question_bank.topic.rowid=899: tieng_han_thpt
question_bank.topic.rowid=900: tieng_han_thpt
question_bank.topic.rowid=901: tieng_han_thpt
question_bank.topic.rowid=902: tieng_han_thpt
question_bank.topic.rowid=903: tieng_han_thpt
question_bank.topic.rowid=904: tieng_han_nang_cao
question_bank.topic.rowid=905: tieng_han_nang_cao
question_bank.topic.rowid=906: tieng_han_nang_cao
question_bank.topic.rowid=907: tieng_han_nang_cao
question_bank.topic.rowid=908: tieng_han_nang_cao
question_bank.topic.rowid=909: tieng_han_nang_cao
question_bank.topic.rowid=910: tieng_han_nang_cao
question_bank.topic.rowid=911: tieng_han_nang_cao
question_bank.topic.rowid=912: tieng_han_nang_cao
question_bank.topic.rowid=913: tieng_han_nang_cao
question_bank.topic.rowid=914: tieng_han_nang_cao
question_bank.topic.rowid=915: tieng_han_nang_cao
question_bank.topic.rowid=916: tieng_han_chuyen_sau
question_bank.topic.rowid=917: tieng_han_chuyen_sau
question_bank.topic.rowid=918: tieng_han_chuyen_sau
question_bank.topic.rowid=919: tieng_han_chuyen_sau
question_bank.topic.rowid=920: tieng_han_chuyen_sau
question_bank.topic.rowid=921: tieng_han_chuyen_sau
question_bank.topic.rowid=940: ky_nang_co_ban
question_bank.topic.rowid=941: ky_nang_co_ban
question_bank.topic.rowid=942: ky_nang_co_ban
question_bank.topic.rowid=943: ky_nang_co_ban
question_bank.topic.rowid=944: ky_nang_co_ban
question_bank.topic.rowid=945: ky_nang_co_ban
question_bank.topic.rowid=946: ky_nang_co_ban
question_bank.topic.rowid=947: ky_nang_co_ban
question_bank.topic.rowid=948: ky_nang_co_ban
question_bank.topic.rowid=976: ky_nang_chuyen_sau
question_bank.topic.rowid=977: ky_nang_chuyen_sau
question_bank.topic.rowid=978: ky_nang_chuyen_sau
question_bank.topic.rowid=979: ky_nang_chuyen_sau
question_bank.topic.rowid=980: ky_nang_chuyen_sau
question_bank.topic.rowid=981: ky_nang_chuyen_sau
question_bank.topic.rowid=1014: van_hoc_tieu_hoc
question_bank.topic.rowid=1015: van_hoc_tieu_hoc
question_bank.topic.rowid=1016: van_hoc_tieu_hoc
question_bank.topic.rowid=1017: van_hoc_tieu_hoc
question_bank.topic.rowid=1018: van_hoc_tieu_hoc
question_bank.topic.rowid=1019: van_hoc_tieu_hoc
question_bank.topic.rowid=1020: van_hoc_tieu_hoc
question_bank.topic.rowid=1021: van_hoc_tieu_hoc
question_bank.topic.rowid=1022: van_hoc_tieu_hoc
question_bank.topic.rowid=1023: van_hoc_thcs
question_bank.topic.rowid=1024: van_hoc_thcs
question_bank.topic.rowid=1025: van_hoc_thcs
question_bank.topic.rowid=1026: van_hoc_thcs
question_bank.topic.rowid=1027: van_hoc_thcs
question_bank.topic.rowid=1028: van_hoc_thcs
question_bank.topic.rowid=1029: van_hoc_thcs
question_bank.topic.rowid=1030: van_hoc_thcs
question_bank.topic.rowid=1031: van_hoc_thpt
question_bank.topic.rowid=1032: van_hoc_thpt
question_bank.topic.rowid=1033: van_hoc_thpt
question_bank.topic.rowid=1034: van_hoc_thpt
question_bank.topic.rowid=1035: van_hoc_thpt
question_bank.topic.rowid=1036: van_hoc_thpt
question_bank.topic.rowid=1037: van_hoc_thpt
question_bank.topic.rowid=1038: van_hoc_nang_cao
question_bank.topic.rowid=1039: van_hoc_nang_cao
question_bank.topic.rowid=1040: van_hoc_nang_cao
question_bank.topic.rowid=1041: van_hoc_nang_cao
question_bank.topic.rowid=1042: van_hoc_nang_cao
question_bank.topic.rowid=1043: van_hoc_nang_cao
question_bank.topic.rowid=1044: van_hoc_nang_cao
question_bank.topic.rowid=1045: van_hoc_nang_cao
question_bank.topic.rowid=1046: van_hoc_nang_cao
question_bank.topic.rowid=1047: van_hoc_nang_cao
question_bank.topic.rowid=1048: van_hoc_nang_cao
question_bank.topic.rowid=1049: van_hoc_nang_cao
question_bank.topic.rowid=1050: van_hoc_chuyen_sau
question_bank.topic.rowid=1051: van_hoc_chuyen_sau
question_bank.topic.rowid=1052: van_hoc_chuyen_sau
question_bank.topic.rowid=1053: van_hoc_chuyen_sau
question_bank.topic.rowid=1054: van_hoc_chuyen_sau
question_bank.topic.rowid=1055: van_hoc_chuyen_sau
question_bank.topic.rowid=1074: logic_co_ban
question_bank.topic.rowid=1075: logic_co_ban
question_bank.topic.rowid=1076: logic_co_ban
question_bank.topic.rowid=1077: logic_co_ban
question_bank.topic.rowid=1078: logic_co_ban
question_bank.topic.rowid=1079: logic_co_ban
question_bank.topic.rowid=1080: logic_co_ban
question_bank.topic.rowid=1081: logic_co_ban
question_bank.topic.rowid=1082: logic_co_ban
question_bank.topic.rowid=1110: logic_chuyen_sau
question_bank.topic.rowid=1111: logic_chuyen_sau
question_bank.topic.rowid=1112: logic_chuyen_sau
question_bank.topic.rowid=1113: logic_chuyen_sau
question_bank.topic.rowid=1114: logic_chuyen_sau
question_bank.topic.rowid=1115: logic_chuyen_sau
question_bank.topic.rowid=1240: am_nhac_co_ban
question_bank.topic.rowid=1241: am_nhac_co_ban
question_bank.topic.rowid=1242: am_nhac_co_ban
question_bank.topic.rowid=1243: am_nhac_co_ban
question_bank.topic.rowid=1244: am_nhac_co_ban
question_bank.topic.rowid=1245: am_nhac_co_ban
question_bank.topic.rowid=1246: am_nhac_co_ban
question_bank.topic.rowid=1247: am_nhac_co_ban
question_bank.topic.rowid=1248: am_nhac_co_ban
question_bank.topic.rowid=1249: am_nhac_thcs
question_bank.topic.rowid=1250: am_nhac_thcs
question_bank.topic.rowid=1251: am_nhac_thcs
question_bank.topic.rowid=1252: am_nhac_thcs
question_bank.topic.rowid=1253: am_nhac_thcs
question_bank.topic.rowid=1254: am_nhac_thcs
question_bank.topic.rowid=1255: am_nhac_thcs
question_bank.topic.rowid=1256: am_nhac_thcs
question_bank.topic.rowid=1257: am_nhac_thpt
question_bank.topic.rowid=1258: am_nhac_thpt
question_bank.topic.rowid=1259: am_nhac_thpt
question_bank.topic.rowid=1260: am_nhac_thpt
question_bank.topic.rowid=1261: am_nhac_thpt
question_bank.topic.rowid=1262: am_nhac_thpt
question_bank.topic.rowid=1263: am_nhac_thpt
question_bank.topic.rowid=1264: am_nhac_nang_cao
question_bank.topic.rowid=1265: am_nhac_nang_cao
question_bank.topic.rowid=1266: am_nhac_nang_cao
question_bank.topic.rowid=1267: am_nhac_nang_cao
question_bank.topic.rowid=1268: am_nhac_nang_cao
question_bank.topic.rowid=1269: am_nhac_nang_cao
question_bank.topic.rowid=1270: am_nhac_nang_cao
question_bank.topic.rowid=1271: am_nhac_nang_cao
question_bank.topic.rowid=1272: am_nhac_nang_cao
question_bank.topic.rowid=1273: am_nhac_nang_cao
question_bank.topic.rowid=1274: am_nhac_nang_cao
question_bank.topic.rowid=1275: am_nhac_nang_cao
question_bank.topic.rowid=1276: am_nhac_chuyen_sau
question_bank.topic.rowid=1277: am_nhac_chuyen_sau
question_bank.topic.rowid=1278: am_nhac_chuyen_sau
question_bank.topic.rowid=1279: am_nhac_chuyen_sau
question_bank.topic.rowid=1280: am_nhac_chuyen_sau
question_bank.topic.rowid=1281: am_nhac_chuyen_sau
question_bank.topic.rowid=1306: vat_ly_co_ban
question_bank.topic.rowid=1307: vat_ly_co_ban
question_bank.topic.rowid=1308: vat_ly_co_ban
question_bank.topic.rowid=1309: vat_ly_co_ban
question_bank.topic.rowid=1310: vat_ly_co_ban
question_bank.topic.rowid=1311: vat_ly_co_ban
question_bank.topic.rowid=1312: vat_ly_co_ban
question_bank.topic.rowid=1313: vat_ly_co_ban
question_bank.topic.rowid=1314: vat_ly_co_ban
question_bank.topic.rowid=1342: vat_ly_chuyen_sau
question_bank.topic.rowid=1343: vat_ly_chuyen_sau
question_bank.topic.rowid=1344: vat_ly_chuyen_sau
question_bank.topic.rowid=1345: vat_ly_chuyen_sau
question_bank.topic.rowid=1346: vat_ly_chuyen_sau
question_bank.topic.rowid=1347: vat_ly_chuyen_sau
question_bank.topic.rowid=1372: lap_trinh_co_ban
question_bank.topic.rowid=1373: lap_trinh_co_ban
question_bank.topic.rowid=1374: lap_trinh_co_ban
question_bank.topic.rowid=1375: lap_trinh_co_ban
question_bank.topic.rowid=1376: lap_trinh_co_ban
question_bank.topic.rowid=1377: lap_trinh_co_ban
question_bank.topic.rowid=1378: lap_trinh_co_ban
question_bank.topic.rowid=1379: lap_trinh_co_ban
question_bank.topic.rowid=1380: lap_trinh_co_ban
question_bank.topic.rowid=1408: lap_trinh_chuyen_sau
question_bank.topic.rowid=1409: lap_trinh_chuyen_sau
question_bank.topic.rowid=1410: lap_trinh_chuyen_sau
question_bank.topic.rowid=1411: lap_trinh_chuyen_sau
question_bank.topic.rowid=1412: lap_trinh_chuyen_sau
question_bank.topic.rowid=1413: lap_trinh_chuyen_sau
question_bank.topic.rowid=1438: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1439: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1440: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1441: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1442: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1443: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1444: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1445: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1446: khoa_hoc_tieu_hoc
question_bank.topic.rowid=1474: khtn_chuyen_sau
question_bank.topic.rowid=1475: khtn_chuyen_sau
question_bank.topic.rowid=1476: khtn_chuyen_sau
question_bank.topic.rowid=1477: khtn_chuyen_sau
question_bank.topic.rowid=1478: khtn_chuyen_sau
question_bank.topic.rowid=1479: khtn_chuyen_sau
question_bank.question.rowid=1496: Memo: We are pleased to announce that the office will be closed on Monday. ____, all deliveries sche...
question_bank.question.rowid=1505: EMAIL: Dear Mr. Kim, Thank you for applying for the Sales Associate position. We would like to invit...
question_bank.question.rowid=1510: NOTICE: The library's online catalog will be unavailable on Sunday between 1 a.m. and 5 a.m. for sys...
question_bank.question.rowid=1516: EMAIL: Hi Daniel, I won't be able to attend Friday's presentation as I'll be travelling for the regi...
question_bank.question.rowid=1517: ARTICLE: Although the new metro line was expected to ease traffic, congestion downtown has only slig...
question_bank.question.rowid=1518: LETTER: We are writing to inform you that, owing to overwhelming demand, the workshop on March 5 is ...
question_bank.question.rowid=1529: Read the text aloud: "Thank you for calling Sunrise Electronics. For sales, press one. For technical...
question_bank.topic.rowid=1574: tieng_viet_co_ban
question_bank.topic.rowid=1575: tieng_viet_co_ban
question_bank.topic.rowid=1576: tieng_viet_co_ban
question_bank.topic.rowid=1577: tieng_viet_co_ban
question_bank.topic.rowid=1578: tieng_viet_co_ban
question_bank.topic.rowid=1579: tieng_viet_co_ban
question_bank.topic.rowid=1580: tieng_viet_co_ban
question_bank.topic.rowid=1581: tieng_viet_co_ban
question_bank.topic.rowid=1582: tieng_viet_co_ban
question_bank.topic.rowid=1583: tieng_viet_thcs
question_bank.topic.rowid=1584: tieng_viet_thcs
question_bank.topic.rowid=1585: tieng_viet_thcs
question_bank.topic.rowid=1586: tieng_viet_thcs
question_bank.topic.rowid=1587: tieng_viet_thcs
question_bank.topic.rowid=1588: tieng_viet_thcs
question_bank.topic.rowid=1589: tieng_viet_thcs
question_bank.topic.rowid=1590: tieng_viet_thcs
question_bank.topic.rowid=1591: tieng_viet_thpt
question_bank.topic.rowid=1592: tieng_viet_thpt
question_bank.topic.rowid=1593: tieng_viet_thpt
question_bank.topic.rowid=1594: tieng_viet_thpt
question_bank.topic.rowid=1595: tieng_viet_thpt
question_bank.topic.rowid=1596: tieng_viet_thpt
question_bank.topic.rowid=1597: tieng_viet_thpt
question_bank.topic.rowid=1598: tieng_viet_nang_cao
question_bank.topic.rowid=1599: tieng_viet_nang_cao
question_bank.topic.rowid=1600: tieng_viet_nang_cao
question_bank.topic.rowid=1601: tieng_viet_nang_cao
question_bank.topic.rowid=1602: tieng_viet_nang_cao
question_bank.topic.rowid=1603: tieng_viet_nang_cao
question_bank.topic.rowid=1604: tieng_viet_nang_cao
question_bank.topic.rowid=1605: tieng_viet_nang_cao
question_bank.topic.rowid=1606: tieng_viet_nang_cao
question_bank.topic.rowid=1607: tieng_viet_nang_cao
question_bank.topic.rowid=1608: tieng_viet_nang_cao
question_bank.topic.rowid=1609: tieng_viet_nang_cao
question_bank.topic.rowid=1610: tieng_viet_chuyen_sau
question_bank.topic.rowid=1611: tieng_viet_chuyen_sau
question_bank.topic.rowid=1612: tieng_viet_chuyen_sau
question_bank.topic.rowid=1613: tieng_viet_chuyen_sau
question_bank.topic.rowid=1614: tieng_viet_chuyen_sau
question_bank.topic.rowid=1615: tieng_viet_chuyen_sau
```
