# Phase 2 integration readiness

Phase 1 provides a working fictional device, typed content, reactive local state, and event/command boundaries. It does not implement narrative conditions, branches, scoring, investigation rules, an authoring dashboard, multiplayer, or an AI service. A future story module should depend on the core interfaces rather than app components.

## Live commands

Import `deviceCommands` from `src/core/runtime-commands.ts`. These commands operate on the live Zustand store and update the visible phone and persistence.

| Command | Current behavior |
| --- | --- |
| `deliverMessage(message, notification?)` | Adds a uniquely identified message to an existing conversation and updates its message index/unread count. If that thread is currently being read on an unlocked phone, marks it read and avoids a redundant banner. |
| `createNotification(record)` | Adds/replaces an internal notification; Focus and lock state suppress banners while preserving history. |
| `initiateIncomingCall(contactId)` | Opens the fictional incoming-call interface. Answer/decline and sample playback remain local. |
| `unlockContent(fileId)` | Unlocks a fictional file/folder and emits `FILE_UNLOCKED`; it is not password cracking. |
| `addFile(file)` | Adds a new file when its ID is not already present. |
| `addCalendarEvent(event)` | Adds a new event when its ID is not already present. |
| `updateContactAvailability(contactId, online)` | Updates the contact's fictional availability. |
| `updateVirtualTime(iso)` | Changes the shared virtual clock when the timestamp is valid. Normal local clock ticking then continues. |
| `modifyContent(callback)` | Clones the current package, applies a trusted mutation, then publishes the updated package. |
| `loadPackage(package)` | Validates and replaces the current phone, resetting transient state and per-app interactions. |
| `playAudio(memoId)` | Plays a bundled memo source and emits `AUDIO_PLAYED`; browser autoplay restrictions still apply. |

The separate `src/core/commands.ts` `DeviceCommands` class only mutates the object given to its constructor. It remains a standalone utility for isolated tests and is not the runtime integration API. Use `runtime-commands.ts` for future engine work.

## Events emitted by current actions

Subscribe with `deviceEvents.subscribe(listener)` and call the returned unsubscribe function during cleanup. Events include an `at` timestamp from the shared virtual clock.

| Event | Implemented trigger |
| --- | --- |
| `APP_OPENED`, `APP_CLOSED` | Store-driven foreground app changes and Home navigation. `APP_CLOSED` means the app leaves the foreground; it may remain suspended. |
| `CONVERSATION_OPENED`, `MESSAGE_READ` | Opening a thread and actual visible message/read handling; do not assume opening a thread reveals all messages. |
| `MESSAGE_SENT` | Sending a local message from the composer. |
| `PHOTO_VIEWED` | Successful media load in the unlocked foreground; failed image loads are not evidence. |
| `FILE_OPENED` | Opening an unlocked non-folder file through Files. |
| `FILE_UNLOCKED` | The live unlock command, including the Files passcode flow. |
| `NOTE_OPENED` | Opening a note. |
| `NOTIFICATION_OPENED` | Opening an internal notification while unlocked, including deferred lock-screen deep links. |
| `CALL_ANSWERED`, `CALL_DECLINED` | Simulated call answer/decline actions. |
| `AUDIO_PLAYED` | Playback from Messages, Voice Memos, voicemail, or the live audio command. |
| `BROWSER_PAGE_VIEWED` | Opening a registered fictional page, including Browser back/forward. |
| `SETTING_CHANGED` | Accepted setting changes through the store. |
| `DEVICE_UNLOCKED` | A correct simulated device passcode. |

This event vocabulary is an action seam, not an exhaustive audit log. Not every content edit emits a dedicated event; package loading, note edits, likes, and dismissals do not have bespoke event types. Compatibility subscribers are live and synchronous; accepted runtime transactions also persist a bounded minimal journal. Reload does not replay subscriber callbacks or reconstruct an entire story.

## Development example

Open the Vite development server with `?dev=1`. Production builds do not expose this developer interface. The developer panel can trigger a message, incoming call, or time advance. The console exposes `__qamar.commands`, `__qamar.events`, and `__qamar.store` only in that mode:

```js
const unsubscribe = __qamar.events.subscribe(event => console.log(event));
const state = __qamar.store.getState();
__qamar.commands.createNotification({
  id: crypto.randomUUID(),
  appId: 'messages',
  title: 'Sara',
  body: 'القهوة جاهزة؟',
  createdAt: state.now,
  conversationId: 'conv-sara',
});
// Later: unsubscribe();
```

## State and engine work still required

The `qamar-runtime-v2` key now contains schemaVersion 3 snapshots with session identity, revision, sequence, journal, scheduled jobs and idempotency metadata, in addition to the device snapshot, meaningful app values, local edits, settings, notifications, routes and recent apps. The v2 snapshot migration preserves its baseline backup. Imported/restored content is validated; malformed per-app interaction shapes fall back safely. Legacy version-1 state is ignored. Mounted hidden apps preserve temporary state and scroll position while switching; reload reconstructs persisted data but does not replay events or restore live calls.

The Phase 1.5 runtime already implements transaction boundaries, a bounded durable journal, session-scoped scheduled jobs and idempotency metadata. Before introducing story rules, specify nested transaction results, job overflow and interrupted-job recovery, engine state migration, durable evidence semantics, and journal retention. Trusted mutation callbacks are not a sandbox. Narrative save format, deterministic full replay and story-condition authoring validation remain unimplemented.

Time currently advances from an active-page interval; closed-site time pauses and browser background throttling can delay timers. The central runtime clock and time services handle scheduled timers and alarms without requiring the Clock app to remain mounted. A future narrative engine should explicitly own virtual-time policy rather than relying on actual wall-clock dates. Browser autoplay may require a user gesture before fictional audio starts.

Simulation limits remain deliberate: maps use authored fictional geometry and separate recorded visits from viewed places and planned routes; Midan includes independent stories and DMs; browser pages come from a closed local registry; missing character voicemail remains explicitly unavailable. No real phone hardware, accounts, calls, messages, or location are involved. Full office-file rendering and system-level background services are not implemented. Local playable reference video is supported; the two requested fictional moving scenes remain missing.
