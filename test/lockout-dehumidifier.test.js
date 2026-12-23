import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_LOCKOUT_CASES,TYPE_I_DEHUMIDIFIER_CASES} from '../src/lockoutDehumidifierCases.js';
import {CORE_CASES} from '../src/corePracticeCases.js';
import {ALL_TYPE_PRACTICE,TYPE_STUDY_PRACTICE,exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('24 new workplace energy-control and dehumidifier cases preserve old banks and exact source routes',()=>{
 assert.equal(CORE_LOCKOUT_CASES.length,12);
 assert.equal(TYPE_I_DEHUMIDIFIER_CASES.length,12);
 assert.deepEqual(CORE_CASES.slice(206,218),CORE_LOCKOUT_CASES);
 assert.deepEqual(TYPE_STUDY_PRACTICE['Type I'].slice(158,170),TYPE_I_DEHUMIDIFIER_CASES);
 for(const q of [...CORE_LOCKOUT_CASES,...TYPE_I_DEHUMIDIFIER_CASES]){
  assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(h=>h.id===q.id),q.id);
  assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(h=>h.id===q.id),q.id);
  assert.equal(q.opts.length,4);
  if(q.section){assert.ok(UNIVERSAL_LESSONS[q.section].lessons.some(l=>l.id===q.lesson));assert.equal(TYPE_STUDY_PRACTICE[q.section][exactTypePracticeIndex(q.section,q.id)],q);assert.ok(!ALL_TYPE_PRACTICE[q.section].includes(q));}
 }
});
