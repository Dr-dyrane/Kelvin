import { trailFocusY, TRAIL_WAYPOINT, waypointCenter } from './trailGeometry.js';
import { trailDepth, trailView } from './trailDepth.js';

// Read stationary geometry before writing decoration. Stop when out of view;
// no custom scroll container, geometry changes, or React rerenders on scroll.
export function attachTrailSpotlight(trail) {
  if (!trail) return undefined;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = matchMedia('(prefers-contrast: more), (forced-colors: active)');
  const slots = [...trail.querySelectorAll(TRAIL_WAYPOINT)];
  const stops = slots.map(slot => slot.closest('.kelvin-trail-stop'));
  let observer, frame = 0, current = -1, visible = false, watching = false;
  const painted = new Map();

  function show(index) {
    if (current === index) return;
    stops[current]?.removeAttribute('data-trail-spotlight');
    current = index;
    stops[current]?.setAttribute('data-trail-spotlight', '');
    trail.toggleAttribute('data-trail-spotlight', current !== -1);
  }

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    show(-1);
    for (const slot of painted.keys()) {
      slot.style.removeProperty('--trail-depth-transform');
      slot.style.removeProperty('--trail-contact-opacity');
    }
    painted.clear();
  }

  function sample() {
    frame = 0;
    if (!watching || !visible) return;
    if (document.hidden || (window.visualViewport?.scale ?? 1) > 1.01) { clear(); return; }
    const height = window.innerHeight, focus = trailFocusY(height);
    const centers = slots.map(slot => waypointCenter(slot.getBoundingClientRect()));
    show(trailView(centers, focus, height, current));
    for (const [i, center] of centers.entries()) {
      const slot = slots[i];
      if (center < -88 || center > height + 88) {
        if (painted.delete(slot)) {
          slot.style.removeProperty('--trail-depth-transform');
          slot.style.removeProperty('--trail-contact-opacity');
        }
        continue;
      }
      const { z, lift, tilt, contact } = trailDepth(center - focus, height);
      const key = `${z},${lift},${tilt},${contact}`;
      if (painted.get(slot) === key) continue;
      painted.set(slot, key);
      slot.style.setProperty('--trail-depth-transform', `translate3d(0, ${-lift}px, ${z}px) rotateX(${tilt}deg)`);
      slot.style.setProperty('--trail-contact-opacity', contact);
    }
  }

  function queue() {
    if (watching && visible && !frame) frame = requestAnimationFrame(sample);
  }

  function configure() {
    observer?.disconnect();
    window.removeEventListener('scroll', queue);
    watching = !motion.matches && !contrast.matches;
    visible = false;
    clear();
    if (!watching) return;
    window.addEventListener('scroll', queue, { passive:true });
    if (typeof IntersectionObserver === 'undefined') {
      visible = true;
      queue();
      return;
    }
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
      else clear();
    }, { rootMargin:'120px 0px' });
    observer.observe(trail);
  }

  configure();
  window.addEventListener('resize', queue, { passive:true });
  window.visualViewport?.addEventListener('resize', queue, { passive:true });
  document.addEventListener('visibilitychange', queue);
  motion.addEventListener?.('change', configure);
  contrast.addEventListener?.('change', configure);
  return () => {
    watching = false;
    observer?.disconnect();
    clear();
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    window.visualViewport?.removeEventListener('resize', queue);
    document.removeEventListener('visibilitychange', queue);
    motion.removeEventListener?.('change', configure);
    contrast.removeEventListener?.('change', configure);
  };
}
