// CSS owns the motion values; these fallbacks also cover styles not yet loaded.
export function motionMilliseconds(styles, token, fallback) {
  const value = styles?.getPropertyValue(token).trim() ?? '';
  const match = /^([0-9]+(?:\.[0-9]+)?)(ms|s)$/.exec(value);
  if (!match) return fallback;
  const elapsed = Number(match[1]) * (match[2] === 's' ? 1000 : 1);
  return Number.isFinite(elapsed) ? elapsed : fallback;
}
