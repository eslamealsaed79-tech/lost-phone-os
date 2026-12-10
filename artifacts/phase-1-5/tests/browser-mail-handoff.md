# Browser and Mail continuation handoff

10 December 2026 (Africa/Cairo). Existing branch and all earlier work preserved. No commit, production build, push or publication performed by this agent.

## Integration

- `src/apps/browser/Browser.tsx` exports `BrowserApp` and default; `src/apps/mail/Mail.tsx` exports `MailApp` and default. Both accept optional `{ language: 'en' | 'ar' }` and otherwise use the shared setting. Root integrated their adapters into `SecondaryApps.tsx`.
- App-local Back uses `.inline-back`, compatible with shell Back/Escape. Browser keeps existing `tabs`, `active`, `section` state shape. Mail keeps `folder`, `query`, `selected`, `compose`; extra draft attachments and original trash folder map are scoped under Mail state.
- Browser file/map links hand off through the existing Files/Maps selected IDs. Files checks its own access gate. Mail linked documents use `DocumentPreview` with matching Files `previewPages` and text; no iframe or automatic external tab.

## Implemented behavior

- Browser: persistent independent tab histories, forward-branch truncation, bookmarks, actual visited history, normalized search including structured sections, honest unknown/unsafe URL state without network; six distinct site layouts (transit/cafe/campus/news/shop/forum), useful authored rows/sections and registered internal page/file/place links. Page events/history commit after actual foreground display. History bounded at 200, each tab history at 100, UI tabs at 12.
- Mail: inbox/unread/sent/drafts/archive/trash, grouped sorted threads and normalized search across author/address/subject/body; foreground-only read/event commit, reply preserving thread and forward creating a new unsent thread; drafts preserve IDs/attachments and send replaces the draft exactly once. Compose accepts reserved fictional domains (`.example`, `.test`, `.invalid`, example.com/.org/.net), never sends network mail. Attachments are chosen from centrally accessible files, rechecked on save/send/view and alias sources share the file access gate. Local PDF pages are previewed in the device. Trash restore remembers the original mailbox; archive returns to Inbox. Local related website links open a browser tab.
- UI controls are localized in English/Arabic; authored content retains its original language. Scoped CSS uses existing theme surfaces and has compact mobile rules.

## Verification

- `rtk proxy npx tsc -b --pretty false`: PASS after initial implementation, no errors.
- `rtk proxy npx oxlint src/apps/browser src/apps/mail`: final PASS, no warnings.
- `rtk proxy npx vitest run src/apps/browser/browser-mail.test.tsx`: final **15/15 PASS**, including search thread ordering and protected attachment redaction. Vitest 5.1.2/jsdom on Windows; final run start 21:32:15 execution-host time, duration 12.01 seconds.
- `e2e/phone-smoke.spec.ts` Mail and Browser blocks updated via exact `apply_patch` only: preserves original interactions while adding draft save/reload/send uniqueness and transit↔cafe rendering/internal-link checks. Browser suite intentionally deferred until root completes its candidate build.

## Remaining evidence

Root owns optimized preview/three-engine integration, visual screenshot inspection (both themes/locales), final acceptance matrix and QA ledger. No physical device, real media/editorial or final visual PASS is claimed here. Existing missing character/voice/video assets remain blocked. No Phase 2 implementation.
