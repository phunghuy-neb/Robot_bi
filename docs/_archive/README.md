# docs/_archive — Tài liệu đã lưu trữ

> Quy ước: file trong thư mục này **không còn là tham chiếu sống**. Chúng được giữ lại
> nguyên văn cho lịch sử; nguồn sự thật hiện hành nằm ở file thay thế ghi trong bảng.
> User quyết định xoá thật hay giữ sau khi review — AI không tự xoá.

| File | Ngày lưu trữ | Lý do | File thay thế |
|---|---|---|---|
| `MASTER_PLAN.md` | 2026-07-10 | Tự khai là snapshot lịch sử ngay dòng 2 ("plan này đã bị thay thế bởi sáng kiến FE Rebuild + BE Alignment user duyệt 2026-07-05"); số liệu test/tiến độ trong file dừng ở 2026-05-19; các trích dẫn "MASTER_PLAN Stage X" trong tài liệu khác chỉ mang tính lịch sử | `PROJECT.md` (mục Active Initiative) + `docs/PLAN_BACKEND_V1.md` + `docs/PLAN_BACKEND_PHASE3.md` + `docs/HARDWARE_FULL_PLAN.md` v2.1 |
| `DESIGN_BRIEF.md` | 2026-07-22 | Brief một lần cho designer ngoài. Mục 7 "Ràng buộc ĐÃ CHỐT" mâu thuẫn `DESIGN_SPEC.md` ở 3 điểm, đã kiểm chứng bằng `frontend/parent_app/src/styles.css`: 4/5 màu nhóm môn sai · thang container 1200/1360/1520 đã bỏ 2026-07-10 · band mastery <60 ghi `[CHƯA QUYẾT]` trong khi đã chốt `var(--muted)`. Mục 8 (checklist thiết kế màn mới) đã gộp vào `DESIGN_SPEC.md` trước khi lưu trữ | `docs/DESIGN_SPEC.md` + `docs/UI_LAYOUT.md` + `docs/CALL_SPEC.md` |
| `BAO_CAO_DAU_TIENG_VIET.md` | 2026-07-22 | Báo cáo audit dấu tiếng Việt theo thời điểm (2026-07-10). Toàn bộ nội dung còn hiệu lực đã nâng lên tài liệu sống trước khi lưu trữ. Giữ file vì còn bản đề xuất có dấu từng dòng (24 chuỗi) và phụ lục 562 giá trị DB thô | `PROJECT.md` §Protected Fixes (khung `SO_KHOP`/`HIEN_THI` + 3 khoá CẤM sửa) + `docs/CODE_REVIEW_STATE.md` §3.6–3.7 |
| `DECISIONS_2026-07-22.md` | 2026-07-22 | **File trung chuyển theo thiết kế** — tự khai ngay dòng 4 "Mục đích: file trung chuyển… KHÔNG phải nguồn sự thật lâu dài". Đủ 19 dòng checklist §15 đã hợp nhất xong. Giữ file làm biên bản gốc của phiên thiết kế + nơi tra nguyên văn luật cũ bị thay (mỗi chỗ đè đều trích luật cũ). Chưa từng git-track nên chuyển bằng `mv`, không phải `git mv`. **⚠ Phần "parent_v2 thay parent_app" (§1) đã BỊ ĐẢO NGƯỢC 2026-07-23** — `parent_app` là app chính thức, `parent_v2` là tham chiếu thiết kế; các phần hợp nhất khác vẫn hiệu lực | `docs/DESIGN_SPEC.md` + `docs/UI_LAYOUT.md` + `docs/LEARNING_SPACE.md` + `docs/STATUS_MAP.md` §2 + `SYSTEM_MAP.md` + `docs/ARCHITECTURE.md` §4.1 + `docs/IDEA_BACKLOG.md` |

Ghi chú: 13 file + 8 PNG khác đã được xoá hẳn bằng `git rm` ngày 2026-07-10 theo xác nhận
trực tiếp của user ("Xoá tất cả") — danh sách + lý do nằm trong `.claude/handoff.md`
mục "File đã xoá"; khôi phục được từ lịch sử git (commit `b0cea15` trở về trước).
