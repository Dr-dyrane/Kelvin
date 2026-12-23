import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_FIELD_CASES} from '../src/coreFieldCases.js';
import {TYPE_TWO_FIELD_CASES} from '../src/typeTwoFieldCases.js';
import {CORE_CASES} from '../src/corePracticeCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';

test('the fifth increment appends 32 independently searchable cases without changing earlier positions',()=>{
  assert.equal(CORE_FIELD_CASES.length,16);
  assert.equal(TYPE_TWO_FIELD_CASES.length,16);
  assert.deepEqual(CORE_CASES.slice(114,130),CORE_FIELD_CASES);
  assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(119,135),TYPE_TWO_FIELD_CASES);
  for (const q of [...CORE_FIELD_CASES,...TYPE_TWO_FIELD_CASES]) {
    assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
    assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(hit=>hit.id===q.id),q.id);
    assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(hit=>hit.id===q.id),q.id);
    if(q.section){
      assert.ok(UNIVERSAL_LESSONS[q.section].lessons.some(l=>l.id===q.lesson),q.id);
      assert.equal(TYPE_STUDY_PRACTICE[q.section][exactTypePracticeIndex(q.section,q.id)],q,q.id);
      assert.ok(!ALL_TYPE_PRACTICE[q.section].some(item=>item.id===q.id),q.id);
    }
  }
});
test('force, density and gas-amount cases use the stated independent quantities',()=>{
  const q=i=>CORE_FIELD_CASES[i];
  assert.equal(q(3).opts[0],(40*3)+' lbf');
  assert.equal(q(4).opts[0],(18/3)+' lb per cubic foot');
  assert.match(q(8).opts[0],/Half/);
});
