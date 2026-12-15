import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CORE_COOLING_EXAMPLES, courseTeachingPage, courseTeachingTitle, courseMissionDisplayStep, resumesCoursePractice } from '../src/courseMissions.js';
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

test('focused example pages survive backup without changing assessment step IDs', () => {
  assert.deepEqual(Object.keys(CORE_COOLING_EXAMPLES), ['ch5', 'ch6', 'ch7', 'ch8']);
  assert.equal(courseTeachingPage('ch3', 1), 1);
  assert.equal(courseTeachingTitle('ch3', 1), 'Read the scores separately');
  assert.equal(courseMissionDisplayStep('ch3', 0, true), 2);
  assert.equal(courseTeachingPage('ch4', 1), 1);
  assert.equal(courseTeachingTitle('ch4', 1), 'Pack for check-in');
  assert.equal(courseMissionDisplayStep('ch4', 2, true), 4);
  assert.equal(courseTeachingPage('ch5', undefined), 0);
  assert.equal(courseTeachingPage('ch5', 2), 0);
  assert.equal(courseTeachingPage('ch9', 2), 2);
  assert.equal(courseTeachingPage('ch9', 3), 0);
  assert.equal(courseTeachingPage('ch10', 2), 2);
  assert.equal(courseTeachingPage('ch11', 3), 3);
  assert.equal(courseTeachingPage('ch11', 4), 0);
  assert.equal(courseTeachingPage('ch12', 2), 2);
  assert.equal(courseTeachingPage('ch13', 3), 3);
  assert.equal(courseMissionDisplayStep('ch13', 0, true), 4);
  assert.equal(courseMissionDisplayStep('ch12', 0, true), 3);
  assert.equal(courseMissionDisplayStep('ch11', 2, true), 6);
  assert.equal(courseMissionDisplayStep('ch10', 2, true), 5);
  assert.equal(courseMissionDisplayStep('ch5', 0, false, 1), 1);
  assert.equal(courseMissionDisplayStep('ch5', 0, true), 2);
  assert.equal(courseMissionDisplayStep('ch5', 2, true), 4);
  assert.equal(courseMissionDisplayStep('ch9', 2, true), 5);
  const draft = { kind: 'course-mission', step: 0, examplePage: 1, practiceOpen: false, prediction: 0 };
  const storage = { getItem: key => key === 'kelvin_lesson_drafts_v41' ? JSON.stringify({ ch5: draft }) : null };
  const restored = inspectStudyBackup(makeStudyBackup(storage)).kelvin_lesson_drafts_v41.ch5;
  assert.deepEqual(restored, draft);
  assert.equal(courseTeachingPage('ch5', restored.examplePage), 1);
  assert.equal(resumesCoursePractice(restored), false);
});
