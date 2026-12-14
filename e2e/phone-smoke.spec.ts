import { expect, test, type Page } from '@playwright/test';

const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on('pageerror', error => errors.push(error.message));
});
test.afterEach(({ page }) => {
  expect.soft(browserErrors.get(page) ?? [], 'No uncaught browser errors').toEqual([]);
});

async function enter(page: Page, developer = false) {
  await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  await page.goto(developer ? './?dev=1' : './');
  await expect(page.locator('.home-screen')).toBeVisible();
}

async function openApp(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}

test('entry notice explains the fictional boundary', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.intro-scrim')).toBeVisible();
  await expect(page.locator('.intro-card')).toContainText(/fictional|خيال/i);
});

test('sends Arabic and English messages and preserves the thread across Home and reload', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Messages');
  await expect(page.locator('.conversation-row')).toHaveCount(11);
  await page.locator('.conversation-row').first().click();
  const text = 'تمام، أشوفك بكرة — project review at 6:30';
  const composer = page.locator('.compose textarea');
  await composer.fill(text);
  await composer.press('Enter');
  await expect(page.locator('.bubble').filter({ hasText: text })).toBeVisible();
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await openApp(page, 'Messages');
  await expect(page.locator('.thread')).toBeVisible();
  await page.reload();
  await expect(page.locator('.bubble').filter({ hasText: text })).toBeVisible();
  await expect(composer).toHaveValue('');
});

test('switches suspended apps and restores the selected conversation', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Messages');
  await page.locator('.conversation-row').first().click();
  await openApp(page, 'Photos');
  await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  await expect(page.locator('.switcher-overlay')).toBeVisible();
  await page.locator('.switcher-card').filter({ hasText: 'Messages' }).getByRole('button', { name: 'Open Messages', exact: true }).click();
  await expect(page.locator('.thread')).toBeVisible();
});

test('rejects an incorrect fictional passcode and unlocks without losing app state', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Messages');
  await page.locator('.conversation-row').first().click();
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  await expect(page.locator('.lock-screen')).toBeVisible();
  await expect(page.locator('.device-workspace')).toHaveAttribute('aria-hidden', 'true');
  await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  for (const digit of '1111') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.locator('.pass-error')).toBeVisible();
  for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.locator('.lock-screen')).toHaveCount(0);
  await expect(page.locator('.thread')).toBeVisible();
});

test('Control Center settings have observable effects and persist after reload', async ({ page }) => {
  test.setTimeout(45_000); // Production reload plus multiple settings under the concurrent Windows QA session.
  await enter(page);
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  const panel = page.locator('.control-overlay');
  await panel.getByRole('button', { name: /Wi.Fi/i }).click();
  await panel.getByRole('button', { name: /dark mode/i }).click();
  await panel.getByRole('slider', { name: 'Brightness', exact: true }).fill('0.65');
  await page.reload();
  await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await expect(panel.getByRole('slider', { name: 'Brightness', exact: true })).toHaveValue('0.65');
  await expect(panel.getByRole('button', { name: /Wi.Fi/i })).toHaveAttribute('aria-pressed', 'false');
});

test('notification deep links to a conversation and dismissal survives reload', async ({ page }) => {
  await enter(page);
  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await expect(page.locator('.notification-card').first()).toBeVisible();
  await page.locator('.notification-card').filter({ hasText: 'Sara Hassan' }).first().click();
  await expect(page.locator('.thread')).toBeVisible();
  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await expect(page.locator('.notification-card')).toHaveCount(0);
});

test('Do Not Disturb suppresses banners while retaining fictional message notifications', async ({ page }) => {
  await enter(page);
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Do Not Disturb', exact: true }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await openApp(page, 'Messages');
  await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).first().click();
  await page.locator('.compose textarea').fill('صباح الخير'); await page.locator('.compose textarea').press('Enter');
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await expect(page.locator('.notification-card').filter({ hasText: 'صباح الفل يا ميرو' })).toBeVisible({ timeout: 16000 });
  await expect(page.locator('.notification-banner')).toHaveCount(0);
});

