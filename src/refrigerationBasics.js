// The walkthrough is based on printed pages 3–4 (Figures 1–4).
// These practice examples are original and separate from scored assessments.
export const BASICS_TITLE = 'Refrigeration basics';
export const BASICS_ENTRY = 'basics';
export const BASICS_CASE = Object.freeze({ pressure: '133.1', saturation: 45, pipe: 55 });

export const BASICS_STEPS = [
  {
    id: 'cycle', short: 'Cycle', title: 'Where does the heat go?',
    note: 'The indoor coil picks up room heat. The outdoor coil releases it. Tap a part to follow the loop.',
    stem: 'The outdoor coil is giving off heat. Where did the refrigerant pick up heat from the room?',
    choices: ['At the indoor coil', 'At the compressor', 'At the metering device'], answer: 0,
    clue: 'The indoor coil is the evaporator. It absorbs room heat as the refrigerant boils. The outdoor coil, the condenser, releases heat.',
  },
  {
    id: 'chart', short: 'P/T', title: 'What does the pressure tell you?',
    note: `An R‑32 gauge reads ${BASICS_CASE.pressure} psig. Find that pressure in the R‑32 column, then read left for the boiling temperature.`,
    stem: 'In another R‑32 example, the refrigerant is boiling at 40°F. If its pressure goes up, what happens to its saturation temperature?',
    choices: ['It stays at 40°F', 'It goes up', 'It goes down'], answer: 1,
    clue: 'For the same refrigerant at saturation, higher pressure means a higher boiling temperature. Pick the right refrigerant column first.',
  },
  {
    id: 'gauges', short: 'Gauges', title: 'What does the clamp tell you?',
    note: `The gauge measures pressure. The chart gives ${BASICS_CASE.saturation}°F at saturation. The clamp measures the actual pipe: ${BASICS_CASE.pipe}°F here.`,
    stem: 'On a different suction line, the chart gives 40°F and the clamp reads 52°F. What’s the superheat?',
    choices: ['40°F', '52°F', '12°F'], answer: 2,
    clue: 'Superheat is how much warmer the vapor is than its saturation temperature: 52°F − 40°F = 12°F.',
  },
];

export const isBasicsEntry = search => new URLSearchParams(search).get(BASICS_ENTRY) === '1';
export function stripBasicsEntry(url) {
  const cleaned = new URL(url);
  cleaned.searchParams.delete(BASICS_ENTRY);
  return cleaned.pathname + cleaned.search + cleaned.hash;
}
