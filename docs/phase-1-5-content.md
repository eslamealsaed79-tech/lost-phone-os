# Maya representative demo: authoring and continuity

The enhanced fixture is `src/content/phase-1-5-fixture.ts`, exposed as `enhanceDemoContent(base)`. It clones the old package, preserves its stable phone/resource IDs where practical and leaves the baseline module intact for migration/compatibility. It is prepared separately so integration follows G3/G4/G5; creating it does not enable a story engine. Interface text localization does not translate authored messages.

The prepared package has 14 contacts, 13 conversations (10 direct Messages threads, one project group, two independent Midan DMs),107 explicit authored messages,35 gallery entries (including two actual video references),9 notes,11 files/folders,14 mail records,7 local browser pages across six templates,10 social posts,3 independent stories,6 social profiles,7 map places,2 routes,3 past visits,9 calendar records and10 call records. Counts are representative coverage, not final-story volume. Verify exact counts in tests after any edits.

## Character/editorial sheet

All people are fictional adults. `characterSheets` records names/pronouns, relationship, speaking habits, typical hours and asset status. Maya is a23-year-old student and part-time designer: casual short Egyptian with friends, respectful with family, concise English at work. Sara double-texts, uses affectionate “يا بنتي” and occasional emoji. Mama is practical and caring with little English. Omar writes exact rooms/times and is unavailable during morning class. Kareem uses natural work English and a concrete footer brief. Laila leaves longer gaps and talks about books and photo references; Nada experiments with baking and color filters. Group sender IDs are explicit, never inferred from parity. Content has irregular minute/hour/day gaps, consecutive same-sender messages and unfinished conversations.

Read-out/editorial checks here are model review, not a consenting Egyptian human panel. No reviewer quotes or real-device results are claimed. A consenting Egyptian reviewer is still needed to judge immersion and final spoken naturalness.

## Continuity ledger

| Anchor | Actual fictional time | Linked records |
|---|---|---|
| Mama errands |14 April 19:47–20:24 |Mama message thread,20:10 incoming call,20:15 grocery note; milk/bread checked, coffee pending |
| Wadi notebook order |14 April 18:05 |Store visit17:58–18:07, archived order mail18:08, local order page W-0414 |
| Campus day |15 April 09:04–15:43 |Past map visit; project preparation and later room update |
| Seminar room update |15 April 16:00 mail;16:10 rendered notice |A102 replaced by B204, Omar group16:22, university bulletin, Files notice, Photos screenshot,17 April 11:00–12:30 event; reminder 10:30 |
| Cafe past visit |15 April 16:55–18:30 |Sara direct thread,42s call16:50, receipt17:22, receipt mail17:24, rendered receipt in Photos/Files, past calendar event |
| Future coffee |19 April 15:30–17:00 |Sara chat,16 April 08:30 booking mail, B&B-0419 browser record, Saturday note, Dayra route plan, calendar and place-1 |
| Work footer |15 April 11:05 request,12:00 mail,14:12 approval |Kareem thread, footer note and sent/reply mail; client needs smaller logo |
| Work reschedule |Friday 18 April 14:30 canceled →Sunday 20 April 14:30 |Old archived invitation, new invitation, canceled calendar event and replacement with previousStartsAt |
| Library |Friday 18 April 11:00 return plan |Reminder mail, library note, library calendar/place; Friday desk closes14:00 |
| Courtyard book swap |Saturday 19 April 11:00–13:00 |Community mail, bulletin page, Library Square calendar; separate from afternoon coffee |

`buildChronology(content)` returns a sorted per-item table with type/actor/time/place/crosslinks for messages, media, mail, appointments, posts/stories, notes, files, calls and visits. `phase-1-5-fixture.test.ts` validates chronology, references, sender/reply membership, source timing, map endpoints, unread derivation and explicit cancellations. Future appointments are permitted; sent/posted/captured/visited records must precede the seed clock. Africa/Cairo is+02 on16–23 April 2025, before the last-Friday-in-April DST transition. Formatting is tested against the IANA timezone instead of the host timezone.

## Geography

The original map is a fictional campus district, not a representation of live GPS. Its100-unit width represents roughly2.7km; authored route coffee78 units≈2.1km combined walk/shuttle≈25min, campus31 units≈0.8km walk≈12min. Place coordinates and route polyline endpoints agree. Old unrelated Ain Sokhna/Mokattam/Zamalek addresses are replaced with one consistent local district. Visit timestamps are past presence; route previews and future appointments are plans.

## Media honesty and missing assets

Every original baseline stock photo ID is preserved, clearly labeled “Saved inspiration”, in a matching album. It is not relabeled as Maya's own camera capture. Two actual implemented UI screenshots now show the project group and Transit presentation reminder at390×760; both are in the screenshot album with actual-capture provenance. Added reference images retain actual author/source dates; licensed historical video references are not the requested fictional cafe/commute scenes. Original receipt, timetable and seminar notice are code-rendered readable documents, not photographs of a physical table/whiteboard/ticket. Their fictional dates align with the app records.

The gallery's35 entries meet functional library/video coverage while personal-photography/character realism remains blocked. The two H.264 clips genuinely decode, advance and seek in all three browser engines; their historical source dates are2019/2020. No portrait is assigned to a stock subject. Maya/Sara identity sheets, stable cafe selfie and casual scene originals remain pending in `ASSET_REQUESTS.md`. Every existing voice memo is labeled an English synthetic sample. An explicitly named English playback sample attachment remains for functional regression coverage; it is never counted as Sara/Mama/Omar/Maya/Kareem speech. Distinct Egyptian speech remains blocked.

Media contracts and rights are under `public/assets/phase-1-5/media-manifest.json`, `pending-manifest.json` and `LICENSES.md`. A pending request has no runtime source. Supply approved local files, validate rights/identity/metadata, derive duration/waveform and promote the stable asset ID to ready; no app architecture change or hotlink is necessary.

## Import and compatibility

The fixture returns the shared `DeviceContentPackage` with optional extension fields. It uses reserved `.example` domains, masked non-routable numbers, local asset paths and safe structured browser sections/links. Baseline package ID/schema stays compatible; user saves should migrate through the runtime service, never be silently overwritten by calling the fixture on restored content. Call this enhancer for the bundled default only. Existing player edits are governed by the tested migration/export policy.

Enhanced receipt and seminar notice have actual new text-based PDFs with matching Poppler-rendered preview pages, all inspected and hashed. Mail/Files/document attachments use those accurate files; baseline PDFs remain available as original Phase1 samples in the preserved repository but are not silently substituted for the enhanced receipt/room notice. No final story, scoring, branches, AI messaging, real network communications, accounts or Phase2/3 systems are added.
