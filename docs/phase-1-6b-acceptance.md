# Phase 1.6B acceptance evidence

Updated 14 December 2026 (Africa/Cairo). The branch starts at the exact published `98fc34d88c271beb4f03333f16d249020effc06c` checkpoint. The before build comes from `git archive` of that checkpoint, compiled independently outside the working source tree. The after preview is the optimized production build at `http://127.0.0.1:4186/lost-phone-os/`. The release decision covers the isolated branch. Deployment and subsequent development are separate.

The review page is [artifacts/phase-1-6b/index.html](../artifacts/phase-1-6b/index.html). It links before/after screenshots, the app matrix, measured layout observations, and preserved exploratory results. Its displayed counts are generated from the final report by `rtk proxy node scripts/phase16b-review.mjs`.

## Verification status

The complete app matrix finished on 12 December 2026 at 05:50:45 Africa/Cairo: **360 pass, 0 fail, 0 flaky, 0 skip, 0 retries**, with no browser errors. Adaptive systems also passed 3/3 with zero failures, flakes, skips, retries or errors. The final production run finished with one worker and zero retries. The automated branch gate is **GO**. Hardware coverage is open.

| Gate | Configured | Pass | Fail | Flaky | Skip | Evidence |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| App matrix | 360 | 360 | 0 | 0 | 0 | [Complete matrix](../artifacts/phase-1-6b/release-matrix-complete/report.json) |
| Entire production suite | 267 | 264 | 0 | 0 | 3 | [Production](../artifacts/phase-1-6b/verification/production-complete-02/report.json) |
| Adaptive systems | 3 | 3 | 0 | 0 | 0 | [Systems](../artifacts/phase-1-6b/release-system-complete/report.json) |
| Synthetic capabilities | 4 | 4 | 0 | 0 | 0 | [Capability fixtures](../artifacts/phase-1-6b/release-capabilities/report.json) |
| DEV-only injection | 3 | 3 | 0 | 0 | 0 | [Development](../artifacts/phase-1-6b/verification/development-final.json) |
| Unit/integration | 238 | 238 | 0 | 0 | 0 | 24 test files, [checks](../artifacts/phase-1-6b/verification/refreshed-checks.json) |
| Firefox timing probes | 2 | 2 | 0 | 0 | 0 | [Browser mode](../artifacts/phase-1-6b/verification/browser-mode-probe/report.json) |
| Gesture probe | 3 | 3 | 0 | 0 | 0 | [All engines](../artifacts/phase-1-6b/verification/gesture-02/report.json) |

[Final-results.json](../artifacts/phase-1-6b/verification/final-results.json) records the final counts and raw evidence. Production passes by engine were Chromium 95, Firefox 85 and WebKit 84. The probes are separate confirmations. Strict typecheck and lint exited 0. The independent optimized rebuild reproduced all 107 tested files, with unchanged source. Three existing production capability skips are expected: CDP touch injection in Firefox/WebKit and unsupported mouse wheel in mobile WebKit. No physical-device requirement is counted as an automated pass or skip.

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

Final counts and per-case observations are recorded in [release-matrix-complete/report.json](../artifacts/phase-1-6b/release-matrix-complete/report.json). Small-phone roots/details are captured in all four language/theme combinations. English/light app details and comparable home screenshots are captured across all six dimensions. The exact published before comparison covers six homes and six message threads, with a published-UI save export for compatibility testing.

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

Evidence: [release-system-complete/report.json](../artifacts/phase-1-6b/release-system-complete/report.json) and [release-capabilities/report.json](../artifacts/phase-1-6b/release-capabilities/report.json). The capability collector references the original matching release-matrix binding. It does not independently rehash each HTTP response or verify OS installation.

## Original failures and resolutions

[Checkpoint-audit.json](../artifacts/phase-1-6b/verification/checkpoint-audit.json) preserves all 16 original production failures and earlier interrupted/server/output attempts with exact errors, traces, screenshots and hashes. The last incomplete production log retains 237 passes, 16 failures and 3 skips, with 11 of 267 cases unrecorded. These results are historical and are not relabeled as final passes.

Firefox app Escape tests originally left local editors/panels open because native fullscreen consumed Escape. The test harness exits fullscreen using the public Help toggle and verifies restored configured dimensions before executing all original app assertions. [Two targeted Firefox cases](../artifacts/phase-1-6b/verification/browser-mode-probe/report.json) passed with zero failures, flakes, skips or retries, confirming restored viewport and app keyboard behavior. The same adjustment restores 320px layout tests after native fullscreen expanded the viewport to the host display. Pointer tests use fresh rendered Home/status bounds after motion settles. WebKit rotation reached its final assertion only 72ms before its 30-second aggregate deadline; its total budget is now 60 seconds with unchanged per-assertion deadlines.

