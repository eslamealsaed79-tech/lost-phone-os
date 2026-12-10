# Phase 1.5 recovery handoff

Recovered 10 December 2026, Africa/Cairo. The stalled execution has been reconciled, the genuinely unfinished browser checks have finished, and the verified WebKit focus repair is included in the new local checkpoint containing this report. **Phase 1.5 is not release-approved.** No Phase 2 work, main merge, push, or production deployment was performed.

## Reviewable candidate

- Branch: `phase-1-5-realism`; recovery started at `d93a3d4bdf304b4833f2974493c1dc4622a6a07d`. The checkpoint containing this report preserves the incoming modified tests and all saved QA artifacts alongside the recovery changes.
- Local preview: http://127.0.0.1:4174/lost-phone-os/ . This is the existing localhost preview, not a published preview.
- Latest build SHA-256: `c9839dfa328ed6eccce7212941f8b4c2b58c6ab36c447a4e4622bfe0df3ff47c`; service-worker version: `a480b098368fa505d5dc`.
- Build-input SHA-256: `cf78205f8a8b0ec8fdf5d1022c390c345db55dd6416ee074d493abed1d348cb7`. All 163 recorded build-input files still match. [Build inventory](../artifacts/phase-1-5/build.json) records individual source/output hashes, 100 successful localhost HTTP/hash comparisons, 97 precached files, and zero runtime audit findings. Its `sourceCommit` is the pre-checkpoint base; the input hashes bind the uncommitted repair exactly.
- Main remains `19c0fef87b2c2bb22c859c6b70fd166e18860df5`; existing published application implementation remains `8e49ccd840dcbf68246c90f62799bfe062a9292a`. No external deployment was needed for recovery.

## Process and saved-result recovery

All running Windows processes were inventoried with PID, parent, start time, working set and available command line. Persistent report/log sizes and timestamps were saved before recovery. No existing application or unrelated process was terminated. The performance process was active with fresh samples, not stalled: it was retained through normal completion at 23:02:44 Cairo. Its Node/browser tree then exited. No browser test runner was active at initial inspection.

The earlier browser runs were interrupted: `final-browser-suite.log` stopped during case 65/114; `final-focus-browser-suite.log` stopped during case 19/129. Neither has a terminal success report. The focused entry-notice assertions finished, but context teardown recorded a Windows UNKNOWN/write error. Zero-byte supplemental reports were treated as incomplete. Historical performance archives with `status: running` had no corresponding live task and no final outcome; their precise termination mechanism is unrecorded. They were not counted as completed measurements.

The [browser audit](../artifacts/phase-1-5/recovery/browser-audit.md) recovered 67 unique completed cases from sequential log progression and final trace assertions. All failed/interrupted files and their timestamps remain available. The complete unit, earlier browser, media and offline reports were recovered without restarting them.

## Executed verification and limits

| Check | Result and evidence |
|---|---|
| Unit/integration | Retained complete **208/208 PASS** in `tests/final-unit.json`; no redundant full unit run. The later modal repair was verified in actual browsers. |
| Earlier optimized integration | Retained Chromium 26/26 and Firefox/WebKit 52/52; earlier candidate scope remains explicit. |
| Unfinished browser recovery | **66/68 PASS**, 341.9 seconds: 62 unfinished cases plus six Firefox checks affected by the prior focus change. The two failures were WebKit opener focus and unsupported mouse-wheel input in mobile WebKit. |
| Focus/scroll repair regression | **29/30 PASS**, 200.7 seconds, on the latest build: all three engines' modal focus, shell, gestures and desktop scrolling passed. Chromium media encountered the separate initial-install decode failure described below. |
| Narrow media confirmation | **1/1 PASS**, 7.7 seconds, Chromium only, after explicit controlled/complete cache readiness. Actual decoded playback, pause, stable paused position, resume and single-player assertions retained. |
| Cumulative browser inventory | **129 latest-known passes**: Chromium 49, Firefox 40, WebKit 40. Only 30 unique cases have latest-build evidence; 99 retain explicitly identified earlier-build evidence. This is **not** a fresh 129-case pass on identical final bytes. AC-106 remains PARTIAL. See `recovery/cumulative-browser.json` for every observation and failure history. |
| Source lint | PASS, one known Fast Refresh warning in `StorageNotice.tsx`. Captured trace bundles are evidence, excluded from source lint; the initial unscoped lint's generated-bundle warnings are retained in its log. |
| Strict TypeScript / optimized build | PASS sequentially after the focus change. Offline manifest generation and 100-file HTTP/hash/budget audit PASS. |
| Offline | Recovered complete PASS in Chromium/Firefox/WebKit, interrupted-install retry, eviction repair, actual prior/current safe update, multiple-tab guard and persisted save. This report covers the measured pre-repair candidate; the focus-only rebuild did not trigger a redundant full offline run. |
| Performance | Existing run completed **30 minutes 6.820 seconds / 174 samples**, zero page errors; after-GC heap 9.75 MiB, one tracked interval, zero tracked timeouts/playing elements at Home samples. Cold/warm median FCP/LCP 4.904s/1.612s under the recorded throttling. Measurement covers pre-repair build `e78fb478…`, not the later focus-only rebuild. See [performance report](phase-1-5-performance.md). |

