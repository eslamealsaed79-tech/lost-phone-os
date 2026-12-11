# Native Motion & Touch Polish

Base: verified Phase 1.5 checkpoint `28e38e4`. Implementation is isolated on `codex/native-motion-polish` in `C:/Users/eslam/.codex/worktrees/native-motion-polish/Game`. The original `phase-1-5-completion` checkout is preserved. No deployment or Phase 2 work is included.

## Interaction changes

- Input modality is tracked before native focus and modal mounting. Pointer/touch input retains real focus without browser focus rectangles; keyboard input shows an explicit ring. Nested modal scopes contain focus, wrap Tab, preserve input autofocus, and restore available openers after React clears inert.
- Tap highlights are suppressed only within the simulated screen. Contact produces immediate scale feedback; release springs back without delaying activation.
- A shared presentation controller integrates damped springs with retained pose and velocity when interrupted. It writes only transform/opacity styles during frames. It releases compositor hints and cancels obsolete callbacks when settled, detached, hidden, blurred, unmounted, or reduced motion changes.
- App launches originate at the clicked icon's geometry. Home reverses toward the current Home icon or its folder. Rapid reopening continues from the outgoing app's position; state changes do not wait for animation completion.
- Home pages remain mounted in a horizontal track, follow the finger, resist overscroll at boundaries, and settle using recent release velocity. Inactive pages remain inert. Arabic reverses page direction and the Back edge.
- Top-edge shade/Control Center reveals, header dismissals, lock-screen upward gestures, bottom-edge Home/Switcher navigation, folder drags and Switcher card dismissal share pointer capture, cancellation and click suppression. Native app scrolling and horizontal Switcher scrolling retain browser ownership. Swiping a card upward closes that app; horizontal scrolling uses native scroll snap.
- Nested routes slide in the appropriate direction. Route identity covers selected records, settings sections, folders, Browser tabs/history and nested app Back controls; composing text does not change that identity.
- New pointer presses clear suppression left by earlier swipes. Synthetic click events from the completed swipe are blocked. Calls, locking, external navigation and capture loss revoke the old gesture before it can commit another action.
- Reduced motion applies navigation immediately without running settling springs. Finger tracking remains direct input feedback.

## Review

Local preview: <http://127.0.0.1:4175/>. This is the isolated source checkout, separate from the original verified preview.

Recordings, focus screenshots, source digests, repeatable capture scripts and measured performance are linked in [the evidence package](../artifacts/native-motion/README.md). The evidence review page plays both recordings side by side.

Manual approval remains pending. Suggested review: tap/Tab through panels; reverse an app launch with Home; swipe Home slowly then reverse or cancel; drag each shade from its status edge; dismiss from its header; swipe up/hold from the bottom; cancel and dismiss Switcher cards; open Utilities then return Home; switch to Arabic and repeat pagination/Back; check native lists and reduced motion.

## Validation

Recovery verification on 11 December 2026 is recorded in [verification-summary.json](../artifacts/native-motion/recovery/verification-summary.json). Typecheck, production build and 233 unit/integration tests across 22 files passed. Lint exited successfully with warnings, including archived minified evidence and a hook dependency warning; this is not a zero-warning claim.

The production artifact is SHA-256 `f19f419de25129ea12cae1cb9ae6022bf0c514539893885252997b264201fa17`, served at `http://127.0.0.1:4176/lost-phone-os/`. All 103 HTTP files matched the [build manifest](../artifacts/native-motion/recovery/production-build-manifest.json). Cumulative focused production coverage has 36 unique passes and three capability skips: Firefox/WebKit cannot run Chromium CDP touch injection, and Playwright mobile WebKit does not support mouse wheel input. Three separate development-only lock/call interruption cases passed. The development server was stopped after verification.

These results combine four retained reports, rather than one comprehensive clean run. Initial WebKit fling sampling and Firefox/WebKit aggregate timeouts were corrected in the harness. A later WebKit browser/context closure has an unknown cause; an unchanged isolated rerun passed. Its JSON error remains, but the transient trace was cleared before archival. The older broad suite (149 passes, eight unexpected results, two skips) was not rerun or certified by this recovery. See the summary for exact per-case accounting and the source-bound historical limits.

The focused tests exercise focus modality/restoration, interrupted transitions, cancellation/capture transfer, deterministic fling velocity, swipe click suppression, state preservation across all 15 apps, native Chromium touch scrolling, supported wheel scrolling, RTL and reduced motion. They do not establish subjective interaction authenticity. The 15-app test used English/default light mobile emulation; the separate Arabic test covers pagination/Back. Actual Android Chrome, iPhone Safari, Arabic IME and screen readers remain unverified. Full Phase 1.6 locale/theme/viewport audit and fresh production recordings/performance remain separate work.

Performance measurements use Chromium mobile emulation. They distinguish continuous presentation frames from mount/release work and normal runtime-clock store writes. They establish transform tracking and layout behavior on this host; physical-device 60 FPS still requires manual review. Full-flow recording measurements include video encoding, route mounting and the existing runtime clock.
