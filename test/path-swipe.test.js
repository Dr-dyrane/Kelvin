import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adjacentPathStop, shortSwipeDirection} from '../src/pathSwipe.js';

test('a light deliberate swipe turns one card in either direction', () => {
  assert.equal(shortSwipeDirection(3, -33, 230, 710), 1);
  assert.equal(shortSwipeDirection(2, 33, 230, 710), -1);
  assert.equal(adjacentPathStop({ from: 0, to: 665, now: 22, direction: 1 }), 665);
  assert.equal(adjacentPathStop({ from: 665, to: 0, now: 630, direction: -1 }), 0);
});
test('taps, horizontal gestures, slow drags and flings stay native', () => {
  assert.equal(shortSwipeDirection(0, 12, 160, 710), 0);
  assert.equal(shortSwipeDirection(44, 32, 230, 710), 0);
  assert.equal(shortSwipeDirection(3, 40, 900, 710), 0);
  assert.equal(shortSwipeDirection(0, 237, 220, 710), 0);
  assert.equal(adjacentPathStop({ from: 0, to: 665, now: 760, direction: 1 }), null);
  assert.equal(adjacentPathStop({ from: 665, to: 0, now: 710, direction: -1 }), null);
  assert.equal(adjacentPathStop({ from: 665, to: 665, now: 645, direction: 1 }), null);
});
