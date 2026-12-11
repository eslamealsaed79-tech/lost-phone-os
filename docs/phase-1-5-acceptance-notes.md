# Current Phase 1.5 completion acceptance — 11 December 2026

This section supersedes the historical dispositions below. [Completion review](phase-1-5-completion-review.md) records verified source 2b7062ef5edcec4d63fc4dab9dd5152e0b85c93e and artifact 6a63041b4c0485687030277f04b5af5bf7c1a791148a75f2d047e403e5d5e68c. Hosted Linux run48775356020 passed all204 production browser cases (74 Chromium,65 Firefox,65 WebKit), no failures/skips/flakes/retries or waivers. All103 hosted output files match local dist. Local cumulative coverage is separately audited; its original interrupted run is not a complete pass.

The reconciled122 original requirements have **103 PASS,3 PARTIAL,13 BLOCKED,3 PENDING_APPROVAL**. First6 columns remain unchanged. Dedicated executed software scenarios close AC022/026/031/032/039/041/042/046/055/063/072/076/078/089/097/098/106/108. AC105 includes current static/unit/build/HTTP evidence; AC117 includes current startup/15-app metrics while keeping the historical30-minute soak bound to its earlier artifact. See [machine audit](../artifacts/phase-1-5/completion/acceptance-audit.json).

The3 PARTIAL rows remain AC033 (actual Arabic OS IME), AC034 (physical touch edges), AC099 (consenting Egyptian editorial review). The13 BLOCKED rows remain AC056/062/065/067/079/080/101/102/103/104 (production media), AC109/110 (actual Android/iPhone), AC111 (manual screen-reader review). The cafe is imported;23 pending media requests remain:13 images,8 Egyptian audio,2 videos. Approved identity references are nonpublic generation references and do not satisfy missing production media. AC119–121 remain PENDING_APPROVAL for main/publication. No Phase2 or deployment.

All previous failures, traces, screenshot sets, measured scopes and historical dispositions below remain retained. Current evidence changes the matrix only where executed results support it; unavailable media/manual/device work is not waived.

---

# Phase 1.5 acceptance evidence notes

Recovered 10 December 2026 (Africa/Cairo). The CSV preserves all 122 original IDs, gates, priorities, areas, actions and expected results. Every row has a disposition, evidence, observed result, provenance and environment. PASS means sufficient executed evidence for that row; PARTIAL records the exact unverified portion; BLOCKED requires unavailable media/devices/reviewers; PENDING_APPROVAL records explicitly prohibited publication actions. A completed ledger is not whole-phase release approval.

## Candidate and evidence provenance

The final verified local artifact is SHA256 `c9839dfa328ed6eccce7212941f8b4c2b58c6ab36c447a4e4622bfe0df3ff47c`, service-worker version `a480b098368fa505d5dc`, with97cached files/7,283,094bytes and100/100HTTP/hash matches, zero findings. [Build inventory](../artifacts/phase-1-5/build.json) records the artifact digest. Its sourceCommit field is the preceding `d93a3d4` checkpoint; the verified minimal focus changes are included in the new local checkpoint containing the [final handoff](phase-1-5-handoff.md). Main remains `19c0fef87b2c2bb22c859c6b70fd166e18860df5`. Preview is local-only: `http://127.0.0.1:4174/lost-phone-os/`. No public preview, main merge, production deployment or Phase2 work is implied.

[Full unit report](../artifacts/phase-1-5/tests/final-unit.json) retains a complete208/208pass from20:14Z. The latest minimal source passed final lint with one existing FastRefresh warning, strict typecheck, optimized build and scoped browser verification; recorded logs are under `artifacts/phase-1-5/recovery/final-*`. The complete earlier unit run was not redundantly repeated.

