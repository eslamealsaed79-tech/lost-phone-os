import { appendFile, readFile } from 'node:fs/promises';
import { stripVTControlCharacters } from 'node:util';

// Publication may retain this one documented failure only after explicit manual
// acceptance. The original JSON, failed result, retries and traces stay intact.
const knownTitle = 'AC-041 Control Center pauses and resumes the actual Voice Memos player';
const knownFile = 'e2e/phase15-supplemental.spec.ts';
const expectedProjects = { chromium: 49, firefox: 40, webkit: 40 };
const normalize = value => String(value ?? '').replaceAll('\\', '/').replace(/^\.\//, '');
const requireCondition = (condition, message) => {
  if (!condition) throw new Error(message);
};

function isKnownSpecFile(file) {
  const normalized = normalize(file);
  return normalized === knownFile || normalized === 'phase15-supplemental.spec.ts';
}

function isKnownErrorFile(file) {
  const normalized = normalize(file);
  return isKnownSpecFile(normalized) || normalized.endsWith(`/${knownFile}`);
}

function isKnownMediaError(error) {
  if (!error || typeof error !== 'object') return false;
  const message = stripVTControlCharacters(String(error.message ?? ''));
  const stack = stripVTControlCharacters(String(error.stack ?? ''));
  // A different assertion, timeout, page error or received value is not covered.
  if (!/(?:^|\n)Error: expect\(received\)\.toBeNull\(\)\s*(?:\n|$)/.test(message)) return false;
  if (!/(?:^|\n)Received: \{\}\s*(?:\n|$)/.test(message)) return false;
  const location = error.location;
  if (location) {
    return isKnownErrorFile(location.file) && location.line === 160 && location.column === 80;
  }
  const locations = normalize(`${stack}\n${message}`)
    .matchAll(/([^\s()]*phase15-supplemental\.spec\.ts):160:80(?:\)|\s|$)/g);
  return [...locations].some(match => isKnownErrorFile(match[1]));
}

function resultErrors(result) {
  requireCondition(Array.isArray(result.errors), 'A result has no errors array.');
  return result.error ? [...result.errors, result.error] : result.errors;
}

function collectTests(suites, records = []) {
  requireCondition(Array.isArray(suites), 'Report suites are missing or malformed.');
  for (const suite of suites) {
    requireCondition(suite && typeof suite === 'object', 'Malformed suite entry.');
    if (suite.specs !== undefined) {
      requireCondition(Array.isArray(suite.specs), 'Malformed suite specs.');
      for (const spec of suite.specs) {
        requireCondition(Array.isArray(spec.tests) && spec.tests.length > 0, 'A spec has no project tests.');
        for (const test of spec.tests) records.push({ spec, test });
      }
    }
    if (suite.suites !== undefined) collectTests(suite.suites, records);
  }
  return records;
}

async function recordDecision(message) {
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `\n### Preview browser publication gate\n\n${message}\n`, 'utf8');
  }
}

