import { chromium, firefox, webkit } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const directory=path.resolve('public/assets/phase-1-5');
const videos=['cairo-dawn-reference.mp4','desert-road-reference.mp4'];
const images=['cairo-street.jpg','cairo-night.jpg','metro-interior.jpg','cairo-traffic.jpg','cairo-dawn-reference-poster.jpg','desert-road-reference-poster.jpg','receipt-render.png','seminar-room-render.png','dayra-timetable-render.png','cafe-receipt-enhanced-page.png','seminar-notice-enhanced-page.png'];
const server=createServer(async(req,res)=>{
  if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><html lang="en"><body>Qamar asset decode check</body></html>');return;}
  const file=path.basename(new URL(req.url,'http://localhost').pathname);
  if (![...videos,...images].includes(file)) { res.writeHead(404);res.end();return; }
  try {
    const data=await readFile(path.join(directory,file));
    const type=file.endsWith('.mp4')?'video/mp4':file.endsWith('.jpg')?'image/jpeg':'image/png';
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if(range){const start=Number(range[1]);const end=range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;if(start>end||start>=data.length){res.writeHead(416,{'Content-Range':`bytes */${data.length}`});res.end();return;}res.writeHead(206,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1});res.end(data.subarray(start,end+1));}
    else {res.writeHead(200,{'Content-Type':type,'Content-Length':data.length,'Accept-Ranges':'bytes'});res.end(data);}
  }catch{res.writeHead(500);res.end();}
});
await new Promise(resolve=>server.listen(4186,'127.0.0.1',resolve));
const results=[];
try{
for(const [engine,launcher] of Object.entries({chromium,firefox,webkit})){
  const browser=await launcher.launch({headless:true});
  const page=await browser.newPage({viewport:{width:900,height:700}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:4186/');
  for(const file of images){
    const result=await page.evaluate(async(file)=>{const image=new Image();image.src=`http://127.0.0.1:4186/${file}`;await image.decode();return {width:image.naturalWidth,height:image.naturalHeight};},file);
    results.push({engine,file,kind:'image',...result,status:result.width>0?'PASS':'FAIL'});
  }
  for(const file of videos){
    await page.setContent(`<video muted controls playsinline preload="auto" style="width:640px;max-width:100%" src="http://127.0.0.1:4186/${file}"></video>`,{waitUntil:'domcontentloaded'});
    const result=await page.evaluate(async()=>{
      const video=document.querySelector('video');
      await new Promise((resolve,reject)=>{if(video.readyState>=2)return resolve();video.onloadeddata=resolve;video.onerror=()=>reject(new Error(video.error?.message||'Video decode failure'));setTimeout(()=>reject(new Error('Decode timeout')),12000);});
      await video.play();
      await new Promise(resolve=>setTimeout(resolve,900));
      const advanced=video.currentTime;
      video.pause();
      await new Promise((resolve,reject)=>{video.onseeked=resolve;video.currentTime=5;setTimeout(()=>reject(new Error('Seek timeout')),5000);});
      const seeked=video.currentTime;
      return{duration:video.duration,width:video.videoWidth,height:video.videoHeight,advanced,seeked,readyState:video.readyState,error:video.error?.message??null};
    });
    await page.screenshot({path:`artifacts/phase-1-5/assets/${engine}-${file}.png`});
    results.push({engine,file,kind:'video',...result,status:result.advanced>0.2&&result.seeked>=4.9&&!result.error?'PASS':'FAIL'});
  }
  results.push({engine,kind:'browser-errors',errors,status:errors.length?'FAIL':'PASS'});
  await browser.close();
}
}finally{server.close();}
const files=[];for(const file of [...images,...videos]){const bytes=await readFile(path.join(directory,file));files.push({file,bytes:(await stat(path.join(directory,file))).size,sha256:createHash('sha256').update(bytes).digest('hex')});}
await writeFile('artifacts/phase-1-5/assets/decode-verification.json',JSON.stringify({testedAt:new Date().toISOString(),environment:'Windows desktop Playwright headless engines; local asset-only server, no device emulation or physical phone claim',results,files},null,2));
console.log(JSON.stringify({checks:results.length,passed:results.filter(r=>r.status==='PASS').length,failed:results.filter(r=>r.status!=='PASS').length,files:files.length},null,2));
if(results.some(r=>r.status!=='PASS'))process.exitCode=1;
