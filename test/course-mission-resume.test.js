import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumesCoursePractice } from '../src/courseMissions.js';
import { makeStudyBackup, inspectStudyBackup } from '../src/studyHubData.js';

test('a course mission can resume practice before the first answer without invalidating old drafts', () => {
  assert.equal(resumesCoursePractice(undefined), false);
  assert.equal(resumesCoursePractice({ step: 0, prediction: null }), false);
  assert.equal(resumesCoursePractice({ step: 0, prediction: 0 }), true);
  assert.equal(resumesCoursePractice({ step: 1, prediction: null }), true);
  const draft = { kind: 'course-mission', step: 0, practiceOpen: true, prediction: null, revealed: false, pick: null };
  const storage = { getItem: key => key === 'kelvin_lesson_drafts_v41' ? JSON.stringify({ ch9: draft }) : null };
  const data = inspectStudyBackup(makeStudyBackup(storage));
  assert.deepEqual(data.kelvin_lesson_drafts_v41.ch9, draft);
  assert.equal(resumesCoursePractice(data.kelvin_lesson_drafts_v41.ch9), true);
});

test('explicit return to a mission explanation survives a saved prediction', () => {
  assert.equal(resumesCoursePractice({ step: 0, practiceOpen: false, prediction: 1 }), false);
});
