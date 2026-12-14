import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, firefox, webkit } from '@playwright/test';

// Production-only UI collector. No runtime/save injection or developer bridge.
// The single preference seeded below dismisses the already-covered introduction.
const baseURL = process.env.ADAPTIVE_BASE_URL ?? 'http://127.0.0.1:4186/lost-phone-os/';
const output = process.env.ADAPTIVE_OUTPUT ?? 'artifacts/phase-1-6b/after';
const before = process.env.ADAPTIVE_BEFORE === '1';
const dist = process.env.ADAPTIVE_DIST ?? 'dist';
const selected = process.env.ADAPTIVE_VARIANTS?.split(',');
const selectedSizes = process.env.ADAPTIVE_SIZES?.split(',');
const selectedApps = process.env.ADAPTIVE_APPS?.split(',');
const apps = [
  ['messages', 'Messages', 'الرسائل'], ['photos', 'Photos', 'الصور'],
  ['notes', 'Notes', 'الملاحظات'], ['files', 'Files', 'الملفات'],
  ['phone', 'Phone', 'الهاتف'], ['contacts', 'Contacts', 'جهات الاتصال'],
  ['mail', 'Mail', 'البريد'], ['browser', 'Browser', 'المتصفح'],
  ['social', 'Midan', 'ميدان'], ['maps', 'Maps', 'الخرائط'],
  ['voice-memos', 'Voice Memos', 'المذكرات الصوتية'], ['calendar', 'Calendar', 'التقويم'],
  ['clock', 'Clock', 'الساعة'], ['calculator', 'Calculator', 'الحاسبة'],
  ['settings', 'Settings', 'الإعدادات'],
];
const sizes = [
  ['small-phone', 320, 568, true], ['large-phone', 430, 932, true],
  ['phone-landscape', 844, 390, true], ['small-landscape', 568, 320, true],
  ['tablet', 768, 1024, true], ['desktop', 1366, 900, false],
];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function filesIn(directory, prefix = '') {
  const result = [];
  for (const entry of (await readdir(join(directory, prefix), { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
    const path = join(prefix, entry.name);
    if (entry.isDirectory()) result.push(...await filesIn(directory, path));
    else { const bytes = await readFile(join(directory, path)); result.push({ name: path.replaceAll('\\','/'), bytes: bytes.length, sha256: sha(bytes) }); }
  }
  return result;
}
await mkdir(output, { recursive: true });
await mkdir(join(output, 'captures'), { recursive: true });
const files = await filesIn(dist);
const binding = { at: new Date().toISOString(), baseCheckpoint: '98fc34d88c271beb4f03333f16d249020effc06c', baseURL, artifactSha256: sha(JSON.stringify(files)), files, httpFailures: [] };
for (const file of files) {
  try {
    const response = await fetch(new URL(file.name, baseURL));
    if (response.status !== 200 || sha(Buffer.from(await response.arrayBuffer())) !== file.sha256) binding.httpFailures.push({ name: file.name, status: response.status });
  } catch (error) { binding.httpFailures.push({ name: file.name, error: error.message }); }
}
await writeFile(join(output, 'binding.json'), JSON.stringify(binding, null, 2));
assert.deepEqual(binding.httpFailures, [], 'Served build must match bound artifact');
await writeFile(join(output, 'collector-snapshot.mjs'), await readFile('scripts/phase16b-acceptance.mjs'));
const report = {
  at: new Date().toISOString(), baseURL, artifactSha256: binding.artifactSha256,
  environment: 'Windows headless Chromium; viewport, pointer and touch emulation; real production UI; no application-state injection',
  limitations: ['No physical Android or iPhone', 'Native installation prompts and launch not verified', 'Keyboard resize is a viewport simulation, not an OS IME', 'No physical safe-area/notch, real system bars or screen reader verification'],
  cases: [], captures: [], system: [], errors: [], failures: [],
  executionPolicy: 'One browser page at a time; no case retries; original failures remain in their original reports',
};
const manifest = await (await fetch(new URL('manifest.webmanifest',baseURL))).json();
assert.equal(manifest.display,'standalone');
for (const size of before ? [] : [192,512]) {
  const icon=manifest.icons.find(icon=>icon.sizes===`${size}x${size}`&&icon.type==='image/png');
  assert(icon,`Install icon ${size}px`);
  const bytes=Buffer.from(await (await fetch(new URL(icon.src,baseURL))).arrayBuffer());
  assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size);
}
report.installManifest={display:manifest.display,id:manifest.id,start_url:manifest.start_url,scope:manifest.scope,icons:manifest.icons,validation:'PNG dimensions checked; manifest install metadata served under scoped preview. OS installation remains unverified.'};
const save = () => writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2));
const browser = await chromium.launch({ headless: true });
report.browserVersion = browser.version();
try {
  for (const [size, width, height, mobile] of sizes) for (const lang of ['en','ar']) for (const theme of ['light','dark']) {
    const variant = `${size}-${lang}-${theme}`;
    if (selected && !selected.includes(variant)) continue;
    if (selectedSizes && !selectedSizes.includes(size)) continue;
    if (before && (lang !== 'en' || theme !== 'light')) continue;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'no-preference', locale: lang === 'ar' ? 'ar-EG' : 'en-GB' });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const t = (en, ar) => lang === 'ar' ? ar : en;
    const button = (en, ar, root = page) => root.getByRole('button', { name: t(en, ar), exact: true });
    const settle = async () => {
      await page.waitForFunction(() => Number(document.querySelector('.screen')?.dataset.motionCount ?? 0) === 0);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };
    const metrics = () => page.evaluate(() => {
      const app = document.querySelector('.app-view:not([hidden]):not([data-motion-ghost]) .app-content');
      const screen = document.querySelector('.screen'); const rect = screen.getBoundingClientRect();
      const active = [...document.querySelectorAll('button,input,textarea,select')].filter(e => e.getClientRects().length && !e.closest('[hidden],[inert],[data-motion-ghost]'));
      return {
        innerWidth, innerHeight, visualHeight: visualViewport?.height, direction: document.documentElement.dir, language: document.documentElement.lang,
        displayMode:document.documentElement.dataset.displayMode,systemBars:document.documentElement.dataset.systemBars,themeColor:document.querySelector('meta[name="theme-color"]')?.content,
        theme: document.querySelector('.device')?.dataset.theme, screen: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        appWidth: app?.clientWidth, appScrollWidth: app?.scrollWidth,
        horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1 || !!app && app.scrollWidth > app.clientWidth + 1,
        transform: getComputedStyle(screen).transform, deviceTransform: getComputedStyle(document.querySelector('.device')).transform,
        fakeSensorVisible: !!document.querySelector('.sensor')?.getClientRects().length && getComputedStyle(document.querySelector('.sensor')).display !== 'none',
        controlsOutsideScreen: active.filter(e => { const b = e.getBoundingClientRect(); return b.width > rect.width + 2 || b.x < rect.x - 2 || b.right > rect.right + 2; }).map(e => ({ text: (e.getAttribute('aria-label') ?? e.textContent).slice(0,70), width: e.getBoundingClientRect().width })),
        debugBridge: '__qamar' in window, motionCount:screen.dataset.motionCount,gesture:screen.dataset.gesture,
      };
    });
    const capture = async (surface, skipSettle = false) => {
      if (!skipSettle) await settle();
      const path = `captures/${variant}-${surface}.png`;
      await page.screenshot({ path: join(output, path), animations: 'disabled' });
      report.captures.push({ variant, surface, path, sha256: sha(await readFile(join(output, path))) });
    };
    const home = async () => { await button('Go home','الشاشة الرئيسية').click(); await page.locator('.home-screen').waitFor({ state:'visible' }); await settle(); };
    const open = async id => {
      const [, en, ar] = apps.find(a => a[0] === id);
      await home(); await button('Search','بحث').click();
      await page.locator('.search-overlay input').fill(t(en, ar));
      await button(en, ar, page.locator('.search-results')).click();
      const view = page.locator(`.app-${id}:not([data-motion-ghost])`);
      await view.waitFor({state:'visible'}); await settle();
      await page.waitForFunction(selector => !/^(Opening…|جاري الفتح…)$/.test(document.querySelector(selector)?.textContent.trim() ?? 'Opening…'), `.app-${id}:not([data-motion-ghost]) .app-content`);
      return view;
    };
    page.on('pageerror', error => report.errors.push({ variant, type:'pageerror', message:error.message }));
    page.on('console', message => { if (message.type() === 'error') report.errors.push({ variant, type:'console', message:message.text() }); });
    page.on('response', response => { if (response.status() >= 400) report.errors.push({ variant, type:'http', status:response.status(), url:response.url() }); });
    try {
      await page.addInitScript(() => localStorage.setItem('qamar-intro','1'));
      await page.goto(baseURL, { waitUntil: 'networkidle' });
      // Select language/theme through Settings, preserving the public API boundary.
      await page.getByRole('button', {name:'Search',exact:true}).click();
      await page.locator('.search-overlay input').fill('Settings');
      await page.locator('.search-results').getByRole('button',{name:'Settings',exact:true}).click();
      const settings = page.locator('.app-settings:not([data-motion-ghost])');
      await settings.getByRole('button',{name:/Appearance/}).click();
      await page.getByRole('button',{name:theme === 'dark' ? 'Dark' : 'Light',exact:true}).click();
      await settings.locator('.inline-back').click();
      if (lang === 'ar') { await settings.getByRole('button',{name:/Language & Region/}).click(); await page.getByRole('button',{name:'العربية',exact:true}).click(); await settings.locator('.inline-back').click(); }
      await home(); await capture('home');
      for (const [id] of apps) {
        if (selectedApps && !selectedApps.includes(id)) continue;
        if (before && id !== 'messages') continue;
        const entry = { variant, id, dimensions:[width,height], language:lang, theme, status:'RUNNING', startedAt:new Date().toISOString() }; report.cases.push(entry);
        // Read-only diagnostics distinguish a starved frame stream from route
        // churn or a stuck presentation. They never complete/cancel a motion.
        const timing = await page.evaluateHandle(() => {
          const start=performance.now(), events=[], screen=document.querySelector('.screen');
          let frames=0,last=start,maxFrameGapMs=0,frame=0;
          const tick=now=>{frames++;maxFrameGapMs=Math.max(maxFrameGapMs,now-last);last=now;frame=requestAnimationFrame(tick);};
          frame=requestAnimationFrame(tick);
          const record=type=>{events.push({type,atMs:performance.now()-start,visibility:document.visibilityState,motionCount:screen?.dataset.motionCount});if(events.length>100)events.shift();};
          const visibility=()=>record('visibilitychange');document.addEventListener('visibilitychange',visibility);
          const observer=new MutationObserver(()=>record('motion-count'));
          if(screen)observer.observe(screen,{attributes:true,attributeFilter:['data-motion-count']});
          return {finish(){cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',visibility);return {elapsedMs:performance.now()-start,frames,maxFrameGapMs,visibility:document.visibilityState,documentHasFocus:document.hasFocus(),events,activeSurfaces:[...document.querySelectorAll('[style]')].filter(node=>node.style.willChange).map(node=>({className:node.className,transform:node.style.transform,connected:node.isConnected}))};}};
        });
        try {
          const view = await open(id); entry.root = await metrics();
          if (!before) {
            assert.equal(entry.root.horizontalOverflow,false,'App root horizontal overflow'); assert.equal(entry.root.debugBridge,false,'Production debug API');
            assert.equal(entry.root.transform,'none','No whole-interface scale');
            assert.equal(entry.root.deviceTransform,'none','No device scaling');
            assert.equal(entry.root.direction,lang === 'ar' ? 'rtl' : 'ltr');
            assert.equal(entry.root.theme,theme);
            if (mobile) { assert.equal(Math.round(entry.root.screen.width),width,'Adaptive screen uses viewport width'); assert.equal(entry.root.fakeSensorVisible,false,'No mobile hardware cutout'); }
          }
          // Root shots for every app at the smallest phone, plus comparable detail shots across all sizes.
          if (!before && size === 'small-phone') await capture(`${id}-root`);
          if (id === 'messages') { await view.locator('.conversation-row').first().click(); await settle(); await view.locator('.compose textarea').fill(t('Adaptive draft kept local','مسودة محلية لاختبار الشاشة')); }
          else if (id === 'photos') { await view.locator('.photo-grid button').first().click(); await view.locator('.photo-viewer').waitFor(); await button('Photo information','معلومات الصورة',view).click(); }
          else if (id === 'notes') { await view.locator('.note-card').filter({hasNotText:t('Private note','ملاحظة خاصة')}).first().click(); await view.getByRole('textbox',{name:t('Note body','نص الملاحظة'),exact:true}).waitFor(); }
          else if (id === 'files') { await button('Browse','تصفح',view).click(); await view.locator('.file-row').filter({hasText:'On My Phone'}).click(); await view.locator('.file-row').filter({hasText:'Ain Sokhna weekend.txt'}).click(); await view.locator('.file-preview').waitFor(); }
          else if (id === 'phone') { await button('Keypad','الأرقام',view).click(); for(const index of [0,1,2]) await view.locator('.dial-grid button').nth(index).click(); assert.equal((await view.locator('.dial-number').innerText()).trim(),'123'); }
          else if (id === 'contacts') { await view.locator('.phone-contact-row').first().click(); await view.locator('.contact-detail').waitFor(); }
          else if (id === 'mail') { await view.locator('.mail-row').first().click(); await button('Reply','رد',view).click(); await view.getByRole('textbox',{name:t('Email body','نص الرسالة'),exact:true}).fill(t('Local reply draft','مسودة رد محلية')); }
          else if (id === 'browser') { const address = view.getByRole('textbox',{name:t('Address or fictional search','عنوان أو بحث خيالي'),exact:true}); await address.fill('beanandbrick.example/menu'); await address.press('Enter'); await view.locator('.site-cafe').waitFor(); }
          else if (id === 'social') { await view.locator('.midan-view-comments').first().click(); await view.getByRole('textbox',{name:t('Write a comment','اكتب تعليقاً'),exact:true}).fill(t('Local comment draft','مسودة تعليق محلية')); }
          else if (id === 'maps') { await button('Zoom in','تكبير',view).click(); await view.getByRole('textbox',{name:t('Search places','بحث عن أماكن'),exact:true}).fill('Bean'); await view.locator('.map-place-row').first().click(); await button('Close place','إغلاق المكان',view).waitFor(); }
          else if (id === 'voice-memos') { await view.locator('.memo-row').first().click(); await view.locator('.voice-hero').waitFor(); }
          else if (id === 'calendar') { await button('List','القائمة',view).click(); await view.locator('.event-row').first().click(); await button('Edit event','تعديل الحدث',view).click(); await view.getByRole('textbox',{name:t('Event title','عنوان الحدث'),exact:true}).waitFor(); }
          else if (id === 'clock') { await button('Timer','المؤقت',view).click(); await view.getByRole('spinbutton',{name:t('Timer minutes','دقائق المؤقت'),exact:true}).fill('2'); }
          else if (id === 'calculator') { await button('Clear','مسح',view).click(); for (const v of ['7','+','5','=']) await view.getByRole('button',{name:v,exact:true}).click(); assert.equal(await view.locator('.calc-display b').innerText(),'12'); }
          else if (id === 'settings') { await button('About Qamar 1.5','عن قمر 1.5',view).click(); }
          await settle(); entry.detail = await metrics();
          if (!before) { assert.equal(entry.detail.horizontalOverflow,false,'App detail horizontal overflow'); assert.equal(entry.detail.debugBridge,false); }
          if (before || size === 'small-phone' || (lang === 'en' && theme === 'light')) await capture(`${id}-detail`);
          entry.status = 'PASS';
        } catch (error) { entry.status = 'FAIL'; entry.error = error.message; report.failures.push({variant,id,message:error.message}); try { entry.errorMetrics=await metrics(); await capture(`${id}-failure`,true); } catch {} }
        entry.timing=await timing.evaluate(probe=>probe.finish());await timing.dispose();entry.finishedAt=new Date().toISOString();
        await save();
        // Avoid an open keyboard editing surface affecting shell pointer tests.
        await page.locator(':focus').evaluateAll(elements => elements.forEach(e => e.blur()));
      }
      if (before && size === 'large-phone') {
        await page.keyboard.press('Alt+h');
        const pendingDownload = page.waitForEvent('download');
        await page.getByRole('button',{name:'Export save (contains spoilers)',exact:true}).click();
        const download = await pendingDownload;
        await download.saveAs(join(output,'published-save.json'));
        report.system.push({engine:'chromium',status:'PASS',checks:['Exported fictional checkpoint message draft through the published UI for compatibility verification']});
      }
    } catch (error) { report.failures.push({variant,id:'setup',message:error.message}); }
    await context.close(); await save();
    console.log(`${variant}: ${report.cases.filter(c=>c.variant===variant&&c.status==='PASS').length}/${report.cases.filter(c=>c.variant===variant).length} apps`);
  }
} finally { await browser.close(); await save(); }
if (!before && process.env.ADAPTIVE_SYSTEM !== '0') {
  // Separate system tests use ordinary desktop browser contexts for real Fullscreen API support.
  for (const [engine, launcher] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]) {
    const browser = await launcher.launch({headless:true});
    const context = await browser.newContext({viewport:{width:1100,height:800}, reducedMotion:'no-preference'});
    const page = await context.newPage(); page.setDefaultTimeout(20000);
    const settle = async () => {
      await page.waitForFunction(()=>Number(document.querySelector('.screen')?.dataset.motionCount ?? 0)===0);
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    };
    const entry = {engine,browserVersion:browser.version(),status:'RUNNING',checks:[],stages:[]}; report.system.push(entry);
    const stage = name => {
      const now=Date.now(),previous=entry.stages.at(-1);
      if(previous){previous.finishedAt=new Date(now).toISOString();previous.elapsedMs=now-previous.startedMs;}
      entry.stages.push({name,startedAt:new Date(now).toISOString(),startedMs:now});
    };
    try {
      stage('entry');
      await page.goto(baseURL); await page.getByRole('button',{name:'Enter phone',exact:true}).click();
      assert.equal(await page.evaluate(()=> '__qamar' in window),false);
      const open = async name => { await page.getByRole('button',{name:'Go home',exact:true}).click(); await settle(); await page.getByRole('button',{name:'Search',exact:true}).click(); await page.locator('.search-overlay input').fill(name); await page.locator('.search-results').getByRole('button',{name,exact:true}).click(); await settle(); };
      if (engine === 'chromium') {
        stage('published-save-import');
        await page.keyboard.press('Alt+h');
        await page.getByRole('button',{name:'Toggle immersive mode',exact:true}).waitFor();
        await page.getByLabel('Import save file',{exact:true}).setInputFiles('artifacts/phase-1-6b/before/published-save.json');
        await page.getByRole('button',{name:'Confirm',exact:true}).click();
        // Import remounts the shell and closes Help. Escape here would navigate
        // the restored message route back to its list rather than close Help.
        await page.locator('.compose textarea').waitFor();
        assert.equal(await page.locator('.compose textarea').inputValue(),'Adaptive draft kept local');
        entry.checks.push('Published-checkpoint exported save imported through UI without losing selected thread or message draft');
      }
      stage('fullscreen-entry-exit');
      await page.keyboard.press('Alt+h');
      const immersive = page.getByRole('button',{name:/immersive|fullscreen/i}).first();
      const supported = await page.evaluate(()=>!!document.documentElement.requestFullscreen && document.fullscreenEnabled);
      if (supported) {
        if (!await page.evaluate(()=>!!document.fullscreenElement)) await immersive.click();
        await page.waitForFunction(()=>!!document.fullscreenElement);
        entry.checks.push('Real Fullscreen API entry from existing UI gesture');
        await page.getByRole('button',{name:/immersive|fullscreen/i}).first().click();
        await page.waitForFunction(()=>!document.fullscreenElement);
        entry.checks.push('Real Fullscreen API exit, layout restored');
      } else { await immersive.click(); entry.checks.push('Unsupported fullscreen preserves usable shell'); }
      await page.keyboard.press('Escape');
      stage('messages-draft');
      await open('Messages');
      if (await page.locator('.conversation-row').first().isVisible()) await page.locator('.conversation-row').first().click();
      const draft = 'Phase 1.6B محفوظ — local draft';
      await page.locator('.compose textarea').fill(draft);
      stage('keyboard-resize-rotation-reload');
      await page.setViewportSize({width:390,height:420});
      await page.locator('.compose textarea').focus();
      const composer = await page.locator('.compose textarea').boundingBox();
      assert(composer.y >= 0 && composer.y + composer.height <= 421,'Composer remains above simulated keyboard');
      assert.equal(await page.locator('.compose textarea').inputValue(),draft);
      await page.setViewportSize({width:844,height:390});
      await page.reload(); await page.locator('.compose textarea').waitFor();
      assert.equal(await page.locator('.compose textarea').inputValue(),draft);
      entry.checks.push('Viewport keyboard resize + landscape + reload preserve message draft (OS keyboard unverified)');
      stage('post-resize-native-gesture');
      await page.setViewportSize({width:390,height:844});
      await page.locator('.compose textarea').blur();
      // CSS-only safe-area fixture verifies hitbands; it does not emulate a notch.
      await page.evaluate(()=>{const shell=document.querySelector('.qamar-shell');shell.style.setProperty('--safe-bottom','34px');shell.style.setProperty('--safe-top','47px');});
      await settle();
      const screen = await page.locator('.screen').boundingBox();
      const homeBar = await page.locator('.home-indicator').boundingBox();
      const gestureX = homeBar ? homeBar.x+homeBar.width/2 : screen.x+screen.width/2;
      const gestureY = homeBar ? homeBar.y+homeBar.height/2 : screen.y+screen.height-8;
      const pointerLog = await page.evaluateHandle(()=>{
        const result=[];const screen=document.querySelector('.screen');
        for(const type of ['pointerdown','pointermove','pointerup'])screen.addEventListener(type,event=>result.push({type,time:event.timeStamp,x:event.clientX,y:event.clientY}));
        return result;
      });
      // Send actual browser pointer input at visual coordinates after rotation/resize.
      await page.mouse.move(gestureX,gestureY); await page.mouse.down();
      await page.mouse.move(gestureX,gestureY-400,{steps:1});
      assert.equal(await page.locator('.screen').getAttribute('data-gesture'),'home','Safe-area bar starts home gesture');
      await page.mouse.up();
      entry.gesturePointerEvents=await pointerLog.jsonValue();await pointerLog.dispose();
      await page.waitForFunction(()=>!document.querySelector('.home-screen').hidden||!!document.querySelector('.switcher-overlay'));
      entry.gestureOutcome = await page.locator('.switcher-overlay').isVisible() ? 'switcher' : 'home';
      if(entry.gestureOutcome==='switcher') {
        const events=entry.gesturePointerEvents,down=events.find(e=>e.type==='pointerdown'),up=events.find(e=>e.type==='pointerup');
        assert(up.time-down.time>420,'A long browser event stream correctly selects switcher');
        await page.keyboard.press('Escape');await page.getByRole('button',{name:'Go home',exact:true}).click();
      }
      await page.locator('.home-screen').waitFor({state:'visible'});
      entry.checks.push(`Native home gesture owns post-resize visual bar coordinates with CSS safe-area fixture (47px/34px); actual browser stream selected ${entry.gestureOutcome}${entry.gestureOutcome==='switcher'?' after a measured hold':''}`);
      stage('synthetic-quick-home-fixture');
      await open('Messages');
      entry.syntheticQuickGesture=await page.evaluate(()=>{
        const screen=document.querySelector('.screen'),bar=document.querySelector('.home-indicator button');
        const bounds=bar.getBoundingClientRect(),x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
        const target=document.elementFromPoint(x,y),at=performance.now();
        const event=(type,clientY,buttons)=>new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,pointerId:901,pointerType:'touch',isPrimary:true,button:0,buttons,clientX:x,clientY});
        target.dispatchEvent(event('pointerdown',y,1));screen.dispatchEvent(event('pointermove',y-400,1));
        const owner=screen.dataset.gesture;screen.dispatchEvent(event('pointerup',y-400,0));
        return {owner,elapsedMs:performance.now()-at,x,y,fixture:'same-frame synthetic pointer stream; not physical touch'};
      });
      assert.equal(entry.syntheticQuickGesture.owner,'home');
      await page.locator('.home-screen').waitFor({state:'visible'});
      entry.checks.push('Deterministic same-frame synthetic quick home swipe commits from safe-area bar (explicit fixture)');
      stage('calculator');
      await open('Calculator'); await page.getByRole('button',{name:'Clear',exact:true}).click();
      for(const value of ['8','+','4','=']) await page.getByRole('button',{name:value,exact:true}).click();
      stage('service-worker-controller');
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      stage('service-worker-cache');
      await page.waitForFunction(async()=>{const keys=await caches.keys();return keys.some(k=>/qamar/.test(k));});
      // Offline install means the service worker finishes its local package; OS install UI remains physical-only.
      stage('offline-summary');
      await page.keyboard.press('Alt+h');
      await page.locator('.offline-summary [role="status"]').filter({hasText:'Ready for offline use'}).waitFor({timeout:60000});
      await page.keyboard.press('Escape');
      stage('offline-reload-preservation');
      const beforeSave = await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('qamar-runtime-v2')); return {sessionId:s.sessionId,packageId:s.packageId,appState:s.appState};});
      await context.setOffline(true); await page.reload();
      await page.locator('.calc-display b').waitFor();
      assert.equal(await page.locator('.calc-display b').innerText(),'12');
      const afterSave = await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('qamar-runtime-v2')); return {sessionId:s.sessionId,packageId:s.packageId,appState:s.appState};});
      assert.deepEqual(afterSave,beforeSave);
      await open('Messages'); assert.equal(await page.locator('.compose textarea').inputValue(),draft);
      entry.checks.push('Complete offline package, offline reload, lazy app route, calculator value + draft + save identity preserved');
      stage('complete');
      entry.status='PASS';
    } catch(error) { entry.status='FAIL'; entry.error=error.message;entry.failedStage=entry.stages.at(-1)?.name; report.failures.push({engine,id:'system',stage:entry.failedStage,message:error.message}); try { entry.failureState=await page.evaluate(()=>({visibility:document.visibilityState,motionCount:document.querySelector('.screen')?.dataset.motionCount,controller:navigator.serviceWorker.controller?.scriptURL,homeVisible:!document.querySelector('.home-screen')?.hidden,switcherVisible:!!document.querySelector('.switcher-overlay')}));await page.screenshot({path:join(output,`system-${engine}-failure.png`)}); } catch {} }
    const finalStage=entry.stages.at(-1);if(finalStage){finalStage.finishedAt=new Date().toISOString();finalStage.elapsedMs=Date.now()-finalStage.startedMs;}
    await context.close(); await browser.close(); await save(); console.log(`${engine} system: ${entry.status}`);
  }
}
report.finishedAt = new Date().toISOString();
report.counts={configured:before?6:(selected?.includes('system-only')?0:(selected?.length??(selectedSizes?.length??sizes.length)*4)*(selectedApps?.length??apps.length)),executed:report.cases.length,pass:report.cases.filter(c=>c.status==='PASS').length,fail:report.cases.filter(c=>c.status==='FAIL').length,flaky:0,skip:0,retries:0};
await save();
console.log(JSON.stringify({cases:report.cases.length,passed:report.cases.filter(c=>c.status==='PASS').length,system:report.system,failures:report.failures,errors:report.errors},null,2));
if (report.failures.length || report.errors.length) process.exitCode=1;
