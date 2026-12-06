import { useLayoutEffect, useRef } from 'react';

// Animate the new reading content in place. Do not re-key/mount it, steal
// focus, reset controls, lock input, or hold an outgoing screen open.
export function usePhaseReveal(ref, phase, changeOnly = false, fadeOnly = false) {
  const previous = useRef(phase);
  useLayoutEffect(() => {
    const changed = previous.current !== phase;
    previous.current = phase;
    if (changeOnly && !changed) return undefined;
    const el = ref.current;
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!el?.animate || preference?.matches) return undefined;
    const animation = el.animate(
      fadeOnly ? [{ opacity: 0.86 }, { opacity: 1 }]
        : [{ opacity: 0.82, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 190, easing: 'cubic-bezier(.22,1,.36,1)' },
    );
    const stopIfReduced = (event) => { if (event.matches) animation.cancel(); };
    preference?.addEventListener?.('change', stopIfReduced);
    return () => {
      animation.cancel();
      preference?.removeEventListener?.('change', stopIfReduced);
    };
  }, [ref, phase, changeOnly, fadeOnly]);
}
