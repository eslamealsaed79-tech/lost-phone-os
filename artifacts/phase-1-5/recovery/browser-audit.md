# Phase 1.5 browser recovery audit

Audited 2026-12-10T21:04:04.251Z. Audit started no test/browser/server processes. Existing files remain intact.

## Recovered outcomes

- Earlier complete reports: Chromium integration26/26 (UTF-16LE JSON,19:52:10–19:54:18 UTC) and remaining Firefox/WebKit52/52 (20:03:01–20:09:26 UTC). These are historical candidates, not proof of final bytes.
- Interrupted final-browser-suite: advanced through64/114, with two failures; case65 started without completion. Log last wrote20:24:27.389 UTC. Individual completed cases are recovered from the one-worker progression; no synthetic full-suite result is claimed.
- Interrupted final-focus-browser-suite: cases1–18 completed final assertions without outstanding trace calls/errors and the runner advanced. Case19 entry assertions reached, but teardown recorded browserContext.close: UNKNOWN unknown error, write. This is infrastructure failure; the run has no terminal summary. Log last wrote20:28:45.914 UTC.
- Standalone supplemental reports are zero bytes and interrupted. All five optimized Chromium supplemental flows are recovered from the focused run. The dev-server supplemental attempt is not optimized evidence.
- WebKit accessibility-focus-corrected stops in initial Search navigation; it is unfinished.

## Candidate binding and scope

Current focused candidate: source d93a3d4bdf304b4833f2974493c1dc4622a6a07d, build SHA256 e78fb478417c1f72f953eb90c0004d1daab9a2eb2e539a848f61be5dc98ce4e8, service-worker 390068bf132324d021a1; built 2026-12-10T20:25:21.950Z. Network traces request assets/index-HjXwTMJ2.js.

Earlier full-suite candidate: service-worker 0db097be0cea5f0d5e05 per retained handoff; network trace entry assets/index-BwtgTZ5r.js. Contemporaneous pre-focus-fix-session.json has matching entry and digest c31fe48adc89ed906d850a4103c16499afc91af537ede54c74fefde7c9bcb564. There is no complete per-case immutable build manifest for that interrupted suite, so the digest association is supporting evidence, not exact certification.

The cumulative inventory recovers67 unique cases:18 on the current focused candidate and49 on the prior candidate only. Of129 current cases,62 lack completion or have a recorded failure. Six previously passing Firefox shell/accessibility cases are added because d93a3d4 changed button pointer focus in the shared shell; they directly exercise changed focus/navigation behavior. This yields68 scoped recovery cases. Chromium cases1–18 will not be rerun. Existing completed responsive and unaffected app checks remain recovered historical evidence. AC-106 must state the cumulative-build limit, or remain PARTIAL for the requirement of one complete exact-final-candidate run.

## Failure classification and corrections

- Chromium Photos: count0 vs minimum33 before lazy rendering. Existing uncommitted test now waits for first gallery button; deletion/restore contract stays intact. Corrected pass still pending.
- Firefox Control Center:30-second timeout on post-reload control click under concurrent QA. Existing uncommitted45-second scenario timeout awaits isolated recovery; no app behavior change inferred.
- WebKit accessibility JSON retained two30-second navigation timeouts, not proof of a contrast assertion failure. Separately the owner documented genuine opener-focus return reproduction; d93a3d4 focuses the pointer-activated opener. Chromium corrected focus case is recovered; WebKit correction verification is pending.
- Entry notice: final assertions finished but browser context close failed with Windows UNKNOWN/write. Preserve as infrastructure interruption, not product assertion failure.

## Exact resume lists

- pending-tests.txt contains68 selected test descriptions:1 Chromium,27 Firefox and40 WebKit. Run sequentially with one worker, zero retries and bounded global/per-test timeouts. New reports must use new paths.
- recovered-completed-tests.txt contains exactly18 current-focus completed descriptions, suitable for --test-list-invert when inspecting a full current candidate inventory.
- Local Playwright1.65.2 loadTestList source compares paths relative to config.rootDir, C:/Users/eslam/Desktop/Game/e2e. Lines therefore use [project] › filename.spec.ts › exact title, without e2e/ prefix. Root will validate the lists using --list before running.