test('fictional call controls preserve contact and speaker state', async ({ page }) => {
  await enter(page, true);
  const incoming = page.getByRole('button', { name: 'Incoming call', exact: true });
  if (await incoming.isVisible()) {
    test.info().annotations.push({ type: 'environment', description: 'Development-only incoming fixture: decline and answer. Public build excludes these controls.' });
    await incoming.click();
    const ringing = page.getByRole('dialog', { name: 'Incoming call', exact: true });
    await expect(ringing).toContainText('Ringing');
    await ringing.getByRole('button', { name: 'Decline', exact: true }).click();
    await expect(ringing).toHaveCount(0);
    await incoming.click();
    await ringing.getByRole('button', { name: 'Answer', exact: true }).click();
  } else {
    test.info().annotations.push({ type: 'environment', description: 'Optimized normal-player provider call. Incoming answer/cancellation also covered in maps-phone.test.tsx and targeted dev browser evidence.' });
    await openApp(page, 'Phone');
    await page.getByRole('button', { name: 'Contacts', exact: true }).click();
    await page.locator('.phone-contact-row').filter({ hasText: 'Sara Hassan' }).click();
    await page.getByRole('button', { name: 'Call', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Call', exact: true })).toContainText('Calling');
  }
  const call = page.locator('.qamar-call');
  await expect(call).toContainText('Connected', { timeout: 12_000 });
  await expect(call.getByRole('status', { name: 'Call duration', exact: true })).toHaveText(/\d+:\d\d/);
  await expect(call).toContainText('Recording unavailable');
  // Only characters with an authored call script offer a transcript.
  if (await call.getByRole('button', { name: 'Transcript', exact: true }).count()) {
    await call.getByRole('button', { name: 'Transcript', exact: true }).click();
    await expect(call.locator('.call-transcript')).toBeVisible();
  }
  await call.getByRole('button', { name: 'Speaker', exact: true }).click();
  await expect(call.getByRole('button', { name: 'Speaker', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await call.getByRole('button', { name: 'End call', exact: true }).click();
  await expect(call).toHaveCount(0);
});

test('pointer gestures page Home, return Home, open multitasking and pull notifications', async ({ page }) => {
  await enter(page);
  const settle = () => expect(page.locator('.screen')).toHaveAttribute('data-motion-count', '0');
  const swipe = async (x1: number, y1: number, x2: number, y2: number, hold = false) => {
    await page.mouse.move(x1, y1);
    await page.mouse.down();
    // A quick Home swipe needs real samples: a single mouse move can spend
    // >420ms in a busy browser and be interpreted as the deliberate held swipe.
    await page.mouse.move(x2, y2, { steps: 4 });
    if (hold) await page.waitForTimeout(450); // Deliberate physical swipe-and-hold duration.
    await page.mouse.up();
  };
  // Motion publishes its count when a spring first starts. On fresh Home the
  // counter is absent. Once we move, require an explicit zero after every flight.
  await expect(page.locator('.screen:not([data-motion-count]), .screen[data-motion-count="0"]')).toBeVisible();
  const screen = (await page.locator('.screen').boundingBox())!;
  await swipe(screen.x + screen.width * .8, screen.y + screen.height * .5, screen.x + screen.width * .2, screen.y + screen.height * .5);
  await expect(page.getByRole('button', { name: 'Home page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  const homeSwipe = async (hold = false) => {
    await settle();
    const bar = (await page.locator('.home-indicator').boundingBox())!;
    await swipe(bar.x + bar.width / 2, bar.y + bar.height / 2, bar.x + bar.width / 2, bar.y - 210, hold);
  };
  await openApp(page, 'Messages');
  await homeSwipe();
  await expect(page.locator('.home-screen')).toBeVisible();
  await openApp(page, 'Messages');
  await homeSwipe(true);
  await expect(page.locator('.switcher-overlay')).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await settle();
  const status = (await page.locator('.status-bar').boundingBox())!;
  const currentScreen = (await page.locator('.screen').boundingBox())!;
  await swipe(status.x + 45, status.y + status.height / 2, status.x + 45, currentScreen.y + currentScreen.height * .45);
  await expect(page.locator('.notifications-overlay')).toBeVisible();
});

test('calculator handles subtraction, repeated multiplication, decimals and invalid division', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Calculator');
  const keys = page.locator('.calc-keys');
  for (const key of ['8', '−', '3', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  await expect(page.locator('.calc-display b')).toHaveText('5');
  await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  for (const key of ['2', '×', '3', '×', '4', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  await expect(page.locator('.calc-display b')).toHaveText('24');
  await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  for (const key of ['0', '.', '1', '+', '0', '.', '2', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  await expect(page.locator('.calc-display b')).toHaveText('0.3');
  await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  for (const key of ['8', '÷', '0', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  await expect(page.locator('.calc-display b')).toHaveText('Error');
});

test('edits a note and preserves its text after reload', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Notes');
  await page.locator('.note-card').first().click();
  await page.locator('.note-editor textarea').fill('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
  await page.reload();
  await expect(page.locator('.note-editor textarea')).toHaveValue('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
});

test('reset requires confirmation and restores the initial device', async ({ page }) => {
  await enter(page); await openApp(page, 'Settings');
  await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.locator('.game-confirm')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.locator('.home-screen')).toBeVisible();
  await page.reload(); await expect(page.locator('.home-screen')).toBeVisible();
});

test('language changes preserve natural Arabic and mixed content directions', async ({ page }) => {
  await enter(page); await openApp(page, 'Settings');
  await page.getByRole('button', { name: /Language.*Region/i }).click();
  await page.getByRole('button', { name: 'العربية', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.getByRole('button', { name: 'الشاشة الرئيسية', exact: true }).click();
  await page.getByRole('button', { name: 'بحث', exact: true }).click();
  await page.getByRole('textbox', { name: 'بحث في الهاتف', exact: true }).fill('الرسائل');
  await page.locator('.search-results').getByRole('button', { name: 'الرسائل', exact: true }).click();
  await page.locator('.conversation-row').first().click();
  await expect(page.locator('.bubble').first()).toHaveAttribute('dir', 'auto');
  await expect(page.locator('.bubble').first()).toContainText(/[\u0600-\u06ff]/u);
});

test('photo viewer zoom, metadata, favorites, deletion and restore persist', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Photos');
  await expect(page.locator('.photo-grid button').first()).toBeVisible();
  // Capture additions extend the enhanced library without changing this deletion/restore contract.
  const initialCount = await page.locator('.photo-grid button').count();
  expect(initialCount).toBeGreaterThanOrEqual(33);
  await page.locator('.photo-grid button').first().click();
  await expect(page.locator('.photo-viewer img')).toBeVisible();
  await page.getByRole('button', { name: 'Zoom photo', exact: true }).click();
  await expect(page.locator('.photo-pan img')).toHaveAttribute('style', /scale\(2\)/);
  await page.getByRole('button', { name: 'Photo information', exact: true }).click();
  await expect(page.locator('.photo-info')).toBeVisible();
  await page.getByRole('button', { name: 'Favorite photo', exact: true }).click();
  const favorite = await page.getByRole('button', { name: 'Favorite photo', exact: true }).getAttribute('aria-pressed');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Favorite photo', exact: true })).toHaveAttribute('aria-pressed', favorite!);
  await page.getByRole('button', { name: 'Delete photo', exact: true }).click();
  await expect(page.locator('.photo-grid button')).toHaveCount(initialCount - 1);
  await page.getByRole('button', { name: 'Albums', exact: true }).click();
  await page.getByRole('button', { name: /Recently deleted/ }).click();
  await page.locator('.photo-grid button').first().click();
  await page.getByRole('button', { name: 'Restore photo', exact: true }).click();
  await expect(page.locator('.photo-grid button')).toHaveCount(0);
});

test('locked files reject a wrong passcode and recheck session access after reload', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Files');
  await page.locator('.file-row').filter({ hasText: 'On My Phone' }).click();
  await page.locator('.file-row').filter({ hasText: 'Locked' }).first().click();
  await page.getByLabel('File passcode', { exact: true }).fill('0000');
  await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Incorrect passcode');
  await page.getByLabel('File passcode', { exact: true }).fill('0426');
  await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  await expect(page.locator('.unlock-form')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.unlock-form')).toBeVisible();
  await page.getByLabel('File passcode', { exact: true }).fill('0426');
  await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  await expect(page.locator('.files-view')).toBeVisible();
});

test('mail compose sends locally, stores the thread, archives and restores it', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Mail');
  await page.getByRole('button', { name: 'Compose', exact: true }).click();
  await page.getByRole('textbox', { name: 'Recipient', exact: true }).fill('sara@example.test');
  await page.getByRole('textbox', { name: 'Subject', exact: true }).fill('Coffee after the presentation');
  await page.getByRole('textbox', { name: 'Email body', exact: true }).fill('تمام، نتقابل الساعة ستة. See you there!');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(page.locator('.mail-folders').getByRole('button', { name: 'Drafts', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' }).click();
  await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('تمام، نتقابل الساعة ستة. See you there!');
  await page.getByRole('button', { name: 'Send locally', exact: true }).click();
  await expect(page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' })).toBeVisible();
  await expect(page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' })).toHaveCount(1);
  await page.reload();
  await page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' }).click();
  await expect(page.locator('.mail-body')).toContainText('See you there!');
  await page.getByRole('button', { name: 'Archive', exact: true }).click();
  await page.getByRole('navigation', { name: 'Mailboxes', exact: true }).getByRole('button', { name: 'Archive', exact: true }).click();
  await page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' }).click();
  await page.getByRole('button', { name: 'Move to Inbox', exact: true }).click();
  await page.getByRole('navigation', { name: 'Mailboxes', exact: true }).getByRole('button', { name: 'Inbox', exact: true }).click();
  await expect(page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' })).toBeVisible();
});

test('fictional browser supports back, forward, bookmarks and independent tabs', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Browser');
  await page.locator('.browser-link').first().click();
  await expect(page.locator('.fictional-page')).toBeVisible();
  const title = await page.locator('.fictional-page h2').innerText();
  await page.getByRole('button', { name: 'Back in browser', exact: true }).click();
  await expect(page.locator('.fictional-page')).toHaveCount(0);
  await page.getByRole('button', { name: 'Forward', exact: true }).click();
  await expect(page.locator('.fictional-page h2')).toHaveText(title);
  await expect(page.locator('.site-transit')).toBeVisible();
  await expect(page.locator('.site-sections')).toContainText('Library Square');
  await page.getByRole('button', { name: 'Cafe menu', exact: true }).click();
  await expect(page.locator('.site-cafe')).toBeVisible();
  await expect(page.locator('.site-sections')).toContainText('Cinnamon pastry');
  await page.getByRole('button', { name: 'Back in browser', exact: true }).click();
  await expect(page.locator('.fictional-page h2')).toHaveText(title);
  const bookmark = page.getByRole('button', { name: 'Bookmark page', exact: true });
  if (await bookmark.getAttribute('aria-pressed') !== 'true') await bookmark.click();
  await page.getByRole('button', { name: 'Bookmarks', exact: true }).click();
  await expect(page.locator('.browser-link').filter({ hasText: title })).toBeVisible();
  await page.getByRole('button', { name: '1 Tabs', exact: true }).click();
  await page.getByRole('button', { name: 'New tab', exact: true }).click();
  await expect(page.getByRole('button', { name: '2 Tabs', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: '2 Tabs', exact: true })).toBeVisible();
});

test('social likes, comments and saved posts persist', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Midan');
  const post = page.locator('.midan-post').first();
  const like = post.getByRole('button', { name: 'Like post', exact: true });
  if (await like.getAttribute('aria-pressed') !== 'true') await like.click();
  await post.getByRole('button', { name: 'View comments', exact: true }).click();
  await page.getByRole('textbox', { name: 'Write a comment', exact: true }).fill('Looks lovely — المكان جميل');
  await page.getByRole('button', { name: 'Post comment', exact: true }).click();
  await expect(page.locator('.midan-comments-list')).toContainText('المكان جميل');
  await page.getByRole('button', { name: 'Back to posts', exact: true }).click();
  const save = post.getByRole('button', { name: 'Save post', exact: true });
  if (await save.count()) await save.click();
  await page.reload();
  await expect(page.locator('.midan-post').first().getByRole('button', { name: 'Like post', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.midan-post').first()).toContainText('المكان جميل');
  await page.getByRole('button', { name: 'Saved', exact: true }).click();
  await expect(page.locator('.midan-post').first()).toBeVisible();
  await expect(page.locator('.midan-post').first()).toContainText('المكان جميل');
});

test('voice memos decode local audio, play, pause, seek and retain a renamed title', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Voice Memos');
  await expect(page.locator('.memo-row')).toHaveCount(5);
  await page.locator('.memo-row').first().click();
  const audio = page.locator('audio[aria-label="Recording playback"]');
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => Number.isFinite(element.duration) && element.duration > 0)).toBe(true);
  await audio.evaluate((element: HTMLAudioElement) => element.play());
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0);
  await audio.evaluate((element: HTMLAudioElement) => element.pause());
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.paused)).toBe(true);
  await audio.evaluate((element: HTMLAudioElement) => { element.currentTime = Math.min(0.5, element.duration / 2); });
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0.1);
  await page.getByRole('button', { name: 'Rename', exact: true }).click();
  await page.getByRole('textbox', { name: 'Recording title', exact: true }).fill('Evening piano practice');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('.voice-hero')).toContainText('Evening piano practice');
});

test('calendar creates an event using virtual time, edits it and deletes it', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Calendar');
  await page.getByRole('button', { name: 'Add event', exact: true }).click();
  await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Coffee with friends');
  await page.getByRole('textbox', { name: 'Event location', exact: true }).fill('مقهى الحي');
  await page.getByRole('button', { name: 'Save event', exact: true }).click();
  await expect(page.locator('.event-detail h2')).toHaveText('Coffee with friends');
  await page.reload();
  await expect(page.locator('.event-detail')).toContainText('مقهى الحي');
  await page.getByRole('button', { name: 'Edit event', exact: true }).click();
  await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Coffee and project review');
  await page.getByRole('button', { name: 'Save event', exact: true }).click();
  await expect(page.locator('.event-detail h2')).toHaveText('Coffee and project review');
  await page.getByRole('button', { name: 'Delete event', exact: true }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.locator('.event-row').filter({ hasText: 'Coffee and project review' })).toHaveCount(0);
});

test('clock stopwatch pauses and timer completes inside the fictional phone', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Clock');
  await page.getByRole('button', { name: 'Stopwatch', exact: true }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Stopwatch elapsed', exact: true })).not.toHaveText('0:00');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Stopwatch elapsed', exact: true })).toHaveText('0:00');
  await page.getByRole('button', { name: 'Timer', exact: true }).click();
  await page.getByRole('spinbutton', { name: 'Timer minutes', exact: true }).fill('0.02');
  await page.getByRole('button', { name: 'Start timer', exact: true }).click();
  await expect(page.locator('.clock-alert')).toContainText('Timer finished');
  await expect(page.getByRole('status', { name: 'Timer remaining', exact: true })).toHaveText('0:00');
});

test('maps zoom and saved place details persist without requesting location', async ({ page, context }) => {
  await enter(page);
  await context.clearPermissions();
  await openApp(page, 'Maps');
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect(page.locator('.district-map-art')).toHaveAttribute('style', /scale\(1\.2\)/);
  await page.locator('.district-pin').first().click();
  const title = await page.locator('.district-sheet h2').innerText();
  const favorite = page.locator('.district-save');
  if (await favorite.getAttribute('aria-pressed') !== 'true') await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('.district-sheet h2')).toHaveText(title);
  await expect(page.locator('.district-map-art')).toHaveAttribute('style', /scale\(1\.2\)/);
  await expect(page.locator('.district-save')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'View route', exact: false }).click();
  await expect(page.locator('.district-sheet')).toContainText('planned journey');
  await expect(page.locator('.district-route-summary')).toContainText('25 min');
  await page.getByRole('button', { name: 'Place', exact: true }).click();
  await page.getByRole('button', { name: 'Places', exact: true }).click();
  await page.getByRole('button', { name: 'Visits', exact: true }).click();
  await expect(page.locator('.district-sheet .district-list-row')).toHaveCount(3);
});

