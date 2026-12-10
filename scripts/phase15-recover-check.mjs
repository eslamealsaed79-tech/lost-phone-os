import { spawn, execFileSync } from 'node:child_process';
import { mkdir, writeFile, createWriteStream } from 'node:fs';
import { promisify } from 'node:util';

// One foreground check at a time, durable output, a hard deadline, and a heartbeat.
const [label, limitText, ...args] = process.argv.slice(2);
const limitMs = Number(limitText);
if (!label || !/^[a-z0-9-]+$/.test(label) || !Number.isFinite(limitMs) || limitMs < 1000 || !args.length) {
  throw new Error('Usage: node scripts/phase15-recover-check.mjs <label> <deadline-ms> <node-script> [args...]');
}
const directory = 'artifacts/phase-1-5/recovery';
await promisify(mkdir)(directory, { recursive: true });
const started = Date.now();
const report = { label, startedAt: new Date(started).toISOString(), limitMs, args, workers: 1, status: 'running' };
const reportPath = `${directory}/${label}-process.json`;
const persist = () => promisify(writeFile)(reportPath, JSON.stringify(report, null, 2));
const stdout = createWriteStream(`${directory}/${label}.log`, { flags: 'wx' });
const stderr = createWriteStream(`${directory}/${label}-errors.log`, { flags: 'wx' });
const child = spawn(process.execPath, args, {
  env: { ...process.env, PLAYWRIGHT_BASE_URL: 'http://127.0.0.1:4174/lost-phone-os/', PLAYWRIGHT_JSON_OUTPUT_NAME: `${directory}/${label}.json`, CI: '', FORCE_COLOR: '0' },
  stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
});
report.pid = child.pid;
await persist();
child.stdout.on('data', data => { stdout.write(data); process.stdout.write(data); });
child.stderr.on('data', data => { stderr.write(data); process.stderr.write(data); });
const heartbeat = setInterval(() => console.log(`[recovery] ${label}: ${Math.round((Date.now() - started) / 1000)}s elapsed; deadline ${limitMs / 1000}s; one worker`), 30000);
const deadline = setTimeout(() => {
  report.status = 'timed-out';
  console.error(`[recovery] Deadline reached; stopping owned process tree ${child.pid}`);
  try { execFileSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { timeout: 10000, windowsHide: true }); }
  catch (error) { report.terminationError = String(error); child.kill(); }
}, limitMs);
const result = await new Promise(resolve => {
  child.on('error', error => resolve({ error: String(error), code: null }));
  child.on('close', (code, signal) => resolve({ code, signal }));
});
clearInterval(heartbeat);
clearTimeout(deadline);
report.status = report.status === 'timed-out' ? report.status : result.code === 0 ? 'complete' : 'failed';
Object.assign(report, result, { endedAt: new Date().toISOString(), elapsedMs: Date.now() - started });
await Promise.all([new Promise(resolve => stdout.end(resolve)), new Promise(resolve => stderr.end(resolve)), persist()]);
process.exitCode = report.status === 'complete' ? 0 : 1;
