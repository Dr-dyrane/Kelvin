import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canVibrate, practiceFeedback, pulseFeedback } from '../src/practiceFeedback.js';

test('gesture feedback has distinct supported-device pulses, with no unsupported or background vibration', () => {
  const sent = [];
  const device = { vibrate(pattern) { sent.push(pattern); return true; } };
  assert.equal(canVibrate(device), true);
  for (const kind of ['tap', 'key', 'correct', 'retry', 'complete']) assert.equal(pulseFeedback(kind, device, true), true);
  assert.deepEqual(sent, [8, 6, 16, 9, [12, 38, 16]]);
  assert.equal(pulseFeedback('tap', device, false), false);
  assert.equal(pulseFeedback('tap', {}, true), false);
  assert.equal(pulseFeedback('tap', { vibrate() { throw new Error(); } }, true), false);
  assert.equal(pulseFeedback('unknown', device, true), false);
  assert.equal(sent.length, 5);
});

test('practice delegates to the shared action feedback once', () => {
  const sent = [];
  const sfx = Object.fromEntries(['ok','err','pair'].map(name => [name, () => sent.push(name)]));
  for (const kind of ['correct','retry','complete']) practiceFeedback(sfx, kind);
  assert.deepEqual(sent, ['ok','err','pair']);
});
