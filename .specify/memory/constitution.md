<!--
Sync Impact Report
Version change: (none, initial) → 1.0.0
Modified principles: n/a (initial ratification)
Added sections:
  - Core Principles (I–VI)
  - Ràng Buộc Tham Chiếu Thiết Kế
  - Governance
Removed sections: none
Templates requiring updates:
  - .specify/templates/*.md — N/A, không tồn tại trong repo này. Dự án dùng Spec Kit
    "embedded templates" trực tiếp trong .claude/skills/speckit-*/SKILL.md (không dùng
    specify CLI scaffold) — đúng như PROJECT.md đã ghi: "Spec Kit skills live in
    .claude/skills/speckit-*/ (embedded templates, not the specify CLI)". Đã xác nhận:
    không có .specify/templates/, không có .specify/extensions.yml trong repo.
  - PROJECT.md Current Stack — ⚠ pending. KHÔNG tự sửa trong lệnh này (Tailwind CSS v4 mới
    là WIP chưa merge). Đề xuất: khi đợt redesign này hoàn tất + commit, thêm 1 dòng Tailwind
    CSS v4 vào bảng "Current Stack" của PROJECT.md rồi chạy sync.py, theo đúng chính sách
    "chỉ update khi capability thật sự đổi".
  - SYSTEM_MAP.md — ⚠ pending, cùng lý do (chưa merge nên chưa phải "current").
Follow-up TODOs:
  - TODO(REFERENCE_MOCKUPS): `frontend/parent_app/reference-mockups/` đang RỖNG (0/12 ảnh)
    tại thời điểm ratify. Phải bổ sung đủ ảnh trước khi /speckit-plan hoặc /speckit-implement
    cần dùng chúng làm chuẩn đối chiếu.
  - Đã xác nhận `src/assets/robot/` (9 PNG: logo/wave/trophy/flag/desk/room/pin/reading/writing)
    và Tailwind v4 (`@tailwindcss/vite` + `tailwindcss` trong package.json, `@import "tailwindcss"`
    + `@theme` với `--color-brand-500: #6D5FE8` trong styles.css) đã có sẵn trong working tree
    (uncommitted) — khớp đúng mô tả của user, không phải giả định.
-->

# Robot Bi Parent App — Hiến Pháp Đợt Redesign Giao Diện

> Phạm vi: CHỈ áp dụng cho công việc redesign giao diện Parent App (`frontend/parent_app/`) thực
> hiện dưới Spec Kit. Đây KHÔNG phải hiến pháp thay thế `PROJECT.md`. Theo "Source Of Truth
> Hierarchy" của `PROJECT.md` (1. PROJECT.md → 2. .claude/handoff.md → 3. Spec Kit spec/plan/tasks
> đang active → ...), tài liệu này nằm ở bậc 3. Bất kỳ điều khoản nào bên dưới mâu thuẫn với
> Protected Fixes, child safety/privacy, hoặc bất kỳ rule nào khác trong `PROJECT.md` đều VÔ HIỆU —
> `PROJECT.md` luôn thắng.

## Core Principles

### I. Frontend-Only — Không Đụng Backend Integration

Đợt redesign này CHỈ được sửa lớp trình bày (JSX markup/layout/className, CSS). KHÔNG được viết
lại, đổi chữ ký hàm, đổi endpoint, hay đổi hành vi của bất kỳ hàm nào trong `src/services/api.js`.
Mọi lời gọi hiện có từ page/component tới các hàm trong `api.js` PHẢI giữ nguyên signature và
call-site behavior.

**Lý do**: đây là đợt đẹp giao diện, không phải đợt đổi kiến trúc dữ liệu — tách rời để giảm rủi ro
hồi quy trên các luồng dữ liệu thật (session, WebSocket, exam, family...) vốn đã được test kỹ qua
spec 006/007.

### II. Điều Hướng: `activeTab` State — Không Thêm react-router

`App.jsx` tiếp tục điều hướng bằng `activeTab` state như hiện tại. KHÔNG được thêm `react-router`
hay bất kỳ cơ chế route-based nào khác để thay thế nó trong đợt này.

**Lý do**: đổi cơ chế điều hướng là thay đổi kiến trúc, ngoài phạm vi "redesign giao diện". Giữ
`activeTab` để state/prop-drilling hiện có (bao gồm lọc tab theo `allowedTabs`/role từ spec 006 US7)
tiếp tục hoạt động đúng mà không cần viết lại logic phân quyền.

### III. Dữ Liệu Thật Không Bị Đụng

Mọi `useEffect`/`useState` xử lý dữ liệu thật (session, WebSocket, `childProfiles`, v.v.) PHẢI giữ
nguyên logic fetch/subscribe/update. Được đổi CÁCH hiển thị dữ liệu (JSX/CSS), nhưng KHÔNG được mock,
xoá, hoãn tải, hay đổi thứ tự side-effect theo cách làm sai lệch dữ liệu hiển thị.

**Lý do**: PROJECT.md ghi rõ Parent App hiện đã bỏ mock fallback, dùng dữ liệu thật — đợt redesign
không được thụt lùi việc này.

