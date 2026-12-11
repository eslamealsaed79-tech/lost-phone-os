import { chromium, firefox, webkit } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const directory = process.env.OFFLINE_REPORT_DIRECTORY ?? 'artifacts/phase-1-5/tests/offline'; await mkdir(directory, { recursive: true });
let root = resolve('dist'), interrupt = false;
const types = { '.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.wav':'audio/wav','.mp4':'video/mp4','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf' };
const server = createServer(async (request,response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    if (!pathname.startsWith('/lost-phone-os/')) { response.writeHead(404).end(); return; }
    const relative = pathname.slice('/lost-phone-os/'.length) || 'index.html';
    if (interrupt && relative.endsWith('.mp4')) { response.writeHead(503).end('QA interrupted download'); return; }
    const file = resolve(root, relative); if (!file.startsWith(root + '\\') && !file.startsWith(root + '/')) { response.writeHead(403).end(); return; }
    const bytes = await readFile(file); response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control':'no-store' }).end(bytes);
  } catch { response.writeHead(404).end(); }
});
await new Promise(r=>server.listen(4185,'127.0.0.1',r));
const url='http://127.0.0.1:4185/lost-phone-os/';
const updateOnly = process.env.OFFLINE_UPDATE_ONLY === '1';
const report = updateOnly ? JSON.parse(await readFile(directory+'/report.json','utf8')) : { at: new Date().toISOString(), environment:'Windows; optimized local build; isolated fault-injecting HTTP server; no production writes', engines: [], checks: [], errors: [] };
const currentWorker = await readFile(resolve('dist/sw.js'));
report.productionWorkerSha256 = createHash('sha256').update(currentWorker).digest('hex');
delete report.failure;
async function openApp(page, name) {
  await page.getByRole('button',{name:'Go home',exact:true}).click(); await page.getByRole('button',{name:'Search',exact:true}).click();
  await page.locator('.search-overlay input').fill(name); await page.locator('.search-results').getByRole('button',{name,exact:true}).click();
}
async function help(page) { await page.getByRole('button',{name:'Help and game controls',exact:true}).click(); await page.locator('.offline-summary').waitFor(); }
async function ready(page) { await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000}); await page.locator('.offline-summary [role=status]').filter({hasText:'Ready for offline use'}).waitFor({timeout:60000}); }
async function cacheState(page) { return page.evaluate(async()=>{const keys=(await caches.keys()).filter(k=>k.startsWith('qamar-')); const entries=[];let bytes=0;for(const k of keys){const c=await caches.open(k);for(const q of await c.keys()){const r=await c.match(q);bytes+=(await r.arrayBuffer()).byteLength;entries.push(q.url);}}return{keys,entries,bytes};}); }
try {
  for(const [name, engine] of Object.entries(updateOnly ? {} : {chromium,firefox,webkit})) {
    const browser=await engine.launch(); const context=await browser.newContext({viewport:{width:390,height:844}}); const page=await context.newPage();
    await context.addInitScript(()=>localStorage.setItem('qamar-intro','1'));
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    try {
      await page.goto(url); await page.locator('.home-screen').waitFor(); await help(page); await ready(page);
      const cache=await cacheState(page); assert.ok(cache.entries.length>90);
      await page.keyboard.press('Escape'); await openApp(page,'Messages');await page.locator('.conversation-row').first().click();
      const message='تحقق أوفلاين — '+name;await page.locator('.compose textarea').fill(message);await page.locator('.compose textarea').press('Enter');await page.locator('.bubble').filter({hasText:message}).waitFor();
      await context.setOffline(true);await page.reload();await page.locator('.bubble').filter({hasText:message}).waitFor();
      await openApp(page,'Photos');await page.locator('.photo-grid img').first().evaluate(i=>i.decode());
      const range=await page.evaluate(async()=>{
        const cacheKeys=(await caches.keys()).filter(k=>k.startsWith('qamar-'));const c=await caches.open(cacheKeys[0]);const keys=await c.keys();const media=keys.find(q=>q.url.endsWith('.mp4')).url;
        const results=[];for(const r of ['bytes=0-31','bytes=-32','bytes=999999999-','bytes=9-1','bytes=abc']){const v=await fetch(media,{headers:{Range:r}});results.push({request:r,status:v.status,bytes:(await v.arrayBuffer()).byteLength,range:v.headers.get('Content-Range')});}return results;
      });assert.equal(range[0].status,206);assert.equal(range[0].bytes,32);assert.equal(range[1].bytes,32);assert.ok(range.slice(2).every(r=>r.status===416));
      const media=await page.evaluate(async()=>{const c=await caches.open((await caches.keys()).find(k=>k.startsWith('qamar-')));return(await c.keys()).filter(r=>/\.(mp4|wav|pdf)$/.test(r.url)).map(r=>r.url);});
      const playback=[];
      for(const type of ['audio','video']) {
        const source=media.find(v=>v.endsWith(type==='audio'?'.wav':'.mp4'));
        const result=await page.evaluate(async({type,source})=>{
          const p=document.createElement(type);p.src=source;p.muted=true;p.playsInline=true;document.body.append(p);
          try{await new Promise((r,j)=>{p.addEventListener('loadedmetadata',r,{once:true});p.addEventListener('error',()=>j(Error('decode failed')),{once:true});});await p.play();await new Promise(r=>setTimeout(r,300));p.currentTime=Math.min(2,p.duration/2);await new Promise(r=>p.addEventListener('seeked',r,{once:true}));const v={type,duration:p.duration,time:p.currentTime};p.pause();return v;}finally{p.remove();}
        },{type,source});assert.ok(result.duration>0);assert.ok(result.time>0);playback.push(result);
      }
      const pdf=await page.evaluate(async source=>{const r=await fetch(source);return{status:r.status,header:new TextDecoder().decode((await r.arrayBuffer()).slice(0,5))};},media.find(v=>v.endsWith('.pdf')));assert.equal(pdf.header,'%PDF-');
      await context.setOffline(false);await help(page);
      await page.evaluate(async()=>{for(const key of(await caches.keys()).filter(k=>k.startsWith('qamar-'))){const c=await caches.open(key);const q=(await c.keys()).find(r=>r.url.endsWith('.mp4'));if(q)await c.delete(q);}window.dispatchEvent(new Event('online'));});
      await page.locator('.offline-summary [role=status]').filter({hasText:'Offline preparation failed'}).waitFor();
      await page.getByRole('button',{name:'Check / retry preparation',exact:true}).click();await ready(page);
      assert.deepEqual(errors,[]);report.engines.push({name,status:'PASS',cache:{files:cache.entries.length,bytes:cache.bytes,keys:cache.keys},range,playback,pdf,checks:['complete cache readiness','persisted mixed-language message offline reload','offline photo decode','cached video/audio play and seek','valid/suffix/invalid ranges','offline PDF','eviction is not falsely ready','explicit retry repairs eviction'],errors});
    } finally { await context.setOffline(false);await browser.close();await writeFile(directory+'/report.json',JSON.stringify(report,null,2)); }
  }
  if (!updateOnly) {
  const browser=await chromium.launch();const context=await browser.newContext({viewport:{width:390,height:844}});await context.addInitScript(()=>localStorage.setItem('qamar-intro','1'));const page=await context.newPage();
  try {
    interrupt=true;await page.goto(url);await page.locator('.home-screen').waitFor();await help(page);await page.locator('.offline-summary [role=status]').filter({hasText:'Offline preparation failed'}).waitFor({timeout:60000});
    assert.equal((await cacheState(page)).entries.length,0);interrupt=false;await page.getByRole('button',{name:'Check / retry preparation',exact:true}).click();await ready(page);report.checks.push('Interrupted initial install deletes partial cache and explicit retry reaches complete ready');
  }finally{await browser.close();}
  }
  if(process.env.PRIOR_PREVIEW_DIRECTORY){
    root=resolve(process.env.PRIOR_PREVIEW_DIRECTORY);const browser=await chromium.launch();const context=await browser.newContext();await context.addInitScript(()=>localStorage.setItem('qamar-intro','1'));const page=await context.newPage();
    try{
      await page.goto(url);await help(page);await ready(page);const old=await cacheState(page);await page.keyboard.press('Escape');await openApp(page,'Messages');await page.locator('.conversation-row').first().click();const text='تحديث آمن — preserved save';await page.locator('.compose textarea').fill(text);await page.locator('.compose textarea').press('Enter');await page.locator('.bubble').filter({hasText:text}).waitFor();
      const other=await context.newPage();await other.goto(url);root=resolve('dist');await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
      await help(page);await page.getByRole('button',{name:'Save & apply update',exact:true}).waitFor({timeout:60000});const during=await cacheState(page);assert.equal(during.keys.length,2);assert.ok(during.keys.includes(old.keys[0]));
      await page.getByRole('button',{name:'Save & apply update',exact:true}).click();await page.getByText('Close other Qamar tabs before updating.',{exact:true}).waitFor();
      await other.close();await page.getByRole('button',{name:'Save & apply update',exact:true}).click();await page.waitForLoadState('domcontentloaded');await page.locator('.bubble').filter({hasText:text}).waitFor();await help(page);await ready(page);const updated=await cacheState(page);assert.equal(updated.keys.length,1);assert.notEqual(updated.keys[0],old.keys[0]);report.checks.push('Real prior-to-current preview update waits; multiple tabs deny activation; explicit save/apply preserves message; old scoped cache removed');
    }finally{await browser.close();}
  }
  assert.ok(currentWorker.equals(await readFile(resolve('dist/sw.js'))), 'Production worker changed during offline verification');
  report.passed=true;
}catch(error){report.passed=false;report.failure=String(error.stack??error);throw error;}
finally{await writeFile(directory+'/report.json',JSON.stringify(report,null,2));await new Promise(r=>server.close(r));}
