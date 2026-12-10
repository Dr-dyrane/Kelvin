import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectStudyBackup, makeStudyBackup, resetStudyProgress, restoreStudyBackup } from '../src/studyHubData.js';
import { BASICS_PROGRESS_KEY, EMPTY_BASICS_PROGRESS, advanceBasics } from '../src/refrigerationBasics.js';

const cleared = {
  [BASICS_PROGRESS_KEY]: advanceBasics(EMPTY_BASICS_PROGRESS, { type: 'start' }),
  kelvin_mastery_v41: { ch2: { ts: 1 } }, kelvin_lesson_drafts_v41: { ch5: { step: 1 } },
  kelvin_type_lessons_v41: {}, kelvin_type_lesson_drafts_v41: {}, kelvin_type_lesson_draft_v41: {},
  kelvin_type_practice_v41: {}, kelvin_universal_badges_v41: {}, kelvin_universal_review_v41: {}, kelvin_universal_exam_v41: {},
  kelvin_missed_v41: ['q_ch5'], kelvin_best_proc_v41: 22, kelvin_quick_round_v41: {}, kelvin_next_day_recall_v1: {},
  kelvin_practice_days_v1: ['2026-12-10'], kelvin_study_scores_v1: [{ id: 'round-1', kind: 'quick', score: 2, at: 1 }],
  kelvin_tab_v41: 'lab', kelvin_trail_v41: 'typeii', kelvin_lens_v41: 'exam',
};
const kept = {
  kelvin_saved_v41: ['ch5-b1'], kelvin_study_profile_v1: { name: 'Learner', examDate: '2027-01-01' },
  kelvin_theme_v41: 'dark', kelvin_theme_base_v1: 'dark', kelvin_mute_v41: true,
  kelvin_reminders_v1: { enabled: false }, kelvin_manual_push_device_v1: false, unrelated: 'intact',
};
function fixture(block) {
  const data = new Map(Object.entries({ ...cleared, ...kept }).map(([k, v]) => [k, JSON.stringify(v)]));
  return {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: k => { if (k === block) throw new Error('Storage unavailable'); data.delete(k); },
  };
}

test('study reset clears lesson, quiz and navigation records but keeps preferences and bookmarks', () => {
  const storage = fixture();
  resetStudyProgress(storage);
  for (const k of Object.keys(cleared)) assert.equal(storage.getItem(k), null, k);
  for (const [k, v] of Object.entries(kept)) assert.equal(storage.getItem(k), JSON.stringify(v), k);
  assert.doesNotThrow(() => resetStudyProgress(storage));
});

test('an incomplete reset restores records already removed', () => {
  const storage = fixture('kelvin_type_lessons_v41');
  assert.throws(() => resetStudyProgress(storage));
  for (const [k, v] of Object.entries({ ...cleared, ...kept })) assert.equal(storage.getItem(k), JSON.stringify(v), k);
});

test('Basics progress is backed up and restored without including active proctor attempts', () => {
  const storage = fixture();
  const backup = inspectStudyBackup(makeStudyBackup(storage));
  assert.deepEqual(backup[BASICS_PROGRESS_KEY], cleared[BASICS_PROGRESS_KEY]);
  assert.equal(backup.kelvin_universal_exam_v41, undefined);
  resetStudyProgress(storage);
  restoreStudyBackup(storage, backup);
  assert.deepEqual(JSON.parse(storage.getItem(BASICS_PROGRESS_KEY)), cleared[BASICS_PROGRESS_KEY]);
});
