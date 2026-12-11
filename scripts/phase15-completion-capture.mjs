import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const url = process.env.CAPTURE_URL ?? 'http://127.0.0.1:4174/lost-phone-os/';
const directory = process.env.CAPTURE_DIRECTORY ?? 'artifacts/phase-1-5/completion/visual';
const widths = process.env.CAPTURE_WIDTHS ? JSON.parse(process.env.CAPTURE_WIDTHS) : [320, 390, 683];
await mkdir(directory, { recursive: true });
const worker = await readFile('dist/sw.js');
const report = { testedAt: new Date().toISOString(), url, environment: 'Windows Chromium headless; actual optimized UI through normal controls; desktop viewport simulation, no physical-device or human signoff claim', serviceWorkerSha256: createHash('sha256').update(worker).digest('hex'), captures: [], errors: [], failures: [] };
const browser = await chromium.launch();
try {
  for (const width of widths) for (const language of ['en', 'ar']) for (const theme of ['light', 'dark']) {
    const variant = `${width}-${language}-${theme}`;
    const context = await browser.newContext({ viewport: { width, height: width === 683 ? 384 : width === 320 ? 568 : 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => report.errors.push({ variant, message: error.message }));
    page.on('response', response => { if (response.status() >= 400) report.errors.push({ variant, message: `${response.status()} ${response.url()}` }); });
    const ar = language === 'ar';
    const name = (en, arabic) => ar ? arabic : en;
    const button = (en, arabic) => page.getByRole('button', { name: name(en, arabic), exact: true });
    const open = async (en, arabic) => {
      await button('Go home', 'الشاشة الرئيسية').click();
      await button('Search', 'بحث').click();
      await page.locator('.search-overlay input').fill(name(en, arabic));
      await page.locator('.search-results').getByRole('button', { name: name(en, arabic), exact: true }).click();
      const app = { Settings: 'settings .qamar-settings', Photos: 'photos .qamar-photos', Maps: 'maps .qamar-maps', Midan: 'social .midan-view', Browser: 'browser .q-browser', 'Voice Memos': 'voice-memos .qamar-voice' }[en];
      await page.locator(`.app-${app}`).waitFor({ state: 'visible' });
    };
    const capture = async screen => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => [...document.images].filter(image => {
        const bounds = image.getBoundingClientRect();
        return !image.closest('[inert],[hidden]') && bounds.width > 0 && bounds.height > 0 && bounds.bottom > 0 && bounds.top < innerHeight;
      }).every(image => image.complete && image.naturalWidth > 0));
      const metrics = await page.evaluate(() => {
        const root = document.querySelector('.app-layer:not([inert]) .app-content') ?? [...document.querySelectorAll('.app-content')].find(node => !node.closest('[inert],[hidden]'));
        return { width: innerWidth, documentWidth: document.documentElement.scrollWidth, appWidth: root?.clientWidth, appScrollWidth: root?.scrollWidth, direction: document.querySelector('.screen')?.getAttribute('dir'), theme: document.querySelector('[data-theme]')?.getAttribute('data-theme') };
      });
      assert(metrics.documentWidth <= width, `${variant}/${screen}: page horizontal overflow`);
      if (metrics.appWidth) assert(metrics.appScrollWidth <= metrics.appWidth + 1, `${variant}/${screen}: app horizontal overflow ${metrics.appScrollWidth}/${metrics.appWidth}`);
      const path = `${variant}-${screen}.png`;
      await page.screenshot({ path: `${directory}/${path}`, animations: 'disabled' });
      report.captures.push({ variant, screen, path, metrics });
    };
    try {
      await page.goto(url);
      if (ar) await page.getByRole('button', { name: 'العربية', exact: true }).click();
      await button('Enter phone', 'فتح الهاتف').click();
      if (theme === 'dark') {
        await open('Settings', 'الإعدادات');
        await page.locator('.app-settings').getByRole('button', { name: ar ? /المظهر/ : /Appearance/ }).click();
        await button('Dark', 'داكن').click();
      }
      await open('Photos', 'الصور');
      await capture('photos-grid');
      await button('By day', 'حسب اليوم').click();
      await capture('photos-day');
      await page.reload();
      assert.equal(await button('By day', 'حسب اليوم').getAttribute('aria-pressed'), 'true');
      await button('Grid', 'شبكة').click();
      await button('Albums', 'الألبومات').click();
      await capture('photos-albums');
      await open('Maps', 'الخرائط');
      await capture('maps-saved');
      await page.getByRole('textbox', { name: name('Search places', 'بحث عن أماكن'), exact: true }).fill('Bean');
      await page.locator('.map-place-row').first().click();
      await capture('maps-place');
      await page.locator('.route-choice').first().click();
      await capture('maps-route');
      await open('Midan', 'ميدان');
      await capture('midan-feed');
      const post = page.locator('[data-social-post="post-2"]');
      await post.locator('.midan-post-image').scrollIntoViewIfNeeded();
      await capture('midan-image');
      await post.getByRole('button', { name: name('View comments', 'عرض التعليقات'), exact: true }).click();
      await capture('midan-comments');
      await post.locator('.midan-author').click();
      await capture('midan-profile');
      await open('Browser', 'المتصفح');
      for (const [layout, address] of [['campus', 'campus.example/department/notices'], ['cafe', 'beanandbrick.example/menu'], ['news', 'district.example/community/book-swap'], ['transit', 'dayra.example/campus-route'], ['forum', 'students.example/topics/transit-seminar'], ['shop', 'wadi.example/orders/w-0414']]) {
        const field = page.getByRole('textbox', { name: name('Address or fictional search', 'عنوان أو بحث خيالي'), exact: true });
        await field.fill(address); await field.press('Enter');
        await page.locator(`.site-${layout}`).waitFor();
        await capture(`browser-${layout}`);
      }
      await open('Voice Memos', 'المذكرات الصوتية');
      await page.locator('.memo-row').first().click();
      await capture('voice-detail');
    } catch (error) { report.failures.push({ variant, message: error.message }); }
    finally { await context.close(); }
  }
} finally {
  await browser.close();
  report.serviceWorkerUnchanged = worker.equals(await readFile('dist/sw.js'));
  report.status = report.errors.length || report.failures.length || !report.serviceWorkerUnchanged ? 'FAIL' : 'PASS';
  await writeFile(`${directory}/report.json`, JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ status: report.status, captures: report.captures.length, errors: report.errors, failures: report.failures, serviceWorkerUnchanged: report.serviceWorkerUnchanged }, null, 2));
if (report.status !== 'PASS') process.exitCode = 1;
