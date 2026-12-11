const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

// Hermite settle: match a bounded release speed, end at rest and never
// overshoot. Time is normalized so the same curve works for any card height.
export function releaseProgress(progress, slope) {
  const u = clamp(progress, 0, 1);
  return u * u * (3 - 2 * u) + clamp(slope, 0, 2.5) * u * (1 - u) ** 2;
}

export function glideReel({ start, target, releaseVelocity, duration, read, write, blocked, request, cancel }) {
  const delta = target - start;
  if (Math.abs(delta) < 1) return () => {};
  if (!duration) { write(target); return () => {}; }
  const direction = Math.sign(delta);
  const slope = releaseVelocity * duration / delta;
  let frame, zero;
  function tick(time) {
    if (blocked()) return;
    zero ??= time;
    const current = read();
    // Safari may still apply part of the native release. If it gets ahead,
    // don't drag it back. If it passes our destination, let it continue.
    if ((current - target) * direction > 1) return;
    const progress = clamp((time - zero) / duration, 0, 1);
    const ideal = start + delta * releaseProgress(progress, slope);
    if ((ideal - current) * direction >= 0) write(ideal);
    if (progress < 1) frame = request(tick);
  }
  frame = request(tick);
  return () => cancel(frame);
}
