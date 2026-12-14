import { expect, test, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

// Supplemental acceptance gaps only; all mutations use the normal optimized UI.
// Saved state is observed read-only to establish event ordering and cancellation.
const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const observed: string[] = []; errors.set(page, observed);
  page.on('pageerror', error => observed.push(error.message));
});
test.afterEach(({ page }) => { expect(errors.get(page)).toEqual([]); });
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
async function saved(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2') ?? '{}'));
}

test('AC-027 selected wallpaper and theme persist with legible Home controls', async ({ page }) => {
  await enter(page); await openApp(page, 'Settings');
  await page.locator('.app-settings').getByRole('button', { name: 'Wallpaper', exact: true }).click();
  const option = page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true });
  await option.click(); await expect(option).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
  await expect(page.locator('.home-screen .app-grid')).toBeInViewport();
  await page.screenshot({ path: test.info().outputPath('wallpaper-light.png') });
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await page.getByRole('button', { name: 'Dark mode', exact: true }).click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.reload();
  await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
  await expect(page.locator('.home-screen .app-grid')).toBeInViewport();
  const label = page.locator('.home-screen .app-item span').last();
  const ink = await label.evaluate(element => ({ color: getComputedStyle(element).color, shadow: getComputedStyle(element).textShadow }));
  expect(ink.color).toBe('rgb(255, 255, 255)'); expect(ink.shadow).not.toBe('none');
  await page.screenshot({ path: test.info().outputPath('wallpaper-dark-restored.png') });
  await openApp(page, 'Settings');
  await expect(page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

// Wheel is a desktop fallback; mobile WebKit does not expose mouse.wheel.
// Actual phone touch scrolling remains a separate physical-device requirement.
test.describe('desktop pointer scrolling', () => {
test.use({ isMobile: false });
test('AC-034 ordinary edge scrolling preserves the current app and detail route', async ({ page }) => {
  await enter(page); await openApp(page, 'Messages');
  await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  const messages = page.locator('.app-messages .message-list');
  const box = (await messages.boundingBox())!;
  const before = await messages.evaluate(element => element.scrollTop);
  await page.mouse.move(box.x + 10, box.y + box.height - 12);
  await page.mouse.wheel(0, -470);
  await expect.poll(() => messages.evaluate(element => element.scrollTop)).toBeLessThan(before - 30);
  await expect(page.locator('.app-messages .thread')).toBeVisible();
  // A vertical pointer stroke near the left edge must not become horizontal Back.
  await page.mouse.move(box.x + 9, box.y + 80); await page.mouse.down();
  await page.mouse.move(box.x + 11, box.y + 220, { steps: 8 }); await page.mouse.up();
  await expect(page.locator('.app-messages .thread')).toBeVisible();
  await expect(page.locator('.home-screen')).toBeHidden();
  await expect(page.locator('.switcher-overlay,.notifications-overlay,.control-overlay')).toHaveCount(0);
  // Wheel scrolling just above the Home gesture strip retains the route as well.
  const screen = (await page.locator('.screen').boundingBox())!;
  await page.mouse.move(screen.x + screen.width / 2, screen.y + screen.height - 44);
  await page.mouse.wheel(0, 280);
  await expect(page.locator('.app-messages .thread')).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('edge-scroll-route.png') });
});
});

