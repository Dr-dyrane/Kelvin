import assert from 'node:assert/strict';
import test from 'node:test';
import { CHARGE_EXAMPLE, CHARGE_PRACTICE, TYPE_II_CHARGE } from '../src/typeTwoCharge.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('full charge is the whole-system denominator, not the refill', () => {
  assert.equal(CHARGE_EXAMPLE.refillPercent, 7.5);
  const lesson = UNIVERSAL_LESSONS['Type II'].lessons.find(l => l.id === TYPE_II_CHARGE);
  assert.equal(lesson.options[0], 'The system’s full charge');
  assert.match(ALL_TYPE_PRACTICE['Type II'].find(q => q.id === CHARGE_PRACTICE).stem, /80 lb full charge/);
});

test('full-charge predictions resume and old quick checks keep their choices', () => {
  const seed = { section: 'Type II', lessonId: TYPE_II_CHARGE };
  for (const prediction of ['added', 'full']) {
    const saved = normalizeTypeLessonDraft({ ...seed, prediction });
    assert.equal(saved.active, true);
    assert.deepEqual(openTypeLessonDraft(saved, seed.section, seed.lessonId), saved);
    assert.equal(normalizeTypeLessonDraft({ ...saved, prediction: null, active: false }).active, false);
  }
  assert.equal(normalizeTypeLessonDraft({ ...seed, prediction: 'look-for-leak' }).active, false);
  const previous = normalizeTypeLessonDraft({ ...seed, stage: 'check', selected: 2, optionOrder: [1,2,0] });
  assert.equal(previous.selected, 2);
  assert.deepEqual(previous.optionOrder, [1,2,0]);
});
