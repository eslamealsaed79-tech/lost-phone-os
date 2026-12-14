import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, readdir, stat, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Hash actual bytes, including public media. Evidence/docs are deliberately not
// build inputs; test/collector sources have their own independent manifest.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv[2] ?? 'final';
assert(['snapshot', 'rebuild', 'final'].includes(mode), 'Use snapshot, rebuild or final');
const evidence = 'artifacts/phase-1-6b/verification';
const initialPath = `${evidence}/integrity-initial.json`;
const rebuildPath = process.env.ADAPTIVE_REBUILD_OUTPUT ?? `${evidence}/integrity-rebuild.json`;
const finalPath = process.env.ADAPTIVE_INTEGRITY_OUTPUT ?? `${evidence}/integrity-final.json`;
const baseURL = process.env.ADAPTIVE_BASE_URL ?? 'http://127.0.0.1:4186/lost-phone-os/';
const expectedArtifact = 'e75a2ce54cf96167a44b287680cf174a0d5ceef5c73db76a1255f8704e54b41d';
const appRoots = ['src', 'public', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json', 'scripts/build-offline.mjs'];
const verificationRoots = ['e2e', 'scripts', 'playwright.config.ts', 'vitest.config.ts'];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const readJSON = async name => JSON.parse(await readFile(path.join(root, name), 'utf8'));
const putJSON = (name, value) => writeFile(path.join(root, name), JSON.stringify(value, null, 2) + '\n');
async function exists(name) { try { await stat(path.join(root, name)); return true; } catch { return false; } }
async function filesIn(directory, prefix = '') {
  const result = [];
  // This is the existing collector's directory traversal/hash convention.
  for (const entry of (await readdir(path.join(directory, prefix), { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const name = path.join(prefix, entry.name);
    if (entry.isDirectory()) result.push(...await filesIn(directory, name));
    else if (entry.isFile()) {
      const bytes = await readFile(path.join(directory, name));
      result.push({ name: name.replaceAll('\\', '/'), bytes: bytes.length, sha256: sha(bytes) });
    }
  }
  return result;
}
async function manifest(roots) {
  const result = [];
  for (const name of roots) {
    const metadata = await stat(path.join(root, name));
    if (metadata.isDirectory()) result.push(...(await filesIn(path.join(root, name))).map(file => ({ ...file, name: `${name}/${file.name}` })));
    else { const bytes = await readFile(path.join(root, name)); result.push({ name, bytes: bytes.length, sha256: sha(bytes) }); }
  }
  result.sort((a, b) => a.name.localeCompare(b.name));
  return { sha256: sha(JSON.stringify(result)), files: result };
}
function differences(expected, actual) {
  const wanted = new Map(expected.map(file => [file.name, file]));
  const got = new Map(actual.map(file => [file.name, file]));
  return [...new Set([...wanted.keys(), ...got.keys()])].filter(name => JSON.stringify(wanted.get(name)) !== JSON.stringify(got.get(name))).map(name => ({ name, expected: wanted.get(name) ?? null, actual: got.get(name) ?? null }));
}
async function rtk(args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn('rtk', args, { cwd: root, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    child.stdout.on('data', bytes => { stdout += bytes; }); child.stderr.on('data', bytes => { stderr += bytes; });
    child.on('error', reject); child.on('close', code => code === 0 ? resolve(stdout) : reject(new Error(`rtk ${args.join(' ')} exited ${code}: ${stderr}`)));
    child.stdin.end(input);
  });
}
async function gitSourceIdentity(files) {
  // Git can normalize text line endings when staging. Bind the raw tested
  // worktree bytes above and Git's canonical blob identities separately.
  const hashes = (await rtk(['proxy', 'git', 'hash-object', '--stdin-paths'], files.map(file => file.name).join('\n') + '\n')).trim().split(/\r?\n/);
  assert.equal(hashes.length, files.length);
  const canonicalFiles = files.map((file, i) => ({ name: file.name, gitBlobSha1: hashes[i] }));
  const index = new Map((await rtk(['proxy', 'git', 'ls-files', '--stage', '-z'])).split('\0').filter(Boolean).map(entry => {
    const match = entry.match(/^\d+ ([a-f\d]+) 0\t(.+)$/s);
    return match ? [match[2], match[1]] : [entry, null];
  }));
  const indexMismatches = canonicalFiles.filter(file => index.get(file.name) !== file.gitBlobSha1).map(file => ({ ...file, indexedBlobSha1: index.get(file.name) ?? null }));
  return { checkoutPolicy: 'Windows core.autocrlf=true; public/** -text. The artifact binds actual working-tree bytes. Raw source and canonical Git blob identities are recorded separately; no cross-platform byte-identical build claim.', canonicalSha256: sha(JSON.stringify(canonicalFiles)), canonicalFiles, indexMismatches, indexVerificationRequired: process.env.ADAPTIVE_VERIFY_INDEX === '1' };
}
async function distAndHTTP() {
  const files = await filesIn(path.join(root, 'dist'));
  const artifactSha256 = sha(JSON.stringify(files));
  const worker = await readFile(path.join(root, 'dist/sw.js'), 'utf8');
  const workerVersion = worker.match(/const CACHE_NAME = CACHE_PREFIX \+ "([a-f\d]+)";/)?.[1];
  const historical = await readJSON('artifacts/phase-1-6b/release-matrix/binding.json');
  const mismatches = differences(historical.files, files);
  const responses = [];
  for (const file of files) {
    const response = await fetch(new URL(file.name.split('/').map(encodeURIComponent).join('/'), baseURL), { cache: 'no-store' });
    const bytes = Buffer.from(await response.arrayBuffer());
    responses.push({ name: file.name, status: response.status, bytes: bytes.length, sha256: sha(bytes), matches: response.status === 200 && bytes.length === file.bytes && sha(bytes) === file.sha256 });
  }
  return { artifactSha256, workerVersion, workerSha256: sha(worker), files, historicalBinding: 'release-matrix/binding.json', historicalArtifactSha256: historical.artifactSha256, historicalMismatches: mismatches, baseURL, responses, httpMismatches: responses.filter(response => !response.matches) };
}
const buildInputs = await manifest(appRoots);
const verificationSources = await manifest(verificationRoots);
await mkdir(path.join(root, evidence), { recursive: true });

if (mode === 'snapshot') {
  assert(!await exists(initialPath), 'Initial snapshot is immutable; it already exists');
  const historicalDirs = ['after', 'after-first', 'after-matrix-01', 'after-system-01', 'app-details', 'before', 'before-interrupted-01', 'c8-capabilities', 'final-matrix', 'final-system', 'final-system-02', 'pwa', 'release-capabilities', 'release-gesture-fixture', 'release-matrix', 'release-system', 'release-system-confirmed'];
  const historicalVerification = ['development-results', 'output-collision-traces', 'production-release-results', 'production-results', 'development-final.json', 'development-final.log', 'development-gate-server-stopped.log', 'development-gate.json', 'lint.json', 'production-final.log', 'production-gate-interrupted-before-freeze.log', 'production-gate-output-collision.log', 'production-release.log'];
  const preservationRoots = [...historicalDirs.map(name => `artifacts/phase-1-6b/${name}`), ...historicalVerification.map(name => `${evidence}/${name}`)];
  const historicalEvidence = await manifest((await Promise.all(preservationRoots.map(async name => await exists(name) ? name : null))).filter(Boolean));
  // Reports/indexes that will be updated retain the incoming bytes separately.
  const incoming = ['RESUME.md', 'docs/phase-1-6b-acceptance.md', 'docs/phase-1-6b-adaptive.md', 'artifacts/phase-1-6b/index.html', 'artifacts/phase-1-6b/acceptance-matrix.json', `${evidence}/summary.json`];
  const archivedMutableFiles = [];
  for (const originalPath of incoming) {
    const preservedPath = `${evidence}/incoming-checkpoint/${originalPath}`;
    await mkdir(path.dirname(path.join(root, preservedPath)), { recursive: true });
    await copyFile(path.join(root, originalPath), path.join(root, preservedPath));
    const bytes = await readFile(path.join(root, preservedPath));
    archivedMutableFiles.push({ originalPath, preservedPath, bytes: bytes.length, sha256: sha(bytes) });
  }
  const artifact = await distAndHTTP();
  await putJSON(initialPath, { at: new Date().toISOString(), mode, buildInputs, verificationSources, historicalEvidence, archivedMutableFiles, artifact });
  assert.equal(artifact.artifactSha256, expectedArtifact);
  assert.deepEqual(artifact.historicalMismatches, []);
  assert.deepEqual(artifact.httpMismatches, []);
  console.log(JSON.stringify({ mode, buildInputFiles: buildInputs.files.length, buildInputSha256: buildInputs.sha256, historicalFiles: historicalEvidence.files.length, artifactSha256: artifact.artifactSha256, distFiles: artifact.files.length, httpMatched: artifact.responses.length }));
} else if (mode === 'rebuild') {
  assert(!await exists(rebuildPath), 'Rebuild proof is immutable; it already exists');
  const initial = await readJSON(initialPath);
  assert.deepEqual(differences(initial.buildInputs.files, buildInputs.files), [], 'Build inputs changed since initial snapshot');
  const project = await mkdtemp(path.join(tmpdir(), 'qamar-phase16b-rebuild-'));
  for (const file of buildInputs.files) {
    const destination = path.join(project, file.name);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(path.join(root, file.name), destination);
  }
  const copied = [];
  for (const file of buildInputs.files) { const bytes = await readFile(path.join(project, file.name)); copied.push({ name: file.name, bytes: bytes.length, sha256: sha(bytes) }); }
  assert.deepEqual(copied, buildInputs.files, 'Independent project must contain exact source bytes');
  // Dependency versions are identical to those used for the frozen artifact.
  // Vite's transform cache is project scoped; no existing dist is copied.
  await symlink(path.join(root, 'node_modules'), path.join(project, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  const startedAt = new Date().toISOString();
  const execution = await new Promise((resolve, reject) => {
    const child = spawn('rtk', ['npm', 'run', 'build'], { cwd: project, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    child.stdout.on('data', bytes => { stdout += bytes; }); child.stderr.on('data', bytes => { stderr += bytes; });
    child.on('error', reject); child.on('close', code => resolve({ code, stdout, stderr }));
  });
  await writeFile(path.join(root, evidence, 'integrity-rebuild.log'), execution.stdout + execution.stderr);
  const report = { startedAt, completedAt: new Date().toISOString(), project, command: 'rtk npm run build', exitCode: execution.code, nodeVersion: process.version, platform: process.platform, dependencyPolicy: 'Same installed node_modules (package-lock.json and package.json hashed); fresh source project, no prior dist, unchanged full build command', buildInputs, copiedSourceSha256: sha(JSON.stringify(copied)), artifactSha256: null, files: [], mismatches: [] };
  if (execution.code === 0) {
    report.files = await filesIn(path.join(project, 'dist'));
    report.artifactSha256 = sha(JSON.stringify(report.files));
    report.mismatches = differences(initial.artifact.files, report.files);
  }
  report.sourceAfterBuild = await manifest(appRoots);
  report.sourceChanges = differences(buildInputs.files, report.sourceAfterBuild.files);
  await putJSON(rebuildPath, report);
  assert.equal(execution.code, 0, 'Independent build failed; see integrity-rebuild.log');
  assert.deepEqual(report.mismatches, [], 'Independent output differs from tested dist');
  assert.equal(report.artifactSha256, expectedArtifact);
  assert.deepEqual(report.sourceChanges, []);
  console.log(JSON.stringify({ mode, sourceSha256: buildInputs.sha256, artifactSha256: report.artifactSha256, rebuiltFilesMatched: report.files.length, exitCode: execution.code }));
} else {
  const initial = await readJSON(initialPath);
  const rebuild = await readJSON(rebuildPath);
  const artifact = await distAndHTTP();
  const historicalChanges = [];
  for (const file of initial.historicalEvidence.files) {
    try { const bytes = await readFile(path.join(root, file.name)); if (bytes.length !== file.bytes || sha(bytes) !== file.sha256) historicalChanges.push(file.name); }
    catch { historicalChanges.push(file.name); }
  }
  const archivedChanges = [];
  for (const file of initial.archivedMutableFiles) {
    try { const bytes = await readFile(path.join(root, file.preservedPath)); if (bytes.length !== file.bytes || sha(bytes) !== file.sha256) archivedChanges.push(file.originalPath); }
    catch { archivedChanges.push(file.originalPath); }
  }
  const sourceChanges = differences(initial.buildInputs.files, buildInputs.files);
  const rebuiltSourceChanges = differences(rebuild.buildInputs.files, buildInputs.files);
  const rebuiltArtifactChanges = differences(rebuild.files, artifact.files);
  const gitIdentity = await gitSourceIdentity(buildInputs.files);
  const report = { at: new Date().toISOString(), mode, buildInputs, verificationSources, gitIdentity, sourceChanges, rebuiltSourceChanges, rebuiltArtifactChanges, artifact, historicalPreservation: { initialManifest: initialPath, filesChecked: initial.historicalEvidence.files.length, historicalChanges, archivedFilesChecked: initial.archivedMutableFiles.length, archivedChanges }, reproducibility: { report: rebuildPath, exitCode: rebuild.exitCode, sourceSha256: rebuild.buildInputs.sha256, artifactSha256: rebuild.artifactSha256, rebuiltFiles: rebuild.files.length }, statement: 'Final app/build input bytes reproduce all tested production artifact bytes; each frozen dist file also matches its HTTP response. Source hash and artifact hash represent different manifests and are not expected to equal one another.' };
  await putJSON(finalPath, report);
  assert.deepEqual(sourceChanges, []); assert.deepEqual(rebuiltSourceChanges, []); assert.deepEqual(rebuiltArtifactChanges, []);
  assert.equal(rebuild.exitCode, 0); assert.equal(artifact.artifactSha256, expectedArtifact);
  assert.deepEqual(artifact.historicalMismatches, []); assert.deepEqual(artifact.httpMismatches, []);
  assert.deepEqual(historicalChanges, []); assert.deepEqual(archivedChanges, []);
  if (gitIdentity.indexVerificationRequired) assert.deepEqual(gitIdentity.indexMismatches, [], 'Staged Git source must represent the tested working source after normal checkout filters');
  console.log(JSON.stringify({ mode, sourceSha256: buildInputs.sha256, artifactSha256: artifact.artifactSha256, filesMatched: artifact.files.length, historicalFilesPreserved: initial.historicalEvidence.files.length, report: finalPath }));
}
