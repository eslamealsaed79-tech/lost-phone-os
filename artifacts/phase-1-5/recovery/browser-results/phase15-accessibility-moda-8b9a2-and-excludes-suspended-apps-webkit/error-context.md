# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-accessibility.spec.ts >> modal keyboard scope wraps, returns focus and excludes suspended apps
- Location: e2e\phase15-accessibility.spec.ts:36:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  getByRole('button', { name: 'Control Center', exact: true })
Expected: focused
Received: inactive
Timeout:  7000ms

Call log:
  - Expect "toBeFocused" getByRole('button', { name: 'Control Center', exact: true }) with timeout 7000ms
  - waiting for getByRole('button', { name: 'Control Center', exact: true })
    17 × locator resolved to <button class="status-right" aria-label="Control Center">…</button>
       - unexpected value "inactive"

```

```yaml
- button "Control Center": 76%
```

# Test source

```ts
  1  | import { expect, test, type Locator, type Page } from '@playwright/test';
  2  | 
  3  | // Each scenario traverses several lazy app modules on this low-worker Windows host.
  4  | test.setTimeout(60_000);
  5  | 
  6  | async function enter(page: Page) {
  7  |   await page.goto('./');
  8  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  9  | }
  10 | async function openApp(page: Page, name: string) {
  11 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  12 |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  13 |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  14 |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  15 | }
  16 | async function contrast(locator: Locator) {
  17 |   return locator.evaluate(element => {
  18 |     const channels = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
  19 |     const luminance = (color: string) => channels(color).map(value => {
  20 |       const c = value / 255;
  21 |       return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  22 |     }).reduce((total, value, index) => total + value * [0.2126, 0.7152, 0.0722][index], 0);
  23 |     const foreground = getComputedStyle(element).color;
  24 |     let ancestor: Element | null = element;
  25 |     let background = 'rgb(255, 255, 255)';
  26 |     while (ancestor) {
  27 |       const color = getComputedStyle(ancestor).backgroundColor;
  28 |       if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') { background = color; break; }
  29 |       ancestor = ancestor.parentElement;
  30 |     }
  31 |     const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  32 |     return { foreground, background, ratio: (values[0] + 0.05) / (values[1] + 0.05) };
  33 |   });
  34 | }
  35 | 
  36 | test('modal keyboard scope wraps, returns focus and excludes suspended apps', async ({ page }) => {
  37 |   await enter(page);
  38 |   await openApp(page, 'Notes');
  39 |   await openApp(page, 'Messages');
  40 |   await expect(page.locator('.app-notes')).toHaveAttribute('inert', '');
  41 |   const trigger = page.getByRole('button', { name: 'Control Center', exact: true });
  42 |   await trigger.click();
  43 |   const dialog = page.getByRole('dialog', { name: 'Control Center', exact: true });
  44 |   const controls = dialog.locator('button:visible:not(:disabled),input:visible:not(:disabled)');
  45 |   await expect(controls.first()).toBeFocused();
  46 |   await page.keyboard.press('Shift+Tab');
  47 |   await expect(controls.last()).toBeFocused();
  48 |   await page.keyboard.press('Tab');
  49 |   await expect(controls.first()).toBeFocused();
  50 |   await page.keyboard.press('Escape');
  51 |   await expect(dialog).toHaveCount(0);
> 52 |   await expect(trigger).toBeFocused();
     |                         ^ Error: expect(locator).toBeFocused() failed
  53 |   for (let index = 0; index < 16; index++) {
  54 |     await page.keyboard.press('Tab');
  55 |     expect(await page.evaluate(() => !!document.activeElement?.closest('[inert],[hidden],[aria-hidden="true"]'))).toBe(false);
  56 |   }
  57 | });
  58 | 
  59 | test('dark incoming messages, recording titles and mail body meet normal text contrast', async ({ page }) => {
  60 |   await enter(page);
  61 |   await openApp(page, 'Settings');
  62 |   await page.locator('.app-settings').getByRole('button', { name: /Appearance/ }).click();
  63 |   await page.getByRole('button', { name: 'Dark', exact: true }).click();
  64 |   await openApp(page, 'Messages');
  65 |   await page.locator('.conversation-row').first().click();
  66 |   expect((await contrast(page.locator('.app-messages .message-row:not(.mine) .bubble').first())).ratio).toBeGreaterThanOrEqual(4.5);
  67 |   await openApp(page, 'Voice Memos');
  68 |   expect((await contrast(page.locator('.app-voice-memos .memo-row b').first())).ratio).toBeGreaterThanOrEqual(4.5);
  69 |   await openApp(page, 'Mail');
  70 |   await page.locator('.app-mail .mail-row').filter({ hasText: 'Updated seminar room' }).click();
  71 |   expect((await contrast(page.locator('.app-mail .mail-body').first())).ratio).toBeGreaterThanOrEqual(4.5);
  72 | });
  73 | 
  74 | test('reduced motion and responsive 200 percent zoom equivalent retain working controls', async ({ page }) => {
  75 |   // Half of 1366x768 is a responsive 200% zoom equivalent, not a physical-device claim.
  76 |   await page.setViewportSize({ width: 683, height: 384 });
  77 |   await page.emulateMedia({ reducedMotion: 'reduce' });
  78 |   await enter(page);
  79 |   const dockMessages = page.locator('.dock').getByRole('button', { name: 'Messages', exact: true });
  80 |   await dockMessages.scrollIntoViewIfNeeded();
  81 |   await dockMessages.click();
  82 |   await expect(page.locator('.app-messages')).toBeVisible();
  83 |   await openApp(page, 'Calculator');
  84 |   const keys = page.locator('.app-calculator .calc-keys');
  85 |   for (const name of ['7', '×', '8', '=']) await keys.getByRole('button', { name, exact: true }).click();
  86 |   await expect(page.locator('.app-calculator .calc-display b')).toHaveText('56');
  87 |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  88 |   await expect(page.getByRole('dialog', { name: 'Help', exact: true })).toBeVisible();
  89 |   expect(await page.locator('.help-overlay').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  90 |   expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  91 | });
  92 | 
```