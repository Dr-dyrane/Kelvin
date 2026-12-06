import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useGlobalScrollLock, useIso } from './appHooks.js';

export default function ChoiceSheet({ T, open = true, onClose, label, side = 'right', children, roomy = false, icon: Icon }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const opener = useRef(null);
  const id = useId();

  useGlobalScrollLock(open);
  useIso(() => {
    const el = dialog.current;
    if (!open || !el) return;
    opener.current = document.activeElement;
    el.showModal();
    heading.current?.focus({ preventScroll: true });
    return () => {
      if (el.open) el.close();
      const previous = opener.current;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <dialog ref={dialog} aria-labelledby={id} data-side={side} data-roomy={roomy || undefined}
      className={`kelvin-choice-sheet ${T.sheetShell}`}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); }
        if (event.key !== 'Tab') return;
        const controls = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), summary, [tabindex="0"]')]
          .filter(element => element.getClientRects().length > 0);
        if (!controls.length) return;
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}>
      <header className="kelvin-choice-sheet-header">
        {Icon && <Icon size={20} className="shrink-0" aria-hidden="true" />}
        <h2 id={id} ref={heading} tabIndex={-1} className="kelvin-type-headline min-w-0 flex-1 break-words">{label}</h2>
        <button type="button" onClick={onClose} aria-label={`Close ${label}`}
          className={`kelvin-choice-press grid size-11 shrink-0 place-items-center rounded-full ${T.orb}`}><X size={18} aria-hidden="true" /></button>
      </header>
      <div className="kelvin-choice-sheet-body min-w-0 space-y-3">{children}</div>
    </dialog>, document.body
  );
}
