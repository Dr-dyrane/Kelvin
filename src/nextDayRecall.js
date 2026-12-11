import { localDay } from './dailyPractice.js';
import { recallCasesFor, recallSection } from './recallCases.js';

export const NEXT_DAY_RECALL_KEY = 'kelvin_next_day_recall_v1';

const dayAt = at => localDay(new Date(at));
const timeOK = value => Number.isSafeInteger(value) && value > 0 && value <= 8640000000000000;
const recordOK = (id, record) => {
  const size = recallCasesFor(id)?.length;
  return Boolean(size && record && timeOK(record.at) && typeof record.day === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(record.day) && Number.isInteger(record.used)
    && record.used >= 0 && record.used <= size && typeof record.remembered === 'boolean'
    && (!record.remembered || record.used > 0));
};

export function restoreRecall(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id, record]) => recordOK(id, record))
    .map(([id, { at, day, used, remembered }]) => [id, { at, day, used, remembered }]));
}

export function recordRecallMiss(value, id, at) {
  if (!recallCasesFor(id) || !timeOK(at)) return value;
  const previous = value[id];
  if (previous && at < previous.at) return value;
  return { ...value, [id]: { at, day: dayAt(at), used: previous?.used ?? 0, remembered:false } };
}

function eligible(id, record, at) {
  return !record.remembered && record.at < at && record.day < dayAt(at)
    && record.used < recallCasesFor(id).length;
}

export function dueRecallItems(value, at, section) {
  return Object.entries(value).filter(([id, record]) => (!section || recallSection(id) === section) && eligible(id, record, at))
    .sort(([a,x],[b,y]) => x.at - y.at || a.localeCompare(b))
    .map(([id, record]) => ({ id, variant: record.used }));
}

export function dueRecall(value, at, section) {
  return dueRecallItems(value, at, section)[0] ?? null;
}

export function latestRemembered(value, section) {
  return Object.entries(value).filter(([id, record]) => record.remembered && (!section || recallSection(id) === section))
    .sort(([,a],[,b]) => b.at - a.at)[0]?.[0] ?? null;
}

export function recordRecallAnswer(value, {id, variant}, correct, at) {
  const record = value[id];
  if (!record || typeof correct !== 'boolean' || !timeOK(at)
    || !eligible(id, record, at) || variant !== record.used) return value;
  return { ...value, [id]: { at, day:dayAt(at), used:variant + 1, remembered:correct } };
}
