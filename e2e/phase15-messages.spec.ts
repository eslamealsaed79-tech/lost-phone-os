import { expect, test, type Page } from '@playwright/test';

async function enter(page: Page) {
  await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  await page.goto('./');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill('Messages');
  await page.locator('.search-results').getByRole('button', { name: 'Messages', exact: true }).click();
}
async function thread(page: Page, name: string) {
  await page.locator('.conversation-row').filter({ hasText: name }).click();
}
async function list(page: Page) {
  await page.locator('.app-messages .thread > .inline-back').click();
}
async function action(page: Page, messageText: string, action: string) {
  await page.locator('.message-row').filter({ hasText: messageText }).getByRole('button', { name: 'Message actions', exact: true }).click();
  await page.getByRole('button', { name: action, exact: true }).click();
}

test('text, reply and attachment drafts remain independent across threads and reload', async ({ page }) => {
  await enter(page); await thread(page, 'Sara Hassan');
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill('مسودة سارة — coffee later');
  const quote = await page.locator('.bubble').last().locator(':scope > span').first().innerText();
  await page.locator('.message-menu').last().click();
  await page.getByRole('button', { name: 'Reply', exact: true }).click();
  await page.getByRole('button', { name: 'Attach', exact: true }).click();
  await page.locator('.picker-media button').first().click();
  const attachment = await page.locator('.attachment-drafts').innerText();
  await list(page); await thread(page, 'Omar Khaled');
  await expect(page.getByRole('textbox', { name: 'Message text', exact: true })).toHaveValue('');
  await expect(page.locator('.attachment-drafts,.reply-preview')).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill('مسودة عمر — final slide');
  await list(page); await thread(page, 'Sara Hassan'); await page.reload();
  await expect(page.getByRole('textbox', { name: 'Message text', exact: true })).toHaveValue('مسودة سارة — coffee later');
  await expect(page.locator('.reply-preview')).toContainText(quote);
  await expect(page.locator('.attachment-drafts')).toHaveText(attachment, { useInnerText: true });
  await list(page); await thread(page, 'Omar Khaled');
  await expect(page.getByRole('textbox', { name: 'Message text', exact: true })).toHaveValue('مسودة عمر — final slide');
});

test('Arabic normalization finds the matching older message and jumps to its snippet', async ({ page }) => {
  await enter(page);
  // The authored line uses أسماء; the query uses إ and vowel marks.
  await page.getByRole('textbox', { name: 'Search messages', exact: true }).fill('إسمَاء');
  await expect(page.locator('.conversation-row')).toHaveCount(1);
  await expect(page.locator('.conversation-row')).toContainText('بظبط أسماء المحطات');
  await page.locator('.conversation-row').click();
  await expect(page.locator('.bubble').filter({ hasText: 'بظبط أسماء المحطات' })).toBeInViewport();
  await page.getByRole('textbox', { name: 'Search this conversation', exact: true }).fill('اسماء');
  await expect(page.locator('.matched-message')).toHaveCount(1);
  await expect(page.locator('.matched-message')).toContainText('أسماء');
});

test('reply, reaction, forwarding and local deletion persist with the correct message', async ({ page }) => {
  await enter(page); await thread(page, 'Sara Hassan');
  const text = 'ملاحظة تحقق مستقلة — regression 15';
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await action(page, text, 'React ♥');
  await expect(page.locator('.bubble').filter({ hasText: text })).toContainText('♥');
  await action(page, text, 'Reply');
  const reply = 'رد على الملاحظة المحددة';
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(reply);
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.locator('.bubble').filter({ hasText: reply }).locator('blockquote')).toHaveText(text);
  // Exclude the reply quote when opening the source menu.
  const source = page.locator('.message-row').filter({ has: page.locator('.bubble > span').filter({ hasText: text }) }).first();
  await source.getByRole('button', { name: 'Message actions', exact: true }).click();
  await page.getByRole('button', { name: 'Forward', exact: true }).click();
  await page.getByRole('dialog', { name: 'Forward message', exact: true }).getByRole('button', { name: 'Omar Khaled', exact: true }).click();
  await list(page); await thread(page, 'Omar Khaled');
  await expect(page.locator('.bubble').filter({ hasText: text })).toContainText('Forwarded');
  await action(page, text, 'Delete locally'); await page.reload();
  await expect(page.locator('.bubble').last()).toContainText('Message deleted');
  await expect(page.locator('.bubble > span').filter({ hasText: text })).toHaveCount(0);
  await list(page); await thread(page, 'Sara Hassan');
  await expect(page.locator('.bubble').filter({ hasText: reply }).locator('blockquote')).toHaveText(text);
});

