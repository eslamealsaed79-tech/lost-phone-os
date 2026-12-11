import { expect, test, type Locator, type Page } from '@playwright/test';

// These tests exercise the shell's real input handlers. Synthetic pointer streams
// give cancellation and velocity deterministic coverage on all three engines;
// the scrolling case uses the browser's native wheel path instead.
test.setTimeout(90_000);

const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on('pageerror', error => errors.push(error.message));
});
test.afterEach(({ page }) => {
  expect.soft(browserErrors.get(page) ?? [], 'No uncaught browser errors').toEqual([]);
});

const save = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2')!) as {
  current: string | null;
  recent: string[];
  appState: Record<string, Record<string, unknown>>;
  content: { apps: { id: string; label: { en: string } }[] };
});

async function enter(page: Page) {
  await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  await page.goto('./?dev=1');
  await expect(page.locator('.home-screen')).toBeVisible();
}

async function openApp(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}

type Point = { x: number; y: number };
async function stream(page: Page, points: Point[], cancel = false, clickSelector?: string, sampleMs?: number) {
  return page.locator('.screen').evaluate(async (screen, input) => {
    const rect = screen.getBoundingClientRect();
    const target = input.clickSelector ? screen.querySelector(input.clickSelector)! : screen;
    let sample = 0;
    const epoch = performance.now();
    const emit = (type: string, point: Point) => {
      const event = new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 41, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
      clientX: rect.left + point.x, clientY: rect.top + point.y,
      });
      // Explicit sample times make the velocity contract independent of headless
      // frame scheduling. The CDP case below separately exercises real timestamps.
      if (input.sampleMs !== undefined) Object.defineProperty(event, 'timeStamp', { value: epoch + sample++ * input.sampleMs });
      return target.dispatchEvent(event);
    };
    emit('pointerdown', input.points[0]);
    for (const point of input.points.slice(1)) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      emit('pointermove', point);
    }
    const transforms = [...screen.querySelectorAll<HTMLElement>('.home-screen,.home-page-track,.app-grid,.app-view,.overlay,.lock-screen,.folder-sheet')]
      .filter(element => !element.closest('[hidden]'))
      .map(element => ({ className: element.className, transform: getComputedStyle(element).transform }));
    emit(input.cancel ? 'pointercancel' : 'pointerup', input.points.at(-1)!);
    // Browsers synthesize a click after touch release. Reproduce that final event
    // explicitly because dispatchEvent intentionally doesn't synthesize it.
    if (input.clickSelector) target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    return transforms;
  }, { points, cancel, clickSelector, sampleMs });
}

async function outline(control: Locator) {
  return control.evaluate(element => ({
    style: getComputedStyle(element).outlineStyle,
    width: Number.parseFloat(getComputedStyle(element).outlineWidth),
  }));
}

