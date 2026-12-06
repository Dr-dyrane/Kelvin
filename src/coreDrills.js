import { CORE_CASES } from './corePracticeCases.js';
import { EXAM_BANK, shuffleDet } from './examBank.js';

export const CORE_DRILLS = [...CORE_CASES, ...EXAM_BANK];

export function corePracticePool(domain, missedIds = []) {
  if (domain === 'New Core cases') return CORE_CASES;
  if (domain === 'Focus') {
    const missed = CORE_DRILLS.filter((question) => missedIds.includes(question.id));
    return missed.length ? missed : CORE_DRILLS.filter((question) => question.dom === 'PT & Math');
  }
  return domain === 'All' ? CORE_DRILLS : CORE_DRILLS.filter((question) => question.dom === domain);
}

export function findCoreDrillLaunch(id) {
  const question = CORE_DRILLS.find((item) => item.id === id);
  if (!question) return null;
  return { domain: question.dom, index: corePracticePool(question.dom).findIndex((item) => item.id === id) };
}

export function searchCoreDrills(query) {
  const term = query.trim().toLowerCase();
  return CORE_DRILLS.filter(({ stem, dom }) => !term || `${stem} ${dom}`.toLowerCase().includes(term))
    .map(({ id, dom, stem }) => ({ kind: 'q', id, dom, badge: dom, title: stem }));
}

export function answeredIncorrectCoreIds(pool, answers, seed) {
  return pool.filter(({ id, opts }) => {
    const picked = answers[id];
    return Number.isInteger(picked) && shuffleDet(opts, `${id}_${seed}`)[picked]?.ok === false;
  }).map(({ id }) => id);
}
