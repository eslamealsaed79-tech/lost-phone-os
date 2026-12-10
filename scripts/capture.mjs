import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

// Run against a dev server, a production preview, or the actual public Pages URL.
const baseURL = process.env.CAPTURE_URL ?? 'http://127.0.0.1:4173/';
const directory = process.env.CAPTURE_DIRECTORY ?? 'artifacts/screenshots';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const measurements = [];

async function openApp(page, name) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.locator('.search-overlay input').fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  await page.waitForFunction(() => {
    const app = document.querySelector('.app-view:not([hidden]) .app-content');
    return app && app.children.length > 0 && !app.textContent?.includes('Opening…');
  });
}

async function capture(page, name) {
  // Lazy media becomes visible on the next layout; wait for its actual decode.
  await page.evaluate(async () => {
    const images = [...document.images].filter(image => {
      const box = image.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.top < innerHeight && box.bottom > 0;
    });
    await Promise.all(images.map(image => image.decode().catch(() => {})));
  });
  await page.screenshot({ path: `${directory}/${name}.png`, fullPage: true, animations: 'disabled' });
}

for (const [name, viewport] of Object.entries({ mobile: { width: 390, height: 844 }, desktop: { width: 1366, height: 768 } })) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push({ viewport: name, message: error.message }));
  page.on('response', response => { if (response.status() >= 400) errors.push({ viewport: name, status: response.status(), url: response.url() }); });
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await capture(page, `${name}-welcome`);
  if (await page.locator('.quiet-btn').count()) await page.locator('.quiet-btn').click();
  await page.locator('.home-screen').waitFor({ state: 'visible' });
  await capture(page, `${name}-home`);

  measurements.push({ viewport: name, ...await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const assets = performance.getEntriesByType('resource');
    return {
      url: location.href,
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      loadMs: Math.round(navigation.loadEventEnd),
      firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
      transferredBytes: navigation.transferSize + assets.reduce((total, item) => total + item.transferSize, 0),
      resourceCount: assets.length,
      hasHorizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    };
  }) });

  await openApp(page, 'Messages');
  await capture(page, `${name}-messages`);
  await page.locator('.conversation-row').first().click();
  await capture(page, `${name}-chat`);
  if (name === 'mobile') {
    await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
    await capture(page, 'mobile-switcher');
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await page.getByRole('button', { name: 'Notifications', exact: true }).click();
    await capture(page, 'mobile-notifications');
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await page.getByRole('button', { name: 'Control Center', exact: true }).click();
    await capture(page, 'mobile-control-center');
    await page.getByRole('button', { name: 'Lock device', exact: true }).click();
    await capture(page, 'mobile-lock');
    for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
    await page.getByRole('button', { name: 'Unlock', exact: true }).click();
    await openApp(page, 'Photos');
    await page.locator('.photo-grid img').first().waitFor({ state: 'visible' });
    await capture(page, 'mobile-photos');
    await page.locator('.photo-grid button').first().click();
    await capture(page, 'mobile-photo-viewer');
    for (const [app, file] of [['Notes', 'notes'], ['Files', 'files'], ['Mail', 'mail'], ['Midan', 'social'], ['Settings', 'settings']]) {
      await openApp(page, app);
      await capture(page, `mobile-${file}`);
    }
  }
  await page.close();
}
await browser.close();
await writeFile(`${directory}/measurements.json`, JSON.stringify({ capturedAt: new Date().toISOString(), baseURL, measurements, errors }, null, 2));
console.log(JSON.stringify({ baseURL, screenshots: directory, measurements, errors }, null, 2));
if (errors.length) process.exitCode = 1;
