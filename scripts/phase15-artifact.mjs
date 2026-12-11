import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const directory=process.env.ARTIFACT_DIRECTORY ?? 'artifacts/phase-1-5';await mkdir(directory,{recursive:true});
const files=[];
async function collect(path,prefix=''){
  for(const e of(await readdir(path,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
    const name=prefix+e.name;if(e.isDirectory())await collect(path+'/'+e.name,name+'/');
    else {const bytes=await readFile(path+'/'+e.name);files.push({name,bytes:bytes.length,gzip:gzipSync(bytes).length,sha256:createHash('sha256').update(bytes).digest('hex')});}
  }
}await collect('dist');
const index=await readFile('dist/index.html','utf8');const sw=await readFile('dist/sw.js','utf8');
const entry=index.match(/type="module"[^>]+src="([^"]+)"/)?.[1]?.split('/').at(-1);
const entryAsset=files.find(f=>f.name==='assets/'+entry);
assert.ok(entryAsset);assert.equal(files.filter(f=>f.name.endsWith('.map')).length,0);
const runtime=files.filter(f=>/\.(js|html|json)$/.test(f.name));const findings=[];
for(const f of runtime){const s=await readFile('dist/'+f.name,'utf8');for(const [kind,regex]of Object.entries({debugGlobal:/__qamar\b/,privatePath:/[A-Z]:\\Users\\/,credential:/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|ghp_[a-zA-Z0-9]{30,}|sk-proj-[a-zA-Z0-9_-]{30,}/})){if(regex.test(s))findings.push({file:f.name,kind});}}
assert.deepEqual(findings,[]);
const precache=JSON.parse(sw.match(/const PRECACHE = (\[[^;]+\]);/)[1]);
const cacheBytes=precache.reduce((n,url)=>n+files.find(f=>'/lost-phone-os/'+f.name===decodeURIComponent(url)).bytes,0);
const css=files.filter(f=>/^assets\/[^/]+\.css$/.test(f.name));
const apps=files.filter(f=>/^assets\/[^/]+\.js$/.test(f.name)&&f!==entryAsset);
const budget={entryGzipBytes:entryAsset.gzip,entryLimit:150000,maxAppGzipBytes:Math.max(...apps.map(f=>f.gzip)),appLimit:80000,totalCssGzipBytes:css.reduce((n,f)=>n+f.gzip,0),cssLimit:45000,essentialCacheBytes:cacheBytes,cacheLimit:8000000};
const sha256=createHash('sha256').update(JSON.stringify(files.map(f=>[f.name,f.sha256]))).digest('hex');
const sourcePaths=execFileSync('git',['ls-files','src','public','index.html','package.json','package-lock.json','vite.config.ts','tsconfig.app.json','tsconfig.node.json','scripts/build-offline.mjs'],{encoding:'utf8'}).trim().split(/\r?\n/).sort();
const sourceFiles=await Promise.all(sourcePaths.map(async name=>({name,sha256:createHash('sha256').update(await readFile(name)).digest('hex')})));
const report={at:new Date().toISOString(),sourceCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceFiles,sourceSha256:createHash('sha256').update(JSON.stringify(sourceFiles)).digest('hex'),mainCommit:execFileSync('git',['rev-parse','main'],{encoding:'utf8'}).trim(),branch:execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),sha256,serviceWorkerVersion:sw.match(/const CACHE_NAME = CACHE_PREFIX \+ "([^"]+)"/)[1],precacheFiles:precache.length,budget,findings,files};
assert.ok(budget.entryGzipBytes<=budget.entryLimit);assert.ok(budget.maxAppGzipBytes<=budget.appLimit);assert.ok(budget.totalCssGzipBytes<=budget.cssLimit);assert.ok(cacheBytes<=budget.cacheLimit);
const failures=[];
for(const f of files){const response=await fetch('http://127.0.0.1:4174/lost-phone-os/'+f.name,{signal:AbortSignal.timeout(10000)});const hash=createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex');if(response.status!==200||hash!==f.sha256)failures.push({name:f.name,status:response.status,hash});}
report.httpIntegrity={checked:files.length,failures};assert.deepEqual(failures,[]);
await writeFile(directory+'/build.json',JSON.stringify(report,null,2));console.log(JSON.stringify({sha256,sw:report.serviceWorkerVersion,budget,httpFiles:files.length}));
