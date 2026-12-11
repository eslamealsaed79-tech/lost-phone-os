# Phase 1.5 asset requests

These are missing production deliverables, not completed assets. No paid service or API fallback is authorized. Main remains unchanged.

## Image handoff v3 partial reviewed — 11 December 2026

Qamar-OS-Image-Handoff-v3-Partial.zip supplies two candidates only. The corrected cafe shot-01 is approved and imported as generated fictional media after exact byte/dimension/metadata, visual receipt continuity and three-engine decode checks. Its authored Apr15 17:08 date is story chronology, not actual camera metadata. Sara side is a pixel-exact horizontal reflection of the v2 left view; reversed facial asymmetry does not establish the required identical-identity right anatomical view, so it remains blocked. The three previously approved references are unchanged. See docs/phase-1-5-image-handoff-v3-review.md. The pending manifest now contains **23 unresolved requests: 13 images (12 photographs plus Sara side), eight Egyptian recordings and two exact-scene videos**. Missing future selfie/frontage must match approved shot-01. Earlier generation failure and v1/v2 decisions below are historical checkpoints.

## Image handoff v2 reviewed — 11 December 2026

Latest reference delivery: `assets/phase-1-5/identity-references/reference-manifest.json`. Codex visually approved and imported Maya front, Maya left three-quarter side and Sara front under the user's review/import authorization. Sara side retains matching appearance but faces left; the required right-facing angle needs correction, and original side masters were not supplied. V2 scenes and alternate portraits remain separate review drafts because they fail exact scene/format requirements. See `docs/phase-1-5-image-handoff-v2-review.md` and exact-hash/three-engine evidence. This supersedes the earlier claim that no sides were supplied and that front selection was unrecorded. No extra human approval gate is imposed; runtime avatars/selfie and the other missing media remain separate unresolved requests. The public pending manifest now has 24 actual unresolved requests and a separate deliveredReferences summary for the three fulfilled references; production source files remain outside public runtime.

## Identity candidates imported — 11 December 2026

The supplied ZIP was located in Downloads, not Desktop. Maya and Sara front candidates, their full masters and thumbnails are now preserved and reviewed in `assets/phase-1-5/identity-review-candidates/`. Exact hashes, dimensions, metadata and three-engine decode evidence are documented in `docs/phase-1-5-identity-review.md`. Both side references are absent. These two fronts are review candidates, not completed runtime portraits; no identity-dependent avatar or selfie was substituted. The original image-generation failure below is historical evidence, not evidence that these supplied files are missing.

## Observed blockers

- Image generation: all four first calls failed HTTP 403 permission_error, “Image generation is not enabled for this group.” No output images were produced. The imagegen skill requires explicit user choice before API/CLI fallback.
- Egyptian voices: available tool inventory has no speech generation or recording capability. Installed Windows voices are English David/Zira only. Existing English synthetic audio is a labeled functional fallback and does not pass Egyptian realism.
- Exact scene video: no video-generation tool or consented original footage is available. Two licensed real historical transport reference excerpts are supplied separately and are never described as the requested fictional cafe or Maya commute.
- Actual Qamar project-group and Calendar screenshots are captured from the implemented UI and tracked in the ready manifest.

## Identity approval order

Establish and visually approve Maya front, Maya side, Sara front, Sara side in that order. Use the approved local images as references for avatars and cafe selfie. Do not start character photographs from text alone or assign stock portraits to fictional people. Adults only; no real-person likeness or voice cloning. Preserve clothing and environment per Apr15 chronology.

Image prompt definition: the exact prompt is the common paragraph below followed by the specific paragraph in each entry. Screenshot entries explicitly use code/browser capture instead of image generation.

> Create one original photograph for the camera roll of a fictional adult Egyptian student in April 2025. Natural ordinary phone snapshot, slight imperfect framing, variable everyday light, natural skin/material texture, no commercial stock-ad lighting, no glamour/beauty retouching, no watermarks, logos, real private data, readable license plates or identifiable strangers. Never imitate an actual person. Do not generate a collage. Do not invent legible text; text surfaces must be blank for later original typesetting.

## maya-reference-front — maya-reference-front.png

