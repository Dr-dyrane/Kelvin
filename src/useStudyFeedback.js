import { useRef } from 'react';
import { useIso } from './appHooks.js';

// Keep the answer in context when it fits. If the explanation falls under
// the dock, bring it into the sheet itself, never scroll the page behind it.
export function useStudyFeedback(show, question, selection) {
  const ref = useRef(null);
  useIso(() => {
    const feedback = ref.current;
    const body = feedback?.closest('[data-kelvin-sheet-scroll]');
    if (!show || !body) return;
    const notice = feedback.getBoundingClientRect();
    const viewport = body.getBoundingClientRect();
    const clearBottom = viewport.bottom - (parseFloat(getComputedStyle(body).scrollPaddingBottom) || 0);
    const delta = Math.min(notice.top - viewport.top - 8, notice.bottom - clearBottom);
    if (delta > 0) body.scrollBy({ top: delta, behavior: 'instant' });
  }, [show, question, selection]);
  return ref;
}
