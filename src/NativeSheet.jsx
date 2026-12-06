import { useEffect, useRef, useState } from 'react';
import { useLegacyOverlay } from './useLegacyOverlay.js';
import { SCRIM_BLUR, GLASS_BLUR, SPRING } from './kelvinTheme.js';

export default function NativeSheet({ open, defaultFull = false, motion = false, frost = false, onClose, T, header, footer, children, className = '', viewportStyle, contentKey, label, showHandle = true }) {
  const [full, setFull] = useState(defaultFull);
  const overlay = useRef(null);
  useLegacyOverlay(open, overlay, onClose);
  useEffect(() => { if (open) setFull(defaultFull); }, [open, defaultFull]);
  if (!open) return null;
  const darkFrost = frost && T.dark && !T.contrast;
  return (
    <div ref={overlay} data-kelvin-overlay role="presentation" onClick={onClose} style={darkFrost ? viewportStyle : viewportStyle ? { ...SCRIM_BLUR, ...viewportStyle } : SCRIM_BLUR}
      className={`kelvin-sheet-overlay fixed inset-0 kelvin-layer-overlay flex items-end md:items-stretch md:justify-end ${darkFrost ? 'kelvin-frost-overlay' : T.dark ? 'bg-black/78' : 'bg-slate-950/60'} overscroll-none ${className}`}>
      <div role="dialog" tabIndex={-1} aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
        style={{ ...(darkFrost ? {} : GLASS_BLUR), transition: `height 280ms ${SPRING}` }}
        className={`kelvin-sheet-panel ${frost ? 'kelvin-lucent-shell' : ''} ${motion ? 'kelvin-motion-sheet' : ''} w-full max-w-[calc(100vw-16px)] mx-2 mb-2 ${full ? 'h-[94dvh] max-h-[94dvh]' : 'h-[86dvh] max-h-[86dvh]'} rounded-[32px] md:mx-0 md:mb-0 md:max-w-none md:h-[100dvh] md:max-h-[100dvh] md:w-[500px] md:rounded-none md:rounded-l-[34px] flex flex-col overflow-hidden ${T.sheetShell}`}>
        <div className="shrink-0 pt-2.5 px-4 sm:px-5 pb-2.5 select-none">
          {showHandle && <div className="flex items-center justify-center mb-2 md:hidden">
            <button type="button" onClick={() => setFull(!full)} aria-label={full ? 'Compact sheet' : 'Expand sheet'} className={`flex items-center gap-2 py-1 px-3 rounded-full ${T.chip}`}>
              <span className="w-8 h-1.5 rounded-full bg-current/35" />
              <span aria-hidden="true" className="kelvin-type-small">{full ? 'Compact' : 'Expand'}</span>
            </button>
          </div>}
          {header}
        </div>
        <div key={contentKey} onWheel={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()}
          className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-clip overscroll-contain px-4 sm:px-5 py-2 space-y-3">
          {children}
        </div>
        {footer && <div className="shrink-0 px-4 sm:px-5 pt-2.5 pb-4">{footer}</div>}
      </div>
    </div>
  );
}
