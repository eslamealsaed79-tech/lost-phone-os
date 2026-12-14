import { expect, test } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

test('AC-097 virtual rotation changes layout, persists and obeys rotation lock while fitting mobile', async ({ page }) => {
  // Two Help/Control Center cycles, a production reload and a viewport resize.
  // Keep each assertion's normal timeout; allow the whole sequence to finish.
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  await expect(page.getByRole('button', { name: /Rotate interface/ })).toBeDisabled();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Rotation lock', exact: true }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  await page.getByRole('button', { name: /Rotate interface/ }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('.device')).toHaveAttribute('data-interface-orientation', 'landscape');
  const box = (await page.locator('.device').boundingBox())!;
  expect(box.width).toBeGreaterThan(box.height);
  await page.reload();
  await expect(page.locator('.device')).toHaveAttribute('data-interface-orientation', 'landscape');
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Rotation lock', exact: true }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  await expect(page.getByRole('button', { name: /Rotate interface/ })).toBeDisabled();
  await page.setViewportSize({ width: 320, height: 568 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Help and game controls', exact: true })).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Go home', exact: true })).toBeInViewport();
});
