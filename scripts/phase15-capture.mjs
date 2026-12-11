import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Ordinary optimized UI only. CAPTURE_VARIANTS permits narrow repeat captures after a defect fix.
const baseURL = process.env.CAPTURE_URL ?? 'http://127.0.0.1:4174/lost-phone-os/';
const output = resolve(process.env.CAPTURE_DIRECTORY ?? 'artifacts/phase-1-5/after/apps');
const selected = process.env.CAPTURE_VARIANTS?.split(',');
const selectedApps = process.env.CAPTURE_APPS?.split(',');
const kitShots = process.env.CAPTURE_KIT_SHOTS === '1';
const apps = [
  ['messages', 'Messages', 'الرسائل'], ['photos', 'Photos', 'الصور'], ['notes', 'Notes', 'الملاحظات'],
  ['files', 'Files', 'الملفات'], ['phone', 'Phone', 'الهاتف'], ['contacts', 'Contacts', 'جهات الاتصال'],
  ['mail', 'Mail', 'البريد'], ['browser', 'Browser', 'المتصفح'], ['social', 'Midan', 'ميدان'],
  ['maps', 'Maps', 'الخرائط'], ['voice-memos', 'Voice Memos', 'المذكرات الصوتية'],
  ['calendar', 'Calendar', 'التقويم'], ['clock', 'Clock', 'الساعة'], ['calculator', 'Calculator', 'الحاسبة'],
  ['settings', 'Settings', 'الإعدادات'],
];
const variants = [
  { name: 'mobile-en-light', language: 'en', theme: 'light', viewport: { width: 390, height: 844 } },
  { name: 'mobile-en-dark', language: 'en', theme: 'dark', viewport: { width: 390, height: 844 } },
  { name: 'mobile-ar-light', language: 'ar', theme: 'light', viewport: { width: 390, height: 844 } },
  { name: 'mobile-ar-dark', language: 'ar', theme: 'dark', viewport: { width: 390, height: 844 } },
  { name: 'desktop-en-light', language: 'en', theme: 'light', viewport: { width: 1366, height: 768 }, only: ['messages', 'photos', 'files', 'social', 'browser', 'maps', 'settings'] },
  { name: 'small-ar-dark', language: 'ar', theme: 'dark', viewport: { width: 320, height: 568 }, only: ['messages', 'social', 'calendar', 'clock', 'calculator', 'settings'] },
].filter(item => !selected || selected.includes(item.name));
const report = { capturedAt: new Date().toISOString(), baseURL, browser: 'Chromium headless', source: 'optimized localhost preview; actual normal UI; no debug controls or state injection; saved authored text read only to compare language changes', captures: [], localeChecks: [], authoredTextChecks: [], errors: [], failures: [], build: {} };

async function authoredText(page) {
  await page.waitForFunction(() => !!JSON.parse(localStorage.getItem('qamar-runtime-v2') ?? 'null')?.content);
  return page.evaluate(() => {
    const content = JSON.parse(localStorage.getItem('qamar-runtime-v2')).content;
    const fields = new Set(['text', 'textAr', 'title', 'body', 'caption', 'alt', 'description', 'subject', 'name', 'nameAr', 'displayName', 'displayNameAr', 'bio', 'location', 'notes']);
    const values = [];
    const visit = (value, path = '') => {
      if (Array.isArray(value)) value.forEach((item, index) => visit(item, `${path}/${item?.id ?? index}`));
      else if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) {
        if (typeof child === 'string' && fields.has(key)) values.push([`${path}/${key}`, child]);
        else if (child && typeof child === 'object') visit(child, `${path}/${key}`);
      }
    };
    visit(content); return values;
  });
}

