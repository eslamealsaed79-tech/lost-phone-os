import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Run alone: browser captures/tests and video encoding materially alter host timing.
const baseURL = process.env.REALISM_BASE_URL ?? 'http://127.0.0.1:4176/lost-phone-os/';
const output = process.env.REALISM_METRICS_OUTPUT ?? 'artifacts/phase-1-6/performance';
await mkdir(output, { recursive: true });
async function fingerprint(root, prefix = '') {
  const files = [];
  for (const entry of (await readdir(join(root, prefix), { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
    const name = join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await fingerprint(root, name));
    else files.push([name.replaceAll('\\', '/'), createHash('sha256').update(await readFile(join(root, name))).digest('hex')]);
  }
  return files;
}
const files = await fingerprint('dist');
const artifactSha256 = createHash('sha256').update(JSON.stringify(files)).digest('hex');
for (const [name, digest] of files) {
  const response = await fetch(new URL(name,baseURL));
  if(response.status!==200 || createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex')!==digest) throw new Error(`Served artifact mismatch: ${name}`);
}
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width:390, height:844 }, isMobile:true, hasTouch:true, deviceScaleFactor:1 });
const page = await context.newPage();
await page.addInitScript(() => {
  const original = Storage.prototype.setItem;
  Storage.prototype.setItem = function(key, value) {
    const started = performance.now();
    const result = original.call(this, key, value);
    if (window.__frameProbe?.running && this===window.localStorage) window.__frameProbe.writes.push({ key, at:started, duration:performance.now()-started, codeUnits:value.length });
    return result;
  };
});
const cdp = await context.newCDPSession(page);
await cdp.send('Performance.enable');
const errors = []; page.on('pageerror', error => errors.push(error.message));
const report = { at:new Date().toISOString(), baseURL, artifactSha256, browser:browser.version(), environment:'Windows headless Chromium, mobile emulation; no parallel tests or recordings', methodology:'Five warm CDP touch drags per surface, 40 moves with reversal. Frame intervals and pointer-event to next rAF delay are measured separately from navigation. Continuous interval excludes recognition/mount and release/settle. All localStorage setItem calls are counted by key, including writer leases and clock checkpoints when due. The 1Hz runtime clock remains enabled; durable clock checkpoints normally occur every30s. setItem duration excludes serialization and is not total transaction latency. Input-to-rAF is an instrumented presentation opportunity, not hardware-to-photon latency. Large-save/real-device performance remains unverified.', scenarios:[], errors };
try {
  await page.goto(baseURL);
  await page.getByRole('button', {name:'Enter phone',exact:true}).click();
  await page.getByRole('button', {name:'Notifications',exact:true}).click();
  await page.getByRole('button', {name:'Close',exact:true}).click();
  const settle = () => page.waitForFunction(() => Number(document.querySelector('.screen')?.dataset.motionCount ?? 0) === 0);
  await settle();
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type,touchPoints:type === 'touchCancel' || type === 'touchEnd' ? [] : [{x,y,id:1}]});
  for (const scenario of ['page','shade']) for (let round=1;round<=5;round++) {
    await touch('touchStart',scenario==='page'?300:76,scenario==='page'?390:8);
    await touch('touchMove',scenario==='page'?280:76,scenario==='page'?390:38);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const initial = (await cdp.send('Performance.getMetrics')).metrics;
    await page.evaluate(() => {
      const probe = window.__frameProbe = {running:true,frames:[],inputToRaf:[],longTasks:[],writes:[],moves:0,cancels:0,started:performance.now()};
      let previous = 0;
      const tick = time => { if (!probe.running) return; if(previous)probe.frames.push(time-previous);previous=time;requestAnimationFrame(tick); };requestAnimationFrame(tick);
      const observer = new PerformanceObserver(list => probe.longTasks.push(...list.getEntries().map(entry=>({at:entry.startTime,duration:entry.duration}))));observer.observe({type:'longtask'});
      const move = event => { probe.moves++;requestAnimationFrame(()=>{if(probe.running)probe.inputToRaf.push(performance.now()-event.timeStamp);}); };
      const cancel = () => probe.cancels++;
      document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointercancel',cancel);
      window.__stopProbe = () => {probe.running=false;probe.longTasks.push(...observer.takeRecords().map(entry=>({at:entry.startTime,duration:entry.duration})));observer.disconnect();document.removeEventListener('pointermove',move);document.removeEventListener('pointercancel',cancel);};
    });
    for (let i=0;i<40;i++) {
      const x=i<25?280-(i+1)*8:80+(i-24)*6, y=i<25?38+(i+1)*12:338-(i-24)*8;
      await touch('touchMove',scenario==='page'?x:76,scenario==='page'?390:y);
      await page.evaluate(() => new Promise(resolve=>requestAnimationFrame(resolve)));
    }
    const final = (await cdp.send('Performance.getMetrics')).metrics;
    const sample = await page.evaluate(scenario => {
      window.__stopProbe();const surface=document.querySelector(scenario==='page'?'.home-page-track':'.notifications-overlay:not([data-motion-ghost])');
      return {...window.__frameProbe,ended:performance.now(),gesture:document.querySelector('.screen')?.dataset.gesture,transform:surface?getComputedStyle(surface).transform:null};
    },scenario);
    const summary = values => {const sorted=values.slice().sort((a,b)=>a-b);return {samples:sorted.length,medianMs:sorted[Math.floor(sorted.length*.5)]??null,p95Ms:sorted[Math.floor(sorted.length*.95)]??null,maxMs:sorted.at(-1)??null};};
    const delta=name=>(final.find(item=>item.name===name)?.value??0)-(initial.find(item=>item.name===name)?.value??0);
    report.scenarios.push({scenario,round,...sample,frameTiming:summary(sample.frames),inputToNextRaf:summary(sample.inputToRaf),cdpDelta:Object.fromEntries(['LayoutCount','RecalcStyleCount','LayoutDuration','ScriptDuration','TaskDuration'].map(name=>[name,delta(name)]))});
    await touch('touchCancel');await settle();
    await page.waitForFunction(()=>!document.querySelector('[data-motion-ghost]'));
  }
  report.status=report.scenarios.length===10&&report.scenarios.every(s=>s.gesture===(s.scenario==='page'?'page':'top')&&s.transform&&s.transform!=='none'&&s.transform!=='matrix(1, 0, 0, 1, 0, 0)'&&s.cancels===0&&s.moves>=39&&s.frames.length>0&&s.inputToRaf.length>0)&&!errors.length?'PASS':'FAIL';
} catch(error) {report.status='FAIL';errors.push(error.message);process.exitCode=1;}
finally {await browser.close();await writeFile(join(output,'motion.json'),JSON.stringify(report,null,2));}
if(report.status!=='PASS')process.exitCode=1;
console.log(JSON.stringify({status:report.status,artifactSha256,scenarios:report.scenarios.map(s=>({scenario:s.scenario,round:s.round,frames:s.frameTiming,input:s.inputToNextRaf,longTasks:s.longTasks.length,writes:s.writes.length,layouts:s.cdpDelta.LayoutCount})),errors},null,2));
