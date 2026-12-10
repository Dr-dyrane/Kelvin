import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { START_TRACE, TRACE_BADGE, traceEarnsBadge, traceMarkers, tracePart } from '../src/coolingTrace.js';
import { awardResults, BADGES } from '../src/universalReview.js';

const order = ['evaporator', 'compressor', 'condenser', 'meter'];

test('a cooling badge requires a complete clean attempt, regardless of exam results', () => {
  assert.equal(traceEarnsBadge(order.slice(0,3).reduce(tracePart, START_TRACE)), false);
  const complete = order.reduce(tracePart, START_TRACE);
  assert.equal(traceEarnsBadge(complete), true);
  assert.equal(tracePart(complete, order[0]), complete);
  assert.ok(BADGES.some(badge => badge.id === TRACE_BADGE));
  assert.equal(awardResults({}, Array.from({length:4}, () => ({passed:true})))[TRACE_BADGE], undefined);
});

test('a wrong part does not advance, and a corrected run is not a clean one', () => {
  const first = tracePart(START_TRACE, 'evaporator');
  assert.equal(tracePart(first, 'evaporator'), first);
  assert.equal(tracePart(first, 'unknown'), first);
  const miss = tracePart(first, 'condenser');
  assert.equal(miss.count, 1);
  assert.equal(miss.tried, 'condenser');
  const corrected = order.slice(1).reduce(tracePart, miss);
  assert.equal(corrected.count, 4);
  assert.equal(traceEarnsBadge(corrected), false);
});

test('projected callouts have room for independent touch targets at phone widths', () => {
  for (let angle = -52; angle <= 52; angle++) {
    const markers = traceMarkers(angle);
    assert.equal(new Set(markers.map(marker => marker.stop)).size, 4);
    for (const [i, a] of markers.entries()) {
      assert.ok(a.cx > 28 && a.cx < 332 && a.cy > 27 && a.cy < 189);
      for (const b of markers.slice(i + 1)) {
        assert.ok(Math.hypot(a.cx - b.cx, a.cy - b.cy) > 57);
      }
    }
  }
});
