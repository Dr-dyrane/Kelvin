import { REDUCED_MOTION_QUERY } from './motionTiming.js';

const SETTLE_MS = 64;
const HERO = '.kelvin-path-hero-page';
const CARD = HERO + ', [data-path-stop]';

export function shortSwipeDirection(dx, dy, visibleHeight) {
  const distance = Math.abs(dy);
  if (distance < 22 || distance > Math.min(170, visibleHeight * .36)
    || distance < Math.abs(dx) * 1.55) return 0;
  return dy < 0 ? 1 : -1;
}

export function adjacentPathStop({ from, to, now, direction }) {
  if (!direction || (to - from) * direction <= 0) return null;
  // A fling that already reached or passed the adjacent stop belongs to
  // the browser. Never reverse it or advance another page from there.
  const stride = Math.abs(to - from);
  const progress = (now - from) * direction;
  return progress >= -8 && progress < stride - 2 ? to : null;
}

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function pathSheetDirection(dx, dy, height, releaseSpeed) {
  const travel = Math.abs(dy);
  const minimum = releaseSpeed >= .28 ? 15 : 22;
  if (travel < minimum || travel > Math.min(170, height * .36) || travel < Math.abs(dx) * 1.55) return 0;
  return dy < 0 ? 1 : -1;
}

// A monotonic Hermite settle: match the release at the start and come to
// rest at the checkpoint. Bounded slopes prevent overshoot or bounce-back.
export function pathSheetSettle(distance, releaseSpeed) {
  const duration = clamp(Math.round(230 + Math.sqrt(distance) * 7 - releaseSpeed * 35), 260, 430);
  const entry = clamp(releaseSpeed * duration / Math.max(1, distance), .45, 1.85);
  return { duration, progress(elapsed) {
    const t = clamp(elapsed / duration, 0, 1);
    return ((entry - 2) * t + 3 - 2 * entry) * t * t + entry * t;
  } };
}

// One touch settle owner. Native motion keeps control while a finger is down
// and during momentum. A timer covers browsers without scrollend.
function attachCardSwipe({ page, selector, track, scrolled, scrollEnded, startMetrics,
  targetFor, move, pathPhysics = false }) {
  const motion = window.matchMedia(REDUCED_MOTION_QUERY);
  const opts = { passive: true };
  let gesture = null, pending = null, timer, glide = 0;
  let width = window.innerWidth;
  const blocked = () => motion.matches || document.hidden || !page.isConnected
    || (window.visualViewport?.scale ?? 1) > 1.01
    || Boolean(document.querySelector('dialog[open], [aria-modal="true"], .kelvin-lesson'));
  const stop = () => {
    gesture = pending = null;
    window.clearTimeout(timer);
    if (glide) window.cancelAnimationFrame(glide);
    glide = 0;
  };
  function resize() {
    // Height can change as Safari's address bar moves during a swipe.
    if (width === window.innerWidth) return;
    width = window.innerWidth;
    stop();
  }
  const cards = () => Array.from(page.querySelectorAll(selector));

  function begin(event) {
    stop();
    if (event.touches.length !== 1 || blocked()
      || event.target.closest?.('input, textarea, select, [contenteditable], [role="slider"]')) return;
    const card = event.target.closest?.(selector);
    if (!card || !page.contains(card)) return;
    const { aligned, fits, available } = startMetrics(card);
    if (!aligned || !fits || available < 260) return;
    const point = event.touches[0];
    gesture = { card, from: track(), x: point.clientX, y: point.clientY,
      id: point.identifier, available, yLast: point.clientY, atLast: event.timeStamp, speed: 0 };
  }
  function sample(event) {
    if (!gesture) return;
    const point = Array.from(event.touches).find(touch => touch.identifier === gesture.id);
    if (!point) return;
    const elapsed = event.timeStamp - gesture.atLast;
    if (elapsed < 5) return;
    gesture.speed = (gesture.yLast - point.clientY) / elapsed;
    gesture.yLast = point.clientY;
    gesture.atLast = event.timeStamp;
  }
  function settle() {
    window.clearTimeout(timer);
    const intent = pending;
    pending = null;
    if (!intent || blocked()) return;
    const { neighbor, from, direction, releaseSpeed } = intent;
    if (!neighbor.isConnected) return;
    const now = track();
    const destination = adjacentPathStop({ from, to: targetFor(neighbor, now), now, direction });
    if (destination === null) return;
    if (!pathPhysics) { move(destination); return; }
    const curve = pathSheetSettle(Math.abs(destination - now), releaseSpeed);
    const began = performance.now();
    const step = time => {
      glide = 0;
      if (blocked()) return;
      const elapsed = Math.max(0, time - began);
      const done = elapsed >= curve.duration;
      move(done ? destination : now + (destination - now) * curve.progress(elapsed), 'instant');
      if (!done) glide = requestAnimationFrame(step);
    };
    glide = requestAnimationFrame(step);
  }
  function queue() {
    if (!pending) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, SETTLE_MS);
  }
  function end(event) {
    const start = gesture;
    gesture = null;
    if (!start || event.touches.length || blocked()) return;
    const point = Array.from(event.changedTouches).find(touch => touch.identifier === start.id);
    if (!point) return;
    const dx = point.clientX - start.x, dy = point.clientY - start.y;
    const releaseSpeed = event.timeStamp - start.atLast <= 85 ? clamp(Math.abs(start.speed), 0, 1.65) : 0;
    const direction = pathPhysics ? pathSheetDirection(dx, dy, start.available, releaseSpeed)
      : shortSwipeDirection(dx, dy, start.available);
    if (!direction) return;
    const list = cards();
    const index = list.indexOf(start.card);
    const neighbor = index < 0 ? null : list[index + direction];
    if (!neighbor) return;
    pending = { neighbor, from: start.from, direction, releaseSpeed };
    queue();
  }

  page.addEventListener('touchstart', begin, opts);
  page.addEventListener('touchend', end, opts);
  if (pathPhysics) page.addEventListener('touchmove', sample, opts);
  page.addEventListener('touchcancel', stop, opts);
  scrolled.addEventListener('scroll', queue, opts);
  scrollEnded.addEventListener('scrollend', settle, opts);
  window.addEventListener('resize', resize, opts);
  window.addEventListener('wheel', stop, opts);
  window.addEventListener('keydown', stop);
  document.addEventListener('visibilitychange', stop);
  motion.addEventListener?.('change', stop);
  return () => {
    stop();
    page.removeEventListener('touchstart', begin);
    page.removeEventListener('touchend', end);
    if (pathPhysics) page.removeEventListener('touchmove', sample);
    page.removeEventListener('touchcancel', stop);
    scrolled.removeEventListener('scroll', queue);
    scrollEnded.removeEventListener('scrollend', settle);
    window.removeEventListener('resize', resize);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('keydown', stop);
    document.removeEventListener('visibilitychange', stop);
    motion.removeEventListener?.('change', stop);
  };
}

