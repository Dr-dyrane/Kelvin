import { QUICK_COPY } from './quickRoundCopy.js';
import { CORE_CASES } from './corePracticeCases.js';
import { EXAM_BANK, shuffleDet } from './examBank.js';

export const QUICK_ROUND_KEY = 'kelvin_quick_round_v41';
export const ROUND_SIZE = 3;
const HISTORY_LIMIT = 60;
const validQ = q => q?.id && q.dom && Array.isArray(q.opts) && q.opts.length === 4 && new Set(q.opts).size === 4;

// The shorter, already sourced Core practice items fit the compact sheet.
// No changes to either proctored bank or its scoring.
export const QUICK_ROUND_BANK = CORE_CASES.flatMap(q => {
  const compact = QUICK_COPY[Number(q.id.replace('core-case-', ''))];
  if (!compact || !validQ(q) || q.stem.length > 170 || q.opts.some(answer => answer.length > 95)) return [];
  const [shortStem, shortOpts] = compact;
  return [{ ...q, shortStem, shortOpts }];
});
export const QUICK_LOOKUP = new Map(QUICK_ROUND_BANK.map(q => [q.id, q]));
const allCore = new Map([...CORE_CASES, ...EXAM_BANK].map(q => [q.id, q]));

export function restoreRoundState(value) {
  const history = Array.isArray(value?.history)
    ? value.history.filter(e => QUICK_LOOKUP.has(e?.id) && typeof e.correct === 'boolean').slice(-HISTORY_LIMIT) : [];
  const previous = Array.isArray(value?.previous)
    ? value.previous.filter(id => QUICK_LOOKUP.has(id)).slice(-ROUND_SIZE) : [];
  const retries = Object.fromEntries(Object.entries(value?.retries ?? {}).filter(([id, right]) =>
    QUICK_LOOKUP.has(id) && typeof right === 'boolean'));
  const attempt = value?.attempt;
  const ids = Array.isArray(attempt?.ids) ? attempt.ids : [];
  if (ids.length !== ROUND_SIZE || new Set(ids).size !== ROUND_SIZE ||
      !ids.every(id => QUICK_LOOKUP.has(id)) || typeof attempt.seed !== 'string') {
    return { history, previous, retries, attempt: null };
  }
  const selected = Array.isArray(attempt.selected) ? attempt.selected : [];
  const picks = [];
  for (let i = 0; i < ids.length; i++) {
    if (!QUICK_LOOKUP.get(ids[i]).opts.includes(selected[i])) break;
    picks.push(selected[i]);
  }
  const step = Math.min(picks.length, Math.max(0, Number.isInteger(attempt.step) ? attempt.step : 0));
  return { history, previous, retries, attempt: { ids, seed: attempt.seed, selected: picks, step } };
}

