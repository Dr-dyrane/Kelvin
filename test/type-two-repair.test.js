import assert from 'node:assert/strict';
import test from 'node:test';
import { REPAIR_CHOICES, REPAIR_PRACTICE, TYPE_II_REPAIR } from '../src/typeTwoRepair.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('the repair ticket links to the existing repair-clock transfer case', () => {
  const lesson = UNIVERSAL_LESSONS['Type II'].lessons.find(l => l.id === TYPE_II_REPAIR);
  const drill = ALL_TYPE_PRACTICE['Type II'].find(q => q.id === REPAIR_PRACTICE);
  assert.equal(lesson.options[0], '30 days');
  assert.match(drill.stem, /covered R-22 retail refrigeration rack/);
  assert.equal(drill.opts[0], '30 days from the refrigerant addition that revealed the exceedance');
});

test('repair ticket choices survive resume without replacing saved quick checks', () => {
  const seed = { section: 'Type II', lessonId: TYPE_II_REPAIR };
  for (const { id } of REPAIR_CHOICES) {
    const saved = normalizeTypeLessonDraft({ ...seed, prediction: id });
    assert.equal(saved.active, true);
    assert.deepEqual(openTypeLessonDraft(saved, seed.section, seed.lessonId), saved);
    assert.equal(normalizeTypeLessonDraft({ ...saved, prediction: null, active: false }).active, false);
  }
  assert.equal(normalizeTypeLessonDraft({ ...seed, prediction: 'full' }).active, false);
  const saved = normalizeTypeLessonDraft({ ...seed, stage: 'check', selected: 2, optionOrder: [2,1,0] });
  assert.equal(saved.selected, 2);
  assert.deepEqual(saved.optionOrder, [2,1,0]);
});
