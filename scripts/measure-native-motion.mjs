import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const label = process.argv[2] ?? 'after';
const baseURL = process.argv[3] ?? 'http://127.0.0.1:4175';
const scenario = process.argv[4] ?? 'shade';
const output = path.resolve('artifacts/native-motion', label);
const sourceRoot = process.argv[5] ?? (label === 'before' ? 'C:/Users/eslam/Desktop/Game' : process.cwd());
const sourceFiles = ['src/App.tsx', 'src/shell/FocusScope.tsx', 'src/styles.css', 'src/shell/shell.css', 'src/polish.css', 'src/shell/motion.ts', 'src/shell/useNativeMotion.ts', 'src/shell/input-modality.ts'];
const sourceHashes = Object.fromEntries(await Promise.all(sourceFiles.map(async file => [file, await fs.readFile(path.join(sourceRoot, file)).then(data => createHash('sha256').update(data).digest('hex')).catch(() => null)])));
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Performance.enable');
await page.goto(baseURL + '/?dev=1');
await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
// Warm panel resources/layout before the measured input. This is not a product delay.
await page.getByRole('button', { name: 'Notifications', exact: true }).click();
await page.getByRole('button', { name: 'Close', exact: true }).click();
await page.waitForTimeout(700);
const rounds = [];
for (let round = 0; round < 5; round++) {
  await page.evaluate(() => {
    const evidence = window.__scrubEvidence = { running: true, frames: [], longTasks: [], writes: 0, clockWrites: 0, pointerMoves: 0, pointerCancels: 0 };
    let previous = 0;
    const frame = time => { if (previous) evidence.frames.push(time - previous); previous = time; if (evidence.running) requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
    window.__scrubObserver = new PerformanceObserver(list => evidence.longTasks.push(...list.getEntries().map(entry => ({ start: entry.startTime, duration: entry.duration }))));
    window.__scrubObserver.observe({ type: 'longtask', buffered: false });
    window.__scrubUnsubscribe = window.__qamar.store.subscribe((state, before) => { evidence.writes++; if (state.now !== before.now) evidence.clockWrites++; });
    window.__scrubMove = () => evidence.pointerMoves++;
    window.__scrubCancel = () => evidence.pointerCancels++;
    document.addEventListener('pointermove', window.__scrubMove);
    document.addEventListener('pointercancel', window.__scrubCancel);
  });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: scenario === 'page' ? 300 : 76, y: scenario === 'page' ? 390 : 8, id: 1 }] });
  // Recognition/mount is outside the continuous-drag measurement.
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: scenario === 'page' ? 280 : 76, y: scenario === 'page' ? 390 : 38, id: 1 }] });
  await page.waitForTimeout(60);
  const initial = (await cdp.send('Performance.getMetrics')).metrics;
  const before = await page.evaluate(() => ({ writes: window.__scrubEvidence.writes, clockWrites: window.__scrubEvidence.clockWrites }));
  for (let index = 0; index < 40; index++) {
    // Finger reverses once before release; no navigation-store mutation is needed.
    const y = index < 25 ? 38 + index * 12 : 326 - (index - 24) * 8;
    const x = index < 25 ? 280 - index * 8 : 88 + (index - 24) * 6;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: scenario === 'page' ? x : 76, y: scenario === 'page' ? 390 : y, id: 1 }] });
    await page.waitForTimeout(16);
  }
  const final = (await cdp.send('Performance.getMetrics')).metrics;
  const sample = await page.evaluate(scenario => {
    const evidence = window.__scrubEvidence;
    evidence.running = false;
    window.__scrubObserver.disconnect();
    window.__scrubUnsubscribe();
    document.removeEventListener('pointermove', window.__scrubMove);
    document.removeEventListener('pointercancel', window.__scrubCancel);
    const surface = document.querySelector(scenario === 'page' ? '.home-page-track' : '.notifications-overlay');
    return { ...evidence, surfaceMountedWhileHeld: !!surface, gesture: document.querySelector('.screen')?.getAttribute('data-gesture'), heldTransform: surface ? getComputedStyle(surface).transform : null, heldStyle: surface?.getAttribute('style') ?? null };
  }, scenario);
  const delta = name => (final.find(item => item.name === name)?.value ?? 0) - (initial.find(item => item.name === name)?.value ?? 0);
  const frames = sample.frames.slice().sort((a, b) => a - b);
  rounds.push({
    round: round + 1, requestedMoves: 40, receivedPointerMoves: sample.pointerMoves, pointerCancels: sample.pointerCancels,
    surfaceMountedWhileHeld: sample.surfaceMountedWhileHeld, gesture: sample.gesture, heldTransform: sample.heldTransform, heldStyle: sample.heldStyle,
    storeWritesDuringContinuousInput: sample.writes - before.writes,
    runtimeClockWritesDuringContinuousInput: sample.clockWrites - before.clockWrites,
    framePacing: { samples: frames.length, medianMs: frames[Math.floor(frames.length * .5)], p95Ms: frames[Math.floor(frames.length * .95)], over25Ms: frames.filter(value => value > 25).length },
    longTasks: sample.longTasks,
    cdpDelta: Object.fromEntries(['LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'ScriptDuration', 'TaskDuration'].map(name => [name, delta(name)])),
  });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await page.waitForTimeout(700);
  if (await page.locator('.overlay').count()) await page.locator('.overlay').getByRole('button', { name: 'Close', exact: true }).click();
  await page.waitForTimeout(700);
}
const validatesActiveScrub = rounds.every(round => round.surfaceMountedWhileHeld && round.gesture === (scenario === 'page' ? 'page' : 'top') && round.heldTransform !== 'none' && round.heldTransform !== null && round.pointerCancels === 0);
const report = { label, baseURL, scenario, validatesActiveScrub, sourceHashes, capturedAt: new Date().toISOString(), browser: await browser.version(), methodology: `Five warm ${scenario === 'page' ? 'Home-page' : 'notification-shade'} touch drags with direction reversal, 40 requested continuous moves each. Chromium headless mobile emulation without video/screenshot capture. CDP metrics exclude gesture recognition/mount and release/settle. The runtime clock runs normally; writes caused by clock ticks are reported separately. Headless rAF pacing does not certify physical-device FPS.`, rounds };
await fs.writeFile(path.join(output, `${scenario}-performance.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
if (label === 'after' && !validatesActiveScrub) process.exitCode = 1;
