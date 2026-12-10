# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-accessibility.spec.ts >> modal keyboard scope wraps, returns focus and excludes suspended apps
- Location: e2e\phase15-accessibility.spec.ts:33:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Open Control Center', exact: true })

```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e18]:
    - heading "Messages" [level=1] [ref=e20]
    - generic [ref=e22]:
      - generic [ref=e23]:
        - textbox "Search messages" [ref=e28]
        - button "New conversation" [ref=e29] [cursor=pointer]
      - generic [ref=e31]:
        - generic [ref=e32]: Messages
        - button "SH ⌖ Sara Hassan هكلمك بعد ما اخلص 09:43 2" [ref=e33] [cursor=pointer]:
          - generic [ref=e34]: SH
          - generic [ref=e35]:
            - generic [ref=e36]: ⌖ Sara Hassan
            - generic [ref=e37]: هكلمك بعد ما اخلص
          - generic [ref=e38]:
            - time [ref=e39]: 09:43
            - generic [ref=e40]: "2"
        - button "OK ⌖ Omar Khaled داخل سكشن، مش هعرف أرد قبل الضهر 09:01" [ref=e43] [cursor=pointer]:
          - generic [ref=e44]: OK
          - generic [ref=e45]:
            - generic [ref=e46]: ⌖ Omar Khaled
            - generic [ref=e47]: داخل سكشن، مش هعرف أرد قبل الضهر
          - time [ref=e49]: 09:01
        - button "◎ Transit project 🚇 الجراف واضح، بس كبروا العنوان سنة 09:19 2" [ref=e52] [cursor=pointer]:
          - generic [ref=e53]: ◎
          - generic [ref=e54]:
            - generic [ref=e55]: Transit project 🚇
            - generic [ref=e56]: الجراف واضح، بس كبروا العنوان سنة
          - generic [ref=e57]:
            - time [ref=e58]: 09:19
            - generic [ref=e59]: "2"
        - button "م Mama حاضر والله، عملت توست 08:41" [ref=e62] [cursor=pointer]:
          - generic [ref=e63]: م
          - generic [ref=e64]:
            - generic [ref=e65]: Mama
            - generic [ref=e66]: حاضر والله، عملت توست
          - time [ref=e68]: 08:41
        - button "SF Salma Fathy متفقة، هثبت الأزرق 15 Apr" [ref=e71] [cursor=pointer]:
          - generic [ref=e72]: SF
          - generic [ref=e73]:
            - generic [ref=e74]: Salma Fathy
            - generic [ref=e75]: متفقة، هثبت الأزرق
          - time [ref=e77]: 15 Apr
        - button "MA Mariam Adel بصي على الجراف الأخير وقوليلي واضح ولا لأ 15 Apr" [ref=e80] [cursor=pointer]:
          - generic [ref=e81]: MA
          - generic [ref=e82]:
            - generic [ref=e83]: Mariam Adel
            - generic [ref=e84]: بصي على الجراف الأخير وقوليلي واضح ولا لأ
          - time [ref=e86]: 15 Apr
        - button "KM Kareem Mostafa Got it, Sunday works. 15 Apr" [ref=e89] [cursor=pointer]:
          - generic [ref=e90]: KM
          - generic [ref=e91]:
            - generic [ref=e92]: Kareem Mostafa
            - generic [ref=e93]: Got it, Sunday works.
          - time [ref=e95]: 15 Apr
        - button "NS Nada Samir كويس بس محتاجة يوم ٤٨ ساعة 15 Apr" [ref=e98] [cursor=pointer]:
          - generic [ref=e99]: NS
          - generic [ref=e100]:
            - generic [ref=e101]: Nada Samir
            - generic [ref=e102]: كويس بس محتاجة يوم ٤٨ ساعة
          - time [ref=e104]: 15 Apr
        - button "LM Laila Magdy خلاص هسألك في الصيف 12 Apr" [ref=e107] [cursor=pointer]:
          - generic [ref=e108]: LM
          - generic [ref=e109]:
            - generic [ref=e110]: Laila Magdy
            - generic [ref=e111]: خلاص هسألك في الصيف
          - time [ref=e113]: 12 Apr
        - button "ب Baba يارب ❤️ 12 Apr" [ref=e116] [cursor=pointer]:
          - generic [ref=e117]: ب
          - generic [ref=e118]:
            - generic [ref=e119]: Baba
            - generic [ref=e120]: يارب ❤️
          - time [ref=e122]: 12 Apr
        - button "YN Youssef Nabil أول ما أخلص هجيبهولك، شكرا بجد 11 Apr" [ref=e125] [cursor=pointer]:
          - generic [ref=e126]: YN
          - generic [ref=e127]:
            - generic [ref=e128]: Youssef Nabil
            - generic [ref=e129]: أول ما أخلص هجيبهولك، شكرا بجد
          - time [ref=e131]: 11 Apr
  - navigation "Phone navigation" [ref=e134]:
    - button "Go home" [ref=e135] [cursor=pointer]
    - button "Open app switcher" [ref=e136] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e137] [cursor=pointer]
    - button "Help and game controls" [ref=e138] [cursor=pointer]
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
> 39 |   await trigger.click();
     |                 ^ Error: locator.click: Test timeout of 30000ms exceeded.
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
  85 |   await expect(page.getByRole('dialog', { name: 'Help and game controls', exact: true })).toBeVisible();
  86 |   expect(await page.locator('.help-overlay').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  87 |   expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  88 | });
  89 | 
```