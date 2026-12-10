import { spawn } from 'node:child_process';
import { mkdir, open } from 'node:fs/promises';
import { resolve } from 'node:path';

const label = process.argv[2] ?? 'remaining-engines';
const args = process.argv.slice(3);
const directory = resolve('artifacts/phase-1-5/tests');
await mkdir(directory, { recursive: true });
const log = await open(resolve(directory, `${label}.log`), 'w');
const child = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...args, '--workers', '1', '--reporter', 'json', '--output', resolve(directory, label)], {
  env: { ...process.env, PLAYWRIGHT_BASE_URL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4174/lost-phone-os/', PLAYWRIGHT_JSON_OUTPUT_FILE: resolve(directory, `${label}.json`) },
  stdio: ['ignore', log.fd, log.fd],
});
const exitCode = await new Promise(resolve => child.on('exit', resolve));
await log.close();
console.log(`${label}: exit ${exitCode}; JSON and log in ${directory}`);
process.exitCode = exitCode ?? 1;
