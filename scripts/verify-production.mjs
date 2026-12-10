import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseURL = process.argv[2] ?? process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4174/lost-phone-os/';
const directory = process.env.PRODUCTION_ARTIFACTS ?? 'artifacts/production';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
const page = await context.newPage();
page.setDefaultTimeout(15_000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
const checks = [];
let measurements;
try {
  await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  const response = await page.goto(baseURL, { waitUntil: 'networkidle' });
  assert.equal(response?.status(), 200);
  await page.locator('.home-screen').waitFor({ state: 'visible' });
  checks.push('Production shell loaded under the repository subpath');
  measurements = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const resources = performance.getEntriesByType('resource');
    return { domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd), loadMs: Math.round(navigation.loadEventEnd), firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null, transferredBytes: navigation.transferSize + resources.reduce((sum, item) => sum + item.transferSize, 0), resourceCount: resources.length, horizontalOverflow: document.documentElement.scrollWidth > innerWidth };
  });
  assert.equal(measurements.horizontalOverflow, false);
  await page.screenshot({ path: `${directory}/home.png`, animations: 'disabled' });

  async function openApp(name) {
    await page.getByRole('button', { name: 'Go home', exact: true }).click();
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await page.locator('.search-overlay input').fill(name);
    await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  }

  await openApp('Messages');
  await page.locator('.conversation-row').first().waitFor({ state: 'visible' });
  assert.equal(await page.locator('.conversation-row').count(), 10);
  await page.locator('.conversation-row').first().click();
  const message = 'الإصدار المنشور يعمل — offline check';
  await page.locator('.compose input').fill(message);
  await page.locator('.compose input').press('Enter');
  await page.locator('.bubble').filter({ hasText: message }).waitFor({ state: 'visible' });
  checks.push('Arabic/English message sent and shown through the production UI');

  await openApp('Photos');
  await page.locator('.photo-grid button').first().waitFor({ state: 'visible' });
  assert.equal(await page.locator('.photo-grid button').count(), 24);
  const sources = await page.locator('.photo-grid img').evaluateAll(images => images.map(image => image.src));
  assert.equal(new Set(sources).size, 24);
  await page.locator('.photo-grid img').first().evaluate(image => image.decode());
  assert.ok(await page.locator('.photo-grid img').first().evaluate(image => image.naturalWidth > 0));
  checks.push('24 distinct gallery assets load from the deployed subpath');

  await openApp('Voice Memos');
  await page.locator('.memo-row').first().click();
  const audio = page.locator('audio[aria-label="Recording playback"]');
  await page.waitForFunction(() => {
    const player = document.querySelector('audio[aria-label="Recording playback"]');
    return player && Number.isFinite(player.duration) && player.duration > 0;
  });
  await audio.evaluate(player => player.play());
  await page.waitForFunction(() => document.querySelector('audio[aria-label="Recording playback"]').currentTime > 0);
  await audio.evaluate(player => player.pause());
  checks.push('Local prerecorded audio decodes, plays and pauses');

  await page.waitForFunction(async () => {
    const registrations = await navigator.serviceWorker.getRegistrations();
    return registrations.some(registration => registration.active?.state === 'activated') && !!navigator.serviceWorker.controller;
  }, undefined, { timeout: 60_000 });
  const cachedAssets = await page.evaluate(async () => {
    const keys = await caches.keys();
    let count = 0;
    let bytes = 0;
    for (const key of keys.filter(key => key.startsWith('qamar-'))) {
      const cache = await caches.open(key);
      for (const request of await cache.keys()) {
        count++;
        const response = await cache.match(request);
        if (response) bytes += (await response.arrayBuffer()).byteLength;
      }
    }
    return { count, bytes };
  });
  assert.ok(cachedAssets.count >= 30, `Expected all production assets cached, got ${cachedAssets.count}`);
  measurements.offlineCacheBytes = cachedAssets.bytes;
  measurements.offlineCachedFiles = cachedAssets.count;
  checks.push(`Service worker activated with ${cachedAssets.count} cached production files`);

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('audio[aria-label="Recording playback"]').waitFor({ state: 'visible' });
  checks.push('Offline reload restores the suspended application');
  await openApp('Messages');
  await page.locator('.bubble').filter({ hasText: message }).waitFor({ state: 'visible' });
  checks.push('Sent message and selected conversation survive offline reload');
  await openApp('Photos');
  await page.locator('.photo-grid button').first().click();
  await page.locator('.photo-viewer img').evaluate(image => image.decode());
  assert.ok(await page.locator('.photo-viewer img').evaluate(image => image.naturalWidth > 0));
  checks.push('A gallery photo opens and decodes without a network connection');
  await page.screenshot({ path: `${directory}/offline-photo.png`, animations: 'disabled' });

  await openApp('Voice Memos');
  const rangeResult = await audio.evaluate(async player => {
    const result = await fetch(player.src, { headers: { Range: 'bytes=0-31' } });
    return { status: result.status, length: (await result.arrayBuffer()).byteLength, range: result.headers.get('Content-Range') };
  });
  assert.equal(rangeResult.status, 206);
  assert.equal(rangeResult.length, 32);
  assert.match(rangeResult.range, /^bytes 0-31\//);
  checks.push('Offline audio byte-range response returns the requested 32 bytes');
  await audio.evaluate(player => player.play());
  await page.waitForFunction(() => document.querySelector('audio[aria-label="Recording playback"]').currentTime > 0);
  await audio.evaluate(player => player.pause());
  checks.push('Audio plays again while offline');
  assert.deepEqual(errors, []);
  const result = { baseURL, verifiedAt: new Date().toISOString(), passed: true, checks, measurements, errors };
  await writeFile(`${directory}/verification.json`, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
} finally {
  await context.setOffline(false).catch(() => {});
  await browser.close();
}
