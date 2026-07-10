# Handoff - Robot Bi

> Current-state handoff only. Historical details belong in `changelog/`.
> Bản handoff dài trước 2026-07-10 (toàn bộ lịch sử FE rebuild Phase 0→3, security V01–V05,
> cách học V1–V3…) được bảo toàn nguyên văn trong git tại commit `4fd59e8` — không mất gì.
> Entries pre-2026-06-24 đã archive ở `changelog/2026-06-24-handoff-archive.md`.

## In Progress / Stopped Here

- ✅ **BENCHMARK WEB/PARENT APP TƯƠNG TỰ — AUDIT-ONLY XONG (2026-07-10, Codex,
  nhánh `fix/dau-tieng-viet`)**: Đã đối chiếu Parent App mục tiêu trong
  `docs/DESIGN_SPEC.md` + `docs/UI_LAYOUT.md` và code React hiện tại với các sản phẩm/web
  công khai. Kết luận: Miko gần nhất về mô hình robot + Parent/Kids Zone; Qustodio và Amazon
  Parent Dashboard gần nhất về khuôn tổng quan gia đình; VioEdu gần nhất ở Việt Nam về báo cáo
  học tập; Moxie/Khan Academy/Bark/OLM/ClassDojo là tham chiếu theo từng mô-đun. Không có sản
  phẩm công khai nào trùng toàn bộ tổ hợp robot + học chương trình Việt Nam + giám sát + nhật ký
  + đề tự tạo + social phụ huynh của Robot Bi. Không sửa source/design; baseline **775/775 PASS**.
  Next: nếu user chọn 2-3 reference ưu tiên, lập bảng pattern cụ thể cho từng màn trước đợt code UI.
- 🔄 **DẤU TIẾNG VIỆT TẦNG DỮ LIỆU — ĐỢT 2 ĐÃ ÁP FIX HIEN_THI USER DUYỆT, CHƯA COMMIT
  (2026-07-10, Fable 5, nhánh `fix/dau-tieng-viet`)**: Đợt 1: 3 file
  `resources/stories/*/​*.json` (11 truyện) khôi phục dấu đầy đủ, JSON valid, không cần
  re-seed (story_engine đọc thẳng thư mục); báo cáo phân loại 8 file .py =
  `docs/BAO_CAO_DAU_TIENG_VIET.md`. Đợt 2 (user duyệt scope từng dòng): sửa 22 chuỗi
  HIEN_THI trong 6 file .py — flashcard_engine (3 dòng), language_tutor (15 chuỗi, KHÔNG
  đụng `_VI_EN`), progress_tracker + emotion_journal (log schema), session_namer (fallback
  "Cuộc trò chuyện" + prompt LLM — protected, đã duyệt), task_manager (câu TTS nhắc nhiệm vụ
  — protected, đã duyệt). Test sau sửa: **775/775 PASS** (test 28.8 "handoff mention Phase 3"
  pass lại tình cờ vì dòng handoff này chứa chữ Phase 3). DB: backup
  `runtime/robot_bi.db.bak-truoc-sua-dau`; UPDATE `child_profiles.interests_json` rowid=3
  → `["toán","đọc sách","khoa học"]` ĐÃ persist (user xác nhận sau dry-run+rollback;
  rowcount=1, verify OK; rollback = cp file .bak đè lại). Next: user review diff nhánh
  `fix/dau-tieng-viet` + quyết commit git (không commit hộ); xoá file .bak khi đã yên tâm.
