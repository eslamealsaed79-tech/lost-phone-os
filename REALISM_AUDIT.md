# Qamar OS — Phase 1.6 realism audit

Audit started 11 December 2026 (Africa/Cairo). Scope: Gate 0 and the first interaction checkpoint. Phase 1.5 at `28e38e4` and its original checkout are preserved. Work continues in the existing `codex/native-motion-polish` worktree. No main merge, deployment or Phase 2.

## Evidence rules and artifact

Production preview: <http://127.0.0.1:4176/lost-phone-os/>. The optimized build is served by Vite preview. `scripts/phase16-realism-audit.mjs` records exact source and distribution SHA-256 manifests, HTTP identity, viewport, language, theme, action outcomes, screenshots and recording. Results and the interactive index live under `artifacts/phase-1-6/`. Historical native-motion recordings were made on development servers; they are retained as historical evidence, not represented as this production artifact.

Functional passes establish behavior only. Visual authenticity judgments below require looking at the rendered result and interacting with the actual surface. Automated route coverage is identified separately from manual visual review. Physical Android Chrome, iPhone Safari, OS Arabic IME and screen-reader checks remain **unverified**.

## First priority, established before implementation

| ID | Severity | Actual production reproduction | Expected behavior | Evidence/source |
| --- | --- | --- | --- | --- |
| R-001 | P1 | Messages → first conversation → pointerdown on last bubble → pointercancel → wait 720 ms. Reply/React/Copy/Forward/Delete menu still opens. | Revoke a long press when its pointer is cancelled, focus/capture is lost, the app suspends, or navigation replaces the thread. Allow small finger jitter. | `artifacts/phase-1-6/repro-before/message-cancelled-long-press.png`; `src/apps/messages/Messages.tsx` bubble pointerdown timer. |
| R-002 | P1 | Clock → Alarms → Add alarm → Escape. Home appears; reopening Clock brings the unsaved editor back. | Back closes only the editor; no alarm is created. | `repro-before/clock-editor-before-back.png`, `clock-back-leaves-app.png`; `src/apps/clock/Clock.tsx` alarm editor Cancel. |
| R-003 | P2 | Voice Memos → first available synthetic sample. Custom transport appears above a 358×40 px browser audio player. Actual duration 9.625 s. | One visible accessible transport controlling the real audio element. Existing samples remain explicitly labelled synthetic and do not fulfill pending media. | `repro-before/voice-duplicate-player.png`; `src/apps/voice/Voice.tsx`, `voice.css`. |
| R-004 | P2 | Calculator → `2 + 3 =` → App Switcher. App result is 5; preview result is 0 above history `2+3 = 5`. | Preview reflects the saved calculator value. | `repro-before/calculator-stale-switcher.png`; `src/shell/SwitcherPreview.tsx` reads nonexistent expression/display keys. |

P1 means navigation/gesture ownership breaks the expected interaction. P2 means a visible authenticity defect or missing native behavior. P0 is reserved for data loss, protected-content disclosure or a blocked core path; none established in these initial reproductions.

## Source candidates that did not reproduce as alleged

- Photos → photo → Add to album → real Chromium CDP leading-edge touch swipe: dialog closed and the viewer remained. Do not describe this tested path as a defect. Other modal/Back combinations remain backlog audit work.
- Maps leading-edge mouse drag followed by release and hover: no hover panning or stale drag was observed. Capture-loss/suspension combinations still need targeted coverage.
- Source inspection finds full-save writes on brightness/volume input. Measure input latency and serialized bytes before changing persistence architecture; existing gesture-frame measurements do not cover sliders or large saves.

## Gate 0 recovery

