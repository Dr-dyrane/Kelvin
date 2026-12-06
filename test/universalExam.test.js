import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_BANK } from '../src/examBank.js';
import {
  hydrateUniversal, INITIAL_CALCULATOR, PASS_MARK, PER_SECTION, pressCalculator, questionKey,
  SECTIONS, TOTAL, scoreUniversal, startUniversal,
} from '../src/universalExam.js';

const types = Object.fromEntries(SECTIONS.slice(1).map((name) => [name,
  Array.from({ length: 30 }, (_, i) => ({
    id: 'type-question-' + i, stem: 'Question ' + i, opts: ['Right', 'Wrong A', 'Wrong B', 'Wrong C'],
  })),
]));
const banks = { ...types, Core: EXAM_BANK };

test('Universal draws 25 distinct questions per section reproducibly', () => {
  const attempt = startUniversal(banks, 'trial');
  assert.deepEqual(attempt, startUniversal(banks, 'trial'));
  assert.notDeepEqual(attempt.ids, startUniversal(banks, 'another-trial').ids);
  for (const ids of attempt.ids) assert.equal(new Set(ids).size, PER_SECTION);
  assert.equal(attempt.ids.flat().length, TOTAL);
  assert.equal(startUniversal({ ...banks, 'Type II': banks['Type II'].slice(0, 24) }, 'small'), null);
});

test('Universal resumes the order, position, flags, and answers independent of bank insertion order', () => {
  const attempt = startUniversal(banks, 'resume');
  const position = 53;
  const section = Math.floor(position / PER_SECTION);
  const question = banks[SECTIONS[section]].find((q) => q.id === attempt.ids[section][position % PER_SECTION]);
  const key = questionKey(section, question.id);
  const recorded = { ...attempt, position, answers: { [key]: question.opts[1] }, flags: { [key]: true } };
  const reordered = Object.fromEntries(Object.entries(banks).map(([name, pool]) => [name, [...pool].reverse()]));
  const resumed = hydrateUniversal(reordered, JSON.parse(JSON.stringify(recorded)));
  assert.deepEqual(resumed.attempt, recorded);
  assert.deepEqual(resumed.pools.map((p) => p.map(({ id }) => id)), attempt.ids);
  assert.equal(hydrateUniversal(banks, { ...attempt, ids: [[]] }), null);
});

test('Each Universal section has to pass independently; skipping counts as incorrect', () => {
  const { pools } = hydrateUniversal(banks, startUniversal(banks, 'score'));
  const answers = {};
  pools.forEach((questions, section) => questions.slice(0, section === 2 ? PASS_MARK - 1 : PER_SECTION)
    .forEach((q) => { answers[questionKey(section, q.id)] = q.opts[0]; }));
  assert.deepEqual(scoreUniversal(pools, answers).map((result) => result.correct), [25, 25, 17, 25]);
  assert.deepEqual(scoreUniversal(pools, answers).map((result) => result.passed), [true, true, false, true]);
  const q = pools[2][17];
  answers[questionKey(2, q.id)] = q.opts[0];
  assert.ok(scoreUniversal(pools, answers).every((result) => result.passed));
});

test('Calculator handles four operations, decimal input, clearing, and zero division', () => {
  const run = (keys) => keys.reduce(pressCalculator, INITIAL_CALCULATOR).display;
  assert.equal(run(['8', '−', '3', '=']), '5');
  assert.equal(run(['.', '5', '+', '2', '=']), '2.5');
  assert.equal(run(['2', '×', '5', '=']), '10');
  assert.equal(run(['1', '2', '÷', '2', '=']), '6');
  assert.equal(run(['1', '÷', '0', '=']), 'Error');
  assert.equal(run(['9', 'C']), '0');
});
