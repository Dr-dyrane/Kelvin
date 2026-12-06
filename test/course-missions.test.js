import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_MISSIONS, usesCourseMission, recommendPath } from '../src/courseMissions.js';

test('Core missions have separate application and recall cases with valid answers', () => {
  assert.deepEqual(Object.keys(COURSE_MISSIONS), Array.from({ length: 14 }, (_, i) => `ch${i + 3}`));
  const prompts = [];
  for (const mission of Object.values(COURSE_MISSIONS)) {
    for (const c of [mission.transfer, mission.recall]) {
      assert.equal(c.options.length, 2);
      assert.notEqual(c.options[0], c.options[1]);
      assert.ok(c.options[c.answer]);
      prompts.push(c.prompt);
    }
  }
  assert.equal(new Set(prompts).size, prompts.length);
});

test('new supported chapters default to missions, but legacy and explicit lesson drafts do not migrate', () => {
  assert.equal(usesCourseMission('ch3'), true);
  assert.equal(usesCourseMission('ch3', { kind: 'course-mission', step: 2 }), true);
  assert.equal(usesCourseMission('ch3', { step: 2 }), false);
  assert.equal(usesCourseMission('ch3', { kind: 'classic', step: 0 }), false);
  assert.equal(usesCourseMission('ch2'), false);
  assert.equal(usesCourseMission('ch1'), false);
});

test('personalization prioritizes saved work, then available recall, then the next lesson', () => {
  const dueList = [{ id: 'ch3' }, { id: 'ch5' }];
  const missionTarget = { id: 'ch7' };
  assert.equal(recommendPath({ resumed: { id: 'ch9' }, dueList, missionTarget }).type, 'resume');
  assert.equal(recommendPath({ dueList, missionTarget }).chapter.id, 'ch3');
  assert.equal(recommendPath({ dueList, missionTarget, deferred: ['ch3'] }).chapter.id, 'ch5');
  assert.deepEqual(recommendPath({ dueList, missionTarget, deferred: ['ch3', 'ch5'] }), { type: 'next', chapter: missionTarget });
  assert.equal(recommendPath({ dueList: [], missionTarget, completed: true }).type, 'complete');
});
