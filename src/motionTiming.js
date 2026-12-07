// CSS owns the motion values; these fallbacks also cover styles not yet loaded.
export function motionMilliseconds(styles, token, fallback) {
  const value = styles?.getPropertyValue(token).trim() ?? '';
  const match = /^([0-9]+(?:\.[0-9]+)?)(ms|s)$/.exec(value);
  if (!match) return fallback;
  const elapsed = Number(match[1]) * (match[2] === 's' ? 1000 : 1);
  return Number.isFinite(elapsed) ? elapsed : fallback;
}

// The CSS exit owns timing. A short guard covers WebKit interruptions and
// implementations that don't emit animationend.
export function motionExitDelay(element, token, fallback, grace = 70) {
  const duration = motionMilliseconds(element ? getComputedStyle(element) : undefined, token, fallback);
  return duration ? duration + grace : 0;
}