- Status: APPROVED as a nonpublic generation identity reference from the supplied v2 handoff; exact PNG/thumbnail bytes, clean metadata and three-engine decode verified. Delivered under assets/phase-1-5/identity-references/. This is not the separate cafe avatar shot-10.
- Delivery path: `assets/phase-1-5/maya-reference-front.png`. 1024×1024px. 
- Identity/scene: char-maya-v1.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Fictional Egyptian woman Maya, 23, warm medium-brown skin, oval face, dark almond eyes, thick natural eyebrows, small beauty mark just below her left eye, shoulder-length dark loosely wavy hair tucked behind right ear. Plain muted teal cotton crewneck top, no logos, no jewelry. Front head-and-shoulders reference, neutral relaxed expression, direct eye level, soft diffuse daylight against plain cream wall. Preserve pores and ordinary asymmetry. Face centered with shoulders and hair fully visible.

## maya-reference-side — maya-reference-side.png

- Status: APPROVED as the matching left-facing three-quarter generation reference from the supplied v2 handoff; face, mark, wardrobe and lighting continuity reviewed. Supplied 1024 PNG preserved; original 1254 source master was not supplied. Delivered under assets/phase-1-5/identity-references/.
- Delivery path: `assets/phase-1-5/maya-reference-side.png`. 1024×1024px. 
- Identity/scene: char-maya-v1. Required approved references: maya-reference-front.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Using the approved maya-reference-front image as the exact identity reference, show the identical fictional adult Maya in a three-quarter left view, same teal top, hair, beauty mark, face proportions and cream wall, same ordinary daylight. Only angle changes. Shoulders and full hair visible. Reject if face drifts.

## sara-reference-front — sara-reference-front.png

- Status: APPROVED as a distinct nonpublic generation identity reference from the supplied v2 handoff; exact PNG/thumbnail bytes, clean metadata and three-engine decode verified. Delivered under assets/phase-1-5/identity-references/. This is not the separate cafe avatar shot-11.
- Delivery path: `assets/phase-1-5/sara-reference-front.png`. 1024×1024px. 
- Identity/scene: char-sara-v1.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Fictional Egyptian woman Sara, 24, warm olive skin, round face, dark brown eyes, softly arched eyebrows, broad friendly smile and dark curly hair in a messy low bun with loose forehead curls. Plain rust-orange long-sleeve cotton top, small plain hoop earrings. Front head-and-shoulders reference, relaxed expression, direct eye level, soft diffuse daylight against plain cream wall, natural skin and ordinary asymmetry. Not Maya; clearly distinct face.

## sara-reference-side — sara-reference-side.png

- Status: CORRECTION REQUIRED. V2 faces image-left. V3 is a pixel-exact horizontal reflection of v2, reversing facial asymmetry and bun/ear placement against the approved front; it is not an actual right anatomical view. Required matching right view and original side source master remain unavailable. Both candidates are review material only outside public runtime.
- Delivery path: `assets/phase-1-5/sara-reference-side.png`. 1024×1024px. 
- Identity/scene: char-sara-v1. Required approved references: sara-reference-front.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Using approved sara-reference-front as the exact identity reference, show identical fictional adult Sara in a three-quarter right view, same rust-orange top, small hoop earrings, loose curls and low bun, same face proportions and cream wall, same diffuse daylight. Only angle changes. Reject if face drifts.

## shot-01 — shot-01-cafe-cups.jpg

- Status: APPROVED and imported from v3. Exact supplied 900×1200 JPEG plus 192×256 thumbnail, clean metadata, hashes and three-engine decodes verified. Two unfinished iced lattes, cinnamon pastry, worn brown table, beige napkin/tote, cream wall and mismatched chairs match the brief and receipt. Generated fictional imagery; no actual photo capture claimed. Original uncropped generation master was not supplied; delivered source preserved byte for byte. Runtime ready ID shot-01, photo-cafe-cups.
- Delivery path: `assets/phase-1-5/shot-01-cafe-cups.jpg`. 900×1200px. 
- Identity/scene: scene-cafe-apr15.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> A small scuffed brown wooden table inside a modest fictional Cairo cafe, cream plaster wall and mismatched wooden chairs. Two half-finished unbranded iced lattes in simple clear glasses, a plain white plate with cinnamon pastry, rumpled beige napkin, canvas tote strap in corner. Vertical slightly tilted overhead phone snapshot, uneven afternoon daylight plus warm cafe bulb, no people or hands. Captured April 15 17:08, same venue as the selfie and receipt.

