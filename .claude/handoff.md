# Handoff - Robot Bi

> Current-state handoff only. Historical details belong in `changelog/`.
> Bản handoff dài trước 2026-07-10 (toàn bộ lịch sử FE rebuild Phase 0→3, security V01–V05,
> cách học V1–V3…) được bảo toàn nguyên văn trong git tại commit `4fd59e8` — không mất gì.
> Entries pre-2026-06-24 đã archive ở `changelog/2026-06-24-handoff-archive.md`.

## In Progress / Stopped Here

- ✅ **SỬA CẢNH BÁO CODEX ROLE `subagent` (2026-08-15, Codex 0.147.0)** — machine config only;
  không sửa code nghiệp vụ hay cấu hình 9Router. Đã migrate cú pháp cũ `[agents.subagent]` trong
  `~/.codex/config.toml` sang standalone agent `~/.codex/agents/subagent.toml`, giữ model
  `cx/gpt-5.6-sol`, thêm `description` + `developer_instructions` bắt buộc. Backup:
  `~/.codex/config.toml.bak-20260815-120922`. Xác minh: TOML + `--strict-config` hợp lệ,
  `codex doctor` 0 warning/0 fail, phiên mới không còn malformed-role warning, `/status` vẫn hiện
  `Model provider: 9Router - http://127.0.0.1:20128/v1`, smoke chính và custom role đều trả OK.
  **Next**: tiếp tục việc Parent App đang dừng chờ user review ở mục kế tiếp.

- 🔄 **ĐẢO NGƯỢC parent_v2→parent_app + DỰNG LẠI TRANG CHỦ (2026-07-23, Opus 4.8, nhánh
  `safety/hardening`)** — **PHASE 1 (docs) XONG, CHƯA COMMIT. Đang DỪNG chờ user duyệt sang Phase 2.**
  - **Quyết định**: đảo ngược 2026-07-22 — `parent_app` (React+Vite, `src/services/` ~150 hàm khớp
    contract) **quay lại làm app chính thức**; `parent_v2` thành **tham chiếu thiết kế** (~90 ảnh + IA),
    không phát triển thêm, không xoá. Lý do: bỏ `parent_app` = viết lại hàng tháng; "tràn dọc" là bố cục
    cũ chưa theo spec, không phải bug kiến trúc.
  - **Đã sửa (docs-only, không đụng code)**: `PROJECT.md` (5 chỗ: Current Status · Agent Rules #5
    package.json · Protected Fix loadThreads · Key Paths · Known Gaps) · `SYSTEM_MAP.md` §6 (đảo bảng +
    khối quan hệ + header) · `docs/STATUS_MAP.md` §2 · `docs/ARCHITECTURE.md` §4.1 (còn sửa được lỗi cũ:
    §4.1 từng ghi parent_v2 là "React 18+Vite 5" — sai, parent_v2 là vanilla JS) · `docs/IDEA_BACKLOG.md`
    (lý do react-bits đổi "sai stack"→Nguyên tắc 7 "thông tin>trang trí"; thêm kết luận Stitch theo stack
    React; mục prototype parent_v2 → "đã quyết") · `docs/UI_DESIGN_CONTEXT.md` header · archive header
    `DECISIONS_2026-07-22.md` + `_archive/README.md` (chỉ THÊM dòng, không sửa nội dung archive). `sync.py`
    chạy, CLAUDE/AGENTS khớp.
  - **✅ 2 file spec: user DUYỆT sửa dòng ownership** (2026-07-23): `docs/DESIGN_SPEC.md` (dòng Phạm vi +
    bảng font "Parent shell (`parent_app`)" + "Việc phát sinh") + `docs/UI_LAYOUT.md:8` — đảo ownership
    sang `parent_app`, **KHÔNG đụng luật thiết kế** (luật "parent shell = Be Vietnam Pro" giữ nguyên).
    Bump `Xác minh` 2026-07-23 (2 file verified 07-22 hôm qua, chỉ sửa ownership nhỏ). Không còn dòng nào
    ngoài `_archive/` nói parent_v2 chính thức / parent_app DEPRECATED.
  - **INDEX Xác minh**: bump 2026-07-23 cho `PROJECT.md` + `UI_DESIGN_CONTEXT.md` (edit là toàn bộ mối
    quan tâm hiện trạng). **CỐ Ý KHÔNG bump** `STATUS_MAP.md` (STALE 11n, 112 mục chờ rà riêng) +
    `ARCHITECTURE.md` (3 mục lỗi thời khác) — bump = giả vờ đã rà hết, phạm INDEX §Quy trình bước 4.
  - `check_docs.py`: **ORPHAN 0 · MISSING 0** (drift 3 + stale 1 là nợ cũ). Không file `parent_v2`/frontend
    nào bị đụng.
  - **✅ PHASE 2 XONG (2026-07-23) — DỰNG LẠI TRANG CHỦ theo `UI_LAYOUT.md` §1, CHƯA COMMIT.**
    Chỉ sửa 2 file: `frontend/parent_app/src/pages/TrangChuPage.jsx` (viết lại) +
    `.../trangchu/mockData.js` (shape mới: mỗi con có `row` = badge/activity/location/duration/battery +
    `reminders`). **KHÔNG đụng** `src/services/`, AppShell, hay màn khác.
    - Bố cục thường ngày: lời chào (BiFace + cỡ 40 + phụ cỡ 20) → **mỗi con MỘT dòng ngang** (avatar chữ
      cái · tên + badge · dòng gộp hoạt động·vị trí·thời lượng·pin · mũi tên) qua `auto-fit
      minmax(300px,1fr)` → **Vị trí robot** (viền đứt, "Sắp có") + **Nhắc nhở hôm nay** (4 dòng cố định +
      "Xem tất cả") cạnh nhau. **Gỡ 3 nút nhanh** cũ. Khối cảnh báo giữ (iPhone-stack) cho state có cảnh báo.
    - Tuân thủ: nhịp dọc `clamp(12px,2vw,24px)` · MỘT breakpoint `lg` (1024) · KHÔNG `100vh`/`overflow:hidden`/
      `auto-fill`/font-size clamp · type scale 14/16/20/40 cố định.
    - **Đo thật (Chrome headless CDP, harness tạm đã xoá)**: nội dung **511px** cho cả 1 con và 3 con
      (auto-fit → 3 thẻ nằm 1 hàng). Ở 1366×768 có bookmark bar (dùng được ~648–660px) → **dư ~21–23%**,
      vượt xa mốc 5–10%. `npm run build` exit 0.
    - **⚠ Route đích chưa dựng** (ngoài scope, sẽ 404 nếu bấm): thẻ con → `/con/:id` (Chi tiết từng con §6) ·
      "Xem tất cả" → `/nhac-nho` · nút cảnh báo → `/giam-sat`. Chờ các màn đó được dựng.
  - **Next**: user review `git diff` (docs Phase 1 + 2 file Trang chủ) → tự commit. Màn khác (Giám sát/Báo
    cáo/Liên lạc/Thêm/Chi tiết từng con) là phiên sau.

