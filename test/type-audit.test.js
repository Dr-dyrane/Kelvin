import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TYPE_II_TABLE_ONE } from '../src/typeTwoRecovery.js';
import { PT_REFERENCE, PT_REFERENCE_COUNT, PT_REFERENCE_GASES, ptReferenceRows } from '../src/ptReferenceSeries.js';
import { REFRIGERANTS } from '../src/refrigerants.js';
import { answerKelvinGuide } from '../src/kelvinGuide.js';

test('the study table matches § 82.156 Table 1 in both equipment-date columns', () => {
  assert.deepEqual(TYPE_II_TABLE_ONE.map(row => [row.before,row.after]), [[0,0],[0,0],[4,10],[4,10],[4,15]]);
});

test('refrigerant names missing from the official P/T chart have no invented readings', () => {
  assert.equal(REFRIGERANTS.length,26);
  assert.equal(PT_REFERENCE_COUNT,18);
  assert.equal(PT_REFERENCE_GASES.length,28);
  assert.equal(REFRIGERANTS.filter(({ref})=>!Object.hasOwn(PT_REFERENCE,ref)).length,10);
  assert.deepEqual(ptReferenceRows('R-11'),[]);
  assert(ptReferenceRows('R-123').some(({readings})=>readings.some(({reading})=>reading?.label.includes('in Hg vacuum'))));
});

test('Guide points a new or returning Basics learner to the existing draft', () => {
  const start=answerKelvinGuide('where do I start?',{basicsPrimary:true,basicsStarted:false});
  const resume=answerKelvinGuide('where do I start?',{basicsPrimary:true,basicsStarted:true});
  assert.equal(start.title,'Start with Refrigeration Basics');
  assert.equal(resume.title,'Return to Refrigeration Basics');
  assert.equal(start.actions[0].value,'basics');
  assert.equal(resume.actions[0].value,'basics');
});