## shot-02 — shot-02-messy-desk.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-02-messy-desk.jpg`. 900×1200px. 
- Identity/scene: scene-maya-apartment.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> An untidy student desk in a small Cairo apartment at night: edge of unbranded laptop, open blank graph-paper notebook, two pens, tangled white charging cable, scratched wooden desk, cheap desk lamp and half full water glass. Vertical tilted overhead crop, cool fluorescent room light mixed with small warm desk lamp, natural grain, no hands, no readable writing. April 15 presentation work, ordinary clutter rather than arranged flat-lay.

## shot-05 — shot-05-taxi-dusk.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-05-taxi-dusk.jpg`. 1200×900px. 
- Identity/scene: scene-commute-apr15.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Looking from a passenger seat through a slightly dusty taxi window at Cairo-like low-rise street blocks at dusk, a small dashboard corner and window reflection at bottom, mild motion blur from actual imagined travel, ordinary beige concrete buildings, no readable plates or signs and no identifiable people. Horizontal phone framing, uneven orange/blue dusk exposure. Do not depict a recognizable real cafe or private address.

## shot-06 — shot-06-groceries.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-06-groceries.jpg`. 900×1200px. 
- Identity/scene: scene-maya-apartment.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Ordinary vertical phone snapshot of a translucent grocery bag on a modest kitchen counter, flat round baladi bread in paper, an unbranded milk carton with blank label, loose tomatoes, worn tea towel and tiled backsplash. Mixed warm overhead light, imperfect crop, no people or hands, no readable brand text. Apr 14 20:20 after Mama errands.

## shot-10 — shot-10-maya-avatar.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-10-maya-avatar.jpg`. 768×768px. 
- Identity/scene: char-maya-v1. Required approved references: maya-reference-front, maya-reference-side.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Exact Maya identity from approved references, same teal top, hair and facial details. Candid head-and-shoulder contact photo taken by Sara in the modest cream-wall brown-table cafe on Apr15, slight off-center square framing suitable for round crop, ordinary mixed daylight and fluorescent light, quiet small smile, natural skin. No studio portrait.

## shot-11 — shot-11-sara-avatar.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-11-sara-avatar.jpg`. 768×768px. 
- Identity/scene: char-sara-v1. Required approved references: sara-reference-front, sara-reference-side.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Exact Sara identity from approved references, same rust-orange top, low curly bun, earrings and facial details. Candid head-and-shoulder contact photo taken by Maya in the same modest cafe on Apr15, slight off-center square framing suitable for round crop, ordinary daylight and warm bulbs, friendly half smile. No studio portrait.

## shot-12 — shot-12-maya-sara-selfie.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-12-maya-sara-selfie.jpg`. 1200×900px. 
- Identity/scene: char-maya-v1+char-sara-v1. Required approved references: maya-reference-front, maya-reference-side, sara-reference-front, sara-reference-side, shot-01.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Exact fictional adult Maya and Sara from all approved identity references together in an unposed arm-length cafe selfie on Apr15 at17:12. Maya teal top and shoulder-length wavy hair, Sara rust-orange top and low curly bun with small hoop earrings, identical faces and ordinary skin. Worn brown wooden table with the same two iced lattes and cinnamon pastry, cream wall and mismatched chairs behind them. Horizontal imperfect crop, heads slightly off-center, ordinary uneven afternoon light, one natural hand holding phone may be outside frame; avoid malformed hands. Casual friendly expressions, not model posing. Reject face drift and outfit/venue changes.

## shot-13 — shot-13-cafe-frontage.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-13-cafe-frontage.jpg`. 900×1200px. 
- Identity/scene: scene-cafe-apr15.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Street-level vertical phone photo of a modest fictional neighborhood cafe facade in Cairo atmosphere, cream plaster, narrow wooden doorway and a single plain dark green awning with no text, one small outdoor brown table and mismatched chairs, paving a little uneven. Late afternoon light Apr15 16:58, slight tilt, no identifiable people, real businesses or readable plates. Same ordinary interior direction as cafe cup photo. Reserve blank sign for code-rendered fictional Bean & Brick label.