test('AC-036 dismiss clears app route and reset clears stale cards and pending timer', async ({ page }) => {
  test.setTimeout(40_000);
  await enter(page); await openApp(page, 'Messages');
  await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  await page.getByRole('button', { name: 'Dismiss Messages', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open Messages', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await openApp(page, 'Messages');
  await expect(page.locator('.app-messages .conversation-row').first()).toBeVisible();
  await expect(page.locator('.app-messages .thread')).toHaveCount(0);
  await openApp(page, 'Clock');
  await page.locator('.app-clock').getByRole('button', { name: 'Timer', exact: true }).click();
  await page.getByRole('spinbutton', { name: 'Timer minutes', exact: true }).fill('0.2');
  await page.getByRole('button', { name: 'Start timer', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  const before = await saved(page); expect(before.jobs.some((job: { kind: string }) => job.kind.includes('timer'))).toBe(true);
  await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.locator('.home-screen')).toBeVisible();
  await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  await expect(page.locator('.switcher-card')).toHaveCount(0);
  await expect(page.locator('.switcher-overlay')).toContainText('No recent apps');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.waitForTimeout(12_500); // Beyond the canceled timer's actual due time.
  const after = await saved(page);
  expect(after.sessionId).not.toBe(before.sessionId);
  expect(after.jobs.some((job: { kind: string }) => job.kind.includes('timer'))).toBe(false);
  expect(after.journal.some((event: { type: string }) => event.type === 'TIMER_DUE')).toBe(false);
  await expect(page.locator('.notification-banner,.clock-alert')).toHaveCount(0);
});

test('AC-037 locked notification defers its exact deep link until unlock and emits once', async ({ page }) => {
  await enter(page); await openApp(page, 'Notes');
  await page.locator('.note-card').first().click();
  await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  const notification = page.locator('.lock-notification').filter({ hasText: 'Messages' });
  await expect(notification).toContainText('Notification');
  await expect(notification).not.toContainText('الإيصال');
  await notification.click();
  await expect(page.locator('.passcode')).toBeVisible();
  await expect(page.locator('.device-workspace')).toHaveAttribute('aria-hidden', 'true');
  const before = await saved(page);
  expect(before.current).toBe('notes');
  expect(before.journal.filter((event: { type: string }) => event.type === 'NOTIFICATION_OPENED')).toHaveLength(0);
  for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.locator('.app-messages .thread-profile')).toContainText('Sara Hassan');
  await expect.poll(async () => (await saved(page)).journal.filter((event: { type: string }) => event.type === 'NOTIFICATION_OPENED').length).toBe(1);
  const after = await saved(page);
  const open = after.journal.find((event: { type: string }) => event.type === 'NOTIFICATION_OPENED');
  expect(open.payload.notificationId).toBe('notification-1');
  expect(after.appState.messages.selected).toBe('conv-sara');
  expect(after.notifications.find((item: { id: string }) => item.id === 'notification-1').read).toBe(true);
  await page.screenshot({ path: test.info().outputPath('unlocked-notification-route.png') });
});

test('AC-041 Control Center pauses and resumes the actual Voice Memos player', async ({ page }) => {
  test.setTimeout(45_000);
  await enter(page);
  // Establish a completed installation before testing player controls. First-install
  // interruption and repair are covered by the separate retained offline report.
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10_000 });
  const cacheStatus = await page.evaluate(() => new Promise<{ ready?: boolean; completed?: number; total?: number }>((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => { channel.port1.close(); reject(new Error('Cache status timeout')); }, 5000);
    channel.port1.onmessage = event => { clearTimeout(timer); channel.port1.close(); resolve(event.data); };
    navigator.serviceWorker.controller!.postMessage({ type: 'QAMAR_CACHE_STATUS' }, [channel.port2]);
  }));
  expect(cacheStatus.ready).toBe(true); expect(cacheStatus.completed).toBe(cacheStatus.total);
  await test.info().attach('installed-cache', { body: JSON.stringify(cacheStatus), contentType: 'application/json' });
  await openApp(page, 'Voice Memos');
  await page.locator('.memo-row').first().click();
  const audio = page.locator('.app-voice-memos audio');
  try {
  await expect.poll(() => audio.evaluate(element => Number.isFinite((element as HTMLAudioElement).duration) && (element as HTMLAudioElement).readyState >= 2 && !(element as HTMLAudioElement).error)).toBe(true);
  // The app's accessible control plays this actual native element. Native audio
  // control positions differ by engine: WebKit starts with Rewind, then Play.
  await page.getByRole('button', { name: 'Play recording', exact: true }).click();
  await expect.poll(() => audio.evaluate(element => !(element as HTMLAudioElement).paused)).toBe(true);
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.15);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).error)).toBeNull();
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await expect(page.locator('.cc-track')).toContainText('English synthetic sample');
  await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  const pausedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  await page.waitForTimeout(300);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt, 1);
  await page.getByRole('button', { name: 'Play current media', exact: true }).click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(pausedAt + 0.15);
  expect(await page.locator('audio,video').evaluateAll(elements => elements.filter(element => !(element as HTMLMediaElement).paused).length)).toBe(1);
  await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  await page.screenshot({ path: test.info().outputPath('control-center-real-player-paused.png') });
  } finally {
    const observed = await audio.evaluate(element => {
      const media = element as HTMLAudioElement;
      return { src: media.currentSrc, currentTime: media.currentTime, duration: media.duration, paused: media.paused, ended: media.ended, readyState: media.readyState, networkState: media.networkState, error: media.error && { code: media.error.code, message: media.error.message }, controller: navigator.serviceWorker.controller?.scriptURL };
    });
    await test.info().attach('actual-player-state', { body: JSON.stringify(observed), contentType: 'application/json' });
  }
});
