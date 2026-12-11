# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-completion.spec.ts >> Photos layout survives reload and keeps selection, albums and restoration available at 320px
- Location: e2e\phase15-completion.spec.ts:37:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.app-photos').locator('.photo-grid > button')
Expected: 0
Received: 35
Timeout:  7000ms

Call log:
  - Expect "toHaveCount" locator('.app-photos').locator('.photo-grid > button') with timeout 7000ms
  - waiting for locator('.app-photos').locator('.photo-grid > button')
    18 × locator resolved to 35 elements
       - unexpected value "35"

```

# Page snapshot

```yaml
- main [ref=f1e6]:
  - generic [ref=f1e7]:
    - button "Notifications" [ref=f1e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=f1e9] [cursor=pointer]:
      - generic [ref=f1e16]: 76%
  - generic [ref=f1e18]:
    - heading "Photos" [level=1] [ref=f1e20]
    - generic [ref=f1e22]:
      - generic [ref=f1e23]:
        - button "Library" [ref=f1e24] [cursor=pointer]
        - button "Albums" [ref=f1e25] [cursor=pointer]
        - button "Select" [ref=f1e26] [cursor=pointer]
      - textbox "Search photos" [ref=f1e31]:
        - /placeholder: Search photos and places
      - status
      - generic [ref=f1e32]:
        - generic [ref=f1e33]: All photos
        - generic [ref=f1e34]: 35 items
      - group "Gallery layout" [ref=f1e35]:
        - button "Grid" [ref=f1e36] [cursor=pointer]
        - button "By day" [pressed] [ref=f1e37] [cursor=pointer]
      - generic [ref=f1e38]:
        - heading "Today" [level=3] [ref=f1e39]
        - generic [ref=f1e40]:
          - 'button "Actual Transit project chat screenshot: Salma asks A102, Omar confirms B204, Maya shares the agreed version" [ref=f1e41] [cursor=pointer]':
            - 'img "Actual Transit project chat screenshot: Salma asks A102, Omar confirms B204, Maya shares the agreed version" [ref=f1e42]'
          - 'button "Actual Calendar screenshot: Transit presentation Thursday 17 April 11:00–12:30 in B204, reminder10:30 Africa/Cairo" [ref=f1e43] [cursor=pointer]':
            - 'img "Actual Calendar screenshot: Transit presentation Thursday 17 April 11:00–12:30 in B204, reminder10:30 Africa/Cairo" [ref=f1e44]'
          - button "Three cups of coffee held over a table" [ref=f1e45] [cursor=pointer]:
            - img "Three cups of coffee held over a table" [ref=f1e46]
      - generic [ref=f1e47]:
        - heading "15 April 2025" [level=3] [ref=f1e48]
        - generic [ref=f1e49]:
          - button "Original rendered Dayra plan for Saturday coffee, arrival15:30" [ref=f1e50] [cursor=pointer]:
            - img "Original rendered Dayra plan for Saturday coffee, arrival15:30" [ref=f1e51]
          - button "Original rendered Bean & Brick receipt, 15 April 17:22, 185 EGP" [ref=f1e52] [cursor=pointer]:
            - img "Original rendered Bean & Brick receipt, 15 April 17:22, 185 EGP" [ref=f1e53]
          - 'button "Original rendered seminar notice: Thursday 17 April 11:00–12:30, B204" [ref=f1e54] [cursor=pointer]':
            - 'img "Original rendered seminar notice: Thursday 17 April 11:00–12:30, B204" [ref=f1e55]'
          - button "An open notebook and pen on a desk" [ref=f1e56] [cursor=pointer]:
            - img "An open notebook and pen on a desk" [ref=f1e57]
      - generic [ref=f1e58]:
        - heading "14 April 2025" [level=3] [ref=f1e59]
        - button "A sunset over layered mountain ridges" [ref=f1e61] [cursor=pointer]:
          - img "A sunset over layered mountain ridges" [ref=f1e62]
      - generic [ref=f1e63]:
        - heading "13 April 2025" [level=3] [ref=f1e64]
        - button "Colorful houses overlooking the sea" [ref=f1e66] [cursor=pointer]:
          - img "Colorful houses overlooking the sea" [ref=f1e67]
      - generic [ref=f1e68]:
        - heading "12 April 2025" [level=3] [ref=f1e69]
        - button "A close-up of green fern leaves" [ref=f1e71] [cursor=pointer]:
          - img "A close-up of green fern leaves" [ref=f1e72]
      - generic [ref=f1e73]:
        - heading "11 April 2025" [level=3] [ref=f1e74]
        - button "A cafe interior with wooden tables" [ref=f1e76] [cursor=pointer]:
          - img "A cafe interior with wooden tables" [ref=f1e77]
      - generic [ref=f1e78]:
        - heading "10 April 2025" [level=3] [ref=f1e79]
        - button "A colorful freshly prepared meal" [ref=f1e81] [cursor=pointer]:
          - img "A colorful freshly prepared meal" [ref=f1e82]
      - generic [ref=f1e83]:
        - heading "9 April 2025" [level=3] [ref=f1e84]
        - button "Small waves beneath a pink sunset" [ref=f1e86] [cursor=pointer]:
          - img "Small waves beneath a pink sunset" [ref=f1e87]
      - generic [ref=f1e88]:
        - heading "8 April 2025" [level=3] [ref=f1e89]
        - button "Bookshelves filled with books" [ref=f1e91] [cursor=pointer]:
          - img "Bookshelves filled with books" [ref=f1e92]
      - generic [ref=f1e93]:
        - heading "7 April 2025" [level=3] [ref=f1e94]
        - button "A notebook and laptop on a work desk" [ref=f1e96] [cursor=pointer]:
          - img "A notebook and laptop on a work desk" [ref=f1e97]
      - generic [ref=f1e98]:
        - heading "6 April 2025" [level=3] [ref=f1e99]
        - button "A sandy beach and clear blue water" [ref=f1e101] [cursor=pointer]:
          - img "A sandy beach and clear blue water" [ref=f1e102]
      - generic [ref=f1e103]:
        - heading "5 April 2025" [level=3] [ref=f1e104]
        - button "Yellow flowers against a blue sky" [ref=f1e106] [cursor=pointer]:
          - img "Yellow flowers against a blue sky" [ref=f1e107]
      - generic [ref=f1e108]:
        - heading "4 April 2025" [level=3] [ref=f1e109]
        - button "Glass buildings against the sky" [ref=f1e111] [cursor=pointer]:
          - img "Glass buildings against the sky" [ref=f1e112]
      - generic [ref=f1e113]:
        - heading "3 April 2025" [level=3] [ref=f1e114]
        - button "Freshly baked bread" [ref=f1e116] [cursor=pointer]:
          - img "Freshly baked bread" [ref=f1e117]
      - generic [ref=f1e118]:
        - heading "2 April 2025" [level=3] [ref=f1e119]
        - button "A bowl of pasta with fresh vegetables" [ref=f1e121] [cursor=pointer]:
          - img "A bowl of pasta with fresh vegetables" [ref=f1e122]
      - generic [ref=f1e123]:
        - heading "1 April 2025" [level=3] [ref=f1e124]
        - button "A cat looking toward the camera" [ref=f1e126] [cursor=pointer]:
          - img "A cat looking toward the camera" [ref=f1e127]
      - generic [ref=f1e128]:
        - heading "31 March 2025" [level=3] [ref=f1e129]
        - button "Piano keys photographed up close" [ref=f1e131] [cursor=pointer]:
          - img "Piano keys photographed up close" [ref=f1e132]
      - generic [ref=f1e133]:
        - heading "30 March 2025" [level=3] [ref=f1e134]
        - button "Mountains beneath a starry sky" [ref=f1e136] [cursor=pointer]:
          - img "Mountains beneath a starry sky" [ref=f1e137]
      - generic [ref=f1e138]:
        - heading "29 March 2025" [level=3] [ref=f1e139]
        - button "A notebook on a study table" [ref=f1e141] [cursor=pointer]:
          - img "A notebook on a study table" [ref=f1e142]
      - generic [ref=f1e143]:
        - heading "28 March 2025" [level=3] [ref=f1e144]
        - button "Breakfast toast with fresh fruit" [ref=f1e146] [cursor=pointer]:
          - img "Breakfast toast with fresh fruit" [ref=f1e147]
      - generic [ref=f1e148]:
        - heading "27 March 2025" [level=3] [ref=f1e149]
        - button "Sunlight falling through a forest" [ref=f1e151] [cursor=pointer]:
          - img "Sunlight falling through a forest" [ref=f1e152]
      - generic [ref=f1e153]:
        - heading "26 March 2025" [level=3] [ref=f1e154]
        - button "The ocean stretching to the horizon" [ref=f1e156] [cursor=pointer]:
          - img "The ocean stretching to the horizon" [ref=f1e157]
      - generic [ref=f1e158]:
        - heading "25 March 2025" [level=3] [ref=f1e159]
        - button "A comfortable living room interior" [ref=f1e161] [cursor=pointer]:
          - img "A comfortable living room interior" [ref=f1e162]
      - generic [ref=f1e163]:
        - heading "24 March 2025" [level=3] [ref=f1e164]
        - button "A dramatic mountain landscape" [ref=f1e166] [cursor=pointer]:
          - img "A dramatic mountain landscape" [ref=f1e167]
      - generic [ref=f1e168]:
        - heading "22 March 2023" [level=3] [ref=f1e169]
        - button "Saved street reference by Martin Doudoroff, Cairo 2023" [ref=f1e171] [cursor=pointer]:
          - img "Saved street reference by Martin Doudoroff, Cairo 2023" [ref=f1e172]
      - generic [ref=f1e173]:
        - heading "16 April 2020" [level=3] [ref=f1e174]
        - button "Saved historical Cairo dawn footage by Wex Major98, 2020" [ref=f1e176] [cursor=pointer]:
          - img "Saved historical Cairo dawn footage by Wex Major98, 2020" [ref=f1e177]
          - generic [ref=f1e178]: ▶ 0:07
      - generic [ref=f1e179]:
        - heading "24 December 2019" [level=3] [ref=f1e180]
        - button "Saved traffic reference by Tim Adams, Cairo 2019" [ref=f1e182] [cursor=pointer]:
          - img "Saved traffic reference by Tim Adams, Cairo 2019" [ref=f1e183]
      - generic [ref=f1e184]:
        - heading "12 December 2019" [level=3] [ref=f1e185]
        - button "Saved historical desert-road footage by Faris El-Gwely, 2019" [ref=f1e187] [cursor=pointer]:
          - img "Saved historical desert-road footage by Faris El-Gwely, 2019" [ref=f1e188]
          - generic [ref=f1e189]: ▶ 0:08
      - generic [ref=f1e190]:
        - heading "9 December 2016" [level=3] [ref=f1e191]
        - button "Saved empty metro carriage reference by Reem Al-Kashif, 2016" [ref=f1e193] [cursor=pointer]:
          - img "Saved empty metro carriage reference by Reem Al-Kashif, 2016" [ref=f1e194]
      - generic [ref=f1e195]:
        - heading "14 June 2007" [level=3] [ref=f1e196]
        - button "Saved night street reference by Vyacheslav Argenberg, Cairo 2007" [ref=f1e198] [cursor=pointer]:
          - img "Saved night street reference by Vyacheslav Argenberg, Cairo 2007" [ref=f1e199]
  - navigation "Phone navigation" [ref=f1e200]:
    - button "Go home" [ref=f1e201] [cursor=pointer]
    - button "Open app switcher" [ref=f1e202] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=f1e203] [cursor=pointer]
    - button "Help and game controls" [ref=f1e204] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test';
  2  | 
  3  | async function openApp(page: Page, name: string) {
  4  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  5  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  6  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  7  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  8  | }
  9  | 
  10 | test('Midan preserves complete images and usable actions in feed, comments and profile', async ({ page }) => {
  11 |   await page.setViewportSize({ width: 320, height: 568 });
  12 |   await page.goto('./');
  13 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  14 |   await openApp(page, 'Midan');
  15 |   const post = page.locator('[data-social-post="post-2"]');
  16 |   const verifyImageAndActions = async () => {
  17 |     const image = post.locator('.midan-post-image');
  18 |     await image.scrollIntoViewIfNeeded();
  19 |     await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  20 |     expect(await image.evaluate(element => getComputedStyle(element).objectFit)).toBe('contain');
  21 |     for (const action of await post.locator('.midan-actions > button').all()) {
  22 |       const bounds = await action.boundingBox();
  23 |       expect(bounds!.width).toBeGreaterThanOrEqual(44);
  24 |       expect(bounds!.height).toBeGreaterThanOrEqual(44);
  25 |     }
  26 |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  27 |   };
  28 |   await verifyImageAndActions();
  29 |   await post.getByRole('button', { name: 'View comments', exact: true }).click();
  30 |   await expect(page.locator('.midan-comments-page')).toBeVisible();
  31 |   await verifyImageAndActions();
  32 |   await post.getByRole('button', { name: "Open Maya Hassan's profile", exact: true }).click();
  33 |   await expect(page.locator('.midan-profile-view')).toBeVisible();
  34 |   await verifyImageAndActions();
  35 | });
  36 | 
  37 | test('Photos layout survives reload and keeps selection, albums and restoration available at 320px', async ({ page }) => {
  38 |   await page.setViewportSize({ width: 320, height: 568 });
  39 |   await page.goto('./');
  40 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  41 |   await openApp(page, 'Photos');
  42 |   const app = page.locator('.app-photos');
  43 |   const count = await app.locator('.photo-grid > button').count();
  44 |   await app.getByRole('button', { name: 'By day', exact: true }).click();
  45 |   await page.reload();
  46 |   await expect(app.getByRole('button', { name: 'By day', exact: true })).toHaveAttribute('aria-pressed', 'true');
> 47 |   await expect(app.locator('.photo-grid > button')).toHaveCount(count);
     |                                                     ^ Error: expect(locator).toHaveCount(expected) failed
  48 |   await app.getByRole('button', { name: 'Grid', exact: true }).click();
  49 |   await app.getByRole('button', { name: 'Select', exact: true }).click();
  50 |   await app.locator('.photo-grid > button').first().click();
  51 |   await app.getByRole('button', { name: 'Delete selected', exact: true }).click();
  52 |   await expect(app.locator('.photo-grid > button')).toHaveCount(count - 1);
  53 |   await app.getByRole('button', { name: 'Done', exact: true }).click();
  54 |   await app.getByRole('button', { name: 'Albums', exact: true }).click();
  55 |   await app.getByRole('button', { name: /Recently deleted/ }).click();
  56 |   await app.locator('.photo-grid > button').first().click();
  57 |   await app.getByRole('button', { name: 'Restore photo', exact: true }).click();
  58 |   await app.getByRole('button', { name: 'Library', exact: true }).click();
  59 |   await expect(app.locator('.photo-grid > button')).toHaveCount(count);
  60 |   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  61 | });
  62 | 
```