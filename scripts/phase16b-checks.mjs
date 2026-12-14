import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Run after the browser collectors release the machine. Keep all prior reports.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = 'artifacts/phase-1-6b/verification';
const unitReport = `${output}/refreshed-unit.json`;
await mkdir(path.join(root, output), { recursive: true });
async function run(name, args) {
  const startedAt = new Date().toISOString();
  const log = `${output}/refreshed-${name}.log`;
  const execution = await new Promise((resolve, reject) => {
    const child = spawn('rtk', args, { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    child.stdout.on('data', bytes => { stdout += bytes; }); child.stderr.on('data', bytes => { stderr += bytes; });
    child.on('error', reject); child.on('close', code => resolve({ exitCode: code, stdout, stderr }));
  });
  await writeFile(path.join(root, log), execution.stdout + execution.stderr);
  return { command: `rtk ${args.join(' ')}`, startedAt, completedAt: new Date().toISOString(), exitCode: execution.exitCode, log, execution };
}
const typecheck = await run('typecheck', ['proxy', 'npm', 'run', 'typecheck']);
const lint = await run('lint', ['proxy', 'npm', 'run', 'lint', '--', '--format=json']);
const unit = await run('unit', ['proxy', 'npm', 'test', '--', '--maxWorkers=1', '--reporter=default', '--reporter=json', `--outputFile=${unitReport}`]);
const raw = JSON.parse(await readFile(path.join(root, unitReport), 'utf8'));
const assertions = raw.testResults.flatMap(file => file.assertionResults);
const counts = { configured: assertions.length, pass: assertions.filter(test => test.status === 'passed').length, fail: assertions.filter(test => test.status === 'failed').length, flaky: assertions.filter(test => test.status === 'passed' && (test.retryCount ?? 0) > 0).length, skip: assertions.filter(test => ['pending', 'skipped', 'todo', 'disabled'].includes(test.status)).length };
let lintDiagnostics;
try { lintDiagnostics = JSON.parse(lint.execution.stdout.slice(lint.execution.stdout.indexOf('{'))).diagnostics; } catch { /* Raw log remains authoritative if npm changes its prefix. */ }
if (lintDiagnostics) lint.diagnostics = { errors: lintDiagnostics.filter(diagnostic => diagnostic.severity === 'error').length, warnings: lintDiagnostics.filter(diagnostic => diagnostic.severity === 'warning').length };
for (const result of [typecheck, lint, unit]) delete result.execution;
const build = JSON.parse(await readFile(path.join(root, process.env.ADAPTIVE_REBUILD_OUTPUT ?? `${output}/integrity-rebuild.json`), 'utf8'));
const report = { at: new Date().toISOString(), environment: 'Windows desktop, local installed dependencies, serial static checks and one Vitest worker; no browser/device claim', typecheck, lint, build: { command: build.command, exitCode: build.exitCode, log: `${output}/integrity-rebuild.log`, report: `${output}/integrity-rebuild.json`, artifactSha256: build.artifactSha256, files: build.files.length, mismatches: build.mismatches.length }, unit: { ...unit, raw: unitReport, counts, retriesConfigured: 0, testFiles: raw.testResults.length } };
await writeFile(path.join(root, output, 'refreshed-checks.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ typecheck: typecheck.exitCode, lint: lint.exitCode, build: build.exitCode, unit: unit.exitCode, counts, lintDiagnostics: lint.diagnostics }));
assert.equal(typecheck.exitCode, 0); assert.equal(lint.exitCode, 0); assert.equal(build.exitCode, 0); assert.equal(unit.exitCode, 0);
assert.equal(counts.configured, raw.numTotalTests); assert.equal(counts.configured, counts.pass + counts.fail + counts.skip);
assert.equal(counts.fail, 0); assert.equal(counts.flaky, 0); assert.equal(counts.skip, 0);
