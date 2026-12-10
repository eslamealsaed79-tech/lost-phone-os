# Phase 1.5 media delivery and verification

`public/assets/phase-1-5/media-manifest.json` is the ready inventory. `pending-manifest.json` and `ASSET_REQUESTS.md` retain the missing deliverables, exact scripts/prompts, identity references and acceptance IDs. A blocked request has an expected delivery path, never a runtime `src` or `file`. The request schema and pipeline checker reject those properties on pending entries.

The existing 15 ready images/documents/video files retain their original provenance, transformations and hashes. The four environment photographs and two transport excerpts are licensed historical references. Three document renders and the enhanced receipt/seminar PDFs with page previews are original project content. None establishes the missing Maya/Sara identities or supplies the requested cafe/commute footage. The five measured English synthetic audio samples remain functional fallbacks; their exact PCM sample counts, duration, normalized RMS waveform and file hashes are in `baseline-waveforms.json`.

## Actual UI screenshots

`scripts/phase15-capture-kit.mjs` uses the optimized localhost app through normal controls at 390×760 CSS pixels, in English/light with authored Egyptian text. It captures the project thread around Salma's A102 question, Omar's B204 confirmation and Maya's version message, plus the scheduled Transit presentation detail. The Calendar view displays the computed reminder date/time and Africa/Cairo. Screen content is never invented or injected. Fictional saved screenshot times and the actual capture date are distinct manifest fields.

Run `node scripts/phase15-capture-kit.mjs` after building and starting the preview on port4174. The script checks the actual route content, captures only `.screen`, writes capture evidence to `artifacts/phase-1-5/assets/ui-captures`, and copies successful final PNGs to `public/assets/phase-1-5`. Inspect both PNGs before promoting them. `artifacts/phase-1-5/assets/build-manifest.mjs` merges only a successful capture manifest. `write-asset-requests.mjs` omits ready IDs from pending requests so regeneration does not restore a completed screenshot blocker. The ready gallery references are authored explicitly in the enhanced fixture.

## Verification command

Run `npm run verify:media`. It checks unique stable IDs and local paths, hashes/byte sizes, provenance/license fields, image dimensions and PNG private/comment metadata, video poster references, required pending scripts/prompts, pending/ready collisions, and exclusion of blocked paths from the actual enhanced package. It verifies measured baseline waveform hashes and dimensions. Existing browser decoding evidence is reused only when the current media SHA256 matches the recorded file. Only newly captured UI images are decoded again in Chromium, Firefox and WebKit. The report is `artifacts/phase-1-5/assets/pipeline-verification.json`.

After adding or changing fixture references, run `node artifacts/phase-1-5/assets/verify-content-assets.mjs` to refresh the exact content counts, local asset links and chronology. Rebuild the optimized app after promotion so the service worker includes the delivered files; offline verification belongs to the final candidate QA.

## Remaining delivery contract

Missing character identities, matching avatars/selfie and original casual photographs remain blocked. Distinct natural Egyptian recordings for voice notes/calls/voicemail and the exact fictional cafe/commute scenes remain blocked. Final human Egyptian editorial/listening review and physical-device playback require actual reviewers/devices; browser emulation cannot complete them.

For a genuine new delivery, verify identity/continuity and redistribution rights, strip private metadata, record author/source/license/transformations and actual source date, decode all target engines, and derive audio sample duration/waveform from decoded PCM. Keep fictional chronology separate. Add a ready record and enable its fixture reference only after those checks. Never point the UI at a pending expected path or treat successful historical-reference playback as approval of the missing scene/voice requirements. No Phase2 content or production publication is part of this pipeline.