Every newly executed check ran sequentially. Browser tests used one worker, zero automatic retries, per-test limits and suite deadlines; an outer watchdog supplied a 30-second heartbeat and hard process-tree deadline. No deadline was reached and no indefinite process wait was used. Original 30-minute work was not restarted.

## Changes verified during recovery

WebKit discarded focus when React made the panel opener's container inert before the old passive effect read `activeElement`. Panel activation now records the actual opener before changing state. `FocusScope` captures that explicit target and restores it only when connected, visible and outside inert/hidden content. The existing focus assertion passed unchanged in all three engines. No delay or assertion suppression was added.

The edge-scroll test now explicitly selects desktop pointer mode, because mobile WebKit has no mouse-wheel automation. Physical touch scrolling remains pending. Incoming photo-count/readiness corrections and the 35-photo fixture expectations were preserved.

The failed Chromium media trace showed a native audio error before Control Center opened, about one second into a 9.6-second clip. Range requests were aborted near initial service-worker caching/claim timing; the exact cause remains unproven. The isolated controls test now requires an installed controller and complete cache before selecting media, checks native readiness/errors, and attaches cache/player diagnostics. It passed without changing application media behavior or weakening pause/resume assertions. **First-install native-media timing remains an open limitation (AC-041 PARTIAL)**; an isolated pass does not erase the original failure.

Latest byte budgets PASS: entry gzip 135,536/150,000; largest app chunk 10,745/80,000; CSS 37,903/45,000; essential cache 7,283,094/8,000,000 bytes. Actual startup timing is reported without inventing a target or claiming physical-phone performance.

## Acceptance and blockers

The [122-row acceptance matrix](../artifacts/phase-1-5/acceptance_matrix.csv) preserves every original requirement and gives each an explicit disposition, evidence, observation, provenance and environment. [Acceptance notes](phase-1-5-acceptance-notes.md) explain the remaining compound/manual gaps. Completing this ledger does not mean all gates passed.

Final dispositions: **85 PASS, 21 PARTIAL, 13 BLOCKED, 3 PENDING_APPROVAL**. No current row is left NOT_RUN or without an observed disposition.

**All 27 missing media requests remain BLOCKED: 17 images, 8 Egyptian audio recordings, and 2 exact-scene videos.** Their IDs remain in [pending-manifest.json](../public/assets/phase-1-5/pending-manifest.json) and [ASSET_REQUESTS.md](../ASSET_REQUESTS.md). Reference images/videos and English synthetic samples do not satisfy these requests.

**Physical Android Chrome and iPhone Safari checks are BLOCKED/PENDING and unperformed**, including native Arabic IME, touch edges, device playback, PDF/offline and screenshots. Manual screen-reader review and consenting Egyptian editorial/listening review remain unavailable. Automated browsers never count as physical-device evidence.

Other PARTIAL rows retain exact missing portions, including exhaustive controls/locales, several compound app actions, all-state visual signoff, first-install media timing, and one complete suite on final identical bytes. Existing visual clipping flags remain recorded; zero top-level browser errors do not resolve them. Publication actions AC-119–121 remain PENDING_APPROVAL because merging/deploying is explicitly outside this task.

## Handoff and rollback

Review the local checkpoint containing this report, the matrix and individual evidence before any release decision. The exact commit ID is supplied in the final chat handoff; the source-input hash above also binds the reviewed build independently of commit metadata. The only intended surviving task process is the existing preview server on port 4174; final process evidence records the state.

There is no production rollback to execute: main/live were untouched. The prior local source checkpoint is `d93a3d4`; the published baseline remains the main revision above. If a later decision rejects the recovery change, review/revert the local checkpoint through normal Git history while preserving saves and QA evidence; no destructive reset was performed here.

The next work is to resolve the explicitly listed media/device/manual/partial acceptance gaps and investigate first-install native playback. A new full final-artifact suite or external preview would be a separately scoped verification step. Do not start Phase 2, merge main, or deploy production from this handoff.