async function main() {
  requireCondition(process.argv.length === 3, 'Usage: node scripts/validate-preview-browser-result.mjs <playwright-report.json>');
  const report = JSON.parse(await readFile(process.argv[2], 'utf8'));
  requireCondition(Array.isArray(report.errors) && report.errors.length === 0, 'The report contains global errors or has no global errors array.');
  const projects = report.config?.projects;
  requireCondition(Array.isArray(projects) && projects.length === 3, 'Exactly three configured browser projects are required.');
  requireCondition(new Set(projects.map(project => project.name)).size === 3 && projects.every(project => Object.hasOwn(expectedProjects, project.name)), 'Configured projects must be chromium, firefox and webkit.');
  requireCondition(report.config.workers === 1, 'The complete suite must use one worker.');
  requireCondition(report.config.shard == null, 'A sharded report cannot establish a complete suite.');
  requireCondition(projects.every(project => project.repeatEach === 1), 'Repeated test runs cannot replace required cases.');

  const records = collectTests(report.suites);
  requireCondition(records.length === 129, `Expected 129 executed project tests; found ${records.length}.`);
  const counts = { expected: 0, unexpected: 0, skipped: 0, flaky: 0 };
  const projectCounts = { chromium: 0, firefox: 0, webkit: 0 };
  const identities = new Set();
  const failures = [];
  for (const { spec, test } of records) {
    requireCondition(Object.hasOwn(projectCounts, test.projectName), 'A test belongs to an unknown browser project.');
    projectCounts[test.projectName] += 1;
    const identity = JSON.stringify([normalize(spec.file), spec.line, spec.column, spec.title, test.projectName]);
    requireCondition(!identities.has(identity), 'A duplicate project test cannot count toward 129 executed cases.');
    identities.add(identity);
    requireCondition(test.expectedStatus === 'passed', 'Expected-failure or skipped tests cannot satisfy this gate.');
    requireCondition(Object.hasOwn(counts, test.status), `Unsupported test outcome: ${test.status}.`);
    counts[test.status] += 1;
    requireCondition(Array.isArray(test.results) && test.results.length > 0, 'A project test has no executed result.');
    requireCondition(test.results.every((result, index) => result.retry === index), 'Result retry sequence is incomplete or malformed.');
    if (test.status === 'expected') {
      requireCondition(test.results.length === 1 && test.results.every(result => result.status === 'passed' && resultErrors(result).length === 0), 'A passing test contains retries, errors or a non-passing result.');
    } else if (test.status === 'unexpected') {
      failures.push({ spec, test });
    }
  }
  requireCondition(Object.entries(expectedProjects).every(([name, count]) => projectCounts[name] === count), 'Expected browser case counts are Chromium 49, Firefox 40 and WebKit 40.');
  requireCondition(Object.entries(counts).every(([name, count]) => report.stats?.[name] === count), 'Reported outcome statistics do not match the executed project tests.');
  requireCondition(counts.skipped === 0 && counts.flaky === 0, 'Skipped or flaky cases are not permitted.');

  if (counts.expected === 129 && counts.unexpected === 0) {
    await recordDecision('PASS: all 129 browser cases passed (Chromium 49, Firefox 40, WebKit 40), with zero skipped/flaky cases or global errors. No media exception was used.');
    return;
  }

  requireCondition(process.env.APPROVED_PREVIEW_MEDIA_EXCEPTION === 'true' && process.env.GITHUB_EVENT_NAME === 'workflow_dispatch', 'Browser failures block publication unless the documented media exception is explicitly accepted in a manual workflow dispatch.');
  requireCondition(counts.expected === 128 && counts.unexpected === 1 && failures.length === 1, 'The exception permits exactly 128 passing cases and one documented failing case.');
  const { spec, test } = failures[0];
  requireCondition(test.projectName === 'firefox' && spec.title === knownTitle && isKnownSpecFile(spec.file) && spec.line === 136 && spec.column === 1, 'The failure is not the documented Firefox AC-041 case at e2e/phase15-supplemental.spec.ts:136:1.');
  requireCondition(test.results.every(result => result.status === 'failed' && resultErrors(result).length > 0 && resultErrors(result).every(isKnownMediaError)), 'Every failed attempt must contain only the documented native-media toBeNull assertion (received {}) at e2e/phase15-supplemental.spec.ts:160:80.');
  await recordDecision('ACCEPTED DOCUMENTED PREVIEW LIMITATION: 128/129 browser cases passed. Firefox AC-041 remains FAILED: native media error received {} at e2e/phase15-supplemental.spec.ts:160:80 (toBeNull). Explicit manual workflow acceptance permits publication with this retained limitation; it is not a test pass or a resolved media defect. All 129 cases executed, with zero skipped/flaky cases or global errors. Original JSON, failures and traces remain evidence.');
}

try {
  await main();
} catch (error) {
  console.error(`Preview browser publication gate REJECTED: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
