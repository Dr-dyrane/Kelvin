const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function sheetRelease({ offset, height, velocity, cancelled = false }) {
  const travel = Math.max(1, height);
  const speed = clamp(velocity, -2.2, 2.2);
  const projected = offset + Math.max(0, speed) * 115;
  const dismiss = !cancelled && speed >= -.25 && (
    offset >= travel * .34 ||
    (offset >= 32 && projected >= Math.max(95, travel * .25))
  );
  const target = dismiss ? travel + 12 : 0;
  const remaining = Math.abs(target - offset);
  const duration = Math.round(clamp(215 + remaining * .18 - (dismiss ? Math.max(0, speed) * 40 : 0), 195, 355));
  // The curve's opening slope picks up the finger velocity in the direction
  // of travel. Keep control points ordered so the sheet never overshoots.
  const tangent = Math.max(0, (dismiss ? speed : -speed) * duration / Math.max(1, remaining));
  const leading = clamp(tangent * .22, .08, .87);
  return { dismiss, target, duration, easing: `cubic-bezier(.22,${leading},.36,1)` };
}
