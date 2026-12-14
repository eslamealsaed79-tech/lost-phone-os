import { expect, test, type Locator, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

// Run against the optimized preview, with PLAYWRIGHT_BASE_URL pointing at its
// /lost-phone-os/ base. No developer bridge, save injection, or mocked playback.
// Synthetic events below are limited to cancellation/multiple-pointer contracts
// and the deterministic edge-Back stream; ordinary actions use real UI controls.
test.setTimeout(60_000);
const errors = new WeakMap<Page, string[]>();
const holdDeadline = 720; // Beyond the actual 600 ms long-press deadline.

test.beforeEach(({ page }) => {
  const observed: string[] = [];
  errors.set(page, observed);
  page.on('pageerror', error => observed.push(error.message));
});
test.afterEach(({ page }) => {
  expect.soft(errors.get(page) ?? [], 'No uncaught browser errors').toEqual([]);
});

async function enter(page: Page) {
  await page.goto('./');
  await expect(page.locator('script[src*="/@vite/client"]')).toHaveCount(0);
  await expect(page.locator('script[type="module"][src]').first()).toHaveAttribute('src', /\/assets\/[^/]+-[\w-]+\.js$/);
  expect(await page.evaluate(() => '__qamar' in window), 'Production has no developer bridge').toBe(false);
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await expect(page.locator('.home-screen')).toBeVisible();
}

async function openApp(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}

async function conversation(page: Page) {
  await openApp(page, 'Messages');
  await page.locator('.app-messages .conversation-row').filter({ hasText: 'Sara Hassan' }).first().click();
  const bubble = page.locator('.app-messages .message-list .bubble').last();
  await bubble.scrollIntoViewIfNeeded();
  await expect(bubble).toBeVisible();
  return bubble;
}

const messageActions = (page: Page) => page.locator('.app-messages .message-list .context-actions');
async function center(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
}
async function syntheticPointer(bubble: Locator, type: string, isPrimary = true) {
  await bubble.dispatchEvent(type, {
    pointerId: 71, pointerType: 'touch', isPrimary,
    button: 0, buttons: type === 'pointerdown' ? 1 : 0,
    bubbles: true, cancelable: true,
  });
}

for (const cancellation of ['pointercancel', 'lostpointercapture'] as const) {
  test(`R-001 Messages ${cancellation} prevents a delayed context menu`, async ({ page }) => {
    await enter(page);
    const bubble = await conversation(page);
    await syntheticPointer(bubble, 'pointerdown');
    await syntheticPointer(bubble, cancellation);
    await page.waitForTimeout(holdDeadline);
    await expect(messageActions(page)).toHaveCount(0);
    await expect(page.locator('.app-messages .thread')).toBeVisible();
  });
}

test('R-001 Messages movement beyond slop and window blur cancel a held press', async ({ page }) => {
  await enter(page);
  const bubble = await conversation(page);
  const cancelWithMove = async () => {
    await syntheticPointer(bubble, 'pointerdown');
    await bubble.dispatchEvent('pointermove', {
      pointerId: 71, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: 1, clientX: 100, clientY: 100,
      bubbles: true, cancelable: true,
    });
    await page.waitForTimeout(holdDeadline);
    await expect(messageActions(page)).toHaveCount(0);
    await syntheticPointer(bubble, 'pointerup');
  };
  await cancelWithMove();

  await syntheticPointer(bubble, 'pointerdown');
  try {
    // Browser/window ownership loss is deterministic across headless engines.
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.waitForTimeout(holdDeadline);
    await expect(messageActions(page)).toHaveCount(0);
  } finally { await syntheticPointer(bubble, 'pointerup'); }
});

test('R-001 Messages suspension prevents a late menu when the thread is reopened', async ({ page }) => {
  await enter(page);
  const bubble = await conversation(page);
  const point = await center(bubble);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  try {
    // Home is a real keyboard action while the pointer is still held.
    await page.keyboard.press('Home');
    await expect(page.locator('.home-screen')).toBeVisible();
    await page.waitForTimeout(holdDeadline);
    await expect(messageActions(page)).toHaveCount(0);
  } finally { await page.mouse.up(); }
  await openApp(page, 'Messages');
  await expect(page.locator('.app-messages .thread')).toBeVisible();
  await expect(messageActions(page)).toHaveCount(0);
});

test('R-001 Messages primary long press tolerates 2px jitter and ignores a secondary pointer', async ({ page }) => {
  await enter(page);
  const bubble = await conversation(page);
  const point = await center(bubble);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  try {
    await page.mouse.move(point.x + 2, point.y, { steps: 1 });
    await page.waitForTimeout(holdDeadline);
    await expect(messageActions(page)).toHaveCount(1);
    await expect(messageActions(page).getByRole('button', { name: 'Reply', exact: true })).toBeVisible();
  } finally { await page.mouse.up(); }
  await messageActions(page).getByRole('button', { name: 'Close', exact: true }).click();
  await syntheticPointer(bubble, 'pointerdown', false);
  await page.waitForTimeout(holdDeadline);
  await expect(messageActions(page)).toHaveCount(0);
  await syntheticPointer(bubble, 'pointerup', false);
});

async function edgeBack(page: Page) {
  await page.locator('.screen').evaluate(async screen => {
    const rect = screen.getBoundingClientRect();
    const epoch = performance.now();
    let sample = 0;
    const emit = (type: string, x: number) => {
      const event = new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId: 83, pointerType: 'touch',
        isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1,
        clientX: rect.left + x, clientY: rect.top + rect.height * .45,
      });
      Object.defineProperty(event, 'timeStamp', { value: epoch + sample++ * 16 });
      screen.dispatchEvent(event);
    };
    emit('pointerdown', 3);
    for (const x of [45, 110, rect.width * .65]) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      emit('pointermove', x);
    }
    emit('pointerup', rect.width * .65);
  });
}

