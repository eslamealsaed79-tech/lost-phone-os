import { expect, test, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

test.setTimeout(60_000);
async function openApp(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}
async function enter(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
}

test('Calendar Escape cancels only the active editor and preserves the original event', async ({ page }) => {
  await enter(page); await openApp(page, 'Calendar');
  await page.getByRole('button', { name: 'Add event', exact: true }).click();
  await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Unsaved calendar addition');
  await page.keyboard.press('Escape');
  await expect(page.locator('.qamar-calendar-editor')).toHaveCount(0);
  await expect(page.locator('.qamar-calendar')).toBeVisible();
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await page.locator('.event-row').filter({ hasText: 'Transit presentation' }).click();
  const title = await page.locator('.event-detail h2').innerText();
  await page.getByRole('button', { name: 'Edit event', exact: true }).click();
  await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Unsaved replacement title');
  await page.keyboard.press('Escape');
  await expect(page.locator('.qamar-calendar-editor')).toHaveCount(0);
  await expect(page.locator('.event-detail h2')).toHaveText(title);
  await page.reload();
  await expect(page.locator('.event-detail h2')).toHaveText(title);
  await page.keyboard.press('Escape');
  await expect(page.locator('.event-detail')).toHaveCount(0);
  await expect(page.locator('.qamar-calendar')).toBeVisible();
});

test('Messages Escape closes one local layer before leaving a thread and preserves the draft', async ({ page }) => {
  await enter(page); await openApp(page, 'Messages');
  await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  await composer.fill('Draft محفوظ');
  await page.getByRole('button', { name: 'Attach', exact: true }).click();
  await expect(page.locator('.attachment-picker')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.attachment-picker')).toHaveCount(0);
  await expect(composer).toHaveValue('Draft محفوظ');
  await page.locator('.thread-profile').click();
  await expect(page.locator('.detail-sheet')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.detail-sheet')).toHaveCount(0);
  await expect(composer).toHaveValue('Draft محفوظ');
  const image = page.locator('.app-messages .message-list img').first();
  await expect(image).toBeVisible();
  await image.click();
  await expect(page.locator('.attachment-preview')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.attachment-preview')).toHaveCount(0);
  await expect(composer).toHaveValue('Draft محفوظ');
  await page.keyboard.press('Escape');
  await expect(page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' })).toContainText('Draft محفوظ');
});

test('Mail Escape closes the picker before saving the same unsent draft', async ({ page }) => {
  await enter(page); await openApp(page, 'Mail');
  await page.getByRole('button', { name: 'Compose', exact: true }).click();
  await page.getByRole('textbox', { name: 'Recipient', exact: true }).fill('sara@example.com');
  await page.getByRole('textbox', { name: 'Subject', exact: true }).fill('Back stack draft');
  await page.getByRole('textbox', { name: 'Email body', exact: true }).fill('Keep this unsent body محفوظ.');
  await page.getByRole('button', { name: 'Attach file', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.mail-file-picker')).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('Keep this unsent body محفوظ.');
  await page.keyboard.press('Escape');
  await expect(page.locator('.compose-mail')).toHaveCount(0);
  const draft = page.locator('.mail-row').filter({ hasText: 'Back stack draft' });
  await expect(draft).toBeVisible();
  await draft.click();
  await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('Keep this unsent body محفوظ.');
});

test('Midan DM Escape closes nested details and picker before returning to its inbox', async ({ page }) => {
  await enter(page); await openApp(page, 'Midan');
  await page.getByRole('button', { name: 'Open messages', exact: true }).click();
  await page.locator('.midan-inbox-row').first().click();
  const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  await composer.fill('Midan draft');
  await page.getByRole('button', { name: 'Attach', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.attachment-picker')).toHaveCount(0);
  await expect(composer).toHaveValue('Midan draft');
  await page.locator('.thread-profile').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.detail-sheet')).toHaveCount(0);
  await expect(composer).toHaveValue('Midan draft');
  await page.keyboard.press('Escape');
  await expect(page.locator('.midan-inbox')).toBeVisible();
  await expect(page.locator('.midan-dm')).toHaveCount(0);
});
