# Feature Specification: Monitor Page ("Giám sát") Redesign

**Feature dir**: `.specify/specs/008-monitor-page-redesign/`   **Status**: Draft   **Date**: 2026-07-01
**Constitution**: `.specify/memory/constitution.md` v1.0.0 (Parent App redesign) — this feature MUST comply with
Principles I-VI (no `api.js` rewrite, keep `activeTab` nav, don't touch real-data wiring, full JSX/CSS
rewrite over patching, Tailwind CSS v4, asset discipline).
**Nguồn**: user brief 2026-07-01 + `frontend/parent_app/reference-mockups/08-giam-sat.png`.

## Summary

Rebuild `frontend/parent_app/src/pages/MonitorPage.jsx`'s presentation layer to match the approved
"Giám sát" mockup (`08-giam-sat.png`) using Tailwind CSS v4, while every currently-working data flow —
live camera feed, talk-to-Bi microphone, robot direction pad, and the recent-events list — keeps
calling the exact same endpoints with the exact same behavior. The mockup also shows a few elements the
current file has no logic for at all (return-to-dock button, a device/connection status panel, a
secondary-camera slot, and a movement-history panel). Investigation found real backend support for two
of them (`POST /api/motor/home`, `GET /api/motor/status`) but none for the other two — see Assumptions
for how each is handled.

## User Scenarios

- As a parent, I want the Giám sát page to look modern and trustworthy (matching the rest of the
  redesigned app) so the experience feels coherent, not like a leftover screen.
- As a parent, I want everything I can already do today (watch the camera, talk to Bi, drive the robot,
  check recent events) to keep working exactly as before — a redesign should not break monitoring.
- As a parent, I want a quick way to send Bi back to its charging dock from the same screen I'm already
  monitoring from, instead of hunting for the control elsewhere.
- As a parent, I want to see whether Bi is currently connected, without being shown fake numbers for
  things the system doesn't actually track yet (e.g., a movement history it doesn't have).

## User Stories (prioritized)

- **US1 (P1) — Visual rebuild, zero behavior change**: Camera view/toggle, talk-to-Bi mic, direction
  pad, and recent-events list are restyled with Tailwind to match the mockup's layout, spacing, and
  iconography, calling the identical existing functions (`loadEvents`, `handleStartMomMic`/
  `handleStopMomMic`, `handleToggleCam`, `sendMotor`) with no signature or behavior change. Independent
  test: a parent using the redesigned page can complete every action available today (view camera,
  toggle it, start/stop talking, drive in all 4 directions + stop, refresh events) with the same
  outcomes as before the redesign.
- **US2 (P2) — Return-to-dock + connection status**: adds a "Về đế sạc" action calling the existing
  `POST /api/motor/home` endpoint, and a device/connection status panel reading the existing
  `GET /api/motor/status` (plus `getWifiStatus()` from `api.js` if useful for display). Independent
  test: clicking "Về đế sạc" issues the dock command and shows success/failure feedback; the status
  panel reflects the robot's live connection state without any hardcoded/fake values.
- **US3 (P3) — Full visual parity for not-yet-backed elements**: secondary-camera slot and
  movement-history panel are added to match the mockup's layout, each rendering an honest
  "chưa hỗ trợ" / "không khả dụng" placeholder state (no backend calls invented, no fabricated data).
  Independent test: both panels render in the correct mockup position and clearly communicate
  unavailability rather than looking broken or omitted.

## Functional Requirements

- FR-001: The page MUST let parents view the live primary camera feed via the same authenticated image
  endpoint used today, with the same on/off toggle and the same error/unavailable fallback state.
- FR-002: The page MUST let parents start and stop talking to Bi via microphone using the same
  start/stop calls and status messaging as today.
- FR-003: The page MUST let parents drive the robot via the direction pad using the same per-press
  command behavior as today (one command per press; see Assumptions for hold-to-move).
- FR-004: The page MUST show the recent-events list with its existing loading/error/empty/data states,
  sourced from the same endpoint, unchanged.
- FR-005: The page's layout, spacing, iconography, and color usage MUST be rebuilt with Tailwind CSS v4
  utilities to match `reference-mockups/08-giam-sat.png`, replacing the current hand-rolled markup.
- FR-006: The page MUST add a "return to charging dock" action that calls the robot's existing
  home-dock endpoint and surfaces success/failure to the parent the same way other robot actions do
  today (toast/status message).
- FR-007: The page MUST add a device/connection status panel driven by existing status data (motor
  connection status; WiFi status if it adds clear value) — no fabricated or hardcoded values.
- FR-008: The page MUST present a secondary-camera slot and a movement-history panel in the mockup's
  layout; since neither has backend support today, both MUST show an explicit "not available yet"
  state rather than fake or placeholder data that looks real.