- ✅ **GHI react-bits VÀO BACKLOG + CÀI STITCH + TRẢ LỜI CÂU CHẶN (2026-07-23, Opus 4.8, nhánh
  `safety/hardening`)** — **CHƯA COMMIT**. Docs + install, không đụng code.
  - **Việc 1 (docs)**: thêm mục "Công cụ để dành cho Learning Space" → `docs/IDEA_BACKLOG.md` (react-bits,
    giữ cảnh báo "KHÔNG dùng cho parent_v2"); con trỏ ở đầu `docs/LEARNING_SPACE.md`; bump `Xác minh`
    2026-07-23 cho 2 file trong `INDEX.md`. `check_docs.py`: **ORPHAN 0 · MISSING 0** (DRIFT 3 + STALE 1
    là nợ cũ của `ARCHITECTURE/STATUS_MAP/PLAN_BACKEND_V1`, không phải 2 file này).
  - **Việc 2 (Stitch)**: `npx plugins add google-labs-code/stitch-skills --scope project --target claude-code`.
    ⚠ **2 lệch với đề bài**: (a) CLI cài **cả 3 plugin kể cả `stitch-build`** (đề bài dặn KHÔNG cài) — lệnh
    một-phát không lọc được; (b) marketplace + cache ghi ở **`~/.claude/plugins/` (user-global)** +
    `known_marketplaces.json` bật **`autoUpdate: true`**, KHÔNG có file nào vào repo (đây là cách Claude Code
    luôn cache plugin; `--scope project` chỉ quyết định nơi *bật*, và lần này không tạo file project nào).
    Chưa bật/dùng, chưa sinh màn.
  - **Câu chặn — KẾT LUẬN: Stitch KHÔNG DÙNG cho parent shell (màn đã khoá design).** Nó **CÓ** nhận
    design system sẵn làm ràng buộc (không phải luôn tự sinh) — `manage-design-system` upload `.stitch/DESIGN.md`
    → `create_design_system_from_design_md`/`apply_design_system`, giữ token ở cấp project; `enhance-prompt`
    Step 2 chèn `DESIGN.md` sẵn thành khối "REQUIRED". NHƯNG (1) chỉ thực thi **token dương** (màu/font/bo góc),
    KHÔNG có cơ chế nạp **banned-list / luật cấu trúc** (1 bp 1024, max-width 1440, auto-fit, "đúng 1 phần tử
    cỡ 40", `--subj-*` không làm màu chữ, AA, aria-label FAB) — đúng phần chiếm phần lớn spec khoá; (2) đầu ra là
    **màn React/HTML/Tailwind sinh mới**, không cắm vào **vanilla JS** của `parent_v2` (cùng vấn đề react-bits).
    Cân nhắc cho **Learning Space** (greenfield React, playful). Chi tiết trích dẫn trong tin nhắn phiên này.
  - **Next**: user quyết có gỡ `stitch-build` (`~/.claude/plugins`) + tắt `autoUpdate` không; nếu muốn thử Stitch
    cho Learning Space thì cần setup Stitch MCP + API key (chưa cài).

- ✅ **HỢP NHẤT `DECISIONS_2026-07-22.md` VÀO SPEC CHÍNH THỨC (2026-07-22, Opus 4.8, nhánh
  `safety/hardening`)** — **CHƯA COMMIT**. Đủ **19/19 dòng checklist §15**.
  - **Nguyên tắc áp dụng**: xoá luật cũ, **không để song song** — repo vừa mất một phiên để dọn
    đúng vấn đề docs mâu thuẫn nhau.
  - **4 chỗ chặn đã hỏi và được chốt trước khi sửa**: (B1) bảng nhãn FAB → `aria-label`/tooltip,
    vì nút chỉ-icon **bắt buộc** có tên khả truy cập theo WCAG · (B2) bỏ điều kiện dừng #1/#2/#3
    (thẻ ≤380px · khe 16px · hàng cuối không lẻ) vì **mâu thuẫn cơ học** với `auto-fit`; §4.6
    (16 tổ hợp) là bộ nghiệm thu **BỔ SUNG**, không thay trọn · (B3) bố cục Học tập tách sang
    `docs/LEARNING_SPACE.md` thay vì xoá (Learning Space chưa có spec riêng, xoá = mất trắng) ·
    (B4) danh sách "Thêm" mới do user chốt.
  - **File mới**: `docs/LEARNING_SPACE.md` (cấp SPEC) — bố cục Học tập nguyên văn từ `UI_LAYOUT`
    §3 + nhóm token `--subj-*` chuyển từ `DESIGN_SPEC`. Có header cảnh báo "chưa rà lại theo luật
    mới": file còn tham chiếu icon-rail 76px / container 1200px / "đúng MỘT cỡ 40" — **những luật
    đó nay chỉ còn hiệu lực trong phạm vi file này**.
  - **`UI_LAYOUT.md` viết lại trọn**: 1 breakpoint 1024 · container 1440px · `auto-fit` (cấm
    `auto-fill`) · 5 tab (Trang chủ · Giám sát · **Báo cáo** · **Liên lạc** · Thêm) · Học tập
    thành shell độc lập · FAB tròn · thêm mục trạng thái lỗi/offline + quy tắc "sắp ra mắt".
  - **`DESIGN_SPEC.md` dọn cả §5/§6/§11/§12/§13** (ngoài 2 dòng checklist) theo Nguyên tắc số 1 —
    nếu chỉ sửa font + `--subj-*` thì 5 mục kia vẫn giữ luật cũ, tái tạo đúng vấn đề vừa dọn.
  - **`parent_v2` thay `parent_app`**: `STATUS_MAP` §2 · `SYSTEM_MAP` · `ARCHITECTURE` §4.1 ·
    `PROJECT.md` (**5 chỗ**, user duyệt: Current Status · Agent Working Rules #5 `package.json` ·
    Protected Fixes · Architecture And Key Paths · Known Current Gaps). **Protected Fix
    `loadThreads()`/`showThreadDetail()` KHÔNG xoá** — ghi thêm rằng chúng thuộc `parent_app`
    (deprecated) và **phải port sang `parent_v2`**. Mọi mô tả hành vi thật của `parent_app`
    (radio/videos/games/emotions trả dữ liệu backend thật) được giữ lại nhưng gắn nhãn rõ là
    trạng thái của bản deprecated, cần port.
  - **`IDEA_BACKLOG`**: §14 (5 việc chưa quyết) + **4 mục chưa định vị** (Nhật ký · Nhiệm vụ & sao
    · Cách học · Nhịp sinh hoạt) — giữ nguyên trong "Thêm" cho tới khi có quyết định.
  - ⚠ `DECISIONS_2026-07-22.md` **chưa từng git-track** → chuyển bằng `mv`, không phải `git mv`.
  - **Next**: `parent_v2` phải đổi font Baloo 2 → Be Vietnam Pro (việc code, chưa làm).

- ✅ **VÁ 2 CHỖ DOCS MÂU THUẪN CODE (2026-07-22, Opus 4.8, nhánh `safety/hardening`)** —
  đã commit `c59171d` (user tự commit; trước đó `e60039b` đợt gộp docs, `31f69e0` quy ước dấu
  tiếng Việt). **Còn CHƯA COMMIT**: bản vá lần 2 của `PROJECT.md:145` (thu hẹp câu PII gate) +
  `CLAUDE.md`/`AGENTS.md` sinh lại + file handoff này.
  Nguyên tắc áp dụng: **code là trọng tài**, không chọn bên theo tài liệu nào mới hơn.
  Đọc code trước, sửa docs sau.
  - **Việc 1 — ARCHITECTURE dạy sai auth: ĐÓNG.** Code xác nhận mô hình ticket khớp
    `API_CONTRACT.md` §1/§3 (không có lỗ hổng thật): `ops_router.py:162` TTL 45s ·
    `:173,190,197` `issue_ticket`/`consume_ticket` (`pop` = dùng-một-lần) · `:210-230`
    `_camera_auth` từ chối JWT → **401** · `streaming_router.py:76-83` `_ws_ticket_auth` → **close
    1008**, cả 3 WS dùng chung · `:63-76` `POST /api/ws/ticket?channel=events|audio|mom`, kênh
    `mom` adult-only. Đã sửa `docs/ARCHITECTURE.md` §6 (sơ đồ + khối auth + whitelist).
    Xác minh thêm: **không có middleware auth toàn cục**, mỗi route tự khai `Depends`;
    `/api/status` đòi JWT (`control_router.py:709`), `/api/mom/status` adult-only
    (`streaming_router.py:253`) — docstring `streaming_router.py:7` ghi "(no auth)" là **SAI**,
    thuộc F-02/§2.3 của audit, không sửa vì phiên này không đụng code.
  - **Việc 2 — chuỗi LLM: ĐÓNG. Con số thật là 6, không phải 5.** Bằng chứng: `ai_engine.py:23`
    `_PROVIDER_ORDER = (cerebras, groq, sambanova, gemini, cloudflare, deepseek)`, và
    `_stream_deepseek` được gọi thật trong chuỗi fallback tại `ai_engine.py:395`.
    `docs/PLAN_BACKEND_V1.md` vốn ĐÚNG; 5 file docs khác sai đã sửa. **User duyệt sửa
    `PROJECT.md`** dòng 145/151/173 theo đúng quyết định 2026-07-03 (`PLAN_BACKEND_V1.md:352` —
    việc này đã được giao từ 3 tuần trước, chưa ai làm): ghi rõ DeepSeek V3 **last-resort đứng
    cuối chuỗi** + **accepted privacy risk**, giữ nguyên câu cấm reorder/remove. Đã chạy
    `python3 sync.py`.
  - **Sửa thêm**: 4 dòng mô tả `?token=<JWT>` như cơ chế hiện hành (`PLAN_BACKEND_V1.md:48,275` ·
    `STATUS_MAP.md:50` · `BACKLOG_Robot_Bi_v2.md:200`). Các dòng `?token=` còn lại đều hợp lệ:
    ghi chú legacy đã gãy, bản ghi audit gắn nhãn SAI, hoặc thiết kế tương lai
    `/ws/device?token=<device_token>` (device token, chưa xây).
  - **Vá `PROJECT.md:145` lần 2 (user duyệt)**: câu "the PII gate on input still runs before any
    LLM call" là **SAI** — đã thu hẹp thành "runs on the main conversation loop (`src/main.py`)
    only — the other LLM paths do not pass through it yet (tracked as F-02)". Bằng chứng:
    `PIIFilter` chỉ instantiate/gọi ở `main.py:121,650,880`.
  - **Cột `Xác minh`**: chỉ bump `SRS_Robot_Bi_v2.md` + `BACKLOG_Robot_Bi_v2.md`. **Cố ý KHÔNG
    bump** `ARCHITECTURE.md` (còn 3 mục lỗi thời: §2.2 liệt 17 router vs 24 thật; §4.1 "5 tabs" vs
    14 route; §3.0 Gateway trình bày như đang hiệu lực dù `PLAN_BACKEND_V1` quyết định #9 đã loại
    khỏi V1) và `STATUS_MAP.md` (xem dưới). Ghi "đã xác minh" khi chưa đọc hết là đúng cái
    `INDEX.md` §Quy trình bước 4 cấm.

### Trạng thái 3 việc mở sau đợt dọn docs 2026-07-22

| # | Việc | Trạng thái |
|---|---|---|
| 1 | `ARCHITECTURE.md` dạy sai cách auth | ✅ **ĐÓNG** — khớp code + `API_CONTRACT.md` §1/§3 |
| 2 | Chuỗi LLM 5 hay 6 provider | ✅ **ĐÓNG** — thật là **6**, mọi file đã khớp `ai_engine.py:23` |
| 3 | `CODE_REVIEW_STATE.md` **F-02** | 🔴 **CÒN MỞ** — việc sửa **code**, không phải docs |

**⚠ Đọc kỹ về F-02 — dễ hiểu nhầm là vấn đề của DeepSeek:**

F-02 **KHÔNG liên quan riêng DeepSeek.** 11 call-site gọi `stream_chat` trực tiếp
(`learning_hub_router.py:828,920,1131,1557,1637` · `exam_router.py:459,950` ·
`exam_upload_router.py:501` · `parent_chat_router.py:123` · `story_engine.py:124` ·
`eval_router.py:49`) đi tới **bất kỳ provider nào trong chuỗi** — và vì `stream_chat` bắt đầu ở
**Cerebras** (đầu chuỗi), thực tế gần như **luôn là Cerebras**, không phải DeepSeek.

⇒ **Bỏ DeepSeek khỏi chuỗi KHÔNG làm giảm rủi ro này chút nào.** Lỗ hổng là **coverage của gate**
(`ManipulationGuard`/`EmotionRiskDetector`/`PIIFilter` chỉ chạy trong vòng lặp `main.py`), không
phải lựa chọn nhà cung cấp. Đừng dùng "đã bỏ/giữ DeepSeek" làm lý do coi F-02 là đã xử lý.

### Việc tiếp theo (theo thứ tự)

1. 🔴 **F-02** — audit 11 call-site, quyết định gate nào áp cho đường API. Là việc sửa code, cần
   test đối kháng + review Codex.
2. 🟡 **Rà 3 file đang DRIFT** — sau commit `c59171d`, `check_docs.py` báo
   **orphan 0 · missing 0 · drift 3 · stale 1**. DRIFT là tool chạy **đúng**: nội dung đã đổi mà
   chưa ai xác nhận lại cả file. Cố ý chưa bump `Xác minh` cho:
   - `STATUS_MAP.md` — DRIFT **+ STALE 10 ngày**; cần rà 112 hạng mục (phiên riêng).
   - `ARCHITECTURE.md` — còn 3 mục lỗi thời đã nêu ở trên.
   - `PLAN_BACKEND_V1.md` — mới sửa 2 dòng WS auth, chưa đọc lại toàn bộ 481 dòng.

   Rà xong file nào thì bump `Xác minh` file đó → `check_docs.py` sạch hoàn toàn.

- ✅ **DỌN TÀI LIỆU: GỘP FILE TRÙNG + LẬP CƠ CHẾ CHỐNG TRÙNG (2026-07-22, Opus 4.8, nhánh
  `safety/hardening`)** — **CHƯA COMMIT**, user tự commit.
  - **Phase 1 khảo sát** (đọc toàn bộ 21 file `docs/` + 6 file gốc): phản bác 2/4 dòng của đề xuất
    khởi điểm sau khi kiểm chứng bằng code. `UI_DESIGN_CONTEXT.md` **không** lỗi thời (chỉ 13 dòng
    đầu sai) và ở điểm focus-ring nó **đúng hơn** `DESIGN_SPEC.md` (`styles.css:212` =
    `outline: 3px solid var(--brand)` đặc, không phải bản `color-mix 45%`).
    `BAO_CAO_DONG_BO_API.md` nếu archive sẽ tạo tham chiếu treo (`API_CONTRACT.md:3,131` +
    handoff:413) và mất §2.2/§2.3/§2.5 vốn chưa chuyển đi đâu.
  - **User chốt**: A1 (`UI_DESIGN_CONTEXT` → `docs/`, giữ) · B1 (`BAO_CAO_DONG_BO_API` giữ ở
    `docs/`) · C có (thêm 2 dòng `PROJECT.md` Protected Fixes) · D1 (dùng `docs/_archive/` sẵn có,
    không tạo `docs/archive/`) · E giữ `SYSTEM_MAP.md` ở gốc.
  - **Phase 2 đã làm**: trích §8 `DESIGN_BRIEF` → `DESIGN_SPEC.md`; trích khung `SO_KHOP`/`HIEN_THI`
    + 3 khoá CẤM sửa → `PROJECT.md` §Protected Fixes; trích 24 chuỗi `HIEN_THI` + 1 giá trị DB mất
    dấu → `CODE_REVIEW_STATE.md` §3.6–3.7; `git mv` 2 file vào `_archive/` (0 file bị xoá) +
    header LỖI THỜI; `git mv UI_DESIGN_CONTEXT.md` → `docs/`; `INDEX.md` khớp đĩa thật, thêm cấp
    **KHẢO SÁT**, cột `Xác minh` điền theo **ngày commit thật** (không đồng loạt hôm nay);
    `sync.py` chạy 2 lần, `CLAUDE.md`/`AGENTS.md` khớp `PROJECT.md`.
  - **Kết quả `check_docs.py`**: ORPHAN 0 · MISSING 0 · DRIFT 0 · **STALE 1** —
    `STATUS_MAP.md` quá hạn 10 ngày (commit cuối 2026-06-28, chu kỳ 14n). Đây là tool chạy đúng,
    **cố ý không sửa ngày** theo `INDEX.md` §Quy trình bước 4 ("KHÔNG sửa ngày mà không đọc").
  - **Next**: đọc lại `docs/STATUS_MAP.md`, xác nhận còn đúng rồi cập nhật cột `Xác minh` → hết STALE.

- ✅ **KIỂM KÊ TRẠNG THÁI + ĐƯA VIỆC 1 THÁNG QUA VÀO GIT, PUSH ORIGIN (2026-07-22, Sonnet 5,
  nhánh `safety/hardening`)**: sau kỳ nghỉ ~1 tháng, working tree bẩn từ ~2026-07-11 (28 file
  modified + 8 mục untracked) và `origin/main` đứng yên từ 2026-06-28 (local ahead 79 commit,
  chưa từng push) — rủi ro mất trắng nếu máy hỏng. Đã xử lý theo 2 bước:
  1. **Audit chỉ đọc**: viết `.claude/STATUS_2026-07-22.md` (git thực tế, phân loại file dirty,
     792/792 PASS xác nhận, đối chiếu doc vs code, việc dở dang `.specify/specs` + backlog,
     firmware). Phát hiện đáng chú ý: 2 worktree cũ (`wf_e2f08e14-a10-1` "lát Nhật ký",
     `wf_e2f08e14-a10-4` "lát Trang chủ") tưởng mồ côi nhưng soi diff xác nhận cả hai **đã được
     xử lý** (Nhật ký tích hợp tay qua `cb5e54f`; Trang chủ bị `ed916cc` thay mock **có chủ đích
     theo yêu cầu user**, không phải mất) — chi tiết trong file audit.
  2. **Commit + push có kiểm soát**, tách an toàn khỏi phần đang khoá:
     - Quét phụ thuộc trước khi commit: `src/main.py` (import `SessionCaution`),
       `src/web_search/search_engine.py` (import `strip_injection`),
       `src/memory/rag_manager.py` (import `detect_injection`/`strip_injection`),
       `tests/run_tests.py` (import `output_classifier` + các hàm trên) **đều vỡ import** nếu
       commit mà không có `src/safety/safety_filter.py` (các hàm/class này CHỈ tồn tại ở bản
       chưa commit) — nên cả 4 file này phải HOLD-BACK cùng `src/safety/**`, dù kế hoạch gốc
       định xếp `main.py` vào commit core và `search_engine.py`/`rag_manager.py` vào nhóm chờ
       duyệt riêng.
     - 4 commit trên `safety/hardening`: `6da73d9` (chore: `.gitignore` +`ui-audit/`),
       `fa6ee1f` (docs: đồng bộ thiết kế + `MASTER_PLAN.md` → `docs/_archive/` bằng git rename +
       file audit này), `6fe7009` (ui: Trang chủ v2 + AppShell/nav + `Icon.jsx`/`BiFace.jsx` mới),
       `bf70e29` (chore: `control_router.py` age-filter fail-closed + `knowledge_client.py` +
       `scripts/claude_ai_train_loop.py`, tuổi 5-12→3-18).
     - User quyết định (2026-07-22) **bỏ hẳn nhóm C5 "safety-adjacent"** (`src/ai/prompts.py`,
       `src/ai/persona_manager.py`, `config.json`, `resources/safety_config.json`) — gộp chung
       vào khối đang khoá thay vì commit riêng, lý do: commit config `safety_classifier_*` khi
       `output_classifier.py` chưa vào cây tạo lịch sử sai lệch.
     - Push **toàn bộ 16 branch local** lên `origin` (trước đó origin chỉ có 3 branch, dừng ở
       2026-06-28) — tất cả fast-forward hoặc branch mới, không xung đột. `origin/safety/hardening`
       giờ trỏ đúng `bf70e29`. `.venv/bin/python tests/run_tests.py` = 792/792 PASS sau commit cuối.
  - **Còn nguyên uncommitted (cố ý, đang khoá)**: `src/safety/safety_filter.py`,
    `src/safety/output_classifier.py` (chờ red-team Codex 0-lọt), `tests/run_tests.py`,
    `src/main.py`, `src/web_search/search_engine.py`, `src/memory/rag_manager.py` (vỡ import nếu
    tách riêng), `src/ai/prompts.py`, `src/ai/persona_manager.py`, `config.json`,
    `resources/safety_config.json` (gộp cùng khối theo quyết định user). `frontend/parent_v2/`
    vẫn untracked, ngoài phạm vi (prototype riêng, chưa chốt số phận).
  - **Next**: chốt vòng Codex red-team cho `src/safety/**` → khi 0-lọt, commit toàn bộ khối trên
    (bao gồm `main.py`/`search_engine.py`/`rag_manager.py`/`tests/run_tests.py` cùng lúc, vì chúng
    phụ thuộc cứng lẫn nhau) → push. Việc dở dang khác (Spec Kit 003/004/005 gần 0% tick,
    4 worktree cũ ở `.claude/worktrees/` an toàn để dọn) xem chi tiết `.claude/STATUS_2026-07-22.md`.

- ✅ **DỌN HANDOFF VỀ ĐÚNG PHẠM VI ROBOT BI (2026-07-21, Codex)**: đã xóa 182 dòng ghi
  chép ngoài phạm vi dự án. Giữ nguyên các mục về cấu hình repo Codex, UI, safety,
  backend/frontend, test và môi trường chạy dự án. Docs-only, không chạy test. **Next**: tiếp tục
  từ các task Robot Bi đang mở bên dưới; chỉ ghi nội dung thuộc phạm vi dự án vào handoff.

- ✅ **CODEX PROJECT BYPASS PORTABLE (2026-07-12, Codex)**: thay file Git-tracked `.codex` rỗng
  bằng `.codex/config.toml` với `approval_policy = "never"` và
  `sandbox_mode = "danger-full-access"`. `codex --strict-config doctor --summary` xác nhận config
  loaded, approval Never, filesystem unrestricted, network enabled; **17 ok · 0 warn · 0 fail**.
  Git nhận đúng file-to-directory migration (`D .codex` + `?? .codex/config.toml`), chưa stage/commit
  để không trộn vào working tree lớn đang dở. Máy mới clone repo vẫn cần trust repo một lần trước
  khi Codex cho phép project-local config tự cấp full access.
  **Next**: đưa cả deletion `.codex` cũ và `.codex/config.toml` mới vào commit phù hợp để cấu hình
  đi theo repo sang máy khác.

- ✅ **CHỤP TOÀN BỘ UI `frontend/parent_v2` (2026-07-12, Codex)**: chạy prototype tĩnh qua
  `python3 -m http.server` + Chrome headless, không cần backend và không đụng dữ liệu runtime.
  Đã chụp **90 ảnh full-page** = 30 route/trạng thái × 3 viewport (desktop 1440×900, tablet
  768×1024, mobile 390×844) vào `frontend/parent_v2/screenshots/all-pages-2026-07-12/`; có
  `manifest.json` liệt kê state, viewport, kích thước ảnh thật và tên file. Đã kiểm tra trực quan
  đại diện cả 3 viewport; đủ 90 PNG, tổng dung lượng ~13 MB. Baseline `.venv/bin/python
  tests/run_tests.py` → **792/792 PASS**. Không sửa source UI; web server và Chrome tạm đã dừng.
  **Next**: user mở folder ảnh để review; chỉ chụp lại nếu muốn thêm viewport/trạng thái khác.

- ⏸ **SAFETY HARDENING VÒNG 1 — TẦNG 2 OUTPUT CLASSIFIER + GROUP 119 (2026-07-12, Fable 5, nhánh
  `safety/hardening` — MỚI TẠO, tách từ `redesign/parent-app`, mang theo toàn bộ working tree chưa
  commit của PHASE 5.2 + redesign)**: IMPLEMENT xong, **CHƯA COMMIT theo đúng stop-condition**
  (safety-core chỉ commit sau 1 vòng 0-lọt của Codex + người duyệt). `.venv/bin/python
  tests/run_tests.py` → **792/792 PASS** (baseline đầu phiên 781/782, ca fail duy nhất là stress
  flaky đã biết; lần chạy cuối pass luôn cả ca đó).
  - **Tầng 2** (`src/safety/output_classifier.py` — FILE MỚI): LLM classifier (Gemini
    `generateContent`, model/timeout khóa trong `config.json` `safety_classifier_*`, mặc định
    `gemini-2.0-flash`/1.5s) chấm NGỮ NGHĨA text ĐÃ QUA regex, gọi từ **Bước 4 trong
    `SafetyFilter.check()`** (`safety_filter.py`) → unsafe = refusal chuẩn + stats layer
    `classifier`. Nhờ gắn TRONG `check()`, phủ MỌI đường output tới trẻ không phải sửa file nào
    ngoài `src/safety/`: main loop voice/text/puppet, story engine, exam feedback/tips, explain
    ("Hỏi Bi vì sao sai") + lọc câu đề, knowledge, tiêu đề YouTube.
  - **Bất biến**: strictly additive (regex chặn → return TRƯỚC classifier, không bao giờ mở lại);
    fail-safe (lỗi/timeout/thiếu key/`SKIP_LLM` → "skip" = GIỮ verdict regex, không bắt Bi im);
    chống injection vào classifier (sentinel + trung hoà zero-width, nội dung = DỮ LIỆU); không
    secret trong code/prompt; không log nội dung trẻ.
  - **Group 119** (10 test): override/additive/fail-safe×2/injection/corpus-lọt-regex (móc hồi
    quy — ca Codex bắn lọt sẽ thêm vào `_G119_EVASION_OUTPUTS`)/input đối kháng/corpus lành tính
    FP<5% (45 output + 15 input, đo được 0%)/config lock/phủ-mọi-đường. Suite offline nhờ stub
    `_call_llm` toàn suite ở đầu `run_tests.py`.
  - File đụng: `src/safety/output_classifier.py` (mới) · `src/safety/safety_filter.py` (Bước 4,
    3 lớp hardcode NGUYÊN VẸN) · `config.json` (+2 khóa) · `tests/run_tests.py` (stub + Group 119)
    · `SYSTEM_MAP.md` (mục src/safety + Token Map) · handoff này.
  - ⚠ Nợ ghi nhận: PROJECT.md bảng stack dòng Safety còn ghi "3 layers" (PROJECT.md ngoài scope
    phiên này — cần user duyệt sửa + `sync.py`); đo FP của classifier LIVE (không stub) chưa chạy
    — thuộc vòng bắn thật của Codex; quota Gemini free-tier có thể làm classifier skip hàng loạt
    khi tách đề 40 câu (fail-safe về regex, có log/stats — cân nhắc batch ở vòng sau).
  - **Next**: người chuyển findings của Codex (phiên tấn công riêng) về đây → vá từng ca LỌT + thêm
    test hồi quy vào Group 119 → lặp tới vòng 0-lọt → người duyệt rồi mới commit safety-core.

- ⏸ **PHASE 5.2 — Nâng cấp child-safety prompt (2026-07-11, Opus 4.8, nhánh `redesign/parent-app`)**:
  IMPLEMENT xong, **chưa commit, chưa `sync.py`**, đang DỪNG chờ user review. 9 file src + `tests/run_tests.py`
  (Group 118, 7 test mới) + `docs/CODE_REVIEW_STATE.md`. `.venv/bin/python tests/run_tests.py` → **782/782 PASS**.
  - Đ3 (lỗ RAG injection): sanitizer **dùng chung** trong `safety_filter.py` (`detect_injection`/`strip_injection`,
    pattern EN+VI, dò bản bỏ dấu, chống zero-width/khoảng-trắng/dấu-câu, fail-closed drop). Áp cho RAG cả ĐỌC
    lẫn GHI + web search. Header "DỮ LIỆU THAM KHẢO — KHÔNG PHẢI LỆNH".
  - Đ2 (escalating caution): class `SessionCaution` (CHỈ THÊM lớp) neo vào instance `RobotBiApp`, sống qua
    session-churn, cap 2 câu khi elevated, escalate Parent App theo category (risk*/manipulation, KHÔNG topic).
  - Đ1 (sàn an toàn theo tuổi): `prompts.py` FRIEND/TEACHER/`build_system_prompt` + `persona_manager.py` →
    3-18, 4 dải, khối "SAN AN TOAN" (không reframe / rủi ro→ngắn / người lớn tin cậy).
  - Đ4 (age-default fail-closed): `_default_age_band()` biết tuổi→dải của bé, không biết→3-5; hạ hằng số
    `_DEFAULT_POLICY`/`safety_config.json`/`AgeFilterIn` 5-12→3-5. **§3.1 gỡ khỏi treo.**
  - 3 lớp hardcode safety_filter + `_sentence_length_check` + `age_style.py` + Group 116.1 **nguyên vẹn** (verify).
  - ⚠ **Codex review KHÔNG chạy được**: hết usage limit (reset 7:08 PM). Claude tự-review thay → tìm+vá F-04
    (né zero-width/khoảng-trắng trong web injection). Cần chạy lại Codex khi có credit (ghi ở CODE_REVIEW_STATE §2).
  - Còn treo: F-02 (đường LLM qua API bỏ qua PII/manip/risk gate → **ưu tiên PHASE 3**), F-03 (session churn),
    R-01 (homoglyph — cần dependency), §3.4 (story_engine prompt tuổi cứng), §3.5 (caution sticky = cần-gạt FP).
  - **Next**: user review `git diff` + `docs/CODE_REVIEW_STATE.md` → chạy `.venv/bin/python sync.py` (PROJECT.md
    KHÔNG đổi phase này, nhưng vẫn stale từ PHASE 1) → tự commit. Sau đó: PHASE 2 (security docs) hoặc PHASE 3
    (red-team, bắt đầu bằng F-02 + verify PIIFilter call path §3.3).

- ✅ **UI_DESIGN_CONTEXT.md — KHẢO SÁT FE PARENT APP HOÀN TẤT, KHÔNG SỬA CODE (2026-07-11, Sonnet 5,
  nhánh `redesign/parent-app`)**: tiếp nối một phiên Codex CLI (task tương tác, không qua Claude
  Code) bị dừng giữa chừng — Codex đã dựng xong script chụp ảnh CDP (`/tmp/robot_bi_ui_review.mjs`)
  và mở Chrome headless (cổng debug 9223) nhưng dừng lại (task_complete) trước khi chạy script và
  trước khi viết tài liệu. Việc còn lại đã hoàn tất trong phiên này:
  - Chạy script chụp ảnh CDP → **48 ảnh** (22 route × desktop 1440×900 + mobile 390×844) tại
    `ui-audit/screenshots/`. Dữ liệu hiển thị trong ảnh là demo chèn qua `window.fetch` override
    trong-trình-duyệt (script), **không ghi vào `runtime/robot_bi.db`**.
  - Viết `UI_DESIGN_CONTEXT.md` (~550 dòng, đủ 10 mục theo yêu cầu gốc; ban đầu ở thư mục gốc, đã
    chuyển `docs/UI_DESIGN_CONTEXT.md` ngày 2026-07-22 và đăng ký INDEX cấp KHẢO SÁT) — dựa trên đọc
    trực tiếp toàn bộ `frontend/parent_app/src/` (2 agent Explore song song đọc hết ~50 file trang/
    component + đọc tay các file kiến trúc lõi: `App.jsx`, `AppShell.jsx`, `nav.js`, `styles.css`,
    `api.js`, `auth.jsx`, `theme.js`, `activeChild.js`, `TrangChuPage.jsx`).
  - Phát hiện đáng chú ý (đã verify bằng grep, không chỉ đọc code): Trang chủ (`/`) chạy **100% mock**
    (`trangchu/mockData.js`, 0 lời gọi API — comment tự nhận `TODO: nối apiFetchResult()`); luật
    "chỉ 1 wrapper `Icon.jsx`" bị vi phạm ở **17 file** (import `lucide-react` trực tiếp); 3 hàm API
    mồ côi không có UI nào gọi (`exportReport`, `getDeviceConnectionUrl`, `getRoomLocation`);
    `admin-legacy.css` (714 dòng) là bộ token thiết kế **hoàn toàn tách biệt** với DS v2
    (`--primary #6366F1` vs `--brand #6d5fe8`) — cố ý theo quyết định "AdminApp giữ nguyên", không
    phải lỗi; PWA gãy do `index.html` trỏ `/static/manifest.json` nhưng file thật nằm ở gốc
    `frontend/parent_app/` — chặn Web Push → chặn luôn mở camera vòng ngoài theo `CALL_SPEC.md` §5.1;
    2 luồng tạo đề song song (`components/ExamBuilder.jsx` đơn giản vs `ExamBuilderPanel` nội bộ
    `ExamListView.jsx` có upload PDF/OCR); 2 implementation Toast song song (`components/Toast.jsx`
    cho admin vs `ToastHost` inline trong `AppShell.jsx` cho phần còn lại).
  - Session này **KHÔNG sửa code, không commit, không chạy `sync.py`** (đúng yêu cầu gốc "chỉ khảo
    sát và lập tài liệu"). `UI_DESIGN_CONTEXT.md` và `ui-audit/screenshots/` khi đó là **untracked**
    (file docs nay đã track, ở `docs/UI_DESIGN_CONTEXT.md`).
  - **Next**: user đọc `docs/UI_DESIGN_CONTEXT.md` mục 7 (đánh giá) + mục 8 (5 câu hỏi cần chốt) → quyết
    định có xử lý Critical/High ngay không, hay để dành cho phase sau của Active Initiative. Codex
    CLI đang chờ ở phiên tương tác riêng (không thuộc Claude Code) — không cần thao tác gì thêm với
    nó, việc nó đang làm đã được hoàn tất ở đây.

- ✅ **RUNTIME TEST WEB `test_parent` ĐÃ CÓ DỮ LIỆU MẪU (2026-07-11, nhánh
  `redesign/parent-app`)**: seed `runtime/robot_bi.db` cho `test_family` + fixture Trang chủ
  giới hạn theo đúng username `test_parent`.
  - 2 hồ sơ bé · 10 sự kiện · 6 nhiệm vụ/50 sao · 5 hội thoại · 8 lượt làm đề · dữ liệu XP,
    huy hiệu, cảm xúc và báo cáo học 7 ngày; ID demo có tiền tố `demo:test_parent:` hoặc
    `demo_test_parent_` để nhận diện.
  - Backup trước seed: `/tmp/robot_bi_before_test_parent_seed_20260711T073702Z.db`.
  - FE Vite `http://localhost:5173`; BE API-only `https://127.0.0.1:8443`, TaskManager chạy với
    `tts_callback=None` nên không bật STT/TTS. Xác minh API data + health đều pass.
  - Trang chủ: thêm `DATA_TEST_PARENT` ánh xạ đúng Minh Anh/Gia Huy; `TrangChuPage` dùng
    `useAuth().user.username` để chỉ `test_parent` thấy mock đầy đủ, mọi tài khoản khác vẫn
    fail-closed về `DATA_EMPTY`. `HOME_MOCK_OK`; `npm run build` exit 0; Vite đã nạp module mới.
  - **Next**: user refresh Trang chủ để review; fixture này vẫn là mock có chủ đích — nối dữ liệu
    Trang chủ THẬT với đủ loading/empty/offline + per-child mapping là task sau nếu được yêu cầu.
    Khi test xong có thể dừng hai dev server. Baseline Python không hoàn tất trong sandbox do
    `sentence-transformers` cố truy cập Hugging Face; frontend build đã pass.

- 🔄 **NÂNG CẤP EFFICIENCY + SECURITY + SAFETY PROMPT — PHASE 1/5 XONG, CHƯA COMMIT
  (2026-07-11, Fable 5, nhánh `redesign/parent-app`)**: sáng kiến 5 phase chạy theo checkpoint,
  user duyệt từng phase, AI **không commit**, **không chạy `sync.py`**.
  - **PHASE 1 (code efficiency — docs only) ĐÃ ÁP**, user duyệt 2026-07-11:
    · `PROJECT.md`: thêm mục **Agent Working Rules** (7 điểm: explore trước khi code · trích nguồn
      convention · ưu tiên sửa file có sẵn · minimal diff · không giả định dependency · output
      test/build gọn · báo cáo thẳng) + 1 dòng trỏ Token Map trong AI Context Routing + whitelist
      `docs/CODE_REVIEW_STATE.md` trong File Creation Policy.
    · `SYSTEM_MAP.md`: thêm **mục 12 — Token Map** (11 loại task → file CẦN đọc / ĐỪNG đọc).
    · `docs/CODE_REVIEW_STATE.md` (**FILE MỚI**, user duyệt phương án A): phân vai Claude implement ↔
      Codex review diff theo rubric 4 câu + **§3 Quyết định treo** + sổ phát hiện (chưa có mục nào).
    · Kiểm kê tuổi 5–12 → 3–18: sửa `scripts/claude_ai_train_loop.py:87` và `docs/IDEA_BACKLOG.md`
      mục E (doc cũ ghi sai — code `_validate_age` đã là 3–18 từ V2).
  - ⚠ **Quyết định treo quan trọng** (`docs/CODE_REVIEW_STATE.md` §3.1): **KHÔNG** nới mặc định
    age-filter `5–12` → `3–18`. Đó là default khi **chưa biết tuổi bé** → phải **fail-closed về tầng
    lọc NGHIÊM NHẤT (bé nhất)**, không phải nới rộng ra teen. Xử lý ở PHASE 5.
  - **Next**: user chạy `python sync.py` (AI không chạy) → review `git diff` → duyệt sang **PHASE 2**
    (dựng `docs/SECURITY_GUIDELINES.md` + `docs/SECURITY_REDTEAM.md`).
    Thứ tự đã chốt: 1 → 5 (safety prompt) → 2 → 3 → 4.
  - Test: **775/775 PASS** (chạy bằng `.venv/bin/python`, xem GAP môi trường bên dưới).

- 🔄 **REDESIGN PARENT APP — PHA 1→4 XONG, CHƯA COMMIT (2026-07-10, Fable 5, nhánh
  `redesign/parent-app`)**: user yêu cầu chạy một mạch, không commit, tự review `git diff`.
  - **Pha 1** kiểm kê 25 file .md (20 `docs/` + 5 gốc): 20 GIỮ · 5 SỬA · 1 LƯU TRỮ · 0 GỘP.
    Mâu thuẫn duy nhất với khối quyết định = 8 chỗ ghi màu mắt Bi `[CHƯA QUYẾT]` (đã chốt trắng).
  - **Pha 2** docs: chốt màu mắt Bi trắng ở 5 file · chốt đủ 5 màu nhóm môn (`--subj-*`) ·
    thêm `--brand-soft` · sửa trạng thái Trang chủ RỖNG/MẤT MẠNG trong `UI_LAYOUT.md` ·
    thêm 6 nợ kỹ thuật vào `IDEA_BACKLOG.md` · `git mv docs/MASTER_PLAN.md docs/_archive/` +
    tạo `docs/_archive/README.md`. Codex review lần 1 (logic `CALL_SPEC.md`) — kết quả ở mục
    "Codex review" dưới.
  - **Pha 3** code: `styles.css` (một họ chữ, thang 14/16/20/40, token mới, focus ring đặc) ·
    `Icon.jsx` + `BiFace.jsx` (mới) · `AppShell.jsx` + `nav.js` (5 mục, icon-rail 76px, FAB pill,
    xoá panel, bảng "Thêm", bẫy tiêu điểm) · `TrangChuPage.jsx` viết lại (5 khối, 4 trạng thái) ·
    `mockData.js` 4 kịch bản khoá theo từng bé · `apiFetchResult` phân biệt lỗi mạng.
    `npm run build` exit 0. Codex review lần 2 xong, đã vá 8 nhóm vấn đề nghiêm trọng.
  - Next: **user review `git diff` nhánh `redesign/parent-app`** rồi tự quyết commit.
    Không có test Python nào chạy lại (đợt này chỉ docs + frontend); baseline đầu phiên
    **775/775 PASS** đã xác minh trước khi sửa.

## Codex review — hai lần chốt

### Lần 1 (cuối Pha 2) — logic phân quyền `docs/CALL_SPEC.md`

Codex đóng vai red-team, tìm **5 nhánh NGHIÊM TRỌNG** mở được camera/quyền gọi mà không đủ điều
kiện. **Cả 5 đã vá vào `CALL_SPEC.md`** (mỗi chỗ vá ghi rõ số hiệu phát hiện):

| # | Nhánh khai thác | Vá bằng |
|---|---|---|
| 1.1 | Ô `Loại` do phụ huynh **tự khai** quyết định vòng gọi → khai trẻ nhà khác là "người lớn" để né điều kiện "cần CẢ HAI phụ huynh" | §1.1: vòng gọi **suy ra từ nguồn đã xác minh**; `Loại` chỉ là nhãn hiển thị; không xác minh được ⇒ áp vòng chặt nhất |
| 2.1 | Link Zalo "dùng một lần" chỉ chặn tái dùng **sau** khi tiêu thụ — không chặn chuyển tiếp/đánh cắp **trước** lần dùng đầu | §4.1: link **không tự cấp quyền**, ràng buộc người nhận, tiêu thụ nguyên tử khi đổi, 1 link/liên hệ, gỡ quyền ⇒ thu hồi link, link luôn bắt đầu ở **tiếng-không-hình** |
| 3.1 | `Gọi` mở "hai chiều đầy đủ" **ngay khi bấm**, không đổ chuông → bé không được chọn | §6.1: `Gọi` = đổ chuông → bé chọn nghe; tách `Xem`/`Nói` (quyền giám hộ) khỏi `Gọi` (cuộc gọi); Giám sát chỉ `owner`/`parent`, kiểm ở server |
| 5.1 | Ràng buộc "chưa có Web Push ⇒ chưa mở camera" **chỉ phủ vòng ngoài**; vòng **bé ↔ bé** mở camera cho gia đình khác mà không chịu ràng buộc | §5.1: ràng buộc phủ **mọi vòng cần duyệt**; "push đã có" định nghĩa **theo từng gia đình**, không phải cờ hạ tầng |
| 6.1 | Lời nhắn thoại bậc 1 "Bi phát cho bé" — đưa tiếng người ngoài tới bé **không có bước bé nhận lời** | §3 điểm 3 + §7: lời nhắn là **thư**, Bi báo có thư, **bé bấm mới nghe** |

Vá kèm cho các phát hiện NHẸ có cùng gốc: predicate AND kiểm tra liên tục (§3.1) · biên "vòng
trong" (§1.2) · bé kết thúc được cuộc gọi (§3 điểm 4) · ba đồng hồ đóng **cả phiên** không chỉ mic
(§6.2) · nhịp tim gắn `talk_session_id` · hạ bậc 20s không bỏ qua "cần-phụ-huynh-có-mặt" · nâng bậc
muộn phải xác thực lại · luật đánh thức Bi (§9.5: mở màn Giám sát **không** đánh thức, cuộc gọi đến
**không** đánh thức, "Bi ơi đi ngủ" **huỷ** mọi media grant).
Chốt thêm: `Cần-phụ-huynh-có-mặt` **mặc định BẬT** (rời khỏi danh sách `[CHƯA QUYẾT]`).

### Lần 2 (cuối Pha 3) — code frontend

**Đã tự sửa (8 nhóm)**: container **1200px cố định** (bỏ thang nới 1360/1520 — ở 1920px cột `1fr`
phình 429px) · bộ chọn người học giờ **đổi thật nội dung** (`mockData` khoá theo bé) · offline chỉ
làm mờ **dữ liệu**, lối tắt giữ nguyên độ đậm và bấm được · nút "Thử lại" có hành vi thật ·
khoảng cách tương phản (bỏ nhịp đều 12px trong nhóm; màn rỗng 8px trong nhóm / 40px giữa nhóm) ·
focus ring **brand đặc** (bản 45% chỉ ~1.8–2.1:1, dưới ngưỡng 3:1) · hai hộp thoại có **bẫy tiêu
điểm + trả tiêu điểm** · `--faint` không còn làm màu chữ.
`api.js`: sau refresh token thành công, retry `404/500/402` **không còn logout oan** (chỉ 401 lần
hai mới là hết phiên); 402 khi retry **có** bắn `bi:quota`; lỗi parse phân biệt theo `content-type`
(`json` hỏng ⇒ `network`, HTML/text ⇒ `http`); `_lastOkAt` khoá theo `method:path`, chặn trần 200
entry, **xoá khi logout** (tránh rò giờ chốt dữ liệu sang gia đình đăng nhập kế tiếp).

**Bác bỏ, có lý do** (Codex gắn NGHIÊM TRỌNG nhưng mâu thuẫn với chính quyết định đã khoá):
- *"Trạng thái đang tải có 0 phần tử cỡ 40px"* → `docs/UI_LAYOUT.md` §1d quy định đang-tải dùng
  **khung xương giữ chỗ 48px**, không có chữ. Đúng thiết kế.
- *"`wave.png` ở màn rỗng có ≥3 sắc bão hoà"* → quyết định chốt bắt buộc vẽ **Bi minh hoạ cỡ lớn ở
  đúng màn rỗng**; và điều kiện dừng #5 đo trên trạng thái **có-việc-cần-làm** (nhiều màu nhất),
  nơi chỉ có 1 sắc bão hoà.
- *"Hardcode `DATA_EMPTY`, nút Cho phép/Từ chối không handler"* → Pha 3 là **mock-only** theo
  Scope; backend tính năng Gọi chưa tồn tại (`CALL_SPEC` là spec, chưa code).
- *"Khe 2 cột 24px sai dải khoảng cách"* → 24px là số **đã chốt** trong khối quyết định.
- *"`opacity .4` không đạt AA"* → **đúng, nhưng là xung đột nội tại của quyết định** (`.4` vs điều
  kiện dừng #6). Giữ `.4` theo chữ, ghi `[CHƯA QUYẾT]` ở `docs/UI_LAYOUT.md` §6 kèm số đo và giá
  trị `.6` là mức đạt AA. **Cần user chốt.**

**NHẸ — ghi nhận, KHÔNG sửa** (theo yêu cầu): `BiFace` không chặn khoá kế thừa từ `Object.prototype`
(vd `state="constructor"`) · `styles.css` không reset thang `--text-*` mặc định của Tailwind nên luật
"4 mức" chưa được cưỡng chế toàn app · chữ "Baloo 2" còn trong **comment** của `styles.css`,
`KhamPhaPage.jsx`, `hoctap/shared.jsx` (code đã đúng, comment cũ) · `void DATA_*` che cảnh báo lint.

## Trạng thái hệ thống

- ⚠ **MÔI TRƯỜNG (máy Ubuntu hiện tại, xác minh 2026-07-11)**: lệnh `python` **KHÔNG có trên PATH**,
  và `/usr/bin/python3` **THIẾU toàn bộ dependency** (`dotenv`, `chromadb`, `fastapi`, `edge_tts`,
  `sounddevice`, `cv2`, `pygame`). Suite chỉ chạy được bằng **`.venv/bin/python tests/run_tests.py`**.
  Chạy bằng `python3` trần sẽ crash ở Group 4 (`ModuleNotFoundError: chromadb`) và **trông giống
  regression nhưng không phải**. (`PROJECT.md` vẫn ghi lệnh chuẩn là `python tests/run_tests.py` —
  đúng cho máy Windows gốc; trên máy này phải dùng `.venv`.)
- Backend **Phase 3** (BE Alignment, 6 cụm A–F) đã thi công xong — `docs/PLAN_BACKEND_PHASE3.md`;
  điểm còn mở duy nhất là adapter cổng thanh toán (chờ tài khoản merchant).
- Nhánh làm việc: `redesign/parent-app` (tách từ `fix/dau-tieng-viet` @ `634dbb6`).
- Test: đầu phiên **775/775 PASS**; cuối phiên **774/775** — cái fail duy nhất là
  `stress: safety filter pass tat ca`, test gọi **API LLM thật** với ngưỡng `n_unsafe <= 1`
  (chính comment trong test ghi "cho phep toi da 1 block do nondeterminism cua real API").
  Đợt này **không chạm file `.py` nào**, nên đây là flaky đã biết, không phải regression.
- Frontend build: `npm run build` trong `frontend/parent_app` — exit 0.
- Backend chạy rời khi cần test UI: uvicorn 8443 (ssl) + Vite 5173. Family test `robotbi_test`;
  tài khoản rỗng `taikhoan_rong` trong family `empty_family`.
- Nhánh chưa merge còn treo: `fix/dau-tieng-viet` (dấu tiếng Việt tầng dữ liệu — chờ user review),
  `ui/trang-chu-v2` (mock cũ, đã bị bản Pha 3 thay thế), `docs/dong-bo-thiet-ke` (đã commit).

## Quyết định đã khoá

Nguồn chi tiết: `docs/DESIGN_SPEC.md` · `docs/UI_LAYOUT.md` · `docs/CALL_SPEC.md`.

1. **Ba trục độc lập**: trình độ nội dung theo NGƯỜI HỌC (3–18) · role `child`/`member`/`owner`
   (`member` ≠ parent: không Giám sát, không Nhật ký người khác, không sửa `child_can_*`) ·
   mood `playful`/`gọn` theo NGƯỜI XEM (người học ≤10 → playful, ≥11 → gọn, phụ huynh ghi đè).
   Bộ chọn người học chỉ hiện khi người xem có >1 người học.
2. **Lưới**: BỎ CẢ `auto-fill` LẪN `auto-fit` — cột tường minh 1/2/3/4 (<768 / 768–1023 /
   1024–1439 / ≥1440); thẻ ≤380px; khe cố định 16px; **dư ra lề ngoài**, không vào thẻ/khe;
   `grid-auto-rows:1fr`; container 1200px. **Thẻ là NGOẠI LỆ** (chỉ khi bấm được / vật rời sắp
   xếp lại được / nổi trên nội dung). Khoảng cách phải TƯƠNG PHẢN: trong nhóm 4–8px, giữa nhóm
   32–48px.
3. **Chữ**: MỘT họ Be Vietnam Pro (`--font-display: var(--font-body)`, bỏ Baloo 2); thang
   14/16/20/40, tối đa 4 mức/màn; **đúng 1 phần tử cỡ 40 mỗi màn**; line-height 40→**1.2 (sàn
   cứng — dấu tiếng Việt `ế ữ ộ ằ` chồng cao)** · 20→1.4 · 16→1.6 · 14→1.5; `tabular-nums`;
   nhãn KPI 2 dòng `min-height` cố định.
4. **Màu**: `--brand #6D5FE8` = sắc bão hoà DUY NHẤT. `--err` chỉ cho nút DỪNG + cảnh báo an
   toàn. Trang chủ ≤2 sắc bão hoà. 5 màu nhóm môn (`--subj-*`) chỉ sống trong khu Học tập, làm
   nền pastel + glyph, **KHÔNG BAO GIỜ làm màu chữ** (teal trên trắng chỉ 3.4:1 < AA 4.5:1).
   `--shadow-clay` chỉ ở mood playful.
5. **Mascot Bi**: mặt = màn VUÔNG 1:1, chỉ đôi mắt (3 tham số: cao/cong/nghiêng), 5 trạng thái
   `ngu|thuc|nghe|vui|buon`; không miệng/ăng-ten/thân/vòng tròn. **Mắt TRẮNG `#FFFFFF`** trên
   nền tối (`--bi-face: var(--ink)`) — **chốt 2026-07-10**. Màn tối = Bi ngủ = camera không chạy;
   KHÔNG LED riêng. Avatar 32px mọi nơi kể cả cạnh cảnh báo; Bi lớn ăn mừng thì KHÔNG. Ảnh robot
   đầy đủ (tay chân, ăng-ten) GIỮ LẠI, chỉ dùng ở empty state / onboarding / ăn mừng.
   Logo = mặt Bi tối giản. Animation chỉ `transform`+`opacity`, bọc `prefers-reduced-motion`.
6. **Icon**: Lucide outline duy nhất, stroke 1.5 (20–24px) / 1.75 (16–18px), cỡ = chữ + 4,
   `currentColor`; active = viên nền + nhãn đậm (KHÔNG `-filled`); nav: `house` · SVG mặt Bi ·
   `book-open` · `trending-up` · `menu`; DỪNG không icon (bát giác + chữ); **một component
   `<Icon>` duy nhất**, không component nào gọi `lucide-react` trực tiếp. Emoji rời tầng dữ liệu
   (backlog), giữ trong nội dung bài học.
7. **Điều hướng**: bottom-nav <768 · **icon-rail 76px** 768–1439 · sidebar đầy ≥1440. Nav rút
   còn **5 mục**: Trang chủ · **Giám sát** (giữ nguyên tên) · Học tập · Theo dõi · Thêm.
   8 mục còn lại dồn vào "Thêm" (1 cột 560px canh giữa, **Nhật ký nằm ĐẦU**).
   **Không xoá route, không xoá component màn nào.**
8. **Trợ lý Bi**: FAB pill MỌI breakpoint; **XOÁ panel cố định "Hỏi Bi về hôm nay"**;
   màn Giám sát FAB góc TRÁI (xa nút DỪNG); bé đang làm bài → **GỠ KHỎI DOM** (không phải
   `display:none`); nộp xong → nhãn "Hỏi Bi cách giải". *(Bi giúp HỌC, không giúp QUA BÀI.)*
9. **Trang chủ** (khuôn chung: câu 40 → thứ đang sống → việc làm được → danh sách hàng → FAB):
   dải "việc cần làm" (chỗ DUY NHẤT dùng màu bão hoà) → hero avatar 32px + MỘT CÂU tiếng Việt
   cỡ 40 + câu phụ 20 → **3 chỉ số TRẦN không thẻ** → 2 cột `2fr/1fr` gap 24 → FAB pill.
   Bốn trạng thái: `DATA_ACTION` · `DATA_FULL` (màn ngắn lại, không gì thế chỗ) ·
   `DATA_EMPTY` (**KHÔNG hiện `0`**, Bi minh hoạ lớn duy nhất ở đây) ·
   `DATA_OFFLINE` (**số cũ mờ `.4` + ghi giờ + [Thử lại]; TUYỆT ĐỐI không đổi thành "chưa có
   dữ liệu"** — phụ huynh sẽ tưởng con đang ngủ trong khi robot mất điện).
10. **Gọi + camera** (`docs/CALL_SPEC.md`): 3 vòng; mỗi liên hệ = bản ghi quyền; **mọi ô mặc
    định TẮT (fail-closed)**; gỡ quyền = cắt cuộc gọi ngay; **bé LUÔN có quyền không nghe**;
    "Danh bạ của bé" ≠ "Bạn bè", không sinh tự động; Web Push/PWA trước khi mở camera vòng ngoài;
    **20s không ai duyệt → HẠ BẬC tiếng-không-hình, KHÔNG phải mở khoá**; 3 chế độ Xem/Nói/Gọi
    (mỗi nút mở thêm một chiều); mic 3 đồng hồ (30s im lặng · 10s nhịp tim · rời màn);
    camera 3 trạng thái Ngủ/Thức/Bố-mẹ-xem (**"Bố mẹ xem" cố ý giống hệt "Thức"** — không có
    trạng thái nào để làm giả thì không có sự yên tâm nào để đánh cắp); "Bi ơi đi ngủ" không
    cần xin phép; Album của Bi lưu PC tại nhà, bé xem được; 3 bậc (lời nhắn thoại → tiếng 2
    chiều chờ firmware → video chờ Robot Display + TURN).
11. **Luật "thiết kế trước, dữ liệu sau"**: mọi hàm/component nhận `child_id` + `source` ngay
    cả khi hôm nay là hằng số. **Không con số nào được hiện ra mà thiếu nguồn**, trừ khi có ghi
    chú trung thực ngay dưới. Ghi nợ bằng `// TODO(child_id)`.

## Bảy điều kiện dừng (nghiệm thu UI — thay "khi thấy đẹp")

1. Không thẻ nào rộng quá 380px, ở mọi bề rộng.
2. Khe giữa thẻ luôn đúng 16px, ở mọi bề rộng.
3. Mọi thẻ cùng hàng cùng chiều cao; hàng cuối không lẻ một thẻ.
4. Mỗi màn đúng một phần tử ở cỡ chữ 40px.
5. Trang chủ không quá 2 sắc màu bão hoà.
6. Qua WCAG AA (đo bằng công cụ, không bằng mắt).
7. Không vỡ ở 375 / 768 / 1024 / 1366×768 / 1920.

## Đã lật quyết định cũ

| Quyết định cũ (nguồn) | Bị lật thành |
|---|---|
| Hai họ chữ display+body (DESIGN_SPEC/SYSTEM cũ, chốt 07-05) | MỘT họ Be Vietnam Pro; thang 14/16/20/40 |
| "Giữ Toán & KHTN = tím theo code" (user quyết 2026-07-07) | Toán–KHTN `#0D9488`; màu nhóm chỉ trong Học tập, pastel+glyph |
| Lưới `repeat(auto-fill, minmax(220px,1fr))` (DESIGN_SPEC cũ mục 5) | BỎ cả auto-fill/auto-fit — cột tường minh 1/2/3/4, thẻ ≤380, khe 16 |
| Sidebar đầy 768→1024 + khung chat Bi ghim cạnh phải từ xl | icon-rail 76px 768–1439, sidebar ≥1440, Bi = FAB pill mọi breakpoint |
| "Ẩn hoàn toàn" chat Bi khi làm bài | GỠ KHỎI DOM (không phải ẩn CSS) |
| Icon môn 3D (3dicons CC0) + mascot vector khớp thân robot | Không mua 3D; glyph Lucide trên ô pastel; mascot = mặt vuông chỉ mắt |
| Giám sát "camera là hero" + Trang chủ 4 chỉ số thẻ + Học tập lưới môn | 2 ô sống cùng cỡ · 3 chỉ số trần không thẻ · master-detail cùng route |
| Mood gán theo màn (Học tập/Khám phá = mood bé) | Mood theo NGƯỜI XEM (tuổi người học + phụ huynh ghi đè) |
| Màn ILI9488 3.5" 480×320 + ST7796 4.0" (3:2) | Màn VUÔNG 1:1, model [CHƯA QUYẾT] |
| "Privacy LED bắt buộc" cho camera V2 (HARDWARE_FULL_PLAN Phụ lục A) | KHÔNG LED riêng — màn hình là đèn báo |
| Đỏ cho "cần cải thiện"/band mastery <60 | Đỏ chỉ cho DỪNG + cảnh báo an toàn; màu band <60 [CHƯA QUYẾT] |
| MASTER_PLAN "LOCKED, không tạo plan mới" | Snapshot lịch sử → đã lưu trữ `docs/_archive/` |
| Freeze Learning contract (PLAN_BACKEND_V1 §6.7) | ĐÃ MỞ cho các cụm Active Initiative |
| **Màu mắt Bi `[CHƯA QUYẾT]`** (8 chỗ trong 5 file, 2026-07-09) | **TRẮNG `#FFFFFF`** trên nền mặt tối — chốt 2026-07-10 |
| **Màu 4 nhóm môn ngoài Toán–KHTN `[CHƯA QUYẾT]`** | Chốt đủ 5: `--subj-ngonngu/-toankh/-xahoi/-nangkhieu/-kynang` |
| Trang chủ RỖNG "3 chỉ số hiện `0`, không Bi cỡ lớn" (UI_LAYOUT 1d cũ) | Chỉ số **biến mất hoàn toàn**; đây là chỗ DUY NHẤT vẽ Bi minh hoạ lớn |
| Container thang nới `1200/1360/1520` (DESIGN_SPEC, chốt 07-07) | **1200px cố định** — dư bề rộng ra lề ngoài; thang nới làm cột `1fr` vượt trần 380px ở 1920px |
| `Cần-phụ-huynh-có-mặt` mặc định `[CHƯA QUYẾT]` (CALL_SPEC §2.1) | **Mặc định BẬT** — fail-closed nghĩa là mặc định về phía ĐÓNG |
| Vòng gọi quyết định bởi ô `Loại` người dùng chọn (CALL_SPEC §2.1) | Suy ra từ **nguồn đã xác minh**; `Loại` chỉ là nhãn hiển thị |
| "Chưa có push ⇒ chưa mở camera **vòng ngoài**" (CALL_SPEC §5.1) | Phủ **mọi vòng cần duyệt** (vòng ngoài + bé ↔ bé) |
| `Gọi` = "hai chiều đầy đủ" ngay khi bấm (CALL_SPEC §6.1) | `Gọi` phải **đổ chuông**, bé chọn nghe, bé kết thúc được |
| Lời nhắn thoại: "Bi phát cho bé" (CALL_SPEC §7) | Bi **báo có lời nhắn**, bé bấm mới nghe |

## File đã lưu trữ (`git mv` → `docs/_archive/`, KHÔNG xoá)

| File | Lý do | Thay bởi |
|---|---|---|
| `docs/MASTER_PLAN.md` | Tự khai snapshot lịch sử ở dòng 2; số liệu dừng ở 2026-05-19 | `PROJECT.md` Active Initiative + `PLAN_BACKEND_V1/PHASE3` + `HARDWARE_FULL_PLAN` v2.1 |
| `docs/DESIGN_BRIEF.md` (2026-07-22) | Mục 7 mâu thuẫn `DESIGN_SPEC.md` ở 3 điểm, kiểm chứng bằng `styles.css`: 4/5 màu nhóm môn sai · thang container 1200/1360/1520 đã bỏ · band mastery <60 ghi `[CHƯA QUYẾT]` trong khi đã chốt `var(--muted)`. Mục 8 đã gộp vào `DESIGN_SPEC.md` | `DESIGN_SPEC.md` + `UI_LAYOUT.md` + `CALL_SPEC.md` |
| `docs/BAO_CAO_DAU_TIENG_VIET.md` (2026-07-22) | Báo cáo audit theo thời điểm; nội dung còn hiệu lực đã nâng lên tài liệu sống trước khi lưu trữ. Giữ file vì còn bản đề xuất có dấu từng dòng + phụ lục 562 giá trị DB thô | `PROJECT.md` §Protected Fixes + `CODE_REVIEW_STATE.md` §3.6–3.7 |

Lý do đầy đủ + quy ước thư mục: `docs/_archive/README.md`.
(13 file + 8 PNG khác đã bị `git rm` trong phiên 2026-07-10 trước đó theo xác nhận user —
danh sách nằm trong commit `b0cea15`; khôi phục từ lịch sử git.)

## Nợ kỹ thuật đã ghi nhận (chỉ GHI, chưa sửa)

1. `flashcard_renderer.py` / `flashcard_engine.py` **không ghi vào `learning_progress`** —
   ba hệ học không nói chuyện với nhau. Bé học 40 thẻ trên robot → Trang chủ hiện `0`.
2. Bảng **streak khoá theo `family_id`, thiếu `child_id`** → nhà nhiều bé dùng chung streak.
   ⚠ Riêng `learning_progress` **ĐÃ per-child** từ slice A (`0d647de`) — prompt cũ ghi "cả hai
   chưa có `child_id`" là sai một nửa, đã xác minh code.
3. `/api/mom/start` đặt `_mom_talking=True`, chỉ `/api/mom/stop` gỡ → máy phụ huynh sập thì Bi
   câm vĩnh viễn. Thiết kế trả nợ = **đồng hồ nhịp tim 10s** (`CALL_SPEC.md` §6.2).
4. `manifest.json` lỗi syntax + `favicon.ico` 404 → **PWA hỏng ⇒ Web Push không chạy ⇒ chưa
   được mở quyền camera cho vòng ngoài** (ràng buộc cứng `CALL_SPEC.md` §5.1).
5. 12 file JSON trong `resources/` còn CRLF, repo còn lại LF, không có `.gitattributes` — PR riêng.
6. `language_tutor.py` dict `_VI_EN`: chiều Anh→Việt trả thẳng giá trị không dấu ra UI
   (`"cat"` → `"con meo"`). Cần tách "khoá so khớp" khỏi "dạng hiển thị".
   ⚠ **KHÔNG đụng** `vi_normalize.py` / `emotion_analyzer.py` / `homework_classifier.py` /
   `pronunciation_checker.py` — bảng từ khoá không dấu ở đó là **thiết kế đúng**.
7. Emoji còn ở tầng dữ liệu (`MODULE_META` / `learning_items` / `LESSONS` cột `emoji`).
8. PWA service worker chưa đăng ký · WebRTC 1 chiều · `VideoCallManager` in-memory, contact chỉ
   có `name` · ticket store WebSocket in-memory đơn tiến trình.
9. 7 lệch FE↔BE trong `docs/BAO_CAO_DONG_BO_API.md` (cry realtime + `is_homework` trước).
10. Role `member` chưa có trong `_KNOWN_FAMILY_ROLES` (`auth.py`) — mới chỉ ghi trong
    `API_CONTRACT.md` §2.

## Chốt thêm 2026-07-10 (đợt 2 — user duyệt)

1. **Bảng "Thêm"**: Nhật ký đứng ĐẦU (màn duy nhất phụ huynh mở hằng ngày); 4 nhóm phân tách bằng
   **khoảng cách 48px**, không bằng khung/viền. Tên 4 nhóm chốt trong `nav.js` + `UI_LAYOUT.md` §5a.
2. **Band mastery `<60%` = `var(--muted)`**, KHÔNG phải `--err`. Điểm thấp không phải lỗi — cùng lý
   do streak có "ngày băng": sản phẩm này **không trừng phạt**.
3. **Lời nhắn thoại**: "Bi báo có thư, bé bấm mới nghe" áp cho **MỌI VÒNG, kể cả mẹ**. Không ngoại
   lệ cho người nhà. Bé từ chối thì thư ở lại hộp thư. `CALL_SPEC.md` §3 điểm 3 + §7.
4. **`Cần-phụ-huynh-có-mặt` mặc định BẬT** — giữ nguyên, đã duyệt.
5. **`--bi-face` KHÔNG đảo theo theme** (`DESIGN_SPEC.md` §14.1): mặt Bi luôn tối ở cả light lẫn
   dark; `--bi-eye` luôn trắng. Nó là ảnh của một *thiết bị*, không phải bề mặt UI.
   Code: `--bi-face: #1e1e2e` cứng trong `:root`, cố ý **vắng mặt** trong khối `.dark`.
6. **Luật chữ đổi thành "KHÔNG QUÁ MỘT phần tử cỡ 40 mỗi màn"** (trước: "đúng MỘT"). Trạng thái
   đang tải có 0 phần tử cỡ 40 và đó là hợp lệ.
7. **Trang chủ có 5 trạng thái nghiệp vụ**: thêm **cảnh-báo-an-toàn** (`DATA_ALERT`) — chỗ DUY NHẤT
   trên Trang chủ được dùng `--err` (nền `-soft` + glyph/viền `--err` + chữ `--ink`, theo LUẬT AA).
8. **Bỏ `opacity: .4`** cho số liệu cũ ở trạng thái MẤT MẠNG → hạ **màu** `--ink` → `--muted`
   (4.7:1, đạt AA). Xung đột "opacity .4 vs WCAG AA" **đã đóng**, không còn ngoại lệ nào cho
   điều kiện dừng #6.

## Các [CHƯA QUYẾT] đang mở

- `--subj-*-soft` và `--brand-soft` cho dark mode (user cần xem khối `.dark` trước).
- Model màn TFT vuông 1:1 (quyết định mua hàng #3, `HARDWARE_FULL_PLAN.md` §7.2).
- Giữ hay bỏ 3 LED **kỹ thuật** giấu trong vỏ (nguồn/motor-armed/WiFi) — không liên quan quyết
  định "không LED tín hiệu với người dùng" (đã chốt).
- Vị trí Sổ lỗi + Mastery trong trang môn.
- Dữ liệu mẫu onboarding cho tài khoản mới.
- Hai câu hỏi thi công đã chuyển sang `docs/IDEA_BACKLOG.md` (cơ chế chống "hàng cuối lẻ 1 thẻ" ·
  tỉ lệ ruột ô camera) — chốt khi dựng đúng bề mặt của chúng.
- ✅ **Nợ đồng bộ docs — ĐÃ ĐÓNG (2026-07-22)**: `DESIGN_BRIEF.md` (dòng ~419–420 liệt kê "màu band
  mastery <60" là `[CHƯA QUYẾT]` trong khi đã chốt `var(--muted)`) đã chuyển
  `docs/_archive/DESIGN_BRIEF.md` cùng 2 mâu thuẫn khác của mục 7. Nguồn sự thật còn lại:
  `docs/DESIGN_SPEC.md`.
- Nhóm `[CHƯA QUYẾT]` của `CALL_SPEC.md` §12 (ảnh liên hệ bắt buộc?, mặc định
  "cần-phụ-huynh-có-mặt", bố cục form/thông báo, TTL link Zalo, TURN provider, trường Nhật ký).

## Việc tiếp theo

1. **User review `git diff` nhánh `redesign/parent-app`** → quyết commit (AI không commit hộ).
2. Nghiệm thu 7 điều kiện dừng bằng công cụ thật (đo `getBoundingClientRect()` + contrast
   checker ở 375 / 768 / 1024 / 1366×768 / 1920) — Pha 3 mới chỉ dựng, chưa đo.
3. Áp khuôn mới cho 4 màn còn lại (Giám sát, Học tập, Theo dõi, Thêm) theo `docs/UI_LAYOUT.md`.
4. Vá 7 lệch FE↔BE + thêm role `member` vào `_KNOWN_FAMILY_ROLES`.
5. Việc docs còn lại: PRODUCT_PRINCIPLES nguyên tắc 6 "không rời khỏi nhà" ↔ TURN server (cần
   viết lại có phê duyệt); STATUS_MAP §2 trỏ file đã xoá; ARCHITECTURE.md (router thiếu 9/26,
   mục auth cũ); BACKLOG_Robot_Bi_v2 sync trạng thái; PERSONA thêm lớp tuổi 3–18;
   WAKEWORD_GUIDE sửa tool path sang `scripts/`.
6. ⚠ Cần user xác nhận riêng: **PROJECT.md ghi "5-provider chain" nhưng code là 6 provider**
   (DeepSeek thứ 6 — `src/ai/ai_engine.py:23`). `build_notebooklm.py` trỏ `docs/ROADMAP.md` +
   SRS v1 (đã xoá) — script stale. `infra/systemd/claude-ai-train-loop.service.example` mồ côi.
