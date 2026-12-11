import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

const root = 'artifacts/phase-1-5';
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const build = await read(root + '/completion/build.json');
// The interrupted local run remains historical. The hosted run is the single
// comprehensive final suite; local completed segments are retained separately.
const browser = await read(root + '/completion/ci-evidence/ci-browser.json');
const unit = await read(root + '/completion/unit.json');
const install = await read(root + '/completion/first-install/report.json');
const offline = await read(root + '/completion/offline/report.json');
const pipeline = await read(root + '/assets/pipeline-verification.json');
const ci = await read(root + '/completion/ci-result.json');
const ciBrowser = await read(root + '/completion/ci-evidence/ci-browser.json');
const equivalence = await read(root + '/completion/ci-evidence/' + ci.runId + '/artifact-equivalence.json');
const hostedInstall = await read(ci.firstInstall.report);
const pending = await read('public/assets/phase-1-5/pending-manifest.json');
const visual = await read(root + '/completion/all-apps/report.json');
const performance = await read(root + '/completion/performance/report.json');
const roundtrip = await read(root + '/completion/language-roundtrip/report.json');
assert.equal(unit.success, true);
assert.equal(browser.stats.unexpected, 0); assert.equal(browser.stats.expected, 204);
assert.equal(browser.stats.skipped, 0); assert.equal(browser.stats.flaky, 0);
assert.deepEqual(browser.errors ?? [], []);
assert.equal(offline.passed, true);
assert.deepEqual(offline.errors, []);
assert.deepEqual(offline.engines.map(item => item.name).sort(), ['chromium', 'firefox', 'webkit']);
assert.ok(offline.engines.every(item => item.status === 'PASS'));
assert.ok(offline.checks.some(item => item.startsWith('Interrupted initial install')));
assert.ok(offline.checks.some(item => item.startsWith('Real prior-to-current preview update')));
assert.equal(install.passed, true);
assert.equal(install.cases.length, 3); assert.ok(install.cases.every(item => item.passed === true));
assert.deepEqual(install.cases.map(item => item.engine).sort(), ['chromium', 'firefox', 'webkit']);
assert.equal(ci.conclusion, 'success');
assert.equal(ci.sourceCommit, build.sourceCommit);
assert.equal(equivalence.sourceCommit, ci.sourceCommit);
assert.equal(equivalence.runId, ci.runId);
assert.equal(equivalence.identical, true);
assert.equal(equivalence.localFiles, 103); assert.equal(equivalence.hostedFiles, 103);
assert.deepEqual(equivalence.differences, []);
assert.equal(hostedInstall.passed, true);
assert.equal(hostedInstall.cases.length, 3);
assert.deepEqual(hostedInstall.cases.map(item => item.engine).sort(), ['chromium', 'firefox', 'webkit']);
assert.ok(hostedInstall.cases.every(item => item.passed && item.duringClaim.length > 0));
assert.equal(ciBrowser.stats.expected, 204);
for (const key of ['unexpected', 'skipped', 'flaky']) assert.equal(ciBrowser.stats[key], 0);
assert.deepEqual(ciBrowser.errors ?? [], []);
assert.equal(pipeline.status, 'PASS');
assert.equal(performance.status, 'PASS');
assert.equal(performance.startup.length, 6); assert.equal(performance.interactions.length, 15);
assert.equal(visual.errors.length, 0); assert.equal(visual.failures.length, 0);
assert.equal(visual.captures.length, 148);
assert.equal(visual.build.before.sha256, build.sha256);
assert.equal(visual.build.after.sha256, build.sha256);
assert.equal(visual.build.changedDuringCapture, false);
assert.equal(visual.localeChecks.length, 60);
assert.ok(visual.localeChecks.every(item => item.status === 'PASS'));
assert.ok(visual.authoredTextChecks.every(item => item.status === 'PASS' && item.beforeSha256 === item.afterSha256));
assert.equal(visual.authoredTextChecks.length, 4);
assert.ok(visual.authoredTextChecks.every(item => item.comparedStrings === 432));
assert.ok(visual.captures.every(item => !item.documentOverflow && !item.contentOverflow));
assert.ok(visual.captures.every(item => item.brokenVisibleImages.length === 0));
assert.equal(roundtrip.status, 'PASS'); assert.deepEqual(roundtrip.errors, []);
assert.equal(roundtrip.artifact, build.sha256);
assert.equal(roundtrip.checks.length, 30); assert.ok(roundtrip.checks.every(item => item.status === 'PASS'));
assert.equal(roundtrip.authoredTextChecks.length, 2);
assert.ok(roundtrip.authoredTextChecks.every(item => item.comparedStrings === 432));
assert.ok(roundtrip.authoredTextChecks.every(item => item.status === 'PASS' && item.originalSha256 === item.afterSha256));
const browserTests = browser.suites.flatMap(function cases(suite) { return [...(suite.specs ?? []).flatMap(spec => spec.tests), ...(suite.suites ?? []).flatMap(cases)]; });
const projectCounts = Object.fromEntries(['chromium', 'firefox', 'webkit'].map(name => [name, browserTests.filter(test => test.projectName === name).length]));
assert.deepEqual(projectCounts, { chromium: 74, firefox: 65, webkit: 65 });
assert.ok(browserTests.every(test => test.status === 'expected' && test.results.length === 1 && test.results[0].status === 'passed'));
const workerHash = build.files.find(item => item.name === 'sw.js').sha256;
assert.equal(hostedInstall.productionWorkerSha256, workerHash);
assert.equal(equivalence.workerSha256, workerHash);
assert.equal(install.productionWorkerSha256, workerHash);
assert.equal(offline.productionWorkerSha256, workerHash);
assert.equal(performance.serviceWorkerSha256, workerHash);
assert.equal(visual.build.serviceWorkerSha256, workerHash);
assert.equal(roundtrip.serviceWorkerSha256, workerHash);
const pendingCounts = Object.fromEntries(['image', 'audio', 'video'].map(kind => [kind, pending.requests.filter(item => item.kind === kind).length]));
assert.equal(Object.values(pendingCounts).reduce((a, b) => a + b, 0), pending.requests.length);
const mediaSummary = `${pending.requests.length} production requests remain pending (${pendingCounts.image} images, ${pendingCounts.audio} Egyptian audio, ${pendingCounts.video} exact-scene videos)`;
const path = root + '/acceptance_matrix.csv';
// A retained baseline makes regeneration stable and keeps historical wording
// from being repeatedly appended to the generated completion dispositions.
const original = await readFile(root + '/completion/acceptance-before.csv', 'utf8');
function csv(text) {
  const rows = []; let row = [], value = '', quoted = false;
  for (let at = 0; at < text.length; at++) {
    const c = text[at];
    if (c === '"') { if (quoted && text[at + 1] === '"') { value += '"'; at++; } else quoted = !quoted; }
    else if (!quoted && (c === ',' || c === '\n')) { row.push(value.replace(/\r$/, '')); value = ''; if (c === '\n') { rows.push(row); row = []; } }
    else value += c;
  }
  if (row.length || value) { row.push(value.replace(/\r$/, '')); rows.push(row); }
  return rows;
}
const rows = csv(original.replace(/^\uFEFF/, '')).filter(row => row.length > 1);
const header = rows.shift(); assert.equal(rows.length, 122); assert.equal(header.length, 11);
const protectedColumns = rows.map(row => row.slice(0, 6));
const full = root + '/completion/ci-evidence/ci-browser.json';
const units = root + '/completion/unit.json';
const identity = 'docs/phase-1-5-image-handoff-v3-review.md';
const fixes = {
  'AC-022': 'Production ?dev=1 exposes no debug globals/panel or privileged Settings controls in all three engines.',
  'AC-026': 'All 15 installed search launches, Home folders/items and navigation fallback controls execute through production UI.',
  'AC-031': 'Actual protected note unlock followed by device lock redacts switcher/background; normal unlock restores its route.',
  'AC-032': 'Calendar editor, Messages details/picker/preview, Mail attachment/draft and nested Midan DM Back now close exactly the top layer, with drafts retained; nested Files hierarchy/grid/list/sort/recents also verified.',
  'AC-039': 'Natural reply grouping, individual dismiss, clear-all persistence and actual viewport read/unread badges pass production UI assertions.',
  'AC-041': 'Unchanged native Control Center playback/error/pause/stable-position/resume/single-player assertions pass all engines locally and on Linux CI. Controlled no-controller first install, concurrent precache/ranges, worker takeover and offline continuation also pass. Original failures retained; older Chromium cause remains unproven beyond covered stress scenarios.',
  'AC-042': 'All 15 apps have localized shell titles, representative translated controls and correct app/document direction in four locale/theme combinations. Same-save normal Settings English to Arabic to English roundtrip passes 30 app checks and preserves all 432 authored strings exactly; mixed-language messages retain automatic text direction. Scope is rendered software controls, with actual IME and Egyptian human editorial review retained separately.',
  'AC-046': 'Actual delayed Kareem reply moves the older thread below pinned threads, updates timestamp/unread, and viewport reading clears unread; all three engines pass.',
  'AC-055': 'Known local registry URLs route to a real persisted Browser tab, unknown URLs remain inert; actual existing inline audio plays/pauses/resumes without external requests. Companion image/document route assertions retained; unavailable Egyptian production audio stays a separate blocker.',
  'AC-063': 'Normalized Arabic contact search, favorite/keypad/call companion coverage and explicit internal SMS routing pass; no native tel/sms/mailto action.',
  'AC-072': 'Full title/body/checklist/pin/folder/order/reload/delete/restore scenario passes all engines.',
  'AC-076': 'Grid/list/name/date/type sorts, nested protected hierarchy, Back, decoded successful Recents and reload persistence pass all engines.',
  'AC-078': 'Actual corrupt image and unsupported HTML responses show useful errors and no false FILE_OPENED; explicit recovery succeeds, including repaired Firefox cached-decode retry.',
  'AC-089': 'Local search, selected place, keyboard pan/zoom/history persist with zero external tile requests; companion routes/visits retain original evidence.',
  'AC-097': 'Exposed simulated settings persist and affect UI/player state. Local Help rotation visibly changes interface layout, persists, obeys Rotation lock and remains within 320px width; no native orientation/hardware API invoked.',
  'AC-098': 'Production About/date views expose no fictional PIN, reset control or unrestricted clock editor; ?dev=1 cannot enable them.',
  'AC-106': `One complete hosted Linux ${browser.stats.expected}-case production suite passed in Chromium/Firefox/WebKit with zero unexpected/skipped/flaky cases; all103 hosted output files match the frozen local artifact. Local segmented evidence and interrupted failures remain separately preserved. No media waiver.`,
};
const counts = {};
for (const row of rows) {
  const id = row[0];
  const retained = row[7];
  // Keep each historical/manual row's recorded environment and provenance.
  if (fixes[id] || ['AC-105','AC-107','AC-108','AC-117','AC-118','AC-122'].includes(id)) {
    row[9] = `Completion verification source ${build.sourceCommit}; artifact ${build.sha256}; original evidence retains its recorded candidate scope`;
    row[10] = 'Windows optimized localhost evidence and Ubuntu CI; physical/manual scope explicitly excluded';
  }
  if (fixes[id]) { row[6] = 'PASS'; row[8] = fixes[id]; row[7] = `${full}; ${units}; docs/phase-1-5-completion-review.md; ${retained}`; }
  else if (row[1] === 'G1' || ['AC-099', 'AC-100', 'AC-105'].includes(id)) row[7] = `${units}; ${retained}`;
  if (['AC-056','AC-062','AC-065','AC-067','AC-079','AC-080','AC-101','AC-102','AC-103','AC-104'].includes(id)) {
    row[7] = `${identity}; public/assets/phase-1-5/pending-manifest.json; ${root}/assets/pipeline-verification.json; ${retained}`;
    row[8] = `Three compliant identity references delivered (Maya front/left side, Sara front); v3 shot-01 cafe photograph imported. Mirrored Sara side still requires a genuine matching right-angle view; ${mediaSummary}. Noncompliant drafts stay separate. Approved nonpublic generation references and English synthetic samples do not fulfill missing productions. Prior scope: ${row[8]}`;
  }
  if (['AC-112','AC-113','AC-114','AC-115','AC-116'].includes(id)) {
    row[7] = `${root}/completion/offline/report.json; ${root}/completion/first-install/report.json; ${retained}`;
    const actualOffline = {
      'AC-112': 'Chromium fault-injected interrupted initial install deletes the partial cache, remains not-ready and reaches complete readiness after explicit retry. Separate native first-install takeover passes all three engines locally and on hosted Linux. Interrupted-install fault injection is not established in Firefox/WebKit by this report.',
      'AC-113': 'Chromium/Firefox/WebKit each prepare 100 cached files (7,509,279 bytes), disable network, reload and preserve a mixed-language message, decoded photo, audio/video and PDF.',
      'AC-114': 'All three engines play and seek cached audio/video; valid/suffix ranges return206, unsatisfiable/reversed/malformed ranges return416, and offline PDF returns a real PDF header.',
      'AC-115': 'Evicted cache is not falsely ready; explicit retry repairs missing entries in all three engines. Storage quota-denied save status remains covered by retained unit tests.',
      'AC-116': 'Chromium actual prior-to-current preview update waits safely; multiple tabs deny activation; explicit save/apply preserves the message and removes the old scoped cache. This update/multiple-tab fault scenario is not established in Firefox/WebKit by the report. No production writes.',
    };
    row[8] = actualOffline[id];
  }
  if (id === 'AC-105') {
    row[7] = `${root}/completion/build.json; ${root}/completion/final-http-build.json; ${root}/completion/ci-result.json; ${root}/recovery/completion-resumed-lint.log; ${root}/recovery/completion-resumed-typecheck.log; ${root}/recovery/completion-final-build.log; ${row[7]}`;
    row[8] = `Final source lint, strict TypeScript, ${unit.numPassedTests}/${unit.numTotalTests} unit/integration tests, optimized build and all final HTTP/hash/budget comparisons pass; no baseline tests removed. One existing Fast Refresh warning retained.`;
  }
  if (id === 'AC-107') { row[7] = `${full}; ${retained}`; row[8] = 'All nine specified Chromium viewport cases pass on the final production artifact; no clipping/overflow/dock-control assertion failures. No physical-device claim.'; }
  if (id === 'AC-108') { row[6] = 'PASS'; row[7] = `${root}/completion/visual/report.json; ${root}/completion/all-apps/report.json; docs/phase-1-5-completion-visual.md; ${retained}`; row[8] = 'Retained before/after history and 204 changed-app captures in 12 variants plus 148 current captures across all 15 apps in both languages/themes were visually inspected. Measured captures have zero page errors, document/app horizontal overflow or broken visible images, with unchanged recorded artifacts. Horizontal tab strips remain scrollable. Coverage is the documented captured states; physical-device and manual assistive review remain separate blocked rows.'; }
  if (id === 'AC-117') { row[7] = `${root}/completion/performance/report.json; ${root}/completion/performance/summary.json; docs/phase-1-5-performance.md; ${root}/completion/build.json; ${retained}`; row[8] = 'Completed historical30m6.820s/174samples retained with original build scope, not repeated. Current final-build cold/warm startup and 15-app interaction/after-GC metrics measured separately; final byte budgets compared. No physical-device or final-build30min claim.'; }
  if (id === 'AC-118' || id === 'AC-122') { row[7] = `docs/phase-1-5-completion-review.md; docs/phase-1-5-completion-log.md; ${root}/completion/build.json`; row[8] = `Incremental recoverable checkpoints, exact final evidence and local preview http://127.0.0.1:4174/lost-phone-os/ supplied. Source ${build.sourceCommit}; no main merge/publication or Phase2. Branch rollback and genuine blockers documented.`; }
  if (['AC-119','AC-120','AC-121'].includes(id)) { row[9] = 'phase-1-5-completion only; main unchanged by this task'; row[10] = 'Publication awaits explicit user approval'; }
  counts[row[6]] = (counts[row[6]] ?? 0) + 1;
}
assert.deepEqual(rows.map(row => row.slice(0,6)), protectedColumns);
const quote = value => '"' + value.replaceAll('"', '""') + '"';
await writeFile(path, '\uFEFF' + [header, ...rows].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n');
await writeFile(root + '/completion/acceptance-audit.json', JSON.stringify({ at: new Date().toISOString(), rows: rows.length, originalRequirementColumnsPreserved: true, sourceCommit: build.sourceCommit, artifact: build.sha256, counts, ci: ci.url, browser: browser.stats, rowsReviewed: rows.map(row => ({ id: row[0], status: row[6], evidence: row[7], actual: row[8] })) }, null, 2));
console.log(JSON.stringify(counts));