- ✅ **DOCS: ĐỒNG BỘ THIẾT KẾ PHA 1+2 XONG, ĐÃ COMMIT (2026-07-10, Fable 5,
  nhánh `docs/dong-bo-thiet-ke` — user duyệt bảng Pha 1, xác nhận xoá, rồi yêu cầu commit)**:
  Pha 1 (kiểm kê 42 file, báo cáo trong chat) đã duyệt; user gõ "duyệt pha 2".
  Đã xong phần TẠO + SỬA:
  - TẠO MỚI: `docs/UI_LAYOUT.md` (548 dòng — wireframe ASCII + số đo 5 màn),
    `docs/CALL_SPEC.md` (216 dòng — mô hình gọi 3 vòng + camera 3 trạng thái).
  - SỬA: `docs/DESIGN_SPEC.md` (viết lại theo 2026-07-09: đủ mục 11/12/13/14, một họ chữ,
    lưới cột tường minh, Toán–KHTN `#0D9488`, FAB mọi breakpoint, gộp phần đáng cứu của
    DESIGN_SYSTEM cũ) · `docs/DESIGN_BRIEF.md` (ba trục, camera 3 trạng thái, màn vuông,
    bảng ràng buộc mới) · `docs/HARDWARE_FULL_PLAN.md` v2.1 (khối màn VUÔNG 1:1 mục 2.E,
    LED [CHƯA QUYẾT], privacy-LED bị lật, Phụ lục A.1 gộp từ HARDWARE.md, quyết định mua
    hàng #3 đổi đề bài) · `docs/IDEA_BACKLOG.md` (+6 ý tưởng 2026-07-09) ·
    `docs/API_CONTRACT.md` viết lại v2 semantics-only (OpenAPI `/docs` = nguồn hình dạng) ·
    `docs/MASTER_PLAN.md` (banner snapshot lịch sử) · `docs/PLAN_BACKEND_V1.md` (§6.7 ghi
    chú freeze đã mở) · `docs/PLAN_BACKEND_PHASE3.md` (header: đã thi công xong A–F) ·
    `docs/EMO_to_RobotBi_Strategy.md` + `docs/SRS_Robot_Bi_v2.md` (tuổi 3–18) ·
    `SYSTEM_MAP.md` (1 dòng mô tả font/token — code CHƯA áp quyết định mới) · file này.
  - **XOÁ XONG (user xác nhận "Xoá tất cả" 2026-07-10)**: `git rm` 13 file + 8 PNG —
    danh sách + lý do ở mục "File đã xoá" dưới. Nghiệm thu grep PASS (Baloo rỗng,
    auto-fill/auto-fit chỉ còn ngữ cảnh "đã bỏ", panel rỗng, DESIGN_SPEC đủ mục 11–14).
  Next: user quyết các [CHƯA QUYẾT] (mục "Việc tiếp theo" dưới) + merge nhánh
  `docs/dong-bo-thiet-ke` về nhánh làm việc khi muốn; đợt code UI kế tiếp áp DESIGN_SPEC mới.
- 🔄 **UI TRANG CHỦ V2 — MOCK ONLY, ĐÃ COMMIT `ed916cc`, CHỜ USER REVIEW (2026-07-09/10,
  nhánh `ui/trang-chu-v2`)**: TrangChuPage.jsx viết lại theo DESIGN_SPEC + mockData 3 kịch bản
  (đổi biến `SCENARIO`). Lưu ý: bản mock này theo spec CŨ (trước 2026-07-09) — khi làm tiếp
  phải đối chiếu khuôn mới (3 chỉ số trần, câu 40, dải việc-cần-làm) trong `docs/UI_LAYOUT.md`.

## Trạng thái hệ thống (không đổi trong đợt docs này)

- Nhánh làm việc docs: `docs/dong-bo-thiet-ke` (tách từ `ui/trang-chu-v2` @ `4fd59e8`).
- Test baseline: **775/775 PASS** (`.venv/bin/python tests/run_tests.py`; test "stress: safety
  filter" flaky theo API LLM thật). Đợt này docs-only → không chạy test (rule 6).
- Backend chạy rời: uvicorn 8443 (ssl) + Vite 5173 khi cần test UI. Family test `robotbi_test`.

## Quyết định đã khoá (phiên thiết kế 2026-07-09) — nguồn chi tiết: DESIGN_SPEC/UI_LAYOUT/CALL_SPEC

1. **Ba trục độc lập**: trình độ nội dung theo NGƯỜI HỌC (3–18) · role `child`/`member`/`owner`
   (`member` ≠ parent: không Giám sát, không Nhật ký người khác, không sửa `child_can_*`) ·
   mood `playful`/`gọn` theo NGƯỜI XEM (≤10 playful, ≥11 gọn, phụ huynh ghi đè).
2. **Lưới**: cột tường minh 1/2/3/4 (<768 / 768–1023 / 1024–1439 / ≥1440); thẻ ≤380px;
   khe cố định 16px; dư ra lề ngoài; `grid-auto-rows:1fr`; hàng cuối không lẻ 1 thẻ.
   Thẻ là NGOẠI LỆ — bốn màn chính không có lưới thẻ.
3. **Chữ**: MỘT họ Be Vietnam Pro; thang 14/16/20/40; đúng 1 phần tử 40/màn;
   line-height 40→1.2 (sàn cứng) · 20→1.4 · 16→1.6 · 14→1.5; tabular-nums; KPI 2 dòng.
4. **Màu**: tím `#6D5FE8` = sắc bão hoà duy nhất; Toán–KHTN → `#0D9488`; màu nhóm chỉ sống
   trong Học tập (pastel + glyph); đỏ chỉ cho DỪNG + cảnh báo an toàn; Trang chủ ≤2 sắc bão hoà.
5. **Mascot Bi**: mặt = màn VUÔNG 1:1, chỉ đôi mắt (3 tham số), 5 trạng thái; không miệng/
   ăng-ten/thân; mắt sáng nền đen; màn tối = ngủ = camera off; KHÔNG LED riêng; avatar 32px
   mọi nơi, Bi lớn ăn mừng thì không; logo = mặt tối giản. Màu mắt: **[CHƯA QUYẾT]**.
6. **Icon**: Lucide outline duy nhất, stroke 1.5/1.75, cỡ = chữ+4, active = viên nền (không
   -filled); nav: house · SVG mặt Bi · book-open · trending-up · menu; DỪNG không icon;
   emoji rời tầng dữ liệu (cột `emoji`→`icon`), giữ trong nội dung bài học; không icon 3D.
7. **Trợ lý Bi**: FAB pill MỌI breakpoint (không khung ghim cạnh); Giám sát FAB góc TRÁI;
   đang làm bài → GỠ KHỎI DOM; nộp xong → "Hỏi Bi cách giải".
8. **Bốn màn + Thêm**: khuôn "câu 40 → thứ sống → việc làm được → danh sách hàng → FAB";
   Trang chủ 3 chỉ số trần + 4 trạng thái (MẤT MẠNG = số cũ mờ + ghi giờ, không giả làm rỗng);
   Giám sát 2 ô sống + nhóm thân thể Bi + 100dvh ≥1024; Học tập master-detail cùng route +
   4 tab con; Theo dõi câu kết luận 40 + 4 KPI trần + biểu đồ không chú giải; Thêm 1 cột 560px.
9. **Gọi + camera** (`docs/CALL_SPEC.md`): 3 vòng, bản ghi quyền per liên hệ, fail-closed,
   Web Push/PWA trước khi mở camera vòng ngoài, 20s hạ bậc, 3 chế độ Xem/Nói/Gọi, mic 3 đồng
   hồ, 3 bậc (lời nhắn thoại → tiếng 2 chiều → video), TURN bắt buộc; camera 3 trạng thái
   Ngủ/Thức/Bố-mẹ-xem ("Bi thức thì Bi thấy"), "Bi ơi đi ngủ" không cần xin phép, Album của Bi.

## Bảy điều kiện dừng (nghiệm thu UI — thay "khi thấy đẹp")

1. Không thẻ nào rộng quá 380px, ở mọi bề rộng.
2. Khe giữa thẻ luôn đúng 16px, ở mọi bề rộng.
3. Mọi thẻ cùng hàng cùng chiều cao; hàng cuối không lẻ một thẻ.
4. Mỗi màn đúng một phần tử ở cỡ chữ 40px.
5. Trang chủ không quá 2 sắc màu bão hoà.
6. Qua WCAG AA (đo bằng công cụ, không bằng mắt).
7. Không vỡ ở 375 / 768 / 1024 / 1366×768 / 1920.

## Đã lật quyết định cũ (Context 2026-07-09 thắng — ghi theo yêu cầu task)

| Quyết định cũ (nguồn) | Bị lật thành |
|---|---|
| Hai họ chữ display+body (DESIGN_SPEC/SYSTEM cũ, chốt 07-05) | MỘT họ Be Vietnam Pro; thang 14/16/20/40 thay thang 7 mức clamp 30→44 lh 1.1 |
| "Giữ Toán & KHTN = tím theo code" (user quyết 2026-07-07) | Toán–KHTN `#0D9488`; màu nhóm chỉ trong Học tập, hạ thành pastel+glyph |
| Lưới `repeat(auto-fill, minmax(220px,1fr))` (DESIGN_SPEC cũ mục 5) | BỎ cả auto-fill/auto-fit — cột tường minh 1/2/3/4, thẻ ≤380, khe 16 |
| Sidebar đầy từ 768→1024 + khung chat Bi ghim cạnh phải từ xl (DESIGN_SYSTEM/SPEC cũ) | icon-rail 76px 768–1439, sidebar đầy ≥1440, Bi = FAB pill mọi breakpoint |
| "Ẩn hoàn toàn" chat Bi khi làm bài | GỠ KHỎI DOM (không phải ẩn CSS) |
| Icon môn hướng 3D (3dicons CC0) + mascot vector đổi tư thế, khớp thân robot (SPEC/BRIEF cũ) | Không mua 3D; glyph Lucide trên ô pastel; mascot = mặt vuông chỉ mắt, không thân |
| Giám sát "camera là hero" + Trang chủ 4 chỉ số thẻ + Học tập lưới môn (BRIEF/SPEC cũ) | 2 ô sống cùng cỡ · 3 chỉ số trần không thẻ · master-detail cùng route |
| Mood gán theo màn (Học tập/Khám phá = mood bé) | Mood theo NGƯỜI XEM (tuổi người học + phụ huynh ghi đè) |
| Màn ILI9488 3.5" 480×320 [đề xuất] + ST7796 4.0" (HARDWARE_FULL_PLAN 2.0, quyết định mua hàng #3) | Màn VUÔNG 1:1, model [CHƯA QUYẾT] — không đặt màn 3:2 |
| "Privacy LED bắt buộc" cho camera V2 (HARDWARE_FULL_PLAN Phụ lục A) | KHÔNG LED riêng — màn hình là đèn báo; "Bố mẹ xem" giống hệt "Thức" |
| Đỏ cho "cần cải thiện"/band mastery <60 (SPEC/SYSTEM cũ) | Đỏ chỉ cho DỪNG + cảnh báo an toàn; màu band <60 mới [CHƯA QUYẾT] |
| "Video call chuyển V2, camera không dùng V1" (PLAN_BACKEND_V1 #6/#10) — vẫn đúng cho code V1 | Nhưng THIẾT KẾ làm trước: CALL_SPEC 3 bậc + camera 3 trạng thái (đợt này chỉ UI/spec) |
| MASTER_PLAN "LOCKED, không tạo plan mới" | Snapshot lịch sử (initiative 2026-07-05 + HARDWARE_FULL_PLAN thay thế) |
| Freeze Learning contract (PLAN_BACKEND_V1 §6.7) | ĐÃ MỞ cho các cụm Active Initiative (ghi chú tại chỗ) |

## File đã xoá (user xác nhận lần cuối 2026-07-10, xoá bằng `git rm` — khôi phục: `git restore --staged --worktree <file>` trước commit, hoặc từ lịch sử git sau commit)

| File | Lý do |
|---|---|
| `docs/EXECUTION_STATE.md` | Snapshot 2026-06-13, vai trò đã thuộc handoff này; không ai tham chiếu |
| `docs/CODE_REVIEW_STATE.md` | Phiếu review 1 task 2026-06-13; template bỏ dùng |
| `docs/SRS_Robot_Bi.md` (v1) | Sản phẩm offline/Ollama/mobile đã đảo ngược; SRS v2 thay vai |
| `docs/robot_bi_master_plan_dashboard.html` | Trùng 100% MASTER_PLAN (nhúng markdown gốc); 0 tham chiếu |
| `docs/Master Plan/` (8 PNG) | Ảnh plan cũ (suy đoán từ tên — user cần xác nhận nội dung); 0 tham chiếu |
| `docs/FABLE_HARDWARE_PLAN_PROMPT.md` | Prompt một-lần đã sinh xong FULL_PLAN v2.0; re-run sẽ ngược quyết định màn vuông |
| `docs/CLAUDE_AI_TRAIN_LOOP_CHARTER.md` | Hạ tầng wrapper/systemd/profiles đã xoá sạch 2026-07-06 |
| `docs/FABLE_AI_TRAINING_LOOP_PROMPT.md` | Trùng ~70% charter trên; loop đã xây rồi gỡ |
| `docs/api/.gitkeep` + `docs/architecture/.gitkeep` + `docs/security/.gitkeep` | 3 thư mục rỗng từ 2026-04-30; nội dung nằm ở file phẳng |
| `docs/DESIGN_SYSTEM.md` | Đã GỘP phần đáng cứu (spacing/component/quy ước code) vào DESIGN_SPEC mục 4/12; để lại = nguồn sự thật thứ hai với 18 mâu thuẫn |
| `docs/HARDWARE.md` | Đã GỘP 3 cụm còn giá trị (Gateway/camera sản xuất/protocol) vào HARDWARE_FULL_PLAN Phụ lục A.1 |

## Việc tiếp theo (sau đợt docs)

1. User xác nhận danh sách xoá ở trên → `git rm` → nghiệm thu grep → user review diff nhánh
   `docs/dong-bo-thiet-ke` (KHÔNG commit hộ).
2. Các **[CHƯA QUYẾT]** đang mở: màu mắt Bi · model màn TFT vuông 1:1 (quyết định mua hàng #3)
   · giữ/bỏ 3 LED kỹ thuật giấu trong vỏ · màu band mastery <60 thay đỏ · vị trí Sổ lỗi +
   Mastery trong trang môn · dữ liệu mẫu onboarding.
3. Đợt code UI kế tiếp: áp DESIGN_SPEC mới vào `styles.css` + AppShell (một họ chữ, thang chữ
   40/20/16/14, icon-rail 76px, FAB, teal Toán–KHTN) — Trang chủ v2 mock (`ed916cc`) phải chỉnh
   theo khuôn mới; vá 7 lệch FE↔BE (`docs/BAO_CAO_DONG_BO_API.md` Bước 2 — cry realtime +
   is_homework trước); role `member` (thêm `_KNOWN_FAMILY_ROLES` + bảng quyền API_CONTRACT §2).
4. Nợ kỹ thuật đã ghi nhận (chỉ ghi, chưa sửa): watchdog `_mom_talking`
   (streaming_router.py:237/246 — thiết kế = đồng hồ nhịp tim 10s trong CALL_SPEC §6);
   `apiFetch` nuốt lỗi mạng thành "chưa có dữ liệu"; flashcard_renderer/engine không ghi
   `learning_progress` (3 hệ học không nói chuyện); bảng streak theo `family_id`
   (⚠ riêng `learning_progress` ĐÃ per-child từ slice A `0d647de` — prompt 2026-07-09 ghi
   "cả hai chưa có child_id" là cũ một nửa, đã xác minh code); mất dấu tiếng Việt tầng dữ liệu
   ("Rua Va Tho" — JSON truyện ĐÃ sửa trên nhánh `fix/dau-tieng-viet` 2026-07-10, phần .py chờ
   duyệt theo `docs/BAO_CAO_DAU_TIENG_VIET.md`); PWA service worker chưa đăng ký (chặn Web Push → chặn duyệt gọi vòng ngoài);
   WebRTC 1 chiều; `VideoCallManager` in-memory, contact chỉ có `name`; ticket store in-memory
   đơn tiến trình.
5. Việc docs còn lại CHƯA làm (ngoài phạm vi đợt này, user quyết sau): PRODUCT_PRINCIPLES
   Nguyên tắc 6 "không rời khỏi nhà" ↔ server trung tâm + TURN (cần viết lại có phê duyệt);
   STATUS_MAP mục 2 Parent App trỏ file đã xoá; ARCHITECTURE.md sửa sâu (router thiếu 9/26,
   mục auth cũ, 5-provider); BACKLOG_Robot_Bi_v2 sync trạng thái; PERSONA thêm lớp tuổi 3–18
   (age_style.py đã code, doc chưa ghi); WAKEWORD_GUIDE sửa tool path sang `scripts/`.
6. ⚠ Cần user xác nhận riêng: **PROJECT.md ghi "5-provider chain" nhưng code là 6 provider**
   (DeepSeek thứ 6 — `src/ai/ai_engine.py:23`); nếu đã duyệt thì sửa PROJECT.md + `python
   sync.py`, nếu chưa thì là regression cần gỡ. `build_notebooklm.py` trỏ `docs/ROADMAP.md` +
   SRS v1 (sắp xoá) — script stale, rà cùng đợt. `infra/systemd/claude-ai-train-loop.service.example`
   mồ côi sau khi xoá charter (ngoài scope docs — chưa đụng).
