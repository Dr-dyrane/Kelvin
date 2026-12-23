import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECIALTY_CIRCUIT_CASES} from '../src/specialtyCircuitCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('24 circuit decisions append with distinct exact cue, stem, route and source',()=>{
 assert.equal(SPECIALTY_CIRCUIT_CASES.length,24);
 for(const [section,start] of [['Type I',122],['Type III',128]]){
  const batch=SPECIALTY_CIRCUIT_CASES.filter(q=>q.section===section);
  assert.equal(batch.length,12);
  assert.deepEqual(TYPE_STUDY_PRACTICE[section].slice(start,start+12),batch);
  for(const q of batch){
   assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
   assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(hit=>hit.id===q.id),q.id);
   assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(hit=>hit.id===q.id),q.id);
   assert.ok(UNIVERSAL_LESSONS[section].lessons.some(l=>l.id===q.lesson),q.id);
   assert.equal(TYPE_STUDY_PRACTICE[section][exactTypePracticeIndex(section,q.id)],q,q.id);
   assert.ok(!ALL_TYPE_PRACTICE[section].some(item=>item.id===q.id),q.id);
  }
 }
});
test('baffle comparison uses model-specific differential limit',()=>{
 const q=SPECIALTY_CIRCUIT_CASES.find(q=>q.id==='reference-circuit-iii-baffle-limit');
 assert.match(q.opts[0],new RegExp('by '+(26-20)+' psi'));
 assert.match(q.trap,/not a universal/);
});
