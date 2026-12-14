import { expect, test, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

async function enter(page: Page, query = '') {
  await page.goto('./' + query);
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
}
async function open(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}

test('AC-022/098 production ignores dev query and keeps privileged controls outside Settings', async ({ page }) => {
  await enter(page, '?dev=1');
  expect(await page.evaluate(() => Object.keys(window).filter(key => /qamar|zustand/i.test(key)))).toEqual([]);
  await expect(page.locator('.dev-panel,.developer-panel')).toHaveCount(0);
  await open(page, 'Settings');
  const settings = page.locator('.app-settings');
  await expect(settings.getByRole('button', { name: /reset|developer/i })).toHaveCount(0);
  await settings.getByRole('button', { name: 'Date & time', exact: true }).click();
  await expect(settings).toContainText('Africa/Cairo');
  await expect(settings.locator('input,select')).toHaveCount(0);
  await settings.getByRole('button', { name: 'Settings', exact: false }).click();
  await settings.getByRole('button', { name: /About Qamar/ }).click();
  await expect(settings).toContainText('Qamar OS 1.5');
  await expect(settings).not.toContainText('0426');
});

test('AC-072 note title checklist pin folder ordering and restore survive reload', async ({ page }) => {
  await enter(page); await open(page, 'Notes');
  await page.getByRole('button', { name: 'New note', exact: true }).click();
  await page.getByRole('textbox', { name: 'Note title', exact: true }).fill('Completion ملاحظات');
  await page.getByRole('textbox', { name: 'Note body', exact: true }).fill('Independent mixed-language edit');
  await page.getByRole('button', { name: 'Add checklist item', exact: true }).click();
  await page.getByRole('textbox', { name: 'Checklist item', exact: true }).fill('Review production preview');
  await page.getByRole('checkbox', { name: 'Complete Review production preview', exact: true }).check();
  await page.getByRole('button', { name: 'Pin', exact: true }).click();
  const folder = page.getByRole('combobox', { name: 'Move note to folder', exact: true });
  const value = await folder.locator('option').nth(1).getAttribute('value');
  await folder.selectOption(value!);
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Note title', exact: true })).toHaveValue('Completion ملاحظات');
  await expect(page.getByRole('checkbox', { name: 'Complete Review production preview', exact: true })).toBeChecked();
  await expect(page.getByRole('button', { name: 'Unpin', exact: true })).toBeVisible();
  await expect(folder).toHaveValue(value!);
  await page.locator('.note-editor-top').getByRole('button', { name: 'Notes', exact: true }).click();
  await expect(page.locator('.note-card').first()).toContainText('Completion ملاحظات');
  await page.locator('.note-card').first().click();
  await page.getByRole('button', { name: 'Delete note', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('button', { name: 'Recently deleted', exact: true }).click();
  await page.locator('.note-card').filter({ hasText: 'Completion ملاحظات' }).click();
  await page.getByRole('button', { name: 'Restore note', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Note body', exact: true })).toHaveValue('Independent mixed-language edit');
});

test('AC-063 normalized contact search and SMS routing stay inside the phone', async ({ page }) => {
  await enter(page); await open(page, 'Contacts');
  await page.getByRole('textbox', { name: 'Search contacts', exact: true }).fill('سَارَة');
  await expect(page.locator('.app-contacts .contact-row')).toHaveCount(1);
  await page.locator('.app-contacts .contact-row').click();
  await expect(page.locator('.contact-detail')).toContainText('Sara Hassan');
  await expect(page.locator('a[href^="tel:"],a[href^="sms:"],a[href^="mailto:"]')).toHaveCount(0);
  await page.locator('.contact-detail').getByRole('button', { name: 'Messages', exact: true }).click();
  await expect(page.locator('.app-messages .thread-profile')).toContainText('Sara Hassan');
  const channel = await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('qamar-runtime-v2')!);
    const conversation = save.content.conversations.find((item: { id: string }) => item.id === save.appState.messages.selected);
    return conversation.channel ?? 'messages';
  });
  expect(channel).toBe('messages');
});

test('AC-089 local map search and keyboard pan require no external tiles or permissions', async ({ page, context }) => {
  const external: string[] = [];
  page.on('request', request => { if (!request.url().startsWith(new URL(test.info().project.use.baseURL!).origin)) external.push(request.url()); });
  await context.clearPermissions();
  await enter(page); await open(page, 'Maps');
  const search = page.locator('.qamar-maps input');
  await search.fill('Bean');
  await expect(page.locator('.map-place-row')).toHaveCount(1);
  await page.locator('.map-place-row').click();
  await expect(page.locator('.qamar-maps')).toContainText('Bean & Brick');
  const map = page.getByRole('region', { name: /Campus district map/ });
  await map.focus();
  const before = await page.locator('.district-map-art').getAttribute('style');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.district-map-art')).not.toHaveAttribute('style', before!);
  await page.reload();
  await expect(page.locator('.qamar-maps')).toContainText('Bean & Brick');
  expect(external).toEqual([]);
});

test('AC-046 incoming reply moves an older thread below pinned threads and updates unread timestamp', async ({ page }) => {
  test.setTimeout(45_000); // Includes the provider's actual eight-second reply delay.
  await enter(page); await open(page, 'Messages');
  const row = page.locator('.conversation-row').filter({ hasText: 'Kareem Mostafa' });
  // Select by authored contact name from this fixture; no injected narrative event.
  const target = (await row.count()) ? row : page.locator('.conversation-row').filter({ hasText: 'Kareem' });
  const oldTime = await target.locator('time').innerText();
  await target.click();
  await page.locator('.compose textarea').fill('version');
  await page.locator('.compose textarea').press('Enter');
  await page.locator('.app-messages .thread > .inline-back').click();
  await expect(target).toContainText("Thanks, I'll check it after the call.", { timeout: 15_000 });
  await expect(target.locator('.row-meta i')).toHaveText('1');
  await expect(target.locator('time')).not.toHaveText(oldTime);
  const order = await page.locator('.conversation-row .row-main > b').allTextContents();
  const position = order.findIndex(name => name.includes('Kareem'));
  expect(position).toBeGreaterThan(0);
  expect(order.slice(0, position).every(name => name.startsWith('⌖'))).toBe(true);
  expect(order.slice(position + 1).every(name => !name.startsWith('⌖'))).toBe(true);
  await target.click();
  await expect(page.locator('.message-list')).toContainText("Thanks, I'll check it after the call.");
  await expect.poll(() => page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('qamar-runtime-v2')!);
    return save.content.conversations.find((item: { id: string }) => item.id === save.appState.messages.selected).unreadCount;
  })).toBe(0);
});