test('pointer panel focus has no ring or tap highlight; keyboard focus remains visible and trapped', async ({ page }) => {
  await enter(page);
  const trigger = page.getByRole('button', { name: 'Control Center', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Control Center', exact: true });
  const first = dialog.getByRole('button', { name: 'Close', exact: true });
  await expect(first).toBeFocused();
  expect((await outline(first)).width).toBe(0);
  expect(await first.evaluate(element => getComputedStyle(element).getPropertyValue('-webkit-tap-highlight-color'))).toMatch(/transparent|rgba\(0, 0, 0, 0\)|^$/);
  await first.click();
  await expect(trigger).toBeFocused();
  expect((await outline(trigger)).width).toBe(0);

  await page.keyboard.press('Enter');
  await expect(first).toBeFocused();
  expect((await outline(first)).width).toBeGreaterThanOrEqual(2);
  const controls = dialog.locator('button:visible:not(:disabled),input:visible:not(:disabled)');
  await page.keyboard.press('Shift+Tab');
  await expect(controls.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect((await outline(trigger)).width).toBeGreaterThanOrEqual(2);
  // A real pointer must clear the keyboard modality before modal autofocus.
  await trigger.click();
  await expect(first).toBeFocused();
  expect((await outline(first)).width).toBe(0);
  await first.click();
});

test('Home follows the finger, cancels without navigation, and suppresses a swipe-generated icon click', async ({ page }) => {
  await enter(page);
  const pageOne = page.getByRole('button', { name: 'Home page 1', exact: true });
  const before = await save(page);
  const during = await stream(page, [{ x: 295, y: 390 }, { x: 265, y: 390 }, { x: 200, y: 390 }], true);
  expect(during.some(item => item.transform !== 'none' && item.transform !== 'matrix(1, 0, 0, 1, 0, 0)')).toBe(true);
  await expect(pageOne).toHaveAttribute('aria-current', 'page');
  expect((await save(page)).current).toBe(before.current);
  expect((await save(page)).recent).toEqual(before.recent);
  await stream(page, [{ x: 295, y: 390 }, { x: 230, y: 390 }, { x: 125, y: 390 }], false, '.home-screen .app-grid .app-item');
  await expect(page.getByRole('button', { name: 'Home page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  expect((await save(page)).current).toBeNull();
  await page.getByRole('button', { name: 'Utilities', exact: true }).click();
  await expect(page.locator('.folder-sheet')).toBeVisible();
  await page.getByRole('button', { name: 'Close folder', exact: true }).click();
  await expect(page.locator('.folder-sheet')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Utilities', exact: true })).toBeFocused();
});

test('a short fling commits while the same short drag held still settles back', async ({ page }) => {
  await enter(page);
  const short = [{ x: 260, y: 390 }, { x: 238, y: 390 }, { x: 215, y: 390 }];
  await stream(page, [...short, ...Array.from({ length: 8 }, () => ({ x: 215, y: 390 }))], false, undefined, 16);
  await expect(page.locator('.page-dots button').first()).toHaveAttribute('aria-current', 'page');
  await stream(page, short, false, undefined, 16);
  await expect(page.locator('.page-dots button').nth(1)).toHaveAttribute('aria-current', 'page');
  expect((await save(page)).current).toBeNull();
});

test('browser-owned touch capture survives icon-to-screen transfer, and native touch scrolling remains available', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'CDP touch injection is Chromium-specific; deterministic gesture streams run on every engine.');
  await enter(page);
  const cdp = await page.context().newCDPSession(page);
  const icon = await page.locator('.home-screen .app-grid .app-item').nth(2).boundingBox();
  expect(icon).not.toBeNull();
  const start = { x: icon!.x + icon!.width / 2, y: icon!.y + icon!.height / 2 };
  const touch = async (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', x = start.x, y = start.y) => {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y, id: 7 }] });
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
  };
  try {
    await touch('touchStart');
    for (const distance of [20, 45, 80, 120]) {
      await touch('touchMove', start.x - distance);
      await expect(page.locator('.screen')).toHaveAttribute('data-gesture', 'page');
    }
    await touch('touchCancel');
    await expect(page.locator('.screen')).not.toHaveAttribute('data-gesture', 'page');
    await expect(page.locator('.page-dots button').first()).toHaveAttribute('aria-current', 'page');
    expect((await save(page)).current).toBeNull();
    await touch('touchStart');
    for (const distance of [20, 50, 90, 150]) await touch('touchMove', start.x - distance);
    await touch('touchEnd');
    await expect(page.locator('.page-dots button').nth(1)).toHaveAttribute('aria-current', 'page');
    expect((await save(page)).current).toBeNull();

    await openApp(page, 'Contacts');
    const scroller = page.locator('.app-contacts .phone-scroll');
    const box = (await scroller.boundingBox())!;
    await touch('touchStart', box.x + box.width / 2, box.y + box.height * .75);
    for (const distance of [30, 70, 115, 165, 220]) await touch('touchMove', box.x + box.width / 2, box.y + box.height * .75 - distance);
    await touch('touchEnd');
    await expect.poll(() => scroller.evaluate(element => element.scrollTop)).toBeGreaterThan(20);
    expect((await save(page)).current).toBe('contacts');
    await expect(page.locator('.contact-detail')).toHaveCount(0);
  } finally {
    await cdp.detach();
  }
});

test('cancelled shade, Control Center, and lock gestures preserve navigation and settings', async ({ page }) => {
  await enter(page);
  const before = await save(page);
  await stream(page, [{ x: 40, y: 12 }, { x: 40, y: 100 }, { x: 40, y: 230 }], true);
  await expect(page.locator('.notifications-overlay')).toHaveCount(0);
  await stream(page, [{ x: 360, y: 12 }, { x: 360, y: 100 }, { x: 360, y: 230 }], true);
  await expect(page.locator('.control-overlay')).toHaveCount(0);
  expect((await save(page)).current).toBe(before.current);
  await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  await stream(page, [{ x: 195, y: 620 }, { x: 195, y: 520 }, { x: 195, y: 430 }], true);
  await expect(page.locator('.lock-clock')).toBeVisible();
  await expect(page.locator('.passcode')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.locator('.home-screen')).toBeVisible();
  await expect(page.locator('.lock-screen:not([data-motion-ghost])')).toHaveCount(0);
  await expect(page.locator('[data-motion-ghost]')).toHaveCount(0);
});

test('interrupted launches, reversals, and panel replacement settle to the latest route', async ({ page }) => {
  await enter(page);
  // dispatchEvent skips Playwright's stability wait so the next action really
  // interrupts the spring, as rapid human input can.
  for (let index = 0; index < 5; index++) {
    await page.locator('.dock').getByRole('button', { name: 'Messages', exact: true }).dispatchEvent('click');
    await expect.poll(async () => (await save(page)).current).toBe('messages');
    await page.getByRole('button', { name: 'Go home', exact: true }).dispatchEvent('click');
  }
  await page.locator('.dock').getByRole('button', { name: 'Messages', exact: true }).dispatchEvent('click');
  await expect(page.locator('.app-messages')).toBeVisible();
  await page.keyboard.press('Alt+c');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Alt+n');
  await expect(page.getByRole('dialog', { name: 'Notifications', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.overlay')).toHaveCount(0);
  await expect(page.locator('.app-messages')).toBeVisible();
  await expect(page.locator('.device-workspace')).not.toHaveAttribute('inert', '');
  expect((await save(page)).current).toBe('messages');
  await page.locator('.conversation-row').first().click();
  await page.getByRole('textbox', { name: 'Message text', exact: true }).fill('Interrupted motion preserves this draft');
  await page.getByRole('button', { name: 'Go home', exact: true }).dispatchEvent('click');
  await page.locator('.dock').getByRole('button', { name: 'Messages', exact: true }).dispatchEvent('click');
  await expect(page.getByRole('textbox', { name: 'Message text', exact: true })).toHaveValue('Interrupted motion preserves this draft');
  await expect(page.locator('.screen')).toHaveAttribute('data-motion-count', '0');
  await expect(page.locator('[data-motion-ghost]')).toHaveCount(0);
});

test('App Switcher card cancellation preserves recents and an upward fling dismisses only its app', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Messages');
  await openApp(page, 'Notes');
  await page.keyboard.press('Alt+Tab');
  await expect(page.getByRole('dialog', { name: 'Open Apps', exact: true })).toBeVisible();
  const recent = (await save(page)).recent;
  const card = '.switcher-card[data-app-id="notes"] .switcher-preview';
  await stream(page, [{ x: 160, y: 390 }, { x: 160, y: 300 }, { x: 160, y: 210 }], true, card);
  expect((await save(page)).recent).toEqual(recent);
  expect((await save(page)).current).toBe('notes');
  await stream(page, [{ x: 160, y: 390 }, { x: 160, y: 300 }, { x: 160, y: 210 }], false, card);
  await expect(page.locator('.switcher-card[data-app-id="notes"]')).toHaveCount(0);
  expect((await save(page)).recent).toEqual(recent.filter(id => id !== 'notes'));
  await page.getByRole('button', { name: 'Open Messages', exact: true }).click();
  await expect(page.locator('.app-messages:not([data-motion-ghost])')).toBeVisible();
  expect((await save(page)).current).toBe('messages');
});

test('production lock during a held gesture cancels it before release can navigate', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Messages');
  const beginHomeDrag = () => page.locator('.screen').evaluate(async screen => {
    const rect = screen.getBoundingClientRect();
    const emit = (type: string, y: number) => screen.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 41, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: 1, clientX: rect.left + rect.width / 2, clientY: rect.top + y,
    }));
    emit('pointerdown', rect.height - 10);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    emit('pointermove', rect.height - 180);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  });
  const release = () => page.locator('.screen').dispatchEvent('pointerup', {
    pointerId: 41, pointerType: 'touch', isPrimary: true, button: 0, buttons: 0, clientX: 195, clientY: 350,
  });
  await beginHomeDrag();
  await expect(page.locator('.screen')).toHaveAttribute('data-gesture', 'home');
  await page.getByRole('button', { name: 'Lock device', exact: true }).dispatchEvent('click');
  await expect(page.locator('.lock-clock')).toBeVisible();
  await release();
  await expect(page.locator('.passcode')).toHaveCount(0);
  expect((await save(page)).current).toBe('messages');
  await expect(page.locator('.screen')).not.toHaveAttribute('data-gesture', 'home');
  await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.locator('.app-messages:not([data-motion-ghost])')).toBeVisible();
});

test('locking or an incoming call during a held gesture cancels it before release can navigate @dev-injection', async ({ page }) => {
  await enter(page);
  expect(await page.evaluate(() => '__qamar' in window), 'Requires development-only event injection').toBe(true);
  await openApp(page, 'Messages');
  const beginHomeDrag = () => page.locator('.screen').evaluate(async screen => {
    const rect = screen.getBoundingClientRect();
    const emit = (type: string, y: number) => screen.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 41, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: 1, clientX: rect.left + rect.width / 2, clientY: rect.top + y,
    }));
    emit('pointerdown', rect.height - 10);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    emit('pointermove', rect.height - 180);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  });
  const release = () => page.locator('.screen').dispatchEvent('pointerup', {
    pointerId: 41, pointerType: 'touch', isPrimary: true, button: 0, buttons: 0, clientX: 195, clientY: 350,
  });
  await beginHomeDrag();
  await expect(page.locator('.screen')).toHaveAttribute('data-gesture', 'home');
  await page.evaluate(() => {
    const debug = (window as unknown as { __qamar: { store: { getState(): { lock(): void } } } }).__qamar;
    debug.store.getState().lock();
  });
  await expect(page.locator('.lock-clock')).toBeVisible();
  await release();
  await expect(page.locator('.passcode')).toHaveCount(0);
  expect((await save(page)).current).toBe('messages');
  await expect(page.locator('.screen')).not.toHaveAttribute('data-gesture', 'home');
  await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.locator('.app-messages:not([data-motion-ghost])')).toBeVisible();

  await beginHomeDrag();
  await page.evaluate(() => {
    const debug = (window as unknown as { __qamar: { commands: { initiateIncomingCall(id: string): unknown }; store: { getState(): { content: { contacts: { id: string }[] } } } } }).__qamar;
    debug.commands.initiateIncomingCall(debug.store.getState().content.contacts[0].id);
  });
  await expect(page.locator('.call-screen')).toBeVisible();
  await release();
  expect((await save(page)).current).toBe('messages');
  await expect(page.locator('.screen')).not.toHaveAttribute('data-gesture', 'home');
  await page.getByRole('button', { name: 'Decline', exact: true }).click();
  await expect(page.locator('.app-messages:not([data-motion-ghost])')).toBeVisible();
});

