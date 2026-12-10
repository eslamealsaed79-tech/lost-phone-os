import { chromium, firefox, webkit } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
// New Phase1.5 assets retain hash-matched decode evidence. This fills the
// baseline inventory gap: every baseline image and all five audio samples.
const photos=JSON.parse(await readFile('public/assets/source-manifest.json','utf8')).map(v=>({file:v.file,kind:'image'}));
const items=[...photos,...Array.from({length:5},(_,i)=>({file:`assets/audio/memo-${i+1}.wav`,kind:'audio'}))];
const report={at:new Date().toISOString(),environment:'Windows; headless three engines; final optimized localhost; audio muted for automated playback, no listening claim',items:[],results:[]};
for(const item of items){const bytes=await readFile('public/'+item.file);report.items.push({...item,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length});}
for(const [name,engine]of Object.entries({chromium,firefox,webkit})){
  const browser=await engine.launch();const page=await browser.newPage();await page.goto('http://127.0.0.1:4174/lost-phone-os/');
  try{for(const item of items){const result=await page.evaluate(async item=>{
    if(item.kind==='image'){const i=new Image();i.src='/lost-phone-os/'+item.file;await i.decode();return{width:i.naturalWidth,height:i.naturalHeight};}
    const p=new Audio('/lost-phone-os/'+item.file);p.muted=true;try{await p.play();await new Promise(r=>setTimeout(r,150));return{duration:p.duration,advanced:p.currentTime};}finally{p.pause();p.removeAttribute('src');p.load();}
  },item);assert.ok(item.kind==='image'?result.width>0&&result.height>0:result.duration>0&&result.advanced>0);report.results.push({engine:name,...item,...result,status:'PASS'});}}
  finally{await browser.close();await writeFile('artifacts/phase-1-5/assets/baseline-decode-verification.json',JSON.stringify(report,null,2));}
}
console.log(`${report.results.length}/${items.length*3} baseline image/audio checks PASS`);
