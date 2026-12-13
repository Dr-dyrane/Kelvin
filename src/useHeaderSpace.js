import { useRef } from 'react';
import { useIso } from './appHooks.js';

// Sticky surfaces below the header need the same offset as its actual rows.
export default function useHeaderSpace(warmup) {
  const ref = useRef(null);
  useIso(() => {
    const header = ref.current;
    if (warmup || !header) return undefined;
    const root = document.documentElement;
    const property = '--kelvin-header-extra-row';
    function sync() {
      const first = header.firstElementChild;
      const layout = getComputedStyle(header);
      const extra = Math.max(0, header.clientHeight - (first?.offsetHeight ?? 0)
        - parseFloat(layout.paddingTop) - parseFloat(layout.paddingBottom));
      if (extra > 1) {
        const value = `${Math.round(extra)}px`;
        if (root.style.getPropertyValue(property) !== value) root.style.setProperty(property, value);
      } else root.style.removeProperty(property);
    }
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(sync) : null;
    observer?.observe(header);
    sync();
    if (!observer) window.addEventListener('resize', sync);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', sync);
      root.style.removeProperty(property);
    };
  }, [warmup]);
  return ref;
}
