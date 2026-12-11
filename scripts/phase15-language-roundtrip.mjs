import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// Normal Settings controls only. Read saved text to check byte-for-byte preservation;
// never inject state or repeat the completed screenshot matrix.
const directory = 'artifacts/phase-1-5/completion/language-roundtrip';
await mkdir(directory, { recursive: true });
const worker = await readFile('dist/sw.js');
const build = JSON.parse(await readFile('artifacts/phase-1-5/completion/build.json', 'utf8'));
const report = { at: new Date().toISOString(), environment: 'Windows optimized localhost Chromium; one unchanged save; ordinary Settings and launch controls; no state injection or physical-device claim', artifact: build.sha256, sourceCommit: build.sourceCommit, serviceWorkerSha256: createHash('sha256').update(worker).digest('hex'), checks: [], authoredTextChecks: [], errors: [] };
const apps = [
  ['messages', 'Messages', 'الرسائل', 'textbox', 'Search messages', 'بحث في الرسائل'],
  ['photos', 'Photos', 'الصور', 'textbox', 'Search photos', 'بحث في الصور'],
  ['notes', 'Notes', 'الملاحظات', 'textbox', 'Search notes', 'بحث في الملاحظات'],
  ['files', 'Files', 'الملفات', 'textbox', 'Search files', 'بحث في الملفات'],
  ['phone', 'Phone', 'الهاتف', 'textbox', 'Search contacts', 'بحث في جهات الاتصال'],
  ['contacts', 'Contacts', 'جهات الاتصال', 'textbox', 'Search contacts', 'بحث في جهات الاتصال'],
  ['mail', 'Mail', 'البريد', 'textbox', 'Search mail', 'بحث في البريد'],
  ['browser', 'Browser', 'المتصفح', 'textbox', 'Address or fictional search', 'عنوان أو بحث خيالي'],
  ['social', 'Midan', 'ميدان', 'textbox', 'Search people and posts', 'بحث عن أشخاص ومنشورات'],
  ['maps', 'Maps', 'الخرائط', 'textbox', 'Search places', 'بحث عن أماكن'],
  ['voice-memos', 'Voice Memos', 'المذكرات الصوتية', 'textbox', 'Search recordings', 'بحث في التسجيلات'],
  ['calendar', 'Calendar', 'التقويم', 'button', 'Add event', 'إضافة حدث'],
  ['clock', 'Clock', 'الساعة', 'button', 'Timer', 'المؤقت'],
  ['calculator', 'Calculator', 'الحاسبة', 'button', 'Clear', 'مسح'],
  ['settings', 'Settings', 'الإعدادات', 'button', 'About Qamar', 'عن قمر'],
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(15_000);
page.on('pageerror', error => report.errors.push(error.message));
page.on('response', response => { if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`); });
let language = 'en';
async function open(app) {
  const ar = language === 'ar';
  await page.getByRole('button', { name: ar ? 'الشاشة الرئيسية' : 'Go home', exact: true }).click();
  await page.getByRole('button', { name: ar ? 'بحث' : 'Search', exact: true }).click();
  await page.locator('.search-overlay input').fill(app[ar ? 2 : 1]);
  await page.locator('.search-results').getByRole('button', { name: app[ar ? 2 : 1], exact: true }).click();
  await page.locator(`.app-${app[0]} .app-content`).waitFor({ state: 'visible' });
}
async function textSnapshot() {
  await page.waitForFunction(() => !!JSON.parse(localStorage.getItem('qamar-runtime-v2') ?? 'null')?.content);
  return page.evaluate(() => {
    const content = JSON.parse(localStorage.getItem('qamar-runtime-v2')).content;
    const fields = new Set(['text', 'textAr', 'title', 'body', 'caption', 'alt', 'description', 'subject', 'name', 'nameAr', 'displayName', 'displayNameAr', 'bio', 'location', 'notes']);
    const result = [];
    const visit = (value, path = '') => {
      if (Array.isArray(value)) value.forEach((item, index) => visit(item, `${path}/${item?.id ?? index}`));
      else if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) {
        if (typeof child === 'string' && fields.has(key)) result.push([`${path}/${key}`, child]);
        else if (child && typeof child === 'object') visit(child, `${path}/${key}`);
      }
    };
    visit(content); return result;
  });
}
try {
  await page.goto('http://127.0.0.1:4174/lost-phone-os/');
  await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  const original = await textSnapshot();
  for (const next of ['ar', 'en']) {
    await open(apps.at(-1));
    await page.locator('.app-settings').getByRole('button', { name: language === 'ar' ? /اللغة والمنطقة/ : /Language & Region/ }).click();
    await page.locator('.app-settings').getByRole('button', { name: next === 'ar' ? 'العربية' : 'English', exact: true }).click();
    language = next;
    await page.locator('.app-settings .inline-back').click();
    const ar = language === 'ar';
    for (const app of apps) {
      await open(app);
      const root = page.locator(`.app-${app[0]}`);
      assert.equal(await root.locator('.app-header h1').textContent(), app[ar ? 2 : 1]);
      assert.equal(await root.getAttribute('dir'), ar ? 'rtl' : 'ltr');
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(await page.locator('html').getAttribute('dir'), ar ? 'rtl' : 'ltr');
      const label = app[ar ? 5 : 4];
      await root.getByRole(app[3], { name: app[0] === 'settings' ? new RegExp(label) : label, exact: app[0] !== 'settings' }).waitFor({ state: 'visible' });
      report.checks.push({ language, app: app[0], shellTitle: app[ar ? 2 : 1], direction: ar ? 'rtl' : 'ltr', localizedControl: label, status: 'PASS' });
    }
    const after = await textSnapshot();
    assert.deepEqual(after, original, `${language}: saved authored text changed during language roundtrip`);
    report.authoredTextChecks.push({ language, comparedStrings: original.length, originalSha256: createHash('sha256').update(JSON.stringify(original)).digest('hex'), afterSha256: createHash('sha256').update(JSON.stringify(after)).digest('hex'), status: 'PASS' });
  }
  assert.equal(report.checks.length, 30);
  assert.deepEqual(report.errors, []);
  assert.ok(worker.equals(await readFile('dist/sw.js')));
  report.status = 'PASS';
} catch (error) {
  report.status = 'FAIL'; report.failure = String(error.stack ?? error); process.exitCode = 1;
  await page.screenshot({ path: `${directory}/failure.png` }).catch(() => {});
} finally {
  await browser.close();
  await writeFile(`${directory}/report.json`, JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ status: report.status, checks: report.checks.length, authoredTextChecks: report.authoredTextChecks, errors: report.errors, failure: report.failure }, null, 2));