Recovered motion source passed typecheck, 233 unit/integration tests and a production build. Committed and pushed as `4ab54a2` on `codex/native-motion-polish`. Fresh cumulative focused verification: 36 production passes, three capability skips, three DEV interruption passes. All 103 served files match artifact `f19f419de25129ea12cae1cb9ae6022bf0c514539893885252997b264201fa17`. See `artifacts/native-motion/recovery/verification-summary.json`. Historical `artifacts/native-motion/regression-results.json` contains unfinished/failing broad verification and is preserved; that broad suite is not claimed passing. Historical captures' hook digest differs from the recovered hook and cannot certify current bytes.

The audit matrix and checkpoint outcomes are appended after execution. See `REALISM_BACKLOG.csv` for the reconciled workstreams and `RESUME.md` for the exact continuation boundary.

## Phase 1.6.1 checkpoint outcome

The four first-priority defects were fixed in the existing isolated worktree and verified against the updated production artifact. The updated artifact contains 103 files and has digest `bdbb9c735d95e30d035518774b2f37a27a5c3d8e0685ebe0703b1458c2f08a35`; every served file matched its local `dist` digest. The frozen before artifact remains bound to digest `f19f419de25129ea12cae1cb9ae6022bf0c514539893885252997b264201fa17`.

- R-001: canceled Message pointer ownership prevents the delayed contextual menu. The cross-browser regression coverage passed in Chromium, Firefox and WebKit; the targeted after capture dispatched `pointercancel`, waited 720 ms and observed zero contextual menus.
- R-002: keyboard Escape closes only the unsaved Clock alarm editor. The alarm count stayed unchanged, Clock remained visible, and reopening Clock did not restore the editor. Keyboard and deterministic edge-Back regression cases passed across all three engines.
- R-003: Voice Memos now has one visible custom transport over one hidden real audio element. The actual synthetic sample duration was 9.625 seconds; playback advanced, pause held time, and the three-engine regression passed. The sample remains explicitly synthetic and does not satisfy the pending media ledger.
- R-004: Calculator's current value and latest history are used by App Switcher. `2 + 3 =` showed `5` in the app and switcher, and protected Notes remained redacted. The three-engine regression passed.

`artifacts/phase-1-6/after-interactions/` preserves seven screenshots, one continuous browser recording, the interaction report, source/dist manifests, and before/after HTTP identity. It records zero page, console or HTTP errors, zero visible broken images and no horizontal overflow. The clean focused realism run passed 24/24 configured cases across Chromium, Firefox and WebKit with one worker and zero retries. The native-motion suite passed 33/33 executed cases with three documented capability skips (36 configured); its historical broad failures and interrupted attempts remain preserved. Standalone `artifacts/phase-1-6/performance/motion.json` passed 10/10 samples with 16.7–16.8 ms frame medians, 32.2–32.6 ms input-to-next-rAF medians, zero long tasks, zero writes and no errors.

These results establish the bounded first interaction checkpoint only. Physical devices, OS Arabic IME, screen-reader operation, subjective native authenticity, pending media, large-save measurements and later workstreams remain unverified or backlog items.

## Individual visual inspection of initial production captures

These judgments come from viewing the captured UI, in addition to the collector's actual interactions. They do not certify every app capability. Initial English/light mobile detail routes were inspected individually; remaining variants receive a separate matrix/contact-sheet review.

