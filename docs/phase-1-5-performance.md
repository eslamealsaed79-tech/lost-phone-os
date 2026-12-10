# Phase 1.5 recovered performance evidence

The existing measurement completed on 10 December 2026 at 23:02:44 Africa/Cairo (21:02:44 UTC). Recovery retained the running process until its normal completion; no performance run or build was restarted. The saved report records **30 minutes 6.820 seconds**, **174 app-switch samples**, and no page errors. Machine-readable detail: [performance-summary.json](../artifacts/phase-1-5/recovery/performance-summary.json); original observations: [session.json](../artifacts/phase-1-5/performance/session.json), [session.log](../artifacts/phase-1-5/performance/session.log), and [final screenshot](../artifacts/phase-1-5/performance/session-end.png).

## Candidate binding

- Source: `d93a3d4bdf304b4833f2974493c1dc4622a6a07d` on `phase-1-5-realism`.
- Build SHA-256: `e78fb478417c1f72f953eb90c0004d1daab9a2eb2e539a848f61be5dc98ce4e8`.
- Service-worker version: `390068bf132324d021a1`; service-worker file SHA-256: `5279828a41c473934e6f6d3cc68a41111e2a3f4adfc3b1242cd512b708dbb975`.
- Read-only local hashing during recovery matched all **100/100 dist files** to the [preserved measured build](../artifacts/phase-1-5/recovery/pre-repair-build.json) and the performance report, with no missing or changed file at that time. The current build inventory now records the later focus repair.
- Preview measured: `http://127.0.0.1:4174/lost-phone-os/` (local only). The published Phase 1/main revision remains `19c0fef87b2c2bb22c859c6b70fd166e18860df5`; no merge or production deployment was performed.

The later scoped browser recovery reproduced a WebKit modal focus-return defect. Its repair and any subsequent rebuilt candidate are outside this recovered 30-minute measurement. The measured e78fb478 candidate remains identified here; no latest-candidate performance certification or redundant rerun is implied.

## Measured startup

Windows desktop headless Chromium at 390 × 844; CPU slowdown 4×, network 1.6 Mbps download / 750 Kbps upload / 150 ms latency. Each pair used a fresh context for its cold navigation and a cache-controlled warm navigation. Ready time includes waiting for the service-worker controller; transferred resource bytes are the saved Resource Timing sum, not the entire cache size.

| Pair | Kind | Ready ms | FCP ms | LCP ms | Resource transfer bytes |
|---|---|---:|---:|---:|---:|
| 1 | cold | 3987 | 3652 | 3652 | 183904 |
| 1 | warm | 894 | 664 | 664 | 0 |
| 2 | cold | 8298 | 6564 | 6564 | 183904 |
| 2 | warm | 2169 | 1740 | 1740 | 0 |
| 3 | cold | 5657 | 4904 | 4904 | 183904 |
| 3 | warm | 2104 | 1612 | 1612 | 0 |

Cold median FCP/LCP: **4,904 ms**; warm median: **1,612 ms**. Cold median ready time: **5,657 ms**; warm: **2,104 ms**. The runner has no explicit FCP/LCP threshold, so these values are reported without a fabricated passing target. Cold-start variation remains a limitation of this constrained desktop measurement.

## Thirty-minute session

The session ran from 22:32:37.573 to 23:02:44.784 Africa/Cairo on the unthrottled desktop, with reduced motion. It rotated Messages, Photos, Notes, Files, Mail, Browser, Midan, Maps, Calendar, Clock, Calculator, Settings, Voice Memos, Contacts and Phone, returning Home before each sample. It did not exercise every action or continuously play media.

- Sampled heap: **6.21–43.30 MiB**. First sample: **6.21 MiB**; last before explicit GC: **32.65 MiB**; after GC: **9.75 MiB**.
- After-GC heap is **3.54 MiB above the first sample**, which occurred before all app views had been mounted. This is an observation, not proof of universal leak freedom.
- All 174 samples and the after-GC sample recorded **1 active interval, 0 tracked timeouts, 0 playing media elements, and no document overflow** at Home.
- **0 page errors**; **331 observed long tasks**, maximum **295 ms**. This does not imply every interaction met a responsiveness target.
- Page instrumentation measures the page realm at sample times. It does not count every service-worker/browser timer or prove that activity never occurred between samples.

## Size budgets

These are the existing candidate's measured byte limits from build.json. The unchanged byte hashes bind those measurements to the retained dist directory. Cache: **97 precached files**.

| Metric | Measured bytes | Limit bytes | Result |
|---|---:|---:|---|
| Entry JavaScript gzip | 135,382 | 150,000 | PASS |
| Largest app JavaScript chunk gzip | 10,744 | 80,000 | PASS |
| Total CSS gzip | 37,903 | 45,000 | PASS |
| Essential offline cache | 7,282,648 | 8,000,000 | PASS |

## Earlier incomplete measurements

| Saved report | Recovered classification | Last saved session sample |
|---|---|---:|
| superseded-short-session.json | Interrupted/superseded; stored status running, no final outcome | 84,261 ms / 8 samples |
| harness-route-correction.json | FAILED: 30-second conversation-row locator timeout; later harness route guard corrected | 158,041 ms / 15 samples |
| pre-focus-fix-session.json | Interrupted/superseded before final focus fix; no final outcome | 221,356 ms / 21 samples |
| host-interrupted-session.json | Interrupted; stored status running, no final outcome | 245,883 ms / 21 samples |

None of these archives counts as a completed 30-minute run. Their historical running field is not evidence of a currently active process. The exact termination mechanism is not recorded in those JSON files. Original files and timestamps remain preserved.

## Media and visual evidence limits

The retained [media pipeline report](../artifacts/phase-1-5/assets/pipeline-verification.json) passes 17 ready-file size/hash/provenance checks, preserves hash-matched earlier decode observations, and records six decodes for the two added screenshots across three engines. The ready manifest totals **17 files / 1,549,748 bytes**. These checks are distinct from character and Egyptian voice realism.

**All 27 missing media requests remain BLOCKED: 17 images, 8 audio recordings and 2 exact-scene videos.** Their IDs and statuses are retained in [pending-manifest.json](../public/assets/phase-1-5/pending-manifest.json) and the performance summary. No missing item was replaced by a reference asset or promoted to ready. The [asset review](../artifacts/phase-1-5/assets/asset-review.md) records the image-tool rejection and unavailable lawful Egyptian recording/exact-scene video sources.

The existing seven visual JSON reports contain 164 captures in total; they span several candidate hashes. Latest candidate-specific evidence includes eight browser/error captures and 28 shell captures. Earlier reports retain Notes/Mail/Maps/Clock clipping flags, including some controls in horizontal scroll or map viewports. A zero errors array does not resolve these flags or establish a complete visual pass. The machine-readable summary preserves each report's build identity and flagged controls for acceptance review; this recovery did not recapture completed screenshots.

Physical Android Chrome, physical iPhone Safari, manual screen-reader testing, and consenting Egyptian human editorial review remain **BLOCKED/PENDING**. Browser emulation and automated contrast/keyboard checks do not substitute for them. No Phase 2 work, merge into main, or production deployment is part of this handoff.
