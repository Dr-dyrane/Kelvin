import { useLayoutEffect, useState } from 'react';

export default function useStudyViewport(open) {
  const [viewport, setViewport] = useState(null);
  useLayoutEffect(() => {
    const visual = window.visualViewport;
    if (!open || !visual) return undefined;
    let frame = 0;
    const read = () => {
      frame = 0;
      // A smaller visible viewport at normal scale is browser chrome or a
      // keyboard. At zoomed scale, let the browser handle its own panning.
      const { height, offsetTop, scale } = visual;
      const next = Math.abs(scale - 1) < 0.015 && Number.isFinite(height) && height > 0
        && Number.isFinite(offsetTop)
        ? {
          '--kelvin-study-visible-height': Math.floor(height) + 'px',
          '--kelvin-study-visible-offset': Math.max(0, Math.round(offsetTop)) + 'px',
        }
        : null;
      setViewport((prior) => prior?.['--kelvin-study-visible-height'] === next?.['--kelvin-study-visible-height']
        && prior?.['--kelvin-study-visible-offset'] === next?.['--kelvin-study-visible-offset'] ? prior : next);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(read); };
    read();
    visual.addEventListener('resize', schedule);
    visual.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      visual.removeEventListener('resize', schedule);
      visual.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [open]);
  return open ? viewport : null;
}

