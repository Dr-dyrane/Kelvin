import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

const scopes = ['All', 'Chapters', 'Gases', 'Exam Qs'];
const focusStyle = 'focus-visible:outline-2 focus-visible:outline-offset-2';
const focusables = 'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])';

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

export default function SearchSheet({ NativeSheet, open, onClose, T, sfx, query, setQuery, scope, setScope, hits, onChoose, human = true }) {
  const viewportStyle = useSearchViewport(open);
  const inputRef = useRef(null);
  const launchRef = useRef(null);

  useLayoutEffect(() => {
    if (open) {
      launchRef.current = document.activeElement;
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  const close = useCallback(() => {
    onClose();
    const launch = launchRef.current;
    window.requestAnimationFrame(() => {
      if (launch?.isConnected && document.activeElement === document.body) {
        launch.focus({ preventScroll: true });
      }
    });
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.isComposing || event.defaultPrevented) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key === 'Tab') {
        const sheet = inputRef.current?.closest('[role="dialog"]');
        if (!sheet) return;
        const controls = [...sheet.querySelectorAll(focusables)].filter((el) => el.getClientRects().length > 0 && el.tabIndex >= 0);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first) return;
        if (!sheet.contains(document.activeElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  return (
    <NativeSheet motion frost open={open} onClose={close} T={T} label="Search Kelvin"
      className="kelvin-search-sheet" viewportStyle={viewportStyle} showHandle={false}
      header={
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <form role="search" onSubmit={(event) => { event.preventDefault(); inputRef.current?.blur(); }}
              className={'kelvin-search-field flex min-w-0 flex-1 items-center gap-2 rounded-full pl-3 pr-1 ' + T.glass}>
              <Search size={18} aria-hidden="true" className="shrink-0" />
              <input ref={inputRef} type="search" enterKeyHint="search" value={query}
                onChange={(event) => setQuery(event.target.value)} placeholder={human ? 'Try “leak” or “fridge”…' : 'Try “500 microns” or “R-454B”…'}
                aria-label="Search Kelvin" autoComplete="off" autoCapitalize="none"
                className={'kelvin-type-body min-h-11 min-w-0 w-full rounded-md bg-transparent text-[max(16px,1.0625rem)] outline-none [&::-webkit-search-cancel-button]:appearance-none'} />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus({ preventScroll: true }); }}
                  className={'grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full ' + focusStyle}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </form>
            <button type="button" aria-label="Close search" onClick={close}
              className={'grid size-11 shrink-0 place-items-center rounded-full ' + T.orb + ' ' + focusStyle}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div role="group" aria-label="Search scope" className="flex min-w-0 flex-wrap gap-1">
            {scopes.map((value) => (
              <button key={value} type="button" aria-pressed={scope === value}
                onClick={() => { sfx.tap(); setScope(value); }}
                className={'kelvin-type-label min-h-11 min-w-0 rounded-full px-2.5 py-1 ' + focusStyle
                  + ' ' + (scope === value ? T.chipOn : T.well)}>
                {value}
              </button>
            ))}
          </div>
        </div>
      }>
      <p className="sr-only" role="status">{hits.length} {hits.length === 1 ? 'result' : 'results'}</p>
      {hits.length > 0 ? (
        <ul aria-label="Search results" className="space-y-2 min-w-0">
          {hits.map((hit, index) => (
            <li key={hit.kind + '-' + (hit.id ?? hit.ref?.ref ?? index)} className="min-w-0">
              <button type="button" onClick={() => onChoose(hit)}
                className={'min-w-0 w-full rounded-2xl px-3.5 py-3 text-left space-y-1 kelvin-search-result ' + focusStyle + ' ' + T.sheetCard}>
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className={'kelvin-type-small rounded-full px-2 py-0.5 ' + T.C.blue.soft}>{hit.badge}</span>
                  <span className="kelvin-type-headline min-w-0 [overflow-wrap:anywhere]">{hit.title}</span>
                </div>
                {hit.kind !== 'q' && hit.sub && <p className={'kelvin-type-callout line-clamp-2 [overflow-wrap:anywhere] ' + T.sub}>{hit.sub}</p>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={'rounded-2xl p-3.5 ' + T.well}>
          <p className="kelvin-type-headline">No matches</p>
          <p className={'kelvin-type-callout mt-1 ' + T.sub}>Try a shorter search or choose another scope.</p>
        </div>
      )}
    </NativeSheet>
  );
}
