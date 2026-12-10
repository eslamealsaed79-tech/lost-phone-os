import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';

const output = resolve('artifacts/phase-1-5/after/shell-final');
const url = process.env.CAPTURE_URL ?? 'http://127.0.0.1:4174/lost-phone-os/';
await mkdir(output, { recursive: true });
const sw = await readFile('dist/sw.js', 'utf8');
const report = { date: new Date().toISOString(), url, serviceWorkerSha256: createHash('sha256').update(sw).digest('hex'), browser: 'Chromium headless', mode: 'normal optimized UI, no debug/state injection', captures: [], errors: [] };
const browser = await chromium.launch();
try {
  for (const ar of [false, true]) {
    const variant = ar ? 'ar-dark' : 'en-light';
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`); });
    const name = (en, arabic) => ar ? arabic : en;
    const button = (en, arabic) => page.getByRole('button', { name: name(en, arabic), exact: true });
    const capture = async screen => {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(output, `${variant}-${screen}.png`), animations: 'disabled' });
      report.captures.push({ variant, screen, path: `${variant}-${screen}.png` });
    };
    const open = async (en, arabic) => {
      await button('Go home', 'الشاشة الرئيسية').click();
      await button('Search', 'بحث').click();
      await page.locator('.search-overlay input').fill(name(en, arabic));
      await page.locator('.search-results').getByRole('button', { name: name(en, arabic), exact: true }).click();
    };
    await page.goto(url, { waitUntil: 'networkidle' });
    if (ar) await page.getByRole('button', { name: 'العربية', exact: true }).click();
    await capture('welcome');
    await button('Enter phone', 'فتح الهاتف').click();
    if (ar) {
      await open('Settings', 'الإعدادات');
      await page.locator('.app-settings').getByRole('button', { name: /المظهر/ }).click();
      await button('Dark', 'داكن').click();
      await button('Go home', 'الشاشة الرئيسية').click();
    }
    await capture('home-page1');
    await button('Home page 2', 'الصفحة الرئيسية 2').click();
    await capture('home-page2');
    await page.locator('.home-screen .app-folder').click();
    await capture('utilities-folder');
    await page.keyboard.press('Escape');
    await button('Search', 'بحث').click();
    await capture('search');
    await page.locator('.search-overlay input').fill('zzz-no-match');
    await capture('search-empty');
    await page.keyboard.press('Escape');
    await page.locator('.status-time').click();
    await capture('notifications');
    await page.keyboard.press('Escape');
    await page.locator('.status-right').click();
    await capture('control-center');
    await page.keyboard.press('Escape');
    await open('Messages', 'الرسائل');
    await page.locator('.app-messages .conversation-row').first().click();
    await open('Photos', 'الصور');
    await page.locator('.app-photos .photo-grid button').first().click();
    await button('Open app switcher', 'التطبيقات المفتوحة').click();
    await capture('switcher');
    await page.keyboard.press('Escape');
    await button('Help and game controls', 'المساعدة والتحكم').click();
    await capture('help');
    await button('Reset demo phone', 'إعادة ضبط الهاتف').click();
    await capture('reset-confirmation');
    await button('Cancel', 'إلغاء').click();
    await page.keyboard.press('Escape');
    await button('Lock device', 'قفل الجهاز').click();
    await capture('lock-resting');
    await button('Show passcode', 'إظهار لوحة الرمز').click();
    await capture('passcode');
    for (const digit of '9999') await button(`Digit ${digit}`, `رقم ${digit}`).click();
    await button('Unlock', 'فتح القفل').click();
    await capture('passcode-error');
    for (const digit of '0426') await button(`Digit ${digit}`, `رقم ${digit}`).click();
    await button('Unlock', 'فتح القفل').click();
    await context.close();
  }
} finally {
  await browser.close();
  report.serviceWorkerUnchanged = sw === await readFile('dist/sw.js', 'utf8');
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report, null, 2));
if (report.errors.length || !report.serviceWorkerUnchanged) process.exitCode = 1;
