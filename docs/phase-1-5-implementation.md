# Phase 1.5 implementation contract

Baseline: `19c0fef` (documentation), published application `8e49ccd840dcbf68246c90f62799bfe062a9292a`. Branch `phase-1-5-realism`. All 19 kit files read before editing. Existing React/TypeScript/Vite/Zustand implementation is retained. Main and its Pages workflow remain unchanged until review and explicit publication approval.

## Gates and boundaries

G0 captures the existing optimized application, its 46 unit tests and 75 browser behaviors. G1 establishes services and regression tests before visual work. G2 changes shell/design/localization, G3 primary apps and calls, G4 secondary apps, G5 final coherent assets/content, G6 exact-build QA/preview, G7 approved publication. Assets may be acquired earlier, as the kit permits.

- `core/device.ts`: sole device store, versioned snapshots, atomic runtime state, session generation, journal persistence and recovery status. Existing methods remain adapters.
- `core/events.ts`: typed compatibility events and serialized post-commit delivery; journal envelopes carry session/package/sequence IDs, never passcodes.
- `core/scheduler.ts`: serializable jobs, stable same-time ordering and idempotency. No delayed UI closures. Shared clock uses elapsed monotonic time while open; closed time pauses. Restored jobs run once under the saved virtual clock. Reset/package/exit invalidate sessions and stop media.
- `core/communications.ts`: pure deterministic demo provider, per-character intent/ring outcomes, irregular delays, once-per-intent replies. Outgoing queued → sent → delivered → read; failed/retry is explicit. Physical offline does not disable fictional communications; simulated airplane/Wi-Fi queues them.
- `core/access.ts` / `file-access.ts`: one policy for own and ancestor locks, search metadata, attachments and restored routes. Unlock commits first; authorized mounted view emits afterward. Missing lock configuration denies access. Locked note bodies never enter search.
- `core/media.ts`: single source coordinator, actual play/fail/completion signals, cleanup scoped to source/session, measured waveforms.
- `shell/*`: reusable original icons, design tokens, shell navigation and separate game controls. `apps/*` gradually extract existing components behind stable entry adapters. App-local routes own one Back action; hidden mounted apps are inert.
- `content/types.ts`: backward compatible optional schema extensions with runtime validation; fixtures authored separately, no final narrative engine.

## State, persistence and recovery

Preserve v2 data through tested migration into a scoped versioned snapshot including jobs and a bounded 2,000-entry journal. Retain localStorage for this bounded demo with a size cap, debounced/checkpoint writes and explicit session-only error status; IndexedDB is a future large-package persistence boundary. Keep original v2 backup before migration. Corrupt/incompatible raw saves are quarantined and exportable with a visible recovery choice. No origin-wide clear. One writer per origin save: revision conflicts produce visible read-only/reload state; never silently overwrite another tab. Export/import validates JSON and warns of spoilers. Active calls restored after refresh become interrupted history, never auto-play.

## Design decisions

Light surfaces #F8F8FA/#FFFFFF/#F0F1F4, ink #17191E, secondary #626871, action #1768C5; dark #111317/#202329, ink #F2F3F5, secondary #ADB3BD, accent #79ADFF. Four-pixel spacing, body 16px, header 17px, minimum metadata 11px, control targets 44px. Locale direction at root, logical layout properties and isolated codes/URLs. Authored Arabic stays Arabic in English UI. Incoming left/outgoing right independent of writing direction. Standard motion 180–260ms, reduced-motion alternatives. Locked previews redact sensitive routes. No owner heading or duplicated dock apps.

## Asset and content plan

Retain credited baseline assets as explicitly labeled inspiration/fallbacks while adding original casual scenes, stable generated fictional adult portraits, readable locally rendered screenshots/documents and actual short clips where lawful tools permit. Track source/rights/hash/dimensions/fictional timestamps. No hotlinks or real personal data. Egyptian recordings and human editorial review require actual appropriate tools/consenting reviewers; blockers remain failures to the media gate, never labeled completed. Derive PCM waveform and duration from actual files. Continuity links seminar B204, coffee Apr 19 15:30 and Apr 15 cafe capture/receipt/visit. Keep authoring templates and chronology validation.

## Verification and evidence

Acceptance source is copied verbatim to `artifacts/phase-1-5/acceptance_matrix.csv`; update observed status/evidence only. Preserve baseline covered behavior even where tests need new selectors for intentionally changed UI. Fake-clock unit tests cover duplicate/reentrant commands, scheduling, cancellation, migration, corrupt/quota/multi-tab, access and provider transitions. Targeted app tests follow each gate. Final optimized build: lint, typecheck, unit/integration, audit, one full low-worker Chromium/Firefox/WebKit suite; offline/cache/range tests; all nine required viewport sizes, both locales/themes, keyboard/reduced motion/zoom and actual visual review. Physical phones and screen-reader tests only PASS if performed. Measure sizes, startup and 30-minute session. Record exact artifact SHA, screenshots, logs, limitations and rollback. No approved deferrals currently.
