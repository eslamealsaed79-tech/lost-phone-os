import { expect, test, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

async function enter(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
}
async function open(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2')!));

test('AC-026 every installed app launches from search and every Utilities item launches', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page);
  const apps = (await saved(page)).content.apps as { id: string; label: { en: string } }[];
  expect(apps).toHaveLength(15);
  for (const app of apps) {
    await open(page, app.label.en);
    await expect(page.locator(`.app-${app.id}`)).toBeVisible();
    await expect(page.locator(`.app-${app.id} .app-content`)).not.toHaveText('Opening…');
  }
  for (const name of ['Calculator', 'Clock', 'Voice Memos']) {
    await page.getByRole('button', { name: 'Go home', exact: true }).click();
    await page.getByRole('button', { name: 'Home page 2', exact: true }).click();
    await page.getByRole('button', { name: 'Utilities', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'App folder', exact: true })).toBeVisible();
    await page.locator('.folder-sheet').getByRole('button', { name, exact: true }).click();
    await expect(page.locator('.app-view:not([hidden])')).toBeVisible();
    await expect(page.locator('.folder-sheet')).toHaveCount(0);
    expect((await saved(page)).current).toBe(apps.find(app => app.label.en === name)!.id);
  }
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Home page 1', exact: true }).click();
  await expect(page.locator('.home-screen .app-grid .app-item')).toHaveCount(8);
});

test('AC-031 relocking a protected note removes its body from background and switcher', async ({ page }) => {
  await enter(page); await open(page, 'Notes');
  await page.locator('.note-card').filter({ hasText: 'Private note' }).first().click();
  await page.getByRole('textbox', { name: 'Note passcode', exact: true }).fill('0426');
  await page.getByRole('button', { name: 'Unlock note', exact: true }).click();
  const privateBody = await page.getByRole('textbox', { name: 'Note body', exact: true }).inputValue();
  expect(privateBody.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  await expect(page.locator('.switcher-preview .preview-note')).toHaveText(privateBody);
  await page.getByRole('button', { name: 'Open Notes', exact: true }).click();
  await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  await expect(page.locator('.lock-screen')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Note body', exact: true })).toHaveCount(0);
  await page.keyboard.press('Alt+Tab');
  await expect(page.locator('.switcher-overlay')).toHaveCount(0);
  await expect(page.locator('.device-workspace')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('.device-workspace')).toHaveAttribute('inert', '');
  await expect(page.locator('.app-notes .note-editor')).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath('protected-note-locked.png') });
  await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unlock note', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  await expect(page.locator('.preview-redacted')).toHaveText('Private note · Locked');
  await expect(page.locator('.switcher-preview .preview-note')).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath('protected-note-redacted-switcher.png') });
});

test('AC-039 grouped individual dismissal and clear preserve unread message badges', async ({ page }) => {
  test.setTimeout(45_000);
  await enter(page); await open(page, 'Messages');
  await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  await page.locator('.compose textarea').fill('hello notification grouping review');
  await page.locator('.compose textarea').press('Enter');
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await expect.poll(async () => (await saved(page)).notifications.filter((item: { appId: string }) => item.appId === 'messages').length, { timeout: 20_000 }).toBe(3);
  const before = await saved(page);
  const badge = await page.locator('.dock .app-badge').innerText();
  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  const group = page.locator('.notification-group').filter({ has: page.getByRole('heading', { name: 'Messages', exact: true }) });
  const count = await group.locator('.notification-with-dismiss').count();
  expect(count).toBeGreaterThan(1);
  await group.locator('.notification-with-dismiss').first().getByRole('button', { name: /^Dismiss / }).click();
  await expect(group.locator('.notification-with-dismiss')).toHaveCount(count - 1);
  const after = await saved(page);
  const removed = before.notifications.filter((item: { id: string }) => !after.notifications.some((next: { id: string }) => next.id === item.id));
  expect(removed).toHaveLength(1);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.reload();
  await expect(page.locator('.dock .app-badge')).toHaveText(badge);
  expect((await saved(page)).notifications.some((item: { id: string }) => item.id === removed[0].id)).toBe(false);
  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.locator('.notification-group')).toHaveCount(0);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.reload();
  await expect(page.locator('.dock .app-badge')).toHaveText(badge);
  expect((await saved(page)).notifications).toEqual([]);
  await open(page, 'Messages');
  await expect(page.locator('.thread')).toBeVisible();
  await page.locator('.app-messages .bubble').last().scrollIntoViewIfNeeded();
  await expect.poll(async () => (await saved(page)).content.conversations.find((item: { id: string }) => item.id === 'conv-sara').unreadCount).toBe(0);
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await expect.poll(async () => Number(await page.locator('.dock .app-badge').textContent().catch(() => '0'))).toBeLessThan(Number(badge));
});

test('AC-097 all supported simulated setting values and observable controls persist', async ({ page }) => {
  // This compound scenario includes 69 real slider key presses, multiple panels
  // and two reloads; retain every action/assertion within the all-app 60s budget.
  test.setTimeout(60_000);
  await enter(page); await open(page, 'Settings');
  for (const name of ['Wi-Fi', 'Bluetooth', 'Airplane mode', 'Do Not Disturb', 'Rotation lock']) {
    const control = page.getByRole('switch', { name, exact: true });
    const before = await control.getAttribute('aria-checked');
    await control.click(); await expect(control).toHaveAttribute('aria-checked', before === 'true' ? 'false' : 'true');
  }
  const brightness = page.getByRole('slider', { name: 'Display brightness', exact: true });
  await brightness.focus(); await brightness.press('End');
  for (let step = 0; step < 27; step++) await brightness.press('ArrowLeft');
  const volume = page.getByRole('slider', { name: 'Sound volume', exact: true });
  await volume.focus(); await volume.press('Home');
  for (let step = 0; step < 42; step++) await volume.press('ArrowRight');
  await expect(page.locator('.screen')).toHaveAttribute('style', /brightness\(0\.73\)/);
  await page.getByRole('button', { name: 'Appearance Light', exact: true }).click();
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  await page.locator('.app-settings .inline-back').click();
  await page.getByRole('button', { name: 'Wallpaper', exact: true }).click();
  await page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true }).click();
  await page.locator('.app-settings .inline-back').click();
  await page.getByRole('button', { name: 'Notification previews', exact: true }).click();
  await page.getByRole('button', { name: 'Never', exact: true }).click();
  await page.locator('.app-settings .inline-back').click();
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Flashlight', exact: true }).click();
  await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  const before = await saved(page);
  await page.reload();
  const after = await saved(page);
  expect(after.settings).toEqual(before.settings);
  expect(after.appState.settings.notificationPreview).toBe('never');
  await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
  await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  for (const [name, key] of [['Wi-Fi', 'wifi'], ['Bluetooth', 'bluetooth'], ['Airplane mode', 'airplaneMode'], ['Do Not Disturb', 'doNotDisturb'], ['Rotation lock', 'rotationLock'], ['Flashlight', 'flashlight']] as const) await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', String(before.settings[key]));
  await expect(page.getByRole('slider', { name: 'Brightness', exact: true })).toHaveValue('0.73');
  await expect(page.getByRole('slider', { name: 'Volume', exact: true })).toHaveValue('0.42');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await open(page, 'Settings');
  await page.getByRole('button', { name: 'Language & Region English', exact: true }).click();
  await page.getByRole('button', { name: 'العربية', exact: true }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('button', { name: /^العربية/ })).toHaveAttribute('aria-pressed', 'true');
});
