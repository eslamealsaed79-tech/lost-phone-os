# Native Motion & Touch evidence

The original checkout at `C:/Users/eslam/Desktop/Game` remains on verified checkpoint `28e38e4`. Implementation and evidence are isolated in branch `codex/native-motion-polish`, under `C:/Users/eslam/.codex/worktrees/native-motion-polish/Game`. No publication or Phase 2 work is part of this pass.

## RECOVERY CURRENT

Recovery date: 11 December 2026. Read [verification-summary.json](recovery/verification-summary.json) for current per-case results, attempts, exclusions and limits. The tested production artifact has SHA-256 `f19f419de25129ea12cae1cb9ae6022bf0c514539893885252997b264201fa17`; [the manifest](recovery/production-build-manifest.json) records all 103 files and matching HTTP responses from `http://127.0.0.1:4176/lost-phone-os/`.

Typecheck, build and 233 unit/integration tests passed. Lint exited zero with warnings. Current focused browser recovery combines 36 unique production passes, three capability skips and three additional development-only interruption passes. No application source was changed to obtain these recovery passes. Harness changes make synthetic velocity timestamps deterministic, use intentional held-distance thresholds, distinguish live controls from inert exit copies, and allow 180 seconds for the 30-launch aggregate.

This is cumulative focused coverage, not a clean rerun of the old broad matrix. [The initial production report](recovery/production-native.json) retains three failed attempts, [the corrected focused report](recovery/production-harness-corrected.json) retains one unexpected WebKit browser/context closure, [an unchanged isolated WebKit rerun](recovery/production-webkit-all-apps.json) passed, and [development-only interruption](recovery/dev-interruption.json) passed all three engines. The cause of the browser closure is unknown. Its transient trace was cleared before archival; its JSON error, stack and duration remain. The older [broad report](regression-results.json), with 149 passes, eight unexpected results and two skips, remains historical and is not certified by these focused checks.

The recordings, screenshots and performance figures below are **historical development-server evidence**. Their after hook digest is `a0e79e6232806390e173b1c8ca613d018e92fb40b80666d217650add85370247`; the current hook digest is `958ac03eedc66bab6e60dc7862c60013e15ff7e163ff46a51b6e4304da4ba4da`. They do not identify the current production artifact. No fresh frame pacing, input latency or long-task measurement was collected during recovery. Browser navigation durations must not be reported as input latency.

Current checks cover English/default light mobile app suspension plus a separate Arabic pagination/Back scenario. The Phase 1.6 full locale/theme/viewport audit remains separate. CDP native touch is Chromium-only, mobile WebKit mouse wheel is unsupported, and actual Android Chrome, iPhone Safari, OS Arabic IME and screen readers remain unverified. Automated passes do not establish subjective visual or native interaction authenticity. The pending-media ledger remains unchanged; nothing was deployed.

