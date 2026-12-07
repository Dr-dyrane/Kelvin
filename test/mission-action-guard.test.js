import assert from 'node:assert/strict';
import test from 'node:test';
import { createMissionActionGuard } from '../src/missionActionGuard.js';

test('blocks duplicate inputs and competing exits without blocking the next step', () => {
  const claim = createMissionActionGuard();
  assert.equal(claim(0, 'answer'), true);
  assert.equal(claim(0, 'answer'), false);
  assert.equal(claim(0, 'advance'), true);
  assert.equal(claim(0, 'advance'), false);
  assert.equal(claim(1, 'answer'), true);
  assert.equal(claim(1, 'advance'), true);
  assert.equal(claim(2, 'answer'), true);
  assert.equal(claim(2, 'advance'), true);
  assert.equal(claim(2, 'advance'), false);
  assert.equal(createMissionActionGuard()(2, 'advance'), true);
});
