import { useRef } from 'react';
import { sheetRelease } from './sheetRelease.js';

const motionAllowed = () => window.matchMedia('(width < 48rem) and (prefers-reduced-motion: no-preference)').matches;
const offsetOf = element => {
  const style = getComputedStyle(element);
  const [, y = '0'] = style.translate.split(' ');
  const entrance = style.transform === 'none' ? 0 : new DOMMatrixReadOnly(style.transform).m42;
  return Math.max(0, (parseFloat(y) || 0) + entrance);
};

export default function useSheetGlide(dialog, closeRef) {
  const gesture = useRef(null);
  const settle = useRef(null);
  const stop = () => {
    gesture.current = null;
    settle.current?.cancel();
    settle.current = null;
  };
  function start(event) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || !motionAllowed()) return;
    const el = dialog.current;
    const offset = offsetOf(el);
    stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    el.dataset.glideTaken = 'true';
    el.style.setProperty('--choice-drag', `${offset}px`);
    gesture.current = { id: event.pointerId, startY: event.clientY, offset, origin: offset, samples: [[event.timeStamp, event.clientY]] };
  }
  function move(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    drag.offset = Math.min(dialog.current.offsetHeight + 12, Math.max(0, drag.origin + event.clientY - drag.startY));
    drag.samples = [...drag.samples.filter(([time]) => event.timeStamp - time <= 85).slice(-6), [event.timeStamp, event.clientY]];
    dialog.current.style.setProperty('--choice-drag', `${drag.offset}px`);
  }
  function finish(event, cancelled = false) {
    const drag = gesture.current;
    const el = dialog.current;
    if (!drag || !el || drag.id !== event.pointerId) return;
    gesture.current = null;
    const recent = drag.samples.find(([time]) => event.timeStamp - time <= 90);
    const time = recent ? event.timeStamp - recent[0] : 0;
    const velocity = time >= 12 ? (event.clientY - recent[1]) / time : 0;
    const result = sheetRelease({ offset: drag.offset, height: el.offsetHeight, velocity, cancelled });
    if (!motionAllowed() || !el.animate || Math.abs(result.target - drag.offset) < 1) {
      el.style.removeProperty('--choice-drag');
      if (result.dismiss) closeRef.current();
      return;
    }
    const anim = el.animate([{ translate: `0px ${drag.offset}px` }, { translate: `0px ${result.target}px` }], {
      duration: result.duration, easing: result.easing, fill: 'forwards',
    });
    settle.current = anim;
    anim.onfinish = () => {
      if (settle.current !== anim) return;
      if (result.dismiss) closeRef.current();
      else {
        el.style.removeProperty('--choice-drag');
        stop();
      }
    };
  }
  function reduce() {
    stop();
    dialog.current?.style.removeProperty('--choice-drag');
  }
  function freeze() {
    if (!settle.current && !gesture.current) return;
    const el = dialog.current;
    const offset = offsetOf(el);
    stop();
    el.style.setProperty('--choice-drag', `${offset}px`);
  }
  return { start, move, finish, stop, reduce, freeze };
}
