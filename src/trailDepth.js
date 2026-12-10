const clamp01 = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);

// The focal plane moves past stationary hit targets. Scale comes from
// perspective; the transfer curve keeps depth changes continuous between stops.
export function trailDepth(delta, height) {
  const reach = Math.min(245, Math.max(135, height * .29));
  const intensity = ease(1 - clamp01(Math.abs(delta) / reach));
  const distance = clamp01(Math.abs(delta) / reach);
  const rest = delta < 0 ? -42 : -58;
  return {
    z: Math.round(rest + (54 - rest) * intensity),
    lift: Math.round(intensity * 5),
    tilt: Math.round((delta < 0 ? -1 : 1) * distance * 13),
    contact: Math.round((.22 + intensity * .18) * 100) / 100,
  };
}

export function trailView(centers, focus, height, previous) {
  const radius = Math.min(59, Math.round(height * .096));
  let nearest = -1, smallest = Infinity;
  for (const [index, center] of centers.entries()) {
    const delta = center - focus;
    const distance = Math.abs(delta);
    if (distance <= radius && distance < smallest) {
      nearest = index;
      smallest = distance;
    }
  }
  // A narrow deadband prevents both labels from flickering near a midpoint.
  if (nearest !== -1 && previous >= 0 && previous !== nearest
    && Math.abs(centers[previous] - focus) <= Math.min(radius, smallest + 7)) nearest = previous;
  return nearest;
}
