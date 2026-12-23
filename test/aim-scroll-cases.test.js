import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_AIM_CASES, TYPE_TWO_AIM_SCROLL_CASES} from '../src/aimScrollCases.js';
import {CORE_CASES} from '../src/corePracticeCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
test('24 AIM and compressor decisions have exact independent launch paths',()=>{
 assert.deepEqual(CORE_CASES.slice(170,182), CORE_AIM_CASES);
 assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(175,187),TYPE_TWO_AIM_SCROLL_CASES);
 assert.equal(CORE_AIM_CASES.length,12); assert.equal(TYPE_TWO_AIM_SCROLL_CASES.length,12);
 for(const q of [...CORE_AIM_CASES,...TYPE_TWO_AIM_SCROLL_CASES]){
  assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(hit=>hit.id===q.id),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(hit=>hit.id===q.id),q.id);
  if(q.section){
   assert.equal(TYPE_STUDY_PRACTICE[q.section][exactTypePracticeIndex(q.section,q.id)],q);
   assert.ok(!ALL_TYPE_PRACTICE[q.section].some(item=>item.id===q.id));
  }
 }
});
test('AIM legislation is kept distinct from the Section 608 scope and dates',()=>{
 assert.match(CORE_AIM_CASES[0].trap,/separate Section 608/);
 assert.match(CORE_AIM_CASES[6].opts[0],/16\.7%/);
 assert.match(TYPE_TWO_AIM_SCROLL_CASES[0].trap,/Part 82/);
 assert.match(TYPE_TWO_AIM_SCROLL_CASES[2].opts[0],/January 1, 2027/);
});
