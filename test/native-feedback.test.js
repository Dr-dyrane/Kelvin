import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isNativeKelvin, makeNativeFeedback } from '../src/nativeFeedback.js';
import { canVibrate, pulseFeedback } from '../src/practiceFeedback.js';

const runtime = (platform, plugin = true) => ({
  getPlatform: () => platform,
  isNativePlatform: () => platform !== 'web',
  isPluginAvailable: name => plugin && name === 'Haptics',
});

test('the installed iOS bridge uses one native pulse instead of web vibration', () => {
  const calls = [];
  const bridge = makeNativeFeedback(runtime('ios'), {
    impact: options => calls.push(['impact', options.style]),
    notification: options => calls.push(['notification', options.type]),
  });
  const device = { vibrate() { throw new Error('Native mode must not also vibrate'); } };
  assert(canVibrate({}, bridge));
  for (const kind of ['tap', 'key', 'correct', 'retry', 'complete']) {
    assert(pulseFeedback(kind, device, true, bridge));
  }
  assert.deepEqual(calls, [['impact','LIGHT'], ['impact','LIGHT'], ['notification','SUCCESS'], ['notification','WARNING'], ['impact','MEDIUM']]);
  assert(!pulseFeedback('tap', device, false, bridge));
  assert(!pulseFeedback('unknown', device, true, bridge));
  assert.equal(calls.length, 5);
});

test('does not promise app-controlled haptics in a PWA or when the native plugin is missing', async () => {
  assert.equal(isNativeKelvin(runtime('web')), false);
  assert.equal(isNativeKelvin(runtime('ios', false)), true);
  for (const target of [runtime('web'), runtime('android'), runtime('ios', false)]) {
    const bridge = makeNativeFeedback(target, {});
    assert(!canVibrate({}, bridge));
    assert(!pulseFeedback('tap', {}, true, bridge));
  }
  const bad = makeNativeFeedback(runtime('ios'), { impact: async () => { throw new Error('Unavailable'); } });
  assert(pulseFeedback('tap', {}, true, bad));
  await new Promise(resolve => setImmediate(resolve)); // a rejected native dispatch cannot interrupt the UI
});
