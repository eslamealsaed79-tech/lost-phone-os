import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

// This is an evidence collector, not a certificate of native authenticity.
// All mutations happen through the production UI. DOM/save reads only record observations.
// Run after building and starting the isolated production preview, never a Vite dev server.
const baseURL = process.env.REALISM_BASE_URL ?? 'http://127.0.0.1:4176/lost-phone-os/';
const output = process.env.REALISM_OUTPUT ?? 'artifacts/phase-1-6/before';
const dist = process.env.REALISM_DIST ?? 'dist';
const selectedVariants = process.env.REALISM_VARIANTS?.split(',');
const selectedApps = process.env.REALISM_APPS?.split(',');
const includeSystem = process.env.REALISM_SYSTEM !== '0';
const apps = [
  ['messages', 'Messages', 'الرسائل'], ['photos', 'Photos', 'الصور'],
  ['notes', 'Notes', 'الملاحظات'], ['files', 'Files', 'الملفات'],
  ['phone', 'Phone', 'الهاتف'], ['contacts', 'Contacts', 'جهات الاتصال'],
  ['mail', 'Mail', 'البريد'], ['browser', 'Browser', 'المتصفح'],
  ['social', 'Midan', 'ميدان'], ['maps', 'Maps', 'الخرائط'],
  ['voice-memos', 'Voice Memos', 'المذكرات الصوتية'], ['calendar', 'Calendar', 'التقويم'],
  ['clock', 'Clock', 'الساعة'], ['calculator', 'Calculator', 'الحاسبة'],
  ['settings', 'Settings', 'الإعدادات'],
];
const appInteractions = {
  messages: 'Open conversation, type and retain a local draft across Home, open/cancel attachments',
  photos: 'Open photo, double-click zoom, inspect photo information',
  notes: 'Open document, edit body, undo back to original content',
  files: 'Navigate On My Phone folder and open local text preview',
  phone: 'Enter 123 on keypad, begin fictional call, then cancel',
  contacts: 'Inspect identity, toggle favorite twice, open linked Messages conversation',
  mail: 'Open thread and type an unsent reply draft',
  browser: 'Navigate fictional café website and inspect tab list',
  social: 'Inspect comments, type unsent draft, open author profile',
  maps: 'Zoom map, search Bean, inspect place and route preview',
  'voice-memos': 'Open recording, play until actual audio time advances, pause and inspect transport',
  calendar: 'Browse event list, inspect event, open unsaved editor',
  clock: 'Start/lap/pause stopwatch and preserve paused timer through reload',
  calculator: 'Calculate 7+5=12 and inspect actual history',
  settings: 'Open About Qamar and inspect device/save information',
};
const viewports = [
  { id: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { id: 'desktop', viewport: { width: 1280, height: 900 }, isMobile: false, hasTouch: false },
];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('rtk', ['proxy', 'git', ...args], { encoding: 'utf8' }).trim();
async function manifest(directory, prefix = '') {
  const result = [];
  for (const entry of (await readdir(join(directory, prefix), { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const name = join(prefix, entry.name);
    if (entry.isDirectory()) result.push(...await manifest(directory, name));
    else {
      const bytes = await readFile(join(directory, name));
      result.push({ name: name.replaceAll('\\', '/'), bytes: bytes.length, sha256: sha(bytes) });
    }
  }
  return result;
}
async function sourceManifest() {
  const paths = git('ls-files', '--cached', '--others', '--exclude-standard', '--', 'src', 'public', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.app.json', 'tsconfig.node.json', 'scripts/build-offline.mjs').split(/\r?\n/).filter(Boolean);
  return Promise.all([...new Set(paths)].sort().map(async name => ({ name, sha256: sha(await readFile(name)) })));
}
await mkdir(output, { recursive: true });
await mkdir(join(output, 'captures'), { recursive: true });
await mkdir(join(output, 'video'), { recursive: true });
const files = await manifest(dist);
const sourceFiles = await sourceManifest();
const binding = {
  capturedAt: new Date().toISOString(), sourceCommit: git('rev-parse', 'HEAD'),
  preservedBase: git('rev-parse', '28e38e4'), branch: git('branch', '--show-current'),
  trackedDiffSha256: sha(git('diff', '--binary', 'HEAD', '--', 'src', 'public', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'scripts/build-offline.mjs')),
  sourceSha256: sha(JSON.stringify(sourceFiles)), sourceFiles,
  artifactSha256: sha(JSON.stringify(files.map(file => [file.name, file.sha256]))), files,
  collectionScriptSha256: sha(await readFile('scripts/phase16-realism-audit.mjs')),
  collectionScriptSnapshot: 'collector-snapshot.mjs',
  httpFiles: 0, httpFailures: [],
};
await writeFile(join(output, 'collector-snapshot.mjs'), await readFile('scripts/phase16-realism-audit.mjs'));
// Check bytes actually served at the preview URL before collecting any evidence.
for (const file of files) {
  try {
    const response = await fetch(new URL(file.name, baseURL), { signal: AbortSignal.timeout(15000) });
    const digest = sha(Buffer.from(await response.arrayBuffer()));
    binding.httpFiles++;
    if (response.status !== 200 || digest !== file.sha256) binding.httpFailures.push({ name: file.name, status: response.status, sha256: digest });
  } catch (error) { binding.httpFailures.push({ name: file.name, message: error.message }); }
}
await writeFile(join(output, 'binding.json'), JSON.stringify(binding, null, 2));
assert.deepEqual(binding.httpFailures, [], 'Preview bytes must match the bound production artifact');
assert(files.some(file => file.name === 'sw.js'), 'Production service worker must be present');
const report = {
  startedAt: new Date().toISOString(), baseURL, artifactSha256: binding.artifactSha256,
  sourceSha256: binding.sourceSha256, sourceCommit: binding.sourceCommit,
  environment: 'Windows; headless Chromium; mobile viewport/touch emulation and desktop viewport; real production controls; no injected application state',
  scope: 'Root and meaningful detail interaction in all 15 apps, plus system surfaces, across two languages, two themes and two viewports. This is an audit baseline, not a claim that every capability is authentic.',
  unverified: ['Actual Android Chrome', 'Actual iPhone Safari', 'Arabic OS IME', 'Screen reader', 'Physical finger feel', 'Device GPU performance', 'Unavailable authored media'],
  variants: [], actions: [], captures: [], videos: [], errors: [], failures: [], recoveries: [],
};
const browser = await chromium.launch({ headless: true });
report.browserVersion = browser.version();
try {
  for (const viewport of viewports) for (const language of ['en', 'ar']) for (const theme of ['light', 'dark']) {
    const variant = `${viewport.id}-${language}-${theme}`;
    if (selectedVariants && !selectedVariants.includes(variant)) continue;
    const recordVideo = viewport.id === 'mobile' && language === 'en' && theme === 'light';
    const context = await browser.newContext({
      viewport: viewport.viewport, isMobile: viewport.isMobile, hasTouch: viewport.hasTouch,
      deviceScaleFactor: 1, locale: language === 'ar' ? 'ar-EG' : 'en-GB', reducedMotion: 'no-preference',
      ...(recordVideo ? { recordVideo: { dir: join(output, 'video'), size: viewport.viewport } } : {}),
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(20000);
    const startedAt = new Date().toISOString();
    const variantEntry = { id: variant, language, theme, viewport: viewport.id, dimensions: viewport.viewport, startedAt, apps: [], system: [], status: 'RUNNING' };
    report.variants.push(variantEntry);
    page.on('pageerror', error => report.errors.push({ variant, type: 'pageerror', message: error.message }));
    page.on('console', message => { if (message.type() === 'error') report.errors.push({ variant, type: 'console', message: message.text() }); });
    page.on('response', response => { if (response.status() >= 400) report.errors.push({ variant, type: 'http', status: response.status(), url: response.url() }); });
    const ar = language === 'ar';
    let uiLanguage = 'en';
    const t = (en, arabic) => uiLanguage === 'ar' ? arabic : en;
    const button = (en, arabic, root = page) => root.getByRole('button', { name: t(en, arabic), exact: true });
    const observe = () => page.evaluate(() => {
      const runtime = JSON.parse(localStorage.getItem('qamar-runtime-v2') ?? '{}');
      return {
        current: runtime.current ?? null, locked: runtime.locked, recent: runtime.recent,
        language: document.documentElement.lang, direction: document.documentElement.dir,
        theme: document.querySelector('.device')?.getAttribute('data-theme'),
        activeRoute: document.querySelector('.app-view:not([hidden]):not([data-motion-ghost]) .app-content')?.getAttribute('data-motion-route'),
        focus: document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName,
      };
    });
    const settle = async () => {
      await page.waitForFunction(() => Number(document.querySelector('.screen')?.dataset.motionCount ?? 0) === 0, null, { timeout: 10000 });
      await page.evaluate(() => document.fonts.ready);
    };
    const capture = async (app, surface, extra = {}) => {
      if (!extra.skipSettle) await settle();
      const metrics = await page.evaluate(() => {
        const visible = element => {
          const rect = element.getBoundingClientRect();
          return !element.closest('[hidden],[inert],[data-motion-ghost]') && rect.width > 0 && rect.height > 0;
        };
        const app = document.querySelector('.app-view:not([hidden]):not([data-motion-ghost]) .app-content');
        const screen = document.querySelector('.screen');
        const screenRect = screen.getBoundingClientRect();
        const images = [...document.images].filter(visible);
        return {
          viewportWidth: innerWidth, viewportHeight: innerHeight, documentWidth: document.documentElement.scrollWidth,
          screen: { width: screenRect.width, height: screenRect.height },
          pendingMotionCount: Number(screen.dataset.motionCount ?? 0),
          appWidth: app?.clientWidth ?? null, appScrollWidth: app?.scrollWidth ?? null,
          horizontalOverflow: document.documentElement.scrollWidth > innerWidth || !!app && app.scrollWidth > app.clientWidth + 1,
          images: { visible: images.length, broken: images.filter(image => image.complete && !image.naturalWidth).map(image => image.currentSrc), pending: images.filter(image => !image.complete).length },
          browserControls: [...document.querySelectorAll('select,input[type=date],input[type=time],input[type=datetime-local],audio[controls],video[controls]')].filter(visible).map(element => ({ tag: element.tagName, type: element.getAttribute('type'), label: element.getAttribute('aria-label') })),
          audio: [...document.querySelectorAll('audio')].filter(element => !element.closest('[hidden],[inert],[data-motion-ghost]')).map(element => ({ controls: element.controls, duration: Number.isFinite(element.duration) ? element.duration : null, currentTime: element.currentTime, paused: element.paused, readyState: element.readyState, src: element.currentSrc, visible: visible(element) })),
        };
      });
      const filename = `${variant}-${app}-${surface}.png`;
      const path = `captures/${filename}`;
      await page.locator('.screen').screenshot({ path: join(output, path) });
      const item = { variant, language, theme, viewport: viewport.id, app, surface, interaction: appInteractions[app] ?? `Open and operate ${surface}`, path, sha256: sha(await readFile(join(output, path))), observed: await observe(), metrics, ...extra };
      report.captures.push(item);
      return item;
    };
    const action = async (app, description, operation) => {
      const entry = { variant, app, description, startedAt: new Date().toISOString() };
      report.actions.push(entry);
      try { entry.result = await operation(); entry.status = 'PASS'; entry.observed = await observe(); }
      catch (error) {
        entry.status = 'FAIL'; entry.message = error.message;
        report.failures.push({ variant, app, description, message: error.message });
        try { const shot = await capture(app, `failure-${report.failures.length}`, { skipSettle: true }); entry.failureCapture = shot.path; }
        catch (captureError) { entry.failureCaptureError = captureError.message; }
      }
      entry.finishedAt = new Date().toISOString();
      return entry;
    };
    const home = async () => {
      await button('Go home', 'الشاشة الرئيسية').click();
      await page.locator('.home-screen').waitFor({ state: 'visible' });
      await settle();
    };
    const open = async id => {
      const [, en, arabic] = apps.find(app => app[0] === id);
      await home();
      await button('Search', 'بحث').click();
      await page.locator('.search-overlay input').fill(t(en, arabic));
      await page.locator('.search-results').getByRole('button', { name: t(en, arabic), exact: true }).click();
      const view = page.locator(`.app-${id}:not([data-motion-ghost])`);
      await view.waitFor({ state: 'visible' });
      await page.waitForFunction(selector => {
        const content = document.querySelector(selector);
        return !!content && !['Opening…', 'جاري الفتح…'].includes(content.textContent.trim());
      }, `.app-${id}:not([data-motion-ghost]) .app-content`);
      await settle();
      return view;
    };
    const recover = async app => {
      try {
        const endCall = page.locator('.call-screen .end-call');
        if (await endCall.isVisible()) await endCall.click();
        for (let index = 0; index < 4; index++) {
          const overlay = page.locator('.overlay:not([data-motion-ghost]),.folder-scrim:not([data-motion-ghost])');
          if (!await overlay.count()) break;
          await page.keyboard.press('Escape');
        }
        await home();
        report.recoveries.push({ variant, app, status: 'PASS' });
      } catch (error) { report.recoveries.push({ variant, app, status: 'FAIL', message: error.message }); }
    };
    try {
      await page.goto(baseURL, { waitUntil: 'networkidle' });
      assert(!await page.evaluate(() => '__qamar' in window), 'Production must not expose development commands');
      await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
      // Both language and theme are selected using the real Settings application.
      const settings = await open('settings');
      await settings.getByRole('button', { name: /Appearance/ }).click();
      await page.getByRole('button', { name: theme === 'dark' ? 'Dark' : 'Light', exact: true }).click();
      await settings.locator('.inline-back').click();
      if (ar) {
        await settings.getByRole('button', { name: /Language & Region/ }).click();
        await settings.getByRole('button', { name: 'العربية', exact: true }).click();
        uiLanguage = 'ar';
        await settings.locator('.inline-back').click();
      }
      await home();
      assert.equal((await observe()).language, language);
      assert.equal((await observe()).theme, theme);
      await capture('system', 'home');
      if (viewport.id === 'desktop') {
        const path = `captures/${variant}-system-desktop-stage.png`;
        await page.screenshot({ path: join(output, path) });
        report.captures.push({ variant, language, theme, viewport: viewport.id, app: 'system', surface: 'desktop-stage', path, sha256: sha(await readFile(join(output, path))) });
      }
      for (const [id] of apps) {
        if (selectedApps && !selectedApps.includes(id)) continue;
        const result = await action(id, appInteractions[id], async () => {
          const view = await open(id);
          if (id === 'settings' && await view.locator('.inline-back').count()) await view.locator('.inline-back').click();
          await capture(id, 'root');
          let detail = {};
          if (id === 'messages') {
            await view.locator('.conversation-row').first().click();
            await view.locator('.thread').waitFor();
            const composer = view.getByRole('textbox', { name: t('Message text', 'نص الرسالة'), exact: true });
            const draft = t('Audit draft, kept local.', 'مسودة مراجعة محلية.');
            await composer.fill(draft); assert.equal(await composer.inputValue(), draft);
            await button('Attach', 'إرفاق', view).click();
            await view.locator('.attachment-picker').waitFor();
            await capture(id, 'attachments');
            await button('Cancel', 'إلغاء', view.locator('.attachment-picker')).click();
            await capture(id, 'detail');
            await home(); await open(id); assert.equal(await composer.inputValue(), draft);
            await composer.fill('');
            detail = { typedDraft: true, retainedAcrossHome: true, attachmentsOpenedAndCancelled: true, sent: false };
          } else if (id === 'photos') {
            await view.locator('.photo-grid button').first().click();
            await view.locator('.photo-viewer').waitFor();
            const image = view.locator('.photo-pan img');
            await image.waitFor(); await image.dblclick();
            // React commits the double-click state after the input callback. Poll
            // the rendered transform rather than racing that commit.
            await page.waitForFunction(() => {
              const image = document.querySelector('.app-photos:not([data-motion-ghost]) .photo-pan img');
              return !!image && getComputedStyle(image).transform !== 'matrix(1, 0, 0, 1, 0, 0)';
            });
            await button('Photo information', 'معلومات الصورة', view).click();
            await view.locator('.photo-info').waitFor();
            await capture(id, 'detail');
            detail = { doubleTapZoom: await image.getAttribute('style'), info: await view.locator('.photo-info').innerText() };
          } else if (id === 'notes') {
            await view.locator('.note-card').filter({ hasNotText: t('Private note', 'ملاحظة خاصة') }).first().click();
            const body = view.getByRole('textbox', { name: t('Note body', 'نص الملاحظة'), exact: true });
            const original = await body.inputValue();
            await body.fill(`${original}\n${t('Local audit edit', 'تعديل مراجعة محلي')}`);
            await button('Undo edit', 'تراجع عن التعديل', view).click();
            assert.equal(await body.inputValue(), original);
            await capture(id, 'detail'); detail = { documentOpened: true, editAndUndoRestored: true };
          } else if (id === 'files') {
            await button('Browse', 'تصفح', view).click();
            await view.locator('.file-row').filter({ hasText: 'On My Phone' }).click();
            await view.locator('.file-breadcrumbs').waitFor();
            await capture(id, 'folder');
            await view.locator('.file-row').filter({ hasText: 'Ain Sokhna weekend.txt' }).click();
            await view.locator('.file-preview').waitFor();
            await capture(id, 'detail'); detail = { folderNavigation: true, previewText: (await view.locator('.file-preview').innerText()).slice(0, 450) };
          } else if (id === 'phone') {
            await button('Keypad', 'الأرقام', view).click();
            for (const index of [0, 1, 2]) await view.locator('.dial-grid button').nth(index).click();
            assert.equal((await view.locator('.dial-number').innerText()).trim(), '123');
            await capture(id, 'keypad');
            await button('Call number', 'اتصال بالرقم', view).click();
            await page.locator('.call-screen').waitFor();
            await capture(id, 'detail');
            detail = { dialedNumber: '123', transition: await page.locator('.call-screen').innerText() };
            await page.locator('.call-screen .end-call').click();
            await page.locator('.call-screen').waitFor({ state: 'detached' });
          } else if (id === 'contacts') {
            await view.locator('.phone-contact-row').first().click();
            await view.locator('.contact-detail').waitFor();
            const favorite = button('Favorite', 'المفضلة', view);
            const before = await favorite.getAttribute('aria-pressed');
            await favorite.click(); assert.notEqual(await favorite.getAttribute('aria-pressed'), before);
            await favorite.click(); assert.equal(await favorite.getAttribute('aria-pressed'), before);
            await capture(id, 'detail');
            await button('Messages', 'الرسائل', view).click();
            await page.locator('.app-messages .thread').waitFor({ state: 'visible' });
            detail = { favoriteRoundtrip: true, messageCrossAppRoute: await observe() };
          } else if (id === 'mail') {
            await view.locator('.mail-row').first().click();
            await view.locator('.mail-thread-view').waitFor();
            await capture(id, 'detail');
            await button('Reply', 'رد', view).click();
            const body = view.getByRole('textbox', { name: t('Email body', 'نص الرسالة'), exact: true });
            const original = await body.inputValue();
            await body.fill(`${original}\n${t('Local draft', 'مسودة محلية')}`);
            await capture(id, 'reply');
            detail = { threadOpened: true, replyEditor: true, sent: false };
          } else if (id === 'browser') {
            const address = view.getByRole('textbox', { name: t('Address or fictional search', 'عنوان أو بحث خيالي'), exact: true });
            await address.fill('beanandbrick.example/menu'); await address.press('Enter');
            await view.locator('.site-cafe').waitFor();
            await capture(id, 'detail');
            await view.getByRole('button', { name: ar ? /^\d+ تبويبات$/ : /^\d+ Tabs$/ }).click();
            await view.locator('.browser-tab-row').first().waitFor();
            await capture(id, 'tabs');
            detail = { fictionalSite: 'cafe', tabRows: await view.locator('.browser-tab-row').count() };
          } else if (id === 'social') {
            await view.locator('.midan-view-comments').first().click();
            await view.locator('.midan-comments-page').waitFor();
            const draft = view.getByRole('textbox', { name: t('Write a comment', 'اكتب تعليقاً'), exact: true });
            await draft.fill(t('Local comment draft', 'مسودة تعليق محلية'));
            await capture(id, 'detail'); await draft.fill('');
            await view.locator('.midan-author').first().click();
            await view.locator('.midan-profile-view').waitFor();
            await capture(id, 'profile'); detail = { commentsOpened: true, commentDraft: true, profileOpened: true };
          } else if (id === 'maps') {
            await button('Zoom in', 'تكبير', view).click();
            await view.getByRole('textbox', { name: t('Search places', 'بحث عن أماكن'), exact: true }).fill('Bean');
            await view.locator('.map-place-row').first().click();
            await button('Close place', 'إغلاق المكان', view).waitFor();
            await capture(id, 'detail');
            await view.locator('.route-choice').first().click();
            await view.locator('.district-steps').waitFor();
            await capture(id, 'route'); detail = { searchAndPlaceOpened: true, route: await view.locator('.district-steps').innerText() };
          } else if (id === 'voice-memos') {
            await view.locator('.memo-row').first().click();
            await view.locator('.voice-hero').waitFor();
            const audio = view.locator('audio');
            detail = { audioElements: await audio.count() };
            if (await audio.count()) {
              await page.waitForFunction(() => { const element = document.querySelector('.app-voice-memos audio'); return element && (element.readyState >= 1 || element.error); }, null, { timeout: 10000 });
              const play = button('Play recording', 'تشغيل التسجيل الصوتي', view);
              await page.waitForFunction(() => {
                const toggle = document.querySelector('.app-voice-memos .voice-play-toggle');
                return !toggle?.disabled || !!document.querySelector('.app-voice-memos [role=alert]');
              });
              if (await play.isEnabled()) {
                await play.click();
                await page.waitForFunction(() => document.querySelector('.app-voice-memos audio')?.currentTime > .15, null, { timeout: 8000 });
                await button('Pause recording', 'إيقاف التسجيل مؤقتًا', view).click();
                detail.playbackAdvanced = true;
              } else detail.playbackAdvanced = false;
              detail.transport = await audio.evaluate(element => ({ duration: Number.isFinite(element.duration) ? element.duration : null, currentTime: element.currentTime, controls: element.controls, error: element.error?.code ?? null }));
            } else detail.unavailable = await view.locator('.voice-hero').innerText();
            await capture(id, 'detail');
          } else if (id === 'calendar') {
            await button('List', 'القائمة', view).click();
            await view.locator('.event-row').first().click();
            await view.locator('.event-detail').waitFor();
            await capture(id, 'detail');
            await button('Edit event', 'تعديل الحدث', view).click();
            await view.getByRole('textbox', { name: t('Event title', 'عنوان الحدث'), exact: true }).waitFor();
            await capture(id, 'editor'); detail = { eventOpened: true, editorOpened: true, saved: false };
          } else if (id === 'clock') {
            await button('Stopwatch', 'ساعة الإيقاف', view).click();
            await button('Start', 'بدء', view).click();
            await button('Lap', 'لفة', view).click();
            assert.equal(await view.locator('.stopwatch-laps li').count(), 1);
            await button('Pause', 'إيقاف', view).click();
            await capture(id, 'stopwatch'); await button('Reset', 'تصفير', view).click();
            await button('Timer', 'المؤقت', view).click();
            await view.getByRole('spinbutton', { name: t('Timer minutes', 'دقائق المؤقت'), exact: true }).fill('2');
            await button('Start timer', 'بدء المؤقت', view).click();
            await button('Pause', 'إيقاف', view).click();
            await capture(id, 'detail');
            await page.reload();
            await button('Resume timer', 'استكمال المؤقت', page.locator('.app-clock')).waitFor();
            detail = { stopwatchLap: true, pausedTimerSurvivedReload: true };
          } else if (id === 'calculator') {
            await button('Clear', 'مسح', view).click();
            for (const value of ['7', '+', '5', '=']) await view.getByRole('button', { name: value, exact: true }).click();
            assert.equal(await view.locator('.calc-display b').innerText(), '12');
            await button('History', 'السجل', view).click();
            await capture(id, 'detail'); detail = { expression: '7+5', result: '12', history: await view.locator('.calc-history').innerText() };
          } else if (id === 'settings') {
            await button('About Qamar 1.5', 'عن قمر 1.5', view).click();
            await view.getByRole('heading', { name: t('About Qamar', 'عن قمر'), exact: true }).waitFor();
            await capture(id, 'detail'); detail = { about: await view.innerText() };
          }
          await home();
          assert.equal((await observe()).current, null);
          return detail;
        });
        variantEntry.apps.push({ id, status: result.status });
        if (result.status !== 'PASS') await recover(id);
        await writeFile(join(output, 'report.partial.json'), JSON.stringify(report, null, 2));
      }
      const systemActions = [
        ['control-center', async () => {
          await home(); await button('Control Center', 'مركز التحكم').click();
          const wifi = button('Wi-Fi', 'واي فاي', page.locator('.control-overlay'));
          const before = await wifi.getAttribute('aria-pressed'); await wifi.click();
          assert.notEqual(await wifi.getAttribute('aria-pressed'), before); await wifi.click();
          assert.equal(await wifi.getAttribute('aria-pressed'), before);
          await capture('system', 'control-center');
          await button('Close', 'إغلاق', page.locator('.control-overlay')).click();
          return { connectivityRoundtrip: true };
        }],
        ['notifications', async () => {
          await button('Notifications', 'الإشعارات').click();
          await capture('system', 'notifications');
          const groups = await page.locator('.notification-group').count();
          const clear = button('Clear all', 'مسح الكل', page.locator('.notifications-overlay'));
          if (await clear.isEnabled()) {
            await clear.click(); await page.locator('.notification-clear').waitFor();
            await button('Cancel', 'إلغاء', page.locator('.notification-clear')).click();
          }
          await button('Close', 'إغلاق', page.locator('.notifications-overlay')).click();
          return { groups, clearConfirmationCancelled: true };
        }],
        ['search', async () => {
          await button('Search', 'بحث').click();
          await page.locator('.search-overlay input').fill(t('Notes', 'الملاحظات'));
          const results = await page.locator('.search-results button').allTextContents();
          await capture('system', 'search');
          await button('Close', 'إغلاق', page.locator('.search-overlay')).click();
          return { results };
        }],
        ['folder', async () => {
          await page.locator('.page-dots button').nth(1).click();
          await button('Utilities', 'أدوات', page.locator('.home-screen')).click();
          await page.locator('.folder-sheet').waitFor();
          await capture('system', 'folder');
          const labels = await page.locator('.folder-sheet .app-item').allTextContents();
          await button('Close folder', 'إغلاق المجلد').click();
          await page.locator('.page-dots button').first().click();
          return { labels };
        }],
        ['switcher', async () => {
          await button('Open app switcher', 'التطبيقات المفتوحة').click();
          await page.locator('.switcher-cards').waitFor();
          await capture('system', 'switcher');
          const cards = await page.locator('.switcher-card').count();
          await page.locator('.switcher-preview').first().click();
          const reopened = (await observe()).current; assert(reopened);
          await home(); return { cards, reopened };
        }],
        ['lock-and-passcode', async () => {
          await button('Lock device', 'قفل الجهاز').click();
          await page.locator('.lock-clock').waitFor();
          await capture('system', 'lock');
          await button('Show passcode', 'إظهار لوحة الرمز').click();
          await capture('system', 'passcode');
          for (const digit of '0426') await button(`Digit ${digit}`, `رقم ${digit}`).click();
          await button('Unlock', 'فتح القفل').click();
          await page.locator('.home-screen').waitFor({ state: 'visible' });
          assert.equal((await observe()).locked, false);
          return { lockedThenUnlocked: true };
        }],
        ['game-controls', async () => {
          await button('Help and game controls', 'المساعدة والتحكم').click();
          await page.locator('.help-overlay').waitFor();
          await capture('system', 'game-controls');
          const headings = await page.locator('.help-overlay h1,.help-overlay h2,.help-overlay h3').allTextContents();
          await page.keyboard.press('Escape'); return { headings };
        }],
      ];
      for (const [surface, operation] of systemActions) {
        if (!includeSystem) continue;
        const result = await action('system', surface, operation);
        variantEntry.system.push({ surface, status: result.status });
        if (result.status !== 'PASS') await recover(`system/${surface}`);
      }
      variantEntry.status = variantEntry.apps.some(app => app.status !== 'PASS') || variantEntry.system.some(surface => surface.status !== 'PASS') ? 'FAIL' : 'PASS';
    } catch (error) {
      variantEntry.status = 'FAIL'; variantEntry.setupError = error.message;
      report.failures.push({ variant, app: 'setup', message: error.message });
    } finally {
      variantEntry.finishedAt = new Date().toISOString();
      const video = page.video();
      await context.close();
      if (video) {
        const original = await video.path();
        const path = `video/${variant}.webm`;
        await rename(original, join(output, path));
        report.videos.push({ variant, language, theme, viewport: viewport.id, path, sha256: sha(await readFile(join(output, path))), note: 'Actual browser video of this complete normal-UI audit. Recording overhead means this is not frame-timing evidence.' });
      }
      await writeFile(join(output, 'report.partial.json'), JSON.stringify(report, null, 2));
      console.log(JSON.stringify({ variant, status: variantEntry.status, apps: variantEntry.apps.length, system: variantEntry.system.length, failures: report.failures.filter(failure => failure.variant === variant).length }));
    }
  }
} finally {
  await browser.close();
  const finalFiles = await manifest(dist);
  report.artifactUnchanged = sha(JSON.stringify(finalFiles.map(file => [file.name, file.sha256]))) === binding.artifactSha256;
  report.sourceUnchanged = sha(JSON.stringify(await sourceManifest())) === binding.sourceSha256;
  report.finishedAt = new Date().toISOString();
  report.coverage = {
    expectedVariants: selectedVariants?.length ?? 8, observedVariants: report.variants.length,
    expectedAppInteractions: (selectedVariants?.length ?? 8) * (selectedApps?.length ?? 15),
    attemptedAppInteractions: report.variants.reduce((sum, variant) => sum + variant.apps.length, 0),
    passedAppInteractions: report.variants.reduce((sum, variant) => sum + variant.apps.filter(app => app.status === 'PASS').length, 0),
  };
  report.status = report.failures.length || report.errors.length || !report.artifactUnchanged || !report.sourceUnchanged || report.coverage.passedAppInteractions !== report.coverage.expectedAppInteractions ? 'FAIL' : 'PASS';
  report.contactSheets = [];
  // These sheets arrange original UI screenshots for review; no UI is redrawn.
  const sheetBrowser = await chromium.launch({ headless: true });
  try {
    for (const variant of report.variants) {
      const thumbnails = apps.map(([app, label]) => {
        const captures = report.captures.filter(item => item.variant === variant.id && item.app === app);
        const item = captures.find(item => item.surface === 'detail') ?? captures.find(item => item.surface === 'root');
        return { app, label, capture: item };
      });
      const path = `contact-sheet-${variant.id}.png`;
      const htmlPath = `contact-sheet-${variant.id}.html`;
      const html = `<!doctype html><meta charset="utf-8"><title>${variant.id} app review</title><style>*{box-sizing:border-box}body{margin:0;padding:18px;width:920px;background:#15232c;color:#e8f3f6;font:14px system-ui}h1{font-size:24px;margin:0 0 7px}p{font-size:12px;overflow-wrap:anywhere;margin:6px 0 16px}.grid{display:grid;grid-template-columns:repeat(3,280px);gap:20px 16px}article{background:#243640;padding:8px;border-radius:8px;overflow:hidden}h2{font-size:16px;margin:0 0 4px}small{display:block;font-size:11px;color:#b4c9d4;margin-bottom:7px}img{display:block;width:264px;height:572px;object-fit:contain;background:#0c1419}a{color:inherit}.missing{height:572px;background:#402c30;padding:12px}</style><h1>Qamar OS · ${variant.id}</h1><p>15 app detail routes; original screenshots scaled for review. Functional route coverage does not certify authenticity.<br>Production artifact SHA-256: ${report.artifactSha256}</p><div class="grid">${thumbnails.map(item => `<article><h2>${item.label}</h2><small>${item.capture?.surface ?? 'NOT CAPTURED'} · ${variant.id}</small>${item.capture ? `<a href="${item.capture.path}"><img src="${item.capture.path}" alt="${item.app}"></a>` : '<div class="missing">No screenshot collected. See failure report.</div>'}</article>`).join('')}</div>`;
      await writeFile(join(output, htmlPath), html);
      const sheetPage = await sheetBrowser.newPage({ viewport: { width: 920, height: 1000 }, deviceScaleFactor: 1 });
      try {
        await sheetPage.goto(pathToFileURL(join(process.cwd(), output, htmlPath)).href);
        await sheetPage.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
        await sheetPage.screenshot({ path: join(output, path), fullPage: true });
        report.contactSheets.push({ variant: variant.id, path, htmlPath, sha256: sha(await readFile(join(output, path))), capturedApps: thumbnails.filter(item => item.capture).length });
      } finally { await sheetPage.close(); }
    }
  } finally { await sheetBrowser.close(); }
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2));
  const escaped = JSON.stringify(report).replaceAll('<', '\\u003c');
  const title = output.split(/[\\/]/).at(-1);
  const index = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Qamar OS realism review — ${title}</title>
<style>*{box-sizing:border-box}body{margin:0;background:#101820;color:#e5eef3;font:15px/1.5 system-ui}header,main{max-width:1450px;margin:auto;padding:24px}header{background:#17252d}h1{font-size:28px;margin:0 0 8px}p{margin:8px 0}code{overflow-wrap:anywhere}a{color:#8bcbd7}label{display:inline-flex;flex-direction:column;margin:12px 14px 0 0;gap:5px}select{font:inherit;padding:7px;background:#23363e;color:inherit;border:1px solid #506774;border-radius:6px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:20px}.card{background:#1b2a33;border-radius:14px;padding:14px;overflow:hidden}.card img{display:block;width:100%;height:420px;object-fit:contain;background:#0d1419;margin:10px 0}.card h2{font-size:18px;margin:0}.card small{color:#b1c7cf}.pill{display:inline-block;background:#334950;padding:2px 8px;border-radius:12px;margin-right:6px}.FAIL{background:#743d3d}.PASS{background:#234f44}video{width:min(100%,390px);max-height:700px;background:#000}details{margin:12px 0;background:#1b2a33;padding:12px;border-radius:10px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}.hidden{display:none!important}button{font:inherit;padding:8px 12px;cursor:pointer}#count{margin:18px 0}summary{cursor:pointer}footer{padding:24px}</style>
<header><h1>Qamar OS · realism review · ${title}</h1><p id="status"></p><p>Actual production UI. Filters compare apps, languages, themes and viewports. Open any capture for full resolution. Browser automation passing does not establish native authenticity.</p><p>Artifact SHA-256: <code>${binding.artifactSha256}</code></p><p>Source SHA-256: <code>${binding.sourceSha256}</code></p><p><a href="binding.json">Exact artifact/source manifest</a> · <a href="report.json">Interaction and failure report</a></p><div id="filters"></div></header><main><div id="recordings"></div><details><summary>Observed failures and unverified checks</summary><pre id="failures"></pre></details><details><summary>Interaction log</summary><pre id="actions"></pre></details><div id="count"></div><div class="grid" id="captures"></div></main><footer>Recordings and screenshots are original browser evidence. No fictional media asset is certified by this review.</footer>
<script>const report=${escaped};const qs=s=>document.querySelector(s);const filters={};const fields=['app','language','theme','viewport'];for(const field of fields){const label=document.createElement('label');label.append(field);const select=document.createElement('select');select.setAttribute('aria-label',field);for(const value of ['all',...new Set(report.captures.map(c=>c[field]))]){const option=document.createElement('option');option.value=value;option.textContent=value;select.append(option)}label.append(select);qs('#filters').append(label);filters[field]=select;select.onchange=render}qs('#status').textContent=report.status+' · '+report.coverage.passedAppInteractions+'/'+report.coverage.expectedAppInteractions+' app interactions passed · '+report.captures.length+' captures · '+report.browserVersion;qs('#failures').textContent=JSON.stringify({failures:report.failures,errors:report.errors,unverified:report.unverified,artifactUnchanged:report.artifactUnchanged,sourceUnchanged:report.sourceUnchanged},null,2);qs('#actions').textContent=JSON.stringify(report.actions,null,2);for(const item of report.videos){const section=document.createElement('section');const h=document.createElement('h2');h.textContent='Recording: '+item.variant;const video=document.createElement('video');video.controls=true;video.preload='metadata';video.src=item.path;const p=document.createElement('p');p.textContent=item.note;section.append(h,video,p);qs('#recordings').append(section)}function render(){const list=report.captures.filter(c=>fields.every(field=>filters[field].value==='all'||c[field]===filters[field].value));qs('#captures').replaceChildren();qs('#count').textContent=list.length+' matching captures';for(const item of list){const card=document.createElement('article');card.className='card';const h=document.createElement('h2');h.textContent=item.app+' · '+item.surface;const small=document.createElement('small');small.textContent=item.variant;const link=document.createElement('a');link.href=item.path;link.target='_blank';const img=document.createElement('img');img.src=item.path;img.loading='lazy';img.alt=item.variant+' '+item.app+' '+item.surface;link.append(img);const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Observed metrics and evidence hash';const pre=document.createElement('pre');pre.textContent=JSON.stringify({sha256:item.sha256,observed:item.observed,metrics:item.metrics},null,2);details.append(summary,pre);card.append(h,small,link,details);qs('#captures').append(card)}}render();</script></html>`;
  const sheetLinks = `<section><h2>App contact sheets</h2><p>${report.contactSheets.map(sheet => `<a href="${sheet.path}" target="_blank">${sheet.variant} (${sheet.capturedApps}/15)</a> · <a href="${sheet.htmlPath}" target="_blank">full-resolution links</a>`).join('<br>')}</p></section>`;
  await writeFile(join(output, 'index.html'), index.replace('<div id="recordings"></div>', `<div id="recordings"></div>${sheetLinks}`));
}
console.log(JSON.stringify({ status: report.status, artifactSha256: report.artifactSha256, coverage: report.coverage, captures: report.captures.length, failures: report.failures.length, errors: report.errors.length, index: relative(process.cwd(), join(output, 'index.html')) }, null, 2));
if (report.status !== 'PASS') process.exitCode = 1;
