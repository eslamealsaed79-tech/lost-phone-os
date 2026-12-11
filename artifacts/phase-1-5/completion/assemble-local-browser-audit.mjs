import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

// Reconcile retained observations, never manufacture a Playwright suite report.
const root = 'artifacts/phase-1-5';
const directory = `${root}/completion`;
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const build = await read(`${directory}/build.json`);
const inventoryPath = `${directory}/local-browser-inventory.json`;
const inventory = await read(inventoryPath);
const key = item => JSON.stringify([item.project, item.file, item.titlePath]);
function cases(report) {
  const result = [];
  function visit(suite, parents = []) {
    const titles = suite.title === suite.file ? parents : [...parents, suite.title];
    for (const spec of suite.specs ?? []) for (const test of spec.tests) result.push({
      project: test.projectName, file: spec.file.replaceAll('\\', '/').replace(/^e2e\//, ''),
      titlePath: [...titles, spec.title], line: spec.line, test,
    });
    for (const nested of suite.suites ?? []) visit(nested, titles);
  }
  for (const suite of report.suites) visit(suite);
  return result;
}
const canonical = new Map(cases(inventory).map(({ test, ...item }) => [key(item), item]));
assert.equal(canonical.size, 204);
const observations = new Map([...canonical.keys()].map(id => [id, []]));
const sourceReports = [];
const add = (item, observation) => {
  const id = key(item);
  assert.ok(canonical.has(id), `Unknown case: ${id}`);
  observations.get(id).push(observation);
};
const logPath = `${root}/recovery/completion-verified-browser.log`;
const originalProcessPath = `${root}/recovery/completion-verified-browser-process.json`;
const originalProcess = await read(originalProcessPath);
assert.equal(originalProcess.status, 'timed-out');
const originalLog = await readFile(logPath, 'utf8');
const originalCounts = { passed: 0, failed: 0 };
const originalProjectCounts = {};
for (const line of originalLog.split(/\r?\n/)) {
  const match = line.match(/^\s+(ok|x)\s+(\d+)\s+\[(chromium|firefox|webkit)\]\s+›\s+(.+?):(\d+):(\d+)\s+›\s+(.+)\s+\((\d+(?:\.\d+)?)(ms|s|m)\)\s*$/);
  if (!match) continue;
  const [, outcome, ordinal, project, file, lineNumber, , title, durationText, unit] = match;
  const status = outcome === 'ok' ? 'passed' : 'failed';
  const item = { project, file: file.replaceAll('\\', '/').replace(/^e2e\//, ''), titlePath: title.split(' › ') };
  assert.equal(canonical.get(key(item))?.line, Number(lineNumber));
  add(item, { source: logPath, ordinal: Number(ordinal), status, durationSeconds: Number(durationText) * (unit === 'ms' ? 0.001 : unit === 'm' ? 60 : 1) });
  originalCounts[status]++;
  const projectCounts = originalProjectCounts[project] ??= { passed: 0, failed: 0 };
  projectCounts[status]++;
}
assert.deepEqual(originalCounts, { passed: 189, failed: 2 });
sourceReports.push({ path: logPath, kind: 'interrupted production suite console log', process: originalProcessPath,
  ...originalCounts, projects: originalProjectCounts, completed: 191, scheduled: 204,
  interruption: { status: originalProcess.status, limitMs: originalProcess.limitMs, elapsedMs: originalProcess.elapsedMs, code: originalProcess.code } });

for (const label of ['completion-ac041-control-corrected', 'completion-resumed-webkit-ac097', 'completion-resumed-webkit-tail']) {
  const path = `${root}/recovery/${label}.json`;
  const processPath = `${root}/recovery/${label}-process.json`;
  const report = await read(path), process = await read(processPath);
  assert.equal(process.code, 0); assert.equal(process.status, 'complete');
  assert.deepEqual(report.errors, []);
  for (const name of ['unexpected', 'skipped', 'flaky']) assert.equal(report.stats[name], 0);
  const items = cases(report);
  for (const { test, ...item } of items) {
    assert.equal(test.status, 'expected'); assert.equal(test.results.length, 1);
    assert.equal(test.results[0].status, 'passed'); assert.equal(test.results[0].retry, 0);
    add(item, { source: path, status: 'passed', durationMs: test.results[0].duration, retry: 0 });
  }
  sourceReports.push({ path, kind: 'targeted production Playwright report', process: processPath, cases: items.length, stats: report.stats });
}

const sourceFiles = [];
for (const item of build.sourceFiles) {
  const actual = digest(await readFile(item.name));
  assert.equal(actual, item.sha256, `Changed application source: ${item.name}`);
  sourceFiles.push({ name: item.name, sha256: actual });
}
const sourceSha256 = digest(JSON.stringify(sourceFiles));
assert.equal(sourceSha256, build.sourceSha256);
const outputFiles = [];
async function collect(path, prefix = '') {
  for (const entry of (await readdir(path, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const name = prefix + entry.name;
    if (entry.isDirectory()) await collect(`${path}/${entry.name}`, `${name}/`);
    else outputFiles.push({ name, sha256: digest(await readFile(`${path}/${entry.name}`)) });
  }
}
await collect('dist');
assert.deepEqual(outputFiles, build.files.map(({ name, sha256 }) => ({ name, sha256 })));
const artifact = digest(JSON.stringify(outputFiles.map(item => [item.name, item.sha256])));
assert.equal(artifact, build.sha256);

const auditedCases = [...canonical].map(([id, item]) => {
  const evidence = observations.get(id);
  const passing = evidence.filter(item => item.status === 'passed');
  assert.ok(passing.length, `No local passing evidence: ${id}`);
  return { ...item, status: 'covered-by-local-pass', selectedPass: passing.at(-1), observations: evidence };
});
const projects = Object.fromEntries(['chromium', 'firefox', 'webkit'].map(name => [name, auditedCases.filter(item => item.project === name).length]));
assert.deepEqual(projects, { chromium: 74, firefox: 65, webkit: 65 });
const historicalFailures = auditedCases.filter(item => item.observations.some(observation => observation.status === 'failed')).map(item => ({
  project: item.project, file: item.file, titlePath: item.titlePath,
  original: item.observations.find(observation => observation.status === 'failed'), subsequentPassingEvidence: item.selectedPass,
  diagnosis: item.titlePath.at(-1).startsWith('AC-041')
    ? 'Original coordinate selected WebKit Rewind; corrected ordinary accessible Play recording control retains actual native playback assertions. See docs/phase-1-5-ac041-native-control-review.md.'
    : 'Original 30-second compound test budget expired after real slider presses and reload; 60-second compound budget retains every action/assertion. Targeted WebKit case passed in 17.816 seconds.',
}));
const audit = {
  at: new Date().toISOString(), status: 'PASS_CUMULATIVE_COVERAGE',
  scope: '204 canonical production browser cases each have retained local passing evidence on unchanged application/output bytes; observations span an interrupted suite and targeted continuations.',
  singleComprehensiveLocalSuite: false,
  limitation: 'The original 204-case local run hit its 20-minute process deadline after 191 completed cases (189 passed, 2 failed); its failure status is preserved. This audit is a deduplicated evidence index, not a new Playwright run or replacement suite report. Independent comprehensive hosted CI is a separate gate.',
  inventory: { path: inventoryPath, method: 'Playwright test --list --reporter=json; enumeration only, no tests executed; listing statuses are not test outcomes', identity: 'project + relative file + complete exact title hierarchy', cases: canonical.size, projects },
  binding: { build: `${directory}/build.json`, sourceCommitRecordedByBuild: build.sourceCommit,
    originalRunApplicationCheckpoint: '3c3b4c3bbb68b2ccd4345a68aa210f681fa3eca7', earlierEquivalence: `${directory}/evidence-binding.json`,
    sourceSha256, applicationSourceFilesChecked: sourceFiles.length, applicationSourceAllMatch: true,
    artifact, outputFilesChecked: outputFiles.length, outputFilesAllMatch: true,
    serviceWorkerSha256: outputFiles.find(item => item.name === 'sw.js').sha256 },
  sources: sourceReports, historicalFailures,
  summary: { canonicalCases: canonical.size, casesWithPassingEvidence: auditedCases.length, projects,
    totalObservations: [...observations.values()].reduce((sum, items) => sum + items.length, 0), historicalFailedObservations: historicalFailures.length,
    missingCases: [], unknownCases: [], waivers: [] },
  cases: auditedCases,
};
await writeFile(`${directory}/local-browser-audit.json`, JSON.stringify(audit, null, 2) + '\n');
await writeFile(`${directory}/local-browser-audit.md`, `# Local production browser evidence audit\n\n11 December 2026 (Africa/Cairo). **204/204 canonical cases have cumulative local passing evidence:** Chromium 74, Firefox 65, WebKit 65. This is an evidence index across retained runs; **no single complete local 204-case pass is claimed**.\n\nThe original one-worker run reached its 20-minute process deadline after 191 completed cases: 189 passed and 2 WebKit failures (AC097 compound timeout, AC041 Rewind-coordinate interaction). Its failed/timed-out status and traces remain preserved. The corrected ordinary Play recording interaction passed 3/3 engines; corrected AC097 passed 1/1 WebKit; the previously unrun final 13 WebKit cases passed 13/13. Deduplication by project, relative file and complete exact title hierarchy matches the current 204-case Playwright enumeration, with no missing or unknown cases. The 208 total observations include 2 retained failures and 2 repeated passing AC041 cases.\n\nEvery recorded application source file (${sourceFiles.length}) and all ${outputFiles.length} production output files were rehashed and match the frozen build. Artifact: \`${artifact}\`; source inventory: \`${sourceSha256}\`. No application/media bytes changed or rebuild occurred for these continuations. Physical-device/manual checks and 23 undelivered media requests remain separate. Independent hosted comprehensive verification remains a separate completion gate.\n\nThe JSON audit contains every canonical identity, original observation and selected passing evidence. Sources:\n\n- Original run: [log](../recovery/completion-verified-browser.log), [process](../recovery/completion-verified-browser-process.json).\n- AC041 correction: [report](../recovery/completion-ac041-control-corrected.json).\n- WebKit AC097 continuation: [report](../recovery/completion-resumed-webkit-ac097.json).\n- WebKit final 13 continuation: [report](../recovery/completion-resumed-webkit-tail.json).\n- [Canonical enumeration](local-browser-inventory.json) was collected using \`--list\`; its listing statuses do not represent executed or skipped tests.\n- [Build binding](build.json), [prior unchanged-byte binding](evidence-binding.json), [machine-readable audit](local-browser-audit.json).\n`);
console.log(JSON.stringify({ status: audit.status, ...audit.summary, binding: audit.binding }, null, 2));
