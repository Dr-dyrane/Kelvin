// Spotlight and settle must agree on the center of the stationary waypoint.
export const TRAIL_WAYPOINT = '.kelvin-trail-waypoint';
export const trailFocusY = height => Math.round(height / 2);
export const waypointCenter = ({ top, height }) => top + height / 2;

export function nearbyTrailTarget(centers, focus, scroll, limit, radius = 42) {
  let distance = radius + 1;
  let target;
  for (const center of centers) {
    const delta = center - focus;
    const next = scroll + delta;
    // Never clamp a distant target to a page edge: that could move the page
    // without actually putting the waypoint in focus.
    if (Math.abs(delta) > radius || Math.abs(delta) >= distance || next < 0 || next > limit) continue;
    target = next;
    distance = Math.abs(delta);
  }
  return target;
}
