import assert from 'node:assert/strict';
import test from 'node:test';
import { TYPE_II_LEAK, SECTION_608_LEAK_RATES, LEAK_PRACTICE } from '../src/typeTwoLeak.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('leak lesson separates a qualitative diagnosis from Section 608 scope and recall', () => {
  assert.deepEqual(SECTION_608_LEAK_RATES.map(([,value]) => value), ['10%', '20%', '30%']);
  const original = UNIVERSAL_LESSONS['Type II'].lessons.find(l => l.id === TYPE_II_LEAK);
  assert.match(original.exam, /at least 50 lb of ozone-depleting refrigerant/);
  assert.match(original.detail, /Separate AIM Act requirements/);
  assert.equal(original.options[0], '20%');
  assert.match(ALL_TYPE_PRACTICE['Type II'].find(q => q.id === LEAK_PRACTICE).stem, /comfort-cooling.*75 lb/);
});
test('leak diagnosis round-trips without changing older check answers or accepting another lesson’s choice', () => {
  const seed = { section: 'Type II', lessonId: TYPE_II_LEAK };
  const previous = normalizeTypeLessonDraft({ ...seed, stage: 'check', selected: 2, optionOrder: [1, 2, 0] });
  assert.equal(previous.selected, 2);
  assert.deepEqual(previous.optionOrder, [1, 2, 0]);
  const picked = normalizeTypeLessonDraft({ ...seed, prediction: 'look-for-leak' });
  assert.equal(picked.active, true);
  assert.deepEqual(openTypeLessonDraft(picked, seed.section, seed.lessonId), picked);
  assert.equal(normalizeTypeLessonDraft({ ...seed, prediction: 'high-over' }).active, false);
  assert.equal(normalizeTypeLessonDraft({ ...picked, active: false, prediction: null }).active, false);
});
