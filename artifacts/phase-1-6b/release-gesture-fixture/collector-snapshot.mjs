import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium, devices } from '@playwright/test';
const baseURL=process.env.ADAPTIVE_BASE_URL??'http://127.0.0.1:4186/lost-phone-os/';
const output=process.env.ADAPTIVE_CAPABILITY_OUTPUT??'artifacts/phase-1-6b/release-capabilities';
const selected=process.env.ADAPTIVE_CAPABILITIES?.split(',');
await mkdir(output,{recursive:true});
await writeFile(`${output}/collector-snapshot.mjs`,await readFile('scripts/phase16b-capabilities.mjs'));
const binding=JSON.parse(await readFile('artifacts/phase-1-6b/release-matrix/binding.json'));
const report={at:new Date().toISOString(),artifactSha256:binding.artifactSha256,environment:'Headless Chromium on Windows. Explicit capability fixtures, not physical device or native OS installation verification.',cases:[],failures:[]};
const browser=await chromium.launch({headless:true});
async function run(name,options,fixture,operation){
  if(selected&&!selected.includes(name))return;
  const context=await browser.newContext({viewport:{width:390,height:844},...options});
  const page=await context.newPage();page.setDefaultTimeout(20000);
  if(fixture)await page.addInitScript(fixture);
  const entry={name,status:'RUNNING'};report.cases.push(entry);
  try{await page.goto(baseURL);await page.getByRole('button',{name:'Enter phone',exact:true}).click();await page.locator('.home-screen').waitFor({state:'visible'});await operation(page,entry);assert.equal(await page.evaluate(()=>'__qamar'in window),false);entry.status='PASS';}
  catch(error){entry.status='FAIL';entry.error=error.message;report.failures.push({name,message:error.message});}
  await page.screenshot({path:`${output}/${name}.png`});await context.close();await writeFile(`${output}/report.json`,JSON.stringify(report,null,2));
}
try{
  await run('safe-area-quick-home',{},null,async(page,entry)=>{
    await page.getByRole('button',{name:'Search',exact:true}).click();await page.locator('.search-overlay input').fill('Messages');await page.locator('.search-results').getByRole('button',{name:'Messages',exact:true}).click();
    await page.waitForFunction(()=>Number(document.querySelector('.screen')?.dataset.motionCount??0)===0);
    await page.evaluate(()=>{const shell=document.querySelector('.qamar-shell');shell.style.setProperty('--safe-bottom','34px');shell.style.setProperty('--safe-top','47px');});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    entry.syntheticQuickGesture=await page.evaluate(()=>{
      const screen=document.querySelector('.screen'),bar=document.querySelector('.home-indicator button');
      const bounds=bar.getBoundingClientRect(),x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
      const target=document.elementFromPoint(x,y),at=performance.now();
      const event=(type,clientY,buttons)=>new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,pointerId:901,pointerType:'touch',isPrimary:true,button:0,buttons,clientX:x,clientY});
      target.dispatchEvent(event('pointerdown',y,1));screen.dispatchEvent(event('pointermove',y-400,1));
      const owner=screen.dataset.gesture;screen.dispatchEvent(event('pointerup',y-400,0));
      return {owner,elapsedMs:performance.now()-at,x,y,fixture:'same-frame synthetic pointer stream; not physical touch'};
    });
    assert.equal(entry.syntheticQuickGesture.owner,'home');await page.locator('.home-screen').waitFor({state:'visible'});
    entry.checks=['Deterministic same-frame synthetic quick swipe commits Home from bar above34px safe-area fixture'];
  });
  await run('compact-desktop-manual-rotation',{viewport:{width:1366,height:480}},null,async(page,entry)=>{
    await page.waitForFunction(()=>document.documentElement.dataset.displayMode==='framed');
    const frame=await page.locator('.device').evaluate(e=>({radius:getComputedStyle(e).borderRadius,padding:getComputedStyle(e).padding,rect:e.getBoundingClientRect().toJSON()}));
    assert.equal(frame.radius,'45px');assert.equal(frame.padding,'7px');
    assert(frame.rect.y>=0&&frame.rect.bottom<=481);
    await page.screenshot({path:`${output}/compact-desktop-framed.png`});
    await page.keyboard.press('Alt+h');
    const rotate=page.getByRole('button',{name:/^Rotate interface/});
    if(await rotate.isDisabled()){
      await page.keyboard.press('Escape');
      await page.keyboard.press('Alt+c');await page.getByRole('button',{name:'Rotation lock',exact:true}).click();await page.keyboard.press('Escape');await page.keyboard.press('Alt+h');
    }
    await rotate.click();await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.querySelector('.device')?.dataset.interfaceOrientation==='landscape');
    assert((await page.locator('.home-screen').evaluate(e=>getComputedStyle(e).touchAction)).includes('pinch-zoom'));
    await page.screenshot({path:`${output}/desktop-manual-landscape.png`});
    await page.setViewportSize({width:390,height:844});await page.reload();
    await page.waitForFunction(()=>document.documentElement.dataset.displayMode==='adaptive');
    const bounds=await page.locator('.screen').boundingBox();assert.equal(Math.round(bounds.width),390);assert.equal(Math.round(bounds.height),844);
    assert((await page.locator('.home-screen').evaluate(e=>getComputedStyle(e).touchAction)).includes('pinch-zoom'));
    entry.checks=['1366×480 desktop keeps visible frame and fits viewport','Manual landscape keeps native pinch policy','Saved manual orientation follows actual mobile viewport after resize/reload'];
  });
  await run('unsupported-fullscreen-ios-guidance',{...devices['iPhone 13'],browserName:undefined},()=>{Object.defineProperty(Element.prototype,'requestFullscreen',{value:undefined,configurable:true});},async(page,entry)=>{
    assert.equal(await page.evaluate(()=>!!document.fullscreenElement),false);
    await page.keyboard.press('Alt+h');await page.getByRole('button',{name:'Toggle immersive mode',exact:true}).click();
    await page.locator('.game-menu [role="status"]').filter({hasText:'Fullscreen is unavailable'}).waitFor();
    await page.locator('.pwa-install').filter({hasText:'open this page in Safari'}).waitFor();
    entry.checks=['Unsupported API does not block Enter phone','Help toggle explains fallback','iPhone UA shows Share / Add to Home Screen instructions'];
  });
  await run('deferred-install-prompt',{},null,async(page,entry)=>{
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.evaluate(()=>{const event=new Event('beforeinstallprompt',{cancelable:true});Object.assign(event,{prompt:async()=>{document.documentElement.dataset.installFixtureCalls=String(Number(document.documentElement.dataset.installFixtureCalls??0)+1);},userChoice:Promise.resolve({outcome:'accepted',platform:'web'})});window.dispatchEvent(event);});
    assert.equal(await page.evaluate(()=>Number(document.documentElement.dataset.installFixtureCalls??0)),0);
    await page.keyboard.press('Alt+h');await page.locator('.pwa-install').getByRole('button',{name:'Install Qamar',exact:true}).click();
    await page.locator('.pwa-install [role="status"]').filter({hasText:'Installation requested'}).waitFor();
    assert.equal(await page.evaluate(()=>Number(document.documentElement.dataset.installFixtureCalls)),1);
    await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
    await page.locator('.pwa-install [role="status"]').filter({hasText:'running as an installed app'}).waitFor();
    entry.checks=['Adaptive Enter phone gesture enters real browser fullscreen','Synthetic beforeinstallprompt deferred until user clicks Install Qamar','Accepted outcome shown without claiming OS launch','Synthetic appinstalled updates installation UI'];
  });
  await run('standalone-capability-fixture',{...devices['iPhone 13'],browserName:undefined},()=>{Object.defineProperty(navigator,'standalone',{value:true,configurable:true});},async(page,entry)=>{
    await page.waitForFunction(()=>document.documentElement.dataset.displayMode==='standalone');
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.systemBars),'real');
    assert.equal(await page.evaluate(()=>!!document.fullscreenElement),false);
    await page.keyboard.press('Alt+h');await page.locator('.pwa-install [role="status"]').filter({hasText:'running as an installed app'}).waitFor();
    entry.checks=['Synthetic standalone capability selects edge-to-edge standalone layout','Real-system-bars policy retained','Installed guidance recognized without Fullscreen API'];
  });
}finally{await browser.close();await writeFile(`${output}/report.json`,JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));if(report.failures.length)process.exitCode=1;
