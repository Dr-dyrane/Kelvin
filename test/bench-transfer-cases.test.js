import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_BENCH_TRANSFER, TYPE_TWO_BENCH_TRANSFER} from '../src/benchTransferCases.js';
import {CORE_CASES} from '../src/corePracticeCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('the seventh increment adds 32 searchable original decisions at stable indexes',()=>{
  assert.equal(CORE_BENCH_TRANSFER.length,16);
  assert.equal(TYPE_TWO_BENCH_TRANSFER.length,16);
  assert.deepEqual(CORE_CASES.slice(130,146),CORE_BENCH_TRANSFER);
  assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(135,151),TYPE_TWO_BENCH_TRANSFER);
  for(const q of [...CORE_BENCH_TRANSFER,...TYPE_TWO_BENCH_TRANSFER]){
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
test('isolated classroom circuit calculations agree with stated quantities',()=>{
  assert.equal(CORE_BENCH_TRANSFER[0].opts[0],24/12+' A');
  assert.equal(CORE_BENCH_TRANSFER[1].opts[0],4+8+' ohms');
  assert.equal(CORE_BENCH_TRANSFER[2].opts[0],1/(1/10+1/10)+' ohms');
  assert.equal(CORE_BENCH_TRANSFER[3].opts[0],120*5+' W');
});
