import assert from 'node:assert/strict';
import test from 'node:test';
import { TYPE_II_ISOLATION, ISOLATION_CHOICES, ISOLATION_PRACTICE } from '../src/typeTwoIsolation.js';
import { TYPE_TWO_GUIDES } from '../src/typeTwoGuides.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('Type II lessons have guides; established lessons retain their practice cases', () => {
  for (const lesson of UNIVERSAL_LESSONS['Type II'].lessons) {
    assert.ok(TYPE_TWO_GUIDES[lesson.id]?.valid, lesson.id);
    if (lesson.id === 'type2-pt') continue; // The new chart lesson has its own check; no bank item is reused for it.
    assert.ok(ALL_TYPE_PRACTICE['Type II'].some(q => q.id === TYPE_TWO_GUIDES[lesson.id]?.practice), lesson.id);
  }
  const original = UNIVERSAL_LESSONS['Type II'].lessons.find(l => l.id === TYPE_II_ISOLATION);
  assert.equal(original.options[0], 'They still reach the normal applicable recovery target');
  assert.equal(ALL_TYPE_PRACTICE['Type II'].find(q => q.id === ISOLATION_PRACTICE).opts[0], '0 psig');
});
test('isolation choices persist and preserve old leak-scene and quick-check drafts', () => {
  const seed = { section: 'Type II', lessonId: TYPE_II_ISOLATION };
  for (const { id } of ISOLATION_CHOICES) {
    const saved = normalizeTypeLessonDraft({ ...seed, prediction: id });
    assert.ok(saved.active);
    assert.deepEqual(openTypeLessonDraft(saved, seed.section, seed.lessonId), saved);
  }
  assert.equal(normalizeTypeLessonDraft({ ...seed, prediction: 'liquid-line' }).active, false);
  const prior = normalizeTypeLessonDraft({ ...seed, active: true, stage: 'check', selected: 2, optionOrder: [2,1,0] });
  assert.equal(prior.active, true);
  assert.equal(prior.selected, 2);
  assert.deepEqual(prior.optionOrder, [2,1,0]);
});
