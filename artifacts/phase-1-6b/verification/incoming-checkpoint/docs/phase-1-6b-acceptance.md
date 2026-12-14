# Phase 1.6B acceptance evidence

The branch starts at the exact published `98fc34d88c271beb4f03333f16d249020effc06c` checkpoint. The before build comes from `git archive` of that checkpoint, compiled independently outside the working source tree. The after preview is the optimized production build at `http://127.0.0.1:4186/lost-phone-os/`. Main was not deployed or merged.

The review page is [artifacts/phase-1-6b/index.html](../artifacts/phase-1-6b/index.html). It links before/after screenshots, the app matrix, measured layout observations, and preserved exploratory results. Its displayed counts are generated from the final report by `rtk proxy node scripts/phase16b-review.mjs`.

## Environment and limits

All executed checks use Windows headless browsers. The 15-app matrix uses Chromium with viewport/touch emulation. Fullscreen, keyboard viewport resizing, post-resize pointer gestures, service-worker installation, offline reloads and save preservation run in Chromium, Firefox and WebKit. These are actual browser APIs and production UI operations, but they are **not physical-device verification**.

The keyboard check reduces the browser viewport with a focused composer; it does not open an Android/iOS keyboard or exercise an Arabic OS IME. Safe-area testing injects 47px top and 34px bottom CSS variables on the shell; it does not reproduce real notches or browser system-bar behavior. Unsupported fullscreen, iPhone instructions, install events, and standalone detection have additional explicitly synthetic capability tests.

Physical Android Chrome install/launch, iPhone Safari Add to Home Screen/launch, real system bars, rotating real hardware, cutouts, OS keyboard pan/resize, Arabic IME, finger gesture feel, device GPU behavior and screen-reader execution remain pending. Save sharing between a browser and an installed iOS app also requires device verification; export/import guidance is included in the product.

## App matrix

The matrix covers 15 applications × six dimensions × English/Arabic × light/dark = **360 configured app sequences**. Each opens a root and a meaningful app detail through public production controls; no application state, save contents or developer API is injected. It checks screen bounds, horizontal overflow, absence of whole-interface scaling, RTL/theme state and absence of `window.__qamar` in production.

| Dimension | Size | Language/theme combinations |
| --- | --- | --- |
| Small phone | 320×568 | en/light, en/dark, ar/light, ar/dark |
| Large phone | 430×932 | en/light, en/dark, ar/light, ar/dark |
| Phone landscape | 844×390 | en/light, en/dark, ar/light, ar/dark |
| Small landscape | 568×320 | en/light, en/dark, ar/light, ar/dark |
| Tablet | 768×1024 | en/light, en/dark, ar/light, ar/dark |
| Desktop framed | 1366×900 | en/light, en/dark, ar/light, ar/dark |

| Application | Meaningful detail covered |
| --- | --- |
| Messages | Conversation and local typed draft |
| Photos | Photo viewer and information panel |
| Notes | Unprotected document editor |
| Files | On My Phone folder and local text preview |
| Phone | Keypad and entering 123 |
| Contacts | Contact identity detail |
| Mail | Thread and unsent reply editor |
| Browser | Fictional café menu and address entry |
| Midan | Comments and unsent comment editor |
| Maps | Search, zoom and place detail |
| Voice Memos | Recording detail and transport layout |
| Calendar | Event detail and unsaved event editor |
| Clock | Timer editor |
| Calculator | 7+5=12 |
| Settings | About Qamar detail |

Final counts and per-case observations are recorded in [release-matrix/report.json](../artifacts/phase-1-6b/release-matrix/report.json). Small-phone roots/details are captured in all four language/theme combinations. English/light app details and comparable home screenshots are captured across all six dimensions. The exact published before comparison covers six homes and six message threads, with a published-UI save export for compatibility testing.

## System and installation checks

| Check | Result / evidence |
| --- | --- |
| Fullscreen entry and exit from Help gesture | PASS: Chromium, Firefox, WebKit using actual Fullscreen API |
| Adaptive Enter phone gesture | PASS: supported Chromium context enters actual fullscreen from the existing entry click |
| Keyboard viewport resize, rotation, reload | PASS: all three engines retain typed Arabic/English draft and keep composer within the resized viewport; OS IME pending |
| Gesture continuity | PASS: real browser pointer stream from the rendered home bar after resize, with CSS safe-area fixture, reaches Home on all three engines |
| Offline package installation | PASS: Ready for offline use, all 104 service-worker payload files prepared |
| Offline reload and lazy app | PASS: all three engines reload Calculator offline and open Messages offline |
| Saved progress | PASS: calculator result, draft, app state, session and package identity survive offline reload on all three engines |
| Published save compatibility | PASS: the independently built published checkpoint exports its draft through UI; after build imports through UI and restores the thread/draft |
| Manifest and icons | PASS: scoped manifest, standalone display, actual PNG 192×192 and 512×512 dimensions verified from served bytes |
| Unsupported Fullscreen API | PASS: synthetic unsupported capability preserves entry and shows fallback guidance |
| Android-style deferred install event | PASS: synthetic beforeinstallprompt stays deferred until explicit Install click, then accepted/appinstalled UI updates |
| iOS install guidance | PASS: iPhone UA fixture shows Safari Share / Add to Home Screen guidance |
| Installed standalone layout | PASS: synthetic navigator.standalone capability selects standalone layout and real-system-bars policy |
| Compact desktop and manual rotation regression | PASS: 1366×480 retains frame; manual landscape keeps native pinch policy; saved manual orientation follows resized mobile viewport |
| Native Android/iOS installation and launch | **Not physically verified** |

Evidence: [release-system-confirmed/report.json](../artifacts/phase-1-6b/release-system-confirmed/report.json) and [release-capabilities/report.json](../artifacts/phase-1-6b/release-capabilities/report.json). Synthetic install-event checks do not claim an actual OS install prompt or installed launch.

## Artifact identity and reproduction

The frozen after artifact SHA-256 is `e75a2ce54cf96167a44b287680cf174a0d5ceef5c73db76a1255f8704e54b41d`; its service-worker version is `0e1a3181a8c585296570`. Each collector first compares every file's hash with its HTTP response before browser work. [release-matrix/binding.json](../artifacts/phase-1-6b/release-matrix/binding.json) and [before/binding.json](../artifacts/phase-1-6b/before/binding.json) list all bytes and hashes. Collector snapshots are preserved beside the corresponding reports.

Run `rtk proxy node scripts/phase16b-acceptance.mjs` against the frozen optimized preview for the complete matrix and systems. `ADAPTIVE_OUTPUT`, `ADAPTIVE_BASE_URL`, `ADAPTIVE_DIST`, `ADAPTIVE_SIZES`, and `ADAPTIVE_VARIANTS` select independent output/build/partitions. `ADAPTIVE_SYSTEM=0` isolates the app matrix. `ADAPTIVE_VARIANTS=system-only` isolates system checks. Run `rtk proxy node scripts/phase16b-capabilities.mjs` for synthetic capability cases. Existing production and DEV-only gates are unchanged; their final results are recorded separately by the root verification.

Exploratory and interrupted evidence remains preserved under `before-interrupted-01`, `after-first`, `after-matrix-01`, `after-system-01`, and `final-system`. The prior `c8d3e030faaa6c11d54b` artifact's partial matrix (`final-matrix`), system pass (`final-system-02`) and capability pass (`c8-capabilities`) also remain available; they are not counted toward release totals. These earlier runs include collector timing/navigation/selector mistakes; none are silently reclassified as passing runs. Release results are independently collected against the bound artifact.
