import { expect, type Page } from '@playwright/test';

// Enter phone still exercises the real fullscreen gesture. App, keyboard and
// viewport scenarios then use the public exit control so the browser does not
// consume Escape or replace the configured viewport with the host display.
// Dedicated adaptive-system checks separately verify fullscreen entry/exit.
export async function enterBrowserMode(page: Page) {
  await expect(page.locator('.intro-scrim')).toHaveCount(0);
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  if (!await page.evaluate(() => !!document.fullscreenElement)) return;
  await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  const help = page.getByRole('dialog', { name: 'Help', exact: true });
  const immersive = help.getByRole('button', { name: 'Toggle immersive mode', exact: true });
  await expect(immersive).toHaveAttribute('aria-pressed', 'true');
  await immersive.click();
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
  await expect(page.locator('html')).not.toHaveAttribute('data-display-mode', 'fullscreen');
  const viewport = page.viewportSize();
  if (viewport) await expect.poll(() => page.evaluate(() => ({ width: innerWidth, height: innerHeight }))).toEqual(viewport);
  await help.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(help).toHaveCount(0);
}