[Cumulative browser evidence](../artifacts/phase-1-5/recovery/cumulative-browser.json) records129latest-known per-case PASS outcomes across candidate builds: Chromium49,Firefox40,WebKit40. Thirty cases have latest evidence on final`c9839dfa…`;57retain evidence on`e78fb478…` and42on`c31fe48a…`. This is cumulative behavior evidence, not one complete129-case run on exact final bytes. AC-106 remains PARTIAL. Original failed/interrupted reports and per-case observation history remain intact; the acceptance audit launched no tests.

## Runtime and app mapping

- AC-004–014: `kernel.test.ts` exercises duplicate IDs, reentrant atomic order, malformed sender/tree mutation, one real transition, durable IDs, equal-time order, backwards time and lifecycle/reset/package generation cancellation. Communications integration adds actual queued replies and reload recovery.
- AC-015–021: the same recovered report exercises v2 migration, corrupt/unsupported quarantine, quota-denied save/retry, atomic prior-record retention, second-writer conflict, validated import/export and preservation of an unrelated origin key during scoped reset. `runtime.test.ts` and `review.test.ts` add malformed nested values, routes, notifications and saved foreground recovery.
- AC-024/069–075: central access and optional-schema/media URL tests reject unsafe remote/scheme/traversal resources and guard locked parent/child metadata, previews, events, recents and attachment aliases. Actual Notes/Files rendered components require authorization and decoded display before successful view events.
- AC-047–055: retained Messages JSON reports expose initial harness failures, corrected draft pass, corrected explicit Wi-Fi reconnect pass, actual Arabic normalized snippet navigation, source-specific reply/reaction/forward/delete, group authors, gated picker and actual image/document routes. Synthetic composition events do not substitute for an actual phone IME.
- AC-057–061/064: provider, communications integration, media and Maps/Phone component tests establish distinct call outcomes, cancel/decline, second-call guard, source-scoped speaker, reload interruption and actual chronology. Missing Egyptian call audio keeps AC-056/062 blocked.
- AC-066/068 and AC-082–096: actual rendered component and retained normal-player browser evidence cover gallery actions and failed-image retry, independent Midan story/DM/privacy/graph state, local browser templates/history, Mail thread/draft/attachment policy, coherent map route/visit policy, Cairo time/alarms/reminders, and calculator semantics. The CSV identifies incomplete compound action sequences instead of inferring them from implementation alone.

## Offline evidence recovered as complete

[Offline report](../artifacts/phase-1-5/tests/offline/report.json) completed at `2026-12-10T20:32:28.382Z`, `passed: true`, no errors. It establishes AC-112–116 on optimized local Chromium, Firefox and WebKit: full cache readiness; mixed-language message reload; decoded photos; cached audio/video advancement and seeking; valid/suffix 206 and invalid 416 ranges; actual local PDF; eviction/not-ready and explicit repair. It also records interrupted first install/delete-partial/retry and an actual prior-to-current build update with a multiple-tab activation guard and retained message. No redundant rerun is needed.

## Explicit media and physical blockers

[Pending manifest](../public/assets/phase-1-5/pending-manifest.json), [asset requests](../ASSET_REQUESTS.md) and [pipeline evidence](../artifacts/phase-1-5/assets/pipeline-verification.json) retain exactly **27 blocked requests: 17 images, 8 audio, 2 exact-scene videos**. Ready inventory has 17 distinct hashes and licenses/provenance; two actual implemented UI screenshot requests were completed. Forty-two earlier decode/play/seek observations were reused only after exact hash matching; six new image decodes cover the two UI screenshots in all three engines. Five English baseline samples have measured PCM waveforms. Licensed historical videos, saved reference photos and English synthetic samples are functional evidence, not fulfillment of fictional identity/casual-photo/Egyptian-voice/exact-scene requirements.

Blocked media acceptance rows are AC-056, 062, 065, 067, 079, 080, 101–104. Functionality that does pass is separately described in each blocked row. No pending file has been promoted to a runtime source. Image/voice/video blocker reasons are retained as historical tool/delivery evidence; this recovery does not retry generation or paid services.

