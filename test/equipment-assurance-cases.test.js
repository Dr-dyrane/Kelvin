import test from 'node:test';
import assert from 'node:assert/strict';
import {EQUIPMENT_ASSURANCE_CASES} from '../src/equipmentAssuranceCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('24 equipment assurance and maintenance decisions append with distinct exact cue, stem, route and source',()=>{
 assert.equal(EQUIPMENT_ASSURANCE_CASES.length,24);
 for(const [section,start] of [['Type I',146],['Type III',152]]){
  const batch=EQUIPMENT_ASSURANCE_CASES.filter(q=>q.section===section);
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
test('certification lab calculations and contaminant limits remain scoped',()=>{
 const test=EQUIPMENT_ASSURANCE_CASES.find(q=>q.id==='reference-assurance-i-aggregate');
 assert.equal(test.opts[0],(31+5)/40*100+'%');
 const purge=EQUIPMENT_ASSURANCE_CASES.find(q=>q.id==='reference-assurance-iii-purge-cap');
 assert.match(purge.opts[0],new RegExp((200*0.03)+' lb'));
 assert.match(purge.trap,/not an allowance/);
});
