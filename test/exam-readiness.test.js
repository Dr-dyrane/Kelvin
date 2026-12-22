import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CORE_DRILLS } from '../src/coreDrills.js';
import { EXAM_BANK, shuffleDet } from '../src/examBank.js';
import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE } from '../src/allTypePractice.js';
import { coreAssessmentEvidence, selectExamReadiness, universalAssessmentEvidence, validAssessmentEvidence } from '../src/examReadiness.js';
import { hydrateUniversal, startUniversal, questionKey } from '../src/universalExam.js';
import { addStudyScore, inspectStudyBackup, makeStudyBackup } from '../src/studyHubData.js';

const banks = { Core: EXAM_BANK, ...ALL_TYPE_PRACTICE };
const byName = (report, name) => report.sections.find(s => s.name === name);
const scoreAt = (kind, id, evidence, at) => ({kind, id, score:evidence.reduce((n,s)=>n+s.correct,0), evidence, at});

test('new learners get no invented scores or weak topics', () => {
  const report = selectExamReadiness();
  assert.equal(report.next, null);
  assert.equal(report.sections.length, 4);
  assert.ok(report.sections.every(s => s.score === null && s.topics.length === 0));
});
test('real Core misses deduplicate and Type first attempts use the same shuffle, not raw index', () => {
  const q = TYPE_STUDY_PRACTICE['Type II'][0];
  const opts = shuffleDet(q.opts, q.id + '_type-v1');
  const wrong = opts.findIndex(x => !x.ok);
  const report = selectExamReadiness({ review:{questions:['core-case-6','core-case-6','missing']}, typeAnswers:{[q.id]:wrong, bogus:1} });
  assert.equal(byName(report,'Core').topics[0].current,1);
  assert.equal(byName(report,'Type II').topics[0].practice,1);
  assert.equal(byName(report,'Type II').topics[0].action.id,q.id);
  assert.equal(report.next.action.section,'Core');
  assert.equal(byName(selectExamReadiness({typeAnswers:{[q.id]:opts.findIndex(x=>x.ok)}}),'Type II').topics.length,0);
});
test('unsubmitted Universal test provides no answer or topic evidence; completed one gives exact misses and omissions', () => {
  const saved=startUniversal(banks,'fixture');
  const {pools}=hydrateUniversal(banks,saved);
  saved.answers[questionKey(2,pools[2][0].id)] = pools[2][0].opts[1];
  saved.answers[questionKey(2,pools[2][1].id)] = pools[2][1].opts[0];
  let report=selectExamReadiness({savedUniversal:saved});
  assert.equal(report.universalInProgress,true);
  assert.ok(report.sections.every(s=>s.score===null && s.topics.length===0));
  saved.submitted=true;
  report=selectExamReadiness({savedUniversal:saved});
  const type2=byName(report,'Type II');
  assert.equal(type2.score,1); assert.equal(type2.skipped,23);
  assert.equal(type2.topics.length,1); assert.equal(type2.topics[0].test,1);
  assert.equal(type2.topics[0].action.id,pools[2][0].id);
  assert.equal(byName(report,'Type I').topics.length,0);
});
test('newer Core completed test takes precedence, previous Universal still available while another test is in progress', () => {
  const saved=startUniversal(banks,'fixture');
  const {pools}=hydrateUniversal(banks,saved);
  const answers={[questionKey(2,pools[2][0].id)]:pools[2][0].opts[1]};
  const u=universalAssessmentEvidence(pools,answers);
  const pool=EXAM_BANK.slice(0,25);
  const q=pool[0], options=shuffleDet(q.opts,q.id+'_9');
  const core=coreAssessmentEvidence(pool,{[q.id]:options.findIndex(o=>!o.ok)},9);
  assert.equal(core[0].answered,1); assert.deepEqual(core[0].missedIds,[q.id]);
  const scores=[scoreAt('core','core',core,100), scoreAt('universal','fixture',u,99)];
  for(const entry of scores) assert.ok(validAssessmentEvidence(entry.kind,entry.score,entry.evidence));
  const report=selectExamReadiness({scores,savedUniversal:startUniversal(banks,'unfinished')});
  assert.equal(byName(report,'Core').source,'Core practice test');
  assert.equal(byName(report,'Core').topics[0].action.id,q.id);
  assert.equal(byName(report,'Type II').topics[0].action.id,pools[2][0].id);
  assert.equal(byName(report,'Type II').source,'Universal practice');
});
test('legacy scores are not turned into false per-topic evidence; future scores persist valid metadata only', () => {
  const legacy={kind:'core',id:'previous',score:18,at:100};
  const report=selectExamReadiness({scores:[legacy]});
  assert.equal(byName(report,'Core').score,18);
  assert.equal(byName(report,'Core').skipped,null);
  assert.equal(byName(report,'Core').topics.length,0);
  assert.equal(addStudyScore([],{...legacy,evidence:[]}).length,0);
  assert.equal(addStudyScore([],legacy).length,1);
});
test('large question banks retain missed questions and practice answers in portable backup', () => {
  const records = new Map([
    ['kelvin_missed_v41',JSON.stringify(Array.from({length:1000},(_,i)=>'case-'+i))],
    ['kelvin_type_practice_v41',JSON.stringify(Object.fromEntries(Array.from({length:1000},(_,i)=>['type-'+i,i%4])))],
    ['kelvin_saved_v41',JSON.stringify(Array.from({length:1000},(_,i)=>'reel-'+i))],
  ]);
  const restored=inspectStudyBackup(makeStudyBackup({getItem:k=>records.get(k)??null}));
  assert.equal(restored.kelvin_missed_v41.length,1000);
  assert.equal(Object.keys(restored.kelvin_type_practice_v41).length,1000);
  assert.equal(restored.kelvin_saved_v41,undefined);
});
