# Phase 1.5 media reliability investigation

11 December 2026, Africa/Cairo. Production media and all existing playback assertions remain intact.

## Firefox AC-041

Independently inspected the failed native player attachment and network response from [creative CI run 48752498913](https://github.com/eslamealsaed79-tech/lost-phone-os/actions/runs/48752498913), commit d334092. The player had `currentTime: 0.405525`, `duration: 9.625`, `readyState: 4`, `paused: false`, and native error **code 3, `OnMediaSinkAudioError`**. Cache readiness was 97/97. Its WAV response was a complete HTTP 206 (`bytes 0-308045/308046`), matching the supplied 308,046-byte local WAV. This failure is not evidence of absent assets or an incomplete cache.

Mozilla's [MediaDecoderStateMachine source](https://github.com/mozilla/gecko-dev/blob/master/dom/media/MediaDecoderStateMachine.cpp) reports `OnMediaSinkAudioError` for audio output sink startup failure; audio-only playback deliberately fails when sound output cannot start. The supplied WAV plays through the unchanged exact AC-041 assertion on local Windows Firefox (13.4s, zero retries). See `artifacts/phase-1-5/tests/media-baseline-ac041.json` and `media-ci-d334092-diagnosis.json`.

The creative/completion CI workflow now starts a PulseAudio null sink and verifies it exists before browser media tests. This gives headless Linux a genuine system output for decoded samples. It does not mute the player, mock decoding, change native errors, omit browsers, suppress assertions, or permit an AC-041 exception. The read-only verification workflow also runs on `phase-1-5-completion`; it has no Pages publication job. Original CI traces are preserved outside public assets at `C:/Users/eslam/.codex/evidence/lost-phone-os/ci-d334092`, with extracted diagnostics alongside them.

**Linux confirmation is pending an actual completion-branch workflow run.** Windows has no usable Linux/WSL environment. The PulseAudio change must not be described as a verified CI fix until that run passes with the original assertions.

## First-install native playback

The old Chromium failure near initial service-worker claim was investigated separately. No failure has been reproduced on the supplied baseline using a controlled HTTP fault harness. `scripts/verify-first-install-media.mjs` runs against real optimized files, not the development server:

- Native audio starts while the first service worker is still installing and the page has no controller. The audio precache fetch and final shell response are held until the player has advanced past 0.15 seconds.
- A deliberately slow HTTP 206 audio stream stays in flight while the precache is released and the worker claims the page. The report records request times and the native `controllerchange` event.
- Playback continues beyond takeover with no native error. Control Center pauses the actual element, its position remains stable, resume advances it, and exactly one media element plays.
- Offline reload retains the selected recording and successfully plays the cached source, still with no native error or page errors.

Both the initial takeover harness and the stronger same-source precache overlap run passed in Chromium, Firefox and WebKit on Windows. Reports: `artifacts/phase-1-5/tests/first-install-baseline/report.json` and `first-install-overlap-baseline/report.json`. These bind the inspected baseline worker by SHA-256. The final integrated build must run the same harness; local baseline passes do not erase the historical failure or prove every physical-device/network combination reliable.

No speculative application retry or automatic error clearing was added. The remaining original first-install failure cause is unproven; the new regression specifically covers takeover, concurrent precache/range requests, actual playback controls and offline continuation. Required original Egyptian recordings and exact-scene videos remain separate asset gates.
