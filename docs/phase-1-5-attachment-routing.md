# Message attachment and internal URL completion

11 December 2026, Africa/Cairo. AC-055 previously had image/document route evidence but no executed internal URL or available inline audio route.

Messages now makes an exact registered fictional website address actionable in a message, including player-typed text. Opening it creates an actual local Browser tab and selects its registry page; it never requests that website's host. Whitespace, punctuation, Arabic prose and original message text remain unchanged. Unknown addresses, unregistered path suffixes, executable schemes, email-like strings and embedded hostile hosts remain inert text. Seven unit cases verify preserved text and exact local matching.

The existing `pageId` attachment path also uses this Browser tab action. It previously set `browser.pendingPage`, which had no consumer and could open the Browser without displaying the requested page.

`e2e/phase15-attachments-completion.spec.ts` exercises a normal player-typed registered URL, correct local Browser view, reload persistence, unchanged message text and no external request. Its second case opens the fixture's explicitly labeled English synthetic audio attachment in Kareem's conversation and verifies actual native time advancement, no media error, Control Center track, stable pause, resume and single-player ownership. The English sample is functional evidence; required Egyptian recording assets remain blocked.

Image and document companion evidence remains in `phase15-messages.spec.ts`; missing production voice media is tracked separately rather than inferred complete from sample playback.
