import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useIso } from './appHooks.js';

// A fallback for interrupted animations or engines that omit animationend.
const EXIT_FALLBACK = 260;

export default function ChoiceSheet({ T, open = true, onClose, onEscape, label, side = 'right', children, roomy = false, icon: Icon }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const opener = useRef(null);
  const id = useId();
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(null);
  const drag = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  function finishDismiss() {
    if (closeTimer.current === null) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    closeRef.current();
  }

  function dismiss() {
    if (closeTimer.current !== null) return;
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      closeRef.current();
      return;
    }
    closeTimer.current = window.setTimeout(finishDismiss, EXIT_FALLBACK);
    setClosing(true);
  }

  function escape() {
    if (closeTimer.current !== null) return;
    if (onEscape) onEscape();
    else dismiss();
  }

  function finishDrag(event, cancelled = false) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    const distance = drag.current.offset;
    drag.current = null;
    const el = dialog.current;
    delete el.dataset.dragging;
    if (!cancelled && distance > 75) dismiss();
    else el.style.removeProperty('--choice-drag');
  }

  useIso(() => {
    const el = dialog.current;
    if (!open || !el) return;
    setClosing(false);
    opener.current = document.activeElement;
    el.showModal();
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopIfReduced = event => { if (event.matches) finishDismiss(); };
    preference.addEventListener?.('change', stopIfReduced);
    // The body handles its own contained scroll. Avoid propelling the document
    // from the scrim, title, or handle, without changing the document viewport.
    const keepScrollInBody = event => {
      const target = event.target;
      const front = target.closest?.('dialog[open]');
      if (front && front !== el) return;
      if (!el.contains(target) || !target.closest?.('.kelvin-choice-sheet-body')) event.preventDefault();
    };
    window.addEventListener('wheel', keepScrollInBody, { passive: false, capture: true });
    window.addEventListener('touchmove', keepScrollInBody, { passive: false, capture: true });
    heading.current?.focus({ preventScroll: true });
    return () => {
      preference.removeEventListener?.('change', stopIfReduced);
      window.removeEventListener('wheel', keepScrollInBody, true);
      window.removeEventListener('touchmove', keepScrollInBody, true);
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
      drag.current = null;
      if (el.open) el.close();
      const previous = opener.current;
      if (previous instanceof HTMLElement && previous.isConnected) {
        queueMicrotask(() => {
          if (!previous.closest('[inert]') && (!document.querySelector('dialog[open]') || previous.closest('dialog[open]'))) {
            previous.focus({ preventScroll: true });
          }
        });
      }
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <dialog ref={dialog} aria-labelledby={id} data-side={side} data-roomy={roomy || undefined} data-closing={closing || undefined}
      className={`kelvin-choice-sheet kelvin-lucent-shell ${T.sheetShell}`}
      onCancel={event => { event.preventDefault(); escape(); }}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && event.animationName === 'kelvin-choice-sheet-out') finishDismiss();
      }}
      onKeyDownCapture={event => {
        if (closeTimer.current !== null) { event.preventDefault(); event.stopPropagation(); }
      }}
      onClickCapture={event => {
        if (closeTimer.current !== null) { event.preventDefault(); event.stopPropagation(); }
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); escape(); }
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
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
      }}>
      <div aria-hidden="true" className="kelvin-choice-sheet-handle"
        onPointerDown={event => {
          if (closing || !event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, y: event.clientY, offset: 0 };
          dialog.current.dataset.dragging = 'true';
        }}
        onPointerMove={event => {
          if (!drag.current || drag.current.id !== event.pointerId) return;
          drag.current.offset = Math.max(0, event.clientY - drag.current.y);
          dialog.current.style.setProperty('--choice-drag', drag.current.offset + 'px');
        }}
        onPointerUp={event => finishDrag(event)}
        onPointerCancel={event => finishDrag(event, true)}
        onLostPointerCapture={event => finishDrag(event, true)}>
        <span />
      </div>
      <header className="kelvin-choice-sheet-header">
        {Icon && <Icon size={20} className="shrink-0" aria-hidden="true" />}
        <h2 id={id} ref={heading} tabIndex={-1} className="kelvin-type-headline min-w-0 flex-1 break-words">{label}</h2>
        <button type="button" onClick={dismiss} aria-label={`Close ${label}`}
          className={`kelvin-choice-press grid size-11 shrink-0 place-items-center rounded-full ${T.orb}`}><X size={18} aria-hidden="true" /></button>
      </header>
      <div className="kelvin-choice-sheet-body min-w-0 space-y-3">{children}</div>
    </dialog>, document.body
  );
}
