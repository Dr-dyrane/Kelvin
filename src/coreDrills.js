import { CORE_CASES } from './corePracticeCases.js';
import { EXAM_BANK, shuffleDet } from './examBank.js';

export const CORE_DRILLS = [...CORE_CASES, ...EXAM_BANK];

export function corePracticePool(domain, missedIds = []) {
  if (domain === 'New Core cases') return CORE_CASES;
  if (domain === 'Focus') {
    const missed = CORE_DRILLS.filter((question) => missedIds.includes(question.id));
    return missed;
  }
  return domain === 'All' ? CORE_DRILLS : CORE_DRILLS.filter((question) => question.dom === domain);
}

export function findCoreDrillLaunch(id) {
  const question = CORE_DRILLS.find((item) => item.id === id);
  if (!question) return null;
  return { domain: question.dom, index: corePracticePool(question.dom).findIndex((item) => item.id === id) };
}

// Learners know the topic from the lesson, not the sentence the drill starts with.
const CORE_SEARCH_TOPICS = {
  'core-case-30': ['gauge to absolute', 'psig to psia', 'local atmospheric pressure'],
  'core-case-31': ['specific heat', 'equal heat input', 'sensible heat'],
  'core-case-32': ['natural convection', 'thermal radiation', 'heat transfer modes'],
  'core-case-33': ['latent heat of fusion', 'freezing water', 'freezing releases heat'],
  'core-case-34': ['temperature difference', 'superheat units', 'celsius to fahrenheit'],
  'core-case-35': ['vacuum units', 'millimeters to microns', 'absolute vacuum'],
  'core-case-36': ['latent heat of fusion', 'sensible and latent heat', 'warm and melt ice'],
  'core-case-37': ['gauge and clamp', 'superheat measurement point', 'suction pressure drop'],
  'core-case-38': ['latent heat of vaporization', 'boiling water', 'heat input rate'],
  'core-case-39': ['specific heat', 'heat capacity', 'air versus water'],
  'core-case-40': ['heat rejection', 'condenser heat', 'compressor work'],
  'core-case-41': ['gauge zero', 'negative gauge pressure', 'psia to psig'],
  'core-case-42': ['saturation pressure', 'amount of liquid', 'liquid vapor equilibrium'],
  'core-case-43': ['gas law', 'fixed volume', 'constant volume', 'absolute temperature', 'pressure law'],
  'core-case-44': ['sensible and latent cooling', 'coil dehumidification', 'moisture removal'],
  'core-case-64': ['vapor pump', 'compressor suction'],
  'core-case-65': ['scroll compressor', 'screw compressor', 'compressor rotors'],
  'core-case-66': ['fixed orifice', 'metering device', 'fixed bore'],
  'core-case-67': ['heat intensity', 'temperature vs heat'],
  'core-case-68': ['cubic feet', 'volume vs pressure'],
  'core-case-45': ['cooling capacity over time', 'btu per hour vs btu', 'heat removed over time'],
};

export function searchCoreDrills(query) {
  const term = query.trim().toLowerCase();
  const direct = ({ stem, dom }) => !term || `${stem} ${dom}`.toLowerCase().includes(term);
  const exact = CORE_DRILLS.filter(direct);
  const related = term ? CORE_DRILLS.filter(q => !direct(q) && CORE_SEARCH_TOPICS[q.id]?.some(topic => topic.includes(term))) : [];
  return [...exact, ...related].map(({ id, dom, stem }) => ({ kind: 'q', id, dom, badge: dom, title: stem }));
}

export function answeredIncorrectCoreIds(pool, answers, seed) {
  return pool.filter(({ id, opts }) => {
    const picked = answers[id];
    return Number.isInteger(picked) && shuffleDet(opts, `${id}_${seed}`)[picked]?.ok === false;
  }).map(({ id }) => id);
}