## shot-14 — shot-14-neighborhood-cat.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-14-neighborhood-cat.jpg`. 900×1200px. 
- Identity/scene: scene-neighborhood.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> A slightly blurry grey-and-white neighborhood cat moving beside a worn cream stairwell near a blue plastic bucket, candid low-light vertical phone snapshot, frame a little late and cat not perfectly centered. Warm weak overhead light and natural motion blur, everyday Cairo apartment entrance atmosphere, no human faces, no text. Cat remains intelligible and anatomically plausible.

## shot-15 — shot-15-grocery-notebook.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-15-grocery-notebook.jpg`. 900×1200px. 
- Identity/scene: scene-maya-apartment.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> A cheap small spiral notebook on the same scuffed apartment kitchen counter as groceries, two pages of blank off-white paper with a blue pen resting diagonally, one slightly curled corner, close vertical phone snapshot with uneven warm indoor light and ordinary shadow. No generated handwriting; leave clean writable area for later original Egyptian Arabic groceries list typesetting (لبن، عيش بلدي، قهوة، فاكهة). Do not claim printed font is an actual handwritten capture.

## shot-16 — shot-16-family-table.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-16-family-table.jpg`. 1200×900px. 
- Identity/scene: scene-maya-apartment.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Horizontal casual phone snapshot of an ordinary family dinner table, bowls of rice and vegetables, baladi bread, two mismatched glasses, a used serving spoon and modest patterned tablecloth, some plates partly cut off by frame. Warm indoor ceiling bulb, unposed and slightly uneven exposure, no people, no hands, no restaurant ad plating, no text. Apr14 family meal atmosphere.

## shot-17 — shot-17-campus-hallway.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-17-campus-hallway.jpg`. 900×1200px. 
- Identity/scene: scene-campus.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Vertical off-center phone snapshot down a modest fictional Egyptian university hallway, cream walls, ordinary brown classroom doors, pale tiled floor, fluorescent ceiling lights, noticeboard with blank paper, backpack corner at bottom. Slight perspective tilt, no students or identifiable people, no real campus logos or legible signs. Apr15 between classes, everyday rather than architectural photography.

## shot-20 — shot-20-book-stack.jpg

- Status: BLOCKED. Built-in image_gen returned HTTP 403 permission_error: Image generation is not enabled for this group. No paid/API fallback authorized. No actual licensed fictional identity references supplied.
- Delivery path: `assets/phase-1-5/shot-20-book-stack.jpg`. 900×1200px. 
- Identity/scene: scene-maya-apartment.
- Format: PNG lossless for references/screenshots, JPEG sRGB quality~80 for photos; strip GPS, private EXIF, comments and device identifiers. Supply full original plus <=80KB typical thumbnail.
- Acceptance: AC-065, AC-101, AC-102.

Exact specific image prompt:

> Three ordinary paperback books with blank unbranded muted-colored covers stacked at a small untidy student desk, plain bookmark protruding, laptop edge and notebook partly visible, a cup ring on wooden surface. Vertical casual close phone crop, fluorescent evening light, natural soft shadows, not a staged bookstore ad. No generated cover text, no real copyrighted book-cover artwork.

## voice-01 — voice-01-sara-schedule.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/voice-01-sara-schedule.wav`. 12–18 seconds
- Character: Sara · char-sara-v1.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> بصي، أنا تقريبًا هخلص تلاتة ونص السبت. لو اتأخرت خمس دقايق متتحركيش، هعدي عليكي من عند المترو. وابقي خدي جاكيت خفيف معاكي، عشان بنقعد برّه.

Delivery: Young adult Egyptian woman; warm mid register, quick and lively but intelligible, two brief natural pauses. A little amused, speaking to close friend. Slight distant street hum only; no music.

## voice-02 — voice-02-mama-errands.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/voice-02-mama-errands.wav`. 9–13 seconds
- Character: Mama · char-mama-v1 · fictional woman, 51.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> مايا يا حبيبتي، متنسيش اللبن وانتي جاية. والعيش لو الفرن لسه فاتح. وكلميني لما تركبي، ماشي؟ خلي بالك من نفسك.

Delivery: Distinct mature Egyptian woman, lower warm register, caring and practical, unhurried. Quiet kitchen room tone, no caricature or exaggerated accent; pause after يا حبيبتي.

