import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trailEase } from '../src/trailSettle.js';

test('trail settle accelerates and eases to rest without overshoot', () => {
  assert.equal(trailEase(0), 0);
  assert.equal(trailEase(1), 1);
  assert(Math.abs(trailEase(.5) - .5) < .001);
  const q = trailEase(.25), r = trailEase(.75);
  assert(q > 0 && q < .25);
  assert(r > .75 && r < 1);
  assert(Math.abs(q + r - 1) < .001);
});
