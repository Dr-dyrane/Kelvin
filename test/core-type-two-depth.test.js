import test from 'node:test';
import assert from 'node:assert/strict';
import { CORE_DEPTH_CASES } from '../src/coreDepthCases.js';
import { TYPE_TWO_DEPTH_CASES } from '../src/typeTwoDepthCases.js';
import { CORE_CASES } from '../src/corePracticeCases.js';
import { TYPE_STUDY_PRACTICE, exactTypePracticeIndex } from '../src/allTypePractice.js';
import { selectSearchHits } from '../src/studySelectors.js';
import { ESCO_PT_TABLES } from '../src/escoPt2026.js';

test('the third batch appends original cases and their exact cues are searchable',()=>{
  assert.equal(CORE_DEPTH_CASES.length,36);
  assert.equal(TYPE_TWO_DEPTH_CASES.length,32);
  assert.deepEqual(CORE_CASES.slice(78,114),CORE_DEPTH_CASES);
  assert.deepEqual(TYPE_STUDY_PRACTICE['Type II'].slice(87,119),TYPE_TWO_DEPTH_CASES);
  for (const item of [...CORE_DEPTH_CASES,...TYPE_TWO_DEPTH_CASES]) {
    assert.ok(item.stem.toLowerCase().includes(item.cue.toLowerCase()),item.id);
    assert.ok(selectSearchHits('Exam Qs',item.cue,true).some(q=>q.id===item.id),item.id);
    if(item.section)assert.equal(TYPE_STUDY_PRACTICE[item.section][exactTypePracticeIndex(item.section,item.id)],item);
  }
});
test('Core chart questions retain the published readings and units',()=>{
  const cell=(col,temp)=>{
    const t=ESCO_PT_TABLES.find(x=>x.columns.includes(col));
    return t.rows.find(x=>x[0]===temp)[1+t.columns.indexOf(col)];
  };
  const core=num=>CORE_CASES.find(q=>q.id==='core-case-'+num);
  assert.equal(core(105).opts[0],cell('R-134a',40)+' psig');
  assert.equal(cell('R-1233zd',65),'0.0');
  assert.equal(core(107).opts[0],cell('R-407C Bubble',40)+' psig; '+cell('R-407C Dew',40)+' psig');
  assert.equal(core(108).opts[0],cell('R-409A Dew',-20).replace(' Hg',' in Hg vacuum'));
  assert.equal(cell('R-407C Bubble',65),cell('R-407C Dew',75));
  assert.equal(core(109).opts[0], '10°F');
  assert.equal(cell('R-744',-40),'132');
  assert.equal(cell('R-123',-40),'*');
});
test('new quantitative cases preserve arithmetic and statutory boundaries',()=>{
  const core=num=>CORE_CASES.find(q=>q.id==='core-case-'+num);
  const type=key=>TYPE_TWO_DEPTH_CASES.find(q=>q.id==='reference-ii-depth-'+key);
  assert.equal(core(84).opts[0], (2000/100)+' times the first');
  assert.equal(core(98).opts[0],(2*80+6*40)/8+'°F');
  assert.equal(core(113).opts[0],(36-(60-28))+' lb');
  assert.equal(type('ratio-absolute').opts[0],(220/55)+':1');
  assert.equal(type('parts-cap').opts[0],`Day ${Math.min(170+30,180)}.`);
  assert.match(type('monitor-loss-limit').opts[0],new RegExp(`^${Math.min(300*.1,50)} lb`));
});
