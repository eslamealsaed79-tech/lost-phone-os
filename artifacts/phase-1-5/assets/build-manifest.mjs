import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const imageManifest=JSON.parse(await readFile('artifacts/phase-1-5/assets/ready-media-manifest.json','utf8'));
const docs=JSON.parse(await readFile('artifacts/phase-1-5/assets/original-document-manifest.json','utf8'));
const pdfs=JSON.parse(await readFile('artifacts/phase-1-5/assets/original-pdf-manifest.json','utf8'));
const sources=JSON.parse(await readFile('artifacts/phase-1-5/assets/source-candidates.json','utf8'));
const items=[...imageManifest.map(i=>({...i,mime:'image/jpeg',role:'library-reference'})),...docs.map(i=>({...i,mime:'image/png',role:'original-document'})),...pdfs];
try {
 const captured=JSON.parse(await readFile('artifacts/phase-1-5/assets/ui-captures/manifest.json','utf8'));
 if(captured.status!=='PASS')throw new Error('UI screenshot capture failed');
 items.push(...captured.items);
}catch(error){if(error.code!=='ENOENT')throw error;}
for(const pdf of pdfs){
  const file=pdf.file.replace('.pdf','-page.png');
  const bytes=await readFile('public/'+file);
  items.push({id:pdf.id+'-page',status:'ready',kind:'image',role:'document-preview',file,mime:'image/png',width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),source:pdf.file,author:'Qamar project',license:'Original project content',changes:'Poppler page render at longest edge1000px, visually inspected',usage:'Actual PDF page preview; matching selectable text available from document record.'});
}
const films=[
  {id:'cairo-dawn-reference',sourceId:'cairo-wakes-up',title:'Saved Cairo dawn reference (2020)',durationSeconds:7.007,fromSeconds:6.8,audio:false,changes:'7-second excerpt from 6.8s; resized to 640×360, H.264 yuv420p, audio removed, faststart. All source metadata removed. Historical source remains accurately labeled.'},
  {id:'desert-road-reference',sourceId:'desert-road',title:'Saved desert road reference (2019)',durationSeconds:8.015,fromSeconds:0,audio:true,changes:'8-second excerpt from start; resized to 640×360, H.264 yuv420p/AAC, faststart. All source location and device metadata removed. Historical source remains accurately labeled.'},
];
for(const item of films){
 const source=sources.find(s=>s.id===item.sourceId);
 for(const kind of ['video','poster']){
  const file=`assets/phase-1-5/${item.id}${kind==='poster'?'-poster.jpg':'.mp4'}`;
  const bytes=await readFile('public/'+file);
  items.push({id:item.id+(kind==='poster'?'-poster':''),status:'ready',kind:kind==='poster'?'image':'video',role:kind==='poster'?'poster':'library-reference',title:item.title,file,mime:kind==='poster'?'image/jpeg':'video/mp4',width:640,height:360,...(kind==='video'?{durationSeconds:item.durationSeconds,audio:item.audio,posterId:item.id+'-poster'}:{videoId:item.id}),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),source:source.source,originalUrl:source.originalUrl,author:source.author,license:source.license,licenseUrl:source.licenseUrl,actualSourceDate:source.actualSourceDate,changes:item.changes+(kind==='poster'?' Poster extracted at runtime clip second1.':''),usage:'Licensed historical saved transport reference. Not Maya footage, not requested fictional cafe/commute scene. No photographed person is assigned a fictional character.',metadata:'Runtime file has no source GPS, location, capture device, real identity or creation date metadata.'});
 }
}
const hashes=new Set(items.map(i=>i.sha256));
if(hashes.size!==items.length)throw new Error('Duplicate asset hash');
await writeFile('public/assets/phase-1-5/media-manifest.json',JSON.stringify({schemaVersion:1,generatedAt:new Date().toISOString(),pendingManifest:'pending-manifest.json',policy:'Only status=ready items contain file paths. References remain clearly historical/licensed; character identity, voices and exact fictional scene requests are blocked separately. Never use a pending expectedFile as an image/audio/video src.',items},null,2));
const summary=items.map(i=>`| ${i.id} | ${i.kind} | ${i.author} | [${i.license}](${i.licenseUrl??'#original-project-content'}) | ${i.bytes} |`).join('\n');
const licenses=`# Phase 1.5 media provenance\n\nRuntime media is local. Historical stock reference files are saved references, not original Maya captures and not portraits of fictional people. No contributor or bystander is assigned a fictional identity. Fictional story chronology is separate from each source's actual capture date.\n\n| Asset ID | Kind | Author | Redistribution license | Bytes |\n|---|---|---|---|---:|\n${summary}\n\nAll CC BY-SA 4.0 derivatives in this directory remain under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Attribution, original source URLs, actual source dates and each transformation are in media-manifest.json. CC BY images retain their indicated license. This attribution is included with redistribution; the original authors do not endorse this fictional game.\n\n## Original project content\n\nreceipt-render.png, seminar-room-render.png and dayra-timetable-render.png are original fictional documents authored in HTML for Qamar and rendered locally. Their exact source is artifacts/phase-1-5/assets/render-original-documents.mjs. Actual enhanced receipt/seminar PDFs are generated by artifacts/phase-1-5/assets/create-fictional-pdfs.py using standard PDF fonts, no script/external resources, and supplied with Poppler-rendered matching page images and extracted accessible text. Every final page was visually inspected. No payment/account/private data or external font/image is bundled.\n\n## Missing deliverables\n\nSee ASSET_REQUESTS.md and pending-manifest.json. Original character references/avatars/selfie, casual personal photography, distinct Egyptian speech and exact cafe/commute clips are not supplied by these historical references. Existing English synthetic samples are retained as labeled functional fallback only. No paid external service or unauthenticated consumer speech endpoint was used.\n`;
await writeFile('public/assets/phase-1-5/LICENSES.md',licenses);
console.log(JSON.stringify({ready:items.length,bytes:items.reduce((n,i)=>n+i.bytes,0),uniqueHashes:hashes.size},null,2));
