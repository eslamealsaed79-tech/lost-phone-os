# Phase 1.5 saved-state completion audit

Audited 11 December 2026 (Africa/Cairo), beginning at `37a2d29` on `phase-1-5-completion`. This is a recovery audit of existing source and retained evidence, not a new passing production run. The acceptance CSV still contained its historical **85 PASS, 21 PARTIAL, 13 BLOCKED, 3 PENDING_APPROVAL** dispositions when inspected. Its original 122 requirements remain authoritative. The root completion report and updated CSV will own final verification results.

## Already implemented software work

The historical PARTIAL descriptions below are stale relative to the saved completion work. Their new regressions are present; they must be included in the final identical-artifact suite rather than reimplemented or credited from source inspection alone.

| Acceptance rows | Saved implementation / direct evidence |
|---|---|
| AC-022, AC-098 | `phase15-completion.spec.ts` checks production `?dev=1`, absent global stores/developer panels, Settings controls, automatic date/time and About without the PIN. The retained targeted report passes 12/12 across engines for this and Notes/Contacts/Maps scenarios. |
| AC-026 | `phase15-shell-completion.spec.ts` launches all 15 installed apps from search and each Utilities item, checks folder dismissal and Home page controls. Existing targeted evidence is Chromium; the final suite must establish all-engine coverage. |
| AC-031 | The same file actually unlocks protected Notes, checks its unlocked switcher preview, device-locks it, verifies protected body removal and inert background, then verifies grant revocation and redaction after unlock. |
| AC-032 | `phase15-navigation.spec.ts` covers topmost Calendar editor cancellation, Messages picker/details/image preview, Mail picker then saved draft, and nested Midan DM Back. `completion/navigation-tests.json` records 12/12 PASS, zero flaky/skipped. Files hierarchy companion checks are separate. |
| AC-039 | Normal authored greeting yields grouped incoming notifications; individual removal and clear-all persist without incorrectly clearing unread badges, and actual viewport reading clears the unread count. Corrected Chromium evidence is retained; final all-engine coverage is still required. |
| AC-041 | Unchanged actual Control Center media assertions, first-install takeover checks and Linux PulseAudio sink configuration already exist. Local final playback and independent hosted CI need exact current results; the historical native failures must remain available. |
| AC-046 | A real delayed Kareem reply changes the older thread's timestamp/unread/order below pinned threads, followed by actual read clearing. The retained `completion-message-order.json` has 2 PASS / 1 WebKit timeout; it is not an all-engine success. The saved test has the documented 45-second provider-delay ceiling. |
| AC-055 | Exact registered message URLs now create a persisted local Browser tab, preserving original text and rejecting unknown/hostile addresses. Ready inline English audio has actual playback/control assertions. `completion-attachment-rotation.json` records all 9 attachment/rotation cases passing in three engines. Missing Egyptian media remains a separate gate. |
| AC-063, AC-072 | Normalized Arabic Contacts search/internal SMS routing and the complete note title/body/checklist/pin/folder/reload/delete/restore sequence are tested. `completion-acceptance-targeted.json` records the relevant 12/12 PASS group. |
| AC-076, AC-078 | Files grid/list/sorts/protected hierarchy/Back/decoded Recents/reload plus real corrupt-PNG and unsupported-HTML response failures and successful Retry are covered. Saved `files-completion-repaired.json` reports 12/12 PASS; original failed-decode evidence is retained. |
| AC-089 | Actual Maps search, selected place, keyboard pan/reload and no external requests are asserted by completion and creative tests. |
| AC-097 | Every exposed simulated Settings value/control persists, with observable theme/brightness/wallpaper/flashlight/locale effects. Rotation has a real persisted local layout effect, obeys Rotation lock and fits 320px; its three-engine report passes. No native hardware claim is made. |
| AC-105–107 | Final lint/typecheck/unit/build, one complete production browser run, all nine responsive Chromium viewports and source/output/HTTP/budget binding must be performed on the final integrated artifact. Historical cumulative runs do not substitute for this. |

## Remaining achievable verification

