import { nearbyTrailTarget, trailFocusY, TRAIL_WAYPOINT, waypointCenter } from './trailGeometry.js';

const QUIET_MS = 150;
const cubic = (u, a, b) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u ** 2 * b + u ** 3;

// CSS ease-in-out: cubic-bezier(.42, 0, .58, 1).
export function trailEase(progress) {
  if (progress <= 0 || progress >= 1) return Math.max(0, Math.min(1, progress));
  let lower = 0, upper = 1;
  for (let i = 0; i < 13; i += 1) {
    const middle = (lower + upper) / 2;
    if (cubic(middle, .42, .58) < progress) lower = middle;
    else upper = middle;
  }
  return cubic((lower + upper) / 2, 0, 1);
}

export function attachTrailSettle(trail) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const options = { passive: true };
  let gesture = false, moved = false, touching = false, timer = 0, frame = 0;
  const blocked = () => reduced.matches || document.hidden || (window.visualViewport?.scale ?? 1) > 1.01
    || !trail.isConnected || Boolean(document.querySelector('dialog[open], .kelvin-lesson'));
  const reset = () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer = frame = 0;
    gesture = moved = touching = false;
  };

  function settle() {
    clearTimeout(timer);
    timer = 0;
    if (touching || !gesture || blocked()) return;
    gesture = false;
    if (!moved) return;
    moved = false;
    const start = window.scrollY;
    const viewport = document.scrollingElement;
    if (!viewport) return;
    const height = window.innerHeight;
    const max = viewport.scrollHeight - height;
    if (start < 0 || start > max) return; // iOS rubber-band overscroll
    const centers = Array.from(trail.querySelectorAll(TRAIL_WAYPOINT), slot => waypointCenter(slot.getBoundingClientRect()));
    const target = nearbyTrailTarget(centers, trailFocusY(height), start, max);
    if (target === undefined || Math.abs(target - start) < 2) return;
    const duration = 310 + Math.abs(target - start) * 2;

    const began = performance.now();
    const tick = (now) => {
      if (blocked()) { reset(); return; }
      const progress = Math.min(1, (now - began) / duration);
      window.scrollTo({ top: start + (target - start) * trailEase(progress), behavior: 'instant' });
      frame = progress < 1 ? requestAnimationFrame(tick) : 0;
    };
    frame = requestAnimationFrame(tick);
  }

  function queue() {
    clearTimeout(timer);
    if (gesture && !touching) timer = setTimeout(settle, QUIET_MS);
  }
  const scroll = () => {
    if (!gesture || blocked()) return;
    moved = true;
    queue();
  };
  const wheel = (event) => {
    const continuing = gesture && !touching;
    cancelAnimationFrame(frame);
    frame = 0;
    gesture = !event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX) && !blocked();
    moved = gesture && continuing && moved;
    queue();
  };
  const touchStart = (event) => {
    reset();
    touching = true;
    gesture = event.touches.length === 1 && !blocked();
  };
  const touchEnd = (event) => {
    touching = event.touches.length !== 0;
    queue();
  };

  window.addEventListener('scroll', scroll, options);
  window.addEventListener('wheel', wheel, options);
  window.addEventListener('touchstart', touchStart, options);
  window.addEventListener('touchend', touchEnd, options);
  window.addEventListener('touchcancel', reset, options);
  window.addEventListener('pointerdown', reset, options);
  window.addEventListener('keydown', reset);
  window.addEventListener('resize', reset, options);
  document.addEventListener('visibilitychange', reset);
  reduced.addEventListener?.('change', reset);
  return () => {
    reset();
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('wheel', wheel);
    window.removeEventListener('touchstart', touchStart);
    window.removeEventListener('touchend', touchEnd);
    window.removeEventListener('touchcancel', reset);
    window.removeEventListener('pointerdown', reset);
    window.removeEventListener('keydown', reset);
    window.removeEventListener('resize', reset);
    document.removeEventListener('visibilitychange', reset);
    reduced.removeEventListener?.('change', reset);
  };
}
