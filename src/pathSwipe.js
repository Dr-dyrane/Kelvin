import { motionMilliseconds, REDUCED_MOTION_QUERY } from './motionTiming.js';
import { glideReel } from './reelGlide.js';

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

export function nearbyCardStop({ stops, now, direction, available }) {
  if (!direction) return null;
  // A long native swipe can finish between cards. Only close a small gap
  // in the swipe direction; never chase a card backward after momentum.
  const distances = stops.map(to => (to - now) * direction);
  if (distances.some(gap => Math.abs(gap) <= 2)) return null;
  const gap = Math.min(...distances.filter(gap => gap > 2));
  return gap <= Math.min(available * .18, 110) ? now + gap * direction : null;
}

function verticalDirection(dx, dy) {
  return Math.abs(dy) >= 22 && Math.abs(dy) >= Math.abs(dx) * 1.55 ? (dy < 0 ? 1 : -1) : 0;
}

// One touch settle owner. Native motion keeps control while a finger is down
// and during momentum. A timer covers browsers without scrollend.
function attachCardSwipe({ page, selector, track, scrolled, scrollEnded, startMetrics,
  targetFor, move, proximity = false, handoff }) {
  const motion = window.matchMedia(REDUCED_MOTION_QUERY);
  const opts = { passive: true };
  let gesture = null, pending = null, timer, releaseFrame, cancelHandoff;
  let width = window.innerWidth;
  const blocked = () => motion.matches || document.hidden || !page.isConnected
    || (window.visualViewport?.scale ?? 1) > 1.01
    || Boolean(document.querySelector('dialog[open], [aria-modal="true"], .kelvin-lesson'));
  const stop = () => {
    gesture = pending = null;
    window.clearTimeout(timer);
    if (releaseFrame !== undefined) window.cancelAnimationFrame(releaseFrame);
    releaseFrame = undefined;
    cancelHandoff?.();
    cancelHandoff = undefined;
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
      id: point.identifier, available, recent: handoff ? [{ y: point.clientY, t: event.timeStamp }] : null };
  }
  function sample(event) {
    if (!gesture?.recent || event.touches.length !== 1 || event.touches[0].identifier !== gesture.id) return;
    const now = event.timeStamp;
    gesture.recent = gesture.recent.filter(point => now - point.t <= 90).slice(-3);
    gesture.recent.push({ y: event.touches[0].clientY, t: now });
  }
  function settle() {
    window.clearTimeout(timer);
    const intent = pending;
    pending = null;
    if (!intent || blocked()) return;
    const { neighbor, from, direction, available } = intent;
    const now = track();
    let destination;
    if (neighbor) {
      if (!neighbor.isConnected) return;
      destination = adjacentPathStop({ from, to: targetFor(neighbor, now), now, direction });
    } else {
      if ((now - from) * direction < 20) return;
      const stops = cards().filter(card => startMetrics(card).fits).map(card => targetFor(card, now));
      destination = nearbyCardStop({ stops, now, direction, available });
    }
    if (destination === null) return;
    if (intent.immediate && handoff) {
      cancelHandoff = handoff(now, destination, intent.velocity, blocked);
    } else move(destination);
  }
  function queue() {
    if (!pending || pending.immediate) return;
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
    const direction = shortSwipeDirection(dx, dy, start.available);
    if (direction) {
      const list = cards();
      const index = list.indexOf(start.card);
      const neighbor = index < 0 ? null : list[index + direction];
      if (!neighbor) return;
      const recent = start.recent?.filter(sample => event.timeStamp - sample.t <= 100)?.[0];
      const velocity = recent && event.timeStamp > recent.t
        ? (recent.y - point.clientY) / (event.timeStamp - recent.t) : 0;
      pending = { neighbor, from: start.from, direction, immediate: Boolean(handoff), velocity };
      if (handoff) {
        // Replace the quiet-period wait on a short Reel swipe. Longer
        // gestures still coast to their native stopping point.
        releaseFrame = window.requestAnimationFrame(() => { releaseFrame = undefined; settle(); });
        return;
      }
    } else if (proximity && verticalDirection(dx, dy)) {
      pending = { from: start.from, direction: verticalDirection(dx, dy), available: start.available };
    } else return;
    queue();
  }

  page.addEventListener('touchstart', begin, opts);
  if (handoff) page.addEventListener('touchmove', sample, opts);
  page.addEventListener('touchend', end, opts);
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
    if (handoff) page.removeEventListener('touchmove', sample);
    page.removeEventListener('touchend', end);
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
    page, selector: CARD, track: () => window.scrollY, scrolled: window, scrollEnded: document,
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
    move: top => window.scrollTo({ top, behavior: 'smooth' }),
  });
}

export function attachReelSwipe(page, snapStart) {
  if (!page || !window.matchMedia('(width < 48rem) and (any-pointer: coarse)').matches) return undefined;
  const selector = '.kelvin-reel-card';
  return attachCardSwipe({
    page, selector, track: () => page.scrollTop, scrolled: page, scrollEnded: page, proximity: true,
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
    handoff: (start, target, releaseVelocity, blocked) => glideReel({
      start, target, releaseVelocity, blocked,
      duration: motionMilliseconds(getComputedStyle(page), '--kelvin-motion-reel-release', 410),
      read: () => page.scrollTop,
      write: top => page.scrollTo({ top, behavior: 'instant' }),
      request: callback => window.requestAnimationFrame(callback),
      cancel: frame => window.cancelAnimationFrame(frame),
    }),
  });
}
