import { lastHeatPage, restoreHeatPage } from './heatLearning.js';
import { restoreCoolingCheckpoint } from './coolingPrediction.js';
import { TP_ROWS } from './studyPtRows.js';

// The walkthrough is based on printed pages 3–4 (Figures 1–4).
// These practice examples are original and separate from scored assessments.
export const BASICS_TITLE = 'Refrigeration basics';
export const BASICS_ENTRY = 'basics';
const BASICS_SATURATION = 45;
const isStudyChartRow = temp => TP_ROWS.some(([row]) => row === temp);
export const BASICS_CASE = Object.freeze({
  pressure: TP_ROWS.find(([temp]) => temp === BASICS_SATURATION)[3],
  saturation: BASICS_SATURATION,
  pipe: 55,
});

export const BASICS_STEPS = [
  {
    id: 'cycle', short: 'Cycle', title: 'Where does the heat go?',
    note: 'The indoor coil picks up room heat. The outdoor coil releases it. Follow the loop to see each part.',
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

export const BASICS_PROGRESS_KEY = 'kelvin_basics_route_v1';
const check = (stem, choices, answer, clue) => ({ stem, choices, answer, clue });
const [heat, chart, gauges] = BASICS_STEPS;

export function basicsLookup(temperature, options) {
  const pressure = TP_ROWS.find(([temp]) => temp === temperature)[3];
  return {
    ...check(`An R‑32 gauge reads ${pressure} psig. What saturation temperature does the table give?`,
      options.map(temp => temp + '°F'), options.indexOf(temperature),
      `In the R‑32 column, ${pressure} psig lines up with ${temperature}°F.`),
    lookup: { options, pressure },
  };
}

export const basicsRecallId = topic => 'basics-' + topic;
export const firstBasicsMiss = answers => BASICS_ROUTE.find(({ id }) => answers[id] === false);

export const BASICS_ROUTE = Object.freeze([
  {
    ...heat, short: 'Follow the heat', identity: 'cycle', page: '3',
    learnNote: 'An AC moves heat out of your room. Tap “Follow the loop” to see how.',
    note: 'The indoor coil (evaporator) picks up heat as refrigerant boils. The outdoor coil (condenser) lets heat out as it condenses.',
    retry: check('The coil behind a running fridge feels warm. Where is heat leaving the refrigerant?',
      ['At the coil behind the fridge', 'At the coil inside the fridge'], 0,
      'The back coil is the condenser. It releases heat picked up by the evaporator inside.'),
  },
  {
    id: 'sides', short: 'Find high and low', identity: 'pressure', page: '3', title: 'Where does pressure change?',
    learnNote: 'The compressor is the vapor pump. The metering device is where pressure drops. Find both on the loop.',
    note: 'The compressor raises vapor pressure. The metering device drops liquid pressure; some liquid flashes into vapor. These two parts divide the high and low sides.',
    ...check('You follow the liquid line from the condenser. Which part is next to drop the pressure?',
      ['Evaporator', 'Compressor', 'Metering device'], 2,
      'The metering device is the high-to-low dividing point. The compressor is the low-to-high dividing point.'),
    retry: check('The refrigerant leaves the indoor coil as low-pressure vapor. Which part raises its pressure?',
      ['Compressor', 'Metering device'], 0, 'The compressor squeezes the vapor and sends it to the high side.'),
  },
  {
    ...chart, short: 'Read the chart', identity: 'ptTable', page: '3–4',
    learnNote: 'Find R‑32 first. Match the gauge pressure, then read left to find the boiling temperature.',
    note: 'At saturation, liquid and vapor coexist. For R‑32, find 133.1 psig in its column, then read across to 45°F.',
    ...basicsLookup(50, [45, 50, 40]),
    retry: basicsLookup(40, [40, 45, 50]),
  },
  {
    id: 'tools', short: 'Know the gauges', identity: 'pressure', page: '4', title: 'What does each tool read?',
    learnNote: 'A pressure reading and a pipe temperature answer different questions.',
    note: 'Blue reads the low side in psig or vacuum in in. Hg. Red reads high-side pressure. Yellow connects service equipment. The clamp measures pipe temperature.',
    ...check('You need the actual suction pipe temperature. Which tool gives it directly?',
      ['Blue pressure gauge', 'Red pressure gauge', 'Pipe clamp thermometer'], 2,
      'A clamp reads the pipe directly. Pressure helps you look up a saturation temperature instead.'),
    retry: check('Which gauge reads both low-side pressure and vacuum?',
      ['Red high-side gauge', 'Blue compound gauge'], 1, 'The blue compound gauge reads low-side pressure in psig and vacuum in inches of mercury.'),
  },
  {
    ...gauges, id: 'gauges', short: 'Work out superheat', identity: 'pt', page: '4', title: 'How much warmer is the vapor?',
    learnNote: 'How much warmer is the vapor pipe than the chart temperature? That difference is superheat.',
    note: 'Superheat is how much warmer the suction vapor is than its saturation temperature. Subtract the chart temperature from the actual pipe temperature.',
    retry: check('The vapor pipe is 54°F and the chart gives 46°F. What’s the superheat?',
      ['8°F', '46°F', '54°F'], 0, 'Subtract the saturation reference from the measured vapor temperature: 54°F − 46°F = 8°F.'),
  },
  {
    id: 'units', short: 'Use the right units', identity: 'vacuum', page: '4', title: 'Are you recovering or drying?',
    learnNote: 'Ask what you’re taking out: refrigerant, or the air and moisture left behind.',
    note: 'Recovery removes refrigerant. Deep evacuation with a vacuum pump removes air and moisture. The word “evacuation” can mean either in a question, so look for the job and its units.',
    ...check('A question asks for the vacuum-pump reading during deep dehydration. Which unit belongs there?',
      ['psig', 'Microns', 'Degrees Fahrenheit'], 1,
      'Use microns for deep vacuum. Recovery targets may be listed in psig, inches of Hg, or millimeters of Hg.'),
    retry: check('A recovery requirement lists a target in inches of mercury. Is that automatically a deep-vacuum drying target?',
      ['Yes, all evacuation targets are the same', 'No, identify which job the question describes'], 1,
      'Recovery and deep-vacuum drying are different jobs. A micron gauge measures the deep vacuum during drying.'),
  },
]);

// Each topic still owns one check. These are consecutive teaching pages, not scored steps.
export const BASICS_FOCUS = Object.freeze({
  sides: { title: 'Why pressure rises', next: 'Next: Why pressure rises', subject: 'gas' },
  chart: { title: 'Why the boiling point moves', next: 'Next: Why it boils sooner', subject: 'pressure' },
  tools: { title: 'What does zero on a gauge mean?', next: 'Next: What gauge zero means', subject: 'scales' },
  gauges: { title: 'How much cooler is the liquid?', next: 'Next: Work out subcooling' },
  units: { title: 'Which gauge reads deep vacuum?', next: 'Next: Read deep vacuum', subject: 'vacuum' },
});

export const EMPTY_BASICS_PROGRESS = Object.freeze({ phase: 'overview', index: 0, heatPage: 0, focusPage: 0, chartRow: BASICS_SATURATION, coolingCheckpoint: null, answers: {}, picks: {}, reviewPicks: {}, review: false, attempt: null, completed: false });

export function restoreBasicsProgress(raw) {
  if (!raw || typeof raw !== 'object') return EMPTY_BASICS_PROGRESS;
  const answers = Object.fromEntries(BASICS_ROUTE.flatMap(({ id }) =>
    typeof raw.answers?.[id] === 'boolean' ? [[id, raw.answers[id]]] : []));
  const completed = Object.keys(answers).length === BASICS_ROUTE.length && raw.completed === true;
  const phase = raw.phase === 'result' && completed ? 'result' : ['learn', 'check'].includes(raw.phase) ? raw.phase : 'overview';
  const index = Number.isInteger(raw.index) && BASICS_ROUTE[raw.index] ? raw.index : 0;
  const review = completed && raw.review === true && (phase === 'learn' || phase === 'check');
  const item = review ? BASICS_ROUTE[index].retry : BASICS_ROUTE[index];
  const attempt = (phase === 'check' || phase === 'learn') && Number.isInteger(raw.attempt) && item.choices[raw.attempt] != null ? raw.attempt : null;
  const picks = Object.fromEntries(BASICS_ROUTE.flatMap(({ id, choices }) =>
    Number.isInteger(raw.picks?.[id]) && choices[raw.picks[id]] != null ? [[id, raw.picks[id]]] : []));
  // Old drafts only retained the current choice. Preserve it without guessing earlier choices.
  if (!review && attempt !== null) picks[BASICS_ROUTE[index].id] = attempt;
  const reviewPicks = review ? Object.fromEntries(BASICS_ROUTE.flatMap(({ id, retry }) =>
    Number.isInteger(raw.reviewPicks?.[id]) && retry.choices[raw.reviewPicks[id]] != null ? [[id, raw.reviewPicks[id]]] : [])) : {};
  if (review && attempt !== null) reviewPicks[BASICS_ROUTE[index].id] = attempt;
  const heatPage = raw.heatPage === undefined && phase === 'check' && index === 0 ? lastHeatPage : restoreHeatPage(raw.heatPage);
  const focusPage = BASICS_FOCUS[BASICS_ROUTE[index].id] &&
    (raw.focusPage === 1 || (raw.focusPage === undefined && phase === 'check')) ? 1 : 0;
  const chartRow = isStudyChartRow(raw.chartRow) ? raw.chartRow : BASICS_SATURATION;
  return { phase, index, heatPage, focusPage, chartRow, coolingCheckpoint: restoreCoolingCheckpoint(raw.coolingCheckpoint), answers, picks, reviewPicks, review, attempt, completed };
}

export function basicsIsPrimary(progress, doneCount, resumed) {
  return !progress.completed && doneCount === 0 && !resumed;
}

export function nextBasicsIndex({ index, answers, review }) {
  if (review) return null;
  for (let offset = 1; offset < BASICS_ROUTE.length; offset++) {
    const next = (index + offset) % BASICS_ROUTE.length;
    if (!Object.hasOwn(answers, BASICS_ROUTE[next].id)) return next;
  }
  return null;
}

export function advanceBasics(progress, action) {
  const { phase, index, answers, review, attempt } = progress;
  const topic = BASICS_ROUTE[index];
  const item = review ? topic.retry : topic;
  const heatPage = restoreHeatPage(progress.heatPage);
  if (action.type === 'heat' && phase === 'learn' && topic.id === 'cycle' && Number.isInteger(action.page)
      && action.page >= 0 && action.page <= lastHeatPage && action.page !== heatPage) return { ...progress, heatPage: action.page };
  if (action.type === 'coolingCheckpoint' && phase === 'learn' && topic.id === 'cycle' && heatPage === 0 && !review) {
    const coolingCheckpoint = restoreCoolingCheckpoint(action.value);
    if (coolingCheckpoint) return { ...progress, coolingCheckpoint };
  }
  if (action.type === 'chartRow' && phase === 'learn' && topic.id === 'chart' && isStudyChartRow(action.temp) && action.temp !== progress.chartRow) {
    return { ...progress, chartRow: action.temp };
  }
  if (action.type === 'focus' && phase === 'learn' && BASICS_FOCUS[topic.id] && progress.focusPage !== 1) {
    return { ...progress, focusPage: 1 };
  }
  if (action.type === 'start' && phase === 'overview') return { ...progress, phase: 'learn', attempt: progress.picks?.[topic.id] ?? null };
  if (action.type === 'jump' && ['overview', 'learn', 'check'].includes(phase)) {
    const destination = BASICS_ROUTE.findIndex(({ id }) => id === action.id);
    if (destination < 0) return progress;
    const picks = review ? progress.reviewPicks : progress.picks;
    return { ...progress, phase: 'learn', index: destination, focusPage: 0, heatPage: destination === 0 ? 0 : heatPage, attempt: picks?.[action.id] ?? null };
  }
  if (action.type === 'review' && phase === 'result' && Object.hasOwn(answers, action.id)) {
    return { ...progress, phase: 'learn', index: BASICS_ROUTE.findIndex(step => step.id === action.id), heatPage: 0, focusPage: 0, review: true, reviewPicks: {}, attempt: null };
  }
  if (action.type === 'try' && phase === 'learn') return { ...progress, phase: 'check', focusPage: BASICS_FOCUS[topic.id] ? 1 : 0 };
  if (action.type === 'pick' && phase === 'check' && attempt === null && Number.isInteger(action.index) && item.choices[action.index] != null) {
    return { ...progress, attempt: action.index,
      reviewPicks: review ? { ...progress.reviewPicks, [topic.id]: action.index } : progress.reviewPicks,
      picks: review ? progress.picks : { ...progress.picks, [topic.id]: action.index },
      answers: { ...answers, [topic.id]: action.index === item.answer } };
  }
  if (action.type === 'next' && phase === 'check' && attempt !== null) {
    const next = nextBasicsIndex(progress);
    if (next === null) return { ...progress, phase: 'result', focusPage: 0, completed: true, review: false, reviewPicks: {}, attempt: null };
    return { ...progress, phase: 'learn', index: next, focusPage: 0, attempt: progress.picks?.[BASICS_ROUTE[next].id] ?? null };
  }
  if (action.type === 'back') {
    if (phase === 'check') return { ...progress, phase: 'learn' };
    if (phase === 'learn' && topic.id === 'cycle' && heatPage > 0) return { ...progress, heatPage: heatPage - 1 };
    if (phase === 'learn' && BASICS_FOCUS[topic.id] && progress.focusPage === 1) return { ...progress, focusPage: 0 };
    if (phase === 'learn' && review) return { ...progress, phase: 'result', review: false, reviewPicks: {}, attempt: null };
    if (phase === 'learn' && index > 0) {
      return { ...progress, index: index - 1, focusPage: 0, attempt: progress.picks?.[BASICS_ROUTE[index - 1].id] ?? null };
    }
    if (phase === 'learn') return { ...progress, phase: 'overview', attempt: null };
  }
  return progress;
}
