import { CORE_DRILLS } from './coreDrills.js';
import { validAssessmentEvidence } from './examReadiness.js';
import { NEXT_DAY_RECALL_KEY, restoreRecall } from './nextDayRecall.js';
import { PRACTICE_DAYS_KEY } from './dailyPractice.js';
import { QUICK_ROUND_KEY, restoreRoundState } from './quickRound.js';
import { BASICS_PROGRESS_KEY, restoreBasicsProgress } from './refrigerationBasics.js';
import { BADGES_KEY, REVIEW_LOG_KEY } from './universalReview.js';
import { UNIVERSAL_KEY } from './universalExam.js';
import { TYPE_LESSON_DRAFT_KEY, TYPE_LESSON_DRAFTS_KEY } from './typeLessonDraft.js';

export const PROFILE_KEY = 'kelvin_study_profile_v1';
export const SCORES_KEY = 'kelvin_study_scores_v1';
const SCORE_TYPES = { quick:3, core:25, universal:100 };
function validScore(entry) {
  return plain(entry) && typeof entry.id === 'string' && entry.id.length <= 150
    && Object.hasOwn(SCORE_TYPES,entry.kind) && Number.isInteger(entry.score)
    && entry.score >= 0 && entry.score <= SCORE_TYPES[entry.kind] && Number.isSafeInteger(entry.at) && entry.at >= 0 && entry.at <= 8640000000000000
    && (entry.evidence === undefined || validAssessmentEvidence(entry.kind, entry.score, entry.evidence));
}
export function addStudyScore(history, entry) {
  if (!validScore(entry) || history.some(item => item.id === entry.id && item.kind === entry.kind)) return history;
  return [entry, ...history].slice(0, 30);
}
const drillIds = new Set(CORE_DRILLS.map(q => q.id));

export function actionableReview(dueLessons, missed, memory = []) {
  const questions = [...new Set(Array.isArray(missed) ? missed.filter(id => drillIds.has(id)) : [])];
  // A Quick Round miss can be both a drill retry and a later memory check.
  const unique = new Set([...questions, ...memory.map(item => item.id)]);
  return { lessons: dueLessons, questions, memory, total: dueLessons.length + unique.size };
}

