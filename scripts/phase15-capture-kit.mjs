import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

// Capture the implemented UI through normal controls. Never synthesize screen content.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4174/lost-phone-os/';
const directory = 'artifacts/phase-1-5/assets/ui-captures';
const buildDirectory = process.env.CAPTURE_BUILD_DIRECTORY ?? 'dist';
await mkdir(directory, { recursive: true });
const report = { testedAt: new Date().toISOString(), baseURL, environment: 'Windows; Chromium headless; optimized normal UI; 390x760 CSS pixels; no state injection', items: [], errors: [] };
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 760 }, reducedMotion: 'reduce', locale: 'en-GB' });
const page = await context.newPage();
page.on('pageerror', error => report.errors.push(error.message));
page.on('response', response => { if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`); });
async function openApp(name, id) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.locator('.search-overlay input').fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  await page.locator(`.app-${id} .app-content`).waitFor({ state: 'visible' });
}
async function fingerprint(directory, relative = '') {
  const files = [];
  for (const entry of (await readdir(join(directory, relative), { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(relative, entry.name);
    if (entry.isDirectory()) files.push(...await fingerprint(directory, path));
    else files.push([path.replaceAll('\\', '/'), createHash('sha256').update(await readFile(join(directory, path))).digest('hex')]);
  }
  return files;
}
async function capture(id, filename, authoredAt, sourceRoute) {
  await page.evaluate(() => document.fonts.ready);
  const bounds = await page.locator('.screen').boundingBox();
  assert.equal(bounds.width, 390); assert.equal(bounds.height, 760);
  const original = `${directory}/${filename}`;
  await page.locator('.screen').screenshot({ path: original, animations: 'disabled' });
  const bytes = await readFile(original);
  report.items.push({ id, filename, kind: 'image', status: 'ready', role: 'actual-ui-screenshot', file: `assets/phase-1-5/${filename}`, mime: 'image/png', width: 390, height: 760, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), capturedAt: authoredAt, actualCaptureDate: report.testedAt, title: id === 'shot-08' ? 'Transit project room update' : 'Transit presentation reminder', source: 'Actual local Qamar app screenshot', sourceRoute, sourceCode: 'scripts/phase15-capture-kit.mjs', author: 'Qamar project', license: 'Original project content', changes: 'Lossless actual screen capture through normal UI; cropped to .screen; no invented content or private metadata', usage: 'Actual implemented fictional app UI. Fictional save date is separate from actual capture date.' });
}
try {
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await openApp('Messages', 'messages');
  await page.locator('.app-messages .conversation-row').filter({ hasText: 'Transit project' }).click();
  await page.locator('[data-message-id="conv-project-group-msg-5"]').evaluate(element => element.scrollIntoView({ block: 'start' }));
  for (const id of [5, 6, 9]) assert(await page.locator(`[data-message-id="conv-project-group-msg-${id}"]`).isVisible());
  assert.match(await page.locator('[data-message-id="conv-project-group-msg-5"]').innerText(), /A102/);
  assert.match(await page.locator('[data-message-id="conv-project-group-msg-6"]').innerText(), /B204/);
  await capture('shot-08', 'shot-08-project-chat.png', '2025-04-16T10:42:00+02:00', 'messages/conv-project-group');
  await openApp('Calendar', 'calendar');
  await page.locator('.app-calendar').getByRole('button', { name: 'List', exact: true }).click();
  await page.locator('.app-calendar .event-row').filter({ hasText: 'Transit presentation' }).click();
  const detail = await page.locator('.app-calendar .event-detail').innerText();
  for (const term of ['Thursday, 17 April 2025', '11:00', '12:30', 'B204', '10:30', 'Africa/Cairo']) assert(detail.includes(term), `Calendar detail missing ${term}`);
  await capture('shot-09', 'shot-09-calendar-reminder.png', '2025-04-16T10:42:00+02:00', 'calendar/event-1');
  assert.deepEqual(report.errors, []);
  const buildFiles = await fingerprint(buildDirectory);
  report.buildFingerprint = createHash('sha256').update(JSON.stringify(buildFiles)).digest('hex');
  report.buildFiles = buildFiles.length;
  for (const item of report.items) await copyFile(`${directory}/${item.filename}`, `public/${item.file}`);
  report.status = 'PASS';
} catch (error) {
  report.status = 'FAIL'; report.errors.push(error.message); process.exitCode = 1;
} finally {
  await context.close(); await browser.close();
  await writeFile(`${directory}/manifest.json`, JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ status: report.status, captures: report.items.length, errors: report.errors }, null, 2));
