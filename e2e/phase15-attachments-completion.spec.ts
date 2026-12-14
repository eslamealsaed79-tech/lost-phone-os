import { expect, test, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

async function open(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}

test('AC-055 known internal message URLs route locally and unknown URLs remain inert', async ({ page }) => {
  const external: string[] = [];
  await page.goto('./');
  const origin = new URL(page.url()).origin;
  page.on('request', request => { if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) external.push(request.url()); });
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await open(page, 'Messages');
  await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  const text = 'الطريق (dayra.example/campus-route)، unknown.example/private';
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  const bubble = page.locator('.bubble').filter({ hasText: text });
  await expect(bubble).toContainText(text);
  await expect(bubble.locator('.message-internal-url')).toHaveCount(1);
  await expect(bubble.locator('a')).toHaveCount(0);
  await bubble.getByRole('button', { name: 'Open local page dayra.example/campus-route', exact: true }).click();
  await expect(page.locator('.app-browser .site-transit')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Address or fictional search', exact: true })).toHaveValue('dayra.example/campus-route');
  await page.reload();
  await expect(page.locator('.app-browser .site-transit')).toBeVisible();
  await open(page, 'Messages');
  await expect(bubble).toContainText(text);
  expect(external).toEqual([]);
});

test('AC-055 ready inline audio attachment decodes, plays, pauses and resumes without external requests', async ({ page }) => {
  const external: string[] = [];
  await page.goto('./');
  const origin = new URL(page.url()).origin;
  page.on('request', request => { if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) external.push(request.url()); });
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await open(page, 'Messages');
  await page.locator('.conversation-row').filter({ hasText: 'Kareem' }).click();
  const audio = page.locator('.app-messages .attachment audio');
  await expect(audio).toHaveCount(1);
  await expect(audio).toHaveAttribute('data-media-title', 'English synthetic playback sample');
  await audio.scrollIntoViewIfNeeded();
  const box = (await audio.boundingBox())!;
  await page.mouse.click(box.x + 20, box.y + box.height / 2);
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.15);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).error)).toBeNull();
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await expect(page.locator('.cc-track')).toContainText('English synthetic playback sample');
  await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  const paused = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  await page.waitForTimeout(300);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(paused, 1);
  await page.getByRole('button', { name: 'Play current media', exact: true }).click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(paused + 0.15);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).error)).toBeNull();
  expect(await page.locator('audio,video').evaluateAll(elements => elements.filter(element => !(element as HTMLMediaElement).paused).length)).toBe(1);
  await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  expect(external).toEqual([]);
});
