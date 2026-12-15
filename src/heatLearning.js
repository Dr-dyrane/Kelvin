export const HEAT_LEARNING = Object.freeze([
  { id: 'loop', title: 'Where does the heat go?', short: 'Follow the heat', next: 'Next: What heat changes' },
  { id: 'change', title: 'Heat can change two things', short: 'Warm or melt the ice', next: 'Next: Work out the heat' },
  { id: 'math', title: 'How much heat moved?', short: 'Work out the heat', next: 'Next: Cooling capacity' },
  { id: 'capacity', title: 'What does a ton of cooling mean?', short: 'Cooling capacity' },
]);

export const lastHeatPage = HEAT_LEARNING.length - 1;
export const restoreHeatPage = value => Number.isInteger(value) && HEAT_LEARNING[value] ? value : 0;
