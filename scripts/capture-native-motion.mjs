import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

// npm exec is unnecessary: node scripts/capture-native-motion.mjs before http://127.0.0.1:4184
// Pass after and the motion worktree URL for the same flow after implementation.
const label = process.argv[2] ?? 'after';
const baseURL = process.argv[3] ?? 'http://127.0.0.1:4175';
const output = path.resolve('artifacts/native-motion', label);
const sourceRoot = process.argv[4] ?? (label === 'before' ? 'C:/Users/eslam/Desktop/Game' : process.cwd());
const sourceFiles = ['src/App.tsx', 'src/shell/FocusScope.tsx', 'src/styles.css', 'src/shell/shell.css', 'src/polish.css', 'src/shell/motion.ts', 'src/shell/useNativeMotion.ts', 'src/shell/input-modality.ts'];
const sourceHashes = Object.fromEntries(await Promise.all(sourceFiles.map(async file => [file, await fs.readFile(path.join(sourceRoot, file)).then(data => createHash('sha256').update(data).digest('hex')).catch(() => null)])));
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true,
  isMobile: true, recordVideo: { dir: output, size: { width: 390, height: 844 } },
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(String(error)));
const cdp = await context.newCDPSession(page);
await cdp.send('Performance.enable');
const events = [];
const mark = async name => {
  events.push({ name, at: await page.evaluate(() => performance.now()), current: await page.locator('.app-view:not([hidden])').evaluateAll(elements => elements[0]?.className ?? null) });
  console.log(name);
};
const button = name => page.getByRole('button', { name, exact: true });
const settle = () => page.waitForTimeout(650); // Capture the full observed settle, outside application code.
const touch = async (from, to, steps = 20, cancel = false) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from[0], y: from[1], id: 1 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from[0] + (to[0] - from[0]) * i / steps, y: from[1] + (to[1] - from[1]) * i / steps, id: 1 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
};
const closePanel = async () => {
  if (await page.locator('.overlay').count()) await page.locator('.overlay').getByRole('button', { name: 'Close', exact: true }).click();
  await settle();
};

// Record the public phone surface; dev controls add document height on mobile.
await page.goto(baseURL + '/');
await button('Enter phone').click();
await settle();
await page.evaluate(() => {
  const probe = window.__motionEvidence = { frames: [], longTasks: [], started: performance.now(), running: true };
  let previous = 0;
  const frame = time => { if (previous) probe.frames.push(time - previous); previous = time; if (probe.running) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  new PerformanceObserver(list => probe.longTasks.push(...list.getEntries().map(item => ({ start: item.startTime, duration: item.duration })))).observe({ type: 'longtask', buffered: false });
});
const startMetrics = (await cdp.send('Performance.getMetrics')).metrics;

await mark('Pointer opens Control Center');
await button('Control Center').click();
await settle();
const pointerFocus = await page.evaluate(() => ({
  tag: document.activeElement?.tagName,
  label: document.activeElement?.getAttribute('aria-label'),
  focusVisible: document.activeElement?.matches(':focus-visible'),
  outline: document.activeElement ? getComputedStyle(document.activeElement).outline : null,
}));
await page.screenshot({ path: path.join(output, 'pointer-panel-focus.png') });
await closePanel();
await mark('App launch from dock, nested route and edge Back');
await page.locator('.dock').getByRole('button', { name: 'Messages', exact: true }).click();
await settle();
await page.locator('.conversation-row').first().click();
await settle();
await touch([4, 410], [245, 414]);
await settle();
await button('Go home').click();
await settle();

await mark('Home page swipe, folder launch and Home reverse');
await touch([330, 430], [60, 432]);
await settle();
if (!await button('Utilities').isVisible()) { await button('Home page 2').click(); await settle(); }
await button('Utilities').click();
await settle();
await page.locator('.folder-sheet').getByRole('button', { name: 'Calculator', exact: true }).click();
await settle();
await button('Go home').click();
await settle();

await mark('Interactive shade reveal and cancellation');
await touch([72, 8], [72, 440]);
await settle();
await touch([190, 200], [190, 70], 18, true);
await settle();
await touch([200, 310], [200, 20]);
await settle();
await closePanel();

await mark('Control Center drag and reversal');
await touch([350, 9], [350, 480]);
await settle();
await touch([200, 240], [200, 30]);
await settle();
await closePanel();

await mark('Lock screen finger-following unlock');
await button('Lock device').click();
await settle();
await touch([195, 760], [195, 390]);
await settle();
if (!await button('Cancel').isVisible()) await button('Show passcode').click();
await settle();
await button('Cancel').click();
await settle();
await button('Show passcode').click();
for (const digit of '0426') await button(`Digit ${digit}`).click();
await button('Unlock').click();
await settle();

await mark('Keyboard focus retained');
await page.keyboard.press('Alt+c');
await settle();
const keyboardFocus = await page.evaluate(() => ({
  tag: document.activeElement?.tagName,
  label: document.activeElement?.getAttribute('aria-label'),
  focusVisible: document.activeElement?.matches(':focus-visible'),
  outline: document.activeElement ? getComputedStyle(document.activeElement).outline : null,
}));
await page.screenshot({ path: path.join(output, 'keyboard-panel-focus.png') });
await page.keyboard.press('Escape');
await settle();
await mark('App Switcher horizontal cards and vertical dismiss');
await button('Open app switcher').click();
await settle();
await touch([300, 420], [80, 420]);
await settle();
const firstCard = await page.locator('.switcher-card:not([data-motion-ghost])').first().boundingBox();
if (firstCard) await touch([firstCard.x + firstCard.width / 2, 430], [firstCard.x + firstCard.width / 2, 190]);
await settle();
await closePanel();
const endMetrics = (await cdp.send('Performance.getMetrics')).metrics;
const probe = await page.evaluate(() => { window.__motionEvidence.running = false; return window.__motionEvidence; });
const frames = probe.frames.slice().sort((a, b) => a - b);
const metric = name => (endMetrics.find(item => item.name === name)?.value ?? 0) - (startMetrics.find(item => item.name === name)?.value ?? 0);
const report = {
  label, baseURL, capturedAt: new Date().toISOString(), browser: await browser.version(),
  viewport: { width: 390, height: 844, deviceScaleFactor: 1 },
  sourceCheckpoint: label === 'before' ? '28e38e4' : execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  sourceHashes,
  methodology: 'Chromium headless mobile emulation, real CDP touch input and Playwright pointer/keyboard actions. Video encoding and screenshots are included in host load; rAF pacing is observational, not physical-device certification. 650ms observation windows are test harness waits, not application delays.',
  pointerFocus, keyboardFocus, events, errors,
  framePacing: { samples: frames.length, medianMs: frames[Math.floor(frames.length * .5)], p95Ms: frames[Math.floor(frames.length * .95)], p99Ms: frames[Math.floor(frames.length * .99)], over25Ms: frames.filter(value => value > 25).length, maxMs: frames.at(-1) },
  longTasks: probe.longTasks,
  cdpDelta: Object.fromEntries(['LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'ScriptDuration', 'TaskDuration'].map(name => [name, metric(name)])),
};
const video = page.video();
await context.close();
await video.saveAs(path.join(output, `${label}.webm`));
await video.delete();
await browser.close();
await fs.writeFile(path.join(output, 'metrics.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ label, pointerFocus, keyboardFocus, framePacing: report.framePacing, cdpDelta: report.cdpDelta, errors, output }, null, 2));