## Per-case recovered proof

| Project | Test | Candidate | Proof |
|---|---|---|---|
| chromium | phase15-accessibility.spec.ts — modal keyboard scope wraps, returns focus and excludes suspended apps | current-focus | focused log #1; trace fe902f86503d99b8bcb6-06f3f9111a5dc9dafd8d.trace; final assertions completed |
| chromium | phase15-accessibility.spec.ts — dark incoming messages, recording titles and mail body meet normal text contrast | current-focus | focused log #2; trace fe902f86503d99b8bcb6-481751198a87a89a397a-recording2.trace; final assertions completed |
| chromium | phase15-accessibility.spec.ts — reduced motion and responsive 200 percent zoom equivalent retain working controls | current-focus | focused log #3; trace fe902f86503d99b8bcb6-2cbc026ed1592f53427c-recording4.trace; final assertions completed |
| chromium | phase15-messages.spec.ts — text, reply and attachment drafts remain independent across threads and reload | current-focus | focused log #4; trace b62d7062745887aa5abf-36703dd4a9c4e040d343-recording6.trace; final assertions completed |
| chromium | phase15-messages.spec.ts — Arabic normalization finds the matching older message and jumps to its snippet | current-focus | focused log #5; trace b62d7062745887aa5abf-25132148ffb066b0aafe-recording8.trace; final assertions completed |
| chromium | phase15-messages.spec.ts — reply, reaction, forwarding and local deletion persist with the correct message | current-focus | focused log #6; trace b62d7062745887aa5abf-15368078e4cc1567a2be-recording10.trace; final assertions completed |
| chromium | phase15-messages.spec.ts — virtual airplane queue reconnects once and incoming messages preserve older reading position | current-focus | focused log #7; trace b62d7062745887aa5abf-5ecc7558e05d1a8c5c19-recording12.trace; final assertions completed |
| chromium | phase15-messages.spec.ts — composition Enter, Home and Escape preserve the Arabic draft and do not send | current-focus | focused log #8; trace b62d7062745887aa5abf-93af34f28607c9d88983-recording14.trace; final assertions completed |
| chromium | phase15-messages.spec.ts — group participants, gated attachment picker and local document route are consistent | current-focus | focused log #9; trace b62d7062745887aa5abf-77854986eaf58e1aca97-recording16.trace; final assertions completed |
| chromium | phase15-shell.spec.ts — home hierarchy, independent lock keypad, wrong PIN and preserved route | current-focus | focused log #10; trace a30ee4ebb06e2b8806fa-d31ec60546fe12b6ee62-recording18.trace; final assertions completed |
| chromium | phase15-shell.spec.ts — localized settings, Arabic direction, separate Help reset and accessible cancellation | current-focus | focused log #11; trace a30ee4ebb06e2b8806fa-b13786e86a72d0ab5448-recording20.trace; final assertions completed |
| chromium | phase15-shell.spec.ts — switcher previews preserve selected chat and photo without extra media players | current-focus | focused log #12; trace a30ee4ebb06e2b8806fa-a0c94c6b54c0a6b37b72-recording22.trace; final assertions completed |
| chromium | phase15-social.spec.ts — Midan displays independent real story media and keeps its DMs separate from Messages | current-focus | focused log #13; trace 6984582f9530b78c2f3c-d9d40bb2764e1e0a335d-recording24.trace; final assertions completed |
| chromium | phone-smoke.spec.ts — entry notice explains the fictional boundary | pre-focus | earlier full log #14; advanced without failure |
| chromium | phone-smoke.spec.ts — sends Arabic and English messages and preserves the thread across Home and reload | pre-focus | earlier full log #15; advanced without failure |
| chromium | phone-smoke.spec.ts — switches suspended apps and restores the selected conversation | pre-focus | earlier full log #16; advanced without failure |
| chromium | phone-smoke.spec.ts — rejects an incorrect fictional passcode and unlocks without losing app state | pre-focus | earlier full log #17; advanced without failure |
| chromium | phone-smoke.spec.ts — Control Center settings have observable effects and persist after reload | pre-focus | earlier full log #18; advanced without failure |
| chromium | phone-smoke.spec.ts — notification deep links to a conversation and dismissal survives reload | pre-focus | earlier full log #19; advanced without failure |
| chromium | phone-smoke.spec.ts — Do Not Disturb suppresses banners while retaining fictional message notifications | pre-focus | earlier full log #20; advanced without failure |
| chromium | phone-smoke.spec.ts — fictional call controls preserve contact and speaker state | pre-focus | earlier full log #21; advanced without failure |
| chromium | phone-smoke.spec.ts — pointer gestures page Home, return Home, open multitasking and pull notifications | pre-focus | earlier full log #22; advanced without failure |
| chromium | phone-smoke.spec.ts — calculator handles subtraction, repeated multiplication, decimals and invalid division | pre-focus | earlier full log #23; advanced without failure |
| chromium | phone-smoke.spec.ts — edits a note and preserves its text after reload | pre-focus | earlier full log #24; advanced without failure |
| chromium | phone-smoke.spec.ts — reset requires confirmation and restores the initial device | pre-focus | earlier full log #25; advanced without failure |
| chromium | phone-smoke.spec.ts — language changes preserve natural Arabic and mixed content directions | pre-focus | earlier full log #26; advanced without failure |
| chromium | phone-smoke.spec.ts — locked files reject a wrong passcode and recheck session access after reload | pre-focus | earlier full log #28; advanced without failure |
| chromium | phone-smoke.spec.ts — mail compose sends locally, stores the thread, archives and restores it | pre-focus | earlier full log #29; advanced without failure |
| chromium | phone-smoke.spec.ts — fictional browser supports back, forward, bookmarks and independent tabs | pre-focus | earlier full log #30; advanced without failure |
| chromium | phone-smoke.spec.ts — social likes, comments and saved posts persist | pre-focus | earlier full log #31; advanced without failure |
| chromium | phone-smoke.spec.ts — voice memos decode local audio, play, pause, seek and retain a renamed title | pre-focus | earlier full log #32; advanced without failure |
| chromium | phone-smoke.spec.ts — calendar creates an event using virtual time, edits it and deletes it | pre-focus | earlier full log #33; advanced without failure |
| chromium | phone-smoke.spec.ts — clock stopwatch pauses and timer completes inside the fictional phone | pre-focus | earlier full log #34; advanced without failure |
| chromium | phone-smoke.spec.ts — maps zoom and saved place details persist without requesting location | pre-focus | earlier full log #35; advanced without failure |
| chromium | responsive.spec.ts — viewport 320x568 keeps the device and main controls inside the viewport | pre-focus | earlier full log #36; advanced without failure |
| chromium | responsive.spec.ts — viewport 360x800 keeps the device and main controls inside the viewport | pre-focus | earlier full log #37; advanced without failure |
| chromium | responsive.spec.ts — viewport 375x667 keeps the device and main controls inside the viewport | pre-focus | earlier full log #38; advanced without failure |
| chromium | responsive.spec.ts — viewport 390x844 keeps the device and main controls inside the viewport | pre-focus | earlier full log #39; advanced without failure |
| chromium | responsive.spec.ts — viewport 393x852 keeps the device and main controls inside the viewport | pre-focus | earlier full log #40; advanced without failure |
| chromium | responsive.spec.ts — viewport 430x932 keeps the device and main controls inside the viewport | pre-focus | earlier full log #41; advanced without failure |
| chromium | responsive.spec.ts — viewport 768x1024 keeps the device and main controls inside the viewport | pre-focus | earlier full log #42; advanced without failure |
| chromium | responsive.spec.ts — viewport 1366x768 keeps the device and main controls inside the viewport | pre-focus | earlier full log #43; advanced without failure |
| chromium | responsive.spec.ts — viewport 1920x1080 keeps the device and main controls inside the viewport | pre-focus | earlier full log #44; advanced without failure |
| firefox | phase15-accessibility.spec.ts — modal keyboard scope wraps, returns focus and excludes suspended apps | pre-focus | earlier full log #45; advanced without failure |
| firefox | phase15-accessibility.spec.ts — dark incoming messages, recording titles and mail body meet normal text contrast | pre-focus | earlier full log #46; advanced without failure |
| firefox | phase15-accessibility.spec.ts — reduced motion and responsive 200 percent zoom equivalent retain working controls | pre-focus | earlier full log #47; advanced without failure |
| firefox | phase15-messages.spec.ts — text, reply and attachment drafts remain independent across threads and reload | pre-focus | earlier full log #48; advanced without failure |
| firefox | phase15-messages.spec.ts — Arabic normalization finds the matching older message and jumps to its snippet | pre-focus | earlier full log #49; advanced without failure |
| firefox | phase15-messages.spec.ts — reply, reaction, forwarding and local deletion persist with the correct message | pre-focus | earlier full log #50; advanced without failure |
| firefox | phase15-messages.spec.ts — virtual airplane queue reconnects once and incoming messages preserve older reading position | pre-focus | earlier full log #51; advanced without failure |
| firefox | phase15-messages.spec.ts — composition Enter, Home and Escape preserve the Arabic draft and do not send | pre-focus | earlier full log #52; advanced without failure |
| firefox | phase15-messages.spec.ts — group participants, gated attachment picker and local document route are consistent | pre-focus | earlier full log #53; advanced without failure |
| firefox | phase15-shell.spec.ts — home hierarchy, independent lock keypad, wrong PIN and preserved route | pre-focus | earlier full log #54; advanced without failure |
| firefox | phase15-shell.spec.ts — localized settings, Arabic direction, separate Help reset and accessible cancellation | pre-focus | earlier full log #55; advanced without failure |
| firefox | phase15-shell.spec.ts — switcher previews preserve selected chat and photo without extra media players | pre-focus | earlier full log #56; advanced without failure |
| firefox | phase15-social.spec.ts — Midan displays independent real story media and keeps its DMs separate from Messages | pre-focus | earlier full log #57; advanced without failure |
| firefox | phone-smoke.spec.ts — entry notice explains the fictional boundary | pre-focus | earlier full log #58; advanced without failure |
| firefox | phone-smoke.spec.ts — sends Arabic and English messages and preserves the thread across Home and reload | pre-focus | earlier full log #59; advanced without failure |
| firefox | phone-smoke.spec.ts — switches suspended apps and restores the selected conversation | pre-focus | earlier full log #60; advanced without failure |
| firefox | phone-smoke.spec.ts — rejects an incorrect fictional passcode and unlocks without losing app state | pre-focus | earlier full log #61; advanced without failure |
| firefox | phone-smoke.spec.ts — notification deep links to a conversation and dismissal survives reload | pre-focus | earlier full log #63; advanced without failure |
| firefox | phone-smoke.spec.ts — Do Not Disturb suppresses banners while retaining fictional message notifications | pre-focus | earlier full log #64; advanced without failure |
| chromium | phase15-supplemental.spec.ts — AC-027 selected wallpaper and theme persist with legible Home controls | current-focus | focused log #14; trace cc13fa68c650788b6482-e0b4b040f5bc4d03d225-recording26.trace; final assertions completed |
| chromium | phase15-supplemental.spec.ts — AC-034 ordinary edge scrolling preserves the current app and detail route | current-focus | focused log #15; trace cc13fa68c650788b6482-d6ed8a0f8e306aa32778-recording28.trace; final assertions completed |
| chromium | phase15-supplemental.spec.ts — AC-036 dismiss clears app route and reset clears stale cards and pending timer | current-focus | focused log #16; trace cc13fa68c650788b6482-8801f32de43630cc8a60-recording30.trace; final assertions completed |
| chromium | phase15-supplemental.spec.ts — AC-037 locked notification defers its exact deep link until unlock and emits once | current-focus | focused log #17; trace cc13fa68c650788b6482-e02d61df033b99a16aee-recording32.trace; final assertions completed |
| chromium | phase15-supplemental.spec.ts — AC-041 Control Center pauses and resumes the actual Voice Memos player | current-focus | focused log #18; trace cc13fa68c650788b6482-c795a2da8be91b29af09-recording34.trace; final assertions completed |

## Explicit remaining constraints

The27 missing media requests remain BLOCKED. Reference media decode/playback is separate evidence and does not satisfy original fictional portraits, natural Egyptian voices or required everyday video realism. Physical Android Chrome/iPhone Safari and manual assistive-technology checks remain BLOCKED/PENDING. No Phase2, main merge, push or production deployment is authorized by this audit.
