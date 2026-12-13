import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sheetRelease } from '../src/sheetRelease.js';

test('sheet release uses deliberate distance or velocity, not a slight drag', () => {
  assert.equal(sheetRelease({ height: 540, offset: 18, velocity: 2 }).target, 0);
  assert.equal(sheetRelease({ height: 540, offset: 62, velocity: 0 }).target, 0);
  assert.equal(sheetRelease({ height: 540, offset: 62, velocity: .9 }).target, 552);
  assert.equal(sheetRelease({ height: 540, offset: 200, velocity: 0 }).target, 552);
});

test('cancelled and upward releases settle back without dismissing', () => {
  assert.equal(sheetRelease({ height: 540, offset: 200, velocity: -1 }).target, 0);
  assert.equal(sheetRelease({ height: 540, offset: 220, velocity: 1, cancelled: true }).target, 0);
});
