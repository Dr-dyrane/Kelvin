import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_BANK } from '../src/examBank.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { BADGES, awardResults, earnBadge, getUniversalReview, recordFirstReview } from '../src/universalReview.js';
import { SECTIONS, questionKey, scoreUniversal } from '../src/universalExam.js';

const pools = SECTIONS.map(name => {
  if (name === 'Core') return EXAM_BANK.slice(0, 25);
  const questions = ALL_TYPE_PRACTICE[name];
  // Include both purge questions so the repeated topic is exercised.
  const specific = name === 'Type III' ? questions.filter(q => q.dom.includes('Purge') && !q.dom.includes('records')) : [];
  return [...specific, ...questions.filter(q => !specific.includes(q))].slice(0, 25);
});
const allRight = () => Object.fromEntries(pools.flatMap((pool, i) => pool.map(q => [questionKey(i, q.id), q.opts[0]])));

test('review is locked during a run, and skipped questions alone do not imply a weak topic', () => {
  assert.equal(getUniversalReview(pools, { submitted: false, answers: {} }), null);
  assert.equal(getUniversalReview(pools, { submitted: true, answers: {} }), null);
  assert.equal(getUniversalReview(pools, { submitted: true, answers: allRight() }), null);
});

test('a repeated Type III purge miss surfaces that lesson and a fresh question', () => {
  const answers = allRight();
  for (const q of pools[3]) if (q.dom.includes('Purge') && !q.dom.includes('records')) answers[questionKey(3, q.id)] = q.opts[1];
  const review = getUniversalReview(pools, { submitted: true, answers });
  assert.equal(review.section, 'Type III');
  assert.equal(review.topic, 'Purge units');
  assert.equal(review.variant, 'purge');
  assert(pools.flat().every(q => q.stem !== review.prompt));
});

test('Core review uses an original, different case on the missed domain', () => {
  const answers = allRight();
  const q = pools[0].find(q => q.dom === 'PT & Math');
  answers[questionKey(0, q.id)] = q.opts[1];
  const review = getUniversalReview(pools, { submitted: true, answers });
  assert.equal(review.section, 'Core');
  assert.equal(review.topic, 'Pressure and temperature');
  assert.match(review.id, /^core-case-/);
  assert(pools.flat().every(it => it.stem !== review.prompt));
});

test('badges require a section pass or a first-try correction and never change scoring', () => {
  const answers = allRight();
  for (const q of pools[3].slice(0, 8)) answers[questionKey(3, q.id)] = q.opts[1];
  const results = scoreUniversal(pools, answers);
  assert.equal(results[3].correct, 17);
  const badges = awardResults({}, results);
  assert.deepEqual(Object.keys(badges), ['section-0', 'section-1', 'section-2']);
  assert.equal(awardResults(badges, results), badges);
  assert.equal(BADGES.filter(badge => badge.id !== 'cooling-loop').length, 6);
  assert.equal(awardResults({}, scoreUniversal(pools, allRight()))['all-four'], true);
  const log = recordFirstReview({}, 'run', 'wrong');
  assert.equal(recordFirstReview(log, 'run', 'right'), log);
  const upgraded = earnBadge(badges, 'correction');
  assert.equal(upgraded.correction, true);
  assert.deepEqual(results, scoreUniversal(pools, answers));
});
