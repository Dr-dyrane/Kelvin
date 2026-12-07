import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { GlassSelection } from './learningUI.jsx';

const START = 68;
const TOP = 24;
const DOWN = 24;
const UP = 16;

export function useDockMinimized(tab, paused, reelScrollRef, reelFilter) {
  const [minimized, setMinimized] = useState(false);
  const keepOpenUntil = useRef(0);

  useEffect(() => {
    // A restored tab position can fire a late scroll event. Keep the tabs
    // reachable when entering a tab or explicitly expanding the dock.
    keepOpenUntil.current = performance.now() + 280;
    setMinimized(false);
  }, [tab, reelFilter]);
  useEffect(() => {
    if (paused) return undefined;
    const target = (tab === 'reel' && reelScrollRef.current) || window;
    const top = () => Math.max(0, target === window ? window.scrollY : target.scrollTop);
    let previous = top();
    let travel = 0;
    let frame = 0;
    const check = () => {
      frame = 0;
      const next = top(), delta = next - previous;
      previous = next;
      if (next <= TOP) { travel = 0; setMinimized(false); return; }
      if (delta === 0) return;
      if (Math.sign(travel) !== Math.sign(delta)) travel = delta;
      else travel += delta;
      if (travel <= -UP) { travel = 0; setMinimized(false); }
      else if (next >= START && travel >= DOWN) {
        travel = 0;
        if (performance.now() >= keepOpenUntil.current && !document.activeElement?.matches('.kelvin-dock-expanded button:focus-visible')) setMinimized(true);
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
  return [minimized, () => { keepOpenUntil.current = performance.now() + 600; setMinimized(false); }];
}

export default function MobileDock({ T, items, tab, setTab, minimized, expand, onSearch, action, expandedAccessory }) {
  const navRef = useRef(null);
  const focusTabs = useRef(false);
  const currentIndex = Math.max(0, items.findIndex(({ id }) => id === tab));
  const current = items[currentIndex];
  const CurrentIcon = current.Icon;
  const ActionIcon = action?.Icon;
  useEffect(() => {
    if (!minimized && focusTabs.current) {
      focusTabs.current = false;
      navRef.current?.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
    }
  }, [minimized]);
  return (
    <div className="kelvin-mobile-dock md:hidden fixed inset-x-4 bottom-3 kelvin-layer-chrome mx-auto max-w-md pointer-events-none"
      data-minimized={minimized ? 'true' : 'false'}>
      {expandedAccessory && !minimized && (
        <div className={`kelvin-dock-accessory mb-2 flex min-h-11 min-w-0 items-center gap-2 rounded-full px-3 pointer-events-auto ${T.glass}`}>
          <button type="button" onClick={expandedAccessory.onPress} className="kelvin-type-label flex-1 min-w-0 truncate text-left min-h-11">
            {expandedAccessory.label}
          </button>
          <button type="button" onClick={expandedAccessory.onGuide} className={`kelvin-type-small shrink-0 min-h-9 px-2.5 rounded-full ${T.chip}`}>Guide</button>
        </div>
      )}
      <div className="kelvin-dock-row flex items-center min-w-0">
        <div className="kelvin-dock-primary">
          {minimized ? (
            <button type="button" aria-label={`Show tabs, current page ${current.label}`} aria-expanded={false}
              onClick={(event) => { focusTabs.current = event.detail === 0; expand(); }}
              className={`kelvin-dock-current kelvin-motion-touch grid size-12 place-items-center rounded-full ${T.orb}`}>
              <CurrentIcon className="size-5" aria-hidden="true" />
            </button>
          ) : (
            <nav ref={navRef} aria-label="Kelvin tabs"
              style={{ '--kelvin-switch-inset': '.375rem', '--kelvin-switch-count': items.length, '--kelvin-switch-index': currentIndex }}
              className={`kelvin-dock-expanded kelvin-glass-switch grid grid-cols-4 p-1.5 rounded-full items-stretch ${T.glass}`}>
              <GlassSelection />
              {items.map(({ id, label, Icon }) => (
                <button key={id} type="button" aria-label={label} aria-current={tab === id ? 'page' : undefined}
                  onClick={() => setTab(id)}
                  className="kelvin-glass-button kelvin-type-small min-h-11 min-w-0 rounded-full flex flex-col items-center justify-center gap-0.5">
                  <Icon className="size-4 shrink-0" aria-hidden="true" /><span aria-hidden="true" className="max-w-full truncate">{label}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
        {action && minimized && <button type="button" onClick={action.onPress} aria-label={action.ariaLabel ?? action.label}
          className={`kelvin-dock-inline kelvin-type-label kelvin-motion-touch flex flex-1 items-center justify-center gap-1.5 min-w-0 min-h-12 rounded-full px-3 ${T.glass}`}>
          {ActionIcon && <ActionIcon className="size-4 shrink-0" aria-hidden="true" />}
          <span className="min-w-0 truncate">{action.label}</span>
        </button>}
        <button type="button" aria-label="Search Kelvin" onClick={onSearch}
          className={`kelvin-motion-touch ml-auto size-12 shrink-0 rounded-full grid place-items-center pointer-events-auto ${T.orb}`}>
          <Search className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
