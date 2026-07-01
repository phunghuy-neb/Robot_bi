# Feature Specification: Monitor Page ("Giám sát") Redesign

**Feature dir**: `.specify/specs/008-monitor-page-redesign/`   **Status**: Draft (clarified 2026-07-01)   **Date**: 2026-07-01
**Constitution**: `.specify/memory/constitution.md` v1.0.0 (Parent App redesign) — this feature MUST comply with
Principles I-VI (no `api.js` rewrite, keep `activeTab` nav, don't touch real-data wiring, full JSX/CSS
rewrite over patching, Tailwind CSS v4, asset discipline).
**Nguồn**: user brief 2026-07-01 + `frontend/parent_app/reference-mockups/08-giam-sat.png` + user
clarification round 2026-07-01 (see Clarifications).

## Summary

Rebuild `frontend/parent_app/src/pages/MonitorPage.jsx`'s presentation layer to match the approved
"Giám sát" mockup (`08-giam-sat.png`) using Tailwind CSS v4, while every currently-working data flow —
live camera feed, talk-to-Bi microphone, and the recent-events list — keeps calling the exact same
endpoints with the exact same behavior. Two deliberate deviations from a literal "just restyle" pass,
both confirmed by the user: (1) the direction-pad is replaced by a joystick control with continuous
hold-to-drive + stop-on-release/stop-button, and (2) the mockup's secondary-camera slot is dropped
entirely while a movement-history panel and an online-time panel are added (both as honest
"chưa hỗ trợ" placeholders — neither has backend support today). A return-to-dock action and a
connection-status panel are also added, using backend endpoints confirmed to already exist
(`POST /api/motor/home`, `GET /api/motor/status`).

## Clarifications

### Session 2026-07-01 (user review of initial draft's Assumptions)

- Q: Of the three unbacked mockup elements (Camera phụ, Lịch sử di chuyển, Thời gian online), keep all
  three as placeholders or trim? → A: **Drop Camera phụ entirely** (not even a placeholder — don't build
  it). **Keep** Lịch sử di chuyển and Thời gian online as placeholders.
- Q: Keep the direction pad's current one-command-per-click behavior, or change it? → A: **Replace with
  a joystick control**: holding/dragging it drives the robot continuously without stopping; releasing
  (returning to center) OR pressing a dedicated stop control stops it immediately. This intentionally
  supersedes the mockup's visual (which shows a 4-button d-pad) — joystick interaction wins for this
  element.
- Q: Is the app-shell sidebar/nav/user-card correctly out of scope? → A: **Confirmed, leave as-is.**

## User Scenarios

- As a parent, I want the Giám sát page to look modern and trustworthy (matching the rest of the
  redesigned app) so the experience feels coherent, not like a leftover screen.
- As a parent, I want everything I can already do today (watch the camera, talk to Bi, check recent
  events) to keep working exactly as before — a redesign should not break monitoring.
- As a parent, I want to drive the robot with a joystick that moves it continuously while I hold it and
  stops the instant I let go or hit stop — not a single nudge per click.
- As a parent, I want a quick way to send Bi back to its charging dock from the same screen I'm already
  monitoring from, instead of hunting for the control elsewhere.
- As a parent, I want to see whether Bi is currently connected, without being shown fake numbers for
  things the system doesn't actually track yet (e.g., a movement history it doesn't have).

## User Stories (prioritized)

- **US1 (P1) — Visual rebuild, zero behavior change**: Camera view/toggle, talk-to-Bi mic, and
  recent-events list are restyled with Tailwind to match the mockup's layout, spacing, and iconography,
  calling the identical existing functions (`loadEvents`, `handleStartMomMic`/`handleStopMomMic`,
  `handleToggleCam`) with no signature or behavior change. Independent test: a parent using the
  redesigned page can view/toggle the camera, start/stop talking, and refresh events with the same
  outcomes as before the redesign.
- **US2 (P1) — Joystick robot control**: the direction pad is replaced with a single draggable joystick
  control. While held away from center it drives the robot continuously (reusing the existing
  `sendMotor`-style call, sent repeatedly while active); returning to center, releasing outside the
  control, or pressing a dedicated stop button all stop the robot immediately. Independent test: a
  parent drags the joystick and the robot keeps moving without re-clicking; on release (anywhere) or
  stop-button press, the robot stops within one command cycle every time, including when the pointer is
  released outside the control's bounds.
