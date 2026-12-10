# Authoring a fictional Qamar phone

`src/content/types.ts` defines `DeviceContentPackage`. `src/content/demo-phone.ts` is the complete example. Content is ordinary data; replacing a phone's owner, conversations, files, photographs, or schedule does not require editing app components.

## Create and load a package

Create a separate module exporting an object that satisfies `DeviceContentPackage`, with a unique package `id` and `schemaVersion: 1`. Supply every required collection, even when empty. Validate it with `validateContentPackage(package)` before loading it. Initial messages must precede the initial virtual time; runtime restoration allows messages that arrived after the original package start.

For development, start from a clone to keep the demo unchanged:

```ts
import { demoContent, validateContentPackage } from './content';
import { deviceCommands } from './core/runtime-commands';

const phone = structuredClone(demoContent);
phone.id = 'amina-demo-phone';
phone.name = 'Amina · a different fictional phone';
phone.owner.displayName = 'Amina Hassan';
phone.owner.displayNameAr = 'أمينة حسن';
phone.owner.email = 'amina@example.com';
phone.system.startedAt = '2025-04-20T10:00:00+02:00';

const result = validateContentPackage(phone);
if (!result.valid) throw new Error(result.errors.join('\n'));
deviceCommands.loadPackage(phone);
```

Loading replaces the active phone, clears its current/recent apps and local routes, initializes settings/time/notifications from the new package, and persists it. Reset returns to the bundled Maya demo. To change the bundled default permanently, export the new default through `src/content/index.ts` and update the default import used by `device.ts`.

Open the demo with `?dev=1` to expose `window.__qamar.commands`, `.events`, and `.store` plus the small developer panel. A package object available in the console can be loaded with `__qamar.commands.loadPackage(phone)`. Ordinary visitors do not see these controls. Do not instantiate the older standalone `DeviceCommands` utility when you want to change the rendered phone.

## Owner, appearance, apps, and home

Define a fictional owner, example-domain email, fictional phone number, initials, and city. Set `system.startedAt` to an ISO timestamp with an explicit offset and use a valid IANA timezone such as `Africa/Cairo`. Check the offset against the chosen date, including daylight saving time.

`appearance.wallpaper` and optional `lockScreenWallpaper` are local asset paths. `settings` initializes language, display/sound, connectivity, Focus, virtual battery, and a simulated numeric passcode. The demo uses `0426`. Passcodes are visible fictional puzzle data, stored locally in plain text; they provide no security or real authentication.

Register supported app IDs in `apps` with English/Arabic labels and tint colors. The React views and SVG icon mapping implement the supported IDs. Configure `homeScreen.pages[].items`, `homeScreen.dock`, and optional `homeScreen.folders` separately. A folder defines its stable ID, localized title, and `appIds`; a page references it with `{ type: 'folder', folderId }`. The current shell's functional home widget opens Calendar; arbitrary new widget types require a corresponding view implementation.

## Contacts and Messages

Give each contact a stable ID, English/Arabic names, relationship, fictional number, initials, and avatar color. Optional fields include email, favorite status, availability, and a note. Call-history `contactId` values must point to contacts.

A conversation declares participant IDs and its ordered `messageIds`. Each message also declares `conversationId`, a participant `senderId`, timestamp, and delivery status. The owner's ID identifies outgoing messages. Keep both indices consistent. Optional `replyToId` must refer to a message in the same conversation. Personal conversations can use Egyptian Arabic in `text`/`textAr`, with natural English code switching. The views use automatic direction for mixed content.

Attachments support image, audio, and document records with local `src`, names, and optional size/duration. Use `predefinedReplies` on a conversation for simple local demo replies. This is not a branching dialogue system; the current demo chooses the first configured reply after a short typing delay.

## Photos, sound, files, and notes

Store distributable media under `public/assets/` and reference it as `assets/photos/example.jpg`, without a leading slash. Record sources and licenses in [assets.md](assets.md). Package validation rejects remote/protocol URLs, traversal paths, and absolute asset paths. Do not replace licensed assets with runtime third-party image links.

Photos need stable IDs, `src`, alt text, dimensions, capture timestamps, fictional location/caption, and valid `albumIds`. Albums list valid `photoIds` and their kind: ordinary album, favorites, or recently deleted. Favorite/deleted flags are meaningful mutable state in Photos. Use distinct images with truthful captions; do not disguise repeated photographs as different moments.

Voice memos need a local audio source, actual duration, title/date, and waveform values between 0 and 1. Use original or licensed prerecorded samples; no microphone is accessed. Playback, pause, and seeking use browser audio controls.

Files declare kind, name, modification date, optional `parentId`, `src`, and readable `preview`. Parents must be folders and cycles are invalid. PDFs/images should have real local assets; text and document summaries can use `preview`. A presentation summary is not a full office-document renderer. Add `locked: true` and `lockedPasscode` to a fictional locked file or folder. A locked parent controls browsing, but independently locked child files still require their own unlock.

Notes declare title/body, creation/update times, optional folder, pin/lock status, passcode, and checklist items. Declare folders in `noteFolders`. Edits and checklist changes persist. Keep everyday notes more common than unusual private material.

## Other content and links

Mail includes thread IDs, sender/recipient fields, body, subject, folder, unread status, and optional attachments. Messages sharing `threadId` appear as a thread; local replies retain that ID. Attachment `src` opens the actual bundled PDF/image. Missing assets receive an explicit unavailable-preview message.

Browser pages are a closed registry with IDs, fictional URLs/hosts, titles, summaries, body text, and accents. Bookmarks/history reference page IDs. No remote proxy or login forms exist. Social posts reference fictional authors and can include local images, likes, saved state, and comments; the current Stories view previews each author's latest bundled post.

Map places define names/categories/addresses and percentage coordinates `x`/`y` on the original schematic map. Favorites and viewed-place history are local; coordinates do not request real location. Calendar events use ISO start/end times, category/color, and optional location/notes. End must follow start. Cross-check schedules against conversations and photographs.

Initial notifications live in `notifications` with app ID, title/body, timestamp, and optional Messages `conversationId`. At runtime use `deviceCommands.createNotification(record)` rather than appending to `content.notifications`, because active notification history is maintained separately in the store.

## Validate and inspect

Run typecheck, unit tests, and the browser tests after authoring. Validation checks record IDs, references, timestamps, file hierarchy, local asset paths, and several field shapes; it does not replace visual inspection or editorial consistency checks. Open the phone, inspect mixed Arabic/English, play each new audio file, preview documents, and test the deployed repository subpath. Commands accepting mutation callbacks assume trusted TypeScript callers; validate newly authored content before passing it to them.