Open [review.html](review.html) for side-by-side video players, pointer/keyboard screenshots and the performance table. With the motion Vite server running, the review is also available at [localhost:4175/artifacts/native-motion/review.html](http://127.0.0.1:4175/artifacts/native-motion/review.html). The manual phone preview is [localhost:4175](http://127.0.0.1:4175/).

## Recordings and focus

- [Before recording](before/before.webm): original source at `28e38e4`, served locally on port 4184.
- [After recording](after/after.webm): isolated motion implementation, served locally on port 4175.
- [Before pointer focus](before/pointer-panel-focus.png) and [after pointer focus](after/pointer-panel-focus.png).
- [Before keyboard focus](before/keyboard-panel-focus.png) and [after keyboard focus](after/keyboard-panel-focus.png).

Both videos use the same flow: pointer opens Control Center; dock app launch; nested conversation and edge Back; Home pagination; Utilities folder and Calculator launch/reverse Home; shade and Control Center drag/reversal/cancellation; lock screen drag and keypad cancellation/unlock; keyboard panel focus; App Switcher horizontal cards and vertical dismissal. Gestures are actual Chromium CDP touch input; buttons and keyboard use Playwright. The videos show the public phone surface, without developer controls. Actions share a sequence, not guaranteed timestamps; play independently to compare a specific gesture.

The pointer-opened Close control previously computed a `3px solid rgb(121, 173, 255)` outline. After the change, its outline is `0px solid rgba(0, 0, 0, 0)`. Keyboard-opened Close retains the 3px blue outline. The after keyboard ring is implemented through explicit modality and need not match the browser's `:focus-visible` heuristic. Both final recordings contain zero page errors.

## Continuous-input performance

Each probe makes five warm drags with a direction reversal and 40 continuous touch moves per drag. Metrics exclude recognition/mount and release/settle. Browser: Chromium 159.0.8154.6, headless mobile emulation, 390×844, device scale factor 1. Final after probes ran sequentially while the regression browser matrix was paused, without video encoding or screenshots.

| Scenario | Finger-follow while held | Browser cancellations | Layouts per 40 moves | Motion store writes | Median frame interval | p95 frame interval |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home before | 0/5 | 0 | 0 | 0 | 16.7 ms | 16.7–16.8 ms |
| Home after | 5/5 | 0 | 1 | 0 | 16.7 ms | 16.7–16.8 ms |
| Shade before | 0/5 | 5 | 0 | 0 | 16.7 ms | 33.3–33.4 ms |
| Shade after | 5/5 | 0 | 0 | 0 | 16.7 ms | 16.7–16.8 ms |

Baseline Home received pointer moves but waited for release; the shade yielded to browser scrolling after one move. The after probes require an active gesture, a nonzero held transform and no pointer cancellation, and exit unsuccessfully if those conditions fail. All 200 continuous moves were received in each final after scenario.

After shade movement caused zero measured layouts across all five drags. Home incurred one small layout per drag (0.165–0.508 ms), rather than layout work on each move. The output is therefore evidence for avoiding per-frame layout, not a claim of zero layout throughout every interaction. Style recalculation still occurs when transform styles change (roughly one per drawn move); measured per-drag style time was 3.36–12.79 ms for Home and 7.18–14.69 ms for shade.

All observed device-store notifications during continuous input were runtime clock writes. Motion generated zero additional store writes, including during direction reversal. The 1 Hz clock remained enabled. There was one ≥50 ms long task in the final Home samples and six in the shade samples; timestamps/durations are retained in the JSON. The host occasionally paused longer between dispatched moves, so rounds differ in elapsed time and clock ticks. Results demonstrate transform-based handling and frame intervals close to a 60 Hz budget for these samples. They do **not** certify sustained 60 FPS on physical smartphones; real-device manual review remains necessary.

The complete recorded flows had a median interval of 16.7 ms and p95 of 33.3 ms both before and after. These figures include cold route rendering, screenshots and video encoding and are not isolated spring/gesture benchmarks. Full-flow layout count increased from 25 to 87 while enabling actual animated surfaces and exit layers; layout duration was 0.249 s before and 0.267 s after. These whole-flow totals must not be presented as a blanket performance improvement.

Raw data:

- [Before flow metrics](before/metrics.json), [after flow metrics](after/metrics.json).
- [Before Home](before/page-performance.json), [after Home](after/page-performance.json).
- [Before shade](before/shade-performance.json), [after shade](after/shade-performance.json).
- [Summary table data](summary.json), [source hashes](source-hashes.json).

## Source identity and reproduction

Final after video and both after performance JSON files contain matching SHA256 hashes for all eight relevant source files. They were checked against the working files after capture. [source-hashes.json](source-hashes.json) contains the complete before/after manifest. The after hook hash is `a0e79e6232806390e173b1c8ca613d018e92fb40b80666d217650add85370247`; the after App hash is `727f2d2a37f143b9ac3f0d4c8fe4bb1ddf57623ce70c7e7bcfdf0e7da7e3672a`. The baseline motion/modality files are absent and have null hashes. The source checkpoint in the after JSON is the parent checkpoint because capture occurred before the implementation commit; hashes identify the actual captured source.

From the isolated worktree, prefix commands with `rtk` as required by the local instructions:

```powershell
rtk npm run dev -- --host 127.0.0.1 --port 4175 --strictPort --bypass-lock
rtk proxy node scripts/capture-native-motion.mjs after http://127.0.0.1:4175
rtk proxy node scripts/measure-native-motion.mjs after http://127.0.0.1:4175 page
rtk proxy node scripts/measure-native-motion.mjs after http://127.0.0.1:4175 shade
rtk proxy node scripts/report-native-motion.mjs
```

Before recording uses the unchanged original source dev server at port 4184 and the `before` label. Do not run browser tests or captures concurrently when collecting frame-pacing evidence. The 650/700 ms harness observation windows allow recorded settling and do not introduce delays in the application.
