# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-creative.spec.ts >> Browser has touch-sized controls and distinct local templates with working history
- Location: e2e\phase15-creative.spec.ts:100:1

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320
Received:    1366
```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "Notifications" [ref=e6] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e7] [cursor=pointer]:
      - generic [ref=e19]: 76%
  - generic [ref=e21]:
    - heading "Browser" [level=1] [ref=e23]
    - generic [ref=e25]:
      - generic [ref=e26]:
        - textbox "Address or fictional search" [active] [ref=e32]:
          - /placeholder: Search or enter address
          - text: campus.example/department/notices
        - button "Go" [ref=e33] [cursor=pointer]
      - navigation "Browser controls" [ref=e36]:
        - button "Back in browser" [ref=e37] [cursor=pointer]
        - button "Forward" [disabled] [ref=e41]
        - button "Bookmarks" [ref=e45] [cursor=pointer]
        - button "History" [ref=e46] [cursor=pointer]
        - button "1 Tabs" [ref=e47] [cursor=pointer]
      - article [ref=e48]:
        - generic [ref=e49]:
          - generic [ref=e50]: campus.example
          - button "Bookmark page" [ref=e57] [cursor=pointer]
        - generic [ref=e60]:
          - text: DEPARTMENT BULLETIN
          - heading "Nour Institute · Department bulletin" [level=2] [ref=e61]
          - paragraph [ref=e62]: Thursday seminar room updated to B204.
          - paragraph [ref=e63]: Student department bulletin ·15 April 2025
        - generic [ref=e64]:
          - generic [ref=e65]:
            - heading "Transit seminar" [level=3] [ref=e66]
            - paragraph [ref=e67]: Thursday 17 April 11:00–12:30. Room B204 replaces A102. Bring final slides and survey charts.
          - generic [ref=e68]:
            - heading "Library" [level=3] [ref=e69]
            - paragraph [ref=e70]: Friday opening10:00–14:00; normal weekday hours09:00–18:00.
        - navigation "Related pages and places" [ref=e71]:
          - button "Room notice" [ref=e72] [cursor=pointer]
          - button "Campus map" [ref=e80] [cursor=pointer]
          - button "Student discussion" [ref=e85] [cursor=pointer]
  - navigation "Phone navigation" [ref=e90]:
    - button "Go home" [ref=e91] [cursor=pointer]
    - button "Open app switcher" [ref=e92] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e93] [cursor=pointer]
    - button "Help and game controls" [ref=e97] [cursor=pointer]
```

# Test source

```ts
  9   |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  10  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  11  | }
  12  | 
  13  | test('Midan preserves complete images and usable actions in feed, comments and profile', async ({ page }) => {
  14  |   await page.setViewportSize({ width: 320, height: 568 });
  15  |   await page.goto('./');
  16  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  17  |   await openApp(page, 'Midan');
  18  |   const post = page.locator('[data-social-post="post-2"]');
  19  |   const verifyImageAndActions = async () => {
  20  |     const image = post.locator('.midan-post-image');
  21  |     await image.scrollIntoViewIfNeeded();
  22  |     await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  23  |     expect(await image.evaluate(element => getComputedStyle(element).objectFit)).toBe('contain');
  24  |     for (const action of await post.locator('.midan-actions > button').all()) {
  25  |       const bounds = await action.boundingBox();
  26  |       expect(bounds!.width).toBeGreaterThanOrEqual(44);
  27  |       expect(bounds!.height).toBeGreaterThanOrEqual(44);
  28  |     }
  29  |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  30  |   };
  31  |   await verifyImageAndActions();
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
> 109 |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      |                                                                             ^ Error: expect(received).toBeLessThanOrEqual(expected)
  110 |   }
  111 |   await expect(page.locator('.screen')).toHaveAttribute('data-motion-count', '0');
  112 |   for (const control of await page.locator('.browser-toolbar button,.address-bar button').all()) {
  113 |     const bounds = await control.boundingBox();
  114 |     expect(bounds).not.toBeNull();
  115 |     // Layout size is exact; WebKit's transformed client rect can differ by a float ULP.
  116 |     const size = await control.evaluate(element => ({ width: (element as HTMLElement).offsetWidth, height: (element as HTMLElement).offsetHeight }));
  117 |     expect(size.width).toBeGreaterThanOrEqual(44);
  118 |     expect(size.height).toBeGreaterThanOrEqual(44);
  119 |     expect(bounds!.width).toBeGreaterThanOrEqual(44 - 0.0001);
  120 |     expect(bounds!.height).toBeGreaterThanOrEqual(44 - 0.0001);
  121 |   }
  122 |   await page.getByRole('button', { name: 'Back in browser', exact: true }).click();
  123 |   await expect(page.locator('.fictional-page.site-transit')).toBeVisible();
  124 |   await page.getByRole('button', { name: 'Forward', exact: true }).click();
  125 |   await expect(page.locator('.fictional-page.site-forum')).toBeVisible();
  126 | });
  127 | 
  128 | test('Voice detail date, elapsed time and back link stay legible in both themes', async ({ page }) => {
  129 |   await page.goto('./');
  130 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  131 |   for (const theme of ['Light', 'Dark']) {
  132 |     await openApp(page, 'Settings');
  133 |     if (!await page.getByRole('button', { name: theme, exact: true }).count()) await page.locator('.app-settings').getByRole('button', { name: /Appearance/ }).click();
  134 |     await page.getByRole('button', { name: theme, exact: true }).click();
  135 |     await openApp(page, 'Voice Memos');
  136 |     await expect(page.locator('.qamar-voice')).toBeVisible();
  137 |     if (await page.locator('.memo-row').count()) await page.locator('.memo-row').first().click();
  138 |     for (const selector of ['.voice-date', '.voice-time', '.inline-back']) {
  139 |       const ratio = await page.locator(`.voice-hero ${selector}`).evaluate(element => {
  140 |         const luminance = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => { const c = value / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((total, value, index) => total + value * [.2126, .7152, .0722][index], 0);
  141 |         const a = luminance(getComputedStyle(element).color), b = luminance(getComputedStyle(element.closest('.voice-hero')!).backgroundColor);
  142 |         return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  143 |       });
  144 |       expect(ratio, `${theme}: ${selector}`).toBeGreaterThanOrEqual(4.5);
  145 |     }
  146 |   }
  147 | });
  148 | 
```