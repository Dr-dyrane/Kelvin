import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECIALTY_MAINTENANCE_CASES} from '../src/specialtyMaintenanceCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('24 specialty maintenance decisions append without changing previous positions, with distinct source and exact search',()=>{
 assert.equal(SPECIALTY_MAINTENANCE_CASES.length,24);
 for(const [section,start] of [['Type I',110],['Type III',116]]){
   const batch=SPECIALTY_MAINTENANCE_CASES.filter(q=>q.section===section);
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
test('gas pressure and tower water balances agree with specified inputs',()=>{
 const cases=new Map(SPECIALTY_MAINTENANCE_CASES.map(q=>[q.id,q]));
 assert.equal(cases.get('reference-maintenance-i-volume-weighted').opts[0],(20*1+4*3)/4+' mbar absolute');
 assert.equal(cases.get('reference-maintenance-iii-makeup-balance').opts[0],12+4+1+' gpm');
 assert.equal(cases.get('reference-maintenance-iii-cycles').opts[0],String(900/150));
});
