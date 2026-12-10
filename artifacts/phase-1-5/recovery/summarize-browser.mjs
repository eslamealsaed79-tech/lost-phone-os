import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const directory = path.resolve('artifacts/phase-1-5/recovery');
const json = async name => JSON.parse(await readFile(path.join(directory,name),'utf8'));
const audit = await json('browser-audit.json');
const recovery = await json('browser-recovery.json');
const repair = await json('focus-repair-browser.json');
const preBuild = await json('pre-repair-build.json');
const finalBuild = JSON.parse(await readFile('artifacts/phase-1-5/build.json','utf8'));
assert.equal(finalBuild.sha256,'c9839dfa328ed6eccce7212941f8b4c2b58c6ab36c447a4e4622bfe0df3ff47c','Current build changed since focus-repair run; bind that report to its saved build before extending the merge.');
const key = test => [test.project,path.basename(test.file.replaceAll('\\','/')),test.title].join('|');
const all = new Map();
function add(test, observation) {
  const id = key(test);
  const item = all.get(id) ?? {project:test.project,file:path.basename(test.file.replaceAll('\\','/')),title:test.title,observations:[]};
  item.observations.push(observation);
  item.latest = observation;
  all.set(id,item);
}
for (const test of audit.recovered) add(test,{
  phase:'recovered-historical',status:'PASS',report:test.proof.log,
  candidate:test.candidate==='current-focus'?audit.candidates.currentFocus:audit.candidates.preFocus,
  scope:test.retainedScope,proof:test.proof,
});
function collect(report,reportName,candidate,phase) {
  assert.ok(report.stats,'No finalized stats in '+reportName);
  let count = 0;
  function walk(suite,parentFile) {
    const file=suite.file??parentFile;
    for(const spec of suite.specs??[]) for(const test of spec.tests??[]) {
      const results=test.results??[];
      const last=results.at(-1);
      const status=test.status==='expected'&&last?.status==='passed'?'PASS':test.status==='skipped'?'SKIPPED':last?.status==='interrupted'?'INTERRUPTED':'FAIL';
      add({project:test.projectName,file:spec.file??file,title:spec.title},{phase,status,report:reportName,candidate,startTime:last?.startTime,durationMs:last?.duration,reportedStatus:test.status,resultStatus:last?.status,errors:results.flatMap(r=>r.errors??[]),attachments:results.flatMap(r=>r.attachments??[])});
      count++;
    }
    for(const child of suite.suites??[])walk(child,file);
  }
  walk(report);
  assert.equal(count,report.stats.expected+report.stats.unexpected+report.stats.skipped+report.stats.flaky,'Report inventory mismatch '+reportName);
  return count;
}
const preCandidate={sha256:preBuild.sha256,serviceWorkerVersion:preBuild.serviceWorkerVersion,sourceCommit:preBuild.sourceCommit,builtAt:preBuild.at,binding:'pre-repair-build.json; unchanged optimized dist during browser-recovery68'};
const finalCandidate={sha256:finalBuild.sha256,serviceWorkerVersion:finalBuild.serviceWorkerVersion,sourceCommit:finalBuild.sourceCommit,builtAt:finalBuild.at,binding:'build.json runtime artifact digest; sourceCommit may precede uncommitted verified focus changes'};
const recoveredCount=collect(recovery,'browser-recovery.json',preCandidate,'recovery68');
const repairedCount=collect(repair,'focus-repair-browser.json',finalCandidate,'focus-repair30');
assert.equal(recoveredCount,68);assert.equal(repairedCount,30);
const confirmations=[];
for(const name of process.argv.slice(2)){const confirmed=await json(name);const count=collect(confirmed,name,finalCandidate,'targeted-confirmation');confirmations.push({report:name,count,stats:confirmed.stats,candidate:finalCandidate});}
assert.equal(all.size,129);
const cases=[...all.values()].sort((a,b)=>key(a).localeCompare(key(b)));
const counts={uniqueCases:cases.length,latestStatus:{},latestEvidencePhase:{},latestCandidateSha256:{},byProject:{}};
for(const item of cases){
  const status=item.latest.status;
  counts.latestStatus[status]=(counts.latestStatus[status]??0)+1;
  counts.latestEvidencePhase[item.latest.phase]=(counts.latestEvidencePhase[item.latest.phase]??0)+1;
  const sha=item.latest.candidate.sha256??item.latest.candidate.supportingDigest??'unknown';
  counts.latestCandidateSha256[sha]=(counts.latestCandidateSha256[sha]??0)+1;
  counts.byProject[item.project]??={};counts.byProject[item.project][status]=(counts.byProject[item.project][status]??0)+1;
}
const output={createdAt:new Date().toISOString(),counts,runs:[{report:'browser-audit.json',recoveredCases:67,currentFocusCases:18,oldCandidateCases:49},{report:'browser-recovery.json',stats:recovery.stats,candidate:preCandidate},{report:'focus-repair-browser.json',stats:repair.stats,candidate:finalCandidate},...confirmations],scope:'129 latest-known per-case outcomes merged chronologically across candidates, not a complete 129-case run on final bytes. Only the30 final-repair cases and any explicitly recorded targeted confirmations are measured on final candidate; older verified flows are retained as cumulative evidence. Prior failures remain in observation history even if a later scoped check supersedes them.',finalCandidate,failures:cases.filter(x=>x.latest.status!=='PASS'),cases,limits:audit.limits};
await writeFile(path.join(directory,'cumulative-browser.json'),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({counts,failures:output.failures.map(x=>({project:x.project,file:x.file,title:x.title,status:x.latest.status}))},null,2));
