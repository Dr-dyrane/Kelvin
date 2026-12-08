import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUICK_LOOKUP, QUICK_ROUND_BANK, ROUND_SIZE, advanceRound, answerRound, restoreRoundState, startQuickRound } from '../src/quickRound.js';

const blank = () => restoreRoundState(null);
const keys = ids => ids.map(id => QUICK_LOOKUP.get(id).dom);

test('a quick round is three unique, sourced cases across three distinct topics', () => {
  for (let i = 0; i < 40; i++) {
    const state = startQuickRound(blank(), [], String(i));
    assert.equal(state.attempt.ids.length, ROUND_SIZE);
    assert.equal(new Set(state.attempt.ids).size, ROUND_SIZE);
    assert.equal(new Set(keys(state.attempt.ids)).size, ROUND_SIZE);
  }
  assert(QUICK_ROUND_BANK.every(q => q.source?.url && q.id.startsWith('core-case-')));
});

test('known misses favor a different example on that topic over copying the same question', () => {
  const missed = ['core-case-6', 'core-case-11'];
  const { attempt } = startQuickRound(blank(), missed, 'targeted');
  assert.deepEqual(keys(attempt.ids).slice(0, 2), keys(missed));
  assert(!attempt.ids.includes(missed[0]));
  assert(!attempt.ids.includes(missed[1]));
});

test('wrong answers persist, are scored once, and steer the next round without reusing its three cases', () => {
  let state = startQuickRound(blank(), [], 'initial');
  const firstId = state.attempt.ids[0];
  const wrong = QUICK_LOOKUP.get(firstId).opts[1];
  assert.equal(advanceRound(state), state);
  state = answerRound(state, wrong);
  assert.equal(answerRound(state, QUICK_LOOKUP.get(firstId).opts[0]), state);
  state = restoreRoundState(JSON.parse(JSON.stringify(state)));
  assert.equal(state.attempt.selected[0], wrong);
  assert.equal(state.attempt.step, 0);
  assert.deepEqual(state.history[0], { id: firstId, correct: false });
  state = advanceRound(state);
  while (state.attempt.step < ROUND_SIZE) {
    state = advanceRound(answerRound(state, QUICK_LOOKUP.get(state.attempt.ids[state.attempt.step]).opts[0]));
  }
  const next = startQuickRound(state, [], 'following');
  assert.equal(keys(next.attempt.ids)[0], QUICK_LOOKUP.get(firstId).dom);
  assert(next.attempt.ids.every(id => !state.previous.includes(id)));
});

test('invalid or old persisted data can start a new round rather than showing a broken prompt', () => {
  const state = restoreRoundState({
    history: [{ id: 'unrecognized', correct: true }, { id: 'core-case-5', correct: false }],
    attempt: { ids: ['core-case-5', 'core-case-5', 'missing'], step: 90, selected: ['bogus'] }
  });
  assert.equal(state.attempt, null);
  assert.equal(state.history.length, 1);
  assert.equal(startQuickRound(state, [], 'retry').attempt.ids.length, 3);
});

test('beginner review labels cover each Quick Round topic without duplicates', async () => {
  const { quickReviewTopics } = await import('../src/quickRoundCopy.js');
  const domains = [...new Set(QUICK_ROUND_BANK.map(q => q.dom))];
  assert.equal(quickReviewTopics(domains).length, domains.length);
  assert.deepEqual(quickReviewTopics(['PT & Math', 'PT & Math', 'Tanks & DOT']), ['pressure and temperature', 'cylinder safety']);
  assert.deepEqual(quickReviewTopics([]), []);
});
