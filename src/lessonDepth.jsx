import { forwardRef, useCallback, useRef, useState } from 'react';
import { motionExitDelay } from './motionTiming.js';
import { useIso } from './appHooks.js';

const RETURN_FALLBACK = 180;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function useLessonDepth(activeId, dismiss, fallbackFocus) {
  const source = useRef(null);
  const surface = useRef(null);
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
    const delay = motionExitDelay(document.documentElement, '--kelvin-motion-lesson-return', RETURN_FALLBACK);
    if (!delay) { finish(); return; }
    // Sample before switching animations: a quick close can arrive while
    // the foreground is still lifting from the card.
    const current = surface.current && getComputedStyle(surface.current);
    const start = {
      '--kelvin-return-from-transform': current?.transform || 'none',
      '--kelvin-return-from-opacity': current?.opacity || '1',
      '--kelvin-return-from-radius': current?.borderRadius || '0px',
    };
    setMotion(previous => ({ phase: 'return', style: { ...previous?.style, ...start } }));
    // A canceled animation (e.g. appearance changes) must never trap the lesson.
    timer.current = window.setTimeout(finish, delay);
  }

  function onAnimationEnd(event) {
    if (event.target === event.currentTarget && event.animationName === 'kelvin-lesson-return' && timer.current !== null) finish();
  }

  return { liftFrom, close, motion, onAnimationEnd, surface };
}

// A deliberate jump from the outline shows the explanation without treating
// a read-only visit as a newer saved place. Actual lesson changes still save.
export function useLessonDraft(id, onSave, keepBookmark, snapshot) {
  const last = useRef(null);
  useIso(() => {
    const previous = last.current;
    if (previous && Object.keys(snapshot).every(key => Object.is(snapshot[key], previous[key]))) return;
    last.current = snapshot;
    if (previous || !keepBookmark) onSave(id, snapshot);
  });
}

// One surface governs both guided missions and the longer lesson player.
export const LessonSurface = forwardRef(function LessonSurface({ label, depth, children, className = '' }, ref) {
  const surface = depth?.surface;
  const capture = useCallback(node => {
    if (surface) surface.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }, [ref, surface]);
  const returning = depth?.motion?.phase === 'return';
  const stopDuringReturn = event => {
    if (!returning) return;
    event.preventDefault();
    event.stopPropagation();
  };
  return <div ref={capture} data-kelvin-overlay data-depth={depth?.motion?.phase} tabIndex={-1} role="dialog"
    aria-modal="true" aria-label={label} style={depth?.motion?.style} onAnimationEnd={depth?.onAnimationEnd}
    onClickCapture={stopDuringReturn} onKeyDownCapture={stopDuringReturn}
    className={`kelvin-lesson kelvin-reading-canvas kelvin-atmosphere fixed inset-0 kelvin-layer-lesson flex flex-col overflow-x-clip ${className}`}>
    {children}
  </div>;
});
