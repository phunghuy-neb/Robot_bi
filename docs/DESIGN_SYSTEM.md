# DESIGN_SYSTEM.md — Design System v2 Parent App Robot Bi

> Phiên bản: 2.0 | User duyệt: 2026-07-05 ("ok toàn bộ")
> Source of truth cho design tokens, mood, breakpoint và UI rules của Parent App bản rebuild
> (sáng kiến "FE Rebuild + BE Alignment" — xem PROJECT.md mục Active Initiative).
> Preview trực quan (light+dark, font thật): https://claude.ai/code/artifact/369a667b-baa3-4df1-bbe4-9a41cd49f9c5
> Bản v1 (CSS thuần, activeTab, brand #6366F1) đã bị thay thế hoàn toàn.

---

## 1. Stack và nguyên tắc nền

| Item | Value |
|---|---|
| Framework | React 18 + Vite 5 |
| Styles | **Tailwind CSS v4** (`@import "tailwindcss"` + `@theme` trong `src/styles.css`, không tailwind.config.js) |
| Điều hướng | **react-router-dom** (URL thật — F5/Back/deep-link/share link đề) |
| Font | **Baloo 2** (display, 600/700) + **Be Vietnam Pro** (body, 400/500/600) — Google Fonts, subset vietnamese |
| Icon | **lucide-react** (stroke 2px, đầu tròn) + 9 PNG mascot robot + emoji môn học |
| Dark mode | Class `.dark` trên `<html>` — token semantic đổi giá trị, component không viết màu cứng |
| Ngôn ngữ | 100% tiếng Việt |

Nguyên tắc xuyên suốt:
- **Một hệ token — hai mood**: mood Phụ huynh (gọn, mật độ cao) và mood Trẻ em (playful). Cùng primitive, khác cách dùng.
- **Không khoảng trống vô nghĩa**: mọi container có max-width; màn rộng dùng chỗ thừa cho panel phụ/thêm cột, không để trắng.
- Màu không bao giờ là tín hiệu duy nhất (band mastery, badge trạng thái luôn kèm chữ).
- Vùng chạm ≥ 44px (mục tiêu 48px); focus ring rõ; tôn trọng `prefers-reduced-motion`; WCAG AA.

## 2. Màu — primitives

### Brand "Tím Bi" (khớp bộ mascot PNG có sẵn)

| Token | Hex | Ghi chú |
|---|---|---|
| brand-50 | #F1EFFE | nền tint nhạt |
| brand-100 | #E4E0FD | |
| brand-200 | #CCC5FB | |
| brand-300 | #ADA0F7 | |
| brand-400 | #8B7CF2 | **brand chính ở dark mode** |
| brand-500 | #6D5FE8 | **brand chính ở light mode** |
| brand-600 | #5947D1 | hover/pressed light |
| brand-700 | #4838AC | clay shadow |
| brand-800 | #392D85 | |
| brand-900 | #2B2263 | |

### Semantic + thưởng

| Vai trò | Light | Dark | Nền soft (light / dark) |
|---|---|---|---|
| Đúng / thành công | #16A34A | #4ADE80 | #DCFCE7 / #123524 |
| Sai / lỗi | #DC2626 | #F87171 | #FEE2E2 / #3D1515 |
| Cảnh báo | #F59E0B | #FBBF24 | #FEF3C7 / #3A2C0E |
| Info / xanh trời | #0EA5E9 | #38BDF8 | #E0F2FE / #12314A |
| Sao thưởng | #FFC400 | #FFC400 | — |

### 5 danh mục môn học

| Danh mục | Màu |
|---|---|
| Ngôn ngữ | #0EA5E9 |
| Toán & KHTN | #6D5FE8 |
| Xã hội | #F97316 |
| Năng khiếu | #EC4899 |
| Kỹ năng & khác | #16A34A |

### Nền & chữ (neutrals ánh tím — 4 tầng surface)

| Token | Light | Dark |
|---|---|---|
| bg | #F7F7FB | #121320 |
| surface (card) | #FFFFFF | #1A1B2A |
| surface-2 (lồng trong card) | #F1F1F8 | #222438 |
| overlay (modal/dropdown) | #FFFFFF + shadow-lg | #2B2D45 |
| ink (chữ chính) | #1E1E2E | #ECECF6 |
| ink-2 (chữ phụ đậm) | #3F3F54 | #C6C7DA |
| muted (chữ phụ) | #64647E | #9C9DB6 |
| faint (chữ mờ/label) | #8A8AA3 | #787A96 |
| line (viền) | #E4E4EF | #2C2E48 |
| line-2 (viền đậm) | #D4D4E4 | #3A3C5C |

Dark mode: nền xám ánh tím, KHÔNG đen tuyền; elevation = surface sáng dần, không dựa bóng.

## 3. Chữ

| Role | Font / weight | Size / line-height | Dùng |
|---|---|---|---|
| Display | Baloo 2 700 | clamp(30→44px) / 1.1 | Hero, chào bé |
| H1 | Baloo 2 700 | 30 / 1.15 | Tiêu đề trang |
| H2 | Baloo 2 600 | 24 / 1.2 | Section |
| H3 | Be Vietnam Pro 600 | 18 / 1.35 | Card title |
| Body | Be Vietnam Pro 400 | 16 / 1.6 | Mặc định (mobile không nhỏ hơn 16) |
| Small | Be Vietnam Pro 400 | 13.5 / 1.5 | Meta, chú thích |
| Label | Be Vietnam Pro 600 | 12 / 1.4, uppercase, letter-spacing .1em | Nhãn, trạng thái |
| Số liệu | tabular-nums | — | Mọi cột số, thống kê |

Mood bé: heading dùng Baloo 2 nhiều hơn, cỡ lớn hơn một nấc.

## 4. Spacing · Bo góc · Bóng

- **Spacing**: bội số 4px — 4 (trong chip) / 8 (icon↔chữ) / 12 / 16 (padding card) / 24 (giữa card) / 32 (giữa nhóm) / 48 (giữa section) / 64 (lề trang desktop).
- **Radius**: 8 (nhỏ) / 12 (chuẩn, input+nút) / 16 (card) / 20–24 (mood bé) / 999 (pill).
- **Shadow**:
  - `sm` 0 1px 2px rgba(30,30,46,.06) — hover nhẹ
  - `md` 0 4px 12px rgba(30,30,46,.08) — card nổi
  - `lg` 0 12px 32px rgba(30,30,46,.12) — modal
  - `clay` 0 4px 0 brand-700 — **chỉ nút mood bé** (active: lún xuống translateY(3px), shadow còn 1px)
  - Dark: shadow đậm hơn (đen α .4–.55) nhưng elevation chủ yếu bằng màu surface.

## 5. Hai mood

| | Mood Phụ huynh | Mood Trẻ em |
|---|---|---|
| Màn | Trang chủ, Giám sát, Theo dõi học tập, Nhật ký, Cài đặt, Gia đình, Tài khoản, Bạn bè/Tin nhắn, Nhịp sinh hoạt | Tab Học tập (toàn bộ), đăng nhập bé |
| Nền | bg phẳng | gradient brand-50 → sky-soft (dark: #232041 → #14283C) |
| Radius | 12–16 | 16–24 |
| Nút | `pri`/`sec`/`ghost` phẳng | nút **clay** 3D, Baloo 2 700 |
| Mật độ | cao, bảng/số liệu | thoáng, to, mascot + emoji + sao |
| Animation | tối thiểu | thưởng/khích lệ (tắt khi reduced-motion) |

## 6. Breakpoint (mobile 360 → 32"+)

| Token | Từ | Thiết bị | Layout |
|---|---|---|---|
| xs | 360px | Mobile nhỏ | 1 cột, bottom-nav, lưới môn 2 cột |
| sm | 480px | Mobile lớn | lưới môn 3 cột, stat 2 cột |
| md | 768px | Tablet dọc | sidebar icon-rail thay bottom-nav, 2 cột |
| lg | 1024px | Tablet ngang/laptop nhỏ | sidebar đầy đủ, trang môn 2 cột |
| xl | 1440px | Laptop/desktop | container 1200px, panel chat Bi ghim phải |
| 2xl | 1920px | Màn 27" | container 1360px, dashboard 3–4 cột |
| 3xl | 2560px | Màn 32"+ | container khóa 1520px căn giữa, tăng khoảng thở |

Dùng `dvh` thay `vh`; `env(safe-area-inset-bottom)` cho bottom-nav; không cuộn ngang ở mọi cỡ.

## 7. Component quy ước

- **Nút**: min-height 44px; `pri` (brand, chữ trắng/on-brand), `sec` (viền 2px brand), `ghost` (surface-2), `kid` (clay). Focus ring 3px brand α45%.
- **Band mastery** (luôn màu + chữ): <60 "Cần cố gắng" (đỏ soft) · 60–79 "Khá" (vàng soft) · 80–89 "Thạo" (sky soft) · ≥90 "Làm chủ" (xanh soft).
- **Icon trong chip màu** theo danh mục môn ở mood bé; icon trần màu ink-2 ở mood phụ huynh.
- **Empty state** mọi vùng dữ liệu rỗng (không kẹt loading); placeholder trung thực "chưa hỗ trợ" cho phần chưa có backend.
- Toast singleton; date picker locale vi-VN.

## 8. Quy ước code FE (bản rebuild)

- Token khai báo trong `src/styles.css` bằng CSS custom properties (`:root` + `.dark`) và map vào Tailwind qua `@theme inline`; component chỉ dùng class Tailwind/semantic token — cấm hex cứng trong JSX.
- Điều hướng bằng react-router-dom; đường dẫn tiếng Việt không dấu (`/hoc-tap`, `/giam-sat`, `/theo-doi`, `/nhat-ky`, `/nhip-sinh-hoat`, `/gia-dinh`, `/ban-be`, `/tai-khoan`, `/cai-dat`...). Lưu ý deploy: server phải fallback deep-link về `index.html` (ghi nhận cho Phase 3).
- `src/services/api.js` là lớp logic — GIỮ và mở rộng, không viết fetch trong component.
- Component PascalCase, file page trong `src/pages/`, layout trong `src/app/`; CSS class tự đặt (ngoài Tailwind) kebab-case.
- `npm run build` phải pass sau mỗi lát; tab của con lọc theo role + family_permissions như spec 006.
