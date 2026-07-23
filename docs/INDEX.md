# INDEX.md — Sổ đăng ký tài liệu

> Đặt tại `docs/INDEX.md`. Kiểm tra bằng `python scripts/check_docs.py`.
>
> **Mọi file `.md` trong `docs/` PHẢI có mặt trong bảng dưới.** File không đăng ký sẽ bị
> `check_docs.py` báo ORPHAN — đây là cơ chế chặn việc tạo tài liệu trùng lặp.
>
> **Trước khi tạo file mới: đọc bảng này trước.** Nếu đã có file phụ trách chủ đề đó → sửa file cũ,
> không tạo file mới.

---

## Thứ tự thắng khi mâu thuẫn

```
PROJECT.md  >  file cấp NGUYÊN TẮC  >  file cấp SPEC  >  file cấp KHẢO SÁT/BÁO CÁO
```

Trong cùng một cấp, file có `Xác minh` mới hơn thắng. Nếu vẫn mâu thuẫn → **dừng và hỏi chủ dự án**,
không tự chọn.

---

## Bảng đăng ký

Cột `Chu kỳ` = số ngày tối đa giữa hai lần xác minh. Quá hạn → `check_docs.py` báo STALE.
Cột `Xác minh` = lần cuối **con người** đọc lại và xác nhận còn đúng (không phải lần sửa file).

| File | Cấp | Phụ trách chủ đề | Chu kỳ | Xác minh |
|---|---|---|---|---|
| `PROJECT.md` | TRÙM | Nguồn sự thật tối cao, ràng buộc cứng, Protected Fixes, Known Gaps | 14 | 2026-07-23 |
| `PRODUCT_PRINCIPLES.md` | NGUYÊN TẮC | 10 nguyên tắc sản phẩm — thắng mọi tính năng | 90 | 2026-05-19 |
| `PERSONA.md` | NGUYÊN TẮC | Tính cách, giọng, safety rules của Bi | 90 | 2026-06-23 |
| `EMO_to_RobotBi_Strategy.md` | NGUYÊN TẮC | Chiến lược "ảo giác sự sống", học từ EMO | 180 | 2026-07-10 |
| `ARCHITECTURE.md` | SPEC | Kiến trúc kỹ thuật tổng thể | 60 | 2026-06-23 |
| `API_CONTRACT.md` | SPEC | Phân quyền, WebSocket, ngữ nghĩa field, quy ước lỗi | 30 | 2026-07-10 |
| `DESIGN_SPEC.md` | SPEC | **Token thiết kế parent shell**: màu, chữ, spacing, radius, font theo bề mặt | 60 | 2026-07-23 |
| `UI_LAYOUT.md` | SPEC | **Bố cục 5 tab parent shell**: breakpoint, luật cuộn, luật lưới, wireframe, trạng thái lỗi | 30 | 2026-07-23 |
| `LEARNING_SPACE.md` | SPEC | **Bố cục khu Học tập** (shell độc lập) + token màu nhóm môn `--subj-*` | 60 | 2026-07-23 |
| `CALL_SPEC.md` | SPEC | Nghiệp vụ gọi: 3 vòng liên hệ, ticket duyệt, hạ bậc | 60 | 2026-07-22 |
| `SRS_Robot_Bi_v2.md` | SPEC | Yêu cầu hệ thống | 90 | 2026-07-22 |
| `HARDWARE_FULL_PLAN.md` | SPEC | Kế hoạch phần cứng | 60 | 2026-07-22 |
| `WAKEWORD_DATASET_GUIDE.md` | SPEC | Hướng dẫn thu dataset wake word | 180 | 2026-05-20 |
| `STATUS_MAP.md` | TRẠNG THÁI | **Trạng thái thật từng tính năng** — 🟢🟡🔴⚪ | 14 | 2026-06-28 |
| `CODE_REVIEW_STATE.md` | TRẠNG THÁI | Sổ theo dõi phát hiện review, quyết định treo | 14 | 2026-07-22 |
| `BACKLOG_Robot_Bi_v2.md` | KẾ HOẠCH | Backlog tính năng | 30 | 2026-07-22 |
| `IDEA_BACKLOG.md` | KẾ HOẠCH | Ý tưởng + câu hỏi thi công còn mở | 30 | 2026-07-23 |
| `PLAN_BACKEND_V1.md` | KẾ HOẠCH | Kế hoạch backend v1 | 60 | 2026-07-10 |
| `PLAN_BACKEND_PHASE3.md` | KẾ HOẠCH | Kế hoạch backend phase 3 | 60 | 2026-07-10 |
| `UI_DESIGN_CONTEXT.md` | KHẢO SÁT | **Kiểm kê code FE thật** của `frontend/parent_app`: token vs `styles.css`, màn nào mock/thật, component trùng lặp, API mồ côi | 30 | 2026-07-23 |
| `BAO_CAO_DONG_BO_API.md` | KHẢO SÁT | Audit 3 chiều FE↔BE↔contract: 7 lệch FE↔BE, dead code FE, ~60 endpoint BE chưa dùng | 60 | 2026-07-09 |

