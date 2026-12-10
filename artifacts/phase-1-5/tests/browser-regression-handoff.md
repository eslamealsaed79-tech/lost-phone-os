# Phase 1.5 browser regression continuation

Continuation from `e348e61`; existing integrated implementation was retained. No publication, Phase 2 work, main-branch edits or resets were performed by this browser QA task.

## Evidence retained without unnecessary reruns

- `chromium-integration.json` is a UTF-16LE JSON report from before resume: 26 expected, zero unexpected/skipped/flaky, 127.458 seconds. This was inspected instead of repeated on the original candidate.
- `remaining-engines.json` / `.log`: Firefox and WebKit 26 each, **52/52 passed**, zero unexpected/skipped/flaky, 385.025 seconds, on the checkpoint candidate. This run completed before subsequent fixes and final media ingestion. It is not the final-candidate gate.

## Genuine defects corrected

- The Messages conversation index applied different Arabic normalization to its content and query. A query using `إسمَاء` could not match the authored `أسماء`. Both sides now use the shared `normalizeSearch`; the optimized browser case verifies the matching snippet, jump to the older message and thread highlight.
- Message action, reply cancellation, attachment and send accessible labels were hard-coded in English. All four now follow the active interface language.
- The photo deletion regression now records the library count before the action and checks its decrement, preserving the deletion/restore assertion when the delivered screenshot pipeline extends the library. It also requires at least the existing 33-media enhanced library.

## New meaningful acceptance coverage

`e2e/phase15-messages.spec.ts` adds six optimized normal-player cases:

| Acceptance | Observed flow |
|---|---|
| AC-033 | Composition Enter, Home and Escape preserve Arabic draft; Enter does not send during composition; editable Home and Shift+Enter retain expected editing behavior |
| AC-047, AC-048 | Airplane queues the send, explicit reconnect progresses delivery and read, Sara replies in two distinct bursts once |
| AC-049 | Text, attachment and reply drafts remain independent across Sara/Omar and reload |
| AC-051 | Arabic alef/vowel normalization produces correct snippet, scroll target and thread highlight |
| AC-052 | Incoming reply while reading old messages preserves scroll and offers the new-message affordance |
| AC-053 | Source-specific reply quote, reaction, forward marker and persistent local deletion |
| AC-054 | Group authors, actual attachment send and absence of gated journal file in picker |
| AC-055 | Image attachment opens actual decoded local preview; authored seminar attachment routes to Files and rendered local document |

The existing call regression verifies Sara's real provider delay, connected duration, unavailable recording disclosure, transcript and call-specific speaker behavior. Other caller outcomes, incoming answer/decline, second-call protection, interruption and playback rejection are covered by the existing communications and maps-phone integration tests; browser checks never supply the missing Egyptian recording assets.

The first new-case attempt recorded two test-harness failures (rendered `innerText` whitespace versus `textContent`, and exact `Airplane mode` capitalization). Both were corrected. A second narrow run exposed the intentionally explicit Wi-Fi reconnect policy: disabling airplane mode leaves Wi-Fi off. The test now reenables Wi-Fi, matching documented runtime/unit behavior. This was not changed in the app. Corrected draft case and reconnect case passed before the final suite.

## Final candidate

Optimized candidate service-worker identity for the comprehensive run: `0db097be0cea5f0d5e05`, 97 cache files. Preview: `http://127.0.0.1:4174/lost-phone-os/`. The all-project run uses one worker and zero retries, preserving JSON/log/trace evidence under `final-browser-suite*`. The media-pipeline owner merged the prepared supplemental selectors into `e2e/phase15-supplemental.spec.ts` and owns those runs, covering wallpaper/theme, locked notification deferred routing, safe edge scrolling, and Control Center/dismiss/reset media cleanup. The redundant unrun prepared test file was removed.

The visual/accessibility owner subsequently reproduced a WebKit modal focus-return defect: Safari pointer activation did not focus the opener, so closing the modal restored an older element. The owner supplied the minimal shell pointer-focus fix. It requires a new candidate and a scoped shell/accessibility rerun; the comprehensive report must not be presented as an all-pass run on that later candidate.

Final result will be appended after the runner completes. Physical phones, manual assistive-technology review and genuine character/voice/video media quality remain outside what these browser reports can establish.
