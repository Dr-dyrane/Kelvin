import test from 'node:test';
import assert from 'node:assert/strict';
import { selectTargetedReview } from '../src/targetedReview.js';

test('no review is invented for empty or unsupported practice evidence', () => {
  for (const misses of [undefined, {}, [], [null, 13, 'q_ch6', 'core-case-18', 'unknown-13']])
    assert.equal(selectTargetedReview(misses), null);
});

test('chooses the latest eligible unresolved review with an actual transfer example', () => {
  const misses = Object.freeze(['core-case-5', 'core-case-13', 'q_ch6']);
  const target = selectTargetedReview(misses);
  assert.equal(target.id, 'core-case-13');
  assert.match(target.item.title, /[Bb]ubble/);
  assert.equal(target.item.options.length, 2);
  assert.equal(selectTargetedReview(misses.filter(id => id !== target.id)).id, 'core-case-5');
});
