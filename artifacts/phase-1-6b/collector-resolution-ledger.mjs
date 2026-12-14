import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

// Reproduce the audit after the complete, independent serial runs finish.
const root = 'artifacts/phase-1-6b';
const read = run => JSON.parse(readFileSync(`${root}/${run}/report.json`));
const evidence = path => existsSync(path) ? { path, sha256:createHash('sha256').update(readFileSync(path)).digest('hex') } : null;
const matrix = read('release-matrix-complete');
const system = read('release-system-complete');
assert(matrix.finishedAt && system.finishedAt, 'Both complete runs must finish');
assert.equal(matrix.cases.length, 360);
assert.equal(new Set(matrix.cases.map(c => `${c.variant}/${c.id}`)).size, 360);
const expectedKeys=['small-phone','large-phone','phone-landscape','small-landscape','tablet','desktop'].flatMap(size=>['en','ar'].flatMap(language=>['light','dark'].flatMap(theme=>['messages','photos','notes','files','phone','contacts','mail','browser','social','maps','voice-memos','calendar','clock','calculator','settings'].map(app=>`${size}-${language}-${theme}/${app}`))));
assert.deepEqual(matrix.cases.map(c=>`${c.variant}/${c.id}`).sort(),expectedKeys.sort(),'All expected size/language/theme/app combinations');
assert(matrix.cases.every(c => c.status === 'PASS'));
assert.equal(system.system.length, 3);
assert(system.system.every(s => s.status === 'PASS'));
assert.equal(matrix.artifactSha256, system.artifactSha256);
assert.deepEqual(matrix.failures, []); assert.deepEqual(matrix.errors, []);
assert.deepEqual(system.failures, []); assert.deepEqual(system.errors, []);

