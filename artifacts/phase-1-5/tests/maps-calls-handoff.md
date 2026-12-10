# Maps, Phone, Contacts and call overlay continuation

Branch `phase-1-5-realism`, 10 December 2026. Preserved prior Phone implementation behavior and core call state machine. No shared runtime/content changes, no publication, no Phase 2 work.

## Integration

- `src/apps/maps/Maps.tsx` exports `MapsApp({language})`; root connected its SecondaryApp adapter. Original offline vector campus geography, keyboard/pointer pan, zoom, persisted saved places/recents and routes. Prepared route polyline geometry is used directly; route summary says planned journey. Actual authored visit timeline excludes future/incomplete visits. Viewing the map never creates physical presence. Place, route and history events use `useVisibleResource` after foreground display.
- `src/apps/maps/model.ts` validates available route references/geometry and filters past visit records. `maps.css` uses the shared light/dark/locale tokens.
- `src/apps/phone/Phone.tsx` exports `PhoneApp({language,contactsOnly?})`; root connected its adapter. Prepared contact-route key `appState.phone/contact` and `appState.contacts/contact` preserved. Root included this in shell detail detection. Contacts, favorites, normalized search, exact timestamp/duration/outcome history, missed filter, keypad keyboard/backspace/clear, fictional number validation, explicit SMS-channel routing and local voicemail remain supported.
- `src/shell/CallScreen.tsx` preserves provider outcomes, clock and session ownership. Contact names follow UI locale, custom artwork falls back to deliberate initials, transcript is opt-in after answering, speaker affects only call gain, missing recording is explicit, actual browser audio rejection has retry, and cleanup only stops media owned by this call. Scoped `src/shell/call.css` avoids the legacy overlay styles.
- Unsupported microphone mute is intentionally omitted as permitted by specs/03. No microphone exists and the prior prepared implementation had no meaningful mute effect. Existing e2e mute assertion was replaced with actual speaker/transcript/audio fallback assertions; incoming answer/decline remains covered.

## Observed targeted validation

- `rtk npm test -- src/apps/maps/maps-phone.test.tsx`: **9/9 PASS**, 1 file, 12.38 seconds. Covers map route validation, chronology, background/lock visibility, planned-vs-visited semantics, favorite/pan/zoom state, SMS-vs-DM channel, recents/missed/detail data, keyboard keypad/number validation, incoming decline/answer, missing audio without substitution, actual failed audio retry and speaker volume isolation.
- Strict TypeScript: PASS. Scoped oxlint on the Maps/Phone/CallScreen files: PASS.
- Chromium development browser Maps case: PASS, 11.9 seconds. Call controls case: PASS on targeted rerun, 10.7 seconds. Rerun fixed a test assumption: incoming Sara intentionally has no authored script; transcripts are offered only for configured contacts. No application behavior was weakened.
- `e2e/phone-smoke.spec.ts` only the Maps and call-control blocks adapted. Development branch uses existing incoming-fixture controls to decline and answer. Optimized branch uses the normal Phone contact flow and Sara's deterministic outgoing provider; it excludes public developer hooks. Incoming coverage remains in component tests plus development browser evidence.
- Avoid concurrent Playwright runs sharing `test-results`: observed trace ENOENT when another agent ran into the same artifact directory. Targeted call rerun used `--output artifacts/phase-1-5/tests/maps-phone-browser`.

## Visual evidence and limits

Capture helper `artifacts/phase-1-5/tests/capture-maps-phone.mjs` exercises ordinary UI, no debug URL/API. Images are under `artifacts/phase-1-5/after/maps-phone-*.png`. Development screenshots are layout evidence, not final optimized-build acceptance. Initial map screenshot caught Suspense; helper now explicitly waits for the app module before capture. Normal English/light 390px call, contact, map, route and keypad images were inspected; controls visible and distinct and route endpoints match the map. Remaining Arabic/dark and 320px capture review is recorded in the final continuation update below.

No actual Egyptian call/voicemail/portrait deliverables were supplied or promoted. AC-056/062 realism remains blocked on the corresponding recordings even though call state and fallback controls work. AC-101–104 asset requirements remain governed by `ASSET_REQUESTS.md` and pending manifest. Final optimized cross-engine, final visual comparison, physical phones and screen-reader testing are root-owned and not claimed by this handoff.
