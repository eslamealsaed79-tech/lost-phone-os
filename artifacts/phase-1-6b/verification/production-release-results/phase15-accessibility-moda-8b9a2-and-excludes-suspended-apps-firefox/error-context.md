# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-accessibility.spec.ts >> modal keyboard scope wraps, returns focus and excludes suspended apps
- Location: e2e\phase15-accessibility.spec.ts:36:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('dialog', { name: 'Control Center', exact: true })
Expected: 0
Received: 1
Timeout:  7000ms

Call log:
  - Expect "toHaveCount" getByRole('dialog', { name: 'Control Center', exact: true }) with timeout 7000ms
  - waiting for getByRole('dialog', { name: 'Control Center', exact: true })
    15 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "Notifications" [ref=e6] [cursor=pointer]
    - button "Control Center" [ref=e10] [cursor=pointer]
  - generic [ref=e22]:
    - heading [level=1] [ref=e24]: Messages
    - generic [ref=e26]:
      - generic [ref=e27]:
        - textbox [ref=e32]:
          - /placeholder: Search messages
        - button [ref=e33] [cursor=pointer]
      - generic [ref=e37]:
        - generic [ref=e38]: Messages
        - button [ref=e39] [cursor=pointer]:
          - generic [ref=e40]: SH
          - generic [ref=e41]:
            - generic [ref=e42]: ⌖ Sara Hassan
            - generic [ref=e43]: هكلمك بعد ما اخلص
          - generic [ref=e44]:
            - time [ref=e45]: 09:43
            - generic [ref=e46]: "2"
        - button [ref=e49] [cursor=pointer]:
          - generic [ref=e50]: OK
          - generic [ref=e51]:
            - generic [ref=e52]: ⌖ Omar Khaled
            - generic [ref=e53]: داخل سكشن، مش هعرف أرد قبل الضهر
          - time [ref=e55]: 09:01
        - button [ref=e58] [cursor=pointer]:
          - generic [ref=e59]: ◎
          - generic [ref=e60]:
            - generic [ref=e61]: Transit project 🚇
            - generic [ref=e62]: الجراف واضح، بس كبروا العنوان سنة
          - generic [ref=e63]:
            - time [ref=e64]: 09:19
            - generic [ref=e65]: "2"
        - button [ref=e68] [cursor=pointer]:
          - generic [ref=e69]: م
          - generic [ref=e70]:
            - generic [ref=e71]: Mama
            - generic [ref=e72]: حاضر والله، عملت توست
          - time [ref=e74]: 08:41
        - button [ref=e77] [cursor=pointer]:
          - generic [ref=e78]: SF
          - generic [ref=e79]:
            - generic [ref=e80]: Salma Fathy
            - generic [ref=e81]: متفقة، هثبت الأزرق
          - time [ref=e83]: 15 Apr
        - button [ref=e86] [cursor=pointer]:
          - generic [ref=e87]: MA
          - generic [ref=e88]:
            - generic [ref=e89]: Mariam Adel
            - generic [ref=e90]: بصي على الجراف الأخير وقوليلي واضح ولا لأ
          - time [ref=e92]: 15 Apr
        - button [ref=e95] [cursor=pointer]:
          - generic [ref=e96]: KM
          - generic [ref=e97]:
            - generic [ref=e98]: Kareem Mostafa
            - generic [ref=e99]: Got it, Sunday works.
          - time [ref=e101]: 15 Apr
        - button [ref=e104] [cursor=pointer]:
          - generic [ref=e105]: NS
          - generic [ref=e106]:
            - generic [ref=e107]: Nada Samir
            - generic [ref=e108]: كويس بس محتاجة يوم ٤٨ ساعة
          - time [ref=e110]: 15 Apr
        - button [ref=e113] [cursor=pointer]:
          - generic [ref=e114]: LM
          - generic [ref=e115]:
            - generic [ref=e116]: Laila Magdy
            - generic [ref=e117]: خلاص هسألك في الصيف
          - time [ref=e119]: 12 Apr
        - button [ref=e122] [cursor=pointer]:
          - generic [ref=e123]: ب
          - generic [ref=e124]:
            - generic [ref=e125]: Baba
            - generic [ref=e126]: يارب ❤️
          - time [ref=e128]: 12 Apr
        - button [ref=e131] [cursor=pointer]:
          - generic [ref=e132]: YN
          - generic [ref=e133]:
            - generic [ref=e134]: Youssef Nabil
            - generic [ref=e135]: أول ما أخلص هجيبهولك، شكرا بجد
          - time [ref=e137]: 11 Apr
  - dialog "Control Center" [ref=e140]:
    - generic [ref=e141]:
      - heading "Control Center" [level=2] [ref=e142]
      - button "Close" [active] [ref=e143] [cursor=pointer]
    - generic [ref=e147]:
      - generic [ref=e148]:
        - generic [ref=e149]:
          - button "Wi-Fi" [pressed] [ref=e150] [cursor=pointer]
          - button "Bluetooth" [pressed] [ref=e157] [cursor=pointer]
          - button "Airplane mode" [ref=e161] [cursor=pointer]
          - button "Rotation lock" [pressed] [ref=e165] [cursor=pointer]
        - generic [ref=e170]:
          - strong [ref=e175]: English synthetic sample · Grocery ideas
          - generic [ref=e176]: 0:00 / 0:10
          - button "Play current media" [ref=e177] [cursor=pointer]
        - button "Do Not Disturb" [ref=e180] [cursor=pointer]:
          - generic [ref=e183]: Focus
          - generic [ref=e184]: "Off"
        - button "Flashlight" [ref=e185] [cursor=pointer]:
          - generic [ref=e189]: "Off"
      - generic [ref=e190]:
        - generic [ref=e191]:
          - slider "Brightness" [ref=e202]: "0.92"
          - status [ref=e203]: 92%
        - generic [ref=e204]:
          - slider "Volume" [ref=e209]: "0.65"
          - status [ref=e210]: 65%
      - generic [ref=e211]:
        - button "Dark mode" [ref=e212] [cursor=pointer]
        - button "Lock device" [ref=e215] [cursor=pointer]
        - button "Calculator" [ref=e219] [cursor=pointer]
        - button "Voice Memos" [ref=e231] [cursor=pointer]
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
> 51 |   await expect(dialog).toHaveCount(0);
     |                        ^ Error: expect(locator).toHaveCount(expected) failed
  52 |   await expect(trigger).toBeFocused();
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