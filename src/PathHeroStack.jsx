import { useRef } from 'react';
import { useIso } from './appHooks.js';

// The browser scrolls the trail normally. A bounded sticky stage holds the
// hero only long enough for the trail to pass over it.
export default function PathHeroStack({ hero, children, compact = false }) {
  const stageRef = useRef(null);
  const heroRef = useRef(null);
  const sheetRef = useRef(null);

  useIso(() => {
    const stage = stageRef.current, panel = sheetRef.current, card = heroRef.current;
    const motion = window.matchMedia('(width < 48rem) and (prefers-reduced-motion: no-preference)');
    const dock = document.querySelector('.kelvin-mobile-dock');
    let frame = 0;

    function checkCover() {
      frame = 0;
      const top = panel.getBoundingClientRect().top;
      card.inert = motion.matches && top <= card.getBoundingClientRect().top - 26;
      // Once the trail arrives in the upper half, it is a destination, not a preview.
      panel.toggleAttribute('data-trail-peek', top > window.innerHeight * .45);
    }
    function queueCover() {
      if (!frame) frame = requestAnimationFrame(checkCover);
    }
    function measure() {
      if (frame) cancelAnimationFrame(frame);
      if (!motion.matches) {
        delete stage.dataset.pinned;
        card.inert = false;
        checkCover();
        return;
      }
      // Read after normal layout. A tall hero can still scroll until its
      // action clears the dock before it pins, including with larger text.
      const height = card.offsetHeight;
      const natural = stage.getBoundingClientRect().top + window.scrollY;
      const bottom = dock?.getBoundingClientRect().top || window.innerHeight;
      const pin = Math.min(natural, bottom - height - 6);
      if (!height) return;
      stage.style.setProperty('--kelvin-hero-pin', `${Math.round(pin)}px`);
      stage.style.setProperty('--kelvin-hero-overlap', `${height + 32}px`);
      stage.dataset.pinned = '';
      checkCover();
    }
    function revealFocused(event) {
      if (!motion.matches || !event.target.matches(':focus-visible')) return;
      if (event.target.getBoundingClientRect().bottom > panel.getBoundingClientRect().top) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(card);
    if (dock) observer?.observe(dock);
    measure();
    motion.addEventListener('change', measure);
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', queueCover, { passive: true });
    card.addEventListener('focusin', revealFocused);
    return () => {
      observer?.disconnect();
      motion.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', queueCover);
      card.removeEventListener('focusin', revealFocused);
      if (frame) cancelAnimationFrame(frame);
      card.inert = false;
    };
  }, []);

  return <>
    <div className="kelvin-path-hero-stage" data-compact={compact || undefined} ref={stageRef}>
      <div className="kelvin-path-hero-page" ref={heroRef}>{hero}</div>
    </div>
    <section className="kelvin-path-sheet" data-trail-peek aria-label="Learning trail" ref={sheetRef}>{children}</section>
  </>;
}
