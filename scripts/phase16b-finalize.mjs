import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

// Read immutable evidence first. Nothing below writes into any Playwright run.
const root = 'artifacts/phase-1-6b';
const verification = root + '/verification';
const production = process.argv[2] ?? verification + '/production-complete-02';
const development = process.argv[3] ?? verification + '/development-final.json';
const engines = ['chromium', 'firefox', 'webkit'];
const preview = 'http://127.0.0.1:4186/lost-phone-os/';
const devServer = 'http://127.0.0.1:4188/lost-phone-os/';
const json = async path => JSON.parse(await readFile(path, 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const hashFile = async path => sha(await readFile(path));
const repoPath = path => relative('.', path).replaceAll('\\', '/');
async function verify(path, digest) {
  assert.equal(await hashFile(path), digest, path);
  return { path, sha256: digest };
}
const initial = await json(verification + '/integrity-initial.json');
const rebuild = await json(verification + '/integrity-rebuild.json');
const artifactSha256 = initial.artifact.artifactSha256;
const workerSha256 = initial.artifact.files.find(file => file.name === 'sw.js').sha256;
const configSha256 = await hashFile('playwright.config.ts');
const historical = new Map(initial.historicalEvidence.files.map(file => [file.name, file.sha256]));
const recovery = await json(verification + '/recovery-20261214/manifest.json');
for (const record of recovery) await verify(record.preserved, record.sha256);
assert.equal(rebuild.exitCode, 0);
assert.equal(initial.buildInputs.files.length, 187);
assert.equal(sha(JSON.stringify(initial.buildInputs.files)), initial.buildInputs.sha256);
assert.equal(rebuild.copiedSourceSha256, initial.buildInputs.sha256);
assert.deepEqual(rebuild.buildInputs, initial.buildInputs);
assert.equal(initial.artifact.files.length, 107);
assert.equal(sha(JSON.stringify(initial.artifact.files)), artifactSha256);
assert.equal(rebuild.artifactSha256, artifactSha256);
assert.deepEqual(rebuild.files, initial.artifact.files);
for (const file of initial.buildInputs.files) await verify(file.name, file.sha256);
for (const file of initial.artifact.files) await verify('dist/' + file.name, file.sha256);
for (const name of ['playwright.config.ts', 'e2e/native-motion.spec.ts']) {
  await verify(name, initial.verificationSources.files.find(file => file.name === name).sha256);
}

const gesture = 'pointer gestures page Home, return Home, open multitasking and pull notifications';
const devTitle = 'locking or an incoming call during a held gesture cancels it before release can navigate @dev-injection';
const touch = 'browser-owned touch capture survives icon-to-screen transfer, and native touch scrolling remains available';
const wheel = 'native app wheel scrolling is retained without shell gestures or accidental navigation';
const cdpReason = 'CDP touch injection is Chromium-specific; deterministic gesture streams run on every engine.';
const allowedSkips = [
  { engine: 'firefox', title: touch, reason: cdpReason },
  { engine: 'webkit', title: touch, reason: cdpReason },
  { engine: 'webkit', title: wheel, reason: 'Playwright mobile WebKit does not support mouse.wheel; native touch scrolling is covered in Chromium only.' },
];
function collect(suites) {
  return suites.flatMap(suite => [
    ...suite.specs.flatMap(spec => spec.tests.map(test => ({ ...test, title: spec.title, file: spec.file }))),
    ...collect(suite.suites ?? []),
  ]);
}
const caseKey = row => [row.projectName, row.file, row.title].join('|');
function counts(rows) {
  const count = status => rows.filter(row => row.status === status).length;
  const skip = count('skipped');
  return { configured: rows.length, executed: rows.length - skip, pass: count('expected'), fail: count('unexpected'),
    flaky: count('flaky'), skip, retries: rows.reduce((sum, row) => sum + row.results.length - 1, 0) };
}
async function browserReport(path, { pass, fail = 0, full = false, dev = false, projects = engines }) {
  const { config, stats, errors, suites } = await json(path);
  const rows = collect(suites);
  const skip = full ? allowedSkips.length : 0;
  assert.deepEqual(errors, [], path);
  assert.equal(config.workers, 1);
  assert.equal(config.metadata.actualWorkers, 1);
  assert.deepEqual(config.filteredProjects.map(p => p.name).sort(), projects);
  for (const project of config.filteredProjects) {
    assert.equal(project.retries, 0);
    assert.equal(project.repeatEach, 1);
    assert.equal(project.use.baseURL, dev ? devServer : preview);
  }
  assert.deepEqual([stats.expected, stats.unexpected, stats.flaky, stats.skipped], [pass, fail, 0, skip], path);
  const totals = counts(rows);
  assert.deepEqual(totals, { configured: pass + fail + skip, executed: pass + fail, pass, fail, flaky: 0, skip, retries: 0 }, path);
  assert.equal(new Set(rows.map(caseKey)).size, rows.length, 'Duplicate Playwright case in ' + path);
  const skippedCases = [];
  for (const row of rows) {
    const [attempt] = row.results;
    assert.equal(row.results.length, 1);
    assert.equal(attempt.retry, 0);
    assert(projects.includes(row.projectName));
    assert.equal(row.title.includes('@dev-injection'), dev);
    assert.equal(row.expectedStatus, row.status === 'skipped' ? 'skipped' : 'passed');
    assert.equal(attempt.status, { expected: 'passed', skipped: 'skipped', unexpected: 'failed' }[row.status], caseKey(row));
    if (row.status !== 'unexpected') {
      assert.deepEqual(attempt.errors, [], caseKey(row));
      assert(!attempt.error);
    }
    if (row.status === 'skipped') {
      assert.equal(row.file, 'native-motion.spec.ts');
      const reasons = row.annotations.filter(a => a.type === 'skip');
      assert.equal(reasons.length, 1);
      skippedCases.push({ engine: row.projectName, title: row.title, reason: reasons[0].description });
    }
  }
  assert.deepEqual(skippedCases, full ? allowedSkips : []);
  const summary = { ...totals, report: repoPath(path), sha256: await hashFile(path), workers: config.workers };
  if (!dev) {
    const run = await json(path.replace(/report\.json$/, 'run.json'));
    assert.equal(run.exitCode, fail ? 1 : 0);
    assert(run.finishedAt && run.testSourcesUnchanged);
    assert.deepEqual(run.stats, stats);
    assert.equal(run.workers, 1);
    assert.equal(run.retries, 0);
    assert.equal(run.development, false);
    assert.equal(run.baseURL, preview);
    assert.equal(run.workerSha256, workerSha256);
    assert.equal(run.configSha256, configSha256);
    assert.equal(sha(JSON.stringify(run.testSources)), run.testSourcesSha256);
    assert.deepEqual(run.command.slice(2), config.argv.slice(2));
    if (full) {
      assert.deepEqual(run.command.slice(2), ['test', '--workers=1', '--retries=0', '--reporter=list,json',
        '--output=' + repoPath(path).replace(/report\.json$/, 'results')]);
      summary.engines = Object.fromEntries(engines.map(engine => [engine, counts(rows.filter(row => row.projectName === engine))]));
      assert.deepEqual(engines.map(engine => summary.engines[engine].configured), [95, 86, 86]);
      summary.skippedCases = skippedCases;
    }
    summary.testSourcesSha256 = run.testSourcesSha256;
    summary.configSha256 = run.configSha256;
    summary.workerSha256 = run.workerSha256;
    const files = (await readdir('e2e', { recursive: true, withFileTypes: true })).filter(f => f.isFile())
      .map(f => repoPath(f.parentPath + '/' + f.name));
    assert.deepEqual(run.testSources.map(file => file.name).sort(), files.sort());
    for (const file of run.testSources) {
      // Only the full final run must bind every current test. A probe or historical
      // run can predate unrelated edits. The failed gesture source was archived.
      if (full && !fail || rows.some(row => 'e2e/' + row.file === file.name) || file.name === 'e2e/browser-mode.ts') {
        const old = fail && recovery.find(item => item.file === file.name);
        await verify(old ? old.preserved : file.name, file.sha256);
      }
    }
  }
  return { rows, summary };
}

const finalRun = await browserReport(production + '/report.json', { full: true, pass: 264 });
const first = await browserReport(verification + '/production-complete-01/report.json', { full: true, pass: 261, fail: 3 });
assert.deepEqual(finalRun.rows.map(caseKey).sort(), first.rows.map(caseKey).sort());
const gestures = await browserReport(verification + '/gesture-02/report.json', { pass: 3 });
const firefox = await browserReport(verification + '/browser-mode-probe/report.json', { pass: 2, projects: ['firefox'] });
assert.deepEqual(firefox.rows.map(row => row.title).sort(), [
  'Browser has touch-sized controls and distinct local templates with working history',
  'Calendar Escape cancels only the active editor and preserves the original event',
]);
const dev = await browserReport(development, { dev: true, pass: 3 });
assert(dev.rows.every(row => row.file === 'native-motion.spec.ts' && row.title === devTitle));
assert.deepEqual(dev.rows.map(row => row.projectName).sort(), engines);
await verify(development, historical.get(verification + '/development-final.json'));
const saved = initial.archivedMutableFiles.find(file => file.originalPath === verification + '/summary.json');
await verify(saved.preservedPath, saved.sha256);
const prior = await json(saved.preservedPath);
assert.equal(prior.releaseArtifactSha256, artifactSha256);
assert.equal(prior.developmentGate.exitCode, 0);
assert.equal(prior.developmentGate.raw, 'development-final.json');
dev.summary.basis = 'Reused completed development run on its own Vite server. The original report, native-motion spec and configuration match the checkpoint.';

const checks = await json(verification + '/refreshed-checks.json');
for (const check of [checks.unit, checks.lint, checks.typecheck, checks.build]) assert.equal(check.exitCode, 0);
assert.equal(checks.lint.diagnostics.errors, 0);
assert.equal(checks.build.artifactSha256, artifactSha256);
const units = await json(checks.unit.raw);
const assertions = units.testResults.flatMap(file => file.assertionResults);
assert.equal(units.success, true);
assert.equal(units.testResults.length, 24);
assert.equal(assertions.length, 238);
assert(units.testResults.every(file => file.status === 'passed'));
assert(assertions.every(test => test.status === 'passed' && test.failureMessages.length === 0));
assert.deepEqual([units.numPassedTests, units.numFailedTests, units.numPendingTests, units.numTodoTests], [238, 0, 0, 0]);
assert.equal(checks.unit.retriesConfigured, 0);
const allPassed = count => ({ configured: count, executed: count, pass: count, fail: 0, flaky: 0, skip: 0, retries: 0 });
const matrixPath = root + '/release-matrix-complete/report.json';
const matrix = await json(matrixPath);
const systemPath = root + '/release-system-complete/report.json';
const system = await json(systemPath);
const capabilitiesPath = root + '/release-capabilities/report.json';
const capabilities = await json(capabilitiesPath);
const originalPath = root + '/release-matrix/report.json';
const original = await json(originalPath);
for (const path of [originalPath, capabilitiesPath]) await verify(path, historical.get(path));
for (const evidence of [matrix, original, system, capabilities]) assert.equal(evidence.artifactSha256, artifactSha256);
for (const directory of ['release-matrix', 'release-matrix-complete', 'release-system-complete']) {
  const binding = await json(root + '/' + directory + '/binding.json');
  assert.equal(binding.baseURL, preview);
  assert.equal(binding.artifactSha256, artifactSha256);
  assert.deepEqual(binding.files, initial.artifact.files);
  assert.deepEqual(binding.httpFailures, []);
}
for (const report of [matrix, system]) {
  assert.equal(report.baseURL, preview);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.failures, []);
  assert(report.finishedAt);
}
const sizes = ['small-phone','large-phone','phone-landscape','small-landscape','tablet','desktop'];
const apps = ['messages','photos','notes','files','phone','contacts','mail','browser','social','maps','voice-memos','calendar','clock','calculator','settings'];
const keys = sizes.flatMap(size => ['en','ar'].flatMap(language => ['light','dark'].flatMap(theme => apps.map(id => [size,language,theme].join('-') + '/' + id))));
for (const report of [original, matrix]) assert.deepEqual(report.cases.map(row => row.variant + '/' + row.id).sort(), keys.sort());
assert.equal(original.cases.filter(row => row.status === 'PASS').length, 358);
assert.equal(original.cases.filter(row => row.status === 'FAIL').length, 2);
assert.deepEqual(matrix.counts, allPassed(360));
assert(matrix.cases.every(row => row.status === 'PASS' && [row.root, row.detail].every(view =>
  view.horizontalOverflow === false && view.debugBridge === false && view.language === row.language && view.theme === row.theme)));
assert.equal(matrix.captures.length, 219);
for (const capture of matrix.captures) await verify(root + '/release-matrix-complete/' + capture.path, capture.sha256);
assert.deepEqual(system.system.map(row => row.engine).sort(), engines);
assert(system.system.every(row => row.status === 'PASS' && row.gestureOutcome === 'home' && row.stages.length && row.stages.every(stage => stage.finishedAt)));
assert.deepEqual(capabilities.failures, []);
assert.deepEqual(capabilities.cases.map(row => row.name).sort(), [
  'compact-desktop-manual-rotation', 'deferred-install-prompt', 'standalone-capability-fixture', 'unsupported-fullscreen-ios-guidance',
]);
assert(capabilities.cases.every(row => row.status === 'PASS' && row.checks.length));

// Validate original files even when their diagnoses were necessarily inconclusive.
async function verifyReferences(value) {
  if (!value || typeof value !== 'object') return 0;
  if (value.path && value.sha256) {
    await verify(value.path, value.sha256);
    return 1;
  }
  let checked = 0;
  for (const item of Object.values(value)) checked += await verifyReferences(item);
  return checked;
}
const auditPath = verification + '/checkpoint-audit.json';
await verify(auditPath, recovery.find(record => record.file === auditPath).sha256);
const audit = await json(auditPath);
const tracePath = verification + '/checkpoint-trace-audit.json';
const traces = await json(tracePath);
const collectorPath = audit.collectorLedgerReview.ledger;
const collectors = await json(collectorPath);
assert.equal(collectors.artifactSha256, artifactSha256);
assert.equal(collectors.resolutions.length, 10);
assert(collectors.resolutions.every(item => item.originalStatus === 'FAIL' && item.status === 'RESOLVED_BY_INDEPENDENT_CONFIRMATION'
  && item.confirmations.length && item.confirmations.every(confirmation => confirmation.status === 'PASS')));
assert.equal(await verifyReferences(collectors), audit.collectorLedgerReview.evidenceHashReferences);
await verify(audit.originalRun.log, audit.originalRun.sha256);
for (const file of (await json(audit.historicalEvidencePreservation.manifest)).files) await verify(file.preserved, file.sha256);
await verifyReferences(audit.otherAttempts);
function confirmation(run, engine, title) {
  const matches = run.rows.filter(row => row.projectName === engine && row.title === title);
  assert.equal(matches.length, 1, 'Missing or ambiguous confirmation for ' + engine + ' ' + title);
  const [match] = matches;
  assert.equal(match.status, 'expected');
  return { report: run.summary.report, engine, file: match.file, title, status: 'PASS', attempts: match.results.length,
    retry: match.results[0].retry, durationMs: match.results[0].duration };
}
assert.equal(audit.failureCases.length, 16);
assert.equal(new Set(audit.failureCases.map(item => item.case)).size, 16);
const failureCases = [];
for (const failure of audit.failureCases) {
  const evidence = failure.originalEvidence;
  const context = await readFile(evidence.context, 'utf8');
  const title = context.match(/- Name: (.+)/)[1].split(' >> ').slice(1).join(' >> ').trim();
  const engine = failure.case.match(/-(chromium|firefox|webkit)$/)[1];
  const digests = [];
  for (const path of [evidence.trace, evidence.context, evidence.screenshot]) digests.push(await verify(path, historical.get(path)));
  assert.equal(evidence.traceSha256, historical.get(evidence.trace));
  const trace = traces.find(item => item.case === failure.case);
  assert(trace.errors.length);
  failureCases.push({ ...failure, originalStatus: 'FAIL', originalErrors: trace.errors, digests,
    resolutionVerification: confirmation(finalRun, engine, title) });
}
const related = {
  'production-before-freeze-interrupted': finalRun.summary,
  'production-output-collision-interrupted': confirmation(finalRun, 'chromium', 'all 15 apps retain working local interactions, Home return, and suspended navigation'),
  'production-final-interrupted-server404': confirmation(finalRun, 'chromium', 'AC-055 known internal message URLs route locally and unknown URLs remain inert'),
  'development-server-stopped-original': confirmation(dev, 'chromium', devTitle),
};
assert.deepEqual(audit.otherAttempts.map(item => item.id).sort(), Object.keys(related).sort());
const otherAttempts = audit.otherAttempts.map(item => ({ ...item, resolutionVerification: related[item.id] }));
const serialFailures = [];
for (const row of first.rows.filter(row => row.status === 'unexpected')) {
  assert.equal(row.title, gesture);
  assert.equal(row.file, 'phone-smoke.spec.ts');
  const attempt = row.results[0];
  const error = stripVTControlCharacters(attempt.error.message);
  assert.match(error, /unexpected value "null"/);
  assert.match(attempt.error.stack, /phone-smoke\.spec\.ts:169:9/);
  const attachments = {};
  for (const attachment of attempt.attachments) {
    // Playwright records absolute Windows paths. Keep links relative to the repo.
    const absolute = attachment.path.replaceAll('\\', '/');
    const path = absolute.slice(absolute.indexOf(root + '/'));
    const record = recovery.find(item => item.file === path);
    assert(record, 'Missing evidence hash for ' + path);
    attachments[attachment.name] = await verify(path, record.sha256);
  }
  assert(attachments.trace && attachments.screenshot && attachments['error-context']);
  serialFailures.push({ engine: row.projectName, title: row.title, originalStatus: 'FAIL', originalError: error,
    originalEvidence: { report: first.summary.report, ...attachments },
    diagnosis: 'The first idle wait timed out before any swipe. Motion starts with an empty flights map and creates data-motion-count only when publishing its count. Fresh Home had no attribute.',
    correction: 'Require a visible initial screen with either no counter or zero flights. After gestures, waits still require explicit zero. The page, quick swipe, held swipe and notification assertions remain in place.',
    targetedVerification: confirmation(gestures, row.projectName, row.title),
    resolutionVerification: confirmation(finalRun, row.projectName, row.title) });
}
assert.deepEqual(serialFailures.map(item => item.engine).sort(), engines);

const at = new Date().toISOString();
const ledgerPath = verification + '/resolution-ledger.json';
const ledger = {
  at, artifactSha256, auditPath, tracePath, originalRun: audit.originalRun, failureCases, otherAttempts,
  firstCompleteRun: first.summary, serialFailures, finalRun: finalRun.summary,
  collectors: { ledger: collectorPath, resolutions: collectors.resolutions.length, evidenceHashReferences: audit.collectorLedgerReview.evidenceHashReferences },
  unresolvedAutomatedFailures: [],
  interpretation: 'Original failures remain failures in their source reports. Each affected case has a separate successful confirmation. Incomplete attempts are excluded from final totals. The old traces cannot prove the cause of every timing delay, browser teardown stall or change in audio playback. The collector ledger records equivalent limits on historical timing data.',
};
const acceptance = {
  at, artifactSha256, authoritativeReport: 'release-matrix-complete/report.json', counts: matrix.counts,
  originalReport: 'release-matrix/report.json', originalPass: 358, originalFail: 2,
  cases: matrix.cases.map(row => ({ ...row, sourceReport: 'release-matrix-complete/report.json' })),
};
const result = {
  at, branch: audit.branch, sourceSha256: initial.buildInputs.sha256, artifactSha256, workerSha256,
  appMatrix: { ...matrix.counts, report: matrixPath }, production: finalRun.summary,
  adaptiveSystem: { ...allPassed(system.system.length), report: systemPath }, developmentGate: dev.summary,
  syntheticCapabilities: { ...allPassed(capabilities.cases.length), report: capabilitiesPath,
    binding: 'The capability collector references release-matrix/binding.json.' },
  unit: { ...allPassed(assertions.length), report: checks.unit.raw, files: units.testResults.length },
  lint: checks.lint, typecheck: checks.typecheck, build: checks.build,
  firefoxProbe: firefox.summary, gestureProbe: gestures.summary,
  historicalProduction: audit.originalRun, firstCompleteRun: first.summary, resolutionLedger: ledgerPath,
  physicalDevices: { performed: false, pass: 0, fail: 0, status: 'No physical devices verified' },
};
// Preserve the incoming acceptance matrix before updating its public index.
const matrixIndex = root + '/acceptance-matrix.json';
const archived = initial.archivedMutableFiles.find(file => file.originalPath === matrixIndex);
await verify(archived.preservedPath, archived.sha256);
const writeJSON = (path, value) => writeFile(path, JSON.stringify(value, null, 2) + '\n');
await writeJSON(ledgerPath, ledger);
await writeJSON(matrixIndex, acceptance);
await writeJSON(verification + '/final-results.json', result);
console.log(JSON.stringify(result, null, 2));