async function verifyLocale(page, variant, app) {
  const ar = variant.language === 'ar';
  const root = page.locator(`.app-${app[0]}`);
  assert.equal(await root.locator('.app-header h1').textContent(), app[ar ? 2 : 1]);
  assert.equal(await root.getAttribute('dir'), ar ? 'rtl' : 'ltr');
  assert.equal(await page.locator('html').getAttribute('lang'), variant.language);
  assert.equal(await page.locator('html').getAttribute('dir'), ar ? 'rtl' : 'ltr');
  const controls = {
    messages: ['textbox', 'Search messages', 'بحث في الرسائل'],
    photos: ['textbox', 'Search photos', 'بحث في الصور'],
    notes: ['textbox', 'Search notes', 'بحث في الملاحظات'],
    files: ['textbox', 'Search files', 'بحث في الملفات'],
    phone: ['textbox', 'Search contacts', 'بحث في جهات الاتصال'],
    contacts: ['textbox', 'Search contacts', 'بحث في جهات الاتصال'],
    mail: ['textbox', 'Search mail', 'بحث في البريد'],
    browser: ['textbox', 'Address or fictional search', 'عنوان أو بحث خيالي'],
    social: ['textbox', 'Search people and posts', 'بحث عن أشخاص ومنشورات'],
    maps: ['textbox', 'Search places', 'بحث عن أماكن'],
    'voice-memos': ['textbox', 'Search recordings', 'بحث في التسجيلات'],
    calendar: ['button', 'Add event', 'إضافة حدث'],
    clock: ['button', 'Timer', 'المؤقت'],
    calculator: ['button', 'Clear', 'مسح'],
  };
  const control = controls[app[0]];
  const label = control ? control[ar ? 2 : 1] : ar ? 'عن قمر' : 'About Qamar';
  const locator = control ? root.getByRole(control[0], { name: label, exact: true }) : root.getByRole('button', { name: new RegExp(label) });
  await locator.waitFor({ state: 'visible' });
  report.localeChecks.push({ variant: variant.name, app: app[0], language: variant.language, direction: ar ? 'rtl' : 'ltr', shellTitle: app[ar ? 2 : 1], localizedControl: label, status: 'PASS' });
}

async function digestDirectory(directory) {
  const files = [];
  async function collect(path, relative = '') {
    for (const entry of (await readdir(path, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const name = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await collect(join(path, entry.name), name);
      else files.push([name, createHash('sha256').update(await readFile(join(path, entry.name))).digest('hex')]);
    }
  }
  try { await collect(directory); return { sha256: createHash('sha256').update(JSON.stringify(files)).digest('hex'), files: files.length }; }
  catch { return { sha256: null, files: 0, note: 'Local dist unavailable; remote preview hash must be recorded separately.' }; }
}

async function openApp(page, app, language) {
  await page.getByRole('button', { name: language === 'ar' ? 'الشاشة الرئيسية' : 'Go home', exact: true }).click();
  await page.getByRole('button', { name: language === 'ar' ? 'بحث' : 'Search', exact: true }).click();
  await page.locator('.search-overlay input').fill(app[language === 'ar' ? 2 : 1]);
  await page.locator('.search-results').getByRole('button', { name: app[language === 'ar' ? 2 : 1], exact: true }).click();
  await page.locator(`.app-${app[0]} .app-content`).waitFor({ state: 'visible' });
  await page.waitForFunction(id => {
    const app = document.querySelector(`.app-${id} .app-content`);
    return app && app.children.length > 0 && !/Opening…|جاري الفتح…/.test(app.textContent ?? '');
  }, app[0]);
}

async function capture(page, variant, screen) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const visible = [...document.images].filter(image => {
      const r = image.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0;
    });
    await Promise.all(visible.map(image => image.decode().catch(() => {})));
  });
  await page.waitForTimeout(120);
  const name = `${variant.name}-${screen}`;
  await page.screenshot({ path: join(output, `${name}.png`), animations: 'disabled' });
  const measurements = await page.evaluate(() => {
    const active = document.querySelector('.app-view:not([hidden])');
    const content = active?.querySelector('.app-content');
    const screen = document.querySelector('.screen')?.getBoundingClientRect();
    const candidates = active ? [...active.querySelectorAll('button,input,textarea,select,h1,h2,p')] : [];
    const clipped = candidates.flatMap(element => {
      const r = element.getBoundingClientRect();
      if (!screen || !r.width || !r.height || r.top >= screen.bottom || r.bottom <= screen.top) return [];
      if (r.left >= screen.left - 1 && r.right <= screen.right + 1) return [];
      return [{ tag: element.tagName, className: element.className, text: (element.getAttribute('aria-label') ?? element.textContent ?? '').slice(0, 90), left: Math.round(r.left), right: Math.round(r.right) }];
    });
    return {
      language: document.documentElement.lang, direction: document.documentElement.dir,
      theme: document.documentElement.dataset.theme,
      documentOverflow: document.documentElement.scrollWidth > innerWidth + 1,
      contentOverflow: !!content && content.scrollWidth > content.clientWidth + 1,
      clippedControls: clipped,
      brokenVisibleImages: [...document.images].filter(image => {
        const r = image.getBoundingClientRect(); return r.width && r.height && r.top < innerHeight && r.bottom > 0 && image.complete && image.naturalWidth === 0;
      }).map(image => image.getAttribute('src')),
      device: screen ? { width: Math.round(screen.width), height: Math.round(screen.height) } : null,
    };
  });
  report.captures.push({ name, path: `${name}.png`, viewport: variant.viewport, screen, ...measurements });
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`Captured ${name}${measurements.documentOverflow || measurements.contentOverflow ? ' [OVERFLOW]' : ''}`);
  if (measurements.documentOverflow || measurements.contentOverflow || measurements.brokenVisibleImages.length) {
    throw new Error(`${name}: visible layout/image finding; see recorded capture metrics`);
  }
}

