// This is supplemental Type II study, not an assessment question.
export const SIGHT_GLASS_REVIEW = Object.freeze({
  id: 'type2-sight-glass',
  title: 'Read both sight-glass clues',
  identity: 'pressure',
  learn: 'The window and moisture indicator tell you different things. Notice any bubbles, then read the indicator against its own wet/dry key.',
  exam: 'No visible vapor bubbles does not cancel a wet moisture indication. Neither observation alone proves the refrigerant charge.',
  check: Object.freeze({
    prompt: 'The liquid in a sight glass is clear and still, but the indicator matches “wet” on its label. Which observation tells you about moisture?',
    right: 'The indicator matching “wet”',
    wrong: 'The absence of bubbles',
    why: 'The wet/dry indicator reports moisture. A clear, bubble-free view does not show that the refrigerant is dry.',
  }),
});
