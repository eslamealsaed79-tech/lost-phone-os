# Qamar OS architecture

Qamar is a static React/TypeScript smartphone simulation. Vite builds the website; no account service, database, remote messaging, or gameplay API is required. The bundled fictional phone is Maya Hassan's everyday device.

## Source boundaries

| Source | Responsibility |
| --- | --- |
| `src/App.tsx`, `src/shell/` | Device frame, gestures, lock, overlays, focus scope, read-only switcher previews, Settings, Help and simulated calls. Developer UI is compiled behind `import.meta.env.DEV`. |
| `src/apps/PrimaryApps.tsx`, `src/apps/SecondaryApps.tsx` | Lazy app adapters; implementations live in per-app directories. Voice Memos also has a direct lazy adapter. |
| `src/core/device.ts` | Zustand runtime and the transactional mutation boundary, navigation, notifications, virtual clock and job execution. |
| `src/core/runtime-state.ts`, `runtime-persistence.ts` | Snapshot contract, validation/migration, quarantine, backup and one-record local save. |
| `src/core/scheduler.ts`, `time-services.ts` | Stable due-job ordering, session/epoch cancellation, alarms, timers and Calendar reminders. |
| `src/core/communications*.ts` | Deterministic local message/call provider and runtime integration; no external communication. |
| `src/core/hooks.ts` | Persistent per-app interaction values and validation of saved routes, arrays, drafts, and nested state. |
| `src/core/runtime-commands.ts` | Live commands for apps, developer tools, and future non-UI modules. |
| `src/core/events.ts` | Typed compatibility bus plus minimal durable journal entry types. |
| `src/core/access.ts`, `file-access.ts` | Ancestor authorization, safe searchable metadata and per-session unlock decisions. |
| `src/core/media.ts` | Local URL policy, shared native audio/video ownership, actual playback events and source-scoped volume. |
| `src/core/offline.ts`, `scripts/build-offline.mjs` | Offline status/update client and generated scoped, content-versioned worker/cache protocol. |
| `src/core/calculator.ts` | Arithmetic parser with precedence and finite-result checks; no evaluated JavaScript. |
| `src/content/` | Typed package schema, integrity validation, and fictional demo data. |
| `src/shell/shell.css`, shared and per-app CSS | Responsive device geometry, tokens, themes, reduced motion and individual app layouts. |

App modules are lazy-loaded. Installed apps, labels, colors, home organization, owner information, and meaningful device content come from the package. App IDs select the implemented React view and original SVG icon; a content package cannot install arbitrary executable code.

## Navigation and suspension

`current` identifies the foreground app, and `recent` determines switcher order. Returning Home changes the foreground without discarding an app. Recently opened app sections remain mounted and are hidden/inert when inactive, preserving DOM scroll positions and temporary component state. Each app stores its meaningful route and local interaction state with `useAppState(appId, key, initial)`. Locked notification deep links wait until successful device unlock. Switcher cards render read-only view models rather than duplicating app effects or media players. Protected metadata and previews use the same access policy.

This is per-app navigation rather than browser URL routing or a universal navigation-stack framework. Primary-app Back clears the current detail selection; secondary apps also provide their own detail/mailbox Back controls. Dismissing an app removes it from recents, unmounts it, and clears its interaction values. Content changes such as notes, sent messages, and mail remain in the device package. Reload restores persisted routes and content; DOM scroll positions are retained across app switching, not serialized across reloads.

The shell recognizes gestures in defined edge zones and supplies visible or keyboard fallbacks. Browser-reserved gestures, fullscreen availability, and real keyboard behavior remain browser dependent. VisualViewport and dynamic viewport sizing keep the simulated screen within the available display.

## Shared state and time

The store holds a cloned content package, ISO virtual `now`, settings, lock state, current/recent apps, app values, notification history, and transient banner/call state. Settings include theme, wallpaper, virtual connectivity/battery, brightness, volume, Focus, flashlight, and rotation lock. These controls affect the simulation; they do not change hardware settings.

