import { useEffect, useRef, useState } from 'react';
import { useIso } from './appHooks.js';
import { STUDY_NAV_ICON_SIZE, STUDY_NAV_ICON_STROKE } from './studyNavigation.js';
import { GlassSelection } from './learningUI.jsx';

const START = 68;
const TOP = 24;
const DOWN = 24;
const UP = 16;

export function useCompactStudyChrome(tab, paused, reelScrollRef, reelFilter) {
  const [compact, setCompact] = useState(false);
  const [nearStart, setNearStart] = useState(true);
  const keepOpenUntil = useRef(0);

  useIso(() => {
    // Restore the track controls when returning to a scrolled Path.
    const atTrack = tab === 'path' && window.scrollY >= START;
    keepOpenUntil.current = performance.now() + 280;
    setCompact(atTrack);
    setNearStart(!atTrack);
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

// Silhouettes stay distinct without labels: a route, a play tile, and bars.
export function StudyNavIcon({ id, size = STUDY_NAV_ICON_SIZE }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" data-nav-glyph={id}>
    {id === 'path' && <>
      <path d="M7 19.5h8.75a3.25 3.25 0 0 0 0-6.5h-7.5a3.25 3.25 0 0 1 0-6.5H17" stroke="currentColor" strokeWidth={STUDY_NAV_ICON_STROKE} fill="none" strokeLinecap="round" />
      <circle cx="5.2" cy="19.5" r="2.45" /><circle cx="18.8" cy="6.5" r="2.45" />
    </>}
    {id === 'reel' && <path fillRule="evenodd" d="M6 4.25h12A3.75 3.75 0 0 1 21.75 8v8A3.75 3.75 0 0 1 18 19.75H6A3.75 3.75 0 0 1 2.25 16V8A3.75 3.75 0 0 1 6 4.25Zm4.6 3.8a.85.85 0 0 0-1.32.71v6.48a.85.85 0 0 0 1.32.71l4.94-3.24a.85.85 0 0 0 0-1.42L10.6 8.05Z" />}
    {id === 'chart' && <path d="M4 11.5h3a1 1 0 0 1 1 1v6.75a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V12.5a1 1 0 0 1 1-1Zm6.5-7.75h3a1 1 0 0 1 1 1v14.5a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1ZM17 8h3a1 1 0 0 1 1 1v10.25a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />}
  </svg>;
}

export default function MobileDock({ T, items, section, onNavigate }) {
  const currentIndex = Math.max(0, items.findIndex(({ id }) => id === section));
  return <div className="kelvin-mobile-dock md:hidden fixed kelvin-layer-chrome pointer-events-none">
    <nav aria-label="Kelvin tabs"
      style={{ '--kelvin-switch-count': items.length, '--kelvin-switch-index': currentIndex }}
      className={`kelvin-dock-expanded kelvin-glass-switch grid ${T.glass}`}>
      <GlassSelection />
      {items.map(({ id, label }) => (
        <button key={id} type="button" aria-label={label} aria-current={section === id ? 'page' : undefined}
          onClick={() => onNavigate(id)}
          className="kelvin-glass-button kelvin-dock-tab grid place-items-center rounded-full">
          <StudyNavIcon id={id} />
        </button>
      ))}
    </nav>
  </div>;
}
