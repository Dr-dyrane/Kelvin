import assert from 'node:assert/strict';
import test from 'node:test';
import { TYPE_II_WORK_ORDER, WORK_ORDER_CASES, WORK_ORDER_PRACTICE } from '../src/typeTwoWorkOrder.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';
import { exactTypePracticeIndex } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

const seed = { section: 'Type II', lessonId: TYPE_II_WORK_ORDER };

test('the pilot saves a real prediction and carries the same choices into recall', () => {
  const open = openTypeLessonDraft(null, seed.section, seed.lessonId);
  assert.equal(open.active, false);
  for (const { id } of WORK_ORDER_CASES) {
    const tried = normalizeTypeLessonDraft({ ...open, prediction: id });
    assert.equal(tried.active, true);
    assert.equal(openTypeLessonDraft(tried, seed.section, seed.lessonId).prediction, id);
    const check = normalizeTypeLessonDraft({ ...tried, stage: 'check' });
    assert.deepEqual(check.optionOrder, open.optionOrder);
    assert.equal(check.prediction, id);
    assert.equal(normalizeTypeLessonDraft({ ...tried, prediction: null }).active, false);
  }
  assert.equal(normalizeTypeLessonDraft({ ...open, prediction: 'unknown' }).active, false);
});

test('legacy quick-check drafts still mean the same question and answer', () => {
  const old = { ...seed, stage: 'check', selected: 2, optionOrder: [2, 1, 0] };
  const resumed = openTypeLessonDraft(old, seed.section, seed.lessonId);
  assert.equal(resumed.stage, old.stage);
  assert.equal(resumed.selected, old.selected);
  assert.deepEqual(resumed.optionOrder, old.optionOrder);
  assert.equal(UNIVERSAL_LESSONS['Type II'].lessons[0].options[resumed.selected], 'A low-pressure centrifugal chiller');
  assert.equal(exactTypePracticeIndex(seed.section, WORK_ORDER_PRACTICE), 0);
});