## voice-03 — voice-03-omar-room.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/voice-03-omar-room.wav`. 11–16 seconds
- Character: Omar · char-omar-v1 · fictional man, 24.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> يا جماعة بس تأكيد، القاعة بي اتنين صفر أربعة، مش إيه واحد صفر اتنين. الدكتور لسه باعت الميل. خلو معاكم النسخة الأخيرة من السلايدز، وأنا هراجع الجرافات بعد السكشن.

Delivery: Young adult Egyptian man, medium register, concise class logistics, slight hallway ambience. Say B two zero four as بي اتنين صفر أربعة and A one zero two as إيه واحد صفر اتنين; one pause before correction.

## voice-04 — voice-04-maya-rehearsal.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/voice-04-maya-rehearsal.wav`. 13–18 seconds
- Character: Maya · char-maya-v1.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> المقدمة... لا، استنى. أول سلايد هتكلم فيه عن المترو، وبعدها الأرقام بتاعة الاستبيان. وبعدين أسيب لعمر جزء الاقتراحات. أيوه، كده الترتيب أحسن. محتاجة أجربها مرة كمان.

Delivery: Young adult Egyptian woman with voice clearly distinct from Sara; thoughtful medium-low register, normal private rehearsal pace. Start, hesitate and correct naturally. Quiet desk room tone, no performance polish.

## voice-05 — voice-05-kareem-work.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/voice-05-kareem-work.wav`. 10–15 seconds
- Character: Kareem · char-kareem-v1 · fictional man, 29.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> هاي مايا، معلش حاجة سريعة. ممكن تبعتي نسخة الفوتر قبل اتنين؟ العميل طلب اللوجو أصغر شوية. لو انتي في المحاضرة عادي، ابعتيه أول ما تفضي وقوليلي.

Delivery: Distinct adult Egyptian man, relaxed lower register, professional but human; natural English code switching for footer/version. Low office room tone. No imitation of an actual person.

## call-sara-01 — call-sara-01.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/call-sara-01.wav`. 12–18 seconds
- Character: Sara · same voice as voice-01.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> ألو؟ مايا؟ معلش كنت في المترو ومش سامعة كويس. السبت تمام، تلاتة ونص زي ما اتفقنا. هبعتلك المكان تاني لما أروح. طب أكلمك بعد شوية عشان الدنيا زحمة هنا؟

Delivery: Same approved Sara voice. Short conversational answered-call monologue, slight pause after greeting and apology, light distant transit ambience. Telephone bandpass optional at runtime; supply clean master.

## call-mama-01 — call-mama-01.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/call-mama-01.wav`. 10–15 seconds
- Character: Mama · same voice as voice-02.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> ألو يا حبيبتي، هتروحي امتى؟ أنا بس بطمن عليكي. لو اتأخرتي قوليلي، ومتستنيش لوحدك كتير. خلي بالك من نفسك ومتتأخريش، ماشي يا مايا؟

Delivery: Same approved mature Mama voice, gentle practical incoming-call line, normal quiet indoor ambience. No call tone embedded; app owns ringing and timing.

## voicemail-omar-01 — voicemail-omar-01.wav

- Status: BLOCKED. No available speech generation/recording tool supplies lawful distinct conversational Egyptian voices; installed SAPI voices are English David/Zira. Existing synthetic English clips do not satisfy this request.
- Delivery path: `assets/phase-1-5/voicemail-omar-01.wav`. 7–11 seconds
- Character: Omar · same voice as voice-03.
- Format: Master WAV PCM 16-bit mono 48 kHz, no clipping, integrated loudness around -18 LUFS, true peak <= -1 dBTP. Runtime may be encoded after approval; derive waveform/duration from decoded PCM.
- Acceptance: AC-056, AC-062, AC-079, AC-080, AC-103, AC-104.

Complete script:

> أنا مش هعرف أرد دلوقتي. سيبلي رسالة وهكلمك لما أخلص. ولو الموضوع بتاع المشروع، ابعتلي في الجروب عشان أشوفه بعد السكشن.

Delivery: Same approved Omar voice, brief ordinary voicemail greeting, slightly quieter than class note. No beep embedded; app controls state. Avoid sounding like real carrier voicemail.

## vid-01 — vid-01-cafe-walk.mp4

