import { chromium } from '@playwright/test';
import { readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = resolve('artifacts/phase-1-5/after');
const sets = ['shell-final','visual-final-ar','visual-final-en','browser-error-final','visual-continuation','apps','visual-en-completion'];
let sections = '';
for (const set of sets) {
  const files = (await readdir(join(root,set))).filter(file => file.endsWith('.png') && !file.includes('montage')).sort();
  sections += `<section><h2>${set}</h2><p>Open an image to inspect at full resolution. Older unchanged views are retained alongside targeted final corrections.</p><div class="grid">${files.map(file=>`<a href="${set}/${file}"><img loading="lazy" src="${set}/${file}"><span>${file}</span></a>`).join('')}</div></section>`;
}
const style = 'body{margin:0;padding:20px;background:#e8ebef;font:14px system-ui;color:#17191e}h1{margin-top:0}h2{margin:30px 0 8px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}a{display:block;background:white;padding:8px;color:#174f91;text-decoration:none;overflow-wrap:anywhere}img{display:block;width:100%;height:450px;object-fit:contain;background:#ddd}span{display:block;font-size:12px;margin-top:8px}p{max-width:850px;line-height:1.6}';
await writeFile(join(root,'index.html'),`<!doctype html><meta charset="utf-8"><title>Phase 1.5 visual review</title><style>${style}</style><h1>Phase 1.5 visual evidence</h1><p>Local-only optimized browser captures. Final corrections appear first; the report records candidate identities and limits. Physical phones, screen reader and final media realism remain separate acceptance dependencies.</p><p><a href="../before/reference-board.png">Original implementation-kit design board</a><a href="../before/mobile-home.png">Baseline Home</a><a href="../before/mobile-chat.png">Baseline chat</a></p>${sections}`);
const files = (await readdir(join(root,'apps'))).filter(file=>file.endsWith('.png')&&!file.includes('montage')).sort();
const html = `<!doctype html><meta charset="utf-8"><style>${style}.grid{grid-template-columns:repeat(5,210px)}img{height:450px}body{width:1130px}</style><h1>English/light app review</h1><div class="grid">${files.map(file=>`<a><img src="apps/${file}"><span>${file}</span></a>`).join('')}</div>`;
await writeFile(join(root,'english-apps-review.html'),html);
const browser=await chromium.launch();
try { const page=await browser.newPage({viewport:{width:1170,height:900}});await page.goto(pathToFileURL(join(root,'english-apps-review.html')).href);await page.screenshot({path:join(root,'english-apps-review.png'),fullPage:true}); } finally { await browser.close(); }
console.log('Wrote local visual index and original English app montage.');
