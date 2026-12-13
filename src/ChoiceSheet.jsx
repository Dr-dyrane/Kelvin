import { motionExitDelay } from './motionTiming.js';
import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SheetHeader } from './SheetNavigation.jsx';
import { useIso } from './appHooks.js';
import useSheetGlide from './useSheetGlide.js';

// A fallback for interrupted animations or engines that omit animationend.
const EXIT_FALLBACK = 190;

function canScrollVertically(target, region, delta) {
  for (let node = target; node; node = node.parentElement) {
    const max = node.scrollHeight - node.clientHeight;
    if (max > 1 && /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)
      && (delta > 0 ? node.scrollTop < max - 1 : node.scrollTop > 1)) return true;
    if (node === region) break;
  }
  return false;
}

export default function ChoiceSheet({
  T, open = true, onClose, onEscape, onDismiss, onShortcut, label, side = 'right',
  children, roomy = false, icon: Icon, header, footer, contentKey, onBack, backLabel, subtitle, titleRef, closeLabel,
  studyHeight = false, fadeEdges = false, containPageScroll = true, className = '', material, viewportStyle, initialFocusRef, returnFocusRef, glide = false,
}) {
  const dialog = useRef(null);
  const scrollBody = useRef(null);
  const heading = useRef(null);
  const opener = useRef(null);
  const id = useId();
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(null);
  const drag = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const gliding = useSheetGlide(dialog, closeRef);

  function finishDismiss() {
    if (closeTimer.current === null) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    closeRef.current();
  }

  function dismiss() {
    if (closeTimer.current !== null) return;
    if (onDismiss) { onDismiss(); return; }
    if (glide) gliding.freeze();
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      closeRef.current();
      return;
    }
    const delay = motionExitDelay(dialog.current, '--kelvin-motion-sheet-exit', EXIT_FALLBACK);
    if (!delay) { closeRef.current(); return; }
    closeTimer.current = window.setTimeout(finishDismiss, delay);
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
    const shouldDismiss = !cancelled && distance > 75;
    if (!shouldDismiss || onDismiss) el.style.removeProperty('--choice-drag');
    if (shouldDismiss) dismiss();
  }

  useIso(() => {
    const el = dialog.current;
    if (!open || !el) return;
    setClosing(false);
    opener.current = returnFocusRef?.current ?? document.activeElement;
    el.showModal();
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopIfReduced = event => {
      if (event.matches) { gliding.reduce(); finishDismiss(); }
    };
    preference.addEventListener?.('change', stopIfReduced);
    // At the ends (or when the panel fits), never hand the gesture to the
    // document. Keep horizontal swipes and two-finger zoom inside the body.
    let gesture;
    const trackTouch = event => {
      const touch = event.touches[0];
      gesture = event.touches.length === 1 ? {
        id: touch.identifier, x: touch.clientX, y: touch.clientY, lastY: touch.clientY, axis: null,
      } : null;
    };
    const keepScrollInBody = event => {
      const target = event.target;
      const front = target.closest?.('dialog[open]');
      if (front && front !== el) return;
      if (!front && target.closest?.('[role="dialog"][aria-modal="true"]')) return;
      const region = target.closest?.('[data-kelvin-sheet-scroll]');
      if (!region || !el.contains(region)) {
        if (event.cancelable) event.preventDefault();
        return;
      }
      if (!containPageScroll) return;
      let delta = event.deltaY;
      if (event.type === 'touchmove') {
        const touch = event.touches[0];
        if (event.touches.length !== 1 || !gesture || gesture.id !== touch.identifier) return;
        if (!gesture.axis) {
          const x = Math.abs(touch.clientX - gesture.x);
          const y = Math.abs(touch.clientY - gesture.y);
          if (Math.max(x, y) < 5) return;
          gesture.axis = x > y ? 'horizontal' : 'vertical';
        }
        delta = gesture.lastY - touch.clientY;
        gesture.lastY = touch.clientY;
        if (gesture.axis === 'horizontal') return;
      } else if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(delta)) return;
      if (delta && !canScrollVertically(target, region, delta) && event.cancelable) event.preventDefault();
    };
    if (containPageScroll) window.addEventListener('touchstart', trackTouch, { passive: true, capture: true });
    window.addEventListener('wheel', keepScrollInBody, { passive: false, capture: true });
    window.addEventListener('touchmove', keepScrollInBody, { passive: false, capture: true });
    (initialFocusRef?.current ?? heading.current ?? el).focus({ preventScroll: true });
    // The dialog's native autofocus can move its scrollport before the
    // intentional heading focus runs. A newly opened reader starts at the top.
    if (fadeEdges && scrollBody.current) scrollBody.current.scrollTop = 0;
    return () => {
      preference.removeEventListener?.('change', stopIfReduced);
      if (containPageScroll) window.removeEventListener('touchstart', trackTouch, true);
      window.removeEventListener('wheel', keepScrollInBody, true);
      window.removeEventListener('touchmove', keepScrollInBody, true);
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
      drag.current = null;
      gliding.stop();
      el.style.removeProperty('--choice-drag');
      delete el.dataset.glideTaken;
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
  }, [open, initialFocusRef, returnFocusRef, glide = false, containPageScroll, fadeEdges]);

  if (!open || typeof document === 'undefined') return null;
  const custom = typeof header === 'function';
  const headerContent = custom ? header(dismiss) : null;
  const footerContent = typeof footer === 'function' ? footer(dismiss) : footer;
  return createPortal(
    <dialog ref={dialog} aria-label={custom ? label : undefined} aria-labelledby={custom ? undefined : id} data-side={side} data-material={material} data-roomy={roomy || undefined} data-closing={closing || undefined}
      data-fade-edges={fadeEdges && !custom || undefined} data-contain-page-scroll={containPageScroll || undefined} data-glide={glide || undefined} data-study-height={studyHeight || undefined} data-has-footer={Boolean(footerContent) || undefined} style={viewportStyle}
      className={`kelvin-choice-sheet kelvin-lucent-shell ${T.sheetShell} ${className}`}
      onCancel={event => { if (event.target === event.currentTarget) { event.preventDefault(); escape(); } }}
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
        if (event.target.closest('dialog[open]') !== event.currentTarget || event.nativeEvent.isComposing || event.defaultPrevented) return;
        onShortcut?.(event, dismiss);
        if (event.defaultPrevented) return;
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); escape(); }
        if (event.key !== 'Tab') return;
        const controls = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), summary, [tabindex="0"]')]
          .filter(element => element.getClientRects().length > 0);
        if (!controls.length) return;
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement?.tabIndex === -1)) {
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
          if (glide) { gliding.start(event); return; }
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, y: event.clientY, offset: 0 };
          dialog.current.dataset.dragging = 'true';
        }}
        onPointerMove={event => {
          if (glide) { gliding.move(event); return; }
          if (!drag.current || drag.current.id !== event.pointerId) return;
          drag.current.offset = Math.max(0, event.clientY - drag.current.y);
          dialog.current.style.setProperty('--choice-drag', drag.current.offset + 'px');
        }}
        onPointerUp={event => glide ? gliding.finish(event) : finishDrag(event)}
        onPointerCancel={event => glide ? gliding.finish(event, true) : finishDrag(event, true)}
        onLostPointerCapture={event => glide ? gliding.finish(event, true) : finishDrag(event, true)}>
        <span />
      </div>
      {custom ? headerContent && <header data-kelvin-sheet-scroll={studyHeight || undefined}
        className="kelvin-choice-sheet-header kelvin-choice-sheet-custom">{headerContent}</header>
        : <SheetHeader className="kelvin-choice-sheet-header" title={label} titleId={id}
            headingRef={element => { heading.current = element; if (titleRef) titleRef.current = element; }}
            subtitle={subtitle} icon={Icon} onBack={onBack} backLabel={backLabel} closeLabel={closeLabel}
            onClose={dismiss} scrollRegion={studyHeight} />}
      <div key={contentKey} ref={scrollBody} data-kelvin-sheet-scroll className="kelvin-choice-sheet-body kelvin-balanced-sheet-body min-w-0">{children}</div>
      {footerContent && <footer data-kelvin-sheet-scroll className="kelvin-choice-sheet-footer">{footerContent}</footer>}
    </dialog>, document.body
  );
}
