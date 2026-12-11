import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const { yauzl } = require(process.cwd() + '/node_modules/playwright-core/lib/utilsBundle.js');
const path = 'artifacts/phase-1-5/completion/verified-browser-traces/phase15-supplemental-AC-04-51ab8-e-actual-Voice-Memos-player-webkit/trace.zip';
const entries = new Map();
const zip = await new Promise((resolve, reject) => yauzl.open(path, { lazyEntries: true }, (error, value) => error ? reject(error) : resolve(value)));
await new Promise((resolve, reject) => {
  zip.on('error', reject); zip.on('end', resolve);
  zip.on('entry', entry => zip.openReadStream(entry, (error, stream) => {
    if (error) { reject(error); return; }
    const parts = []; stream.on('data', chunk => parts.push(chunk));
    stream.on('end', () => { entries.set(entry.fileName, Buffer.concat(parts)); zip.readEntry(); });
    stream.on('error', reject);
  })); zip.readEntry();
});
const events = [...entries].filter(([name]) => /\.trace$|\.network$/.test(name)).flatMap(([name, bytes]) => bytes.toString().trim().split('\n').filter(Boolean).map(line => ({ file: name, ...JSON.parse(line) })));
const attachments = [];
for (const event of events) if (event.attachments) for (const item of event.attachments) attachments.push({ ...item, bytes: item.contentType === 'application/json' ? entries.get(item.file ?? 'resources/' + item.sha1)?.toString() : undefined });
const resources = [...entries].filter(([name, bytes]) => name.startsWith('resources/') && bytes.length < 1500 && /^\s*\{/.test(bytes.toString())).map(([name, bytes]) => ({ name, body: bytes.toString() }));
const calls = events.filter(event => event.type === 'before' && /click|boundingBox|attach/i.test(event.method ?? '')).map(event => ({ callId: event.callId, apiName: event.apiName, method: event.method, params: event.params, time: event.startTime }));
const afters = events.filter(event => event.type === 'after').filter(event => calls.some(call => call.callId === event.callId)).map(({ callId, endTime, result, error }) => ({ callId, endTime, result, error }));
const network = events.filter(event => /network$/.test(event.file)).filter(event => /\.wav/.test(JSON.stringify(event)));
const summary = { trace: path, entries: [...entries.keys()].filter(name => !name.startsWith('resources/')), attachments, resources, calls, afters, network };
await writeFile('artifacts/phase-1-5/completion/ac041-investigation/failed-trace-summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
