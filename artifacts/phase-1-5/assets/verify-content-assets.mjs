import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';

const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
try{
 const {demoContent}=await server.ssrLoadModule('/src/content/demo-phone.ts');
 const {enhanceDemoContent,buildChronology,characterSheets}=await server.ssrLoadModule('/src/content/phase-1-5-fixture.ts');
 const content=enhanceDemoContent(demoContent);
 const paths=new Set();
 const collect=value=>{if(typeof value==='string'&&value.startsWith('assets/'))paths.add(value);else if(Array.isArray(value))value.forEach(collect);else if(value&&typeof value==='object')Object.values(value).forEach(collect);};
 collect(content);
 const assets=[];for(const file of paths){const bytes=await readFile('public/'+file);assets.push({file,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}
 const counts=Object.fromEntries(Object.entries(content).filter(([,value])=>Array.isArray(value)).map(([key,value])=>[key,value.length]));
 await writeFile('artifacts/phase-1-5/assets/content-asset-links.json',JSON.stringify({testedAt:new Date().toISOString(),counts,referencedAssetCount:assets.length,referencedAssetBytes:assets.reduce((n,a)=>n+a.bytes,0),status:'PASS',assets},null,2));
 await writeFile('artifacts/phase-1-5/assets/chronology.json',JSON.stringify({seed:content.system.startedAt,timezone:content.system.timezone,entries:buildChronology(content)},null,2));
 await writeFile('artifacts/phase-1-5/assets/character-sheet.json',JSON.stringify(characterSheets,null,2));
 console.log(JSON.stringify({counts,referencedAssetCount:assets.length,status:'PASS'},null,2));
}finally{await server.close();}
