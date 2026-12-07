import { forwardRef, useCallback, useRef, useState } from 'react';
import { motionMilliseconds } from './motionTiming.js';
import { useIso } from './appHooks.js';

const RETURN_FALLBACK = 180;
const ANIMATION_CLEANUP_GRACE = 70;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function useLessonDepth(activeId, dismiss, fallbackFocus) {
  const source = useRef(null);
  const returnFocus = useRef(null);
  const timer = useRef(null);
  const [motion, setMotion] = useState(null);

  useIso(() => () => window.clearTimeout(timer.current), []);

  useIso(() => {
    if (activeId) return;
    source.current = null;
    setMotion(null);
    if (!returnFocus.current) return;
    const opener = returnFocus.current;
    returnFocus.current = null;
    const frame = requestAnimationFrame(() => {
      if (document.querySelector('dialog[open], [data-kelvin-overlay]')) return;
      const target = opener.isConnected && opener.getClientRects().length ? opener : fallbackFocus.current;
      target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeId, fallbackFocus]);

  function liftFrom(opener) {
    if (!(opener instanceof HTMLElement) || !opener.isConnected) return;
    const rect = opener.getBoundingClientRect();
    source.current = opener;
    setMotion({
      phase: 'lift',
      style: {
        '--kelvin-lift-x': `${clamp((rect.left + rect.width / 2) / innerWidth * 100, 12, 88)}%`,
        '--kelvin-lift-y': `${clamp((rect.top + rect.height / 2) / innerHeight * 100, 20, 85)}%`,
      },
    });
  }

  const finish = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = null;
    dismiss();
  }, [dismiss]);

  useIso(() => {
    if (motion?.phase !== 'return') return;
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const stop = event => { if (event.matches && timer.current !== null) finish(); };
    if (preference?.matches && timer.current !== null) finish();
    preference?.addEventListener?.('change', stop);
    return () => preference?.removeEventListener?.('change', stop);
  }, [motion?.phase, finish]);

  function close() {
    if (timer.current !== null) return;
    returnFocus.current = source.current;
    if (!source.current || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const duration = motionMilliseconds(getComputedStyle(document.documentElement), '--kelvin-motion-lesson-return', RETURN_FALLBACK);
    if (!duration) { finish(); return; }
    setMotion(previous => ({ ...previous, phase: 'return' }));
    // A canceled animation (e.g. appearance changes) must never trap the lesson.
    timer.current = window.setTimeout(finish, duration + ANIMATION_CLEANUP_GRACE);
  }

  function onAnimationEnd(event) {
    if (event.target === event.currentTarget && event.animationName === 'kelvin-lesson-return' && timer.current !== null) finish();
  }

  return { liftFrom, close, motion, onAnimationEnd };
}

// One surface governs both guided missions and the longer lesson player.
export const LessonSurface = forwardRef(function LessonSurface({ label, depth, children }, ref) {
  const returning = depth?.motion?.phase === 'return';
  const stopDuringReturn = event => {
    if (!returning) return;
    event.preventDefault();
    event.stopPropagation();
  };
  return <div ref={ref} data-kelvin-overlay data-depth={depth?.motion?.phase} tabIndex={-1} role="dialog"
    aria-modal="true" aria-label={label} style={depth?.motion?.style} onAnimationEnd={depth?.onAnimationEnd}
    onClickCapture={stopDuringReturn} onKeyDownCapture={stopDuringReturn}
    className="kelvin-lesson kelvin-reading-canvas kelvin-atmosphere fixed inset-0 kelvin-layer-lesson flex flex-col overflow-x-clip">
    {children}
  </div>;
});
