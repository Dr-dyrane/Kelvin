import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_CERT_VALVE_CASES, TYPE_TWO_CERT_VALVE_CASES} from '../src/certValveCases.js';
import {CORE_CASES} from '../src/corePracticeCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
test('24 certification and valve decisions have exact independent launch paths',()=>{
 assert.deepEqual(CORE_CASES.slice(182,194), CORE_CERT_VALVE_CASES);
 assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(187,199),TYPE_TWO_CERT_VALVE_CASES);
 assert.equal(CORE_CERT_VALVE_CASES.length,12); assert.equal(TYPE_TWO_CERT_VALVE_CASES.length,12);
 for(const q of [...CORE_CERT_VALVE_CASES,...TYPE_TWO_CERT_VALVE_CASES]){
  assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(hit=>hit.id===q.id),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(hit=>hit.id===q.id),q.id);
  if(q.section){
   assert.equal(TYPE_STUDY_PRACTICE[q.section][exactTypePracticeIndex(q.section,q.id)],q);
   assert.ok(!ALL_TYPE_PRACTICE[q.section].some(item=>item.id===q.id));
  }
 }
});
test('weighted blend GWP uses nominal mass fractions, not a simple mean',()=>{
 assert.equal(Number(CORE_CERT_VALVE_CASES[6].opts[0]),0.25*1000+0.75*20);
 assert.match(CORE_CERT_VALVE_CASES[7].trap,/not a general scientific claim/);
 assert.match(TYPE_TWO_CERT_VALVE_CASES[0].trap,/partial-load/);
});
