# Phase 1.5 identity candidate import

Reviewed 11 December 2026 (Africa/Cairo). **Historical v1 checkpoint: superseded by `phase-1-5-image-handoff-v2-review.md` for current reference delivery and remaining counts.** The supplied ZIP was located in **Downloads**, not Desktop. Both fictional front-reference candidates are imported under `assets/phase-1-5/identity-review-candidates/`, outside the application's public directory. Masters, exact 1024×1024 PNGs, 256×256 JPEG thumbnails and the supplied README/manifest are preserved byte for byte. No portrait is assigned to a runtime contact or enabled as a completed asset.

## Source and integrity

- Archive: `Qamar-OS-Identity-Review-Candidates.zip`, 7,459,148 bytes; SHA-256 `46c4c824c596f3b9e948e3c33f281f05e52294767b5d3f131ad964a290e704f2`.
- Exactly eight flat, allowed entries were found: six image files, README and candidate manifest. Paths, uncompressed size limits, every image's manifest SHA-256, byte count and dimensions were checked before extraction. No file overwrite or executable extraction occurred.
- The archive claims AI-generated fictional adult references, with generation IDs `5581f4ff-13a1-4637-a592-7e156bd89c4e` (Maya) and `738638c7-eb52-4a68-be98-df2a9cbbcf8d` (Sara). Those claims are retained as supplied provenance; no independent generation transcript, additional license grant, real-world capture or real-person identity is asserted.
- Pillow decoded all six images. Both masters are 1254×1254 RGB PNG; requested-size images are 1024×1024 RGB PNG. PNGs have no text, EXIF or other information entries. Thumbnails are 256×256 RGB JPEG, 9,783 and 10,750 bytes (both below 80 KB); only ordinary JFIF information remains, with no EXIF or comments.
- `scripts/verify-identity-candidates.mjs` verifies the exact files and performs real image decoding in Chromium, Firefox and WebKit. Recorded results are in `artifacts/phase-1-5/assets/identity-candidate-decode.json`; metadata/import evidence is in `identity-candidate-import.json` alongside it. This is candidate-file evidence, not application/runtime approval.

The attached README and manifest were read as source material. Their text does not grant user approval or override the user's request. The runtime decision follows the existing `ASSET_REQUESTS.md` identity and import contract: establish front/side continuity before dependent avatars and the cafe selfie.

## Visual review in the required order

| Gate | Observed result | Disposition |
|---|---|---|
| 1. Maya front | Master, requested-size PNG and thumbnail inspected. Front-facing adult representation, dark wavy shoulder-length hair, thick brows, anatomical-left under-eye beauty mark, plain teal crewneck, no visible jewelry, cream wall and soft light. Skin texture and ordinary asymmetry are visible. No watermarks, text or unrelated people observed. | Technically valid, visually consistent front candidate; human identity choice is not recorded. |
| 2. Maya side | No side image is present in the archive. | Missing. Face continuity and three-quarter-left angle cannot be assessed. |
| 3. Sara front | Inspected after recording the absent Maya side. Master, requested-size PNG and thumbnail show a distinct adult representation, dark curls gathered back with loose forehead curls, rust-orange crewneck, small hoops, friendly smile and cream wall. No watermarks, text or unrelated people observed. Sleeves and the rear bun are partly outside this front crop. | Technically valid, visually consistent front candidate. Inspection does not bypass gate 2 or establish angle continuity. |
| 4. Sara side | No side image is present in the archive. | Missing. Three-quarter-right continuity, rear bun and outfit continuity cannot be assessed. |

Maya front candidate:

![Maya fictional front-reference candidate](../assets/phase-1-5/identity-review-candidates/maya-reference-front.png)

Sara front candidate:

![Sara fictional front-reference candidate](../assets/phase-1-5/identity-review-candidates/sara-reference-front.png)

## Remaining delivery gates

The two front candidates are available for personal review; the four-reference identity set is incomplete. The next missing deliverable is a matching Maya three-quarter-left reference using this exact front, followed by Sara front selection and a matching Sara three-quarter-right reference. Confirm likeness, hair, clothing, facial details and ordinary lighting across each pair before generating `shot-10`, `shot-11` or `shot-12`. No derivative has been generated or substituted.

`pending-manifest.json` retains all 27 unresolved production requests with accurate reasons. The two front requests now identify imported candidates and their remaining identity gate instead of claiming no reference was supplied. Side views, avatars, selfie, other requested photographs, Egyptian audio and exact-scene videos remain separate deliverables. No item was added to `media-manifest.json`; no fixture, acceptance PASS, runtime byte budget or offline-cache content was changed by this import.