export function startQuickRound(state, missedIds, seed, { afterFirstLesson = false, daily } = {}) {
  const { history, previous } = state;
  const lastSeen = new Map();
  const recentConcern = new Map();
  history.forEach(({ id, correct }, i) => {
    const question = QUICK_LOOKUP.get(id);
    if (!question) return;
    lastSeen.set(id, i);
    recentConcern.set(question.dom, !correct);
  });
  const knownMisses = new Set(missedIds);
  const flagged = new Set([...recentConcern].filter(([, needsWork]) => needsWork).map(([dom]) => dom));
  for (const id of knownMisses) {
    const q = allCore.get(id);
    if (q && recentConcern.get(q.dom) !== false) flagged.add(q.dom);
  }
  const excluded = new Set(previous);
  const bank = shuffleDet(QUICK_ROUND_BANK, 'quick:' + seed).map(({ item }) => item);
  const chosen = [];
  const usedTopics = new Set();
  const candidates = bank
    .filter(q => !excluded.has(q.id))
    .sort((a, b) => (lastSeen.get(a.id) ?? -1) - (lastSeen.get(b.id) ?? -1));
  const select = q => { chosen.push(q.id); usedTopics.add(q.dom); };

  if (daily) {
    // Prefer a new example from the exact missed chapter, then a due
    // chapter, then refrigeration fundamentals or the next lesson.
    const selectChapter = (chapter) => {
      if (!chapter || chosen.length >= ROUND_SIZE) return;
      const pool = candidates.filter(q => q.chNum === chapter && !chosen.includes(q.id));
      const question = pool.find(q => !knownMisses.has(q.id)) ?? pool[0];
      if (question) select(question);
    };
    const missedChapters = [...new Set(Array.from(knownMisses, id => allCore.get(id)?.chNum).filter(Boolean))];
    for (const chapter of missedChapters.slice(0, 2)) selectChapter(chapter);
    selectChapter(daily.dueChapter);
    for (const chapter of (daily.basics ? [5, 6, 7] : [daily.nextChapter, 5, 6, 7])) {
      selectChapter(chapter);
    }
    for (const q of candidates) {
      if (chosen.length >= ROUND_SIZE) break;
      if (!chosen.includes(q.id)) select(q);
    }
    return { ...state, attempt: { ids: chosen, seed, selected: [], step: 0 } };
  }

  // An untouched round reached from the first lesson opens on its actual
  // skill, then previews two accessible Core topics. Keep all other entries
  // and saved attempts on the normal adaptive path.
  if (afterFirstLesson && !history.length && !previous.length && !state.attempt && !knownMisses.size) {
    const first = QUICK_LOOKUP.get('core-case-2');
    const beginnerIds = new Set(['core-case-5', 'core-case-7', 'core-case-8', 'core-case-9', 'core-case-17', 'core-case-24']);
    select(first);
    for (const q of candidates) {
      if (chosen.length >= ROUND_SIZE) break;
      if (beginnerIds.has(q.id) && !usedTopics.has(q.dom)) select(q);
    }
    return { ...state, attempt: { ids: chosen, seed, selected: [], step: 0 } };
  }

  // Up to two missed topics, always with another topic in the mix. When a
  // fresh example is available, don't simply repeat the missed question.
  for (const domain of flagged) {
    if (chosen.length >= ROUND_SIZE - 1) break;
    const pool = candidates.filter(q => q.dom === domain);
    const candidate = pool.find(q => !knownMisses.has(q.id)) ?? pool[0];
    if (candidate) select(candidate);
  }
  for (const q of candidates) {
    if (chosen.length >= ROUND_SIZE) break;
    if (!usedTopics.has(q.dom)) select(q);
  }

  return { ...state, attempt: { ids: chosen, seed, selected: [], step: 0 } };
}

export function answerRound(state, choice) {
  const attempt = state.attempt;
  const id = attempt?.ids[attempt.step];
  const q = QUICK_LOOKUP.get(id);
  if (!q || attempt.selected.length !== attempt.step || !q.opts.includes(choice)) return state;
  const selected = [...attempt.selected, choice];
  const history = [...state.history, { id, correct: choice === q.opts[0] }].slice(-HISTORY_LIMIT);
  return { ...state, history, attempt: { ...attempt, selected } };
}

export function previousRoundQuestion(state) {
  const attempt = state.attempt;
  if (!attempt || attempt.step === 0 || attempt.step >= ROUND_SIZE) return state;
  return { ...state, attempt: { ...attempt, step: attempt.step - 1 } };
}

export function advanceRound(state) {
  const attempt = state.attempt;
  if (!attempt || attempt.step >= attempt.selected.length) return state;
  const step = attempt.step + 1;
  return {
    ...state,
    previous: step === ROUND_SIZE ? attempt.ids : state.previous,
    attempt: { ...attempt, step },
  };
}

// A repeated attempt at a follow-up isn't a fresh example, even after a reload.
export function recordQuickRetry(state, id, correct) {
  if (!QUICK_LOOKUP.has(id) || typeof correct !== 'boolean' || Object.hasOwn(state.retries ?? {}, id)) return state;
  return { ...state, retries: { ...state.retries, [id]: correct } };
}
