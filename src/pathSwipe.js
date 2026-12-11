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

// Observe native touch scrolling. Only assist a short swipe that starts
// aligned with a card that fits. No preventDefault, scroll hijack, per-frame
// layout reads, or coupling with the illustration's CSS scroll timeline.
export function attachPathSwipe(nav) {
  const page = nav?.closest('main[data-kelvin-tab="path"]');
  if (!page) return undefined;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const opts = { passive: true };
  let gesture = null, pending = null, timer;
  let width = window.innerWidth;
  const blocked = () => motion.matches || document.hidden || !page.isConnected
    || (window.visualViewport?.scale ?? 1) > 1.01
    || Boolean(document.querySelector('dialog[open], [aria-modal="true"], .kelvin-lesson'));
  const stop = () => {
    gesture = pending = null;
    window.clearTimeout(timer);
  };
  function resize() {
    // Safari's address bar can change the height during an ordinary swipe.
    // The cards use svh, so only a change of width invalidates the gesture.
    if (width === window.innerWidth) return;
    width = window.innerWidth;
    stop();
  }
  const offset = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

  function begin(event) {
    stop();
    if (event.touches.length !== 1 || blocked()
      || event.target.closest?.('input, textarea, select, [contenteditable], [role="slider"]')) return;
    const card = event.target.closest?.(CARD);
    if (!card) return;
    const dock = document.querySelector('.kelvin-mobile-dock');
    const rect = card.getBoundingClientRect(), top = offset();
    const available = (dock?.getBoundingClientRect().top ?? window.innerHeight) - top;
    // Keep unrestricted scrolling for larger text, landscape, or a card
    // with more content than fits above the dock.
    const aligned = card.matches(HERO) ? window.scrollY < 60 : Math.abs(rect.top - top) <= 60;
    const fits = card.matches(HERO) ? rect.bottom <= top + available + 5 : rect.height <= available + 5;
    if (!aligned || !fits || available < 260) return;
    const point = event.touches[0];
    gesture = { card, from: window.scrollY, x: point.clientX, y: point.clientY,
      id: point.identifier, available };
  }
  function settle() {
    window.clearTimeout(timer);
    const intent = pending;
    pending = null;
    if (!intent || blocked()) return;
    const { neighbor, from, direction } = intent;
    if (!neighbor.isConnected) return;
    const now = window.scrollY;
    const to = neighbor.matches(HERO) ? 0
      : Math.max(0, Math.min(document.scrollingElement.scrollHeight - window.innerHeight,
        now + neighbor.getBoundingClientRect().top - offset()));
    const destination = adjacentPathStop({ from, to, now, direction });
    if (destination !== null) window.scrollTo({ top: destination, behavior: 'smooth' });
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
    const direction = shortSwipeDirection(point.clientX - start.x, point.clientY - start.y,
      start.available);
    if (!direction) return;
    const cards = Array.from(page.querySelectorAll(CARD));
    const index = cards.indexOf(start.card);
    const neighbor = index < 0 ? null : cards[index + direction];
    if (!neighbor) return;
    pending = { neighbor, from: start.from, direction };
    queue();
  }

  page.addEventListener('touchstart', begin, opts);
  page.addEventListener('touchend', end, opts);
  page.addEventListener('touchcancel', stop, opts);
  window.addEventListener('scroll', queue, opts);
  document.addEventListener('scrollend', settle, opts);
  window.addEventListener('resize', resize, opts);
  window.addEventListener('wheel', stop, opts);
  window.addEventListener('keydown', stop);
  document.addEventListener('visibilitychange', stop);
  return () => {
    stop();
    page.removeEventListener('touchstart', begin);
    page.removeEventListener('touchend', end);
    page.removeEventListener('touchcancel', stop);
    window.removeEventListener('scroll', queue);
    document.removeEventListener('scrollend', settle);
    window.removeEventListener('resize', resize);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('keydown', stop);
    document.removeEventListener('visibilitychange', stop);
  };
}