async function details(page, variant, app) {
  const ar = variant.language === 'ar';
  const button = (en, arabic) => page.locator(`.app-${app[0]}`).getByRole('button', { name: ar ? arabic : en, exact: true });
  if (app[0] === 'messages') {
    await page.locator('.app-messages .conversation-row').first().click(); await capture(page, variant, 'messages-detail');
    await page.locator('.app-messages .inline-back').first().click();
    await page.locator('.app-messages .conversation-row').filter({ hasText: ar ? 'مشروع المترو' : 'Transit project' }).click();
    await capture(page, variant, 'messages-group');
    if (kitShots && variant.name === 'mobile-en-light') await page.locator('.screen').screenshot({ path: join(output, 'kit-shot-08-project-chat.png') });
  } else if (app[0] === 'photos') {
    await page.locator('.app-photos .photo-grid button').first().click(); await capture(page, variant, 'photos-detail');
  } else if (app[0] === 'notes') {
    await page.locator('.app-notes .note-card').first().click(); await capture(page, variant, 'notes-detail');
  } else if (app[0] === 'files') {
    await page.locator('.app-files .file-search input').fill('seminar');
    await page.locator('.app-files .file-row').first().click(); await capture(page, variant, 'files-pdf-detail');
  } else if (app[0] === 'phone' || app[0] === 'contacts') {
    await page.locator(`.app-${app[0]} .phone-contact-row`).first().click(); await capture(page, variant, `${app[0]}-detail`);
  } else if (app[0] === 'mail') {
    await page.locator('.app-mail .mail-row').filter({ hasText: 'Updated seminar room' }).click(); await capture(page, variant, 'mail-detail');
    await page.locator('.app-mail .attachment-row').first().click(); await capture(page, variant, 'mail-attachment');
    await page.keyboard.press('Escape');
  } else if (app[0] === 'browser') {
    await page.locator('.app-browser .browser-link').first().click(); await capture(page, variant, 'browser-page');
    const address = page.locator('.app-browser .address-bar input');
    await address.fill('missing-page.example/nowhere'); await address.press('Enter'); await capture(page, variant, 'browser-unavailable');
  } else if (app[0] === 'social') {
    await page.locator('.app-social .midan-story-chip').filter({ hasText: 'Laila' }).click();
    await page.getByRole('button', { name: ar ? 'إيقاف القصة' : 'Pause story', exact: true }).click();
    await capture(page, variant, 'social-story');
    await page.getByRole('button', { name: ar ? 'إغلاق القصة' : 'Close story', exact: true }).click();
    await page.locator('.app-social .midan-author').first().click(); await capture(page, variant, 'social-profile');
    await page.locator('.app-social .inline-back').first().click();
    await button('Inbox', 'الرسائل').click(); await capture(page, variant, 'social-inbox');
    await page.locator('.app-social .midan-inbox-row').first().click(); await capture(page, variant, 'social-dm');
  } else if (app[0] === 'maps') {
    await page.locator('.app-maps .district-list-row').first().click(); await capture(page, variant, 'maps-place');
  } else if (app[0] === 'voice-memos') {
    await page.locator('.app-voice-memos .memo-row').first().click(); await capture(page, variant, 'voice-memos-detail');
  } else if (app[0] === 'calendar') {
    await button('List', 'القائمة').click(); await page.locator('.app-calendar .event-row').filter({ hasText: 'Transit presentation' }).click();
    await capture(page, variant, 'calendar-detail');
    if (kitShots && variant.name === 'mobile-en-light') await page.locator('.screen').screenshot({ path: join(output, 'kit-shot-09-calendar-reminder.png') });
  } else if (app[0] === 'clock') {
    await button('Timer', 'المؤقت').click(); await capture(page, variant, 'clock-timer');
  } else if (app[0] === 'calculator') {
    await page.locator('.app-calculator .calc-keys').getByRole('button', { name: '7', exact: true }).click();
    await page.locator('.app-calculator .calc-keys').getByRole('button', { name: '×', exact: true }).click();
    await page.locator('.app-calculator .calc-keys').getByRole('button', { name: '8', exact: true }).click();
    await page.locator('.app-calculator .calc-keys').getByRole('button', { name: '=', exact: true }).click();
    await button('History', 'السجل').click(); await capture(page, variant, 'calculator-history');
  } else if (app[0] === 'settings') {
    await page.locator('.app-settings').getByRole('button', { name: /About Qamar|عن قمر/ }).click(); await capture(page, variant, 'settings-about');
  }
}