An earlier trace writer failed with ENOENT during context teardown after all app assertions; each invocation now has a unique output directory. An early Enter timeout followed a proven initial HTTP 404, so collectors compare the frozen artifact with all HTTP bytes before browser work. The original DEV attempt received a refused connection from its separate server; the restarted gate has independent evidence. The serial run confirmed the original Firefox teardown and Voice Pause cases. The historical traces cannot establish the precise cause of every stall or playback change. The [resolution ledger](../artifacts/phase-1-6b/verification/resolution-ledger.json) links all 16 failures and four earlier attempts to independent confirmations.

[Production 01](../artifacts/phase-1-6b/verification/production-complete-01/report.json) finished with 261 passes, 3 failures, 0 flaky cases and 3 skips. All three traces stopped before pointer input. A fresh Home has no motion counter until a spring starts. The gesture test now accepts an absent counter or literal zero on the visible initial screen. After movement it still requires literal zero and verifies the page, quick and held swipes and notifications. The three focused cases and their full-suite counterparts passed on the frozen app. [Recovery manifest](../artifacts/phase-1-6b/verification/recovery-20261214/manifest.json) preserves the original spec, reports and attachments.

[Collector-resolution-ledger.json](../artifacts/phase-1-6b/collector-resolution-ledger.json) preserves all 10 historical collector failures with exact hashes, evidence boundaries and final confirmations.

## Artifact identity and reproduction

The 187-file application/build source manifest SHA-256 is `01c1a67b5795b7ae9f43e29043ac6c95af939f8de0544353b941d030775b7062`. The frozen after artifact SHA-256 is `e75a2ce54cf96167a44b287680cf174a0d5ceef5c73db76a1255f8704e54b41d`; its service-worker version is `0e1a3181a8c585296570`. Each complete matrix and system collector first compares every file's hash with its HTTP response before browser work. [release-matrix-complete/binding.json](../artifacts/phase-1-6b/release-matrix-complete/binding.json) and [before/binding.json](../artifacts/phase-1-6b/before/binding.json) list all bytes and hashes. Collector snapshots are preserved beside the corresponding reports.

[Final integrity](../artifacts/phase-1-6b/verification/integrity-release.json) establishes unchanged final inputs, an independent rebuild reproducing all 107 tested output files, matching HTTP responses, preserved original evidence and staged Git source identities. Source and artifact digests represent different manifests; the proof establishes a reproducible relationship and matching output bytes.

Use a fresh directory for each collector. Set `ADAPTIVE_OUTPUT` before running `rtk proxy node scripts/phase16b-acceptance.mjs` against the frozen optimized preview for the complete matrix and systems. `ADAPTIVE_OUTPUT`, `ADAPTIVE_BASE_URL`, `ADAPTIVE_DIST`, `ADAPTIVE_SIZES`, and `ADAPTIVE_VARIANTS` select independent output/build/partitions. `ADAPTIVE_SYSTEM=0` isolates the app matrix. `ADAPTIVE_VARIANTS=system-only` isolates system checks. Set `ADAPTIVE_CAPABILITY_OUTPUT` to another fresh directory and run `rtk proxy node scripts/phase16b-capabilities.mjs` for synthetic capability cases. Use `rtk proxy node scripts/phase16b-verify.mjs <unique-run-name>` for the entire production suite. Each invocation uses one worker, zero retries and unique report/output paths. The original test assertions and existing capability skips are retained. DEV-only verification uses `QAMAR_DEV_INJECTION=1` with its separate Vite server. Do not replace the frozen dist during browser execution.

Exploratory and interrupted evidence remains preserved under `before-interrupted-01`, `after-first`, `after-matrix-01`, `after-system-01`, and `final-system`. The prior `c8d3e030faaa6c11d54b` artifact's partial matrix (`final-matrix`), system pass (`final-system-02`) and capability pass (`c8-capabilities`) also remain available; they are not counted toward release totals. These earlier runs include collector timing/navigation/selector mistakes; none are silently reclassified as passing runs. Release results are independently collected against the bound artifact. All 5,681 historical files and six archived incoming documents were checked locally. Of the 5,681 files, 5,022 temporary Playwright files remain local under the repository’s existing ignore policy. The remaining 659 are tracked.
