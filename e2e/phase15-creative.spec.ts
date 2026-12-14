import { expect, test, type Page } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

// These scenarios traverse several lazy modules on the one-worker Windows host.
test.setTimeout(60_000);

async function openApp(page: Page, name: string) {
  await page.getByRole('button', { name: 'Go home', exact: true }).click();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
}

test('Midan preserves complete images and usable actions in feed, comments and profile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await openApp(page, 'Midan');
  const post = page.locator('[data-social-post="post-2"]');
  const verifyImageAndActions = async () => {
    const image = post.locator('.midan-post-image');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await image.evaluate(element => getComputedStyle(element).objectFit)).toBe('contain');
    for (const action of await post.locator('.midan-actions > button').all()) {
      const bounds = await action.boundingBox();
      expect(bounds!.width).toBeGreaterThanOrEqual(44);
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  };
  await verifyImageAndActions();
  await post.getByRole('button', { name: 'View comments', exact: true }).click();
  await expect(page.locator('.midan-comments-page')).toBeVisible();
  await verifyImageAndActions();
  await post.getByRole('button', { name: "Open Maya Hassan's profile", exact: true }).click();
  await expect(page.locator('.midan-profile-view')).toBeVisible();
  await verifyImageAndActions();
});

test('Photos layout survives reload and keeps selection, albums and restoration available at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await openApp(page, 'Photos');
  const app = page.locator('.app-photos');
  await expect(app.locator('.photo-grid > button').first()).toBeVisible();
  const count = await app.locator('.photo-grid > button').count();
  await app.getByRole('button', { name: 'By day', exact: true }).click();
  await page.reload();
  await expect(app.getByRole('button', { name: 'By day', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(app.locator('.photo-grid > button')).toHaveCount(count);
  await app.getByRole('button', { name: 'Grid', exact: true }).click();
  await app.getByRole('button', { name: 'Select', exact: true }).click();
  await app.locator('.photo-grid > button').first().click();
  await app.getByRole('button', { name: 'Delete selected', exact: true }).click();
  await expect(app.locator('.photo-grid > button')).toHaveCount(count - 1);
  await app.getByRole('button', { name: 'Done', exact: true }).click();
  await app.getByRole('button', { name: 'Albums', exact: true }).click();
  await app.getByRole('button', { name: /Recently deleted/ }).click();
  await app.locator('.photo-grid > button').first().click();
  await app.getByRole('button', { name: 'Restore photo', exact: true }).click();
  await app.getByRole('button', { name: 'Library', exact: true }).click();
  await expect(app.locator('.photo-grid > button')).toHaveCount(count);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('Maps search, keyboard pan and zoom persist without remote tiles or location requests', async ({ page }) => {
  const remoteRequests: string[] = [];
  const permissions: string[] = [];
  await page.goto('./');
  const origin = new URL(page.url()).origin;
  page.on('request', request => { if (!request.url().startsWith('data:') && !request.url().startsWith('blob:') && new URL(request.url()).origin !== origin) remoteRequests.push(request.url()); });
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await page.exposeFunction('recordLocationRequest', (method: string) => permissions.push(method));
  await page.evaluate(() => {
    for (const method of ['getCurrentPosition', 'watchPosition'] as const) navigator.geolocation[method] = (() => { void (window as unknown as { recordLocationRequest: (name: string) => Promise<void> }).recordLocationRequest(method); return 0; }) as Geolocation[typeof method];
  });
  await openApp(page, 'Maps');
  const map = page.getByRole('region', { name: 'Campus district map. Drag or use arrow keys to pan.', exact: true });
  const art = page.locator('.district-map-art');
  await expect(map).toBeVisible();
  const initial = await art.getAttribute('style');
  await map.focus(); await page.keyboard.press('ArrowRight');
  await expect(art).not.toHaveAttribute('style', initial!);
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  const moved = await art.getAttribute('style');
  await page.reload();
  await expect(art).toHaveAttribute('style', moved!);
  await page.getByRole('textbox', { name: 'Search places', exact: true }).fill('BEAN');
  await expect(page.locator('.map-place-row')).toHaveCount(1);
  await page.locator('.map-place-row').click();
  await expect(page.locator('.district-sheet h2')).toHaveText('Bean & Brick');
  await page.locator('.route-choice').first().click();
  await expect(page.locator('.district-route')).toBeVisible();
  await expect(page.locator('.district-route-summary')).toContainText('25 min');
  expect(remoteRequests).toEqual([]);
  expect(permissions).toEqual([]);
});

test('Browser has touch-sized controls and distinct local templates with working history', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  await openApp(page, 'Browser');
  const address = page.getByRole('textbox', { name: 'Address or fictional search', exact: true });
  for (const [layout, url] of [['campus', 'campus.example/department/notices'], ['cafe', 'beanandbrick.example/menu'], ['news', 'district.example/community/book-swap'], ['transit', 'dayra.example/campus-route'], ['forum', 'students.example/topics/transit-seminar']]) {
    await address.fill(url); await address.press('Enter');
    await expect(page.locator(`.fictional-page.site-${layout}`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  await expect(page.locator('.screen')).toHaveAttribute('data-motion-count', '0');
  for (const control of await page.locator('.browser-toolbar button,.address-bar button').all()) {
    const bounds = await control.boundingBox();
    expect(bounds).not.toBeNull();
    // Layout size is exact; WebKit's transformed client rect can differ by a float ULP.
    const size = await control.evaluate(element => ({ width: (element as HTMLElement).offsetWidth, height: (element as HTMLElement).offsetHeight }));
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);
    expect(bounds!.width).toBeGreaterThanOrEqual(44 - 0.0001);
    expect(bounds!.height).toBeGreaterThanOrEqual(44 - 0.0001);
  }
  await page.getByRole('button', { name: 'Back in browser', exact: true }).click();
  await expect(page.locator('.fictional-page.site-transit')).toBeVisible();
  await page.getByRole('button', { name: 'Forward', exact: true }).click();
  await expect(page.locator('.fictional-page.site-forum')).toBeVisible();
});

test('Voice detail date, elapsed time and back link stay legible in both themes', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  await enterBrowserMode(page);
  for (const theme of ['Light', 'Dark']) {
    await openApp(page, 'Settings');
    if (!await page.getByRole('button', { name: theme, exact: true }).count()) await page.locator('.app-settings').getByRole('button', { name: /Appearance/ }).click();
    await page.getByRole('button', { name: theme, exact: true }).click();
    await openApp(page, 'Voice Memos');
    await expect(page.locator('.qamar-voice')).toBeVisible();
    if (await page.locator('.memo-row').count()) await page.locator('.memo-row').first().click();
    for (const selector of ['.voice-date', '.voice-time', '.inline-back']) {
      const ratio = await page.locator(`.voice-hero ${selector}`).evaluate(element => {
        const luminance = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => { const c = value / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((total, value, index) => total + value * [.2126, .7152, .0722][index], 0);
        const a = luminance(getComputedStyle(element).color), b = luminance(getComputedStyle(element.closest('.voice-hero')!).backgroundColor);
        return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      });
      expect(ratio, `${theme}: ${selector}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});