export function attachPathSwipe(nav) {
  const page = nav?.closest('main[data-kelvin-tab="path"]');
  if (!page) return undefined;
  const offset = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return attachCardSwipe({
    page, selector: CARD, pathPhysics: true, track: () => window.scrollY, scrolled: window, scrollEnded: document,
    startMetrics(card) {
      const dock = document.querySelector('.kelvin-mobile-dock');
      const rect = card.getBoundingClientRect(), top = offset();
      const available = (dock?.getBoundingClientRect().top ?? window.innerHeight) - top;
      return {
        available,
        aligned: card.matches(HERO) ? window.scrollY < 60 : Math.abs(rect.top - top) <= 60,
        fits: card.matches(HERO) ? rect.bottom <= top + available + 5 : rect.height <= available + 5,
      };
    },
    targetFor: (card, now) => card.matches(HERO) ? 0
      : Math.max(0, Math.min(document.scrollingElement.scrollHeight - window.innerHeight,
        now + card.getBoundingClientRect().top - offset())),
    move: (top, behavior) => window.scrollTo({ top, behavior }),
  });
}

export function attachReelSwipe(page, snapStart) {
  if (!page || !window.matchMedia('(width < 48rem) and (any-pointer: coarse)').matches) return undefined;
  const selector = '.kelvin-reel-card';
  return attachCardSwipe({
    page, selector, track: () => page.scrollTop, scrolled: page, scrollEnded: page,
    startMetrics(card) {
      const dock = document.querySelector('.kelvin-mobile-dock');
      const rect = card.getBoundingClientRect(), top = snapStart(page);
      const bottom = Math.min(page.getBoundingClientRect().bottom, dock?.getBoundingClientRect().top ?? window.innerHeight);
      const available = bottom - top;
      return { available, aligned: Math.abs(rect.top - top) <= 60, fits: rect.height <= available + 5 };
    },
    targetFor: (card, now) => Math.max(0, Math.min(page.scrollHeight - page.clientHeight,
      now + card.getBoundingClientRect().top - snapStart(page))),
    move: top => page.scrollTo({ top, behavior: 'smooth' }),
  });
}
