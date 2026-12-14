import { expect, test, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

// Production UI only. Saved JSON is observed read-only; no debug/store injection.
async function enterFiles(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill('Files');
  await page.locator('.search-results').getByRole('button', { name: 'Files', exact: true }).click();
}
async function names(page: Page) { return page.locator('.files-view .file-row b').allTextContents(); }
async function snapshot(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2') ?? '{}'));
}
const fileRow = (page: Page, name: string) => page.locator('.files-view .file-row').filter({ has: page.getByText(name, { exact: true }) });

test('AC-076 Files grid, list, sort and nested Back preserve their hierarchy', async ({ page }) => {
  await enterFiles(page);
  await expect.poll(() => names(page)).toEqual(['Downloads', 'On My Phone']);
  await fileRow(page, 'On My Phone').click();
  const nameOrder = ['Ain Sokhna weekend.txt', 'IMG_0420.jpg', 'Maya Hassan CV.pdf', 'Private folder', 'Saturday route.png', 'Transit presentation.pptx'];
  await expect.poll(() => names(page)).toEqual(nameOrder);
  await page.getByRole('button', { name: 'Grid', exact: true }).click();
  await expect(page.locator('.folder-grid')).toBeVisible();
  await expect.poll(() => names(page)).toEqual(nameOrder);
  await page.getByRole('combobox', { name: 'Sort files', exact: true }).selectOption('date');
  await expect.poll(() => names(page)).toEqual(['Saturday route.png', 'Transit presentation.pptx', 'Ain Sokhna weekend.txt', 'IMG_0420.jpg', 'Private folder', 'Maya Hassan CV.pdf']);
  await page.getByRole('combobox', { name: 'Sort files', exact: true }).selectOption('type');
  await expect.poll(() => names(page)).toEqual(['Transit presentation.pptx', 'Private folder', 'IMG_0420.jpg', 'Saturday route.png', 'Maya Hassan CV.pdf', 'Ain Sokhna weekend.txt']);
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expect(page.locator('.file-section')).toBeVisible();

  await fileRow(page, 'Private folder').click();
  await page.locator('.resource-unlock input').fill('0426');
  await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesOn My PhoneOld journal');
  await expect.poll(() => names(page)).toEqual(['Private file']);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesOn My Phone');
  await expect(page.locator('.files-view .file-row')).toHaveCount(6);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveCount(0);
  await expect.poll(() => names(page)).toEqual(['Downloads', 'On My Phone']);
});

test('AC-076 Files Recents record a decoded document and survive reload with sort and layout', async ({ page }) => {
  await enterFiles(page);
  await fileRow(page, 'Downloads').click();
  await page.getByRole('combobox', { name: 'Sort files', exact: true }).selectOption('type');
  await page.getByRole('button', { name: 'Grid', exact: true }).click();
  await fileRow(page, 'cafe-receipt.pdf').click();
  await expect(page.locator('.document-pages img')).toBeVisible();
  await expect.poll(async () => (await snapshot(page)).appState?.files?.recent).toEqual(['file-receipt']);
  await page.locator('.file-preview').getByRole('button', { name: 'Files', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesDownloads');
  await page.getByRole('button', { name: 'Recents', exact: true }).click();
  await expect.poll(() => names(page)).toEqual(['cafe-receipt.pdf']);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Recents', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('combobox', { name: 'Sort files', exact: true })).toHaveValue('type');
  await expect(page.locator('.folder-grid')).toBeVisible();
  await expect.poll(() => names(page)).toEqual(['cafe-receipt.pdf']);
  await page.getByRole('button', { name: 'Browse', exact: true }).click();
  await expect.poll(() => names(page)).toEqual(['Downloads', 'On My Phone']);
});

test.describe('AC-078 actual file-response faults', () => {
  // Route interception must reach the file response; this scope tests network faults,
  // while independent production tests cover the installed offline worker.
  test.use({ serviceWorkers: 'block' });
  for (const payload of [
    { label: 'corrupt PNG', contentType: 'image/png', body: 'corrupt PNG bytes' },
    { label: 'unsupported HTML payload', contentType: 'text/html', body: '<!doctype html><title>Unsupported document</title><p>Not an image</p>' },
  ]) {
    test(`${payload.label} offers Retry and Back without a false FILE_OPENED`, async ({ page }) => {
      const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
      let responses = 0;
      const fileUrl = '**/assets/phase-1-5/dayra-timetable-render.png';
      await page.route(fileUrl, route => { responses += 1; return route.fulfill({ status: 200, contentType: payload.contentType, body: payload.body }); });
      await enterFiles(page);
      await fileRow(page, 'On My Phone').click();
      await fileRow(page, 'Saturday route.png').click();
      const unavailable = page.getByRole('status').filter({ hasText: 'Preview unavailable' });
      await expect(unavailable).toBeVisible();
      await expect(unavailable).toContainText('Try again or return to your files.');
      expect(responses).toBeGreaterThan(0);
      const failed = await snapshot(page);
      expect(failed.appState?.files?.recent ?? []).not.toContain('file-dayra-plan');
      expect(failed.journal.filter((event: { type: string; payload: { fileId?: string } }) => event.type === 'FILE_OPENED' && event.payload.fileId === 'file-dayra-plan')).toEqual([]);
      await page.locator('.file-preview').getByRole('button', { name: 'Files', exact: true }).click();
      await expect(page.getByRole('navigation', { name: 'Folder path' })).toHaveText('FilesOn My Phone');
      await fileRow(page, 'Saturday route.png').click();
      await expect(unavailable).toBeVisible();
      await page.unroute(fileUrl);
      await unavailable.getByRole('button', { name: 'Retry', exact: true }).click();
      await expect(page.locator('.document-image')).toBeVisible();
      await expect.poll(async () => page.locator('.document-image').evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect.poll(async () => (await snapshot(page)).appState?.files?.recent).toEqual(['file-dayra-plan']);
      const ready = await snapshot(page);
      expect(ready.journal.filter((event: { type: string; payload: { fileId?: string } }) => event.type === 'FILE_OPENED' && event.payload.fileId === 'file-dayra-plan')).toHaveLength(1);
      expect(errors).toEqual([]);
    });
  }
});
