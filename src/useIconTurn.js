import { useCallback, useEffect, useRef } from 'react';
import { motionMilliseconds } from './motionTiming.js';
import { SPRING } from './kelvinTheme.js';

// Animate only the glyph. The caller commits navigation or selection normally;
// there is no animation-dependent input lock or artificial wait.
export function useIconTurn() {
  const ref = useRef(null);
  const turn = useRef(null);
  const cancel = useCallback(() => {
    turn.current?.cancel();
    turn.current = null;
  }, []);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onPreference = event => { if (event.matches) cancel(); };
    preference.addEventListener?.('change', onPreference);
    return () => {
      cancel();
      preference.removeEventListener?.('change', onPreference);
    };
  }, [cancel]);

  const play = useCallback((direction = 1, fan = false) => {
    const element = ref.current;
    cancel();
    if (!element?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const style = getComputedStyle(element);
    const duration = motionMilliseconds(style, '--kelvin-motion-icon-turn', 340);
    if (!duration) return;
    const settle = style.getPropertyValue('--kelvin-ease-settle').trim() || SPRING;
    const polarity = direction < 0 ? -1 : 1;
    const angle = polarity * (fan ? 360 : 34);
    const rest = fan ? angle : 0;
    const scale = Number.parseFloat(style.getPropertyValue('--kelvin-icon-turn-scale')) || .78;
    const frame = (size, degrees, offset, easing) => ({ transform: `scale(${size}) rotate(${degrees}deg)`, offset, easing });
    const animation = element.animate([
      frame(1, 0, 0, settle),
      frame(scale, 0, .29, 'ease-in-out'),
      frame(scale, angle, .78, settle),
      frame(1, rest, 1, 'linear'),
    ], { duration });
    turn.current = animation;
    animation.onfinish = () => { if (animation === turn.current) turn.current = null; };
  }, [cancel]);
  return { ref, play, cancel };
}
