import { useRef } from 'react';
import { useIso } from './appHooks.js';

let backgroundLocks = 0;
let backgrounds = [];

function lockBackground() {
  if (backgroundLocks++ === 0) {
    backgrounds = [...document.querySelectorAll('[data-kelvin-background]')].map(el => [el, el.inert]);
    for (const [el] of backgrounds) el.inert = true;
  }
  return () => {
    if (--backgroundLocks === 0) {
      for (const [el, original] of backgrounds) el.inert = original;
      backgrounds = [];
    }
  };
}

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], summary, [tabindex="0"]';

function activeLegacy(root) {
  if (document.querySelector('dialog[open]')) return false;
  let front = null, top = -1;
  for (const element of document.querySelectorAll('[data-kelvin-overlay]')) {
    const layer = Number.parseInt(getComputedStyle(element).zIndex, 10) || 0;
    if (layer >= top) { front = element; top = layer; }
  }
  return root === front;
}

export function useLegacyOverlay(open, ref, onClose) {
  const latest = useRef(onClose);
  latest.current = onClose;
  useIso(() => {
    if (!open || !ref.current) return;
    const root = ref.current;
    const previous = document.activeElement;
    const dialog = root.matches('[role="dialog"]') ? root : root.querySelector('[role="dialog"]');
    if (!dialog) return;
    const release = lockBackground();

    const frame = requestAnimationFrame(() => {
      if (activeLegacy(root) && !dialog.contains(document.activeElement)) dialog.focus({ preventScroll: true });
    });
    const handle = event => {
      if (event.defaultPrevented || !activeLegacy(root)) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        latest.current?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll(FOCUSABLE)].filter(el => el.getClientRects().length && !el.closest('[inert]'));
      if (!controls.length) { event.preventDefault(); return; }
      const first = controls[0], last = controls[controls.length - 1];
      const focused = document.activeElement;
      const onBoundary = event.shiftKey ? (focused === first || focused === dialog) : focused === last;
      if (onBoundary || !dialog.contains(focused)) {
        event.preventDefault(); (event.shiftKey ? last : first).focus();
      }
    };
    // Screen-specific Escape handlers (e.g. close a calculator first) run
    // before the fallback. A native sheet always has the final say.
    window.addEventListener('keydown', handle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handle);
      release();
      if (previous instanceof HTMLElement && previous.isConnected) {
        queueMicrotask(() => { if (!document.querySelector('dialog[open]') && !previous.closest('[inert]')) previous.focus({ preventScroll: true }); });
      }
    };
  }, [open, ref]);
}
