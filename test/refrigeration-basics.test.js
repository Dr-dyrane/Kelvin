import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASICS_CASE, BASICS_STEPS, isBasicsEntry, stripBasicsEntry } from '../src/refrigerationBasics.js';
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
