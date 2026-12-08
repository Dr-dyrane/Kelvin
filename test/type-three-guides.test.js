import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPE_THREE_GUIDES } from '../src/typeThreeGuides.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { UNIVERSAL_SCENARIOS } from '../src/universalScenarios.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft, readTypeTrailDraft, writeTypeTrailDraft } from '../src/typeLessonDraft.js';

const section = 'Type III';
const lessons = UNIVERSAL_LESSONS[section].lessons;
const cases = UNIVERSAL_SCENARIOS[section];
const practiceMap = ['Purge diagnosis', 'Recovery checks', 'Freeze prevention', 'Leak testing', 'Pressure rebound'];

test('each original Type III lesson has a visual prediction and an existing related scenario', () => {
  assert.deepEqual(Object.keys(TYPE_THREE_GUIDES), lessons.map(({ id }) => id));
  lessons.forEach(({ id }, index) => {
    const guide = TYPE_THREE_GUIDES[id];
    assert.equal(cases.find(item => item.id === guide.practice)?.dom, practiceMap[index]);
    assert.equal(guide.choices.length, 2);
    assert.equal(guide.choices.filter(({ id }) => id === guide.answer).length, 1);
    assert.ok(guide.choices.every(({ id }) => guide.valid(id)));
    assert.equal(guide.valid('__proto__'), false);
  });
});

test('legacy Type III checks preserve option order and selection', () => {
  for (const { id, variant } of lessons) {
    for (const selected of [0, 1, 2, null]) {
      const old = { section, lessonId: id, stage: 'check', active: true, optionOrder: [2, 1, 0], selected };
      const resumed = openTypeLessonDraft(old, section, id);
      assert.equal(resumed.stage, 'check');
      assert.equal(resumed.selected, selected);
      assert.deepEqual(resumed.optionOrder, old.optionOrder);
      assert.equal(normalizeTypeLessonDraft({ ...resumed, stage: 'learn' }).active, Boolean(variant));
    }
  }
});

test('every prediction persists, activates its reveal, and resets without touching another trail', () => {
  const data = {};
  const storage = { get: (key, fallback) => data[key] ?? fallback, set: (key, value) => { data[key] = value; } };
  const other = openTypeLessonDraft(null, 'Type II', 'type2-recover');
  writeTypeTrailDraft('Type II', other, storage);
  for (const { id } of lessons) {
    const start = openTypeLessonDraft(null, section, id);
    for (const { id: guess } of TYPE_THREE_GUIDES[id].choices) {
      const prediction = normalizeTypeLessonDraft({ ...start, prediction: guess });
      assert.equal(prediction.active, true);
      writeTypeTrailDraft(section, prediction, storage);
      assert.deepEqual(readTypeTrailDraft(section, storage), prediction);
    }
    assert.equal(normalizeTypeLessonDraft({ ...start, active: false, prediction: '__proto__' }).active, false);
    writeTypeTrailDraft(section, null, storage);
    assert.equal(readTypeTrailDraft(section, storage), null);
  }
  assert.deepEqual(readTypeTrailDraft('Type II', storage), other);
});
