import { standardCoreReviewFor } from './coreReviewTargets.js';
import { recallTeachingFor } from './recallTeaching.js';
import { recallCasesFor, recallTitle } from './recallCases.js';
import { CORE_CASES } from './corePracticeCases.js';
import { quickReviewFor } from './quickReview.js';

const supported = new Set(CORE_CASES.map(({ id }) => id));

// The stored practice queue contains wrong and low-confidence answers.
// Some items do not have an independently authored follow-up; don't infer one
// from the subject or try to teach the same question back to the learner.
export function selectTargetedReview(missed, due = []) {
  // Prioritize a fresh spaced check when one is ready. Don't pull a tomorrow
  // item forward, or replay a check that already ran out of variants.
  for (const entry of due) {
    const lesson = recallTeachingFor(entry.id);
    const check = recallCasesFor(entry.id)?.[entry.variant];
    if (lesson?.kind === 'type' && check)
      return { kind: 'type', id: entry.id, variant: entry.variant, lesson, item: { title: recallTitle(entry.id) } };
  }
  if (!Array.isArray(missed)) return null;
  for (let i = missed.length - 1; i >= 0; i--) {
    const id = missed[i];
    const standard = standardCoreReviewFor(id);
    if (standard) return standard;
    if (!supported.has(id)) continue;
    const item = quickReviewFor(id);
    if (item) return { id, item };
  }
  return null;
}