const definitions = [
  ['before-interrupted-01','small-phone-en-light','messages',
    'The original collector timed out waiting for motion settlement at its unchanged 7-second budget. It did not record frame/visibility diagnostics, so the exact scheduling cause cannot be reconstructed.',
    'No application change is inferred. The independently rerun before collector completed all six cases against the identical frozen published artifact, including this case, at the same 7-second budget. The final adaptive matrix also independently covers the case.',
    ['before','release-matrix-complete']],
  ['after-matrix-01','small-phone-en-dark','messages',
    'The interrupted preliminary matrix recorded a 7-second motion-settlement timeout with no page/console/HTTP errors. The original collector had no frame telemetry; host contention is a hypothesis, not a proven browser defect.',
    'Later collectors added failure-state capture and used a 20-second action budget. Final verification uses the already-established 20-second budget, exclusive serial browser ownership and read-only frame diagnostics; no retry or motion bypass is used. The obsolete preliminary artifact is not counted as a release pass.',
    ['release-matrix-complete']],
  ['after-system-01','chromium','system',
    'After importing the published save, the collector pressed Escape even though import had remounted the shell and closed Help. Escape navigated the restored conversation back to its list; reopening Messages therefore did not guarantee a composer.',
    'Remove the extra Escape/open sequence and assert the composer and imported draft on the restored route immediately after import. The later system snapshot contains this exact navigation correction.',
    ['final-system-02','release-system-confirmed','release-system-complete']],
  ['after-system-01','firefox','system',
    'The collector assumed that a swipe starting at screen.bottom-8 with eight input steps must reach Home. It neither used the rendered safe-area bar nor recorded pointer timing. The exact original gesture outcome is unavailable.',
    'Use the rendered home-indicator coordinates after resize and settlement, assert native gesture ownership, preserve actual pointer timestamps, and distinguish a measured hold (>420ms) that legitimately selects Switcher. A separate explicitly synthetic quick swipe still must commit Home.',
    ['final-system-02','release-system-confirmed','release-system-complete']],
  ['after-system-01','webkit','system',
    'The original navigation helper did not wait for shell/app motion, then unconditionally clicked a conversation row at an 8-second budget. The row existed but never became actionable within that run. Its uninstrumented timing cannot identify a specific scheduling cause.',
    'Wait for motion settlement around Home/app navigation, retain the restored thread when it is already open, and click a conversation only when its list is visible. Later system collectors use the established 20-second budget. No forced click or state injection is used.',
    ['final-system-02','release-system-confirmed','release-system-complete']],
  ['final-system','chromium','system',
    'The broad Ready for offline use text locator matched both explanatory installation guidance and the actual offline status. Playwright correctly rejected this as a strict-mode selector ambiguity.',
    'Scope readiness to .offline-summary [role="status"] and its text. The same-artifact final-system-02 run confirms the selector repair; the offline package and reload assertions remain intact.',
    ['final-system-02','release-system-confirmed','release-system-complete']],
  ['final-system','firefox','system',
    'The screenshot shows Calculator12 after the successful gesture stage. The next waitForFunction calls were service-worker controller and cache readiness. The raw report has no stage tag, so it cannot establish which of those two waits expired. No controller/cache failure cause is invented.',
    'Run the three-engine system checks independently with exclusive serial browser ownership. Add read-only stage tags and elapsed times for controller, cache, offline status and reload to make any recurrence diagnosable. The existing 20-second waits remain unchanged. Same-artifact final-system-02 already passed, and the independent final-artifact system run confirms all stages.',
    ['final-system-02','release-system-confirmed','release-system-complete']],
  ['release-system','firefox','system',
    'The collector expected Home after a native pointer stream without measuring whether its dispatch duration crossed the legitimate 420ms hold-to-Switcher threshold. The failed report recorded no pointer stream, so that outcome is a supported hypothesis rather than a recovered fact.',
    'Replace the unmeasured 220px/two-step assumption with a 400px single-step stream, assert home-gesture ownership at the actual rendered bar, save pointer timestamps and validate either Home or a measured legitimate hold to Switcher. The independent explicitly synthetic quick-swipe fixture still requires Home.',
    ['release-system-confirmed','release-system-complete']],
  ['release-matrix','large-phone-ar-dark','messages',
    'The original 20-second fill timeout left motionCount=1, after a root snapshot with motionCount=0. There were no page/console/HTTP errors. The screenshot exists, but no original frame/visibility stream exists; contention/animation starvation cannot be proven retrospectively.',
    'Keep the same 20-second budget and real motion assertions. Use exclusive serial browser ownership and read-only timing telemetry. The unchanged focused probe passes both formerly failing variants, and the full final 360-case run independently passes this case with no retries.',
    ['resumed-matrix-probe','release-matrix-complete']],
  ['release-matrix','phone-landscape-ar-dark','messages',
    'The original 20-second motion-settlement timeout left motionCount=1, with no page/console/HTTP errors. Failure metrics were saved, but the failure screenshot did not complete and no frame stream exists. The exact scheduling cause remains unavailable.',
    'Keep the same 20-second budget and real motion assertions. Use exclusive serial browser ownership and read-only timing telemetry. The unchanged focused probe passes both formerly failing variants, and the full final 360-case run independently passes this case with no retries.',
    ['resumed-matrix-probe','release-matrix-complete']],
];

