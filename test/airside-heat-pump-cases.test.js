import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_AIRSIDE_CASES, TYPE_TWO_AIRSIDE_CASES} from '../src/airsideHeatPumpCases.js';
import {CORE_CASES} from '../src/corePracticeCases.js';
import {TYPE_STUDY_PRACTICE, ALL_TYPE_PRACTICE, exactTypePracticeIndex} from '../src/allTypePractice.js';
import {selectSearchHits} from '../src/studySelectors.js';
import {UNIVERSAL_LESSONS} from '../src/universalLessons.js';
test('24 airside and heat pump decisions are individually searchable and linked',()=>{
  assert.equal(CORE_AIRSIDE_CASES.length,12);
  assert.equal(TYPE_TWO_AIRSIDE_CASES.length,12);
  assert.deepEqual(CORE_CASES.slice(146,158),CORE_AIRSIDE_CASES);
  assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(151,163),TYPE_TWO_AIRSIDE_CASES);
  for(const q of [...CORE_AIRSIDE_CASES,...TYPE_TWO_AIRSIDE_CASES]){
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
test('airside heat, moisture and load balances agree with stated inputs',()=>{
 assert.equal(CORE_AIRSIDE_CASES[3].opts[0],(1.08*900*15).toLocaleString('en-US')+' BTU/h');
 assert.equal(CORE_AIRSIDE_CASES[4].opts[0],(30000-22000).toLocaleString('en-US')+' BTU/h');
 assert.equal(CORE_AIRSIDE_CASES[5].opts[0],.75*78+.25*98+'°F');
 assert.equal(CORE_AIRSIDE_CASES[6].opts[0],55-3+'°F');
 assert.equal(CORE_AIRSIDE_CASES[7].opts[0],(2000*5).toLocaleString('en-US')+' BTU/h');
 assert.equal(CORE_AIRSIDE_CASES[8].opts[0],1000*.003+' lb/h');
 assert.equal(TYPE_TWO_AIRSIDE_CASES[6].opts[0],(24000-18000).toLocaleString('en-US')+' BTU/h');
});