- Status: BLOCKED. No video generation tool or consented footage of the fictional cafe/commute scene available. Licensed historical reference clips are separate assets and do not complete these exact scenes.
- Delivery path: `assets/phase-1-5/vid-01-cafe-walk.mp4`. 720×1280px. 7–10 seconds
- Identity/scene: scene-cafe-apr15. Required approved references: shot-01, shot-13.
- Format: MP4 H.264 baseline/main yuv420p + AAC-LC mono/stereo, 24–30fps, faststart, target <=1.5MB per 7–10s runtime clip. Supply original master, matching poster JPEG, measured duration and optional VTT captions.
- Acceptance: AC-067, AC-101, AC-104.

Exact scene prompt:

> Original actual moving handheld portrait clip walking slowly past the fictional Bean & Brick cafe facade established in approved shot-13, Apr15 16:58. Same cream plaster, dark green awning, brown chairs and interior seen in shot-01. Natural parallax from walking, small ordinary camera jitter, no static-image pan/zoom, no looping still. No identifiable strangers, faces, brands, real addresses, license plates or unreadable synthetic lettering. Quiet original street ambience only, no copyrighted music. Do not use historical stock as the exact fictional cafe.

## vid-02 — vid-02-commute-window.mp4

- Status: BLOCKED. No video generation tool or consented footage of the fictional cafe/commute scene available. Licensed historical reference clips are separate assets and do not complete these exact scenes.
- Delivery path: `assets/phase-1-5/vid-02-commute-window.mp4`. 1280×720px. 8–12 seconds
- Identity/scene: scene-commute-apr15. Required approved references: shot-05.
- Format: MP4 H.264 baseline/main yuv420p + AAC-LC mono/stereo, 24–30fps, faststart, target <=1.5MB per 7–10s runtime clip. Supply original master, matching poster JPEG, measured duration and optional VTT captions.
- Acceptance: AC-067, AC-101, AC-104.

Exact scene prompt:

> Original actual moving handheld landscape clip from passenger seat looking through taxi window in a fictional Cairo-like neighborhood at dusk, matching approved shot-05 lighting and visual geography. Apr15 commute. Buildings move with real perspective/parallax, mild window reflections, gentle camera vibration and changing traffic light, no static-image pan, slideshow or fake generated timestamp. No identifiable people, real plates or private addresses. Original soft vehicle/traffic ambience, no music. No character faces required.

## Shot-list items supplied through the permitted render/reference path

| Shot ID | Available file | Delivery meaning |
|---|---|---|
| shot-08 | shot-08-project-chat.png | Actual Qamar project-group screenshot, 390×760; B204 confirmation and Maya notes |
| shot-09 | shot-09-calendar-reminder.png | Actual Qamar Calendar event screenshot; 17 April 11:00–12:30, reminder10:30 Africa/Cairo |
| shot-03 | seminar-room-render.png | Original readable fictional seminar notice render; not a whiteboard photograph |
| shot-04 | metro-interior.jpg | Licensed carriage environment reference, Reem Al-Kashif, actual source 2016 |
| shot-07 | receipt-render.png | Original readable fictional receipt render; not a table photograph |
| shot-18 | dayra-timetable-render.png | Original readable fictional route/timetable render; not a physical ticket photo |
| shot-19 | existing assets/photos/photo-03.jpg | Existing credited sunset inspiration, not personal Maya capture |

## Available assets and remaining quality gate

Four licensed environment photos, two actual playable historical transport excerpts, their posters and three original readable document renders are listed in `public/assets/phase-1-5/media-manifest.json`. Original receipt render fulfills the readable original document path, not a physical table photograph; seminar/timetable are clearly rendered fictional documents. Existing sunset inspiration may remain credited. Do not count these as completed character/cafe/voice requests.

Actual photo/video rights, author/source/license, transformations, historical capture date, measured dimensions/duration and hashes are recorded separately from authored fictional chronology. All share-alike derivatives retain CC BY-SA 4.0. No source GPS is retained in runtime images/video.

Import contract: `pending-manifest.json` follows `asset-request.schema.json`. Blocked requests omit `src` and `file`; the app must offer a clear unavailable state and never emit a successful playback/view for missing content. After delivery, verify identity, rights and source, strip private metadata, decode all three engines, derive true PCM waveforms/duration, add a validated `ready` record to `media-manifest.json` with stable ID and local file path, then enable the corresponding fixture reference. No architecture change or hotlink is needed. Do not mark AC-102/103 passed until the actual deliverables are reviewed.
