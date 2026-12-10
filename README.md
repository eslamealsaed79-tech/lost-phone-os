> **Phase 1.5 Preview** — production publication is explicitly approved with documented partial and blocked requirements. See [preview release scope and rollback](docs/phase-1-5-preview-release.md) and [final acceptance notes](docs/phase-1-5-acceptance-notes.md).

# Qamar OS · Lost Phone

A working fictional smartphone built on the existing Phase 1 React/TypeScript project. Explore Maya Hassan’s ordinary Egyptian daily life through conversations, photographs, notes, files, calls, mail and an original social app. All interactions stay in the simulated device and local browser storage.

[Public demo](https://eslamealsaed79-tech.github.io/lost-phone-os/) · [Repository](https://github.com/eslamealsaed79-tech/lost-phone-os) · [Current progress](PROGRESS.md)

The public deployment was verified on 10 December 2026. Deployment evidence, public browser results and limitations are maintained in the [QA report](docs/qa-report.md).

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium firefox webkit
npm run test:e2e
npm run build
npm run preview -- --host 127.0.0.1 --port 4174
```

The production preview is served at `http://127.0.0.1:4174/lost-phone-os/`. The build generates an asset-versioned service worker. Once installation finishes, the shell, lazy app bundles and bundled media can reload offline in supporting browsers. New builds activate after existing tabs close. Storage availability and eviction remain browser controlled.

## Using the phone

The demo starts unlocked. The simulated device, private folder and locked note use **0426**. This is fictional device behavior, not account authentication. Never enter a real phone passcode.

- Click apps or use Home search; use the page dots or horizontal swipe for the second page and Utilities folder.
- Bottom gesture: swipe up for Home, swipe up and hold for recent apps, swipe horizontally for recent app switching. The home bar and its adjacent dots offer mouse/keyboard controls.
- Top left opens notifications; top right opens Control Center. Edge swipe or the Back button returns within apps.
- Keyboard: `Home` returns home; `Escape` closes overlays/backs out; `Alt+C` opens Control Center; `Alt+N` opens notifications; arrow keys page the home screen. Standard Tab/Enter navigation works throughout.
- Settings controls appearance, wallpaper, language, virtual date, sound and brightness. Settings also contains explicit reset, immersive mode and exit controls.

State survives reloads: messages/read state, edited notes/checklists, unlocked content, photo organization, local email, browser tabs/history/bookmarks, social interactions, calendar edits, settings and recent apps. Apps remain mounted while suspended, preserving their scroll and navigation.

There are 12 contacts, 10 conversations/100 seeded messages, 24 distinct local photographs, 8 notes, 10 emails, nested files, 5 playable synthetic voice samples, calls, appointments and internal websites. Sample audio is synthetic English speech; maps are original schematic illustrations, and all location metadata is fictional. No real camera, microphone, location, contacts, account or browser-push permissions are requested.

## Developer extension points

Open `?dev=1` for a separate test panel with incoming messages/calls and clock controls. In that mode, `window.__qamar` exposes the live `commands`, typed `events`, and Zustand `store`. The normal experience contains no developer panel. Commands can load a validated alternative content package, deliver messages, issue notifications, unlock/add files, add appointments and update virtual time/availability. See [Phase 2 readiness](docs/phase-2-readiness.md). No story rules, scoring, branching engine or Phase 2/3 platform is implemented.

## Deployment and documentation

Pushes to `main` run the official GitHub Actions workflow: lockfile install, lint, strict TypeScript, unit/integration tests, Chromium/Firefox/WebKit end-to-end tests, production build and GitHub Pages deployment. The repository Pages source must be **GitHub Actions**. Vite’s production base is `/lost-phone-os/`; adjust it if the repository name changes.

- [Architecture](docs/architecture.md)
- [Content authoring](docs/content-authoring.md)
- [Design references and browser boundaries](docs/design-research.md)
- [Media sources and licenses](docs/assets.md)
- [QA results, measurements and limitations](docs/qa-report.md)
- [Screenshots](artifacts/screenshots/)

Automated browser emulation does not replace testing on physical phones. Browser edge gestures, the real keyboard, fullscreen and audio autoplay depend on the host device. Timers run while the relevant app is mounted and the website remains open; no background system service runs after closing it.
