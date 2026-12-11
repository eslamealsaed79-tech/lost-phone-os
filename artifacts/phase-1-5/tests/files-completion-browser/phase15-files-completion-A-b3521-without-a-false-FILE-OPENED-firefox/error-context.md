# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-files-completion.spec.ts >> AC-078 actual file-response faults >> corrupt PNG offers Retry and Back without a false FILE_OPENED
- Location: e2e\phase15-files-completion.spec.ts:69:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.document-image')
Expected: visible
Timeout: 7000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.document-image') with timeout 7000ms
  - waiting for locator('.document-image')

```

```yaml
- main:
  - button "Notifications": 10:42
  - button "Control Center": 76%
  - button "Files"
  - heading "Saturday route.png" [level=2]
  - paragraph: 48 KB · 15 Apr 2025
  - status:
    - text: Preview unavailable
    - paragraph: This local file could not be opened. Try again or return to your files.
    - button "Retry"
    - text: Campus station15:05 → Bean & Brick15:30
  - navigation "Phone navigation":
    - button "Go home"
    - button "Open app switcher": •••
  - button "Lock device"
  - button "Help and game controls"
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test';
  2  | 
  3  | // Production UI only. Saved JSON is observed read-only; no debug/store injection.
  4  | async function enterFiles(page: Page) {
  5  |   await page.goto('./');
  6  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  7  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  8  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill('Files');
  9  |   await page.locator('.search-results').getByRole('button', { name: 'Files', exact: true }).click();
  10 | }
  11 | async function names(page: Page) { return page.locator('.files-view .file-row b').allTextContents(); }
  12 | async function snapshot(page: Page) {
  13 |   return page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2') ?? '{}'));
  14 | }
  15 | const fileRow = (page: Page, name: string) => page.locator('.files-view .file-row').filter({ has: page.getByText(name, { exact: true }) });
  16 | 
  17 | test('AC-076 Files grid, list, sort, nested Back and successful Recents preserve their hierarchy', async ({ page }) => {
  18 |   await enterFiles(page);
  19 |   await expect.poll(() => names(page)).toEqual(['Downloads', 'On My Phone']);
  20 |   await fileRow(page, 'On My Phone').click();
  21 |   const nameOrder = ['Ain Sokhna weekend.txt', 'IMG_0420.jpg', 'Maya Hassan CV.pdf', 'Private folder', 'Saturday route.png', 'Transit presentation.pptx'];
  22 |   await expect.poll(() => names(page)).toEqual(nameOrder);
  23 |   await page.getByRole('button', { name: 'Grid', exact: true }).click();
  24 |   await expect(page.locator('.folder-grid')).toBeVisible();
  25 |   await expect.poll(() => names(page)).toEqual(nameOrder);
  26 |   await page.getByRole('combobox', { name: 'Sort files', exact: true }).selectOption('date');
  27 |   await expect.poll(() => names(page)).toEqual(['Saturday route.png', 'Transit presentation.pptx', 'Ain Sokhna weekend.txt', 'IMG_0420.jpg', 'Private folder', 'Maya Hassan CV.pdf']);
  28 |   await page.getByRole('combobox', { name: 'Sort files', exact: true }).selectOption('type');
  29 |   await expect.poll(() => names(page)).toEqual(['Transit presentation.pptx', 'Private folder', 'IMG_0420.jpg', 'Saturday route.png', 'Maya Hassan CV.pdf', 'Ain Sokhna weekend.txt']);
  30 |   await page.getByRole('button', { name: 'List', exact: true }).click();
  31 |   await expect(page.locator('.file-section')).toBeVisible();
  32 | 
  33 |   await fileRow(page, 'Private folder').click();
  34 |   await page.locator('.resource-unlock input').fill('0426');
  35 |   await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  36 |   await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesOn My PhoneOld journal');
  37 |   await expect.poll(() => names(page)).toEqual(['Private file']);
  38 |   await page.getByRole('button', { name: 'Back', exact: true }).click();
  39 |   await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesOn My Phone');
  40 |   await expect(page.locator('.files-view .file-row')).toHaveCount(6);
  41 |   await page.getByRole('button', { name: 'Back', exact: true }).click();
  42 |   await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveCount(0);
  43 |   await expect.poll(() => names(page)).toEqual(['Downloads', 'On My Phone']);
  44 | 
  45 |   await fileRow(page, 'Downloads').click();
  46 |   await fileRow(page, 'cafe-receipt.pdf').click();
  47 |   await expect(page.locator('.document-pages img')).toBeVisible();
  48 |   await expect.poll(async () => (await snapshot(page)).appState?.files?.recent).toEqual(['file-receipt']);
  49 |   await page.locator('.file-preview').getByRole('button', { name: 'Files', exact: true }).click();
  50 |   await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesDownloads');
  51 |   await page.getByRole('button', { name: 'Recents', exact: true }).click();
  52 |   await expect.poll(() => names(page)).toEqual(['cafe-receipt.pdf']);
  53 |   await page.reload();
  54 |   await expect(page.getByRole('button', { name: 'Recents', exact: true })).toHaveAttribute('aria-pressed', 'true');
  55 |   await expect(page.getByRole('combobox', { name: 'Sort files', exact: true })).toHaveValue('type');
  56 |   await expect.poll(() => names(page)).toEqual(['cafe-receipt.pdf']);
  57 |   await page.getByRole('button', { name: 'Browse', exact: true }).click();
  58 |   await expect.poll(() => names(page)).toEqual(['Downloads', 'On My Phone']);
  59 | });
  60 | 
  61 | test.describe('AC-078 actual file-response faults', () => {
  62 |   // Route interception must reach the file response; this scope tests network faults,
  63 |   // while independent production tests cover the installed offline worker.
  64 |   test.use({ serviceWorkers: 'block' });
  65 |   for (const payload of [
  66 |     { label: 'corrupt PNG', contentType: 'image/png', body: 'corrupt PNG bytes' },
  67 |     { label: 'unsupported HTML payload', contentType: 'text/html', body: '<!doctype html><title>Unsupported document</title><p>Not an image</p>' },
  68 |   ]) {
  69 |     test(`${payload.label} offers Retry and Back without a false FILE_OPENED`, async ({ page }) => {
  70 |       const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  71 |       let responses = 0;
  72 |       const fileUrl = '**/assets/phase-1-5/dayra-timetable-render.png';
  73 |       await page.route(fileUrl, route => { responses += 1; return route.fulfill({ status: 200, contentType: payload.contentType, body: payload.body }); });
  74 |       await enterFiles(page);
  75 |       await fileRow(page, 'On My Phone').click();
  76 |       await fileRow(page, 'Saturday route.png').click();
  77 |       const unavailable = page.getByRole('status').filter({ hasText: 'Preview unavailable' });
  78 |       await expect(unavailable).toBeVisible();
  79 |       await expect(unavailable).toContainText('Try again or return to your files.');
  80 |       expect(responses).toBeGreaterThan(0);
  81 |       const failed = await snapshot(page);
  82 |       expect(failed.appState?.files?.recent ?? []).not.toContain('file-dayra-plan');
  83 |       expect(failed.journal.filter((event: { type: string; payload: { fileId?: string } }) => event.type === 'FILE_OPENED' && event.payload.fileId === 'file-dayra-plan')).toEqual([]);
  84 |       await page.locator('.file-preview').getByRole('button', { name: 'Files', exact: true }).click();
  85 |       await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesOn My Phone');
  86 |       await fileRow(page, 'Saturday route.png').click();
  87 |       await expect(unavailable).toBeVisible();
  88 |       await page.unroute(fileUrl);
  89 |       await unavailable.getByRole('button', { name: 'Retry', exact: true }).click();
> 90 |       await expect(page.locator('.document-image')).toBeVisible();
     |                                                     ^ Error: expect(locator).toBeVisible() failed
  91 |       await expect.poll(async () => page.locator('.document-image').evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  92 |       await expect.poll(async () => (await snapshot(page)).appState?.files?.recent).toEqual(['file-dayra-plan']);
  93 |       const ready = await snapshot(page);
  94 |       expect(ready.journal.filter((event: { type: string; payload: { fileId?: string } }) => event.type === 'FILE_OPENED' && event.payload.fileId === 'file-dayra-plan')).toHaveLength(1);
  95 |       expect(errors).toEqual([]);
  96 |     });
  97 |   }
  98 | });
  99 | 
```