> Cấp **KHẢO SÁT** thấp hơn SPEC trong thứ tự thắng ở trên — dùng làm bằng chứng hiện trạng, không
> dùng làm nguồn quyết định thiết kế. Ngoại lệ: khi khảo sát dẫn được `file:dòng` của code thật mà
> file SPEC mâu thuẫn, **dừng và hỏi chủ dự án**, đừng tự chọn bên.

### Đã chuyển `_archive/` — KHÔNG đọc như sự thật hiện tại

| File | Lý do |
|---|---|
| `_archive/DESIGN_BRIEF.md` | Brief thiết kế một lần. Mục 7 mâu thuẫn `DESIGN_SPEC.md` ở 3 điểm (4/5 màu nhóm môn, thang container, band mastery <60) — đã kiểm chứng bằng `styles.css`. Mục 8 (checklist thiết kế màn mới) đã gộp vào `DESIGN_SPEC.md` |
| `_archive/BAO_CAO_DAU_TIENG_VIET.md` | Báo cáo audit theo thời điểm. Khung `SO_KHOP`/`HIEN_THI` + 3 khoá CẤM sửa đã lên `PROJECT.md` §Protected Fixes; 24 chuỗi chờ duyệt + 1 giá trị DB đã lên `CODE_REVIEW_STATE.md` §3.6–3.7 |
| `_archive/MASTER_PLAN.md` | Snapshot lịch sử (2026-07-10). Giữ vì `HARDWARE_FULL_PLAN.md` còn trích dẫn §14.x/Stage 5–6 |
| `_archive/DECISIONS_2026-07-22.md` | File trung chuyển theo thiết kế. Đã hợp nhất đủ 19 dòng checklist §15 vào `DESIGN_SPEC` + `UI_LAYOUT` + `LEARNING_SPACE` + `STATUS_MAP` + `SYSTEM_MAP` + `ARCHITECTURE` §4.1 + `IDEA_BACKLOG`. Giữ làm biên bản gốc + nơi tra nguyên văn luật cũ bị thay |

---

## Chủ đề → file phụ trách

Tra bảng này TRƯỚC khi định tạo file mới.

| Muốn ghi về... | Vào file |
|---|---|
| Màu, font, spacing, token (parent shell) | `DESIGN_SPEC.md` |
| Bố cục 5 tab, breakpoint, cuộn, lưới, wireframe | `UI_LAYOUT.md` |
| Bố cục khu Học tập, màu nhóm môn `--subj-*` | `LEARNING_SPACE.md` |
| Luồng gọi, quyền liên hệ | `CALL_SPEC.md` |
| Endpoint, phân quyền, lỗi API | `API_CONTRACT.md` |
| Tính năng nào xong/dở/chưa có | `STATUS_MAP.md` |
| Phát hiện review, lỗ hổng | `CODE_REVIEW_STATE.md` |
| Ý tưởng chưa quyết | `IDEA_BACKLOG.md` |
| Ràng buộc cứng, Protected Fix | `PROJECT.md` |
| Hiện trạng code FE parent app (mock/thật, component, API mồ côi) | `UI_DESIGN_CONTEXT.md` |
| Lệch FE↔BE, endpoint BE chưa ai gọi | `BAO_CAO_DONG_BO_API.md` |
| Module/router/schema đang có gì | `SYSTEM_MAP.md` (ở thư mục gốc) |

**Không có dòng nào khớp?** → hỏi chủ dự án trước khi tạo file mới.

---

## Quy trình cập nhật

1. Đổi code → cập nhật file docs liên quan **trong cùng lượt làm việc**, không để sau.
2. Cập nhật xong → sửa cột `Xác minh` trong bảng trên thành ngày hôm nay.
3. Chạy `python scripts/check_docs.py` trước khi commit.
4. Báo STALE → đọc lại file đó, xác nhận còn đúng, cập nhật ngày. **Không sửa ngày mà không đọc.**
5. Báo ORPHAN → hoặc đăng ký vào bảng, hoặc gộp vào file đã có, hoặc chuyển `_archive/`.

> Thư mục lưu trữ là **`docs/_archive/`** (có gạch dưới) — `scripts/check_docs.py` bỏ qua đúng
> thư mục này. Không tạo thêm `docs/archive/`. Chuyển file bằng `git mv`, không `rm`, và thêm dòng
> `> LỖI THỜI — không đọc như sự thật hiện tại. Xem docs/INDEX.md.` vào đầu file.