// Only portable, stable study records go in a file, never push credentials,
// an active proctored attempt, or unrelated site storage.
const types = {
  kelvin_mastery_v41: simpleRecords,
  kelvin_lesson_drafts_v41: value => simpleRecords(value) && Object.values(value).every(record =>
    (record.step === undefined || (Number.isInteger(record.step) && record.step >= 0 && record.step <= 3))),
  kelvin_type_lessons_v41: plain,
  [TYPE_LESSON_DRAFT_KEY]: plain,
  [TYPE_LESSON_DRAFTS_KEY]: plain,
  kelvin_type_practice_v41: value => plain(value) && Object.keys(value).length <= 1500 && Object.values(value).every(index => Number.isInteger(index) && index >= 0 && index < 4),
  [BADGES_KEY]: plain,
  [REVIEW_LOG_KEY]: plain,
  [BASICS_PROGRESS_KEY]: plain,
  kelvin_saved_v41: ids,
  kelvin_missed_v41: value => ids(value, 1500),
  kelvin_best_proc_v41: value => Number.isInteger(value) && value >= 0 && value <= 25,
  [QUICK_ROUND_KEY]: plain,
  [NEXT_DAY_RECALL_KEY]: plain,
  [PRACTICE_DAYS_KEY]: value => Array.isArray(value) && value.length <= 30
    && value.every(day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)),
  [SCORES_KEY]: value => Array.isArray(value) && value.length <= 30 && value.every(validScore),
  kelvin_mute_v41: value => typeof value === 'boolean',
  kelvin_theme_base_v1: value => ['auto','light','dark'].includes(value),
  kelvin_theme_v41: value => ['auto','light','dark','tinted'].includes(value),
  kelvin_lens_v41: value => ['simple','exam'].includes(value),
  [PROFILE_KEY]: value => plain(value) && typeof value.name === 'string' && value.name.length <= 40
    && typeof value.examDate === 'string' && /^(?:\d{4}-\d{2}-\d{2})?$/.test(value.examDate),
};
function plain(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function simpleRecords(value) {
  return plain(value) && Object.values(value).every(record => plain(record)
    && Object.values(record).every(field => field === null || ['string','number','boolean'].includes(typeof field)));
}
function ids(value, limit = 250) { return Array.isArray(value) && value.length <= limit && value.every(v => typeof v === 'string' && v.length <= 100); }

function safeTree(value, depth = 0, rootLimit = 300) {
  if (depth > 9) return false;
  const limit = depth === 0 ? rootLimit : 300;
  if (Array.isArray(value)) return value.length <= limit && value.every(item => safeTree(item, depth + 1));
  if (plain(value)) {
    const pairs = Object.entries(value);
    return pairs.length <= limit && pairs.every(([key, item]) => !['__proto__','constructor','prototype'].includes(key) && key.length <= 120 && safeTree(item, depth + 1));
  }
  return value === null || typeof value === 'boolean' || Number.isFinite(value) || (typeof value === 'string' && value.length <= 2048);
}
const safeStudyRecord = (key, value) => safeTree(value, 0, ['kelvin_type_practice_v41', 'kelvin_missed_v41'].includes(key) ? 1500 : 300);
export function inspectStudyBackup(text) {
  if (typeof text !== 'string' || text.length > 350000) throw new Error('That file is too large to be a Kelvin backup.');
  let envelope;
  try { envelope = JSON.parse(text); } catch { throw new Error('This file isn’t a Kelvin backup.'); }
  if (envelope?.format !== 'kelvin-study' || envelope.version !== 1 || !plain(envelope.records)) throw new Error('This file isn’t a supported Kelvin backup.');
  const records = Object.fromEntries(Object.entries(envelope.records).filter(([key, value]) =>
    Object.hasOwn(types, key) && types[key](value) && safeStudyRecord(key, value)));
  if (Object.hasOwn(records, NEXT_DAY_RECALL_KEY)) records[NEXT_DAY_RECALL_KEY] = restoreRecall(records[NEXT_DAY_RECALL_KEY]);
  if (Object.hasOwn(records, QUICK_ROUND_KEY)) records[QUICK_ROUND_KEY] = restoreRoundState(records[QUICK_ROUND_KEY]);
  if (Object.hasOwn(records, BASICS_PROGRESS_KEY)) records[BASICS_PROGRESS_KEY] = restoreBasicsProgress(records[BASICS_PROGRESS_KEY]);
  if (!Object.keys(records).length) throw new Error('This backup doesn’t contain any study data Kelvin can restore.');
  return records;
}

export function makeStudyBackup(storage) {
  const records = {};
  for (const [key, valid] of Object.entries(types)) {
    try {
      const value = JSON.parse(storage.getItem(key));
      if (valid(value) && safeStudyRecord(key, value)) records[key] = value;
    } catch { /* One malformed legacy record should not block export. */ }
  }
  return JSON.stringify({ format: 'kelvin-study', version: 1, exportedAt: new Date().toISOString(), records }, null, 2);
}

export function restoreStudyBackup(storage, records) {
  const valid = inspectStudyBackup(JSON.stringify({ format: 'kelvin-study', version: 1, records }));
  const previous = [];
  try {
    for (const [key, value] of Object.entries(valid)) {
      previous.push([key, storage.getItem(key)]);
      storage.setItem(key, JSON.stringify(value));
    }
  } catch (err) {
    for (const [key, value] of previous.reverse()) {
      try { if (value === null) storage.removeItem(key); else storage.setItem(key, value); } catch { /* storage unavailable */ }
    }
    throw err;
  }
}

// Clear local course and practice state, not bookmarks, user profile, theme,
// audio, subscriptions, unrelated site data, or the offline application cache.
const resetKeys = Object.freeze([
  BASICS_PROGRESS_KEY, 'kelvin_mastery_v41', 'kelvin_lesson_drafts_v41',
  'kelvin_type_lessons_v41', TYPE_LESSON_DRAFT_KEY, TYPE_LESSON_DRAFTS_KEY,
  'kelvin_type_practice_v41', BADGES_KEY, REVIEW_LOG_KEY, UNIVERSAL_KEY,
  'kelvin_missed_v41', 'kelvin_best_proc_v41', QUICK_ROUND_KEY, NEXT_DAY_RECALL_KEY, PRACTICE_DAYS_KEY, SCORES_KEY,
  'kelvin_tab_v41', 'kelvin_trail_v41', 'kelvin_lens_v41', 'kelvin_path_dismissals_v1',
]);

export function resetStudyProgress(storage) {
  // Read all values before the first change, then roll back any removed
  // records if the browser refuses to complete the reset.
  const previous = resetKeys.map(key => [key, storage.getItem(key)]).filter(([, value]) => value !== null);
  const removed = [];
  try {
    for (const [key, value] of previous) {
      storage.removeItem(key);
      removed.push([key, value]);
    }
  } catch (error) {
    for (const [key, value] of removed.reverse()) {
      try { storage.setItem(key, value); } catch { /* storage became unavailable */ }
    }
    throw error;
  }
}
