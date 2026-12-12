import { useEffect, useRef, useState } from 'react';
import { PT_FRAME, ptDragIntent } from './ptPlotGeometry.js';

function toTemperature({ plot, x, y }, first, last) {
  const screen = plot.getScreenCTM();
  if (!screen) return null;
  const point = plot.createSVGPoint();
  point.x = x;
  point.y = y;
  const local = point.matrixTransform(screen.inverse());
  const { left, right } = PT_FRAME;
  const ratio = Math.max(0, Math.min(1, (local.x - left) / (right - left)));
  return first + (last - first) * ratio;
}

export function usePtScrub(first, last, onScrub) {
  const [engaged, setEngaged] = useState(false);
  const gesture = useRef(null);
  const frame = useRef(0);
  const pending = useRef(null);
  const current = useRef({ first, last, onScrub });
  useEffect(() => { current.current = { first, last, onScrub }; }, [first, last, onScrub]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const sample = event => ({ plot: event.currentTarget, x: event.clientX, y: event.clientY });
  function put(point) {
    const { first: low, last: high, onScrub: apply } = current.current;
    const value = toTemperature(point, low, high);
    if (value != null) apply(value);
  }
  function queue(point) {
    pending.current = point;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (pending.current) put(pending.current);
      pending.current = null;
    });
  }
  function clear(event, flush = false) {
    if (gesture.current?.id !== event.pointerId) return;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    if (flush) put(sample(event));
    pending.current = null;
    gesture.current = null;
    setEngaged(false);
  }

  return { engaged, handlers: {
    onPointerDown(event) {
      if (!event.isPrimary) {
        // A second touch opts out of the chart so the browser can zoom.
        if (gesture.current) clear({ pointerId: gesture.current.id });
        return;
      }
      if (event.button !== 0 || gesture.current) return;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      const horizontal = event.pointerType === 'mouse';
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal };
      // Acknowledge touch immediately, but don't change the selected
      // reading while the browser is still resolving tap versus scroll.
      setEngaged(true);
      if (horizontal) put(sample(event));
    },
    onPointerMove(event) {
      const active = gesture.current;
      if (!active || active.id !== event.pointerId) return;
      if (!active.horizontal) {
        const intent = ptDragIntent(event.clientX - active.x, event.clientY - active.y);
        if (intent === 'vertical') {
          clear(event);
          if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
          return;
        }
        if (intent !== 'horizontal') return;
        active.horizontal = true;
      }
      queue(sample(event));
    },
    onPointerUp(event) {
      const start = gesture.current;
      if (start?.id !== event.pointerId) return;
      const intent = ptDragIntent(event.clientX - start.x, event.clientY - start.y);
      clear(event, start.horizontal || intent !== 'vertical');
    },
    onPointerCancel: clear,
    onLostPointerCapture: clear,
  }};
}
