import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';

// Collect only the four existing fixes. No save injection, developer bridge or
// mocked media. Run alone after the verified production artifact is frozen.
const baseURL = process.env.REALISM_BASE_URL ?? 'http://127.0.0.1:4176/lost-phone-os/';
const output = resolve(process.env.REALISM_CHECKPOINT_OUTPUT ?? 'artifacts/phase-1-6/after-interactions');
const dist = process.env.REALISM_DIST ?? 'dist';
const script = 'scripts/phase16-checkpoint-captures.mjs';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('rtk', ['proxy', 'git', ...args], { encoding: 'utf8' }).trim();
async function manifest(directory, prefix = '') {
  const files = [];
  for (const entry of (await readdir(join(directory, prefix), { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const name = join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await manifest(directory, name));
    else {
      const bytes = await readFile(join(directory, name));
      files.push({ name: name.replaceAll('\\', '/'), bytes: bytes.length, sha256: sha(bytes) });
    }
  }
  return files;
}
async function sourceManifest() {
  const paths = git('ls-files', '--cached', '--others', '--exclude-standard', '--', 'src', 'public', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.app.json', 'tsconfig.node.json', 'scripts/build-offline.mjs').split(/\r?\n/).filter(Boolean);
  return Promise.all([...new Set(paths)].sort().map(async name => ({ name, sha256: sha(await readFile(name)) })));
}
const artifactDigest = files => sha(JSON.stringify(files.map(file => [file.name, file.sha256])));
async function httpIdentity(files) {
  const result = { checkedAt: new Date().toISOString(), files: [], failures: [] };
  for (const file of files) {
    try {
      const response = await fetch(new URL(file.name, baseURL), { signal: AbortSignal.timeout(15000), cache: 'no-store' });
      const digest = sha(Buffer.from(await response.arrayBuffer()));
      const item = { name: file.name, status: response.status, sha256: digest, matches: response.status === 200 && digest === file.sha256 };
      result.files.push(item);
      if (!item.matches) result.failures.push(item);
    } catch (error) { result.failures.push({ name: file.name, message: error.message }); }
  }
  return result;
}

// Exclusively claim a new directory. A rerun must use a different output path;
// prior successful, failed and interrupted evidence is never overwritten.
await mkdir(dirname(output), { recursive: true });
await mkdir(output);
await mkdir(join(output, 'captures'));
await mkdir(join(output, 'video'));
const files = await manifest(dist);
const sourceFiles = await sourceManifest();
const binding = {
  capturedAt: new Date().toISOString(), sourceCommit: git('rev-parse', 'HEAD'),
  preservedBase: git('rev-parse', '28e38e4'), branch: git('branch', '--show-current'),
  trackedDiffSha256: sha(git('diff', '--binary', 'HEAD', '--', 'src', 'public', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'scripts/build-offline.mjs')),
  sourceSha256: sha(JSON.stringify(sourceFiles)), sourceFiles,
  artifactSha256: artifactDigest(files), files,
  collectionScriptSha256: sha(await readFile(script)), collectionScriptSnapshot: 'collector-snapshot.mjs',
};
await writeFile(join(output, 'collector-snapshot.mjs'), await readFile(script), { flag: 'wx' });
await writeFile(join(output, 'binding.json'), JSON.stringify(binding, null, 2), { flag: 'wx' });
const report = {
  startedAt: new Date().toISOString(), baseURL, sourceCommit: binding.sourceCommit,
  sourceSha256: binding.sourceSha256, artifactSha256: binding.artifactSha256,
  environment: 'Windows; headless Chromium; English/light; 390x844 mobile viewport and touch emulation; reduced motion no-preference',
  scope: 'Four existing Phase 1.6 fixes only. Actual UI actions except deterministic pointercancel dispatch. Real audio playback; no application-state injection, developer bridge or media mocks.',
  unverified: ['Physical touch', 'Android Chrome device', 'iPhone Safari device', 'Screen reader', 'Native Arabic IME'],
  actions: [], captures: [], videos: [], errors: [], failures: [],
};
const savePartial = () => writeFile(join(output, 'report.partial.json'), JSON.stringify(report, null, 2));
let browser;
let context;
let page;
let video;
try {
  report.httpBefore = await httpIdentity(files);
  await savePartial();
  assert.deepEqual(report.httpBefore.failures, [], 'Served bytes must match the production artifact before capture');
  assert(files.some(file => file.name === 'sw.js'), 'Production service worker must exist');
  browser = await chromium.launch({ headless: true });
  report.browserVersion = browser.version();
  context = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1, locale: 'en-GB', reducedMotion: 'no-preference',
    recordVideo: { dir: join(output, 'video'), size: { width: 390, height: 844 } },
  });
  page = await context.newPage();
  video = page.video();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(20000);
  page.on('pageerror', error => report.errors.push({ type: 'pageerror', message: error.message }));
  page.on('console', message => { if (message.type() === 'error') report.errors.push({ type: 'console', message: message.text() }); });
  page.on('response', response => { if (response.status() >= 400) report.errors.push({ type: 'http', status: response.status(), url: response.url() }); });
  const button = (name, root = page) => root.getByRole('button', { name, exact: true });
  const settle = async () => {
    await page.waitForFunction(() => Number(document.querySelector('.screen')?.dataset.motionCount ?? 0) === 0);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  };
  const home = async () => {
    await button('Go home').click();
    await expect(page.locator('.home-screen')).toBeVisible();
    await settle();
  };
  const openApp = async name => {
    await home();
    await button('Search').click();
    await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
    await button(name, page.locator('.search-results')).click();
    await settle();
  };
  const capture = async (surface, skipSettle = false) => {
    if (!skipSettle) await settle();
    const metrics = await page.evaluate(() => {
      const visible = element => {
        const rect = element.getBoundingClientRect();
        return !element.closest('[hidden],[inert],[data-motion-ghost]') && rect.width > 0 && rect.height > 0;
      };
      const app = document.querySelector('.app-view:not([hidden]):not([data-motion-ghost]) .app-content');
      return {
        language: document.documentElement.lang, theme: document.querySelector('.device')?.getAttribute('data-theme'),
        viewportWidth: innerWidth, viewportHeight: innerHeight, documentWidth: document.documentElement.scrollWidth,
        appWidth: app?.clientWidth ?? null, appScrollWidth: app?.scrollWidth ?? null,
        horizontalOverflow: document.documentElement.scrollWidth > innerWidth || !!app && app.scrollWidth > app.clientWidth + 1,
        pendingMotionCount: Number(document.querySelector('.screen')?.dataset.motionCount ?? 0),
        brokenImages: [...document.images].filter(visible).filter(image => image.complete && !image.naturalWidth).map(image => image.currentSrc),
        audio: [...document.querySelectorAll('audio')].map(element => ({
          controls: element.controls, hidden: element.hidden, ariaHidden: element.getAttribute('aria-hidden'),
          duration: Number.isFinite(element.duration) ? element.duration : null,
          currentTime: element.currentTime, paused: element.paused, readyState: element.readyState,
          error: element.error?.code ?? null, src: element.currentSrc, visible: visible(element),
        })),
      };
    });
    const path = `captures/${surface}.png`;
    await page.locator('.screen').screenshot({ path: join(output, path) });
    report.captures.push({ surface, path, sha256: sha(await readFile(join(output, path))), metrics });
    await savePartial();
    assert.equal(metrics.horizontalOverflow, false, `No horizontal overflow at ${surface}`);
    assert.deepEqual(metrics.brokenImages, [], `No visible broken images at ${surface}`);
    return path;
  };
  const action = async (id, description, operation) => {
    const entry = { id, description, startedAt: new Date().toISOString() };
    report.actions.push(entry);
    try { entry.result = await operation(); entry.status = 'PASS'; }
    catch (error) {
      entry.status = 'FAIL'; entry.message = error.message;
      report.failures.push({ id, description, message: error.message });
      try { entry.failureCapture = await capture(`${id}-failure`, true); }
      catch (captureError) { entry.failureCaptureError = captureError.message; }
    }
    entry.finishedAt = new Date().toISOString();
    await savePartial();
  };
  await page.goto(baseURL);
  await expect(page.locator('script[src*="/@vite/client"]')).toHaveCount(0);
  await expect(page.locator('script[type="module"][src]').first()).toHaveAttribute('src', /\/assets\/[^/]+-[\w-]+\.js$/);
  assert.equal(await page.evaluate(() => '__qamar' in window), false, 'Production has no developer bridge');
  await button('Enter phone').click();
  await expect(page.locator('.home-screen')).toBeVisible();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('.device').getAttribute('data-theme'), 'light');

  await action('R-001', 'Messages pointercancel revokes the pending long press', async () => {
    await openApp('Messages');
    await page.locator('.app-messages .conversation-row').filter({ hasText: 'Sara Hassan' }).first().click();
    const bubble = page.locator('.app-messages .message-list .bubble').last();
    await bubble.scrollIntoViewIfNeeded();
    await settle();
    const pointer = { pointerId: 71, pointerType: 'touch', isPrimary: true, button: 0, bubbles: true, cancelable: true };
    await bubble.dispatchEvent('pointerdown', { ...pointer, buttons: 1 });
    await bubble.dispatchEvent('pointercancel', { ...pointer, buttons: 0 });
    await page.waitForTimeout(720);
    await expect(page.locator('.app-messages .context-actions')).toHaveCount(0);
    await expect(page.locator('.app-messages .thread')).toBeVisible();
    const screenshot = await capture('message-cancelled-long-press');
    return { cancellation: 'pointercancel', waitedMs: 720, menuCount: 0, screenshot };
  });
  await action('R-002', 'Clock Escape closes the unsaved local editor and preserves the alarm list', async () => {
    await openApp('Clock');
    const clock = page.locator('.app-clock');
    await button('Alarms', clock).click();
    const countBefore = await clock.locator('.alarm-entry').count();
    await button('Add alarm', clock).click();
    await clock.getByRole('textbox', { name: 'Alarm label', exact: true }).fill('Unsaved checkpoint alarm');
    await capture('clock-editor-before-back');
    await page.keyboard.press('Escape');
    await expect(clock).toBeVisible();
    await expect(clock.locator('.alarm-editor')).toHaveCount(0);
    await expect(clock.locator('.alarm-entry')).toHaveCount(countBefore);
    await expect(clock).not.toContainText('Unsaved checkpoint alarm');
    await expect(page.locator('.home-screen')).toBeHidden();
    await capture('clock-back-keeps-app');
    await openApp('Clock');
    await expect(clock.locator('.alarm-editor')).toHaveCount(0);
    await expect(clock.locator('.alarm-entry')).toHaveCount(countBefore);
    return { countBefore, countAfter: await clock.locator('.alarm-entry').count(), editorClosedAfterReopen: true };
  });
  await action('R-003', 'Voice has one custom transport operating real hidden audio', async () => {
    await openApp('Voice Memos');
    const voice = page.locator('.app-voice-memos');
    await voice.locator('.memo-row').filter({ hasText: 'English synthetic sample · Grocery ideas' }).click();
    const audio = voice.locator('audio');
    await expect(audio).toHaveCount(1);
    await expect(audio).toBeHidden();
    await expect(audio).not.toHaveAttribute('controls');
    await expect(voice.getByRole('group', { name: 'Recording controls', exact: true })).toHaveCount(1);
    const play = button('Play recording', voice);
    await expect(play).toBeEnabled();
    const duration = await audio.evaluate(element => element.duration);
    assert(Number.isFinite(duration) && duration > 0, 'Real recording duration is available');
    await play.click();
    await expect.poll(() => audio.evaluate(element => element.currentTime)).toBeGreaterThan(.3);
    await capture('voice-single-player-playing');
    await button('Pause recording', voice).click();
    const pausedAt = await audio.evaluate(element => element.currentTime);
    assert.equal(await audio.evaluate(element => element.paused), true);
    await page.waitForTimeout(250);
    assert(Math.abs(await audio.evaluate(element => element.currentTime) - pausedAt) < .05, 'Paused audio time remains stable');
    await capture('voice-single-player-paused');
    return { actualDurationSeconds: duration, timeAdvancedTo: pausedAt, paused: true, audioCount: 1, controls: await audio.evaluate(element => element.controls), hidden: await audio.evaluate(element => element.hidden) };
  });
  await action('R-004', 'Calculator switcher reflects 5 while protected Notes stay redacted', async () => {
    await openApp('Notes');
    await page.locator('.app-notes .note-card').filter({ hasText: 'Private note' }).click();
    await expect(page.locator('.app-notes .resource-unlock')).toBeVisible();
    await openApp('Calculator');
    const calculator = page.locator('.app-calculator');
    for (const key of ['2', '+', '3', '=']) await button(key, calculator).click();
    await expect(calculator.locator('.calc-display b')).toHaveText('5');
    await capture('calculator-result-five');
    await button('Open app switcher').click();
    const preview = page.locator('.switcher-card[data-app-id="calculator"] .preview-result');
    await expect(preview).toHaveText('5');
    const notes = page.locator('.switcher-card[data-app-id="notes"]');
    await expect(notes).toContainText('Private note · Locked');
    await expect(notes).not.toContainText(/Ideas for Mum|Flowers|chocolate cake|handwritten card|Ask Baba/);
    await capture('calculator-current-switcher');
    await button('Open Calculator', page.locator('.switcher-overlay')).click();
    await expect(calculator.locator('.calc-display b')).toHaveText('5');
    return { expression: '2+3=', actual: '5', switcher: '5', protectedNotesRedacted: true, reopenedValue: '5' };
  });
} catch (error) {
  report.failures.push({ id: 'setup-or-binding', message: error.message });
} finally {
  if (context) await context.close();
  if (video) {
    const path = 'video/four-fix-checkpoint.webm';
    await rename(await video.path(), join(output, path));
    report.videos.push({ path, sha256: sha(await readFile(join(output, path))), note: 'Actual continuous browser recording of the checkpoint UI actions. Recording overhead means this is not frame-timing evidence.' });
  }
  if (browser) await browser.close();
  report.artifactUnchanged = artifactDigest(await manifest(dist)) === binding.artifactSha256;
  report.sourceUnchanged = sha(JSON.stringify(await sourceManifest())) === binding.sourceSha256;
  report.httpAfter = await httpIdentity(files);
  report.finishedAt = new Date().toISOString();
  report.status = report.actions.length === 4 && report.actions.every(action => action.status === 'PASS') && !report.failures.length && !report.errors.length && report.artifactUnchanged && report.sourceUnchanged && !report.httpAfter.failures.length ? 'PASS' : 'FAIL';
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2), { flag: 'wx' });
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  await writeFile(join(output, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phase 1.6 four-fix checkpoint</title><style>body{font:16px/1.5 system-ui;max-width:1200px;margin:auto;padding:24px;background:#101820;color:#e5eef3}a{color:#8bcbd7}code{overflow-wrap:anywhere}.grid{display:flex;flex-wrap:wrap;gap:20px}article{width:280px}img{width:100%}video{width:390px;max-width:100%}</style><h1>Phase 1.6 four-fix checkpoint · ${report.status}</h1><p>English/light mobile Chromium production capture. Physical devices remain unverified.</p><p>Artifact: <code>${binding.artifactSha256}</code></p><p><a href="report.json">Interaction and error report</a> · <a href="binding.json">Source/dist manifest</a></p>${report.videos.map(item => `<video controls preload="metadata" src="${item.path}"></video>`).join('')}<div class="grid">${report.captures.map(item => `<article><h2>${escape(item.surface)}</h2><a href="${item.path}"><img src="${item.path}" alt="${escape(item.surface)}"></a><p><code>${item.sha256}</code></p></article>`).join('')}</div></html>`, { flag: 'wx' });
}
console.log(JSON.stringify({ status: report.status, output, artifactSha256: report.artifactSha256, captures: report.captures.length, actions: report.actions.map(({ id, status }) => ({ id, status })), errors: report.errors, failures: report.failures }, null, 2));
if (report.status !== 'PASS') process.exitCode = 1;
