import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trailDepth, trailView } from '../src/trailDepth.js';

test('depth peaks at the focal plane, falls away, and keeps the next stop readable', () => {
  const h = 844;
  assert.equal(trailDepth(0, h).z, 54);
  for (const delta of [-200, 200]) assert.ok(trailDepth(delta, h).z < 0);
  assert.ok(trailDepth(104, h).z > trailDepth(208, h).z);
  assert.equal(trailDepth(100, h).tilt, -trailDepth(-100, h).tilt);
});

test('a single focal label holds through small movements, then yields to its neighbor', () => {
  assert.equal(trailView([340, 444, 548], 422, 844, -1), 1);
  assert.equal(trailView([368, 472, 576], 422, 844, 0), 0);
  assert.equal(trailView([382, 486, 590], 422, 844, 1), 0);
  assert.equal(trailView([100, 200, 310], 422, 844, 2), -1);
  assert.equal(trailView([530, 634], 422, 844, -1), -1);
});