test('nested Back cancellation preserves a draft and committed Back dismisses only one local layer', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Messages');
  await page.locator('.conversation-row').first().click();
  const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  await composer.fill('Draft محفوظ through gesture cancellation');
  await page.getByRole('button', { name: 'Attach', exact: true }).click();
  await stream(page, [{ x: 3, y: 330 }, { x: 35, y: 330 }, { x: 85, y: 330 }], true);
  await expect(page.locator('.attachment-picker')).toBeVisible();
  await expect(composer).toHaveValue('Draft محفوظ through gesture cancellation');
  await stream(page, [{ x: 3, y: 330 }, { x: 90, y: 330 }, { x: 200, y: 330 }]);
  await expect(page.locator('.attachment-picker')).toHaveCount(0);
  await expect(page.locator('.thread')).toBeVisible();
  await expect(composer).toHaveValue('Draft محفوظ through gesture cancellation');
  expect((await save(page)).current).toBe('messages');
  await page.keyboard.press('Escape');
  await expect(page.locator('.conversation-row')).not.toHaveCount(0);
});

test('native app wheel scrolling is retained without shell gestures or accidental navigation', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Playwright mobile WebKit does not support mouse.wheel; native touch scrolling is covered in Chromium only.');
  await enter(page);
  await openApp(page, 'Contacts');
  const scroller = page.locator('.app-contacts .phone-scroll');
  expect(await scroller.evaluate(element => getComputedStyle(element).overflowY)).toMatch(/auto|scroll/);
  await scroller.hover();
  await page.mouse.wheel(0, 450);
  await expect.poll(() => scroller.evaluate(element => element.scrollTop)).toBeGreaterThan(20);
  expect((await save(page)).current).toBe('contacts');
  await expect(page.locator('.overlay')).toHaveCount(0);
  await expect(page.locator('.contact-detail')).toHaveCount(0);
});

