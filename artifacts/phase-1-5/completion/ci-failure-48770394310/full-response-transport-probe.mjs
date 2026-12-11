import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium, firefox, webkit } from '@playwright/test';

// Exercise real native playback while the first worker takes control. The audio
// precache response and last response are held until playback starts; an unclaimed audio request
// streams slowly enough to remain in flight during clients.claim(). No mocks,
// altered media flags, or readiness wait before the initial play are used.
const root = resolve(process.env.MEDIA_TEST_DIST ?? 'dist');
const directory = resolve(process.env.MEDIA_TEST_REPORT ?? 'artifacts/phase-1-5/tests/first-install-media');
await mkdir(directory, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
let releaseInstall;
let installGate;
let releaseStreamTail;
let streamTailGate;
let requests;
const report = { at: new Date().toISOString(), environment: process.platform, productionWorkerSha256: createHash('sha256').update(await readFile(resolve(root, 'sw.js'))).digest('hex'), cases: [] };
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const entry = { path: pathname, range: request.headers.range, destination: request.headers['sec-fetch-dest'], referer: request.headers.referer, started: Date.now() };
  requests.push(entry);
  try {
    assert.ok(pathname.startsWith('/lost-phone-os/'));
    const relative = pathname.slice('/lost-phone-os/'.length) || 'index.html';
    const file = resolve(root, relative);
    assert.ok(file.startsWith(root + sep));
    const bytes = await readFile(file);
    // Cache.add() requests originate from sw.js. Native media is allowed to use
    // either a Range GET or an ordinary GET (Linux WebKit uses the latter).
    // Missing Range/destination headers cannot identify a precache request.
    const fromWorker = entry.referer && new URL(entry.referer).pathname === '/lost-phone-os/sw.js';
    entry.nativeMedia = file.endsWith('.wav') && !fromWorker;
    if (pathname.endsWith('/index.html') || (pathname.endsWith('/audio/memo-1.wav') && fromWorker)) await installGate;
    let body = bytes;
    const headers = { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
    let status = 200;
    if (request.headers.range && !entry.nativeMedia) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range);
      assert.ok(match, 'The native media request has a supported single range');
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
      if (start >= bytes.length || start > end) { response.writeHead(416, { 'Content-Range': `bytes */${bytes.length}` }).end(); return; }
      body = bytes.subarray(start, end + 1);
      headers['Content-Range'] = `bytes ${start}-${end}/${bytes.length}`;
      status = 206;
    }
    headers['Content-Length'] = String(body.length);
    entry.status = status;
    response.writeHead(status, headers);
    if (entry.nativeMedia) {
      for (let offset = 0; offset < body.length && !response.destroyed; offset += 8192) {
        // A fixed delay alone does not ensure overlap: Chromium on Linux can
        // finish buffering the short WAV before playback begins. Keep the last
        // chunk in flight until the actual worker controllerchange is observed.
        if (offset + 8192 >= body.length) {
          entry.waitingForClaimAt = Date.now();
          await streamTailGate;
          entry.tailReleasedAt = Date.now();
        }
        response.write(body.subarray(offset, offset + 8192));
        await delay(100);
      }
      response.end();
    } else response.end(body);
    entry.finished = Date.now();
  } catch (error) { entry.error = String(error); if (!response.headersSent) response.writeHead(404); response.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/lost-phone-os/`;
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    requests = [];
    installGate = new Promise(resolve => { releaseInstall = resolve; });
    streamTailGate = new Promise(resolve => { releaseStreamTail = resolve; });
    const browser = await engine.launch();
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const outcome = { engine: name, requests, events: [], errors, passed: false };
    report.cases.push(outcome);
    try {
      await page.goto(base);
      await page.getByRole('button', { name: 'Search', exact: true }).click();
      await page.locator('.search-overlay input').fill('Voice Memos');
      await page.locator('.search-results').getByRole('button', { name: 'Voice Memos', exact: true }).click();
      await page.locator('.memo-row').first().click();
      const audio = page.locator('.app-voice-memos audio');
      await audio.evaluate(element => {
        window.__mediaEvidence = [];
        const record = type => window.__mediaEvidence.push({ type, at: performance.now(), wallTime: Date.now(), time: element.currentTime, ready: element.readyState, paused: element.paused, error: element.error && { code: element.error.code, message: element.error.message }, controlled: !!navigator.serviceWorker.controller });
        for (const type of ['loadedmetadata', 'playing', 'pause', 'waiting', 'error', 'ended']) element.addEventListener(type, () => record(type));
        navigator.serviceWorker.addEventListener('controllerchange', () => record('controllerchange'));
      });
      const box = await audio.boundingBox();
      await page.mouse.click(box.x + 20, box.y + box.height / 2);
      await page.waitForFunction(() => document.querySelector('.app-voice-memos audio')?.currentTime > 0.15);
      assert.equal(await page.evaluate(() => !!navigator.serviceWorker.controller), false, 'The first play precedes worker takeover');
      const beforeClaim = await audio.evaluate(element => element.currentTime);
      outcome.releasedAt = Date.now();
      releaseInstall();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      outcome.claimedAt = await page.evaluate(() => window.__mediaEvidence.find(event => event.type === 'controllerchange')?.wallTime);
      releaseStreamTail();
      await page.waitForFunction(time => document.querySelector('.app-voice-memos audio').currentTime > time + 0.25, beforeClaim);
      assert.equal(await audio.evaluate(element => element.error && { code: element.error.code, message: element.error.message }), null);
      await page.getByRole('button', { name: 'Control Center', exact: true }).click();
      await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('.app-voice-memos audio').paused);
      const pausedAt = await audio.evaluate(element => element.currentTime);
      await delay(300);
      assert.ok(Math.abs(await audio.evaluate(element => element.currentTime) - pausedAt) < 0.1);
      await page.getByRole('button', { name: 'Play current media', exact: true }).click();
      await page.waitForFunction(time => document.querySelector('.app-voice-memos audio').currentTime > time + 0.15, pausedAt);
      assert.equal(await page.locator('audio,video').evaluateAll(elements => elements.filter(element => !element.paused).length), 1);
      assert.equal(await audio.evaluate(element => element.error && { code: element.error.code, message: element.error.message }), null);
      outcome.events = await page.evaluate(() => window.__mediaEvidence);
      assert.ok(outcome.claimedAt >= outcome.releasedAt, 'Worker takeover is observed after installation is released');
      outcome.duringClaim = requests.filter(request => request.nativeMedia && request.started < outcome.claimedAt && (!request.finished || request.finished > outcome.claimedAt));
      assert.ok(outcome.duringClaim.length, 'A streaming native request overlaps worker takeover');
      await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
      await page.keyboard.press('Escape');
      await context.setOffline(true);
      await page.reload();
      const offlineAudio = page.locator('.app-voice-memos audio');
      const offlineBox = await offlineAudio.boundingBox();
      await page.mouse.click(offlineBox.x + 20, offlineBox.y + offlineBox.height / 2);
      await page.waitForFunction(() => document.querySelector('.app-voice-memos audio')?.currentTime > 0.15);
      assert.equal(await offlineAudio.evaluate(element => element.error && { code: element.error.code, message: element.error.message }), null);
      await offlineAudio.evaluate(element => element.pause());
      assert.deepEqual(errors, []);
      outcome.passed = true;
    } catch (error) {
      outcome.failure = String(error.stack ?? error);
      outcome.events = await page.evaluate(() => window.__mediaEvidence).catch(() => []);
      await page.screenshot({ path: resolve(directory, `${name}-failure.png`) });
      throw error;
    } finally {
      releaseInstall();
      releaseStreamTail();
      await browser.close();
      await writeFile(resolve(directory, 'report.json'), JSON.stringify(report, null, 2));
    }
    console.log(`${name}: first-install playback / takeover / Control Center / offline playback PASS`);
  }
  report.passed = true;
} finally {
  await writeFile(resolve(directory, 'report.json'), JSON.stringify(report, null, 2));
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