test('R-002 Clock keyboard and edge Back dismiss the unsaved alarm editor without leaving Clock', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Clock');
  const clock = page.locator('.app-clock');
  await clock.getByRole('button', { name: 'Alarms', exact: true }).click();
  const count = await clock.locator('.alarm-entry').count();
  for (const mode of ['keyboard', 'edge'] as const) {
    await clock.getByRole('button', { name: 'Add alarm', exact: true }).click();
    await clock.getByRole('textbox', { name: 'Alarm label', exact: true }).fill(`Unsaved ${mode} alarm`);
    if (mode === 'keyboard') await page.keyboard.press('Escape');
    else await edgeBack(page);
    await expect(clock).toBeVisible();
    await expect(clock.locator('.alarm-editor')).toHaveCount(0);
    await expect(page.locator('.home-screen')).toBeHidden();
    await expect(clock.locator('.alarm-entry')).toHaveCount(count);
    await expect(clock).not.toContainText(`Unsaved ${mode} alarm`);
  }
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await openApp(page, 'Clock');
  await expect(clock.locator('.alarm-editor')).toHaveCount(0);
  await expect(clock.locator('.alarm-entry')).toHaveCount(count);
});

test('R-004 Calculator preview shows 5 and protected Notes remain redacted', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Notes');
  await page.locator('.app-notes .note-card').filter({ hasText: 'Private note' }).click();
  await expect(page.locator('.app-notes .resource-unlock')).toBeVisible();
  await openApp(page, 'Calculator');
  const calculator = page.locator('.app-calculator');
  for (const name of ['2', '+', '3', '=']) await calculator.getByRole('button', { name, exact: true }).click();
  await expect(calculator.locator('.calc-display b')).toHaveText('5');
  await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  const preview = page.locator('.switcher-card[data-app-id="calculator"] .preview-result');
  await expect(preview).toHaveText('5');
  const privatePreview = page.locator('.switcher-card[data-app-id="notes"]');
  await expect(privatePreview).toContainText('Private note · Locked');
  await expect(privatePreview).not.toContainText(/Ideas for Mum|Flowers|chocolate cake|handwritten card|Ask Baba/);
  await page.locator('.switcher-overlay').getByRole('button', { name: 'Open Calculator', exact: true }).click();
  await expect(calculator.locator('.calc-display b')).toHaveText('5');
});

test('R-003 Voice Memos exposes one custom transport over hidden real audio and stops at Home', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Voice Memos');
  const voice = page.locator('.app-voice-memos');
  // This is the accurately labeled inherited sample, not a claimed character asset.
  await voice.locator('.memo-row').filter({ hasText: 'English synthetic sample · Grocery ideas' }).click();
  const audio = voice.locator('audio');
  await expect(audio).toHaveCount(1);
  await expect(audio).toBeHidden();
  await expect(audio).not.toHaveAttribute('controls');
  expect(await audio.evaluate(element => (element as HTMLAudioElement).controls)).toBe(false);
  await expect(voice.getByRole('group', { name: 'Recording controls', exact: true })).toHaveCount(1);
  const play = voice.getByRole('button', { name: 'Play recording', exact: true });
  await expect(play).toBeEnabled();
  const duration = await audio.evaluate(element => (element as HTMLAudioElement).duration);
  expect(duration).toBeGreaterThan(0);
  expect(Number.isFinite(duration)).toBe(true);
  await play.click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(.2);
  await voice.getByRole('button', { name: 'Pause recording', exact: true }).click();
  expect(await audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  const pausedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  await page.waitForTimeout(250);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt, 1);

  const seek = voice.getByRole('slider', { name: 'Seek recording', exact: true });
  await seek.focus();
  await page.keyboard.press('End');
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(duration - .3);
  await voice.getByRole('button', { name: 'Back 10 seconds', exact: true }).click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeLessThan(.05);
  await play.click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(.2);
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await expect(page.locator('.home-screen')).toBeVisible();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  const stoppedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  await page.waitForTimeout(250);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(stoppedAt, 1);
  await openApp(page, 'Voice Memos');
  await expect(play).toBeEnabled();
  await expect(audio).toHaveCount(1);
  expect(await audio.evaluate(element => (element as HTMLAudioElement).error?.code ?? null)).toBeNull();
  expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(stoppedAt, 1);
  await play.click();
  await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(stoppedAt + .1);
  await voice.getByRole('button', { name: 'Pause recording', exact: true }).click();
});