test('RTL pagination and nested Back follow the leading edge and preserve Arabic content', async ({ page }) => {
  await enter(page);
  await openApp(page, 'Settings');
  await page.getByRole('button', { name: 'Language & Region English', exact: true }).click();
  await page.getByRole('button', { name: 'العربية', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.locator('.home-indicator button').first().click();
  await stream(page, [{ x: 85, y: 390 }, { x: 175, y: 390 }, { x: 285, y: 390 }]);
  await expect(page.locator('.page-dots button').nth(1)).toHaveAttribute('aria-current', 'page');
  await page.locator('.page-dots button').first().click();
  await page.getByRole('button', { name: 'الإعدادات', exact: true }).click();
  await expect(page.locator('.app-settings .inline-back')).toBeVisible();
  await stream(page, [{ x: 387, y: 330 }, { x: 290, y: 330 }, { x: 170, y: 330 }]);
  await expect(page.locator('.app-settings .inline-back')).toHaveCount(0);
  expect((await save(page)).current).toBe('settings');
  await expect(page.locator('.app-settings')).toHaveAttribute('dir', 'rtl');
});

test('reduced motion has immediate usable navigation and no running shell transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enter(page);
  await page.locator('.dock').getByRole('button', { name: 'Messages', exact: true }).click();
  await expect(page.locator('.app-messages')).toBeVisible();
  await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Control Center', exact: true })).toBeVisible();
  expect(await page.locator('.screen').evaluate(screen => screen.getAnimations({ subtree: true }).filter(animation => animation.playState === 'running').length)).toBe(0);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await expect(page.locator('.home-screen')).toBeVisible();
  expect((await save(page)).current).toBeNull();
});

test('all 15 apps retain working local interactions, Home return, and suspended navigation', async ({ page }) => {
  // Thirty launches plus real spring settling share this one aggregate test.
  test.setTimeout(180_000);
  await enter(page);
  const apps = (await save(page)).content.apps;
  expect(apps).toHaveLength(15);
  for (const app of apps) {
    await test.step(app.label.en, async () => {
      await openApp(page, app.label.en);
      const view = page.locator(`.app-${app.id}`);
      await expect(view).toBeVisible();
      await expect(view.locator('.app-content')).not.toHaveText('Opening…');
      if (app.id === 'messages') {
        await view.locator('.conversation-row').first().click();
        await expect(view.locator('.thread')).toBeVisible();
      } else if (app.id === 'photos') {
        await view.locator('.photo-grid button').first().click();
        await expect(view.locator('.photo-viewer')).toBeVisible();
      } else if (app.id === 'notes') {
        await view.locator('.note-card').filter({ hasNotText: 'Private' }).first().click();
        await expect(view.locator('.note-editor')).toBeVisible();
      } else if (app.id === 'files') {
        await view.getByRole('button', { name: 'Browse', exact: true }).click();
        await expect(view.locator('.files-view')).toBeVisible();
      } else if (app.id === 'phone') {
        await view.getByRole('button', { name: 'Keypad', exact: true }).click();
        await expect(view.locator('.phone-keypad')).toBeVisible();
      } else if (app.id === 'contacts') {
        await view.locator('.phone-contact-row').first().click();
        await expect(view.locator('.contact-detail')).toBeVisible();
      } else if (app.id === 'mail') {
        await view.locator('.mail-row').first().click();
        await expect(view.locator('.mail-thread-view')).toBeVisible();
      } else if (app.id === 'browser') {
        await view.getByRole('button', { name: 'Bookmarks', exact: true }).click();
        await expect(view.locator('.browser-library')).toBeVisible();
      } else if (app.id === 'social') {
        await view.getByRole('button', { name: 'Open messages', exact: true }).click();
        await expect(view.locator('.midan-inbox')).toBeVisible();
      } else if (app.id === 'maps') {
        await view.locator('.map-place-row').first().click();
        await expect(view.getByRole('button', { name: 'Close place', exact: true })).toBeVisible();
      } else if (app.id === 'voice-memos') {
        await view.locator('.memo-row').first().click();
        await expect(view.locator('.voice-hero')).toBeVisible();
      } else if (app.id === 'calendar') {
        await view.getByRole('button', { name: 'List', exact: true }).click();
        await expect(view.locator('.event-row')).not.toHaveCount(0);
      } else if (app.id === 'clock') {
        await view.getByRole('button', { name: 'Timer', exact: true }).click();
        await expect(view.getByRole('button', { name: 'Start timer', exact: true })).toBeVisible();
      } else if (app.id === 'calculator') {
        await view.getByRole('button', { name: '7', exact: true }).click();
        await expect(view.locator('.calc-display b')).toHaveText('7');
      } else if (app.id === 'settings') {
        await view.getByRole('button', { name: 'Appearance Light', exact: true }).click();
        await expect(view.getByRole('button', { name: 'Dark', exact: true })).toBeVisible();
      }
      const route = (await save(page)).appState[app.id];
      await page.getByRole('button', { name: 'Go home', exact: true }).dispatchEvent('click');
      await expect(page.locator('.home-screen')).toBeVisible();
      expect((await save(page)).current).toBeNull();
      await openApp(page, app.label.en);
      await expect(view).toBeVisible();
      expect((await save(page)).appState[app.id]).toEqual(route);
    });
  }
});
