# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-creative.spec.ts >> Midan preserves complete images and usable actions in feed, comments and profile
- Location: e2e\phase15-creative.spec.ts:13:1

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
  - generic [ref=e23]:
    - generic [ref=e24]:
      - generic [ref=e25]:
        - generic [aria-hidden] [ref=e26]: م
        - generic [ref=e27]: Midan
        - generic [ref=e28]: مساحة الناس القريبين
      - button "Open messages" [ref=e29] [cursor=pointer]
    - navigation "Midan sections" [ref=e34]:
      - button "For you" [ref=e35] [cursor=pointer]
      - button "Explore" [ref=e36] [cursor=pointer]
      - button "Saved" [ref=e37] [cursor=pointer]
      - button "Inbox" [ref=e38] [cursor=pointer]
      - button "Profile" [ref=e39] [cursor=pointer]
    - textbox "Search people and posts" [ref=e44]:
      - /placeholder: Search people or posts
    - region "Stories" [ref=e45]:
      - button "MH Your story" [ref=e46] [cursor=pointer]:
        - generic [ref=e47]: MH
        - generic [ref=e48]: Your story
      - button "SH Sara" [ref=e49] [cursor=pointer]:
        - generic [ref=e50]: SH
        - generic [ref=e51]: Sara
      - button "LM Laila" [ref=e52] [cursor=pointer]:
        - generic [ref=e53]: LM
        - generic [ref=e54]: Laila
    - generic [ref=e55]:
      - article [ref=e56]:
        - generic [ref=e57]:
          - button "Open Laila Magdy's profile" [ref=e58] [cursor=pointer]:
            - generic [ref=e59]: LM
            - generic [ref=e60]:
              - generic [ref=e61]: Laila Magdy
              - generic [ref=e62]: "@lailam"
          - time [ref=e63]: 15 Apr
        - paragraph [ref=e64]: خلصنا اليوم أخيرااا. بكرة محتاج يبدأ بعد الضهر.
        - generic [ref=e65]:
          - button "Like post" [ref=e66] [cursor=pointer]:
            - generic [ref=e69]: "48"
          - button "View comments" [ref=e70] [cursor=pointer]:
            - generic [ref=e73]: "0"
          - button "Save post" [ref=e74] [cursor=pointer]
          - button "Message author" [ref=e77] [cursor=pointer]
        - button "Start a conversation" [ref=e81] [cursor=pointer]
        - generic [ref=e82]: 21:05 · Midan
      - article [ref=e86]:
        - generic [ref=e87]:
          - button "Open Omar Khaled's profile" [ref=e88] [cursor=pointer]:
            - generic [ref=e89]: OK
            - generic [ref=e90]:
              - generic [ref=e91]: Omar Khaled
              - generic [ref=e92]: "@omar.k"
          - time [ref=e93]: 15 Apr
        - paragraph [ref=e94]: One more chart and we can stop calling it final_final.
        - generic [ref=e95]:
          - button "Like post" [ref=e96] [cursor=pointer]:
            - generic [ref=e99]: "12"
          - button "View comments" [ref=e100] [cursor=pointer]:
            - generic [ref=e103]: "0"
          - button "Save post" [ref=e104] [cursor=pointer]
        - button "Start a conversation" [ref=e107] [cursor=pointer]
        - generic [ref=e108]: 19:22 · Midan
      - article [ref=e112]:
        - generic [ref=e113]:
          - button "Open Sara Hassan's profile" [ref=e114] [cursor=pointer]:
            - generic [ref=e115]: SH
            - generic [ref=e116]:
              - generic [ref=e117]: Sara Hassan
              - generic [ref=e118]: "@sara.h"
          - time [ref=e119]: 15 Apr
        - paragraph [ref=e120]: احنا بنخرج عشان نجيب قهوة وبنرجع بعد٤ ساعات 😂
        - paragraph [ref=e121]:
          - generic [ref=e127]: With Maya Hassan
        - generic [ref=e128]:
          - button "Like post" [ref=e129] [cursor=pointer]:
            - generic [ref=e132]: "84"
          - button "View comments" [ref=e133] [cursor=pointer]:
            - generic [ref=e136]: "2"
          - button "Save post" [ref=e137] [cursor=pointer]
        - paragraph [ref=e140]: Maya المرة الجاية انتي اللي هتختاري المكان
        - paragraph [ref=e141]: Sara اتفقنا
        - button "View all 2 comments" [ref=e142] [cursor=pointer]
        - generic [ref=e143]: 18:20 · Midan
      - article [ref=e147]:
        - generic [ref=e148]:
          - button "Open Maya Hassan's profile" [ref=e149] [cursor=pointer]:
            - generic [ref=e150]: MH
            - generic [ref=e151]:
              - generic [ref=e152]: Maya Hassan
              - generic [ref=e153]: "@maya.h"
          - time [ref=e154]: 14 Apr
          - button "Post options" [ref=e155] [cursor=pointer]
        - paragraph [ref=e160]: Saved this desk setup for later. Mine looks nothing like it before a deadline.
        - img "Saved this desk setup for later. Mine looks nothing like it before a deadline." [ref=e161]
        - generic [ref=e162]:
          - button "Like post" [pressed] [ref=e163] [cursor=pointer]:
            - generic [ref=e166]: "42"
          - button "View comments" [ref=e167] [cursor=pointer]:
            - generic [ref=e170]: "0"
          - button "Save post" [ref=e171] [cursor=pointer]
          - button "Message author" [ref=e174] [cursor=pointer]
        - button "Start a conversation" [ref=e178] [cursor=pointer]
        - generic [ref=e179]: 09:10 · Midan
      - article [ref=e183]:
        - generic [ref=e184]:
          - button "Open Nada Samir's profile" [ref=e185] [cursor=pointer]:
            - generic [ref=e186]: NS
            - generic [ref=e187]:
              - generic [ref=e188]: Nada Samir
              - generic [ref=e189]: "@nada.s"
          - time [ref=e190]: 13 Apr
        - paragraph [ref=e191]: أول كيكة متتحرقش. إنجاز يستحق بوست لوحده بصراحة.
        - generic [ref=e192]:
          - button "Like post" [ref=e193] [cursor=pointer]:
            - generic [ref=e196]: "67"
          - button "View comments" [ref=e197] [cursor=pointer]:
            - generic [ref=e200]: "1"
          - button "Save post" [ref=e201] [cursor=pointer]
          - button "Message author" [ref=e204] [cursor=pointer]
        - paragraph [ref=e208]: Maya سيبيلي حتة!
        - button "View all 1 comments" [ref=e209] [cursor=pointer]
        - generic [ref=e210]: 15:04 · Midan
      - article [ref=e214]:
        - generic [ref=e215]:
          - button "Open Laila Magdy's profile" [ref=e216] [cursor=pointer]:
            - generic [ref=e217]: LM
            - generic [ref=e218]:
              - generic [ref=e219]: Laila Magdy
              - generic [ref=e220]: "@lailam"
          - time [ref=e221]: 12 Apr
        - paragraph [ref=e222]: محاولة أقرأ فصل واحد قبل النوم. صحيت والكتاب على وشي.
        - generic [ref=e223]:
          - button "Like post" [ref=e224] [cursor=pointer]:
            - generic [ref=e227]: "53"
          - button "View comments" [ref=e228] [cursor=pointer]:
            - generic [ref=e231]: "0"
          - button "Save post" [ref=e232] [cursor=pointer]
          - button "Message author" [ref=e235] [cursor=pointer]
        - button "Start a conversation" [ref=e239] [cursor=pointer]
        - generic [ref=e240]: 20:45 · Midan
      - article [ref=e244]:
        - generic [ref=e245]:
          - button "Open Sara Hassan's profile" [ref=e246] [cursor=pointer]:
            - generic [ref=e247]: SH
            - generic [ref=e248]:
              - generic [ref=e249]: Sara Hassan
              - generic [ref=e250]: "@sara.h"
          - time [ref=e251]: 10 Apr
        - paragraph [ref=e252]: كل مرة أقول هنزل بدري وأفضل أدور على المفاتيح ربع ساعة.
        - generic [ref=e253]:
          - button "Like post" [ref=e254] [cursor=pointer]:
            - generic [ref=e257]: "31"
          - button "View comments" [ref=e258] [cursor=pointer]:
            - generic [ref=e261]: "0"
          - button "Save post" [ref=e262] [cursor=pointer]
        - button "Start a conversation" [ref=e265] [cursor=pointer]
        - generic [ref=e266]: 21:16 · Midan
      - article [ref=e270]:
        - generic [ref=e271]:
          - button "Open Maya Hassan's profile" [ref=e272] [cursor=pointer]:
            - generic [ref=e273]: MH
            - generic [ref=e274]:
              - generic [ref=e275]: Maya Hassan
              - generic [ref=e276]: "@maya.h"
          - time [ref=e277]: 9 Apr
          - button "Post options" [ref=e278] [cursor=pointer]
        - paragraph [ref=e283]: ألوان محفوظة عشان المشروع، مش صورة من عندي.
        - img "ألوان محفوظة عشان المشروع، مش صورة من عندي."
        - generic [ref=e284]:
          - button "Like post" [ref=e285] [cursor=pointer]:
            - generic [ref=e288]: "25"
          - button "View comments" [ref=e289] [cursor=pointer]:
            - generic [ref=e292]: "0"
          - button "Remove saved post" [pressed] [ref=e293] [cursor=pointer]
          - button "Message author" [ref=e296] [cursor=pointer]
        - button "Start a conversation" [ref=e300] [cursor=pointer]
        - generic [ref=e301]: 19:28 · Midan
      - article [ref=e305]:
        - generic [ref=e306]:
          - button "Open Sara Hassan's profile" [ref=e307] [cursor=pointer]:
            - generic [ref=e308]: SH
            - generic [ref=e309]:
              - generic [ref=e310]: Sara Hassan
              - generic [ref=e311]: "@sara.h"
          - time [ref=e312]: 8 Apr
        - paragraph [ref=e313]: كتاب مستعمل وكوباية شاي. الخطة الوحيدة اللي مشت زي ما اتفقت.
        - generic [ref=e314]:
          - button "Like post" [ref=e315] [cursor=pointer]:
            - generic [ref=e318]: "39"
          - button "View comments" [ref=e319] [cursor=pointer]:
            - generic [ref=e322]: "0"
          - button "Remove saved post" [pressed] [ref=e323] [cursor=pointer]
        - button "Start a conversation" [ref=e326] [cursor=pointer]
        - generic [ref=e327]: 12:09 · Midan
  - navigation "Phone navigation" [ref=e331]:
    - button "Go home" [ref=e332] [cursor=pointer]
    - button "Open app switcher" [ref=e333] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e334] [cursor=pointer]
    - button "Help and game controls" [ref=e338] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | // These scenarios traverse several lazy modules on the one-worker Windows host.
  4   | test.setTimeout(60_000);
  5   | 
  6   | async function openApp(page: Page, name: string) {
  7   |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  8   |   await page.getByRole('button', { name: 'Search', exact: true }).click();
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
> 29  |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      |                                                                             ^ Error: expect(received).toBeLessThanOrEqual(expected)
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
  109 |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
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
```