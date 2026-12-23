import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPE_TRANSFER_CASES } from '../src/typeTransferCases.js';
import { TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex } from '../src/allTypePractice.js';
import { selectSearchHits } from '../src/studySelectors.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('all 32 new transfer cases append to their existing track and retain exact cue, stem and related route',()=>{
  assert.equal(TYPE_TRANSFER_CASES.length,32);
  for(const [section,start] of [['Type I',66],['Type III',72]]){
    const batch=TYPE_TRANSFER_CASES.filter(q=>q.section===section);
    assert.equal(batch.length,16);
    assert.deepEqual(TYPE_STUDY_PRACTICE[section].slice(start,start+16),batch);
    for(const q of batch){
      assert.ok(q.stem.toLowerCase().includes(q.cue.toLowerCase()),q.id);
      assert.ok(selectSearchHits('Exam Qs',q.cue,true).some(h=>h.id===q.id),q.id);
      assert.ok(selectSearchHits('Exam Qs',q.stem,true).some(h=>h.id===q.id),q.id);
      assert.ok(UNIVERSAL_LESSONS[section].lessons.some(l=>l.id===q.lesson),q.id);
      assert.equal(TYPE_STUDY_PRACTICE[section][exactTypePracticeIndex(section,q.id)],q,q.id);
      assert.ok(!ALL_TYPE_PRACTICE[section].some(item=>item.id===q.id),q.id);
    }
  }
});
test('new approach and net pressure examples retain the physical reference and arithmetic',()=>{
  const q=key=>TYPE_TRANSFER_CASES.find(q=>q.id==='reference-transfer-'+key);
  assert.equal(q('iii-condenser-approach').opts[0],(92-86)+'°F');
  assert.equal(q('iii-evap-approach').opts[0],(44-40)+'°F with leaving chilled water warmer than refrigerant saturation.');
  assert.equal(q('iii-oil-net-differential').opts[0],(18-(-5))+' psi differential.');
});
