import { useEffect, useRef, useState } from 'react';
import { GlassSelection } from './learningUI.jsx';

const START = 68;
const TOP = 24;
const DOWN = 24;
const UP = 16;

export function useCompactStudyChrome(tab, paused, reelScrollRef, reelFilter) {
  const [compact, setCompact] = useState(false);
  const [nearStart, setNearStart] = useState(true);
  const keepOpenUntil = useRef(0);

  useEffect(() => {
    // Ignore late scroll events from restoring a destination or filter.
    keepOpenUntil.current = performance.now() + 280;
    setCompact(false);
    setNearStart(true);
  }, [tab, reelFilter]);
  useEffect(() => {
    if (paused) return undefined;
    const target = (tab === 'reel' && reelScrollRef.current) || window;
    const top = () => Math.max(0, target === window ? window.scrollY : target.scrollTop);
    let previous = top();
    let nearTop = previous < START;
    if (tab === 'path') setNearStart(nearTop);
    let travel = 0;
    let frame = 0;
    const check = () => {
      frame = 0;
      const next = top(), delta = next - previous;
      previous = next;
      if (document.querySelector('dialog[open]') || document.activeElement?.matches('.kelvin-chart-lookup input')) {
        travel = 0;
        return;
      }
      if (tab === 'path' && nearTop !== (next < START)) {
        nearTop = next < START;
        setNearStart(nearTop);
      }
      if (next <= TOP) { travel = 0; setCompact(false); return; }
      if (delta === 0) return;
      if (Math.sign(travel) !== Math.sign(delta)) travel = delta;
      else travel += delta;
      if (travel <= -UP) { travel = 0; setCompact(false); }
      else if (next >= START && travel >= DOWN) {
        travel = 0;
        const focused = document.activeElement;
        if (performance.now() >= keepOpenUntil.current &&
          !focused?.matches('.kelvin-mobile-header button:focus-visible')) setCompact(true);
      }
    };
    const requestCheck = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    target.addEventListener('scroll', requestCheck, { passive: true });
    return () => {
      target.removeEventListener('scroll', requestCheck);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [tab, paused, reelScrollRef, reelFilter]);
  return [compact, nearStart];
}

export default function MobileDock({ T, items, section, onNavigate }) {
  const currentIndex = Math.max(0, items.findIndex(({ id }) => id === section));
  return <div className="kelvin-mobile-dock md:hidden fixed kelvin-layer-chrome pointer-events-none">
    <nav aria-label="Kelvin tabs"
      style={{ '--kelvin-switch-count': items.length, '--kelvin-switch-index': currentIndex }}
      className={`kelvin-dock-expanded kelvin-glass-switch grid ${T.glass}`}>
      <GlassSelection />
      {items.map(({ id, label, Icon }) => (
        <button key={id} type="button" aria-label={label} aria-current={section === id ? 'page' : undefined}
          onClick={() => onNavigate(id)}
          className="kelvin-glass-button kelvin-dock-tab grid place-items-center rounded-full">
          <Icon size={20} aria-hidden="true" />
        </button>
      ))}
    </nav>
  </div>;
}
