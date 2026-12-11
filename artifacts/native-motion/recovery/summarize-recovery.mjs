import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

const directory = new URL('./', import.meta.url);
const read = async name => JSON.parse(await readFile(new URL(name, directory), 'utf8'));
const runs = [
  ['production-native.json', 'production'],
  ['production-harness-corrected.json', 'production'],
  ['production-webkit-all-apps.json', 'production'],
  ['dev-interruption.json', 'development'],
];
const cases = new Map();
const attempts = [];
for (const [file, environment] of runs) {
  const report = await read(file);
  attempts.push({ file, environment, stats: report.stats });
  function visit(suite) {
    for (const spec of suite.specs ?? []) for (const test of spec.tests ?? []) {
      const key = `${test.projectName}:${spec.title}`;
      const entry = cases.get(key) ?? { title: spec.title, project: test.projectName, environment, observations: [] };
      entry.observations.push({ report: file, status: test.status, results: test.results.map(result => ({ status: result.status, durationMs: result.duration, error: result.error?.message })) });
      entry.latestStatus = test.status;
      cases.set(key, entry);
    }
    for (const child of suite.suites ?? []) visit(child);
  }
  for (const suite of report.suites) visit(suite);
}
const list = [...cases.values()];
const count = environment => {
  const items = list.filter(item => !environment || item.environment === environment);
  return { configured: items.length, passed: items.filter(item => item.latestStatus === 'expected').length, capabilitySkipped: items.filter(item => item.latestStatus === 'skipped').length, unresolved: items.filter(item => !['expected', 'skipped'].includes(item.latestStatus)).length };
};
assert.deepEqual(count(), { configured: 42, passed: 39, capabilitySkipped: 3, unresolved: 0 });
const build = await read('production-build-manifest.json');
const historical = await read('../regression-results.json');
const summary = {
  at: new Date().toISOString(),
  status: 'RECOVERED_FOCUSED_COVERAGE',
  baseCheckpoint: '28e38e4',
  productionBuildSha256: build.sha256,
  productionHttpIntegrity: build.http,
  sourceVerification: 'source-verification.json',
  uniqueCases: { all: count(), production: count('production'), development: count('development') },
  capabilitySkips: list.filter(item => item.latestStatus === 'skipped').map(({ title, project }) => ({ title, project, reason: title.includes('wheel') ? 'Playwright mobile WebKit does not implement mouse.wheel. Native touch scrolling was exercised only in Chromium.' : 'CDP browser-owned touch injection is Chromium-only. Deterministic synthetic gesture handlers were tested in this engine.' })),
  attempts,
  historicalBroadSuite: { file: '../regression-results.json', stats: historical.stats, status: 'NOT_REPEATED_NOT_CLEARED', note: 'The old 149-pass/8-unexpected/2-skip broad run remains historical. Focused recovery does not certify every failed or unexecuted broad-suite case.' },
  corrections: [
    'The short-fling synthetic test supplies 16ms event samples so host rAF delays do not redefine requested velocity. Real browser touch timestamps remain exercised separately in Chromium.',
    'The all-app aggregate budget is 180 seconds for 30 launches and their real spring settling; initial Firefox/WebKit attempts exceeded 90 seconds.',
    'Smoke pointer swipes use distances beyond the explicit held-distance thresholds. Search inputs use accessible live controls rather than inert visual exit copies.',
    'The lock assertion distinguishes the live lock screen from its intentional exit copy and separately requires all exit copies to be removed.',
  ],
  retainedFailures: [
    'production-native.json preserves three unsuccessful attempts: WebKit fling and two 90-second aggregate timeouts.',
    'production-harness-corrected.json preserves an unexpected WebKit browser/context closure during Files. An unchanged isolated WebKit rerun passed. The cause of closure was not established.',
    'The transient trace for that browser/context closure was cleared before archival. Its JSON error, stack and duration remain; do not claim that trace is retained.',
  ],
  limits: [
    'Cumulative focused coverage across four reports; this is not one clean comprehensive run. No broad-suite rerun or zero-failure-attempt claim.',
    'Old recordings and performance probes came from development servers. The old after hook digest a0e79e6232806390e173b1c8ca613d018e92fb40b80666d217650add85370247 differs from current 958ac03eedc66bab6e60dc7862c60013e15ff7e163ff46a51b6e4304da4ba4da. Old evidence does not identify the current production artifact.',
    'No fresh frame pacing, input latency or long-task measurement was performed during this recovery. Automated navigation duration is not interaction latency.',
    'The 15-app suspension test is English/default light mobile emulation. A separate RTL test exercises Arabic pagination/Back. This focused run does not replace the Phase 1.6 two-language/two-theme/desktop/mobile audit.',
    'Lock/call interruption uses development-only commands and is not included in the production count. Production runs contain no debug global.',
    'Actual Android Chrome, iPhone Safari, OS Arabic IME, physical touch, screen readers and subjective visual/native authenticity remain unverified by these tests.',
    'No deployment, main merge, Phase 2 work, new asset completion or change to the pending-media ledger.',
  ],
  cases: list,
};
await writeFile(new URL('verification-summary.json', directory), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary.uniqueCases));
