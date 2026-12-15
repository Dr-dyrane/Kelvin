import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceBasics, BASICS_CASE, BASICS_STEPS, EMPTY_BASICS_PROGRESS, nextBasicsIndex, restoreBasicsProgress, isBasicsEntry, stripBasicsEntry } from '../src/refrigerationBasics.js';
import { answerKelvinGuide } from '../src/kelvinGuide.js';

test('basics check follows the three visuals with an answer and explanation for each', () => {
  assert.deepEqual(BASICS_STEPS.map(({id}) => id), ['cycle', 'chart', 'gauges']);
  assert.deepEqual(BASICS_STEPS.map(({answer, choices}) => choices[answer]), ['At the indoor coil', 'It goes up', '12°F']);
  assert.equal(BASICS_CASE.pipe - BASICS_CASE.saturation, 10);
  assert.ok(BASICS_STEPS.every(step => step.clue.length && new Set(step.choices).size === step.choices.length));
});

test('class link opens only on explicit opt-in and preserves unrelated URL parts', () => {
  assert.equal(isBasicsEntry('?basics=1'), true);
  assert.equal(isBasicsEntry('?basics=0'), false);
  assert.equal(stripBasicsEntry('https://example.test/?basics=1&quick=0#anchor'), '/?quick=0#anchor');
});

test('guide routes natural class prep and first-time phrases', () => {
  for (const query of ['What should I study before class?', 'Basic refrigeration', 'Help with my refrigeration quiz']) {
    assert.equal(answerKelvinGuide(query).actions[0].value, 'basics');
  }
  assert.equal(answerKelvinGuide('I’m new').actions[0].id, 'continue');
  assert.equal(answerKelvinGuide('I’ve never touched an AC before').actions[0].id, 'continue');
  assert.equal(answerKelvinGuide('I have 5 min').actions[0].id, 'quick');
  assert.equal(answerKelvinGuide('What is super heat?').kind, 'term');
});

test('Basics remembers a valid practice chart row without altering a scored pick', () => {
  const study = advanceBasics(EMPTY_BASICS_PROGRESS, { type: 'jump', id: 'chart' });
  const selected = advanceBasics(study, { type: 'chartRow', temp: 50 });
  assert.equal(restoreBasicsProgress(JSON.parse(JSON.stringify(selected))).chartRow, 50);
  assert.equal(restoreBasicsProgress({ ...selected, chartRow: 51 }).chartRow, BASICS_CASE.saturation);
  assert.equal(restoreBasicsProgress({ ...selected, chartRow: undefined }).chartRow, BASICS_CASE.saturation);
  const check = advanceBasics(selected, { type: 'try' });
  assert.equal(advanceBasics(check, { type: 'chartRow', temp: 55 }), check);
  assert.equal(check.attempt, null);
  assert.deepEqual(check.answers, {});
});

test('after an out-of-order Basics check, Next finds unfinished topics and wraps once', () => {
  assert.equal(nextBasicsIndex({ index: 1, answers: { cycle: true, sides: true, chart: true } }), 3);
  assert.equal(nextBasicsIndex({ index: 5, answers: { cycle: false, units: true } }), 1);
  assert.equal(nextBasicsIndex({ index: 3, answers: { cycle: false, sides: true, chart: true, tools: true, gauges: true, units: true } }), null);
  assert.equal(nextBasicsIndex({ index: 1, answers: {}, review: true }), null);
});
