# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-accessibility.spec.ts >> reduced motion and responsive 200 percent zoom equivalent retain working controls
- Location: e2e\phase15-accessibility.spec.ts:71:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'Help and game controls', exact: true })
Expected: visible
Timeout: 7000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog', { name: 'Help and game controls', exact: true }) with timeout 7000ms
  - waiting for getByRole('dialog', { name: 'Help and game controls', exact: true })

```

```yaml
- main:
  - button "Notifications": 10:42
  - button "Control Center": 76%
  - dialog "Help":
    - heading "Phone controls & Help" [level=2]
    - button "Close"
    - paragraph: Qamar is a fictional phone. People, messages and calls are simulated locally. No real contacts, accounts, microphone, camera or location are accessed. Never enter real passwords.
    - button "Export save (contains spoilers)"
    - text: Import local save
    - button "Import save file"
    - button "Toggle immersive mode"
    - button "Reset demo phone"
    - button "Exit phone"
    - heading "Gestures & keyboard" [level=3]
    - paragraph: "Home: swipe up from the bottom or press Home. Recent apps: swipe up and hold or use the dots beside the home bar. Notifications: top left / Alt+N. Control Center: top right / Alt+C. Help: Alt+H. Escape closes the topmost view."
    - heading "Time & local storage" [level=3]
    - paragraph: Time advances while this page is open, including background tabs. It pauses after closing. Alarms do not run when the website is closed. Browser storage may be evicted; export important changes.
    - paragraph: "Save status: Saved locally"
    - heading "Offline & updates" [level=3]
    - status: Ready for offline use · 97/97
    - button "Check / retry preparation"
```

# Test source

```ts
  1  | import { expect, test, type Locator, type Page } from '@playwright/test';
  2  | 
  3  | async function enter(page: Page) {
  4  |   await page.goto('./');
  5  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  6  | }
  7  | async function openApp(page: Page, name: string) {
  8  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  9  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  10 |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  11 |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  12 | }
  13 | async function contrast(locator: Locator) {
  14 |   return locator.evaluate(element => {
  15 |     const channels = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
  16 |     const luminance = (color: string) => channels(color).map(value => {
  17 |       const c = value / 255;
  18 |       return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  19 |     }).reduce((total, value, index) => total + value * [0.2126, 0.7152, 0.0722][index], 0);
  20 |     const foreground = getComputedStyle(element).color;
  21 |     let ancestor: Element | null = element;
  22 |     let background = 'rgb(255, 255, 255)';
  23 |     while (ancestor) {
  24 |       const color = getComputedStyle(ancestor).backgroundColor;
  25 |       if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') { background = color; break; }
  26 |       ancestor = ancestor.parentElement;
  27 |     }
  28 |     const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  29 |     return { foreground, background, ratio: (values[0] + 0.05) / (values[1] + 0.05) };
  30 |   });
  31 | }
  32 | 
  33 | test('modal keyboard scope wraps, returns focus and excludes suspended apps', async ({ page }) => {
  34 |   await enter(page);
  35 |   await openApp(page, 'Notes');
  36 |   await openApp(page, 'Messages');
  37 |   await expect(page.locator('.app-notes')).toHaveAttribute('inert', '');
  38 |   const trigger = page.getByRole('button', { name: 'Open Control Center', exact: true });
  39 |   await trigger.click();
  40 |   const dialog = page.getByRole('dialog', { name: 'Control Center', exact: true });
  41 |   const controls = dialog.locator('button:visible:not(:disabled),input:visible:not(:disabled)');
  42 |   await expect(controls.first()).toBeFocused();
  43 |   await page.keyboard.press('Shift+Tab');
  44 |   await expect(controls.last()).toBeFocused();
  45 |   await page.keyboard.press('Tab');
  46 |   await expect(controls.first()).toBeFocused();
  47 |   await page.keyboard.press('Escape');
  48 |   await expect(dialog).toHaveCount(0);
  49 |   await expect(trigger).toBeFocused();
  50 |   for (let index = 0; index < 16; index++) {
  51 |     await page.keyboard.press('Tab');
  52 |     expect(await page.evaluate(() => !!document.activeElement?.closest('[inert],[hidden],[aria-hidden="true"]'))).toBe(false);
  53 |   }
  54 | });
  55 | 
  56 | test('dark incoming messages, recording titles and mail body meet normal text contrast', async ({ page }) => {
  57 |   await enter(page);
  58 |   await openApp(page, 'Settings');
  59 |   await page.locator('.app-settings').getByRole('button', { name: /Appearance/ }).click();
  60 |   await page.getByRole('button', { name: 'Dark', exact: true }).click();
  61 |   await openApp(page, 'Messages');
  62 |   await page.locator('.conversation-row').first().click();
  63 |   expect((await contrast(page.locator('.app-messages .message-row:not(.mine) .bubble').first())).ratio).toBeGreaterThanOrEqual(4.5);
  64 |   await openApp(page, 'Voice Memos');
  65 |   expect((await contrast(page.locator('.app-voice-memos .memo-row b').first())).ratio).toBeGreaterThanOrEqual(4.5);
  66 |   await openApp(page, 'Mail');
  67 |   await page.locator('.app-mail .mail-row').filter({ hasText: 'Updated seminar room' }).click();
  68 |   expect((await contrast(page.locator('.app-mail .mail-body').first())).ratio).toBeGreaterThanOrEqual(4.5);
  69 | });
  70 | 
  71 | test('reduced motion and responsive 200 percent zoom equivalent retain working controls', async ({ page }) => {
  72 |   // Half of 1366x768 is a responsive 200% zoom equivalent, not a physical-device claim.
  73 |   await page.setViewportSize({ width: 683, height: 384 });
  74 |   await page.emulateMedia({ reducedMotion: 'reduce' });
  75 |   await enter(page);
  76 |   const dockMessages = page.locator('.dock').getByRole('button', { name: 'Messages', exact: true });
  77 |   await dockMessages.scrollIntoViewIfNeeded();
  78 |   await dockMessages.click();
  79 |   await expect(page.locator('.app-messages')).toBeVisible();
  80 |   await openApp(page, 'Calculator');
  81 |   const keys = page.locator('.app-calculator .calc-keys');
  82 |   for (const name of ['7', '×', '8', '=']) await keys.getByRole('button', { name, exact: true }).click();
  83 |   await expect(page.locator('.app-calculator .calc-display b')).toHaveText('56');
  84 |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
> 85 |   await expect(page.getByRole('dialog', { name: 'Help and game controls', exact: true })).toBeVisible();
     |                                                                                           ^ Error: expect(locator).toBeVisible() failed
  86 |   expect(await page.locator('.help-overlay').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  87 |   expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  88 | });
  89 | 
```