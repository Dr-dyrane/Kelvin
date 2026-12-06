import { shuffleDet } from './examBank.js';

export const UNIVERSAL_KEY = 'kelvin_universal_exam_v41';
export const SECTIONS = ['Core', 'Type I', 'Type II', 'Type III'];
export const PER_SECTION = 25;
export const PASS_MARK = 18;
export const TOTAL = SECTIONS.length * PER_SECTION;

const usable = (question) => typeof question?.id === 'string' &&
  typeof question.stem === 'string' && Array.isArray(question.opts) &&
  question.opts.length === 4 && question.opts.every((option) => typeof option === 'string') &&
  new Set(question.opts).size === 4;

function poolFor(banks, name) {
  return [...new Map((banks[name] ?? []).filter(usable).map((q) => [q.id, q])).values()];
}

export function startUniversal(banks, seed) {
  const pools = SECTIONS.map((name) => poolFor(banks, name));
  if (pools.some((pool) => pool.length < PER_SECTION)) return null;
  return {
    seed,
    position: 0,
    ids: pools.map((pool, index) => shuffleDet(pool, 'universal:' + seed + ':' + index)
      .slice(0, PER_SECTION).map(({ item }) => item.id)),
    answers: {},
    flags: {},
    submitted: false,
  };
}

export const questionKey = (section, id) => section + ':' + id;

export function hydrateUniversal(banks, saved) {
  if (!saved || typeof saved.seed !== 'string' || !saved.seed ||
      !Array.isArray(saved.ids) || saved.ids.length !== SECTIONS.length) return null;
  const pools = SECTIONS.map((name, i) => {
    const savedIds = saved.ids[i];
    if (!Array.isArray(savedIds) || savedIds.length !== PER_SECTION || new Set(savedIds).size !== PER_SECTION) return null;
    const indexed = new Map(poolFor(banks, name).map((q) => [q.id, q]));
    const questions = savedIds.map((id) => indexed.get(id));
    return questions.every(Boolean) ? questions : null;
  });
  if (pools.some((pool) => !pool)) return null;
  const answers = {};
  const flags = {};
  pools.forEach((pool, i) => pool.forEach((q) => {
    const key = questionKey(i, q.id);
    if (q.opts.includes(saved.answers?.[key])) answers[key] = saved.answers[key];
    if (saved.flags?.[key] === true) flags[key] = true;
  }));
  return {
    attempt: {
      seed: saved.seed,
      position: Number.isInteger(saved.position) ? Math.max(0, Math.min(TOTAL - 1, saved.position)) : 0,
      ids: saved.ids,
      answers,
      flags,
      submitted: saved.submitted === true,
    },
    pools,
  };
}

export function scoreUniversal(pools, answers) {
  return pools.map((pool, i) => {
    const correct = pool.filter((q) => answers[questionKey(i, q.id)] === q.opts[0]).length;
    return { name: SECTIONS[i], correct, passed: correct >= PASS_MARK };
  });
}

const RESET = { display: '0', prior: null, op: null, fresh: true };
export { RESET as INITIAL_CALCULATOR };
const calcOps = {
  '+': (a, b) => a + b,
  '−': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
};

export function pressCalculator(state, key) {
  if (key === 'C') return RESET;
  if (/^[0-9.]$/.test(key)) {
    if (state.fresh || state.display === 'Error') {
      return { ...state, display: key === '.' ? '0.' : key, fresh: false };
    }
    if ((key === '.' && state.display.includes('.')) || state.display.length >= 12) return state;
    return { ...state, display: state.display === '0' && key !== '.' ? key : state.display + key };
  }
  if (key !== '=' && !Object.hasOwn(calcOps, key)) return state;
  if (state.display === 'Error') return RESET;
  const value = Number(state.display);
  const needsCalculation = state.op && (!state.fresh || key === '=');
  const result = needsCalculation ? calcOps[state.op](state.prior, value) : value;
  if (!Number.isFinite(result)) return { ...RESET, display: 'Error' };
  const rounded = Number(result.toPrecision(10));
  if (key === '=') return { ...RESET, display: String(rounded) };
  return { display: String(rounded), prior: rounded, op: key, fresh: true };
}
