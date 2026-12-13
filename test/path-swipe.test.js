import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adjacentPathStop, shortSwipeDirection, pathSheetDirection, pathSheetSettle} from '../src/pathSwipe.js';

test('a light swipe turns one card in either direction', () => {
  assert.equal(shortSwipeDirection(3, -33, 710), 1);
  assert.equal(shortSwipeDirection(2, 33, 710), -1);
  assert.equal(adjacentPathStop({ from: 0, to: 665, now: 22, direction: 1 }), 665);
  assert.equal(adjacentPathStop({ from: 665, to: 0, now: 630, direction: -1 }), 0);
});
test('taps, horizontal gestures and flings stay native', () => {
  assert.equal(shortSwipeDirection(0, 12, 710), 0);
  assert.equal(shortSwipeDirection(44, 32, 710), 0);
  assert.equal(shortSwipeDirection(3, 23, 710), -1);
  assert.equal(shortSwipeDirection(0, 237, 710), 0);
  assert.equal(adjacentPathStop({ from: 0, to: 665, now: 760, direction: 1 }), null);
  assert.equal(adjacentPathStop({ from: 665, to: 0, now: 710, direction: -1 }), null);
  assert.equal(adjacentPathStop({ from: 665, to: 665, now: 645, direction: 1 }), null);
  assert.equal(adjacentPathStop({ from: 0, to: 665, now: 620, direction: 1 }), 665);
  assert.equal(adjacentPathStop({ from: 0, to: 665, now: 668, direction: 1 }), null);
});

test('Path accepts a short intentional flick, not a slow nudge or sideways motion', () => {
  assert.equal(pathSheetDirection(1,-17,640,.5),1);
  assert.equal(pathSheetDirection(1,-17,640,.05),0);
  assert.equal(pathSheetDirection(18,-17,640,.65),0);
  assert.equal(pathSheetDirection(3,-220,640,1.1),0);
});

test('Path glide inherits release speed and settles without a reversal', () => {
  const slow = pathSheetSettle(440,.1), quick = pathSheetSettle(440,1.25);
  assert(quick.progress(55) > slow.progress(55));
  for (const curve of [slow, quick, pathSheetSettle(14,1.6)]) {
    assert(curve.duration >= 260 && curve.duration <= 430);
    assert.equal(curve.progress(0),0);
    assert(Math.abs(curve.progress(curve.duration)-1)<.00001);
    let prior=0;
    for (let i=1;i<=80;i++){
      const next=curve.progress(i*curve.duration/80);
      assert(next>=prior && next<=1.000001);
      prior=next;
    }
  }
});