Physical Android Chrome (AC-109) and actual iPhone Safari (AC-110) remain BLOCKED. Device model/OS/browser, native Arabic keyboard, real touch edges, autoplay/speaker, PDF/offline and screenshots are unperformed. Manual screen-reader review (AC-111) is BLOCKED; consenting Egyptian editorial/listening review remains unavailable (AC-099 partial and AC-103 blocked). Desktop Chromium/Firefox/WebKit and viewport simulation never count as physical-device evidence.

## Remaining acceptance limits

The table below lists compound requirements with recovered partial coverage. Browser recovery may close rows backed by actual terminal/report evidence; unmatched manual or exhaustive portions remain partial.

| ID | Disposition | Specific remaining limit |
|---|---|---|
| AC-022 | PARTIAL | Optimized call flow observes absence of dev fixture controls and build has no debug findings. A dedicated assertion for all global-store/privileged surfaces under ?dev=1 is not recovered. |
| AC-026 | PARTIAL | Pointer paging, representative search, utility folder and all installed app launch helpers exercised. Exhaustive no-dead-control review of every Home/folder/search item is not established by existing assertions. |
| AC-031 | PARTIAL | Device lock blocks protected content/metadata and hides workspace. Direct locked protected-detail switcher/background visual-leak scenario is not completely evidenced. |
| AC-032 | PARTIAL | Nested lock routes and Browser back/forward tested. Exhaustive nested folder/detail shell Back stack and duplicate-navigation checks remain unverified. |
| AC-033 | PARTIAL | Synthetic composition Enter/Home/Escape preserves Arabic draft and does not send; editable Home/Shift+Enter behavior exercised. Actual OS Arabic IME requires a physical device/keyboard check. |
| AC-034 | PARTIAL | Desktop emulated edge-scroll route preservation passes all three engines on final c9839dfa candidate after narrow WebKit harness correction. Original failure retained. Actual physical touch-edge/scroll gesture fallback checks remain unperformed and pending. |
| AC-039 | PARTIAL | Notification deep link and clear-all persist through reload. Grouped individual removal plus all badge/read semantics are not fully asserted. |
| AC-041 | PARTIAL | Final Firefox/WebKit actual Control Center pause/resume pass. Chromium initially reported native decode/abort failure; targeted confirmation passes unchanged playback assertions after SW controller and97/97cache-ready state. Cause of initial-install failure unproven and unresolved; prior error/trace preserved. |
| AC-042 | PARTIAL | Arabic shell/search/Messages mixed direction and authored-text preservation verified. All app controls in both locale directions have extensive captures but no exhaustive translation/signoff audit. |
| AC-046 | PARTIAL | Incoming unread derivation and receipt state tested. A dedicated pinned-then-recency ordering/old-conversation timestamp UI assertion is not recovered. |
| AC-055 | PARTIAL | Actual decoded image attachment and local seminar document route pass. All internal URL/document/audio attachment variants are not individually exercised; missing character audio remains blocked separately. |
| AC-063 | PARTIAL | Favorite, keypad validation, explicit SMS-channel routing and local call flow pass; exhaustive normalized contact-search and no-native-tel/permission UI review not separately evidenced. |
| AC-072 | PARTIAL | Body edit/reload and accessible soft-delete/restore pass. Full title/checklist/pin/move/sort action sequence has no complete executed evidence. |
| AC-076 | PARTIAL | Nested protected folder entry and successful view/recents covered. Comprehensive grid/list/sort/back hierarchy behavior is not fully exercised. |
| AC-078 | PARTIAL | Unknown restored resource produces useful error without false event. A corrupt/unsupported actual file payload is not independently verified. |
| AC-089 | PARTIAL | Offline vector map pan/zoom, place and planned route state pass; explicit map-search query behavior and exhaustive remote-tile-request audit not independently asserted. |
| AC-097 | PARTIAL | Representative connectivity, brightness, theme, locale and call-specific volume effects verified. Exhaustive all-supported-settings persistence/no-native-hardware review not recovered. |
| AC-098 | PARTIAL | In-world Settings excludes reset; actual About/date views captured. Exhaustive production unrestricted-clock/PIN leak assertion across settings is not recovered. |
| AC-099 | PARTIAL | 107 authored messages across 13 conversations have uneven gaps, explicit senders and distinct documented voices; model/editorial review retained. Consenting Egyptian human immersion review remains unavailable. |
| AC-106 | PARTIAL | 129latest-known cases PASS cumulatively across candidate builds: Chromium49,Firefox40,WebKit40;30cases measured on final c9839dfa. Final scoped run29pass/1Chromiumdecodefailure then1cache-ready diagnostic pass; first-install cause unproven. One complete129-case run on exactfinal bytes deliberately not repeated; no exact-full-pass claim. |
| AC-108 | PARTIAL | Extensive actual screen captures in English/light and Arabic/dark retain candidate hashes/errors/layout observations; latest shell 28 captures unchanged SW, zero errors. All four locale/theme combinations and every app state are not exhaustively signed off. |