await mkdir(output, { recursive: true });
report.build.before = await digestDirectory(resolve('dist'));
report.build.serviceWorkerSha256 = createHash('sha256').update(await readFile('dist/sw.js')).digest('hex');
const browser = await chromium.launch({ headless: true });
try {
  for (const variant of variants) {
    const context = await browser.newContext({ viewport: variant.viewport, reducedMotion: 'reduce', locale: 'en-GB' });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => report.errors.push({ variant: variant.name, type: 'pageerror', message: error.message }));
    page.on('response', response => { if (response.status() >= 400) report.errors.push({ variant: variant.name, type: 'http', status: response.status(), url: response.url() }); });
    try {
      await page.goto(baseURL, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
      const originalText = await authoredText(page);
      if (variant.theme === 'dark' || variant.language === 'ar') {
        await openApp(page, apps.find(app => app[0] === 'settings'), 'en');
        if (variant.theme === 'dark') {
          await page.locator('.app-settings').getByRole('button', { name: /Appearance/ }).click();
          await page.getByRole('button', { name: 'Dark', exact: true }).click();
          await page.locator('.app-settings .inline-back').click();
        }
        if (variant.language === 'ar') {
          await page.locator('.app-settings').getByRole('button', { name: /Language & Region/ }).click();
          await page.getByRole('button', { name: 'العربية', exact: true }).click();
          await page.locator('.app-settings .inline-back').click();
        }
        await page.getByRole('button', { name: variant.language === 'ar' ? 'الشاشة الرئيسية' : 'Go home', exact: true }).click();
      }
      const localizedText = await authoredText(page);
      assert.deepEqual(localizedText, originalText, `${variant.name}: language/theme setup changed saved authored text`);
      report.authoredTextChecks.push({ variant: variant.name, comparedStrings: originalText.length, beforeSha256: createHash('sha256').update(JSON.stringify(originalText)).digest('hex'), afterSha256: createHash('sha256').update(JSON.stringify(localizedText)).digest('hex'), status: 'PASS', operation: variant.language === 'ar' ? 'normal Settings switch from English to Arabic' : 'English baseline / normal appearance controls' });
      await capture(page, variant, 'home');
      for (const app of apps.filter(app => (!variant.only || variant.only.includes(app[0])) && (!selectedApps || selectedApps.includes(app[0])))) {
        try {
          await openApp(page, app, variant.language);
          if (app[0] === 'settings' && await page.locator('.app-settings .inline-back').count()) await page.locator('.app-settings .inline-back').click();
          await verifyLocale(page, variant, app);
          await capture(page, variant, `${app[0]}-root`);
          await details(page, variant, app);
        } catch (error) {
          report.failures.push({ variant: variant.name, app: app[0], message: error.message });
          await page.screenshot({ path: join(output, `${variant.name}-${app[0]}-capture-failure.png`) }).catch(() => {});
          await page.keyboard.press('Escape').catch(() => {});
        }
      }
    } catch (error) { report.failures.push({ variant: variant.name, app: 'setup', message: error.message }); }
    await context.close();
  }
  // Montage pages contain only the local screenshots produced above, with captions.
  for (const variant of variants) {
    const shots = report.captures.filter(item => item.name.startsWith(variant.name));
    const html = `<!doctype html><meta charset="utf-8"><title>${variant.name}</title><style>body{margin:0;padding:14px;background:#e8ebef;font:13px system-ui;color:#17191e}h1{font-size:20px;margin:0 0 14px}.grid{display:grid;grid-template-columns:repeat(5,220px);gap:14px}.shot{background:white;padding:6px}.shot img{display:block;width:208px;height:450px;object-fit:contain;background:#ddd}.shot p{font-size:11px;height:28px;margin:7px 0 0;overflow:hidden}</style><h1>${variant.name} · optimized normal UI captures</h1><div class="grid">${shots.map(item => `<div class="shot"><img src="${item.path}"><p>${item.screen}${item.documentOverflow || item.contentOverflow ? ' · OVERFLOW' : ''}</p></div>`).join('')}</div>`;
    await writeFile(join(output, `${variant.name}-index.html`), html);
    const montage = await browser.newPage({ viewport: { width: 1190, height: 900 } });
    await montage.goto(pathToFileURL(join(output, `${variant.name}-index.html`)).href);
    await montage.screenshot({ path: join(output, `${variant.name}-montage.png`), fullPage: true });
    await montage.close();
  }
} finally {
  await browser.close();
  report.build.after = await digestDirectory(resolve('dist'));
  report.build.changedDuringCapture = report.build.before.sha256 !== report.build.after.sha256;
  await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ captures: report.captures.length, errors: report.errors, failures: report.failures, build: report.build, output }, null, 2));
if (report.errors.length || report.failures.length || report.build.changedDuringCapture) process.exitCode = 1;
