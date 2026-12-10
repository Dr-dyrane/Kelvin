// No switch impersonation or audio-as-vibration. The visual result is always
// present; the supported hardware cue is an enhancement.
export const canVibrate = () => typeof globalThis.navigator?.vibrate === 'function';

export function practiceFeedback(sfx, kind, muted) {
  if (kind === 'correct') sfx.ok();
  else if (kind === 'retry') sfx.err();
  else sfx.pair();
  if (muted || !canVibrate()) return;
  try { globalThis.navigator.vibrate(kind === 'correct' ? 16 : kind === 'retry' ? 8 : [12, 38, 16]); }
  catch { /* No hardware feedback in this context. */ }
}