Publication actions AC-119–121 are PENDING_APPROVAL because the user explicitly forbids main merge and production deployment. Phase2 has not started. AC-118/122 pass the local preview/evidence/checkpoint handoff requirements through the report-containing checkpoint. No public/deployed Phase1.5 acceptance pass is claimed.

## Final recovery dispositions

The per-case [browser audit](../artifacts/phase-1-5/recovery/browser-audit.json) recovers all nine Chromium responsive viewports from pre-focus candidate log ordinals36–44. These completed checks were excluded from the68-case recovery inventory and satisfy AC-107 at their recorded candidate scope.

The bounded one-worker [68-case recovery report](../artifacts/phase-1-5/recovery/browser-recovery.json) completed66PASS/2FAIL in341.295s. It reproduced WebKit modal focus return and ordinary edge-scroll issues. The minimal source focus correction then passed all three engines in the [30-case scoped report](../artifacts/phase-1-5/recovery/focus-repair-browser.json):29PASS/1Chromium media failure. AC-043 is PASS; desktop scroll assertions pass in all engines but physical touch scrolling remains pending, so AC-034 is PARTIAL. Original reports/traces remain preserved.

The Chromium media failure reported native decode/abort behavior. A [targeted confirmation](../artifacts/phase-1-5/recovery/media-confirmation.json) passed every original playback/control assertion after waiting for the service-worker controller and97/97cache-ready state, with no playback error in that successful observation. The initial-install failure cause is unproven; the diagnostic pass does not establish that it was only a race. AC-041 remains PARTIAL despite cumulative latest-known test outcomes all being PASS.

AC-105 is PASS for cumulative retained208unit cases plus final changed-source lint/typecheck/build/scoped browser and100HTTP/hash/budget checks. AC-106 remains PARTIAL because one complete129-case suite on final bytes was deliberately not repeated. Final byte budgets:entryJSgzip135,536/150,000;largestappJSgzip10,745/80,000;CSSgzip37,903/45,000;essentialcache7,283,094/8,000,000bytes.

AC-117 measurement acceptance stays PASS: [performance summary](../artifacts/phase-1-5/recovery/performance-summary.json) recovers30m6.820s,174samples,0pageerrors on the explicitly earlier`e78fb478…` build. Cold/warm medianFCP/LCP4904/1612ms, sampled heap/long tasks and page instrumentation limits are reported in [performance notes](phase-1-5-performance.md). No FCP/LCP or heap ceiling was invented, and the measured session does not certify the later focus repair.

The final disposition count is **85PASS,21PARTIAL,13BLOCKED,3PENDING_APPROVAL**. All122original requirement columns remain unchanged. The27media requests, physical Android/iPhone and manual screen-reader checks remain BLOCKED/PENDING; no browser result promotes them. The [handoff](phase-1-5-handoff.md) records checkpoint/preview/rollback and exact next steps.