| App/surface | Visible finding and implication | Follow-up |
| --- | --- | --- |
| Messages | Conversation has dates, real attachments and distinct bubble directions. The separate tiny action buttons and profile/help line weaken hierarchy; cancelled long press is the first functional defect. | R-001 first; conversation design later. |
| Photos | Real project screenshot opens; information card, zoom and navigation are visible. Enlarged content and controls require a focal-point/pan/dismissal review. | R-006; preserve screenshot/clue provenance. |
| Notes | Document title/body are readable, but the textarea resize grip, folder select and bottom utility buttons expose web-form presentation. | Shared controls and document editing workstream. |
| Files | Text preview is real and readable; an underlined centered download link and sparse metadata read as a webpage. | Native preview/action presentation; retain real downloads. |
| Phone | Dialled-number call state and single cancellation action are clear. Call portrait/identity richness remains limited by the media ledger. | Review transitions/recents/voicemail later. |
| Contacts | Initials identity, useful call/message/favorite controls and grouped phone/email fields are present. | Identity assets remain pending; verify cross-app behavior. |
| Mail | Sender, recipient, date, local links and reply/forward actions are present; a transactional restaurant email uses the same plain body style as personal mail. | Heterogeneous authored layouts. |
| Browser | Cafe page has its own color/serif layout. Toolbar is dense and text-heavy. The address focus ring in this capture follows keyboard text entry and must remain accessible. | Tabs/downloads and toolbar design later. |
| Midan | Post/comment detail has identity, time and working compose controls, but sparse comment history and text-heavy action rows limit social authenticity. | Character histories, richer threads and identity continuity. |
| Maps | Streets, canal, transit, pins and a place sheet form a coherent district. Pin labels crowd at the tested zoom. | Zoom-dependent detail and inertial pan audit. |
| Voice Memos | Two visible transports are immediately distracting. Samples are accurately labelled synthetic. | R-003; do not relabel samples as character assets. |
| Calendar | Event detail connects time/place to the same cafe history; editing uses browser date/category controls. | Native scheduling and recurrence later. |
| Clock | Timer has real remaining time and pause/resume, but a number field is used for duration. Alarm Back loses the local navigation layer. | R-002; native time selection later. |
| Calculator | Dark calculator content below the light system header and a text-based history view need design reconciliation. Incorrect preview is independently reproduced. | R-004; scientific landscape later. |
| Settings | Locale/theme setup and About detail are exercised through Settings. Initial concurrent capture hit a settling timeout; isolated sequential capture passed. Grouped details are readable in both themes, but browser controls remain elsewhere. | Coherent native control design later. |
| Home | Distinct icons, badges, calendar widget, wallpaper and dock are present. Large empty area and small search affordance need a deliberate widget/spacing language. | System design workstream. |
| Control Center | Connectivity and media are functional; browser range tracks and broad tile rows need coherent native controls. | Measure sliders before changing write boundaries. |
| Notifications | Real grouped fictional history and dismiss actions are present. Header spacing/cards need hierarchy review across themes/RTL. | Notification/shade design later. |
| App Switcher | Cards show read-only app view models rather than exact current UI; Calculator's value is wrong. | R-004; accurate route previews remain broader backlog. |

Lock, passcode, folder, search and game-control surfaces are captured and exercised by the collector. The game menu is separate from fictional Settings. Their gesture/focus behavior is also covered by focused native-motion tests; physical finger feel remains unverified.

## Completed before matrix

`artifacts/phase-1-6/before-sequential/index.html` is the full interactive production audit: 388 captures, one actual recording, eight contact sheets, source/dist manifests and HTTP identity. English/Arabic × light/dark × mobile/desktop were exercised through normal UI. The initial full run passed 115/120 app sequences and 56/56 system sequences. Five Photos assertions read styles before React committed the successful zoom; screenshots established the harness race. The corrected bounded-poll supplement under `before-supplement/` passed 16/16 Photos/Voice sequences across all eight variants, including real custom-control playback. Cumulative coverage is **120/120 app sequences and 56/56 system sequences**, not a claim of a single flawless run or exhaustive native authenticity. Zero recorded application errors, visible broken images or horizontal overflow in these captures.

The earlier concurrent attempt in `before/` remains preserved with its Settings timeout, completed English/light video, partial dark coverage and interruption. Host memory pressure required sequential browser work. Production source and dist stayed unchanged during each completed capture run. The before artifact's authoritative source digest is `2532a149d64c691a846a7dcf173e4e9ea5059237123216e0e6f04bb4fc91c165`; the collector began at parent `28e38e4` before the source checkpoint commit. No modified production bytes were hidden by that parent hash.
