# Phase 1.5 Completion review

11 December 2026 (Africa/Cairo). The remaining software completion gates passed on `phase-1-5-completion`. Verification source is `2b7062ef5edcec4d63fc4dab9dd5152e0b85c93e`; subsequent checkpoint changes contain evidence and documentation only. This does not approve a release or certify unavailable media and manual/device checks.

## Production verification

[Hosted Linux run 48775356020](https://github.com/eslamealsaed79-tech/lost-phone-os/actions/runs/48775356020) succeeded. Its single complete production suite passed **204/204**: Chromium **74**, Firefox **65**, WebKit **65**, with **zero failures, skips, flakes or retries**. It took 914.030 seconds. Lint, strict TypeScript, 218 unit/integration tests, optimized build, real PulseAudio output, media verification and first-install takeover also passed. The workflow used no media exception or waiver.

The [CI result](../artifacts/phase-1-5/completion/ci-result.json), [complete browser report](../artifacts/phase-1-5/completion/ci-evidence/ci-browser.json) and run-specific logs/artifacts preserve these results. Local results are separately cumulative: the original 20-minute process stopped after case191, retaining two harness failures; the previously unfinished 13 WebKit cases, corrected settings scenario and corrected media scenario subsequently passed. That interrupted run has not been relabeled as a full pass.

The WebKit AC-041 failure clicked its native Rewind control while assuming that coordinate meant Play. The trace showed ready audio and no decode error. The test now uses the existing accessible Play recording button on the same native audio element; track, advancing playback time, native errors, Control Center pause, stable paused position, resumed advancement and single-player assertions remain. The [investigation](phase-1-5-ac041-native-control-review.md) retains the original trace and 3/3 targeted confirmation.

The first-install harness now distinguishes actual worker precache requests from native media requests using the worker referrer. Linux WebKit legitimately uses a normal GET, while Chromium/Firefox use ranged GETs. The final native response chunk stays pending through the actual controllerchange event. All three hosted engines proved an overlapping native request, active playback at takeover, working pause/resume and offline continuation with no media/page errors. Earlier failed runs `48768362785` and `48770394310` remain preserved, with diagnoses and local confirmations.

The compound settings test retains all69 slider keypresses, multiple panels, two reloads and original assertions within a60-second aggregate budget. It passed locally and in the hosted suite.

## Exact artifact and retained evidence

- Production artifact SHA-256: `6a63041b4c0485687030277f04b5af5bf7c1a791148a75f2d047e403e5d5e68c`.
- Worker version: `868b3b2112d1d65ea147`; worker SHA-256: `2ef025a0f8f686baa59263bae1df97a9d62797cc6f0a2966d4d46e1b079f7d3f`.
- All168 recorded source files and103 output files match the frozen build. All103 downloaded hosted files match local bytes. Fresh localhost HTTP/hash verification passed103/103.
- [Build inventory](../artifacts/phase-1-5/completion/build.json), [source/evidence binding](../artifacts/phase-1-5/completion/evidence-binding.json), [fresh HTTP inventory](../artifacts/phase-1-5/completion/final-http-build.json) and [hosted equivalence](../artifacts/phase-1-5/completion/ci-evidence/48775356020/artifact-equivalence.json) record exact provenance. Original build snapshots are preserved. Application files were not rebuilt or changed during this resumed session.
- [Final offline report](../artifacts/phase-1-5/completion/offline/report.json): all three engines passed offline playback/seek, valid/suffix/invalid ranges, photos/PDF, persisted save and eviction repair. Separate Chromium fault scenarios passed interrupted initial installation and actual prior-to-current update persistence/multiple-tab guard.
- Retained current148 captures cover all15 apps in four locale/theme combinations, with60 localized checks, zero page errors, overflow or broken visible images. The earlier204 creative captures retain their own build scope. No capture set was regenerated. [Visual review](phase-1-5-completion-visual.md).
- Same-save English → Arabic → English passed30 app checks; all432 authored strings remained identical. [Roundtrip report](../artifacts/phase-1-5/completion/language-roundtrip/report.json).

## Performance

Recovered current-build measurements already completed successfully and were hash-verified rather than repeated. Three cold and three warm starts measured median FCP/LCP **2252ms /464ms** under the documented desktop conditions. All15 app search/open/Home sequences passed; median measured sequence duration was **631.907ms**, with zero errors/overflow/playing media at Home and **8,975,508 bytes** heap after explicit GC. These sequence timings include automation and are not browser INP or physical-phone latency.

All byte budgets pass: entry JS gzip135,887/150,000; largest app10,896/80,000; CSS39,321/45,000; essential cache7,509,279/8,000,000. No startup or heap ceiling was invented. The historical30m6.820s/174-sample soak remains bound to its earlier artifact; it was not repeated or promoted to a final-build soak. [Measurements and limits](phase-1-5-performance.md), [current summary](../artifacts/phase-1-5/completion/performance/summary.json).

## Acceptance and remaining limits

The122-row [acceptance matrix](../artifacts/phase-1-5/acceptance_matrix.csv) preserves all original requirement columns and records **103 PASS,3 PARTIAL,13 BLOCKED,3 PENDING_APPROVAL**. [Machine audit](../artifacts/phase-1-5/completion/acceptance-audit.json) and [acceptance notes](phase-1-5-acceptance-notes.md) distinguish executed software coverage from the remaining requirements.

The cafe asset is imported. **23 media requests remain pending:13 images,8 Egyptian recordings,2 exact-scene videos.** Three approved identity references remain nonpublic generation references. The mirrored Sara side was rejected; existing reference/sample playback does not satisfy missing production deliverables. [V3 review](phase-1-5-image-handoff-v3-review.md), [pending manifest](../public/assets/phase-1-5/pending-manifest.json).

AC-033 retains actual Arabic OS IME verification; AC-034 retains physical touch-edge behavior; AC-099 retains consenting Egyptian editorial review. Actual Android Chrome/iPhone Safari and manual screen-reader review remain blocked, as do the affected media requirements. Automated WebKit is not physical iPhone evidence. Publication AC-119–121 awaits explicit user approval. Phase2 has not started.

## Preview, checkpoint and rollback

The frozen local preview is running at [http://127.0.0.1:4174/lost-phone-os/](http://127.0.0.1:4174/lost-phone-os/) and opened in Codex. Restart after closing the task with `rtk npm run preview -- --host 127.0.0.1 --port 4174 --strictPort` from the workspace; existing dist is the verified artifact.

The verified source is pushed to `origin/phase-1-5-completion`; the report/evidence checkpoint is its descendant with identical application bytes. Final chat records its exact commit. [RESUME](../RESUME.md) and [progress](../PROGRESS.md) retain the continuation state. Earlier checkpoints and failures remain available. Main is unchanged at `cb5ba1e1ab5b92055ba8e1ba0ab6c404974407fc`; no merge or deployment occurred. There is no production rollback to perform. For later source rollback, inspect/revert the relevant completion commits through normal Git history while preserving saves and evidence; avoid resetting the shared working tree. Any main merge, deployment or Phase2 requires the user's approval.
