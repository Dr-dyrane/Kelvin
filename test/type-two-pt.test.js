import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeTypeLessonDraft } from '../src/typeLessonDraft.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { TYPE_II_PT, TYPE_II_PT_EXAMPLE, TYPE_II_PT_CHECK, TYPE_II_PT_ROWS } from '../src/typeTwoPt.js';
import { TYPE_DELAYED } from '../src/learningRecall.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';

test('worked example and new check use the published R-410A readings', () => {
  assert.deepEqual(TYPE_II_PT_ROWS.map(({ temp, pressure }) => [temp, pressure]), [[35,'107'], [40,'118'], [45,'130'], [50,'143']]);
  assert.deepEqual(TYPE_II_PT_EXAMPLE, { temp:40, pressure:'118', pipe:52, difference:12 });
  assert.deepEqual(TYPE_II_PT_CHECK, { temp:45, pressure:'130', pipe:60, difference:15 });
  assert.equal(UNIVERSAL_LESSONS['Type II'].lessons.find(l => l.id === TYPE_II_PT).options[0], '15°F');
  assert.equal(TYPE_DELAYED[TYPE_II_PT].right, '9°F');
  assert.equal(ALL_TYPE_PRACTICE['Type II'].length, 27);
});
test('working the correct chart row persists without accepting an incorrect reveal', () => {
  const common = { section:'Type II', lessonId: TYPE_II_PT };
  assert.equal(normalizeTypeLessonDraft({ ...common, prediction:45, active:true }).active, false);
  const read = normalizeTypeLessonDraft({ ...common, prediction:40, active:true });
  assert.equal(read.active, true);
  assert.equal(read.prediction, 40);
  assert.equal(normalizeTypeLessonDraft({ ...read, stage:'check', selected:0 }).selected, 0);
});
