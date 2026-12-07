import { useLayoutEffect, useRef } from 'react';
import { motionMilliseconds } from './motionTiming.js';
import { SPRING } from './kelvinTheme.js';

// Animate only the new content. The sheet, its scrollport, and the controls'
// state remain in place; no outgoing clone, focus changes, or input delay.
export function usePhaseReveal(ref, phase, { changeOnly = false, fadeOnly = false, depth, durationToken, durationFallback } = {}) {
  const previous = useRef({ phase, depth });
  useLayoutEffect(() => {
    const prior = previous.current;
    previous.current = { phase, depth };
    if (changeOnly && prior.phase === phase) return undefined;
    const el = ref.current;
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!el?.animate || preference?.matches) return undefined;

    const direction = Math.sign((depth ?? 0) - (prior.depth ?? 0));
    // Incoming details come forward from the trailing edge; Back brings the
    // previous step from the leading edge. Only the pane uses perspective.
    const offset = (el.closest('[dir]')?.dir ?? document.documentElement.dir) === 'rtl' ? -1 : 1;
    const spatial = !fadeOnly && direction !== 0;
    const frames = fadeOnly ? [{ opacity: .86 }, { opacity: 1 }] : spatial
      ? [
        { opacity: .88, transform: `perspective(560px) translate3d(${direction * offset * 12}px, 0, -12px)` },
        { opacity: 1, transform: 'perspective(560px) translate3d(0, 0, 0)' },
      ]
      : [{ opacity: .82, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }];

    const styles = getComputedStyle(el);
    const duration = motionMilliseconds(styles, durationToken ?? (spatial ? '--kelvin-motion-pane-depth' : '--kelvin-motion-pane'),
      durationFallback ?? (spatial ? 235 : 190));
    if (!duration) return undefined;
    const easing = styles.getPropertyValue('--kelvin-ease-settle').trim() || SPRING;
    const animation = el.animate(frames, { duration, easing });
    const stopIfReduced = (event) => { if (event.matches) animation.cancel(); };
    preference?.addEventListener?.('change', stopIfReduced);
    return () => {
      animation.cancel();
      preference?.removeEventListener?.('change', stopIfReduced);
    };
  }, [ref, phase, changeOnly, fadeOnly, depth, durationToken, durationFallback]);
}
