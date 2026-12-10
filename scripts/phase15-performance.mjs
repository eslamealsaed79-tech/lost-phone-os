import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const url = process.env.PERFORMANCE_URL ?? 'http://127.0.0.1:4174/lost-phone-os/';
const directory = 'artifacts/phase-1-5/performance';
await mkdir(directory, { recursive: true });
const files = [];
async function collect(path, prefix = '') {
  for (const entry of (await readdir(path, { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
    const name = prefix + entry.name;
    if (entry.isDirectory()) await collect(join(path, entry.name), name + '/');
    else { const bytes = await readFile(join(path, entry.name)); files.push({ name, bytes: bytes.length, gzip: gzipSync(bytes).length, sha256: createHash('sha256').update(bytes).digest('hex') }); }
  }
}
await collect('dist');
const build = { sha256: createHash('sha256').update(JSON.stringify(files.map(f => [f.name, f.sha256]))).digest('hex'), files };
const report = { url, startedAt: new Date().toISOString(), environment: 'Windows desktop; headless Chromium; emulated 390x844; startup CPU4x / 1.6Mbps down / 750Kbps up / 150ms latency; session unthrottled desktop; not physical phone', build, startup: [], samples: [], errors: [], status: 'running' };
const browser = await chromium.launch();
async function instrument(context) {
  await context.addInitScript(() => {
    localStorage.setItem('qamar-intro', '1');
    const intervals = new Set(); const timeouts = new Set();
    const setI = window.setInterval.bind(window), clearI = window.clearInterval.bind(window);
    const setT = window.setTimeout.bind(window), clearT = window.clearTimeout.bind(window);
    window.setInterval = (handler, ms, ...args) => { const id = setI(handler, ms, ...args); intervals.add(id); return id; };
    window.clearInterval = id => { intervals.delete(id); clearI(id); };
    window.setTimeout = (handler, ms, ...args) => { const id = setT(() => { timeouts.delete(id); if (typeof handler === 'function') handler(...args); }, ms); timeouts.add(id); return id; };
    window.clearTimeout = id => { timeouts.delete(id); clearT(id); };
    const metrics = window.__performanceQA = { intervals, timeouts, longTasks: [], lcp: null };
    new PerformanceObserver(list => { for (const item of list.getEntries()) metrics.longTasks.push({ start: item.startTime, duration: item.duration }); }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver(list => { metrics.lcp = list.getEntries().at(-1)?.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
}
async function sample(page, cdp) {
  const metrics = (await cdp.send('Performance.getMetrics')).metrics;
  return { elapsedMs: Date.now() - sessionStart, ...await page.evaluate(() => ({ fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, lcpMs: window.__performanceQA.lcp, intervals: window.__performanceQA.intervals.size, timeouts: window.__performanceQA.timeouts.size, playing: [...document.querySelectorAll('audio,video')].filter(m => !m.paused && !m.ended).length, longTaskCount: window.__performanceQA.longTasks.length, longTaskMaxMs: Math.max(0,...window.__performanceQA.longTasks.map(t=>t.duration)), overflow: document.documentElement.scrollWidth > innerWidth + 1 })), metrics: Object.fromEntries(metrics.filter(m => ['JSHeapUsedSize','Nodes','Documents','JSEventListeners','TaskDuration'].includes(m.name)).map(m => [m.name,m.value])) };
}
async function openApp(page, name) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.locator('.search-overlay input').fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}
let sessionStart;
try {
  for (let run = 0; run < 3; run++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }); await instrument(context);
    const page = await context.newPage(); const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 });
    for (const kind of ['cold', 'warm']) {
      const start = Date.now(); await page.goto(url); await page.locator('.home-screen').waitFor();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 90000 });
      const data = await page.evaluate(() => ({ fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, lcpMs: window.__performanceQA.lcp, navigation: performance.getEntriesByType('navigation')[0].toJSON(), transferBytes: performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0) }));
      report.startup.push({ run: run + 1, kind, readyMs: Date.now() - start, ...data });
    }
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await instrument(context);
  const page = await context.newPage(); page.on('pageerror', error => report.errors.push(error.message));
  const cdp = await context.newCDPSession(page); await cdp.send('Performance.enable');
  await page.goto(url); await page.locator('.home-screen').waitFor();
  sessionStart = Date.now(); report.sessionStartedAt = new Date(sessionStart).toISOString();
  const apps = ['Messages','Photos','Notes','Files','Mail','Browser','Midan','Maps','Calendar','Clock','Calculator','Settings','Voice Memos','Contacts','Phone'];
  let iteration = 0;
  while (Date.now() - sessionStart < 30 * 60 * 1000) {
    await openApp(page, apps[iteration % apps.length]);
    if (iteration % apps.length === 0 && await page.locator('.conversation-row').first().isVisible()) { await page.locator('.conversation-row').first().click(); }
    await page.getByRole('button', { name: 'Go home', exact: true }).click();
    const observed = await sample(page, cdp); report.samples.push({ iteration: ++iteration, ...observed });
    assert.equal(observed.overflow, false); assert.equal(observed.playing, 0);
    await writeFile(directory + '/session.json', JSON.stringify(report, null, 2));
    if (iteration % 6 === 0) console.log(`Performance session ${Math.floor(observed.elapsedMs/60000)}m, ${iteration} app switches, heap ${Math.round(observed.metrics.JSHeapUsedSize/1048576)}MiB, intervals ${observed.intervals}, timeouts ${observed.timeouts}`);
    await page.waitForTimeout(10000);
  }
  report.sessionElapsedMs = Date.now() - sessionStart;
  await cdp.send('HeapProfiler.collectGarbage'); report.afterGC = await sample(page, cdp);
  await page.screenshot({ path: directory + '/session-end.png' });
  report.status = 'complete'; assert.deepEqual(report.errors, []);
} catch(error) { report.status = 'failed'; report.failure = String(error.stack ?? error); throw error; }
finally { report.endedAt = new Date().toISOString(); await writeFile(directory + '/session.json', JSON.stringify(report,null,2)); await browser.close(); }
