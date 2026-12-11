# Local production browser evidence audit

11 December 2026 (Africa/Cairo). **204/204 canonical cases have cumulative local passing evidence:** Chromium 74, Firefox 65, WebKit 65. This is an evidence index across retained runs; **no single complete local 204-case pass is claimed**.

The original one-worker run reached its 20-minute process deadline after 191 completed cases: 189 passed and 2 WebKit failures (AC097 compound timeout, AC041 Rewind-coordinate interaction). Its failed/timed-out status and traces remain preserved. The corrected ordinary Play recording interaction passed 3/3 engines; corrected AC097 passed 1/1 WebKit; the previously unrun final 13 WebKit cases passed 13/13. Deduplication by project, relative file and complete exact title hierarchy matches the current 204-case Playwright enumeration, with no missing or unknown cases. The 208 total observations include 2 retained failures and 2 repeated passing AC041 cases.

Every recorded application source file (168) and all 103 production output files were rehashed and match the frozen build. Artifact: `6a63041b4c0485687030277f04b5af5bf7c1a791148a75f2d047e403e5d5e68c`; source inventory: `bf314359cad410b8a55f09faba0f2f4702a45977af7a8057eb1b41265efc549d`. No application/media bytes changed or rebuild occurred for these continuations. Physical-device/manual checks and 23 undelivered media requests remain separate. Independent hosted comprehensive verification remains a separate completion gate.

The JSON audit contains every canonical identity, original observation and selected passing evidence. Sources:

- Original run: [log](../recovery/completion-verified-browser.log), [process](../recovery/completion-verified-browser-process.json).
- AC041 correction: [report](../recovery/completion-ac041-control-corrected.json).
- WebKit AC097 continuation: [report](../recovery/completion-resumed-webkit-ac097.json).
- WebKit final 13 continuation: [report](../recovery/completion-resumed-webkit-tail.json).
- [Canonical enumeration](local-browser-inventory.json) was collected using `--list`; its listing statuses do not represent executed or skipped tests.
- [Build binding](build.json), [prior unchanged-byte binding](evidence-binding.json), [machine-readable audit](local-browser-audit.json).