1. Run the complete current production suite after all permitted asset imports, preserving zero skipped/flaky/unexpected results and retaining any failures before correction. Bind the build source inventory and browser reports to the same output bytes. Do not rebuild during the browser run.
2. Complete AC-042's normal-player Arabic → English review across all 15 applications. The source scan found localized controls throughout the app modules: the remaining literal English JSX is product branding or developer-only content, not a demonstrated untranslated production control. Preserve authored conversations/content while switching locale, and verify both direction attributes and representative controls after each lazy module loads. The 204 creative captures alone cover six apps, not all 15.
3. Complete the current whole-app four-locale/theme capture supplement for AC-108. Reuse the retained before/after history and 204 changed-app set; do not repeat them. Record errors/overflow and inspect contact sheets. State exact state coverage rather than claiming every possible app state has been exhaustively signed off.
4. Run final worker/offline, media pipeline, first-install media and artifact/budget integrity checks; record final-build startup/app interaction measurements separately from the already completed historical 30-minute soak.
5. Reconcile the 122-row matrix and completion notes against executed results and the v3 asset review; leave physical/manual/media/publication limits explicit. Supply the verified local preview and a persistent RESUME checkpoint.

## Evidence discrepancies requiring documentation repair

- `completion/visual/report.json` is PASS with **204 captures**, twelve locale/theme/viewport variants, zero errors/failures, all image paths present, and unchanged worker bytes. Its actual worker SHA-256 is **`480dd45244ded0110b689ad977e4104bde5c719cd129c1634e90f955f7440389`**, recorded at `2026-12-11T09:59:38.687Z`. The creative-review prose still names an earlier `fc0e6554…` worker; correct the prose to the report. Representative 320px Arabic/dark and 683px English/light contact sheets were visually inspected during recovery; loaded media, layout and deliberate English authored content are visible.
- `completion/creative-tests.json` is 11 PASS / 1 timeout, with `creative-contrast-final.json` providing 6/6 subsequent changed-scenario passes. These are scoped cumulative results, not one full final run.
- The earlier comprehensive `completion-final-browser` process ended with code 1 after about 213 seconds and was superseded by subsequent navigation and attachment repairs. It is not a passing suite.
- `scripts/phase15-completion-acceptance.mjs` is an unfinished saved helper. It hardcodes v2 media counts/reference language and requires a successful CI record. Update those statements from actual v3 inventory/results before use; do not manufacture a CI success or substitute another candidate's result.
- `scripts/verify-production.mjs` is legacy baseline tooling: it assumes ten conversations, 24 gallery items and a `.compose input`, unlike the current Phase 1.5 fixture/textarea. It is not current comprehensive production evidence. Existing current production suite/offline/artifact tools cover these flows without reducing their requirements.

## Limits that software completion cannot certify

AC-033 retains actual Arabic OS IME verification; AC-034 retains real touch-edge scrolling. AC-109/110 require actual Android/iPhone evidence, and AC-111 requires manual screen-reader review. AC-099 and AC-103 retain Egyptian human editorial/listening review. Media rows AC-056/062/065/067/079/080/101–104 remain scoped to actual deliverables and lawful reviewed assets; approved references do not imply missing casual photos, avatars, recordings or videos exist. AC-119–121 remain pending the user's explicit main/publication approval. No Phase 2 or deployment work was performed by this audit.

## V3 delivery follow-up

The completed [v3 review](phase-1-5-image-handoff-v3-review.md) approves and imports `shot-01` cafe cups while retaining the mirrored Sara side as noncompliant. The source JPEG is SHA-256 `711b68706b5ef7e6d89ef95db9f8584e9a6e6679d546ac7889c9cba9dddc718d`; its thumbnail is `20b1c2d1ced72fafc4c533700c389f3638d588271eb82f06beefe62a0af9009b`. The three previous approved reference files remain unchanged. The pending manifest now contains **23 requests: 13 images, eight Egyptian recordings and two exact-scene videos**. Those counts supersede the earlier v2 inventory; the first audit's helper warning describes its then-current draft, and the helper has since been revised to derive counts from the pending manifest. Final software verification remains owned by the root completion report; the v3 import alone supplies no whole-phase PASS.
