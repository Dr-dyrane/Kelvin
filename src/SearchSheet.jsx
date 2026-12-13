import { useLayoutEffect, useRef, useState } from 'react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { Search, X } from 'lucide-react';
import { PhasePane, StudyBlockHeading } from './learningUI.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { searchIdentity } from './studyIdentity.js';

const scopes = ['All', 'Chapters', 'Gases', 'Exam Qs'];
const focusStyle = 'focus-visible:outline-2 focus-visible:outline-offset-2';

function useSearchViewport(open) {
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
          '--kelvin-search-height': Math.floor(height) + 'px',
          '--kelvin-search-offset': Math.max(0, Math.round(offsetTop)) + 'px',
        }
        : null;
      setViewport((prior) => prior?.['--kelvin-search-height'] === next?.['--kelvin-search-height']
        && prior?.['--kelvin-search-offset'] === next?.['--kelvin-search-offset'] ? prior : next);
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

export default function SearchSheet({ open, onClose, T, sfx, query, setQuery, scope, setScope, hits, onChoose, human = true, returnFocusRef }) {
  const viewportStyle = useSearchViewport(open);
  const inputRef = useRef(null);
  function resetLookup() {
    setQuery('');
    setScope('All');
    inputRef.current?.focus({ preventScroll: true });
  }
  return (
    <ChoiceSheet material="clear" studyHeight open={open} onClose={onClose} T={T} label="Search Kelvin"
      className="kelvin-search-sheet" viewportStyle={viewportStyle} initialFocusRef={inputRef} returnFocusRef={returnFocusRef}
      onShortcut={(event, dismiss) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); dismiss(); }
      }}
      header={(dismiss) =>
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <form role="search" onSubmit={(event) => { event.preventDefault(); inputRef.current?.blur(); }}
              className="kelvin-search-field flex min-w-0 flex-1 items-center gap-2 rounded-full pl-3 pr-1 kelvin-glass-clear kelvin-canvas-control">
              <Search size={18} aria-hidden="true" className="shrink-0" />
              <input ref={inputRef} type="search" enterKeyHint="search" value={query}
                onChange={(event) => setQuery(event.target.value)} placeholder={human ? 'Try “leak” or “fridge”…' : 'Try “500 microns” or “R-454B”…'}
                aria-label="Search Kelvin" autoComplete="off" autoCapitalize="none"
                className={'kelvin-type-field min-h-11 min-w-0 w-full rounded-md bg-transparent outline-none [&::-webkit-search-cancel-button]:appearance-none'} />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus({ preventScroll: true }); }}
                  className={'grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full ' + focusStyle}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </form>
            <button type="button" aria-label="Close search" onClick={() => { inputRef.current?.blur(); dismiss(); }}
              className={'grid size-11 shrink-0 place-items-center rounded-full kelvin-glass-clear kelvin-canvas-control ' + focusStyle}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div role="group" aria-label="Search categories" className="flex min-w-0 flex-wrap gap-1">
            {scopes.map((value) => (
              <button key={value} type="button" aria-pressed={scope === value}
                onClick={() => { sfx.tap(); setScope(value); }}
                className={'kelvin-choice-press kelvin-type-label kelvin-study-tool kelvin-glass-choice ' + focusStyle}>
                {value === 'Exam Qs' ? 'Practice' : value}
              </button>
            ))}
          </div>
        </div>
      }>
      <p className="sr-only" role="status">{hits.length} {hits.length === 1 ? 'result' : 'results'}</p>
      <PhasePane phase={scope} fadeOnly>
        {hits.length > 0 ? (
          <ul aria-label="Search results" className="kelvin-identity-group kelvin-sheet-directory">
            {hits.map((hit, index) => (
              <li key={hit.kind + '-' + (hit.id ?? hit.ref?.ref ?? index)} className="min-w-0">
                <IdentityRow T={T} identity={searchIdentity(hit)} title={hit.title}
                  detail={hit.kind === 'q' ? hit.badge : hit.sub} value={hit.kind === 'q' ? undefined : hit.badge}
                  compact className="kelvin-search-result" onClick={() => onChoose(hit)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="kelvin-copy-group px-1 py-3">
            <StudyBlockHeading T={T} identity="search" compact quiet titleClass="kelvin-type-headline" title="No matches">
              <p className={`kelvin-type-callout ${T.sub}`}>Try a shorter search or another category.</p>
            </StudyBlockHeading>
            <button type="button" onClick={resetLookup}
              className={`kelvin-choice-press kelvin-type-label w-fit min-h-11 rounded-full px-3 ${T.chip}`}>Start a new search</button>
          </div>
        )}
      </PhasePane>
    </ChoiceSheet>
  );
}
