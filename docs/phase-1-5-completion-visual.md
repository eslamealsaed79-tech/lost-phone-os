# Final whole-app visual and locale check

11 December 2026 (Africa/Cairo). The optimized candidate at source checkpoint `3c3b4c3` passed a new whole-app capture run through ordinary player controls. No developer controls or state injection were used. The final artifact SHA-256 was `6a63041b4c0485687030277f04b5af5bf7c1a791148a75f2d047e403e5d5e68c` before and after capture, with 103 files. Its service-worker bytes have SHA-256 `2ef025a0f8f686baa59263bae1df97a9d62797cc6f0a2966d4d46e1b079f7d3f`; cache version is `868b3b2112d1d65ea147`.

## Executed evidence

`scripts/phase15-capture.mjs` ran all 15 installed apps at 390×844 in English/light, English/dark, Arabic/light and Arabic/dark. The run produced **148 captures** (37 per variant), four contact sheets and local HTML indexes under `artifacts/phase-1-5/completion/all-apps/`. The structured report is `all-apps/report.json`; the retained runner process/log is `recovery/completion-all-app-capture*`.

All **60 per-app locale checks** passed: localized shell title, app and document direction, document language, and one visible localized control appropriate to each app. Search/address controls cover Messages, Photos, Notes, Files, Phone, Contacts, Mail, Browser, Midan, Maps and Voice Memos; Add event, Timer, Clear and About cover Calendar, Clock, Calculator and Settings. The Calculator keypad and Browser address retain their deliberate LTR subregions within the RTL shell.

For each variant, the harness read **432 saved authored strings** before and after normal Settings appearance/language setup and required exact equality. Both Arabic variants actually switched from English through Settings. The before/after text digest was `283de7a64fbdf5164c65b77e4f6c58314cf8b086f49f2c0469f4714999b4f13a` in each observation. This compares saved fictional text, including message text, names, note/email bodies, captions, titles and scene descriptions; it does not inject or rewrite content.

The separate `scripts/phase15-language-roundtrip.mjs` then exercised **English → Arabic → English in one saved context** without repeating screenshots. All 15 apps were launched after each switch and passed the same title/direction/localized-control assertions (**30/30**); all 432 saved authored strings matched their original digest after both directions. `completion/language-roundtrip/report.json` records PASS with zero errors and the same worker/artifact binding. This supplies the explicit return-to-English action required by AC-042.

There were **zero page/HTTP errors, capture failures, document/app horizontal-overflow findings or broken visible images**. The optimized files remained unchanged throughout. All four full contact sheets were visually inspected: app roots and detail routes show loaded content, readable theme changes, coherent RTL controls, decoded file/mail previews, the unavailable Browser page, intact Photos screenshot text and Voice recording controls.

Notes folder chips and the final Arabic Mail mailbox chip extend beyond the initial viewport of their intentionally horizontally scrollable navigation rows. Their measurements remain visible in `clippedControls`; those local rows have `overflow:auto`/`overflow-x:auto`. They did not produce document or app overflow. Longer content continues vertically rather than shrinking text to fit.

## Recovered creative set and scope limits

The earlier **204 captures**, 17 states in each of 12 locale/theme/viewport variants, were recovered and preserved rather than repeated. Their actual report identifies worker SHA-256 `480dd45244ded0110b689ad977e4104bde5c719cd129c1634e90f955f7440389`, status PASS, unchanged worker, zero errors and zero failures. This report binding supersedes the stale `fc0e…` string in the older creative narrative; the captures retain their own earlier candidate scope.

This final run adds current all-app locale/theme evidence to that earlier creative set. It is desktop Chromium viewport simulation. It does not establish every control in every state, physical Android/iPhone behavior, real Arabic IME or touch, manual screen-reader review, Egyptian human editorial/listening approval, or completion of unavailable media. Those acceptance limits remain explicit.
