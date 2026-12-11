// Hardware feedback is an enhancement to the same action that plays a sound.
// No hidden switches or attempts to pass off sound as a physical pulse.
export const canVibrate = (device = globalThis.navigator) => typeof device?.vibrate === 'function';
const pulses = { tap: 8, key: 6, complete: [12, 38, 16], correct: 16, retry: 9 };

export function pulseFeedback(kind, device = globalThis.navigator, visible = globalThis.document?.visibilityState !== 'hidden') {
  if (!visible || !Object.hasOwn(pulses, kind) || !canVibrate(device)) return false;
  const pulse = pulses[kind];
  try { return device.vibrate(Array.isArray(pulse) ? [...pulse] : pulse) === true; }
  catch { return false; }
}

export function practiceFeedback(sfx, kind) {
  if (kind === 'correct') sfx.ok();
  else if (kind === 'retry') sfx.err();
  else sfx.pair();
}