- **US3 (P2) — Return-to-dock + connection status**: adds a "Về đế sạc" action calling the existing
  `POST /api/motor/home` endpoint, and a device/connection status panel reading the existing
  `GET /api/motor/status` (plus `getWifiStatus()` from `api.js` if useful for display). Independent
  test: clicking "Về đế sạc" issues the dock command and shows success/failure feedback; the status
  panel reflects the robot's live connection state without any hardcoded/fake values.
- **US4 (P3) — Placeholders for not-yet-backed panels**: movement-history and online-time panels are
  added to match the mockup's general layout intent, each rendering an honest "chưa hỗ trợ" /
  "không khả dụng" placeholder state (no backend calls invented, no fabricated data). The mockup's
  secondary-camera slot is NOT built. Independent test: both placeholder panels render clearly as
  "not available yet" rather than looking broken; no secondary-camera element exists on the page.

## Functional Requirements

- FR-001: The page MUST let parents view the live primary camera feed via the same authenticated image
  endpoint used today, with the same on/off toggle and the same error/unavailable fallback state.
- FR-002: The page MUST let parents start and stop talking to Bi via microphone using the same
  start/stop calls and status messaging as today.
- FR-003: The page MUST replace the direction pad with a single joystick control. While the joystick is
  held/dragged away from center, the page MUST send fresh drive commands frequently enough to keep the
  robot moving continuously (the robot firmware's own watchdog auto-stops the motor if 500ms passes
  without a new command, so the joystick MUST resend well inside that window while active — e.g. every
  ~150-200ms). The page MUST send an explicit stop command the instant the joystick returns to center OR
  is released/cancelled for ANY reason (pointer up inside or outside the control, touch-cancel, losing
  pointer capture), and MUST also offer a separate always-available stop button that immediately stops
  the robot regardless of joystick state.
- FR-004: The page MUST show the recent-events list with its existing loading/error/empty/data states,
  sourced from the same endpoint, unchanged.
- FR-005: The page's layout, spacing, iconography, and color usage MUST be rebuilt with Tailwind CSS v4
  utilities to match `reference-mockups/08-giam-sat.png`, replacing the current hand-rolled markup,
  except where FR-003/FR-008 explicitly call for a different control (joystick) or omission (secondary
  camera) than what the mockup shows.
- FR-006: The page MUST add a "return to charging dock" action that calls the robot's existing
  home-dock endpoint and surfaces success/failure to the parent the same way other robot actions do
  today (toast/status message).
- FR-007: The page MUST add a device/connection status panel driven by existing status data (motor
  connection status; WiFi status if it adds clear value) — no fabricated or hardcoded values.
- FR-008: The page MUST NOT include a secondary-camera element. The page MUST include a movement-history
  panel and an online-time-today panel in the mockup's general layout area; since neither has backend
  support today, both MUST show an explicit "not available yet" state rather than fake or
  placeholder-looking-real data.
