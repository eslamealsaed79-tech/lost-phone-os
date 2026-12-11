import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

// Current-build startup and changed-scope interaction measurement. The completed
// historical 30-minute soak remains separately bound; it is not repeated here.
const directory = 'artifacts/phase-1-5/completion/performance';
await mkdir(directory, { recursive: true });
const worker = await readFile('dist/sw.js');
const report = { at: new Date().toISOString(), environment: 'Windows headless desktop Chromium; 390x844 viewport; startup 4x CPU, 1.6Mbps down/750Kbps up/150ms latency; interaction unthrottled; no physical-device claim', serviceWorkerSha256: createHash('sha256').update(worker).digest('hex'), startup: [], interactions: [], errors: [], historicalSoak: 'artifacts/phase-1-5/performance/session.json (earlier build, completed 30m6.820s; not repeated or relabeled)' };
const browser = await chromium.launch();
try {
  for (let run = 1; run <= 3; run++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript(() => {
      localStorage.setItem('qamar-intro', '1');
      new PerformanceObserver(list => { window.__qaLcp = list.getEntries().at(-1)?.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 });
    for (const kind of ['cold', 'warm']) {
      await page.goto('http://127.0.0.1:4174/lost-phone-os/');
      await page.locator('.home-screen').waitFor();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 90_000 });
      report.startup.push({ run, kind, ...await page.evaluate(() => ({ fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, lcpMs: window.__qaLcp, transferBytes: performance.getEntriesByType('resource').reduce((n, entry) => n + entry.transferSize, 0) })) });
    }
    await context.close();
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', error => report.errors.push(error.message));
  await page.goto('http://127.0.0.1:4174/lost-phone-os/');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  for (const name of ['Messages', 'Photos', 'Notes', 'Files', 'Phone', 'Contacts', 'Mail', 'Browser', 'Midan', 'Maps', 'Voice Memos', 'Calendar', 'Clock', 'Calculator', 'Settings']) {
    const started = performance.now();
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
    await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
    await page.waitForFunction(() => { const app = document.querySelector('.app-view:not([hidden]) .app-content'); return app?.children.length && !/Opening…|جاري الفتح…/.test(app.textContent ?? ''); });
    await page.getByRole('button', { name: 'Go home', exact: true }).click();
    const state = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth + 1, players: [...document.querySelectorAll('audio,video')].filter(media => !media.paused && !media.ended).length }));
    assert.equal(state.overflow, false); assert.equal(state.players, 0);
    report.interactions.push({ app: name, elapsedMs: performance.now() - started, ...state });
  }
  await cdp.send('HeapProfiler.collectGarbage');
  report.afterGc = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(metric => ['JSHeapUsedSize', 'Nodes', 'Documents', 'JSEventListeners'].includes(metric.name)).map(metric => [metric.name, metric.value]));
  assert.deepEqual(report.errors, []);
  assert.ok(worker.equals(await readFile('dist/sw.js')));
  report.status = 'PASS';
} catch (error) { report.status = 'FAIL'; report.error = String(error.stack ?? error); process.exitCode = 1; }
finally { await browser.close(); await writeFile(directory + '/report.json', JSON.stringify(report, null, 2)); }
console.log(JSON.stringify({ status: report.status, startup: report.startup, interactions: report.interactions.length, afterGc: report.afterGc, error: report.error }));
