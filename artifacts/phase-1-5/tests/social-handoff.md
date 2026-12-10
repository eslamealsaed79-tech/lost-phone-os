# Midan integration handoff — 10 December 2026

Implemented in `src/apps/social/Social.tsx`, `social.css`, `model.ts`, `actions.ts`; regression tests in `social.test.tsx`. Existing baseline Social code was preserved by the root adapter change. No core/content/shared file edits were made by this agent. No deployment, push, commit or paid service calls were made.

## Integration

- Default export `SocialApp({language?: 'en' | 'ar'})`; its CSS is imported by the module. It supplies its own app bar and hides `.app-social > .app-header`.
- Stable routes: `appState.social.section` (`feed`, `search`, `saved`, `inbox`, `archive`, `profile`, `tagged`); `profile` profile ID; `story` independent story ID; `comments` post ID; `dm` Midan conversation ID. Legacy section `messages` is accepted as the inbox.
- Uses the existing `Messages` component with `channel="midan"`, retaining independent drafts, attachments, reply state and provider handling. Only threads explicitly marked `midan` enter the inbox. Contacts link to DM only through profile `contactId` + matching Midan membership. This never redirects into SMS.
- Root has connected the SecondaryApp adapter and transactional DM_SENT events, provider notification routing and story-attachment deep links.
- One local Back per detail via `.inline-back`; returning from Tagged resets to the feed rather than leaving a blank route.

## Behavior and policy

- Separate authored `socialStories`, with decoded photo/video display, real progress from shared virtual time, pause/previous/next, expiry, persisted viewed state and explicit highlight policy. Expired highlights live on profiles; they do not reappear in the live story strip. Reaching the end returns to the feed/profile.
- `STORY_VIEWED` only follows actual decoded display in the foreground, on the currently selected story route. Hidden/locked/stale route/failed media cannot emit successful views. Video ownership uses the shared media coordinator and pauses on suspension. Failed media offers retry.
- Feed/profile/tagged/archive/saved filters share policy; another person's archive and non-followed private content stay out of feed/search/saved/stories. Private relationship approvals are authored, not granted by a Follow click. Public follows update the actual relationship graph and derived counts.
- Likes, saves, comments, owner comment deletion, owner archive/restore commit through `runtimeTransaction`; action events follow the committed change. Raw comment text stays out of the journal.
- Posts emit visibility only through IntersectionObserver against the actual app scroll container/viewport, once per foreground observation. No duplicate audio/subscriptions or duplicate interactive preview DOM.
- English/Arabic controls, logical layout, target sizing, preserved authored text, normalized Arabic/Latin search and caption highlighting. Native brand name remains Midan.
- The older package without socialProfiles receives a derived compatibility profile list; no stories or DMs are invented for it.

## Verified

- `rtk npm test -- src/apps/social/social.test.tsx`: **9/9 PASS**, 4.74s on Windows/jsdom, 21:36:36 execution-host clock. Covers private/archive/search isolation, expiry/highlights, follow graph, atomic like/comment/archive, journal privacy, decoded story display, foreground/reentry, stale route/hidden tab, failed/locked/expired media, post intersection and actual independent DM send.
- `rtk npm run typecheck`: PASS after module/tests; root is validating the final combined candidate.
- `rtk proxy npx oxlint src/apps/social e2e/phase15-social.spec.ts`: clean before final narrow route compatibility change (no new lint-sensitive constructs).
- Adapted only the social block in `e2e/phone-smoke.spec.ts`; preserves persisted likes/comments/saves using new selectors and actual comments detail.
- Added `e2e/phase15-social.spec.ts` for actual decoded independent Laila story, viewed state, persisted Midan send, and separation from the 11 SMS threads. **Root must run these on the optimized candidate. Browser/visual PASS is not claimed here.**

## Remaining evidence/dependencies

- Final optimized browser and visual review in both themes/locales remains root-owned; no comprehensive suite was rerun by this agent.
- Existing social media are accurately labeled saved/reference/document media. Missing character/cafe imagery and Egyptian audio remain blocked under ASSET_REQUESTS/pending-manifest; this implementation does not satisfy those missing production media requirements.
- Optional socialProfiles/socialStories untrusted-schema validation gap was reported to root. Root also received the suggestion to enforce social view-event foreground/visibility at the central recorder boundary as an additional safeguard.
- No real-device or consenting human Egyptian editorial review is claimed.
