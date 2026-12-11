import assert from 'node:assert/strict';
import test from 'node:test';
import { motionMilliseconds } from '../src/motionTiming.js';

test('reads CSS time tokens, honors zero motion and rejects malformed times', () => {
  const read = value => motionMilliseconds({ getPropertyValue: () => value }, '--motion', 180);
  assert.equal(read(' 235ms '), 235);
  assert.equal(read('0.2s'), 200);
  assert.equal(read('0ms'), 0);
  assert.equal(read(''), 180);
  assert.equal(read('fast'), 180);
  assert.equal(read('20px'), 180);
});
