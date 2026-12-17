// Reuse the existing unscored follow-up examples, not the exam or Drills bank.
import { QUICK_REVIEW } from './quickReview.js';

const topics = [[2, 2], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 11],
  [11, 13], [12, 17], [13, 19], [14, 21], [15, 22], [16, 24]]
  .filter(([, id]) => QUICK_REVIEW[id]);

export function guideSprintQuestions({ basicsPrimary, coreChapter } = {}) {
  const anchor = basicsPrimary || !Number.isInteger(coreChapter) ? 6 : coreChapter;
  return [...topics].sort(([a], [b]) => Math.abs(a - anchor) - Math.abs(b - anchor) || a - b)
    .slice(0, 3).map(([chapter, id]) => ({ ...QUICK_REVIEW[id], chapter, id }));
}
