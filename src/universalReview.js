import { TRACE_BADGE } from './coolingTrace.js';
import { QUICK_ROUND_BANK } from './quickRound.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { PASS_MARK, PER_SECTION, SECTIONS, questionKey, scoreUniversal } from './universalExam.js';

const TOPICS = {
  'Type I': {
    small: ['Small appliances', 'Small appliances'],
    'small-recover': ['Small-appliance recovery', 'Recovery', 'Recovery equipment', 'Recovery targets'],
    'small-disposal': ['Safe disposal', 'Safe disposal'],
    'small-access': ['Service fittings', 'Service access', 'Preventing releases'],
    'small-safety': ['Flammable refrigerants', 'Flammable refrigerants', 'Heat hazards'],
  },
  'Type II': {
    'type2-class': ['Equipment types', 'Equipment scope'],
    'type2-recover': ['Recovery targets', 'Recovery', 'Recovery table'],
    'type2-leak': ['Leak-rate thresholds', 'Leak rules', 'Leak thresholds'],
    'type2-paper': ['Leak repair', 'Leak repair'],
    'type2-components': ['Refrigeration components', 'Components', 'Circuit components'],
    'type2-charge': ['Full charge and records', 'Charge records'],
    'type2-exceptions': ['Recovery exceptions', 'Leaks', 'Recovery exceptions'],
  },
  'Type III': {
    'type3-purge': ['Purge units', 'Purge units', 'Purge diagnosis', 'Leak direction', 'Leak clues', 'Leak detection'],
    'type3-recover': ['Chiller recovery', 'Recovery', 'Recovery units', 'Recovery sequence', 'Non-major repairs'],
    'type3-freeze': ['Freeze prevention', 'Freeze prevention', 'Charging'],
    'type3-warm': ['Safe leak testing', 'Leak testing'],
    'type3-oil': ['Oil service', 'Oil service'],
  },
};

const coreTopics = {
  'Rules & Certs': 'Certification rules',
  'PT & Math': 'Pressure and temperature',
  'Cycle & Gauges': 'Cooling cycle and gauges',
  'Ozone & ASHRAE': 'Ozone and safety classes',
  'Blends & Oils': 'Blends and oils',
  'Law & 3 R’s': 'Recovery and refrigerant rules',
  'Vacuum & Safety': 'Vacuum and safety',
  'Tanks & DOT': 'Recovery cylinders',
};

const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');

export function getUniversalReview(pools, attempt) {
  if (!attempt?.submitted || !pools) return null;
  const results = scoreUniversal(pools, attempt.answers);
  const tested = new Set(pools.flat().map(q => normalize(q.stem)));
  const rankedSections = results.map((result, i) => ({ ...result, i }))
    .sort((a, b) => Number(a.passed) - Number(b.passed) || a.correct - b.correct || a.i - b.i);

  for (const { name, i } of rankedSections) {
    const groups = new Map();
    for (const q of pools[i]) {
      const answer = attempt.answers[questionKey(i, q.id)];
      if (!answer || answer === q.opts[0]) continue; // Omission is not evidence of a misconception.
      const lessonId = name === 'Core' ? q.dom
        : Object.keys(TOPICS[name]).find(key => TOPICS[name][key].slice(1).includes(q.dom));
      if (lessonId) groups.set(lessonId, [...(groups.get(lessonId) ?? []), q]);
    }
    for (const [lessonId, missed] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
      if (name === 'Core') {
        const q = QUICK_ROUND_BANK.filter(item => item.dom === lessonId && !tested.has(normalize(item.stem)))
          .sort((a, b) => Number(!missed.some(m => m.chNum === a.chNum)) - Number(!missed.some(m => m.chNum === b.chNum)))[0];
        if (!q) continue;
        return {
          id: q.id, section: name, topic: coreTopics[lessonId] ?? lessonId, missed: missed.length,
          chapter: q.chNum, prompt: q.shortStem, opts: q.shortOpts, why: q.trap, source: q.source.url,
        };
      }
      const group = UNIVERSAL_LESSONS[name];
      const lesson = group.lessons.find(item => item.id === lessonId);
      if (!lesson || tested.has(normalize(lesson.prompt))) continue;
      return {
        id: lessonId, section: name, topic: TOPICS[name][lessonId][0], missed: missed.length,
        domain: group.domain, variant: lesson.variant, action: lesson.action, cue: lesson.learn,
        prompt: lesson.prompt, opts: lesson.options, why: lesson.reason, source: lesson.source,
      };
    }
  }
  return null;
}

export const BADGES_KEY = 'kelvin_universal_badges_v41';
export const BADGES = [
  ...SECTIONS.map((name, i) => ({ id: 'section-' + i, label: name + ' passed', note: PASS_MARK + '/' + PER_SECTION + ' or better in Universal practice.' })),
  { id: 'all-four', label: 'All four in one run', note: 'Passed all four Universal practice sections in one attempt.' },
  { id: TRACE_BADGE, label: 'Cooling loop', note: 'Traced all four parts of the cooling loop in order without a miss.' },
  { id: 'correction', label: 'Corrected a miss', note: 'Answered a fresh question on a missed topic correctly on the first try.' },
];

export function awardResults(badges, results) {
  const ids = results.flatMap((r, i) => r.passed ? ['section-' + i] : []);
  if (ids.length === SECTIONS.length) ids.push('all-four');
  return ids.reduce(earnBadge, badges);
}

export function earnBadge(badges, id) {
  return badges?.[id] === true ? badges : { ...badges, [id]: true };
}

export const REVIEW_LOG_KEY = 'kelvin_universal_review_v41';

export function recordFirstReview(log, seed, answer) {
  if (log && Object.hasOwn(log, seed)) return log;
  const recent = Object.fromEntries(Object.entries(log ?? {}).slice(-15));
  return { ...recent, [seed]: answer };
}
