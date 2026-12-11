# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-creative.spec.ts >> Voice detail date, elapsed time and back link stay legible in both themes
- Location: e2e\phase15-creative.spec.ts:122:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.evaluate: Test timeout of 60000ms exceeded.
Call log:
  - waiting for locator('.voice-hero .voice-date')

```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e21]: 76%
  - generic [ref=e23]:
    - heading "Voice Memos" [level=1] [ref=e25]
    - generic [ref=e27]:
      - textbox "Search recordings" [ref=e32]
      - generic [ref=e33]:
        - button "English synthetic sample · Grocery ideas 15/04/2025 0:09" [ref=e34] [cursor=pointer]:
          - generic [ref=e37]:
            - generic [ref=e38]: English synthetic sample · Grocery ideas
            - generic [ref=e39]: 15/04/2025
          - time [ref=e40]: 0:09
        - button "English synthetic sample · Project intro take 2 14/04/2025 0:10" [ref=e43] [cursor=pointer]:
          - generic [ref=e46]:
            - generic [ref=e47]: English synthetic sample · Project intro take 2
            - generic [ref=e48]: 14/04/2025
          - time [ref=e49]: 0:10
        - button "English synthetic sample · Voice note from Sara 13/04/2025 0:09" [ref=e52] [cursor=pointer]:
          - generic [ref=e55]:
            - generic [ref=e56]: English synthetic sample · Voice note from Sara
            - generic [ref=e57]: 13/04/2025
          - time [ref=e58]: 0:09
        - button "English synthetic sample · Reminder for Thursday 12/04/2025 0:10" [ref=e61] [cursor=pointer]:
          - generic [ref=e64]:
            - generic [ref=e65]: English synthetic sample · Reminder for Thursday
            - generic [ref=e66]: 12/04/2025
          - time [ref=e67]: 0:10
        - button "English synthetic sample · Song idea 11/04/2025 0:11" [ref=e70] [cursor=pointer]:
          - generic [ref=e73]:
            - generic [ref=e74]: English synthetic sample · Song idea
            - generic [ref=e75]: 11/04/2025
          - time [ref=e76]: 0:11
  - navigation "Phone navigation" [ref=e79]:
    - button "Go home" [ref=e80] [cursor=pointer]
    - button "Open app switcher" [ref=e81] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e82] [cursor=pointer]
    - button "Help and game controls" [ref=e83] [cursor=pointer]
```

# Test source

