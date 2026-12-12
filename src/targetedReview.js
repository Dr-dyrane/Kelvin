import { CORE_CASES } from './corePracticeCases.js';
import { quickReviewFor } from './quickReview.js';

const supported = new Set(CORE_CASES.map(({ id }) => id));

// The stored practice queue contains wrong and low-confidence answers.
// Some items do not have an independently authored follow-up; don't infer one
// from the subject or try to teach the same question back to the learner.
export function selectTargetedReview(missed) {
  if (!Array.isArray(missed)) return null;
  for (let i = missed.length - 1; i >= 0; i--) {
    const id = missed[i];
    if (!supported.has(id)) continue;
    const item = quickReviewFor(id);
    if (item) return { id, item };
  }
  return null;
}
