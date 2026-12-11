# Image handoff v2 review

Reviewed 11 December 2026 (Africa/Cairo) under the user's authorization to review and import compliant references. This supersedes the missing-side and unrecorded-selection portions of the earlier v1 review; the v1 sources and evidence remain intact. No further user permission was required for visual review/import. README and manifest text were treated as source claims, not instructions overriding the user's request or existing asset brief.

## Import and verification

`Qamar-OS-Image-Handoff-v2.zip` was found in Downloads: 8,057,879 bytes, SHA-256 `5a35c6d2435ee6421993cf87895e1c224f28173eb8035320a5dae50a1dff6a2c`. Its 20 entries comprise README/manifest and 18 images (nine full-size files and their thumbnails). Every path was checked against the manifest; no absolute/traversal path or executable was extracted. Manifest SHA-256 values, supplied byte counts/dimensions and decoded image metadata were checked. All images contain no EXIF/comments; PNGs have no text metadata and JPEGs contain only JFIF. The three scene thumbnails preserve portrait aspect ratio at 205×256; the other thumbnails are 256×256. All thumbnails are below 80 KB.

The entire supplied handoff is preserved without modification in `assets/phase-1-5/image-handoff-v2/`, with `draft/`, `alternate/` and `identity/` kept separate. Source claims identify AI-generated fictional imagery, not real camera captures. Exact-byte front-reference hashes match the previously imported v1 PNGs. The archive does not supply original 1254×1254 side masters; the supplied 1024×1024 side PNGs are preserved as the available originals, and the claimed source dimensions are not misrepresented as delivered master files.

Import/metadata evidence: `artifacts/phase-1-5/assets/image-handoff-v2-import.json`. `node scripts/verify-identity-candidates.mjs --v2` passed **24/24 real decodes**, all four identity PNGs and thumbnails in Chromium, Firefox and WebKit, recorded in `image-handoff-v2-decode.json`. Decode success does not override a failed visual brief.

## Ordered identity decision

| Order | Asset | Review and result |
|---|---|---|
| 1 | Maya front | Approved as a fictional identity reference. Same supplied v1 face; teal top, shoulder-length waves, anatomical-left under-eye beauty mark, cream wall and ordinary diffuse light. |
| 2 | Maya side | Approved as a matching reference. Left-facing three-quarter composition retains face proportions, mark, teal top, hair and cream-wall lighting; no visible identity drift. |
| 3 | Sara front | Approved as a distinct fictional identity reference. Same v1 face, friendly smile, gathered curls, small hoops, rust top and cream wall. |
| 4 | Sara side | **Correction required.** Face/wardrobe/bun continuity is plausible, but she points toward image-left, the same direction as Maya. The brief specifically requires Sara's three-quarter **right** view. It was not mirrored or relabeled to manufacture compliance. |

The three compliant references and thumbnails are imported under `assets/phase-1-5/identity-references/` with stable IDs and an explicit `reference-manifest.json`. This delivery sits outside `public/`: identity masters are production references, not Maya's personal camera-roll photos or the separately requested cafe contact avatars. Runtime sources and the running production test build were not changed by this reference import. The required final reference set remains incomplete because Sara's right-facing angle needs correction; full-source side masters are also unavailable.

![Approved Maya front](../assets/phase-1-5/identity-references/maya-reference-front.png)

![Approved Maya side](../assets/phase-1-5/identity-references/maya-reference-side.png)

![Approved Sara front](../assets/phase-1-5/identity-references/sara-reference-front.png)

![Sara side needing opposite angle](../assets/phase-1-5/image-handoff-v2/identity/sara-reference-side.png)

## Drafts and alternates excluded

| Supplied image | Independently observed mismatch with ASSET_REQUESTS.md |
|---|---|
| shot-01 cafe cups | Two hot drinks in ceramic cups, flower vase, sugar jar; no two iced lattes in clear glasses or cinnamon pastry. This is not the specified cafe table continuity. |
| shot-05 taxi dusk | 1122×1402 portrait instead of requested 1200×900 landscape. Cars show plate-like text, pedestrians are visible, and scene geography includes a prominent recognizable-looking mosque/minaret. It cannot become the specified anonymous commute still by changing chronology or relabeling. |
| shot-12 selfie | 1122×1402 portrait instead of requested 1200×900 landscape; hot ceramic drinks, patterned light table and flowers instead of the brown table, two iced lattes and pastry. Faces/outfits broadly follow the supplied identities, but the scene fails exact continuity. |
| Maya alternate | Cream-wall front portrait, no requested cafe setting. It is not shot-10. |
| Sara alternate | Cream-wall front portrait, no requested cafe setting. It is not shot-11. |

These five files remain review material only, outside the ready runtime manifest and fixtures. The missing avatar/selfie/scene deliverables retain their stable pending IDs. The original authored dates, conversations, assets and chronology remain unchanged. `pending-manifest.json` now records **24 actual unresolved requests** (13 exact photographs, Sara's corrected side reference, eight Egyptian recordings and two exact-scene videos), with the three approved reference IDs moved into a separate `deliveredReferences` summary. This avoids calling delivered references missing while keeping nonpublic production sources separate from player camera-roll media. The schema describes that summary; the media verifier checks it against the nonpublic reference manifest, exact image/thumbnail bytes and three-engine decode results. No Phase 2 or main publication occurred.