- FR-009: All robot-mascot artwork on this page MUST use the pre-approved images in
  `src/assets/robot/` (e.g. `logo.png` per the user's brief); general UI icons MUST come from
  `lucide-react`; no new custom icon art may be introduced.
- FR-010: The page MUST remain fully usable and readable from small phone widths to large desktop
  widths, consistent with the rest of the redesigned Parent App.
- FR-011: The page MUST NOT alter, remove, or rename any function, endpoint call, or state variable
  already present in `MonitorPage.jsx` before this change; the dock action and status panel (US2) are
  the only net-new handlers this feature adds.
- FR-012: The page MUST NOT modify shared/global stylesheet rules that other pages depend on — only
  this page's own JSX/markup is rebuilt.

## Success Criteria

- A parent comparing the redesigned page side-by-side with `08-giam-sat.png` confirms visual parity for
  every element that has real data behind it.
- Every action available on the page today (camera toggle, talk to Bi, drive robot, refresh events)
  still produces the same result after the redesign, verified by manual walkthrough.
- The new "return to dock" action reliably reaches the robot's existing dock command and gives the
  parent clear success/failure feedback.
- The connection-status panel never shows a value that isn't backed by real data.
- The page reads clearly and stays usable without horizontal scrolling from ~320px phone width up to
  large desktop widths.
- `npm run build` succeeds with no new errors introduced by this change.

## Edge Cases

- Primary camera feed errors or the robot camera is unreachable → existing error/unavailable state
  still shows (unchanged from today).
- Parent starts "Nói chuyện với Bi" while it's already active elsewhere → existing behavior/messaging
  is preserved as-is.
- A direction-pad press fails (robot offline/network error) → same failure handling as today; the new
  dock action needs equivalent failure feedback (FR-006).
- Robot is offline when the connection-status panel loads → panel must show a clear "không kết nối" /
  offline state, never a stale or fabricated "connected" value.
- Very narrow viewport (≈320px) → all cards/panels stack without overflow or clipped controls.
- Secondary-camera and movement-history placeholders must not be mistaken for a broken/loading feature
  — they need to read as "not built yet," not as an error.

## Assumptions

- **Page ownership boundary**: the mockup's left sidebar (logo, nav, "Đang hoạt động" status card, user
  card, Cài đặt/Đăng xuất) is part of the app shell (rendered outside `MonitorPage.jsx`, per the
  existing `activeTab`-driven layout in `App.jsx`) and is **out of scope** for this feature — only the
  content `MonitorPage.jsx` itself renders is covered.
- **New handlers are allowed when backed by an already-deployed endpoint**: "giữ nguyên toàn bộ logic"
  is read as "don't alter what's already there," not "never add a new handler." US2's two additions
  (`POST /api/motor/home`, `GET /api/motor/status`) were confirmed to already exist and be in active
  use elsewhere in the backend (`src/api/routers/motor_router.py`), so wiring them follows the same
  `apiFetch` pattern the file already uses for `sendMotor` — no `api.js` or backend change needed.
- **No fabricated data**: for mockup elements with zero backend support today (secondary camera,
  movement history, "Thời gian online hôm nay"), this feature renders an honest empty/unavailable
  state rather than inventing an endpoint or faking numbers. "Thời gian online hôm nay" is treated the
  same as movement history (no current data source) unless a later pass adds one.
- **Hold-to-move is deferred**: the mockup's "giữ nút để di chuyển liên tục" hint would change the
  direction pad's event-handling logic (press-and-hold/interval), not just its markup. To stay closest
  to "chỉ viết lại JSX/className," this feature keeps today's one-command-per-press behavior; continuous
  hold-to-move is a follow-up enhancement, not part of this pass.
- **Primary camera stays an `<img>`**: per the user's explicit instruction, the existing authenticated
  `<img>` element for the primary camera feed is kept (not swapped for `<video>` or a static image).

## Out of Scope

- Any change to `src/services/api.js`, backend routes, or database schema.
- The app shell (sidebar, top-level nav, user/account card, logout) — belongs to `App.jsx`/shell
  components, not this page.
- Secondary-camera hardware/API, movement-history tracking, and "online time" tracking backends.
- Continuous hold-to-move driving.
- Any other Parent App page (this feature is `MonitorPage.jsx` only).
- Changing `activeTab` navigation or adding `react-router`.

## Constitution Compliance

Cross-checked against `.specify/memory/constitution.md` v1.0.0:

- I (no `api.js` rewrite): ✅ — no `api.js` changes; US2 calls an existing endpoint via `apiFetch`,
  same pattern already used in the file.
- II (`activeTab`, no router): ✅ — untouched, out of scope.
- III (real data untouched): ✅ — existing fetch/subscribe logic for camera/mic/events is preserved
  verbatim; FR-008 explicitly forbids faking data for unbacked elements.
- IV (full rewrite over patching): ✅ — FR-005 calls for a full JSX/className rebuild, not incremental
  patches.
- V (Tailwind v4): ✅ — FR-005.
- VI (asset discipline): ✅ — FR-009.
