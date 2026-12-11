import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium, firefox, webkit } from '@playwright/test';

// Review-only files deliberately live outside public/ and never enter the app cache.
const version2 = process.argv.includes('--v2');
const version3 = process.argv.includes('--v3');
assert(!(version2 && version3), 'Select one handoff version');
const directory = version3 ? 'assets/phase-1-5/image-handoff-v3-partial' : version2 ? 'assets/phase-1-5/image-handoff-v2' : 'assets/phase-1-5/identity-review-candidates';
const manifest = JSON.parse(await readFile(`${directory}/candidate-manifest.json`, 'utf8'));
const files = version3 ? manifest.candidates.flatMap(item => [
  { name: item.candidateFile, id: item.id, bytes: item.bytes, sha256: item.sha256, dimensions: [item.width, item.height] },
  { name: item.thumbnail, id: item.id, bytes: item.thumbnailBytes, sha256: item.thumbnailSha256, dimensions: item.id === 'shot-01' ? [192, 256] : [256, 256] },
]) : version2 ? manifest.records.filter(item => item.category === 'identity').flatMap(item => [
  { name: item.file, id: item.id, bytes: item.bytes, sha256: item.sha256, dimensions: [item.width, item.height] },
  { name: item.thumbnail, id: item.id, sha256: item.thumbnail_sha256, dimensions: [256, 256] },
]) : manifest.items.flatMap(item => item.files.map(file => ({ ...file, id: item.assetId })));
const bytesByName = new Map();
const report = {
  schemaVersion: 1,
  testedAtUtc: new Date().toISOString(),
  scope: 'Exact-hash local candidate images; browser decode only. No runtime readiness or identity approval is asserted.',
  sourceManifest: `${directory}/candidate-manifest.json`,
  files: [],
  results: [],
};

const server = createServer((request, response) => {
  const name = request.url?.slice(1);
  if (name === '') {
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end('<!doctype html><title>Qamar identity candidate decode</title>');
  } else if (bytesByName.has(name)) {
    response.writeHead(200, { 'Content-Type': name.endsWith('.png') ? 'image/png' : 'image/jpeg' });
    response.end(bytesByName.get(name));
  } else {
    response.writeHead(404); response.end();
  }
});

try {
  for (const file of files) {
    assert(version3 ? /^(candidates|thumbnails)\/(sara-reference-side|shot-01(-cafe-cups)?)\.(png|jpg)$/.test(file.name)
      : version2 ? /^(identity|thumbnails)\/(maya|sara)-reference-(front|side)\.(png|jpg)$/.test(file.name)
      : /^(maya|sara)-reference-front(-master|-thumb)?\.(png|jpg)$/.test(file.name));
    const bytes = await readFile(`${directory}/${file.name}`);
    if (file.bytes !== undefined) assert.equal(bytes.length, file.bytes, `${file.name}: bytes`);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256, `${file.name}: SHA-256`);
    bytesByName.set(file.name, bytes);
    report.files.push({ ...file, integrity: 'PASS' });
  }
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  for (const [engine, launcher] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await launcher.launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.goto(origin);
      for (const file of files) {
        const dimensions = await page.evaluate(async name => {
          const image = new Image(); image.src = `/${name}`;
          await image.decode();
          return [image.naturalWidth, image.naturalHeight];
        }, file.name);
        assert.deepEqual(dimensions, file.dimensions, `${engine}: ${file.name}: dimensions`);
        report.results.push({ engine, file: file.name, dimensions, status: 'PASS' });
      }
    } finally { await browser.close(); }
  }
  report.status = 'PASS';
} catch (error) {
  report.status = 'FAIL'; report.error = error.stack; process.exitCode = 1;
} finally {
  if (server.listening) await new Promise(resolve => server.close(resolve));
}
await writeFile(`artifacts/phase-1-5/assets/${version3 ? 'image-handoff-v3' : version2 ? 'image-handoff-v2' : 'identity-candidate'}-decode.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, files: report.files.length, browserDecodes: report.results.length, error: report.error }));
