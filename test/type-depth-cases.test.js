import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPE_DEPTH_CASES } from '../src/typeDepthCases.js';
import { selectSearchHits } from '../src/studySelectors.js';
import { TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex } from '../src/allTypePractice.js';

test('new Type I and III transfer cases are distinct and discoverable by their deciding cues', () => {
  assert.equal(TYPE_DEPTH_CASES.length, 48);
  assert.equal(TYPE_DEPTH_CASES.filter(q=>q.section==='Type I').length,24);
  assert.equal(TYPE_DEPTH_CASES.filter(q=>q.section==='Type III').length,24);
  assert.equal(new Set(TYPE_DEPTH_CASES.map(q=>q.dom)).size,48);
  for(const caseItem of TYPE_DEPTH_CASES){
    assert.ok(selectSearchHits('Exam Qs',caseItem.cue,true).some(hit=>hit.id===caseItem.id),caseItem.id);
    assert.equal(TYPE_STUDY_PRACTICE[caseItem.section][exactTypePracticeIndex(caseItem.section,caseItem.id)],caseItem);
    assert.ok(!ALL_TYPE_PRACTICE[caseItem.section].some(q=>q.id===caseItem.id));
  }
});
test('quantitative options reflect their stated conversion and applicable units', () => {
  const byKey=key=>TYPE_DEPTH_CASES.find(q=>q.id==='reference-depth-'+key);
  assert.equal(byKey('i-tare-balance').opts[0], Math.round((4.96-4.80)*1000)+' g');
  assert.equal(byKey('iii-absolute-conversion').opts[0], (760-735)+' mm Hg absolute');
  assert.equal(byKey('iii-oil-local-pressure').opts[0], 'It equals '+(19-14)+' psig.');
  assert.equal(byKey('iii-pressure-lift').opts[0], (18-7)+' psi');
});
