# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-completion.spec.ts >> Midan preserves complete images and usable actions in feed, comments and profile
- Location: e2e\phase15-completion.spec.ts:10:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "contain"
Received: "cover"
```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e20]:
    - button "Back to posts" [ref=e21] [cursor=pointer]
    - article [ref=e24]:
      - generic [ref=e25]:
        - button "Open Maya Hassan's profile" [ref=e26] [cursor=pointer]:
          - generic [ref=e27]: MH
          - generic [ref=e28]:
            - generic [ref=e29]: Maya Hassan
            - generic [ref=e30]: "@maya.h"
        - time [ref=e31]: 14 Apr
        - button "Post options" [ref=e32] [cursor=pointer]
      - paragraph [ref=e37]: Saved this desk setup for later. Mine looks nothing like it before a deadline.
      - img "Saved this desk setup for later. Mine looks nothing like it before a deadline." [ref=e38]
      - generic [ref=e39]:
        - button "Like post" [pressed] [ref=e40] [cursor=pointer]:
          - generic [ref=e43]: "42"
        - button "View comments" [ref=e44] [cursor=pointer]:
          - generic [ref=e47]: "0"
        - button "Save post" [ref=e48] [cursor=pointer]
        - button "Message author" [ref=e51] [cursor=pointer]
      - button "Start a conversation" [ref=e55] [cursor=pointer]
      - generic [ref=e56]: 09:10 · Midan
    - generic [ref=e60]:
      - heading "Comments · 0" [level=2] [ref=e61]
      - paragraph [ref=e62]: No replies yet. Add the first one.
      - generic [ref=e63]:
        - generic [ref=e64]: MH
        - textbox "Write a comment" [ref=e65]:
          - /placeholder: Add a comment…
        - button "Post comment" [disabled] [ref=e66] [cursor=pointer]
  - navigation "Phone navigation" [ref=e69]:
    - button "Go home" [ref=e70] [cursor=pointer]
    - button "Open app switcher" [ref=e71] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e72] [cursor=pointer]
    - button "Help and game controls" [ref=e73] [cursor=pointer]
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
> 20 |     expect(await image.evaluate(element => getComputedStyle(element).objectFit)).toBe('contain');
     |                                                                                  ^ Error: expect(received).toBe(expected) // Object.is equality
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
  47 |   await expect(app.locator('.photo-grid > button')).toHaveCount(count);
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