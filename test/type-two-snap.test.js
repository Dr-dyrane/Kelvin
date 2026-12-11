import assert from 'node:assert/strict';
import test from 'node:test';
import { TYPE_II_SNAP, SNAP_AC_SOURCE, SNAP_WORK_ORDERS } from '../src/typeTwoSnap.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { normalizeTypeLessonDraft as normalize } from '../src/typeLessonDraft.js';
import { TYPE_DELAYED } from '../src/learningRecall.js';

test('the SNAP work orders distinguish new equipment from retrofit and persist independently of the check', () => {
  const lesson = UNIVERSAL_LESSONS['Type II'].lessons.find(item => item.id === TYPE_II_SNAP);
  assert.equal(lesson.source, SNAP_AC_SOURCE);
  assert.match(lesson.options[0], /retrofit and its conditions/);
  assert.match(SNAP_WORK_ORDERS[0].explanation, /subject to use conditions/);
  assert.match(SNAP_WORK_ORDERS[1].explanation, /does not allow converting/);
  const seed = { section: 'Type II', lessonId: TYPE_II_SNAP };
  for (const { id } of SNAP_WORK_ORDERS) {
    assert.equal(normalize({ ...seed, prediction: id }).active, true);
    assert.equal(normalize({ ...seed, stage: 'check', selected: 0, prediction: id }).prediction, id);
  }
  assert.equal(normalize({ ...seed, prediction: 'unrelated' }).active, false);
  assert.ok(TYPE_DELAYED[TYPE_II_SNAP].right);
});
