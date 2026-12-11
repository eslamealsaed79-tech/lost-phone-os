# Publication repair candidate

Failed production run: https://github.com/eslamealsaed79-tech/lost-phone-os/actions/runs/48822547944 (259 passed, 4 failed, 1 flaky, 3 capability skips).

The development-only lock/call injection test now has a distinct execution gate on all three engines; the production suite retains the production lock cancellation case and never exposes the debug API. Browser layout checks retain 44 CSS pixels and only accommodate a 0.0001px client-rect representation error after motion settles. Voice playback ignores superseded play requests, reconciles metadata on foreground return and attempts a single recovery from a real native error. The regression now checks actual playback after reopening, not just a button state.

This candidate was authored via GitHub connector; local browser execution and the exact WebKit audio error cause are not established. All changes require hosted verification; no gate is waived. Preserve the original failed run and trace artifacts.
