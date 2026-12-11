# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-creative.spec.ts >> Midan preserves complete images and usable actions in feed, comments and profile
- Location: e2e\phase15-creative.spec.ts:10:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.search-results').getByRole('button', { name: 'Midan', exact: true })
    - locator resolved to <button aria-label="Midan">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable

```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e18]:
    - button [ref=e19] [cursor=pointer]:
      - generic [ref=e20]: Apr Wed
      - strong [ref=e21]: "16"
      - generic [ref=e22]: Transit presentation
      - time [ref=e23]: "Next: Thu 11:00"
    - generic [ref=e24]:
      - button [ref=e25] [cursor=pointer]:
        - generic [ref=e31]: Notes
      - button [ref=e32] [cursor=pointer]:
        - generic [ref=e38]: Files
      - button [ref=e39] [cursor=pointer]:
        - generic [ref=e40]: "2"
        - generic [ref=e46]: Mail
      - button [ref=e47] [cursor=pointer]:
        - generic [ref=e54]: Midan
      - button [ref=e55] [cursor=pointer]:
        - generic [ref=e58]:
          - generic [ref=e59]: QAMAR
          - generic [ref=e60]: "16"
        - generic [ref=e61]: Calendar
      - button [ref=e62] [cursor=pointer]:
        - generic [ref=e70]: Maps
      - button [ref=e71] [cursor=pointer]:
        - generic [ref=e78]: Settings
      - button [ref=e79] [cursor=pointer]:
        - generic [ref=e85]: Contacts
    - button [ref=e86] [cursor=pointer]: Search
    - generic [ref=e90]:
      - button [ref=e91] [cursor=pointer]
      - button [ref=e92] [cursor=pointer]
    - generic [ref=e93]:
      - button [ref=e94] [cursor=pointer]
      - button [ref=e99] [cursor=pointer]:
        - generic [ref=e100]: "4"
      - button [ref=e106] [cursor=pointer]
      - button [ref=e113] [cursor=pointer]
  - dialog "Search" [ref=e126]:
    - generic [ref=e127]:
      - heading "Search" [level=2] [ref=e128]
      - button "Close" [ref=e129] [cursor=pointer]
    - textbox "Search phone" [active] [ref=e138]:
      - /placeholder: Apps, contacts, notes
      - text: Midan
    - generic [ref=e139]:
      - heading "Apps" [level=3] [ref=e140]
      - button "Midan" [ref=e141] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | async function openApp(page: Page, name: string) {
  4   |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  5   |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  6   |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
> 7   |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
      |                                                                                    ^ Error: locator.click: Test timeout of 30000ms exceeded.
  8   | }
  9   | 
  10  | test('Midan preserves complete images and usable actions in feed, comments and profile', async ({ page }) => {
  11  |   await page.setViewportSize({ width: 320, height: 568 });
  12  |   await page.goto('./');
  13  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  14  |   await openApp(page, 'Midan');
  15  |   const post = page.locator('[data-social-post="post-2"]');
  16  |   const verifyImageAndActions = async () => {
  17  |     const image = post.locator('.midan-post-image');
  18  |     await image.scrollIntoViewIfNeeded();
  19  |     await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  20  |     expect(await image.evaluate(element => getComputedStyle(element).objectFit)).toBe('contain');
  21  |     for (const action of await post.locator('.midan-actions > button').all()) {
  22  |       const bounds = await action.boundingBox();
  23  |       expect(bounds!.width).toBeGreaterThanOrEqual(44);
  24  |       expect(bounds!.height).toBeGreaterThanOrEqual(44);
  25  |     }
  26  |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  27  |   };
  28  |   await verifyImageAndActions();
  29  |   await post.getByRole('button', { name: 'View comments', exact: true }).click();
  30  |   await expect(page.locator('.midan-comments-page')).toBeVisible();
  31  |   await verifyImageAndActions();
  32  |   await post.getByRole('button', { name: "Open Maya Hassan's profile", exact: true }).click();
  33  |   await expect(page.locator('.midan-profile-view')).toBeVisible();
  34  |   await verifyImageAndActions();
  35  | });
  36  | 
  37  | test('Photos layout survives reload and keeps selection, albums and restoration available at 320px', async ({ page }) => {
  38  |   await page.setViewportSize({ width: 320, height: 568 });
  39  |   await page.goto('./');
  40  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  41  |   await openApp(page, 'Photos');
  42  |   const app = page.locator('.app-photos');
  43  |   await expect(app.locator('.photo-grid > button').first()).toBeVisible();
  44  |   const count = await app.locator('.photo-grid > button').count();
  45  |   await app.getByRole('button', { name: 'By day', exact: true }).click();
  46  |   await page.reload();
  47  |   await expect(app.getByRole('button', { name: 'By day', exact: true })).toHaveAttribute('aria-pressed', 'true');
  48  |   await expect(app.locator('.photo-grid > button')).toHaveCount(count);
  49  |   await app.getByRole('button', { name: 'Grid', exact: true }).click();
  50  |   await app.getByRole('button', { name: 'Select', exact: true }).click();
  51  |   await app.locator('.photo-grid > button').first().click();
  52  |   await app.getByRole('button', { name: 'Delete selected', exact: true }).click();
  53  |   await expect(app.locator('.photo-grid > button')).toHaveCount(count - 1);
  54  |   await app.getByRole('button', { name: 'Done', exact: true }).click();
  55  |   await app.getByRole('button', { name: 'Albums', exact: true }).click();
  56  |   await app.getByRole('button', { name: /Recently deleted/ }).click();
  57  |   await app.locator('.photo-grid > button').first().click();
  58  |   await app.getByRole('button', { name: 'Restore photo', exact: true }).click();
  59  |   await app.getByRole('button', { name: 'Library', exact: true }).click();
  60  |   await expect(app.locator('.photo-grid > button')).toHaveCount(count);
  61  |   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  62  | });
  63  | 
  64  | test('Maps search, keyboard pan and zoom persist without remote tiles or location requests', async ({ page }) => {
  65  |   const remoteRequests: string[] = [];
  66  |   const permissions: string[] = [];
  67  |   await page.goto('./');
  68  |   const origin = new URL(page.url()).origin;
  69  |   page.on('request', request => { if (!request.url().startsWith('data:') && !request.url().startsWith('blob:') && new URL(request.url()).origin !== origin) remoteRequests.push(request.url()); });
  70  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  71  |   await page.exposeFunction('recordLocationRequest', (method: string) => permissions.push(method));
  72  |   await page.evaluate(() => {
  73  |     for (const method of ['getCurrentPosition', 'watchPosition'] as const) navigator.geolocation[method] = (() => { void (window as unknown as { recordLocationRequest: (name: string) => Promise<void> }).recordLocationRequest(method); return 0; }) as Geolocation[typeof method];
  74  |   });
  75  |   await openApp(page, 'Maps');
  76  |   const map = page.getByRole('region', { name: 'Campus district map. Drag or use arrow keys to pan.', exact: true });
  77  |   const art = page.locator('.district-map-art');
  78  |   await expect(map).toBeVisible();
  79  |   const initial = await art.getAttribute('style');
  80  |   await map.focus(); await page.keyboard.press('ArrowRight');
  81  |   await expect(art).not.toHaveAttribute('style', initial!);
  82  |   await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  83  |   const moved = await art.getAttribute('style');
  84  |   await page.reload();
  85  |   await expect(art).toHaveAttribute('style', moved!);
  86  |   await page.getByRole('textbox', { name: 'Search places', exact: true }).fill('BEAN');
  87  |   await expect(page.locator('.map-place-row')).toHaveCount(1);
  88  |   await page.locator('.map-place-row').click();
  89  |   await expect(page.locator('.district-sheet h2')).toHaveText('Bean & Brick');
  90  |   await page.locator('.route-choice').first().click();
  91  |   await expect(page.locator('.district-route')).toBeVisible();
  92  |   await expect(page.locator('.district-route-summary')).toContainText('25 min');
  93  |   expect(remoteRequests).toEqual([]);
  94  |   expect(permissions).toEqual([]);
  95  | });
  96  | 
  97  | test('Browser has touch-sized controls and distinct local templates with working history', async ({ page }) => {
  98  |   await page.setViewportSize({ width: 320, height: 568 });
  99  |   await page.goto('./');
  100 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  101 |   await openApp(page, 'Browser');
  102 |   const address = page.getByRole('textbox', { name: 'Address or fictional search', exact: true });
  103 |   for (const [layout, url] of [['campus', 'campus.example/department/notices'], ['cafe', 'beanandbrick.example/menu'], ['news', 'district.example/community/book-swap'], ['transit', 'dayra.example/campus-route'], ['forum', 'students.example/topics/transit-seminar']]) {
  104 |     await address.fill(url); await address.press('Enter');
  105 |     await expect(page.locator(`.fictional-page.site-${layout}`)).toBeVisible();
  106 |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  107 |   }
```