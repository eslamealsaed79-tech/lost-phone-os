import { expect, test, type Locator, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

// Each scenario traverses several lazy app modules on this low-worker Windows host.
test.setTimeout(60_000);

async function enter(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
}
async function openApp(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}
async function contrast(locator: Locator) {
  return locator.evaluate(element => {
    const channels = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
    const luminance = (color: string) => channels(color).map(value => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }).reduce((total, value, index) => total + value * [0.2126, 0.7152, 0.0722][index], 0);
    const foreground = getComputedStyle(element).color;
    let ancestor: Element | null = element;
    let background = 'rgb(255, 255, 255)';
    while (ancestor) {
      const color = getComputedStyle(ancestor).backgroundColor;
      if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') { background = color; break; }
      ancestor = ancestor.parentElement;
    }
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return { foreground, background, ratio: (values[0] + 0.05) / (values[1] + 0.05) };
  });
}

test('modal keyboard scope wraps, returns focus and excludes suspended apps', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Notes');
  await openApp(page, 'Messages');
  await expect(page.locator('.app-notes')).toHaveAttribute('inert', '');
  const trigger = page.getByRole('button', { name: 'Control Center', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Control Center', exact: true });
  const controls = dialog.locator('button:visible:not(:disabled),input:visible:not(:disabled)');
  await expect(controls.first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(controls.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(controls.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  for (let index = 0; index < 16; index++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[inert],[hidden],[aria-hidden="true"]'))).toBe(false);
  }
});

test('dark incoming messages, recording titles and mail body meet normal text contrast', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Settings');
  await page.locator('.app-settings').getByRole('button', { name: /Appearance/ }).click();
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  await openApp(page, 'Messages');
  await page.locator('.conversation-row').first().click();
  expect((await contrast(page.locator('.app-messages .message-row:not(.mine) .bubble').first())).ratio).toBeGreaterThanOrEqual(4.5);
  await openApp(page, 'Voice Memos');
  expect((await contrast(page.locator('.app-voice-memos .memo-row b').first())).ratio).toBeGreaterThanOrEqual(4.5);
  await openApp(page, 'Mail');
  await page.locator('.app-mail .mail-row').filter({ hasText: 'Updated seminar room' }).click();
  expect((await contrast(page.locator('.app-mail .mail-body').first())).ratio).toBeGreaterThanOrEqual(4.5);
});

test('reduced motion and responsive 200 percent zoom equivalent retain working controls', async ({ page }) => {
  // Half of 1366x768 is a responsive 200% zoom equivalent, not a physical-device claim.
  await page.setViewportSize({ width: 683, height: 384 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enter(page);
  const dockMessages = page.locator('.dock').getByRole('button', { name: 'Messages', exact: true });
  await dockMessages.scrollIntoViewIfNeeded();
  await dockMessages.click();
  await expect(page.locator('.app-messages')).toBeVisible();
  await openApp(page, 'Calculator');
  const keys = page.locator('.app-calculator .calc-keys');
  for (const name of ['7', '×', '8', '=']) await keys.getByRole('button', { name, exact: true }).click();
  await expect(page.locator('.app-calculator .calc-display b')).toHaveText('56');
  await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Help', exact: true })).toBeVisible();
  expect(await page.locator('.help-overlay').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
});