const resolutions = definitions.map(([run,variant,id,investigation,change,confirmations], index) => {
  const report=read(run);
  const original=id==='system'?report.system.find(s=>s.engine===variant&&s.status==='FAIL'):report.cases.find(c=>c.variant===variant&&c.id===id&&c.status==='FAIL');
  assert(original, `Original failure ${run}/${variant}/${id}`);
  const screenshot=id==='system'?`${root}/${run}/system-${variant}-failure.png`:`${root}/${run}/captures/${variant}-${id}-failure.png`;
  return {
    id:`COL-${String(index+1).padStart(3,'0')}`,originalRun:run,case:id==='system'?variant:`${variant}/${id}`,
    originalArtifactSha256:report.artifactSha256,originalFailure:original.error,originalStatus:'FAIL',
    originalEvidence:{report:evidence(`${root}/${run}/report.json`),collector:evidence(`${root}/${run}/collector-snapshot.mjs`),screenshot:evidence(screenshot),missingScreenshotNote:existsSync(screenshot)?null:'No completed screenshot is present in the original evidence; none is manufactured.'},
    investigation,change,status:'RESOLVED_BY_INDEPENDENT_CONFIRMATION',
    confirmations:confirmations.map(name=>{
      const confirmation=read(name),c=id==='system'?confirmation.system.find(s=>s.engine===variant):confirmation.cases.find(c=>c.variant===variant&&c.id===id);
      assert.equal(c?.status,'PASS',`${name}/${variant}/${id}`);
      return {run:name,artifactSha256:confirmation.artifactSha256,sameArtifactAsOriginal:confirmation.artifactSha256===report.artifactSha256,status:c.status,report:evidence(`${root}/${name}/report.json`),timing:c.timing??c.stages??null};
    }),
  };
});
const oldRuns=[...new Set(definitions.map(d=>d[0]))];
const originalFailureCount=oldRuns.reduce((sum,name)=>sum+read(name).failures.length,0);
assert.equal(originalFailureCount,resolutions.length,'Every prior collector failure must have a ledger row');
const result={
  generatedAt:new Date().toISOString(),artifactSha256:matrix.artifactSha256,
  environment:'Windows headless browsers and viewport/touch emulation; no physical devices',
  finalMatrixCounts:{configured:360,executed:360,pass:360,fail:0,flaky:0,skip:0,retries:0},
  finalSystemCounts:{configured:3,executed:3,pass:3,fail:0,flaky:0,skip:0,retries:0},
  historicalCollectorFailuresPreserved:originalFailureCount,
  historicalReleaseMatrixCounts:{pass:358,fail:2,flaky:'No retry classification; both formerly failing cases have independent confirmation',skip:0},
  interpretation:'Final counts describe independent zero-retry complete runs. Original failed/interrupted reports retain their original outcomes and are not retroactively labeled passes. New telemetry diagnoses any recurrence; it cannot reconstruct missing original timing data. Frame gaps include screenshot/capture overhead and are not physical-device performance measurements.',
  finalEvidence:{matrix:evidence(`${root}/release-matrix-complete/report.json`),matrixBinding:evidence(`${root}/release-matrix-complete/binding.json`),system:evidence(`${root}/release-system-complete/report.json`),systemBinding:evidence(`${root}/release-system-complete/binding.json`)},
  resolutions,
};
writeFileSync(`${root}/collector-resolution-ledger.json`,JSON.stringify(result,null,2)+'\n');
const table=resolutions.map(r=>`| ${r.id} | ${r.originalRun}: ${r.case} | ${r.change} | ${r.confirmations.map(c=>c.run+(c.sameArtifactAsOriginal?' (same artifact)':'')).join('; ')} |`).join('\n');
writeFileSync(`${root}/collector-resolution-ledger.md`, `# Collector timing and navigation resolutions\n\nThe independent final matrix completed **360 pass, 0 fail, 0 flaky, 0 skip, 0 retries**. The independent final system run completed **3 pass, 0 fail, 0 flaky, 0 skip, 0 retries** against the same artifact, \`${matrix.artifactSha256}\`. All ten prior collector failures retain their failed original reports and available screenshots. [The JSON ledger](collector-resolution-ledger.json) records original hashes, exact errors, investigation limits, changes and confirmation evidence for each failure.\n\n| ID | Original failed evidence | Resolution | Independent confirmation |\n| --- | --- | --- | --- |\n${table}\n\nThe earlier release matrix remains 358 pass / 2 fail. It is not rewritten as a passing run. The new 360-case result contains all unique expected combinations without retries or confirmation overlays. Missing original screenshots/frame logs are explicit in the JSON ledger. The final collector preserves the existing 20-second budget and adds read-only per-case frame/visibility diagnostics and per-stage system timing; it does not force navigation, suppress assertions or disable real motion.\n\nPhysical Android/iPhone installation, OS keyboards/IME, native safe areas/system bars, physical touch and assistive technology remain unverified.\n`);
console.log(JSON.stringify({historicalCollectorFailures:originalFailureCount,matrix:result.finalMatrixCounts,system:result.finalSystemCounts}));
