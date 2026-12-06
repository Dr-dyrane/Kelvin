import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';

test('legacy lesson IDs resume at the diagram or lesson intro with the same option order', () => {
  const old = { section: 'Type I', lessonId: 'small-recover' };
  assert.deepEqual(normalizeTypeLessonDraft(old), {
    ...old, stage: 'learn', active: false, selected: null, optionOrder: [1, 2, 0],
  });
});

test('returning to the same Type lesson restores diagram and original answer order', () => {
  const saved = { section: 'Type II', lessonId: 'type2-recover', stage: 'learn',
    active: true, selected: null, optionOrder: [2, 0, 1] };
  assert.deepEqual(openTypeLessonDraft(JSON.parse(JSON.stringify(saved)), saved.section, saved.lessonId), saved);
});

test('question, wrong feedback and correct feedback resume without changing selection', () => {
  for (const selected of [null, 2, 0]) {
    const saved = { section: 'Type I', lessonId: 'small-recover', stage: 'check',
      active: true, selected, optionOrder: [0, 2, 1] };
    assert.deepEqual(openTypeLessonDraft(saved, saved.section, saved.lessonId), saved);
    assert.equal(normalizeTypeLessonDraft({ ...saved, stage: 'learn' }).selected, null);
  }
});

test('opening a different lesson starts fresh; invalid old records fail safely', () => {
  const saved = { section: 'Type II', lessonId: 'type2-recover', stage: 'check', active: true, selected: 0 };
  const other = openTypeLessonDraft(saved, 'Type I', 'small');
  assert.equal(other.stage, 'learn');
  assert.equal(other.selected, null);
  assert.equal(other.active, false);
  assert.equal(normalizeTypeLessonDraft({ section: '__proto__', lessonId: 'small' }), null);
  assert.equal(normalizeTypeLessonDraft({ section: 'Type I', lessonId: 'removed' }), null);
  const bad = normalizeTypeLessonDraft({ ...saved, selected: 10, optionOrder: [1, 1, 2] });
  assert.equal(bad.selected, null);
  assert.equal(new Set(bad.optionOrder).size, 3);
});
