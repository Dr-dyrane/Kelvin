import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_MISSION, firstMissionFocus, firstTransferResult, finishFirstMission } from '../src/firstMission.js';
import { EQUIPMENT_REVIEW, EQUIPMENT_TRANSFERS, readyForReview, reviewLesson, lessonStatus } from '../src/lessonProgress.js';
import { dockAction } from '../src/studyNavigation.js';

const DAY = 86_400_000;
const NOW = 12 * DAY;
const first = { id: FIRST_MISSION.id };
const next = { id: 'ch3' };

test('Path resumes a draft before recommending recall, and recall never blocks the next chapter', () => {
  assert.equal(firstMissionFocus({ missionTarget: first }), 'start');
  assert.equal(firstMissionFocus({ missionTarget: first, resumed: first }), 'resume');
  assert.equal(firstMissionFocus({ missionTarget: next, nextReview: first, resumed: next }), 'other');
  assert.equal(firstMissionFocus({ missionTarget: next, nextReview: first }), 'recall');
  assert.equal(firstMissionFocus({ missionTarget: next }), 'other');
  assert.equal(dockAction('path', { recall: true }).command, 'recall');
});

test('the practice and delayed review examples are distinct', () => {
  const stems = [...EQUIPMENT_TRANSFERS, EQUIPMENT_REVIEW].map(({ stem }) => stem[0]);
  assert.equal(new Set(stems).size, stems.length);
  assert.deepEqual(EQUIPMENT_TRANSFERS.map(({ answer }) => answer), [0, 1, 0]);
});

test('only a successful first transfer answer earns the Path checkpoint', () => {
  assert.equal(firstTransferResult(null, false, true), true);
  assert.equal(firstTransferResult(null, true, false), false);
  assert.equal(firstTransferResult(1, false, true), false);
  assert.equal(finishFirstMission(undefined, NOW, true, false).appliedAt, null);
  const earned = finishFirstMission(undefined, NOW, false, true);
  assert.equal(earned.appliedAt, NOW);
  assert.equal(earned.rememberedAt, null);
  assert.equal(earned.transferRuns, 1);
  assert.equal(finishFirstMission(earned, NOW + 1, true, false).appliedAt, NOW);
  assert.equal(finishFirstMission(earned, NOW + 1, true, false).transferRuns, 2);
});

test('recall requires waiting, and a failed recall does not stamp Remembered', () => {
  const earned = finishFirstMission(undefined, NOW, false, true);
  assert.equal(readyForReview(earned, NOW + DAY - 1), false);
  assert.equal(reviewLesson(earned, NOW + DAY - 1, true), earned);
  const missed = reviewLesson(earned, NOW + DAY, false);
  assert.equal(missed.rememberedAt, null);
  assert.equal(missed.appliedAt, NOW);
  assert.equal(readyForReview(missed, NOW + DAY + 1), false);
  const remembered = reviewLesson(missed, NOW + 2 * DAY, true);
  assert.equal(lessonStatus(remembered, NOW + 2 * DAY), 'remembered');
  const retake = finishFirstMission(remembered, NOW + 2 * DAY + 100, false, false);
  assert.equal(retake.rememberedAt, remembered.rememberedAt);
  assert.equal(readyForReview(retake, NOW + 3 * DAY), false);
});
