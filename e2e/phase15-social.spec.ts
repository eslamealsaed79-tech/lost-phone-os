import { expect, test, type Page } from '@playwright/test';

async function openApp(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}

test('Midan displays independent real story media and keeps its DMs separate from Messages', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  await page.goto('./');
  await openApp(page, 'Midan');
  const laila = page.locator('.midan-story-chip').filter({ hasText: 'Laila' });
  await laila.click();
  await page.getByRole('button', { name: 'Pause story', exact: true }).click();
  const story = page.locator('.midan-story-media img');
  await expect(story).toBeVisible();
  await expect.poll(() => story.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(page.locator('.midan-story-caption')).toContainText('مرجع قديم');
  await page.getByRole('button', { name: 'Close story', exact: true }).click();
  await expect(laila).toHaveClass(/viewed/);
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  await expect(page.locator('.midan-inbox-row')).toHaveCount(2);
  await page.locator('.midan-inbox-row').first().click();
  const text = 'رسالة ميدان مستقلة — see you soon';
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.locator('.app-social .bubble').filter({ hasText: text })).toBeVisible();
  await page.reload();
  await expect(page.locator('.app-social .bubble').filter({ hasText: text })).toBeVisible();
  await openApp(page, 'Messages');
  await expect(page.locator('.app-messages .conversation-row')).toHaveCount(11);
  await expect(page.locator('.app-messages')).not.toContainText(text);
});
