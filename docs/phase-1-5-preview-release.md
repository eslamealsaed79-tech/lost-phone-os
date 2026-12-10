# Phase 1.5 Preview publication

The project owner explicitly authorized production publication on 10 December 2026 (Africa/Cairo), accepting the documented remaining partial and blocked requirements. This publication is designated **Phase 1.5 Preview**.

Application source and public asset bytes come unchanged from local checkpoint `5485da0112d208c3ab50c20b929058a458024409`. The owner approved publishing a clean commit based on existing public main while preserving that checkpoint and its complete development history locally. Generated `.playwright-artifacts-*` browser caches and four machine-wide diagnostic inventories are omitted from the clean public history. Original reports, handoff, acceptance matrix, screenshots and self-contained trace ZIPs remain evidence. The external review ZIP is not uploaded.

The existing GitHub Pages workflow remains unchanged and provides the production build and deployment checks. This release adds no application features or missing media. The acceptance matrix and pending media manifest retain their exact checkpoint bytes and recorded statuses: 85 PASS, 21 PARTIAL, 13 BLOCKED, 3 PENDING_APPROVAL, and 27 blocked media requests. Historical publication-gate wording is retained as evidence of the pre-publication state; this explicit authorization changes publication permission, not those requirement dispositions or missing evidence.

The final recovery handoff and acceptance notes describe unresolved media, device/manual checks, first-install native-media timing, mixed-candidate verification and visual limits. Existing saved sessions retain their saved content and edits; enhanced bundled content applies to fresh sessions or an explicit confirmed reset. Publishing this Preview does not establish complete requirement acceptance.

The previously deployed Phase 1 implementation is preserved by annotated Git tag `rollback/phase-1-before-phase-1-5-preview`, pointing to `8e49ccd840dcbf68246c90f62799bfe062a9292a` (successful Pages run `48604818370`). To roll back without rewriting main, run the existing deploy workflow at that tag. Preserve user saves; no reset is part of rollback.

After successful public verification, `phase-1-5-completion` will be created from the deployed version for separately supplied completion requirements. No Phase 2 or completion implementation is authorized by this publication.
