# Asset licensing and provenance

All media is bundled locally. No image, audio, document, or map service is contacted by the running simulation. Captions, dates, locations, people and conversations are fictional; stock photographs illustrate that fictional library. Landscape inspiration images are labelled as saved inspiration instead of being described as photos of Cairo.

## Photographs

The 24 distinct photographs use the [Unsplash License](https://unsplash.com/license), which permits downloading, copying, modifying, distributing and using images, including commercially. They are included in an everyday phone simulation, not sold as an image collection. No identifiable private portraits are used. Source IDs and hashes are also recorded in `public/assets/source-manifest.json`.

| Local JPEG | Original source | Fictional caption |
| --- | --- | --- |
| photo-01.jpg | [Unsplash photo-1495474472287-4d71bcdd2085](https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=76&fm=jpg) | Morning coffee |
| photo-02.jpg | [Unsplash photo-1455390582262-044cdead277a](https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&q=76&fm=jpg) | Ideas before class |
| photo-03.jpg | [Unsplash photo-1500534623283-312aade485b7](https://images.unsplash.com/photo-1500534623283-312aade485b7?w=900&q=76&fm=jpg) | Sunset wallpaper |
| photo-04.jpg | [Unsplash photo-1516483638261-f4dbaf036963](https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=900&q=76&fm=jpg) | Travel inspiration |
| photo-05.jpg | [Unsplash photo-1497250681960-ef046c08a56e](https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=900&q=76&fm=jpg) | All the greens |
| photo-06.jpg | [Unsplash photo-1501339847302-ac426a4a7cbb](https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=900&q=76&fm=jpg) | Our quiet coffee corner |
| photo-07.jpg | [Unsplash photo-1504674900247-0877df9cc836](https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=76&fm=jpg) | Dinner ideas |
| photo-08.jpg | [Unsplash photo-1518022525094-218670c9b745](https://images.unsplash.com/photo-1518022525094-218670c9b745?w=900&q=76&fm=jpg) | Sea at sunset |
| photo-09.jpg | [Unsplash photo-1507842217343-583bb7270b66](https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&q=76&fm=jpg) | Library afternoon |
| photo-10.jpg | [Unsplash photo-1499750310107-5fef28a66643](https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=900&q=76&fm=jpg) | Study desk, finally tidy |
| photo-11.jpg | [Unsplash photo-1507525428034-b723cf961d3e](https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=76&fm=jpg) | Sea day |
| photo-12.jpg | [Unsplash photo-1490750967868-88aa4486c946](https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900&q=76&fm=jpg) | Flowers for Mum |
| photo-13.jpg | [Unsplash photo-1486406146926-c627a92ad1ab](https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&q=76&fm=jpg) | Looking up |
| photo-14.jpg | [Unsplash photo-1509440159596-0249088772ff](https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&q=76&fm=jpg) | Bakery stop |
| photo-15.jpg | [Unsplash photo-1473093295043-cdd812d0e601](https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&q=76&fm=jpg) | Tried a new recipe |
| photo-16.jpg | [Unsplash photo-1514888286974-6c03e2ca1dba](https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=900&q=76&fm=jpg) | Neighbourhood cat |
| photo-17.jpg | [Unsplash photo-1520523839897-bd0b52f945a0](https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=900&q=76&fm=jpg) | Practice break |
| photo-18.jpg | [Unsplash photo-1519681393784-d120267933ba](https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&q=76&fm=jpg) | Saved for a future trip |
| photo-19.jpg | [Unsplash photo-1456324504439-367cee3b3c32](https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=900&q=76&fm=jpg) | Presentation notes |
| photo-20.jpg | [Unsplash photo-1484723091739-30a097e8f929](https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=900&q=76&fm=jpg) | Slow Saturday breakfast |
| photo-21.jpg | [Unsplash photo-1441974231531-c6227db76b6e](https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900&q=76&fm=jpg) | Walk after the rain |
| photo-22.jpg | [Unsplash photo-1518837695005-2083093ee35b](https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900&q=76&fm=jpg) | Blue all the way |
| photo-23.jpg | [Unsplash photo-1600210492486-724fe5c67fb0](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=76&fm=jpg) | Cosy corner |
| photo-24.jpg | [Unsplash photo-1464822759023-fed622ff2c3b](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=76&fm=jpg) | Wallpaper ideas |

The images are supplied at 900 pixels wide in JPEG format. Their combined size is 3115999 bytes. Every image has a different SHA-256 hash. The photographs were visually reviewed in `artifacts/screenshots/gallery-contact-sheet.jpg`. No external image URLs are used at runtime.

## Audio

`public/assets/audio/memo-1.wav` through `memo-5.wav` are original fictional scripts rendered locally with the Windows Microsoft Zira speech voice. The short English clips demonstrate real media playback without recording anyone, requesting a microphone, impersonating a person, or relying on runtime speech services. The scripts concern groceries, a university presentation, meeting for coffee, a seminar reminder and a song idea. The clips are synthetic, not natural recordings of the fictional owner or contacts. The WAV files contain 16 kHz, 16-bit mono PCM audio and last approximately 10, 11, 10, 10 and 12 seconds. No voice model is distributed.

## Documents

`cafe-receipt.pdf`, `maya-cv.pdf`, `seminar-notes.pdf` and `weekend-plan.txt` in `public/assets/documents/` are original code-authored fictional documents created for this project. They contain only fictional content and reserved example email addresses. The PDFs use standard PDF fonts, contain no scripts or external resources, and were rendered with Poppler and visually inspected. Sample PDFs are ordinary receipt, CV and seminar notes, not personal documents copied from the user.

## Icons and fonts

Application and system symbols use [Lucide icons under the ISC license](https://lucide.dev/license), together with original SVG assets in `public/`. Typography uses the browser and operating-system font stack; no proprietary font files or official device logos are distributed. The simulated map is drawn locally and uses no map tiles.

## Adding assets

The Phase 1.5 v3 handoff adds `public/assets/phase-1-5/shot-01-cafe-cups.jpg` and its thumbnail as supplied AI-generated fictional project content. Exact source bytes, supplier-reported crop/encoding, source archive/hash, visual receipt continuity, three-engine decodes and the authored story timestamp are documented in [the v3 review](phase-1-5-image-handoff-v3-review.md) and the ready media manifest. This is a generated scene, not an actual camera capture or third-party photograph. Sara's mirrored side remains excluded; the three earlier approved nonpublic identity references are unchanged.

Add media under `public/assets`, use relative paths such as `assets/photos/photo-25.jpg`, and resolve them through the app asset helper so GitHub Pages subpaths work. Document the exact source and redistribution license here before publication. Do not include real personal photos, recordings, credentials or documents.
