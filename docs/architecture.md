# Qamar OS architecture

Qamar is a static React/TypeScript smartphone simulation. Vite builds the website; no account service, database, remote messaging, or gameplay API is required. The bundled fictional phone is Maya Hassan's everyday device.

## Source boundaries

| Source | Responsibility |
| --- | --- |
| `src/App.tsx` | Device frame, status bar, home pages/folders, gestures, lock/passcode, overlays, app switcher, settings, simulated call screen, and optional developer controls. |
| `src/apps/PrimaryApps.tsx` | Messages, Photos, Notes, Files, and Calculator. |
| `src/apps/SecondaryApps.tsx` | Phone/Contacts, Mail, Browser, Midan social app, Maps, Voice Memos, Calendar, and Clock. |
| `src/core/device.ts` | Reactive Zustand store, navigation, shared settings/clock, notifications, calls, package loading, reset, and active persistence. |
| `src/core/hooks.ts` | Persistent per-app interaction values and validation of saved routes, arrays, drafts, and nested state. |
| `src/core/runtime-commands.ts` | Live commands for apps, developer tools, and future non-UI modules. |
| `src/core/events.ts` | Typed synchronous event bus. |
| `src/core/media.ts` | Repository-subpath asset resolution and shared sample-audio playback. |
| `src/core/calculator.ts` | Arithmetic parser with precedence and finite-result checks; no evaluated JavaScript. |
| `src/content/` | Typed package schema, integrity validation, and fictional demo data. |
| `src/styles.css`, `src/polish.css`, `src/apps/secondary.css` | Shared device styling, responsive rules, themes, and app layouts. |

App modules are lazy-loaded. Installed apps, labels, colors, home organization, owner information, and meaningful device content come from the package. App IDs select the implemented React view and original SVG icon; a content package cannot install arbitrary executable code.

## Navigation and suspension

`current` identifies the foreground app, and `recent` determines switcher order. Returning Home changes the foreground without discarding an app. Recently opened app sections remain mounted and are hidden when inactive, preserving DOM scroll positions and temporary component state. Each app stores its meaningful route and local interaction state with `useAppState(appId, key, initial)`; notification deep links write the Messages `selected` conversation ID before opening that app.

This is per-app navigation rather than browser URL routing or a universal navigation-stack framework. Primary-app Back clears the current detail selection; secondary apps also provide their own detail/mailbox Back controls. Dismissing an app removes it from recents, unmounts it, and clears its interaction values. Content changes such as notes, sent messages, and mail remain in the device package. Reload restores persisted routes and content; DOM scroll positions are retained across app switching, not serialized across reloads.

The shell recognizes gestures in defined edge zones and supplies visible or keyboard fallbacks. Browser-reserved gestures, fullscreen availability, and real keyboard behavior remain browser dependent. VisualViewport and dynamic viewport sizing keep the simulated screen within the available display.

## Shared state and time

The store holds a cloned content package, ISO virtual `now`, settings, lock state, current/recent apps, app values, notification history, and transient banner/call state. Settings include theme, wallpaper, virtual connectivity/battery, brightness, volume, Focus, flashlight, and rotation lock. These controls affect the simulation; they do not change hardware settings.

The virtual clock starts at `content.system.startedAt` and advances once per second while the page is active. Calendar, status, world clocks, and event timestamps use that clock and the package timezone. `updateVirtualTime` can move it directly. `startRuntimeClock` reconciles the active virtual clock, and `scheduler.ts` plus the runtime job handlers provide persisted, session-scoped jobs. The narrative rule engine and its time policy remain unimplemented. Browser background throttling and closed-page behavior require explicit testing.

## Persistence and malformed data

The active storage key remains `qamar-runtime-v2` for compatibility. Runtime snapshots retain `version: 2` but use `schemaVersion: 3` for migration. They store the device state, session/package identity, revision, sequence, journal, scheduled jobs and idempotency keys in a single JSON record. Live calls are interrupted on restoration rather than resumed; the baseline migration backup is retained. Clock checkpoints are throttled to roughly 30 seconds. See `runtime-state.ts` and `runtime-persistence.ts`.

Restoration validates package structure/references, package identity, settings, timestamps, installed app IDs, and notification records. Corrupt or unsupported saves are quarantined and recovery feedback is exposed; preserve or export the raw data before explicitly resetting. `sanitizeAppValue` additionally checks saved scalar types, nested records, nullable drafts, date formats, and browser history bounds before views consume them. Storage failures leave the open session usable. Reset requires UI confirmation and restores the bundled demo.

The older `src/core/persistence.ts` helper and `nileos-device-state` version-1 format remain standalone tested utilities. The active Qamar runtime does not migrate or read those snapshots. Content `schemaVersion: 1` is a separate format version, not the runtime persistence version.

## Commands and events

Use `deviceCommands` from `runtime-commands.ts` for live mutations. It reads the current Zustand state, so commands update mounted apps and persistence. `src/core/commands.ts` exports an older standalone `DeviceCommands` class that mutates only its supplied package; it is a utility retained for isolated tests and is not connected to the rendered phone.

`runtimeTransaction` validates and commits state plus minimal journal entries before notifying compatibility subscribers. `deviceEvents` provides typed live action events; subscribers must unsubscribe when disposed. The persisted journal retains up to 2,000 entries and is not a full replay/event-sourcing system. Branch evaluation and narrative rules remain unimplemented. See [Phase 2 readiness](phase-2-readiness.md) for actual emitted events and command coverage.

Local media uses `mediaUrl` to prepend Vite's configured base path, including on GitHub Pages. The production build generates a content-hashed service worker and atomically caches the shell, app bundles and local media. After installation, scoped reloads and media byte ranges work offline in supporting browsers. Updates wait for existing tabs to close, and browser storage eviction/restrictions can still remove the cache.

## Phase 1.5 constraints

The runtime retains a 3,500,000-character save budget, bounded journal and command IDs, and local writer ownership checks. These limits are appropriate for the demo, not proof of scale or cross-tab atomicity. Before long stories, measure whole-state clone/validation cost, define queue overflow semantics, crash-recovery/idempotency requirements, and a storage adapter contract. Production developer controls are gated by `import.meta.env.DEV`, not merely a query string. The Preview publication recorded 128/129 browser passes; the exact Firefox AC-041 native-media failure remains unresolved and its one-time exception is not a completion approval.
