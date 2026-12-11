import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adjacentPathStop, nearbyCardStop, shortSwipeDirection} from '../src/pathSwipe.js';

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

test('a long Reel swipe can close a nearby forward gap without reversing momentum', () => {
  const frame = { stops: [0, 560, 1120, 1680], available: 600 };
  assert.equal(nearbyCardStop({ ...frame, now: 1044, direction: 1 }), 1120);
  assert.equal(nearbyCardStop({ ...frame, now: 621, direction: -1 }), 560);
  assert.equal(nearbyCardStop({ ...frame, now: 1134, direction: 1 }), null);
  assert.equal(nearbyCardStop({ ...frame, now: 1118, direction: 1 }), null);
  assert.equal(nearbyCardStop({ ...frame, now: 900, direction: 1 }), null);
});
