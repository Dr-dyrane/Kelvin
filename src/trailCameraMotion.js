import { trailFocusY } from './trailGeometry.js';

// The native viewport is the only source of travel. Damping affects paint,
// never scroll position, layout, focus, or pointer hit boxes.
export function attachTrailCamera(track, camera) {
  const motion = matchMedia('(prefers-reduced-motion: reduce), (prefers-contrast: more), (forced-colors: active)');
  const ribbon = track.querySelector('[data-camera-ribbon]');
  const gleam = track.querySelector('[data-camera-gleam]');
  const glow = track.querySelector('[data-camera-light]');
  let observer, visible = false, frame = 0, rendered, last = 0, paintedWidth = 0;
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    rendered = undefined;
    last = 0;
    paintedWidth = 0;
    track.removeAttribute('data-camera-active');
  }
  function paint(now) {
    frame = 0;
    if (!visible || motion.matches || document.hidden || (window.visualViewport?.scale ?? 1) > 1.01) {
      reset();
      return;
    }
    const rect = track.getBoundingClientRect();
    if (!rect.width) return;
    const target = Math.max(0, Math.min(rect.height, trailFocusY(innerHeight) - rect.top));
    if (rendered === target && paintedWidth === rect.width) return;
    if (rendered === undefined || Math.abs(target - rendered) < .45) rendered = target;
    else {
      const dt = Math.min(40, Math.max(8, now - last));
      rendered += (target - rendered) * (1 - Math.exp(-dt / 58));
    }
    last = now;
    const scene = camera(rendered, rect.width);
    ribbon.setAttribute('d', scene.ribbon);
    gleam.setAttribute('d', scene.line);
    glow.setAttribute('cy', scene.focus);
    track.setAttribute('data-camera-active', '');
    paintedWidth = rect.width;
    if (rendered !== target) queue();
  }
  function queue() { if (visible && !frame) frame = requestAnimationFrame(paint); }
  function configure() {
    observer?.disconnect();
    visible = false;
    reset();
    if (motion.matches) return;
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
      else reset();
    }, { rootMargin:'80px 0px' });
    observer.observe(track);
  }
  if (typeof IntersectionObserver === 'undefined') return undefined;
  configure();
  window.addEventListener('scroll', queue, { passive:true });
  window.addEventListener('resize', queue, { passive:true });
  window.visualViewport?.addEventListener('resize', queue, { passive:true });
  document.addEventListener('visibilitychange', queue);
  motion.addEventListener?.('change', configure);
  return () => {
    visible = false;
    reset();
    observer?.disconnect();
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    window.visualViewport?.removeEventListener('resize', queue);
    document.removeEventListener('visibilitychange', queue);
    motion.removeEventListener?.('change', configure);
  };
}
