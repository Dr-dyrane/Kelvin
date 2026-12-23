import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECIALTY_CONTROL_CASES} from '../src/specialtyControlCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('24 specialty controls append without changing previous positions, with distinct source and exact search',()=>{
 assert.equal(SPECIALTY_CONTROL_CASES.length,24);
 for(const [section,start] of [['Type I',98],['Type III',104]]){
   const batch=SPECIALTY_CONTROL_CASES.filter(q=>q.section===section);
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
