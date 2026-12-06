import { useRef } from 'react';
import { useIso } from './appHooks.js';

const TOP = { page: 0, reel: 0 };

function readPosition(reel) {
  const body = document.body.style;
  // Document scroll is represented by the body's negative top while an
  // overlay is open. Don't accidentally save that overlay's zero scrollY.
  const locked = body.position === 'fixed' && body.top !== '';
  return {
    page: locked ? Math.max(0, -(parseFloat(body.top) || 0)) : Math.max(0, window.scrollY),
    reel: Math.max(0, reel?.scrollTop || 0),
  };
}

function restore(position, reel) {
  window.scrollTo(0, position.page);
  reel?.scrollTo(0, position.reel);
}

export function useTabScroll(tab, setTab, reelRef, overlayOpen) {
  const positions = useRef(new Map());
  const pending = useRef(null);

  useIso(() => {
    if (overlayOpen || pending.current?.tab !== tab) return;
    const { position } = pending.current;
    pending.current = null;
    // Run after the old screen is replaced, before the next paint. The
    // reference exists only for the currently mounted Reel destination.
    restore(position, reelRef.current);
    return undefined;
  }, [tab, overlayOpen, reelRef]);

  return (next, { top = false } = {}) => {
    if (next === tab && !top) return;
    if (next !== tab) positions.current.set(tab, readPosition(reelRef.current));
    const position = top ? TOP : (positions.current.get(next) ?? TOP);
    if (next === tab && !overlayOpen) {
      pending.current = null;
      restore(position, reelRef.current);
    } else {
      pending.current = { tab: next, position };
      if (next !== tab) setTab(next);
    }
  };
}