test('virtual airplane queue reconnects once and incoming messages preserve older reading position', async ({ page }) => {
  test.setTimeout(45_000); // Includes the provider's real two-burst delay on the low-worker Windows run.
  await enter(page); await thread(page, 'Sara Hassan');
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Airplane mode', exact: true }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  const text = 'صباح الخير — مراجعة الاتصال';
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  const outgoing = page.locator('.bubble').filter({ hasText: text });
  await expect(outgoing.getByLabel('queued', { exact: true })).toBeVisible();
  await page.waitForTimeout(1300); // Beyond sent/delivered deadlines while virtual connectivity is disabled.
  await expect(outgoing.getByLabel('queued', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Airplane mode', exact: true }).click();
  // Airplane mode deliberately disables Wi-Fi; turning it off leaves Wi-Fi under the player's control.
  await page.getByRole('button', { name: 'Wi-Fi', exact: true }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(outgoing.getByLabel('delivered', { exact: true })).toBeVisible();
  const messages = page.locator('.app-messages .message-list');
  await messages.evaluate(element => { element.scrollTop = 0; });
  await expect(page.getByRole('button', { name: 'New messages ↓', exact: true })).toBeVisible({ timeout: 14000 });
  expect(await messages.evaluate(element => element.scrollTop)).toBeLessThan(5);
  await page.getByRole('button', { name: 'New messages ↓', exact: true }).click();
  await expect(page.locator('.bubble').filter({ hasText: 'صباح الفل يا ميرو' })).toHaveCount(1);
  await expect(page.locator('.bubble').filter({ hasText: 'انتي نزلتي ولا لسه؟' })).toHaveCount(1, { timeout: 14000 });
  await expect(outgoing.getByLabel('read', { exact: true })).toBeVisible();
});

test('composition Enter, Home and Escape preserve the Arabic draft and do not send', async ({ page }) => {
  await enter(page); await thread(page, 'Sara Hassan');
  const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  const draft = 'تكوين عربي لم يكتمل';
  await composer.fill(draft);
  for (const key of ['Enter', 'Home', 'Escape']) {
    await composer.dispatchEvent('keydown', { key, code: key, isComposing: true, bubbles: true });
  }
  await expect(composer).toHaveValue(draft);
  await expect(page.locator('.thread')).toBeVisible();
  await expect(page.locator('.bubble').filter({ hasText: draft })).toHaveCount(0);
  await composer.press('Home');
  await expect(page.locator('.thread')).toBeVisible();
  await composer.press('End'); await composer.press('Shift+Enter');
  await expect(composer).toHaveValue(`${draft}\n`);
});

test('group participants, gated attachment picker and local document route are consistent', async ({ page }) => {
  await enter(page); await thread(page, 'Transit project');
  await expect(page.locator('.group-author')).toContainText(['Omar Khaled', 'Salma Fathy']);
  await page.getByRole('button', { name: 'Attach', exact: true }).click();
  await expect(page.locator('.attachment-picker')).toBeVisible();
  await expect(page.locator('.attachment-picker')).not.toContainText('A good day.txt');
  await page.locator('.picker-media button').first().click();
  const text = 'مرفق المشروع — تحقق محلي';
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  const sent = page.locator('.bubble').filter({ hasText: text });
  await expect(sent.locator('.attachment-photo img')).toBeVisible();
  await sent.locator('.attachment-photo').click();
  await expect(page.getByRole('dialog').locator('img')).toBeVisible();
  await page.getByRole('button', { name: 'Close attachment', exact: true }).click();
  await page.getByRole('button', { name: 'Updated seminar room.pdf', exact: true }).click();
  await expect(page.locator('.app-files .file-preview .document-pages img').first()).toBeVisible();
  await expect(page.locator('.app-files')).toContainText('Updated seminar room');
});
