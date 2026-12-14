# Phase 1.6B — Adaptive Fullscreen & Immersive PWA

This branch starts at the exact published checkpoint `98fc34d88c271beb4f03333f16d249020effc06c`. Origin was fetched and `origin/main` resolved to that commit before creating `codex/phase-1-6b-adaptive-fullscreen` in an isolated attached worktree. The publication workflow, production/development test split, save schema and offline update protocol are preserved. No main merge, push or deployment is part of this change.

## Display behavior

- Phones, tablets up to 1024 CSS pixels, coarse-pointer devices, installed launches and browser fullscreen use the available viewport edge to edge. Decorative bezel, inset glass border and fake sensor are removed in those modes.
- Fine-pointer desktop browsers retain the framed phone. Its width is independent of its height; no CSS zoom or whole-interface scaling changes text or pointer coordinates. Help offers optional immersive mode and the existing desktop interface rotation control.
- The existing Enter phone / Return to phone gesture requests fullscreen on adaptive browser launches. Installed launches use their manifest display mode. Help provides a repeatable fullscreen toggle, tracks external exits and gives localized unsupported/declined feedback. No asynchronous work precedes `requestFullscreen`.
- In adaptive browser/standalone mode, Notifications and Control Center remain accessible as icons. Qamar's extra clock/battery/signal strip appears in framed/browser fullscreen modes and describes the fictional device. Help explains the distinction from real system bars; no physical battery or connection state is impersonated.
- Real hardware rotation remains browser-controlled. The simulated rotation lock keeps its existing Qamar behavior and does not acquire a native orientation lock.

## Layout and input

`useAdaptiveDisplay` coalesces visual-viewport resize and scroll events, window resize, display-mode changes and fullscreen entry/exit. It accounts for visual viewport offsets when an input is focused. During pinch zoom it retains layout viewport dimensions, allowing the browser to zoom without shrinking and reflowing the entire OS. Native pinch is allowed alongside the shell's single-finger gestures.

The shell uses all four safe-area insets, dynamic height fallbacks and size containers. App layouts respond to their own available space. Short layouts retain scrollable content and composers, use a landscape Calculator/Phone arrangement, and place Maps details beside the map. Tablet galleries and home grids gain columns without enlarging every component. Input sizing avoids iOS's small-input focus zoom. RTL uses the same component layouts with logical properties.

Gesture starting regions derive from the rendered status controls, navigation bar and app content. This places Home and leading-edge Back above/inside safe-area reservations. A screen ResizeObserver cancels gestures and presentation copies that belong to obsolete geometry, without changing app routes, drafts or saved progress. Fresh gestures use fresh bounds after resizing. Existing reduced-motion, modal focus and keyboard navigation contracts remain in place.

## Installation, offline and saves

The manifest includes real 192/512 PNG icons, a separate safe-zone maskable icon, standalone display and repository-relative scope/start URL. An Apple touch icon and standalone/status-bar metadata support iOS launches. The inherited manifest `id: "./"` is intentionally preserved to retain existing install identity; Chromium resolves that identity to the origin root while the launch URL and scope remain `/lost-phone-os/`.

Help captures Android's deferred install event before the menu is opened and invokes its one-shot prompt only from the install button. It reports dismissal/rejection and installed state. iPhone/iPad receive Safari Share → Add to Home Screen instructions. When the browser does not offer installation, normal play remains available.

Offline installation still uses the existing complete precache, integrity/version binding, first-install readiness, range support and user-approved update path. The new icons are part of that same generated cache. No cache or save is cleared by display changes, install prompts or fullscreen. Help asks players to wait for offline readiness and explains exporting/importing a save where an OS creates separate storage for an installed app.

## Evidence boundaries

The acceptance matrix and raw reports under `artifacts/phase-1-6b/` identify their exact served artifact using SHA-256. Frozen before captures originate from an independent source archive of the published commit. Interrupted/preliminary runs remain labeled separately and are not counted as final passes.

All automated browser evidence is Windows browser automation and viewport/touch emulation. Native Fullscreen API entry and exit are real API checks in those desktop browser engines. Viewport keyboard resizing, safe-area fixtures, install-event mocks and installed-display fixtures are simulations. CDP installability and cached offline reload are browser checks, not proof of installation on a physical smartphone.

Physical Android installation/launch, iPhone Safari Add to Home Screen, native system bars/notches, Android/iOS keyboards including Arabic IME, OS gesture arbitration, screen-reader execution and real-device rotation remain device acceptance items. They require physical-device execution before a physical-device verification claim can be made.

## Local preview

Open <http://127.0.0.1:4186/lost-phone-os/>. Restart from the isolated worktree with `rtk npm run preview -- --host 127.0.0.1 --port 4186 --strictPort`. This is a localhost production build; mobile hardware on a different machine needs an HTTPS-served preview to test service workers/installation. The local development server is separate and is used only for the existing development injection gate.
