import { trailFocusY, TRAIL_WAYPOINT, waypointCenter } from './trailGeometry.js';

// Observe the stationary waypoint slots so the icon can move without affecting
// selection. At most one marker drives the decoration, without scroll listeners.
export function attachTrailSpotlight(trail) {
  if (!trail || typeof IntersectionObserver === 'undefined') return undefined;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let observer;
  let chosen;

  function show(next) {
    if (next === chosen) return;
    chosen?.removeAttribute('data-trail-spotlight');
    chosen = next;
    chosen?.setAttribute('data-trail-spotlight', '');
    trail.toggleAttribute('data-trail-spotlight', Boolean(chosen));
  }

  function observe() {
    observer?.disconnect();
    show(null);
    if (motion.matches) return;
    const height = window.innerHeight;
    if (height < 1) return;
    const focusY = trailFocusY(height);
    const half = Math.min(59, Math.round(height * .096));
    const inBand = new Set();
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= .5) inBand.add(entry.target);
        else inBand.delete(entry.target);
      }
      let next, smallest = Infinity;
      for (const slot of inBand) {
        const distance = Math.abs(waypointCenter(slot.getBoundingClientRect()) - focusY);
        if (distance < smallest) { smallest = distance; next = slot.parentElement?.parentElement; }
      }
      show(next);
    }, { rootMargin: `-${focusY - half}px 0px -${height - focusY - half}px 0px`, threshold: [.5] });
    trail.querySelectorAll(TRAIL_WAYPOINT).forEach(slot => observer.observe(slot));
  }

  observe();
  window.addEventListener('resize', observe, { passive: true });
  motion.addEventListener?.('change', observe);
  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', observe);
    motion.removeEventListener?.('change', observe);
    show(null);
  };
}
