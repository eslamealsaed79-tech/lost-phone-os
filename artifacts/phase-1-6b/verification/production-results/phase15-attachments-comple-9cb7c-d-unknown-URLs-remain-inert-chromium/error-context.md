# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-attachments-completion.spec.ts >> AC-055 known internal message URLs route locally and unknown URLs remain inert
- Location: e2e\phase15-attachments-completion.spec.ts:10:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Enter phone', exact: true })

```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test';
  2  | 
  3  | async function open(page: Page, name: string) {
  4  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  5  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  6  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  7  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  8  | }
  9  | 
  10 | test('AC-055 known internal message URLs route locally and unknown URLs remain inert', async ({ page }) => {
  11 |   const external: string[] = [];
  12 |   await page.goto('./');
  13 |   const origin = new URL(page.url()).origin;
  14 |   page.on('request', request => { if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) external.push(request.url()); });
> 15 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
     |                                                                        ^ Error: locator.click: Test timeout of 30000ms exceeded.
  16 |   await open(page, 'Messages');
  17 |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  18 |   const text = 'الطريق (dayra.example/campus-route)، unknown.example/private';
  19 |   await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  20 |   await page.getByRole('button', { name: 'Send message', exact: true }).click();
  21 |   const bubble = page.locator('.bubble').filter({ hasText: text });
  22 |   await expect(bubble).toContainText(text);
  23 |   await expect(bubble.locator('.message-internal-url')).toHaveCount(1);
  24 |   await expect(bubble.locator('a')).toHaveCount(0);
  25 |   await bubble.getByRole('button', { name: 'Open local page dayra.example/campus-route', exact: true }).click();
  26 |   await expect(page.locator('.app-browser .site-transit')).toBeVisible();
  27 |   await expect(page.getByRole('textbox', { name: 'Address or fictional search', exact: true })).toHaveValue('dayra.example/campus-route');
  28 |   await page.reload();
  29 |   await expect(page.locator('.app-browser .site-transit')).toBeVisible();
  30 |   await open(page, 'Messages');
  31 |   await expect(bubble).toContainText(text);
  32 |   expect(external).toEqual([]);
  33 | });
  34 | 
  35 | test('AC-055 ready inline audio attachment decodes, plays, pauses and resumes without external requests', async ({ page }) => {
  36 |   const external: string[] = [];
  37 |   await page.goto('./');
  38 |   const origin = new URL(page.url()).origin;
  39 |   page.on('request', request => { if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) external.push(request.url()); });
  40 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  41 |   await open(page, 'Messages');
  42 |   await page.locator('.conversation-row').filter({ hasText: 'Kareem' }).click();
  43 |   const audio = page.locator('.app-messages .attachment audio');
  44 |   await expect(audio).toHaveCount(1);
  45 |   await expect(audio).toHaveAttribute('data-media-title', 'English synthetic playback sample');
  46 |   await audio.scrollIntoViewIfNeeded();
  47 |   const box = (await audio.boundingBox())!;
  48 |   await page.mouse.click(box.x + 20, box.y + box.height / 2);
  49 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.15);
  50 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).error)).toBeNull();
  51 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  52 |   await expect(page.locator('.cc-track')).toContainText('English synthetic playback sample');
  53 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  54 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  55 |   const paused = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  56 |   await page.waitForTimeout(300);
  57 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(paused, 1);
  58 |   await page.getByRole('button', { name: 'Play current media', exact: true }).click();
  59 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(paused + 0.15);
  60 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).error)).toBeNull();
  61 |   expect(await page.locator('audio,video').evaluateAll(elements => elements.filter(element => !(element as HTMLMediaElement).paused).length)).toBe(1);
  62 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  63 |   expect(external).toEqual([]);
  64 | });
  65 | 
```