The virtual clock starts at `content.system.startedAt`. One shared interval reconciles elapsed monotonic `performance.now()` time; Calendar, status, world clocks and events use that value with the package timezone. Clock checkpoints persist roughly every 30 seconds and on lifecycle changes. A closed page accrues no fictional elapsed time. Due jobs use virtual timestamp/sequence ordering and bind to package, session and epoch; reset invalidates old work. Persisted jobs that were running restore as queued, and completed keys bound duplicate work. The deterministic communications and time services use this infrastructure. Narrative rules, branching and Phase 2 are unimplemented.

## Persistence and malformed data

The active storage key remains `qamar-runtime-v2` for compatibility. Runtime snapshots retain `version: 2` but use `schemaVersion: 3` for migration. They store the device state, session/package identity, revision, sequence, journal, scheduled jobs and idempotency keys in a single JSON record. Live calls are interrupted on restoration rather than resumed; the baseline migration backup is retained. Clock checkpoints are throttled to roughly 30 seconds. See `runtime-state.ts` and `runtime-persistence.ts`.

Restoration validates package structure/references, package identity, settings, timestamps, installed app IDs, and notification records. Corrupt or unsupported saves are quarantined and recovery feedback is exposed; preserve or export the raw data before explicitly resetting. `sanitizeAppValue` additionally checks saved scalar types, nested records, nullable drafts, date formats, and browser history bounds before views consume them. Storage failures leave the open session usable. Reset requires UI confirmation and restores the bundled demo.

The older `src/core/persistence.ts` helper and `nileos-device-state` version-1 format remain standalone tested utilities. The active Qamar runtime does not migrate or read those snapshots. Content `schemaVersion: 1` is a separate format version, not the runtime persistence version.

## Commands and events

Use `deviceCommands` from `runtime-commands.ts` for live mutations. It reads the current Zustand state, so commands update mounted apps and persistence. `src/core/commands.ts` exports an older standalone `DeviceCommands` class that mutates only its supplied package; it is a utility retained for isolated tests and is not connected to the rendered phone.

`runtimeTransaction` clones/validates state, appends minimal journal entries, attempts a single-record save, publishes state and then notifies compatibility subscribers. Nested commands are serialized after the current commit/events. If saving fails, the session remains usable and explicitly reports session-only state; that state has not become durable. Duplicate command IDs are bounded to 4,000; the journal retains 2,000 entries and a prune count. View events require foreground/authorization checks and actual resource readiness. Free text and fictional codes are excluded from journal payloads. The journal does not reconstruct the full state. See [Phase 2 readiness](phase-2-readiness.md) for actual emitted events and command coverage.

Local media uses `mediaUrl` to prepend Vite's configured base path, including on GitHub Pages. The production build generates a content-hashed service worker and atomically caches the shell, app bundles and local media. After installation, scoped reloads and media byte ranges work offline in supporting browsers. Updates wait for existing tabs to close, and browser storage eviction/restrictions can still remove the cache.

## Phase 1.5 constraints

The runtime retains a 3,500,000-character save budget, bounded journal and command IDs, and local writer ownership checks. These limits describe the demo; writer leases are not cross-tab database transactions. Whole-state clone/validation cost, queue overflow, crash recovery and a storage-adapter contract remain constraints for longer content. Production developer controls are gated by `import.meta.env.DEV`; the production `?dev=1` regression asserts that no debug global or privileged Settings controls are exposed.

## Media delivery and verification

Runtime-ready media lives under `public/assets/` with local URLs and measured provenance. `pending-manifest.json` deliberately omits runtime sources for unavailable production requests. Imported Maya/Sara front candidates live outside `public/` in the review bundle until the ordered identity/angle gate is satisfied. Supplied candidate provenance does not establish human approval. New media must pass the manifest/hash/metadata verifier and three-engine decode checks before fixture wiring. Licensed environmental references and English synthetic audio retain their labels and never fulfill missing fictional photographs, Egyptian recordings or exact-scene video.

The completion evidence and exact current build are recorded in [the completion log](phase-1-5-completion-log.md); historical reports retain their original candidate scope. The former Preview's Firefox AC-041 failure and exception are historical evidence, not a completion waiver. No publication to main is authorized by this work.