### IV. Viết Lại Hoàn Toàn Phần Trình Bày — Không Patch Vá

Trong `src/pages/*.jsx` và `src/components/*.jsx`, phần JSX/markup/layout/className được phép (và
nên) viết lại HOÀN TOÀN theo thiết kế mới thay vì patch từng đoạn nhỏ trên cấu trúc UI cũ — miễn giữ
đúng Nguyên tắc I-III (không đụng logic gọi API, điều hướng, và data wiring bên trong file).

**Lý do**: patch vá trên cấu trúc UI đã tích luỹ qua spec 006/007 R1-R3 dễ tạo giao diện chắp vá,
không nhất quán; viết lại sạch theo `reference-mockups/` cho kết quả đồng bộ hơn.

### V. Tailwind CSS v4 Là Lớp Style Chuẩn

`src/styles.css` dùng Tailwind CSS v4 (`@import "tailwindcss"` + khối `@theme`) — KHÔNG dùng
`tailwind.config.js` (không cần thiết với Tailwind v4 mặc định). Token màu/spacing MỚI khai báo
trong `@theme`; hạn chế thêm CSS thuần ngoài `@theme`/utility trừ khi Tailwind utility không đáp
ứng được. Màu chủ đạo: tím `#6D5FE8` (`--color-brand-500`).

**Lý do**: đồng bộ 1 hệ styling duy nhất cho cả đợt redesign, tránh trộn CSS thuần cũ (biến
`--primary`/`--radius-lg`... từ spec 006/007) với Tailwind utility mới gây xung đột token.

### VI. Kỷ Luật Asset & Icon

Chỉ dùng đúng 9 file PNG nền trong suốt có sẵn trong `src/assets/robot/` (`logo`, `wave`, `trophy`,
`flag`, `desk`, `room`, `pin`, `reading`, `writing`) cho hình ảnh robot Bi — KHÔNG tự vẽ/tạo icon
robot mới. Icon giao diện thông thường (không phải robot Bi) dùng `lucide-react`.

**Lý do**: giữ nhất quán bộ nhận diện robot Bi đã duyệt, tránh mỗi trang một kiểu icon khác nhau;
`lucide-react` cho icon UI chung để đồng bộ stroke-width/style toàn app.

## Ràng Buộc Tham Chiếu Thiết Kế

- Thiết kế mới PHẢI đối chiếu 12 ảnh mockup trong `reference-mockups/`. Thư mục này tại thời điểm
  ratify đang RỖNG (xem TODO trong Sync Impact Report) — PHẢI có đủ ảnh trước khi bắt đầu
  `/speckit-plan` hoặc `/speckit-implement` dùng chúng làm chuẩn.
- UI design skill routing áp dụng theo `PROJECT.md` hiện hành: `ui-ux-pro-max` là nền cho tính đúng
  (accessibility, touch target, responsive, stack-specific correctness); `taste-skill` dùng bổ sung
  ở bất kỳ surface nào khi phù hợp (không còn giới hạn chỉ landing/marketing kể từ 2026-07-01) — xem
  mục "UI design skills routing" trong `PROJECT.md`.

## Governance

- Tài liệu này là hiến pháp SCOPE-HẸP cho đợt redesign giao diện Parent App dưới Spec Kit, KHÔNG
  thay thế hay đứng trên `PROJECT.md`. Khi có mâu thuẫn: `PROJECT.md` → `.claude/handoff.md` → tài
  liệu này, đúng "Source Of Truth Hierarchy" đã định nghĩa trong `PROJECT.md`.
- **Sửa đổi**: đề xuất đổi nguyên tắc phải nêu rõ điều khoản bị đổi + lý do, rồi chạy lại
  `/speckit-constitution` để cập nhật. Bump version theo semver: PATCH = làm rõ chữ nghĩa; MINOR =
  thêm/mở rộng nguyên tắc; MAJOR = đổi/bỏ nguyên tắc theo hướng không tương thích ngược (ví dụ: cho
  phép đụng `api.js`, đổi điều hướng sang router, hoặc bỏ ràng buộc asset).
- **Compliance review**: trước khi coi 1 US/task "DONE", đối chiếu lại I-VI; nếu vi phạm (vd. lỡ sửa
  `api.js`, thêm react-router, mock dữ liệu, tự vẽ icon robot mới) phải sửa lại trước khi
  merge/commit — theo đúng cách spec 006/007 đã đối chiếu "Protected Fixes không hồi quy" trước khi
  đóng mỗi US.
- **Build/test gate**: kế thừa từ `PROJECT.md`. Đổi thuần FE/CSS → `npm run build` phải qua; nếu lỡ
  đụng logic JS ảnh hưởng hành vi (hiếm, vì Nguyên tắc I-III giới hạn phạm vi) → chạy thêm
  `python tests/run_tests.py` theo Mandatory Rule 5.

**Version**: 1.0.0 | **Ratified**: 2026-07-01 | **Last Amended**: 2026-07-01
