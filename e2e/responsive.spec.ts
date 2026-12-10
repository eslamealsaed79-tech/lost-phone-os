import { expect, test } from '@playwright/test';

// The functional suite runs in three engines. This layout matrix runs once.
const sizes = [[320, 568], [360, 800], [375, 667], [390, 844], [393, 852], [430, 932], [768, 1024], [1366, 768], [1920, 1080]];
for (const [width, height] of sizes) {
  test(`viewport ${width}x${height} keeps the device and main controls inside the viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
    await page.goto('./');
    await expect(page.locator('.home-screen')).toBeVisible();
    const screen = await page.locator('.screen').boundingBox();
    expect(screen).toBeTruthy();
    expect(screen!.x).toBeGreaterThanOrEqual(0);
    expect(screen!.y).toBeGreaterThanOrEqual(0);
    expect(screen!.x + screen!.width).toBeLessThanOrEqual(width + 1);
    expect(screen!.y + screen!.height).toBeLessThanOrEqual(height + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width <= 500) await expect(page.locator('.sensor')).toBeHidden();
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await page.locator('.search-overlay input').fill('Messages');
    await page.locator('.search-results').getByRole('button', { name: 'Messages', exact: true }).click();
    await page.locator('.conversation-row').first().click();
    const input = await page.locator('.compose textarea').boundingBox();
    expect(input!.y + input!.height).toBeLessThanOrEqual(height);
    await expect(page.getByRole('button', { name: 'Go home', exact: true })).toBeVisible();
  });
}
