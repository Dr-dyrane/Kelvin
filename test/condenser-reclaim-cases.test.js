import test from 'node:test';
import assert from 'node:assert/strict';
import {TYPE_TWO_CONDENSER_RECLAIM_CASES as cases} from '../src/condenserReclaimCases.js';
import {TYPE_STUDY_PRACTICE,ALL_TYPE_PRACTICE,exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
test('12 independent heat-rejection decisions append without modifying other practice or assessment positions',()=>{
 assert.equal(cases.length,12);
 assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(211),cases);
 for(const q of cases){assert.equal(TYPE_STUDY_PRACTICE['Type II'][exactTypePracticeIndex('Type II',q.id)],q);assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(hit=>hit.id===q.id));assert.ok(!ALL_TYPE_PRACTICE['Type II'].some(item=>item.id===q.id));assert.ok(Object.isFrozen(q.opts));}
 assert.equal(new Set(cases.map(q=>q.dom)).size,12);
});