```ts
  32  |   await post.getByRole('button', { name: 'View comments', exact: true }).click();
  33  |   await expect(page.locator('.midan-comments-page')).toBeVisible();
  34  |   await verifyImageAndActions();
  35  |   await post.getByRole('button', { name: "Open Maya Hassan's profile", exact: true }).click();
  36  |   await expect(page.locator('.midan-profile-view')).toBeVisible();
  37  |   await verifyImageAndActions();
  38  | });
  39  | 
  40  | test('Photos layout survives reload and keeps selection, albums and restoration available at 320px', async ({ page }) => {
  41  |   await page.setViewportSize({ width: 320, height: 568 });
  42  |   await page.goto('./');
  43  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  44  |   await openApp(page, 'Photos');
  45  |   const app = page.locator('.app-photos');
  46  |   await expect(app.locator('.photo-grid > button').first()).toBeVisible();
  47  |   const count = await app.locator('.photo-grid > button').count();
  48  |   await app.getByRole('button', { name: 'By day', exact: true }).click();
  49  |   await page.reload();
  50  |   await expect(app.getByRole('button', { name: 'By day', exact: true })).toHaveAttribute('aria-pressed', 'true');
  51  |   await expect(app.locator('.photo-grid > button')).toHaveCount(count);
  52  |   await app.getByRole('button', { name: 'Grid', exact: true }).click();
  53  |   await app.getByRole('button', { name: 'Select', exact: true }).click();
  54  |   await app.locator('.photo-grid > button').first().click();
  55  |   await app.getByRole('button', { name: 'Delete selected', exact: true }).click();
  56  |   await expect(app.locator('.photo-grid > button')).toHaveCount(count - 1);
  57  |   await app.getByRole('button', { name: 'Done', exact: true }).click();
  58  |   await app.getByRole('button', { name: 'Albums', exact: true }).click();
  59  |   await app.getByRole('button', { name: /Recently deleted/ }).click();
  60  |   await app.locator('.photo-grid > button').first().click();
  61  |   await app.getByRole('button', { name: 'Restore photo', exact: true }).click();
  62  |   await app.getByRole('button', { name: 'Library', exact: true }).click();
  63  |   await expect(app.locator('.photo-grid > button')).toHaveCount(count);
  64  |   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  65  | });
  66  | 
  67  | test('Maps search, keyboard pan and zoom persist without remote tiles or location requests', async ({ page }) => {
  68  |   const remoteRequests: string[] = [];
  69  |   const permissions: string[] = [];
  70  |   await page.goto('./');
  71  |   const origin = new URL(page.url()).origin;
  72  |   page.on('request', request => { if (!request.url().startsWith('data:') && !request.url().startsWith('blob:') && new URL(request.url()).origin !== origin) remoteRequests.push(request.url()); });
  73  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  74  |   await page.exposeFunction('recordLocationRequest', (method: string) => permissions.push(method));
  75  |   await page.evaluate(() => {
  76  |     for (const method of ['getCurrentPosition', 'watchPosition'] as const) navigator.geolocation[method] = (() => { void (window as unknown as { recordLocationRequest: (name: string) => Promise<void> }).recordLocationRequest(method); return 0; }) as Geolocation[typeof method];
  77  |   });
  78  |   await openApp(page, 'Maps');
  79  |   const map = page.getByRole('region', { name: 'Campus district map. Drag or use arrow keys to pan.', exact: true });
  80  |   const art = page.locator('.district-map-art');
  81  |   await expect(map).toBeVisible();
  82  |   const initial = await art.getAttribute('style');
  83  |   await map.focus(); await page.keyboard.press('ArrowRight');
  84  |   await expect(art).not.toHaveAttribute('style', initial!);
  85  |   await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  86  |   const moved = await art.getAttribute('style');
  87  |   await page.reload();
  88  |   await expect(art).toHaveAttribute('style', moved!);
  89  |   await page.getByRole('textbox', { name: 'Search places', exact: true }).fill('BEAN');
  90  |   await expect(page.locator('.map-place-row')).toHaveCount(1);
  91  |   await page.locator('.map-place-row').click();
  92  |   await expect(page.locator('.district-sheet h2')).toHaveText('Bean & Brick');
  93  |   await page.locator('.route-choice').first().click();
  94  |   await expect(page.locator('.district-route')).toBeVisible();
  95  |   await expect(page.locator('.district-route-summary')).toContainText('25 min');
  96  |   expect(remoteRequests).toEqual([]);
  97  |   expect(permissions).toEqual([]);
  98  | });
  99  | 
  100 | test('Browser has touch-sized controls and distinct local templates with working history', async ({ page }) => {
  101 |   await page.setViewportSize({ width: 320, height: 568 });
  102 |   await page.goto('./');
  103 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  104 |   await openApp(page, 'Browser');
  105 |   const address = page.getByRole('textbox', { name: 'Address or fictional search', exact: true });
  106 |   for (const [layout, url] of [['campus', 'campus.example/department/notices'], ['cafe', 'beanandbrick.example/menu'], ['news', 'district.example/community/book-swap'], ['transit', 'dayra.example/campus-route'], ['forum', 'students.example/topics/transit-seminar']]) {
  107 |     await address.fill(url); await address.press('Enter');
  108 |     await expect(page.locator(`.fictional-page.site-${layout}`)).toBeVisible();
  109 |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  110 |   }
  111 |   for (const control of await page.locator('.browser-toolbar button,.address-bar button').all()) {
  112 |     const bounds = await control.boundingBox();
  113 |     expect(bounds!.width).toBeGreaterThanOrEqual(44);
  114 |     expect(bounds!.height).toBeGreaterThanOrEqual(44);
  115 |   }
  116 |   await page.getByRole('button', { name: 'Back in browser', exact: true }).click();
  117 |   await expect(page.locator('.fictional-page.site-transit')).toBeVisible();
  118 |   await page.getByRole('button', { name: 'Forward', exact: true }).click();
  119 |   await expect(page.locator('.fictional-page.site-forum')).toBeVisible();
  120 | });
  121 | 
  122 | test('Voice detail date, elapsed time and back link stay legible in both themes', async ({ page }) => {
  123 |   await page.goto('./');
  124 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  125 |   for (const theme of ['Light', 'Dark']) {
  126 |     await openApp(page, 'Settings');
  127 |     if (!await page.getByRole('button', { name: theme, exact: true }).count()) await page.locator('.app-settings').getByRole('button', { name: /Appearance/ }).click();
  128 |     await page.getByRole('button', { name: theme, exact: true }).click();
  129 |     await openApp(page, 'Voice Memos');
  130 |     if (await page.locator('.memo-row').count()) await page.locator('.memo-row').first().click();
  131 |     for (const selector of ['.voice-date', '.voice-time', '.inline-back']) {
> 132 |       const ratio = await page.locator(`.voice-hero ${selector}`).evaluate(element => {
      |                                                                   ^ Error: locator.evaluate: Test timeout of 60000ms exceeded.
  133 |         const luminance = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => { const c = value / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((total, value, index) => total + value * [.2126, .7152, .0722][index], 0);
  134 |         const a = luminance(getComputedStyle(element).color), b = luminance(getComputedStyle(element.closest('.voice-hero')!).backgroundColor);
  135 |         return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  136 |       });
  137 |       expect(ratio, `${theme}: ${selector}`).toBeGreaterThanOrEqual(4.5);
  138 |     }
  139 |   }
  140 | });
  141 | 
```