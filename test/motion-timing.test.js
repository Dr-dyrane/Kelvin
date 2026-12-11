import assert from 'node:assert/strict';
import test from 'node:test';
import { motionMilliseconds } from '../src/motionTiming.js';

test('reads CSS time tokens, honors zero motion and rejects malformed times', () => {
  const read = value => motionMilliseconds({ getPropertyValue: () => value }, '--motion', 180);
  assert.equal(read(' 235ms '), 235);
  assert.equal(read('0.2s'), 200);
  assert.equal(read('0ms'), 0);
  assert.equal(read(''), 180);
  assert.equal(read('fast'), 180);
  assert.equal(read('20px'), 180);
});

test('Reel release preserves a bounded start speed and never overshoots', async () => {
  const { releaseProgress } = await import('../src/reelGlide.js');
  assert.equal(releaseProgress(0, 1.2), 0);
  assert.equal(releaseProgress(1, 1.2), 1);
  assert(Math.abs(releaseProgress(.0001, 1.2) / .0001 - 1.2) < .01);
  assert((1 - releaseProgress(.9999, 1.2)) / .0001 < .001);
  for (const speed of [-10, 0, 1, 2, 8]) {
    let last = 0;
    for (let i = 1; i <= 100; i++) {
      const next = releaseProgress(i / 100, speed);
      assert(next >= last && next <= 1);
      last = next;
    }
  }
});

test('Reel glide can be cancelled mid-flight without jumping to its destination', async () => {
  const { glideReel } = await import('../src/reelGlide.js');
  let stored, position = 18;
  const stop = glideReel({
    start: position, target: 570, releaseVelocity: .2, duration: 410,
    read: () => position, write: top => { position = top; }, blocked: () => false,
    request: callback => { stored = callback; return 1; }, cancel: () => { stored = null; },
  });
  stored(0);
  stored(96);
  assert(position > 18 && position < 570);
  stop();
  assert.equal(stored, null);
});
