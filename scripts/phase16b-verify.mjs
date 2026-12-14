import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile, appendFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Separate reports/output directories keep every failed or interrupted attempt.
const [name, ...selection] = process.argv.slice(2);
const development = selection[0] === '--dev';
if (development) selection.shift();
if (!name || !/^[a-z0-9-]+$/.test(name)) throw new Error('Supply a unique lowercase verification run name');
const root = 'artifacts/phase-1-6b/verification';
await mkdir(root, { recursive: true });
const output = `${root}/${name}`;
await mkdir(output); // Refuse to overwrite an earlier attempt.
const env = {
  ...process.env,
  PLAYWRIGHT_BASE_URL: process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${development ? 4188 : 4186}/lost-phone-os/`,
  QAMAR_DEV_INJECTION: development ? '1' : '0',
  PLAYWRIGHT_JSON_OUTPUT_FILE: resolve(`${output}/report.json`),
};
const args = ['node_modules/@playwright/test/cli.js', 'test', '--workers=1', '--retries=0', '--reporter=list,json', `--output=${output}/results`, ...selection];
const metadata = {
  startedAt: new Date().toISOString(), command: [process.execPath, ...args],
  baseURL: env.PLAYWRIGHT_BASE_URL, development: env.QAMAR_DEV_INJECTION === '1',
  environment: 'Windows headless desktop browser engines; emulated viewports/touch; no physical devices',
  workers: 1, retries: 0,
  workerSha256: createHash('sha256').update(await readFile('dist/sw.js')).digest('hex'),
};
async function sources(directory) {
  const result = [];
  for (const file of (await readdir(directory, { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
    const name = `${directory}/${file.name}`;
    if (file.isDirectory()) result.push(...await sources(name));
    else result.push({ name, sha256: createHash('sha256').update(await readFile(name)).digest('hex') });
  }
  return result;
}
metadata.testSources = await sources('e2e');
metadata.testSourcesSha256 = createHash('sha256').update(JSON.stringify(metadata.testSources)).digest('hex');
metadata.configSha256 = createHash('sha256').update(await readFile('playwright.config.ts')).digest('hex');
await writeFile(`${output}/run.json`, JSON.stringify(metadata, null, 2));
const child = spawn(process.execPath, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
let logWrites = Promise.resolve();
const record = chunk => {
  process.stdout.write(chunk);
  logWrites = logWrites.then(() => appendFile(`${output}/run.log`, chunk));
};
child.stdout.on('data', record);
child.stderr.on('data', record);
const code = await new Promise((done, reject) => { child.on('error', reject); child.on('close', done); });
await logWrites;
metadata.finishedAt = new Date().toISOString();
metadata.exitCode = code;
metadata.testSourcesUnchanged = JSON.stringify(metadata.testSources) === JSON.stringify(await sources('e2e'));
try { metadata.stats = JSON.parse(await readFile(`${output}/report.json`)).stats; } catch { metadata.reportMissing = true; }
await writeFile(`${output}/run.json`, JSON.stringify(metadata, null, 2));
process.exitCode = code ?? 1;
