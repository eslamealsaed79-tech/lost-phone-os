import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, resolve, sep } from 'node:path';
import { chromium, firefox, webkit } from '@playwright/test';
import { createServer as createViteServer } from 'vite';

const directory = 'artifacts/phase-1-5/assets';
const readJSON = async path => JSON.parse(await readFile(path, 'utf8'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const manifest = await readJSON('public/assets/phase-1-5/media-manifest.json');
const pending = await readJSON('public/assets/phase-1-5/pending-manifest.json');
const prior = await readJSON(`${directory}/decode-verification.json`);
const waveforms = await readJSON('public/assets/phase-1-5/baseline-waveforms.json');
const report = { testedAt: new Date().toISOString(), environment: `${process.platform}; local files; three Playwright headless engines for new image/audio/video files; retained hash-matched prior media decode coverage`, checks: [], newImageDecodes: [], newMediaDecodes: [], blockers: [] };
const ids = new Set();
const files = new Set();
function localPath(file) {
  assert(/^assets\/[a-z0-9/_-]+\.[a-z0-9]+$/.test(file), `Unsafe asset path ${file}`);
  const path = resolve('public', file);
  assert(path.startsWith(resolve('public') + sep), `Asset escapes public directory: ${file}`);
  return path;
}
async function main() {
  assert.equal(manifest.schemaVersion, 1); assert.equal(pending.schemaVersion, 1);
  for (const item of manifest.items) {
    assert(!ids.has(item.id), `Duplicate ready ID ${item.id}`); ids.add(item.id);
    assert(!files.has(item.file), `Duplicate ready path ${item.file}`); files.add(item.file);
    assert.equal(item.status, 'ready'); assert(['image', 'audio', 'video', 'document'].includes(item.kind));
    for (const key of ['source', 'author', 'license', 'changes']) assert.equal(typeof item[key], 'string', `${item.id}: missing ${key}`);
    if (item.license.startsWith('CC ')) assert(/^https:\/\/creativecommons\.org\//.test(item.licenseUrl), `${item.id}: missing redistribution license`);
    const bytes = await readFile(localPath(item.file));
    assert.equal(bytes.length, item.bytes, `${item.id}: byte count changed`);
    assert.equal(digest(bytes), item.sha256, `${item.id}: hash changed`);
    if (item.thumbnail) {
      const thumbnail = await readFile(localPath(item.thumbnail));
      assert.equal(thumbnail.length, item.thumbnailBytes, `${item.id}: thumbnail byte count changed`);
      assert(thumbnail.length <= 80_000, `${item.id}: thumbnail budget`);
      assert.equal(digest(thumbnail), item.thumbnailSha256, `${item.id}: thumbnail hash changed`);
    }
    if (item.kind !== 'audio') assert(item.width > 0 && item.height > 0, `${item.id}: invalid dimensions`);
    if (item.kind === 'audio') assert(Number.isFinite(item.durationSeconds) && item.durationSeconds > 0, `${item.id}: invalid audio duration`);
    if (item.mime === 'image/png') {
      assert.equal(bytes.readUInt32BE(16), item.width); assert.equal(bytes.readUInt32BE(20), item.height);
      for (let at = 8; at + 12 <= bytes.length;) {
        const length = bytes.readUInt32BE(at), type = bytes.toString('ascii', at + 4, at + 8);
        assert(at + length + 12 <= bytes.length, `${item.id}: corrupt PNG chunk`);
        assert(!['eXIf', 'tEXt', 'zTXt', 'iTXt'].includes(type), `${item.id}: unexpected private/comment metadata`);
        at += length + 12;
      }
    }
    if (item.kind === 'video') {
      assert(item.durationSeconds > 0); assert(ids.has(item.posterId) || manifest.items.some(poster => poster.id === item.posterId && poster.kind === 'image'));
    }
    const decoded = prior.files.find(file => file.file === basename(item.file));
    if (decoded) {
      assert.equal(decoded.sha256, item.sha256, `${item.id}: retained decode evidence belongs to another file`);
      for (const engine of ['chromium', 'firefox', 'webkit']) assert(prior.results.some(result => result.engine === engine && result.file === decoded.file && result.status === 'PASS'), `${item.id}: missing ${engine} decode evidence`);
    }
    report.checks.push({ id: item.id, file: item.file, bytes: bytes.length, sha256: item.sha256, provenance: 'PASS', retainedDecodeEvidence: decoded ? 'decode-verification.json (same SHA256)' : null });
  }
  const pendingIds = new Set();
  for (const item of pending.requests) {
    assert(!ids.has(item.id) && !pendingIds.has(item.id), `Pending/ready ID collision: ${item.id}`); pendingIds.add(item.id);
    assert(['blocked', 'requested'].includes(item.status));
    assert(['image', 'audio', 'video'].includes(item.kind)); localPath(item.expectedFile);
    assert(!('src' in item) && !('file' in item), `${item.id}: pending runtime source is forbidden`);
    assert(item.blocker && item.format && item.acceptanceIds.length);
    if (item.kind === 'audio') for (const key of ['script', 'delivery', 'duration', 'character']) assert(item[key], `${item.id}: missing ${key}`);
    else assert(item.prompt && item.width > 0 && item.height > 0);
    report.blockers.push({ id: item.id, kind: item.kind, acceptanceIds: item.acceptanceIds, reason: item.blocker });
  }
  if (pending.deliveredReferences) {
    const delivered = pending.deliveredReferences;
    assert.equal(delivered.referenceManifest, 'assets/phase-1-5/identity-references/reference-manifest.json');
    const references = await readJSON(delivered.referenceManifest);
    const decoded = await readJSON(`${directory}/image-handoff-v2-decode.json`);
    assert.equal(decoded.status, 'PASS');
    const referenceIds = new Set();
    for (const summary of delivered.items) {
      assert(!ids.has(summary.id) && !pendingIds.has(summary.id) && !referenceIds.has(summary.id), `Reference ID collision: ${summary.id}`);
      referenceIds.add(summary.id);
      assert.equal(summary.status, 'approved_reference'); assert.equal(summary.runtimeEnabled, false);
      assert(!('src' in summary) && !('file' in summary), `${summary.id}: production reference is not a runtime asset`);
      const item = references.items.find(reference => reference.id === summary.id);
      assert(item && item.status === 'approved_reference' && item.runtimeEnabled === false, `${summary.id}: no approved reference`);
      for (const key of ['sha256', 'width', 'height', 'bytes']) assert.equal(summary[key], item[key], `${summary.id}: reference metadata`);
      for (const key of ['file', 'thumbnail']) {
        assert(/^[a-z0-9-]+\.(png|jpg)$/.test(item[key]), `${summary.id}: invalid reference file`);
        const bytes = await readFile(resolve('assets/phase-1-5/identity-references', item[key]));
        const expectedHash = key === 'file' ? item.sha256 : item.thumbnailSha256;
        assert.equal(digest(bytes), expectedHash, `${summary.id}: ${key} changed`);
        if (key === 'file') assert.equal(bytes.length, item.bytes);
        else assert(bytes.length <= 80_000, `${summary.id}: thumbnail budget`);
        const source = decoded.files.find(file => file.sha256 === expectedHash);
        assert(source, `${summary.id}: ${key} missing exact-hash decode source`);
        for (const engine of ['chromium', 'firefox', 'webkit']) assert(decoded.results.some(result => result.file === source.name && result.engine === engine && result.status === 'PASS'), `${summary.id}: ${engine} reference decode missing`);
      }
    }
    assert.equal(delivered.items.length, references.items.length, 'Delivered/approved reference inventory differs');
    report.deliveredReferences = { count: referenceIds.size, status: 'PASS', ids: [...referenceIds], scope: 'Nonpublic generation references; exact bytes and three-engine decode. No runtime avatar or camera-roll substitution.' };
  }
  for (const waveform of waveforms) {
    const bytes = await readFile(localPath(waveform.file));
    assert.equal(digest(bytes), waveform.sha256, `${waveform.id}: waveform evidence belongs to another file`);
    assert.equal(waveform.waveform.length, waveform.bins);
    assert(waveform.waveform.every(value => Number.isFinite(value) && value >= 0 && value <= 1));
    assert.equal(waveform.durationSeconds, waveform.sampleCount / waveform.sampleRate);
  }
  const vite = await createViteServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { demoContent } = await vite.ssrLoadModule('/src/content/demo-phone.ts');
    const { enhanceDemoContent } = await vite.ssrLoadModule('/src/content/phase-1-5-fixture.ts');
    const content = enhanceDemoContent(demoContent);
    const serialized = JSON.stringify(content);
    for (const item of pending.requests) assert(!serialized.includes(item.expectedFile), `${item.id}: blocked path enabled in fixture`);
    for (const photo of content.photos.filter(photo => photo.assetId)) assert(manifest.items.some(item => item.id === photo.assetId && item.file === photo.src), `${photo.id}: fixture/ready manifest mismatch`);
    report.content = { messages: content.messages.length, photos: content.photos.length, blockedPathsReferenced: 0, readyPhotoReferences: content.photos.filter(photo => photo.assetId).length };
  } finally { await vite.close(); }
  // Retain exact-hash decode evidence; every new image/audio/video requires a real decode.
  // PDFs have separate document-preview evidence and are not claimed as browser media decodes.
  const freshMedia = manifest.items.filter(item => ['image', 'audio', 'video'].includes(item.kind) && !prior.files.some(file => file.file === basename(item.file) && file.sha256 === item.sha256));
  const server = createServer(async (request, response) => {
    const item = freshMedia.find(item => '/' + item.file === request.url);
    if (!item) { response.writeHead(200, { 'Content-Type': 'text/html' }); response.end('<!doctype html><title>Qamar new image decode</title>'); return; }
    const bytes = await readFile(localPath(item.file)); response.writeHead(200, { 'Content-Type': item.mime }); response.end(bytes);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    for (const [engine, launcher] of Object.entries({ chromium, firefox, webkit })) {
      const browser = await launcher.launch({ headless: true });
      try {
        const page = await browser.newPage(); await page.goto(origin);
        for (const item of freshMedia) {
          if (item.kind === 'image') {
            const actual = await page.evaluate(async file => { const image = new Image(); image.src = file; await image.decode(); return [image.naturalWidth, image.naturalHeight]; }, '/' + item.file);
            assert.deepEqual(actual, [item.width, item.height], `${engine}: ${item.id} image dimensions`);
            report.newImageDecodes.push({ engine, id: item.id, width: actual[0], height: actual[1], status: 'PASS' });
          } else {
            const actual = await page.evaluate(async ({ file, kind }) => {
              const media = document.createElement(kind === 'video' ? 'video' : 'audio');
              media.preload = 'auto'; media.muted = true;
              media.setAttribute('playsinline', '');
              document.body.append(media);
              let timeout;
              try {
                await new Promise((resolve, reject) => {
                  timeout = setTimeout(() => reject(new Error('Media decode timed out')), 15000);
                  media.addEventListener('error', () => reject(new Error(`Media error ${media.error?.code}: ${media.error?.message}`)), { once: true });
                  media.addEventListener('loadeddata', resolve, { once: true });
                  media.src = file; media.load();
                });
                if (!Number.isFinite(media.duration) || media.duration <= 0 || media.error || media.readyState < 2) throw new Error('No decoded media data');
                return { duration: media.duration, width: media.videoWidth ?? 0, height: media.videoHeight ?? 0 };
              } finally {
                clearTimeout(timeout); media.pause(); media.removeAttribute('src'); media.load(); media.remove();
              }
            }, { file: '/' + item.file, kind: item.kind });
            assert(Number.isFinite(item.durationSeconds) && Math.abs(actual.duration - item.durationSeconds) <= 0.25, `${engine}: ${item.id} duration mismatch`);
            if (item.kind === 'video') assert.deepEqual([actual.width, actual.height], [item.width, item.height], `${engine}: ${item.id} video dimensions`);
            report.newMediaDecodes.push({ engine, id: item.id, ...actual, status: 'PASS', scope: 'decoded metadata and first frame; playback and offline behavior tested separately' });
          }
        }
      } finally { await browser.close(); }
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
  report.waveforms = { files: waveforms.length, status: 'PASS', evidence: 'Exact hash match to measured PCM sample count/duration/RMS metadata; no substitute character voice claim' };
  report.status = 'PASS';
}
try { await main(); } catch (error) { report.status = 'FAIL'; report.error = error.stack; process.exitCode = 1; }
await mkdir(directory, { recursive: true });
await writeFile(`${directory}/pipeline-verification.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ status: report.status, ready: report.checks.length, newDecodes: report.newImageDecodes.length + report.newMediaDecodes.length, blocked: report.blockers.length, error: report.error }, null, 2));
