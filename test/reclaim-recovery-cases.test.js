import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_RECLAIM_CASES, TYPE_TWO_RECLAIM_CASES} from '../src/reclaimRecoveryCases.js';
import {CORE_CASES} from '../src/corePracticeCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
test('24 reclaim and recovery decisions have exact independent launch paths',()=>{
 assert.deepEqual(CORE_CASES.slice(158,170), CORE_RECLAIM_CASES);
 assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(163,175),TYPE_TWO_RECLAIM_CASES);
 assert.equal(CORE_RECLAIM_CASES.length,12); assert.equal(TYPE_TWO_RECLAIM_CASES.length,12);
 for(const q of [...CORE_RECLAIM_CASES,...TYPE_TWO_RECLAIM_CASES]){
  assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(hit=>hit.id===q.id),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(hit=>hit.id===q.id),q.id);
  if(q.section){
   assert.equal(TYPE_STUDY_PRACTICE[q.section][exactTypePracticeIndex(q.section,q.id)],q);
   assert.ok(!ALL_TYPE_PRACTICE[q.section].some(item=>item.id===q.id));
  }
 }
});
test('reclamation calculations explicitly distinguish incoming mass and process cap',()=>{
 assert.equal(CORE_RECLAIM_CASES[1].opts[0],800*.015+' lb');
 assert.match(CORE_RECLAIM_CASES[4].opts[0],new RegExp((92+8)+' lb'));
 assert.match(CORE_RECLAIM_CASES[1].trap,/not permission to vent/);
});
