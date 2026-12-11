# Phase 1.5 Completion — visual realism workstream

Base: cb5ba1e. This is an independent review branch, not a new public release.
No Phase 2 work. No new story events, fictional facts, new assets, or acceptance PASS claims.

## Implemented
- Photos: continuous chronological grid (default) and persistent By day option; unchanged media IDs, ordering, filters, selection, viewer, evidence event rules and deletion behavior.
- Maps: decorative building footprints, park paths, trees, higher-contrast labels and dark palette. Existing authored coordinates, routes and visits remain authoritative; artwork is not new evidence or a real-world map.
- Midan: clearer feed hierarchy, larger action areas and full image containment; no cropping away evidence, no post or DM modifications.
- Browser: differentiate campus, cafe, news, transit and forum presentation without changing registry, URL routing or fictional text.

## Acceptance and merge checklist
1. Run lint, typecheck, unit suite, production build and full browser suite. The known AC-041 failure must remain visible; do not reuse the one-time Preview exception.
2. Inspect Photos Grid and By day after reload, in Arabic and English, both themes; test selection, search, albums and restoration. Verify 320px width and 200% zoom.
3. Map: check all existing pins, selected route and past visits, keyboard/pointer pan, zoom, RTL layout, contrast; the artwork conveys no new geography.
4. Midan: check portrait and landscape posts, action controls, long Arabic captions and Stories/DM navigation. Browser: check all authored pages, history and tabs, long RTL headings and accessibility.
5. Compare screenshots on physical Android/iOS. No PASS changes until evidence supports them.
6. Merge into phase-1-5-completion only after review; do not merge into main or deploy until the completion release is approved.

## Media production dependency
ASSET_REQUESTS.md is the source of truth for exact file paths, scripts, identities, durations and technical formats. Preserve the 27 pending requests; never mark an asset ready because a prompt exists.
- Approve Maya front, then Maya side, Sara front, Sara side. Approve the identity and only then produce their avatars and shared cafe selfie. Preserve the teal/rust wardrobe, cafe furniture and Apr15 continuity.
- Approve cafe cups/frontage and commute still before videos. Avoid stock portraits, fake metadata, still-image pans represented as video, and unauthorized voice cloning.
- Egyptian voices: use distinct consented performers or lawful synthetic voices. Record the existing eight exact scripts, including B204/A102 pronunciation. Keep call and voicemail voice identity consistent. Record clean masters, not baked-in ringing or carrier effects.
- Run media pipeline verification and collect checksums, licenses, dimensions, duration, thumbnails/posters and waveform data. The same sound must decode on first install, offline, and under Firefox CI.
- No external paid/API fallback authorized by this branch.

## Second implementation pass

Voice Memos now adds a bounded seek slider, ten-second rewind/forward and play/pause over the same registered HTMLAudioElement. Native controls remain visible as an accessibility/browser fallback and the original AC-041 test is unchanged. No claim is made that the Firefox decoder defect is resolved. Architecture and readiness documentation now describe the actual v3 runtime snapshot, journal, scheduler and production-only developer gating. Physical-device and independent visual review remain outstanding.

## Media verification improvement

The pipeline now decodes every newly delivered image, audio and video in all three Playwright engines, instead of only UI screenshots. Exact-hash prior evidence remains valid; new audio/video decode checks compare measured duration and video dimensions, and do not claim playback or offline success. PDFs retain separate preview evidence. The isolated review workflow runs this verifier and preserves its report. Egyptian voice production, actual scene video, candidate identity approval, fixture wiring and full first-install playback are still required. The generated portrait candidates are supplied separately, outside public runtime; rejected generated promotional collages are not project evidence.
