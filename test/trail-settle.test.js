import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trailEase } from '../src/trailSettle.js';
import { nearbyTrailTarget, trailFocusY } from "../src/trailGeometry.js";

test('trail settle accelerates and eases to rest without overshoot', () => {
  assert.equal(trailEase(0), 0);
  assert.equal(trailEase(1), 1);
  assert(Math.abs(trailEase(.5) - .5) < .001);
  const q = trailEase(.25), r = trailEase(.75);
  assert(q > 0 && q < .25);
  assert(r > .75 && r < 1);
  assert(Math.abs(q + r - 1) < .001);
});

test('settle only centers reachable waypoints close to the spotlight', () => {
  assert.equal(nearbyTrailTarget([250, 396, 500], trailFocusY(844), 1400, 1760), 1374);
  assert.equal(nearbyTrailTarget([362, 476], 422, 1400, 1760), undefined);
  assert.equal(nearbyTrailTarget([452], 422, 1400, 1420), undefined);
  assert.equal(nearbyTrailTarget([386, 422, 448], 422, 1400, 1760), 1400);
});
