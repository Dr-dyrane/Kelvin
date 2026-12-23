import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECIALTY_FIELD_CASES} from '../src/specialtyFieldCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('32 specialty cases retain original order, exact search and valid review routes',()=>{
  assert.equal(SPECIALTY_FIELD_CASES.length,32);
  for(const [section,start] of [['Type I',82],['Type III',88]]){
    const batch=SPECIALTY_FIELD_CASES.filter(q=>q.section===section);
    assert.equal(batch.length,16);
    assert.deepEqual(TYPE_STUDY_PRACTICE[section].slice(start,start+16),batch);
    for (const q of batch){
      assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
      assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(hit=>hit.id===q.id),q.id);
      assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(hit=>hit.id===q.id),q.id);
      assert.ok(UNIVERSAL_LESSONS[section].lessons.some(l=>l.id===q.lesson),q.id);
      assert.equal(TYPE_STUDY_PRACTICE[section][exactTypePracticeIndex(section,q.id)],q);
      assert.ok(!ALL_TYPE_PRACTICE[section].some(item=>item.id===q.id));
    }
  }
});
test('the tower and plant calculations use the correct reference and sign',()=>{
 const q=key=>SPECIALTY_FIELD_CASES.find(q=>q.id==='reference-specialty-'+key);
 assert.equal(q('iii-tower-range').opts[0],(96-84)+'°F');
 assert.equal(q('iii-tower-approach').opts[0],(78-72)+'°F');
 assert.equal(q('iii-plant-kwton').opts[0],(180/300).toFixed(2)+' kW/ton');
 assert.equal(q('iii-plant-total-power').opts[0],'An increase of '+(12-8)+' kW.');
});