- FR-009: All robot-mascot artwork on this page MUST use the pre-approved images in
  `src/assets/robot/` (e.g. `logo.png` per the user's brief); general UI icons MUST come from
  `lucide-react`; no new custom icon art may be introduced.
- FR-010: The page MUST remain fully usable and readable from small phone widths to large desktop
  widths, consistent with the rest of the redesigned Parent App. Touch targets for the joystick and stop
  button MUST stay comfortably operable on small touch screens, not just with a mouse.
- FR-011: The page MUST NOT alter, remove, or rename any function, endpoint call, or state variable
  already present in `MonitorPage.jsx` before this change, EXCEPT the direction-pad's replacement with
  the joystick (FR-003, explicitly requested) and the net-new dock/status handlers (US3). Camera, mic,
  and events logic are untouched.
- FR-012: The page MUST NOT modify shared/global stylesheet rules that other pages depend on — only
  this page's own JSX/markup is rebuilt.

## Success Criteria

- A parent comparing the redesigned page side-by-side with `08-giam-sat.png` confirms visual parity for
  every element that has real data behind it, and confirms the joystick control (a deliberate deviation)
  looks and feels intentional, not out of place.
- Camera toggle, talk-to-Bi, and event refresh still produce the same result after the redesign,
  verified by manual walkthrough.
- Holding the joystick drives the robot continuously with no re-click needed; the robot stops within one
  command cycle every time the joystick is released or centered, including releases outside the
  control's visible bounds, and the dedicated stop button always works regardless of joystick state.
- The new "return to dock" action reliably reaches the robot's existing dock command and gives the
  parent clear success/failure feedback.
- The connection-status panel never shows a value that isn't backed by real data.
- No secondary-camera element is present anywhere on the page.
- The page reads clearly and stays usable without horizontal scrolling from ~320px phone width up to
  large desktop widths.
- `npm run build` succeeds with no new errors introduced by this change.

## Edge Cases

- Primary camera feed errors or the robot camera is unreachable → existing error/unavailable state
  still shows (unchanged from today).
- Parent starts "Nói chuyện với Bi" while it's already active elsewhere → existing behavior/messaging
  is preserved as-is.
- Joystick pointer/touch is released outside the control's bounds (dragged off it before releasing) →
  MUST still be treated as a stop, not left driving.
- Browser/tab loses focus or the pointer event never fires (e.g. OS-level interruption) while the
  joystick is active → the robot's own 500ms firmware watchdog stops it even if the page never sends an
  explicit stop; this is a backstop, not a substitute for FR-003's explicit-stop requirement.
- Stop button is pressed while the joystick is mid-drag → stop wins immediately, joystick visually
  resets to center.
- A drive/dock command fails (robot offline/network error) → same failure handling pattern as today's
  `sendMotor` errors; the new dock action needs equivalent failure feedback (FR-006).
- Robot is offline when the connection-status panel loads → panel must show a clear "không kết nối" /
  offline state, never a stale or fabricated "connected" value.
- Very narrow viewport (≈320px) → all cards/panels, including the joystick, stack and stay operable
  without overflow or clipped controls.
- Movement-history and online-time placeholders must not be mistaken for a broken/loading feature —
  they need to read as "not built yet," not as an error.

## Assumptions

- **Page ownership boundary** (confirmed by user): the mockup's left sidebar (logo, nav, "Đang hoạt
  động" status card, user card, Cài đặt/Đăng xuất) is part of the app shell (rendered outside
  `MonitorPage.jsx`, per the existing `activeTab`-driven layout in `App.jsx`) and is **out of scope**
  for this feature — only the content `MonitorPage.jsx` itself renders is covered.
- **New handlers are allowed when backed by an already-deployed endpoint**: "giữ nguyên toàn bộ logic"
  is read as "don't alter what's already there," not "never add a new handler." The dock/status
  additions (US3) and the joystick's continuous send loop (US2) were confirmed to reuse endpoints
  already deployed and in use on the backend (`src/api/routers/motor_router.py`:
  `POST /api/motor/home`, `GET /api/motor/status`, and the existing `/api/motor/joystick` the current
  `sendMotor` already calls) — no `api.js` or backend change needed for any of them.
  `src/motion/motor_controller.py` confirms the ESP32 firmware has a 500ms no-command watchdog, which
  is why FR-003 requires resending well inside that window.
- **No fabricated data**: for the two remaining unbacked panels (movement history, online-time-today),
  this feature renders an honest empty/unavailable state rather than inventing an endpoint or faking
  numbers, per user decision.
- **Primary camera stays an `<img>`**: per the user's explicit instruction, the existing authenticated
  `<img>` element for the primary camera feed is kept (not swapped for `<video>` or a static image).

## Out of Scope

- Any change to `src/services/api.js`, backend routes, or database schema.
- The app shell (sidebar, top-level nav, user/account card, logout) — belongs to `App.jsx`/shell
  components, not this page.
- Secondary camera, in any form — explicitly dropped from the mockup for this page (per Clarifications).
- Movement-history tracking and "online time" tracking backends (frontend shows placeholders only).
- Any other Parent App page (this feature is `MonitorPage.jsx` only).
- Changing `activeTab` navigation or adding `react-router`.

## Constitution Compliance

Cross-checked against `.specify/memory/constitution.md` v1.0.0:

- I (no `api.js` rewrite): ✅ — no `api.js` changes; US2/US3 call existing endpoints via `apiFetch`,
  same pattern already used in the file.
- II (`activeTab`, no router): ✅ — untouched, out of scope.
- III (real data untouched): ✅ — existing fetch/subscribe logic for camera/mic/events is preserved
  verbatim; FR-008 forbids faking data for the two remaining unbacked panels.
- IV (full rewrite over patching): ✅ — FR-005 calls for a full JSX/className rebuild, not incremental
  patches.
- V (Tailwind v4): ✅ — FR-005.
- VI (asset discipline): ✅ — FR-009.
