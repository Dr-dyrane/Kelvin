import { quickReviewFor } from './quickReview.js';

const scope = (title, art, clue, prompt, options, answer, why) =>
  ({ title, art, clue, prompt, options, answer, why });

// Only map a drill when the review tests the same idea in a different
// situation. A chapter number alone is not enough to establish a match.
export const CORE_REVIEW_ALIASES = Object.freeze({
  q_ch3: 'core-case-3',
  q_ch8: 'core-case-8',
  q_ch13: 'core-case-19',
  q_ch14: 'core-case-21',
  q_ex5: 'core-case-6',
  q_ex6: 'core-case-13',
  q_ex7: 'core-case-14',
  q_ex9: 'core-case-8',
  q_ex19: 'core-case-24',
  q_sup5: 'core-case-23',
});
export const CORE_DRILL_REVIEWS = Object.freeze({
  q_ch5: scope('Where pressure changes', 'c5_1',
    'The compressor raises pressure. The metering device drops it. The coils move heat on either side.',
    'Liquid just left the warm coil and passed through a narrow opening. Which side has it entered?',
    ['The low-pressure side', 'The high-pressure side'], 0,
    'The metering device drops the pressure as refrigerant goes from the high side to the low side.'),
  q_ch7: scope('Read the blue gauge', 'c7_1',
    'On a standard manifold, the blue compound gauge reads low-side pressure in psig, and vacuum below atmospheric pressure in inches of mercury.',
    'A practice rig is below atmospheric pressure on the low side. Which scale on the blue gauge shows that vacuum?',
    ['The positive psig scale', 'The in. Hg vacuum scale'], 1,
    'The compound dial uses its vacuum scale below atmospheric pressure. A separate micron gauge resolves deep dehydration vacuum.'),
  q_ch15: scope('Read the vacuum trend', 'c15_1',
    'After isolation, a rise that levels off points toward moisture. A steady climb suggests a leak. Watch the shape, not just the starting reading.',
    'Two isolated rigs start at the same reading. One rises steadily; the other rises and levels off. Which one shows the moisture pattern?',
    ['The one that rises and levels off', 'The one that keeps climbing steadily'], 0,
    'A plateau is a moisture clue. A steady climb is the more typical leak pattern.'),
});

export function standardCoreReviewFor(id) {
  if (!Object.hasOwn(CORE_REVIEW_ALIASES, id) && !Object.hasOwn(CORE_DRILL_REVIEWS, id)) return null;
  const exampleId = CORE_REVIEW_ALIASES[id] ?? id;
  const item = CORE_DRILL_REVIEWS[id] ?? quickReviewFor(exampleId);
  return { id, exampleId, item };
}
