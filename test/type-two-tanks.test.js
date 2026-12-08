import assert from 'node:assert/strict';
import test from 'node:test';
import { TYPE_II_TANKS, TANK_LOCATIONS, TANKS_PRACTICE } from '../src/typeTwoTanks.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('the two vessels are identified by their routes and the related practice is not the same question', () => {
  assert.deepEqual(TANK_LOCATIONS.map(l => [l.route, l.name]), [
    ['Condenser → metering device', 'Liquid receiver'],
    ['Evaporator → compressor', 'Suction accumulator'],
  ]);
  assert.equal(UNIVERSAL_LESSONS['Type II'].lessons.find(l => l.id === TYPE_II_TANKS).options[0], 'Suction accumulator');
  assert.equal(ALL_TYPE_PRACTICE['Type II'].find(q => q.id === TANKS_PRACTICE).opts[0], 'Liquid refrigerant leaving the condenser');
});
test('circuit choices persist independently from the original check', () => {
  const seed = { section: 'Type II', lessonId: TYPE_II_TANKS };
  for (const { id } of TANK_LOCATIONS) {
    const saved = normalizeTypeLessonDraft({ ...seed, prediction: id });
    assert.ok(saved.active);
    assert.deepEqual(openTypeLessonDraft(saved, seed.section, seed.lessonId), saved);
  }
  assert.equal(normalizeTypeLessonDraft({ ...seed, prediction: 'follow-up' }).active, false);
  const prior = normalizeTypeLessonDraft({ ...seed, stage: 'check', selected: 2, optionOrder: [2,1,0] });
  assert.equal(prior.selected, 2);
  assert.deepEqual(prior.optionOrder, [2,1,0]);
});
