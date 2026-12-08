import assert from 'node:assert/strict';
import test from 'node:test';
import { STUDY_TRAILS, TYPE_TRAILS, typeTrailStatus, universalTrailStatus } from '../src/typeTrails.js';
import { STUDY_IDENTITY } from '../src/studyIdentity.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { TYPE_LESSON_DRAFT_KEY, readTypeTrailDraft, writeTypeTrailDraft } from '../src/typeLessonDraft.js';

test('each Type trail links to the existing lessons in course order with valid icons', () => {
  assert.deepEqual(STUDY_TRAILS, [['core', 'Core'], ['type1', 'Type I'], ['type2', 'Type II'], ['type3', 'Type III'], ['universal', 'Universal']]);
  for (const trail of Object.values(TYPE_TRAILS)) {
    const checkpoints = trail.units.flatMap(unit => unit.chs);
    assert.deepEqual(checkpoints.map(item => item.id), UNIVERSAL_LESSONS[trail.section].lessons.map(item => item.id));
    assert(checkpoints.every(item => Object.hasOwn(STUDY_IDENTITY, item.identity)));
  }
});

test('Universal advances through the real courses, follows an unfinished draft and has no fifth course', () => {
  const core = { total: 15, finished: 0, next: 'ch2', resuming: false };
  const noDraft = () => null;
  let result = universalTrailStatus(core, {}, noDraft);
  assert.deepEqual(result.courses.map(course => course.id), ['core', 'type1', 'type2', 'type3']);
  assert.equal(result.total, 32);
  assert.equal(result.next.next, 'ch2');
  const typeThreeDraft = name => name === 'Type III' ? { section: name, lessonId: 'type3-oil' } : null;
  result = universalTrailStatus(core, {}, typeThreeDraft);
  assert.equal(result.next.id, 'type3');
  assert.equal(result.next.next, 'type3-oil');
  const allLessons = Object.values(TYPE_TRAILS).flatMap(({ lessons }) => lessons.map(({ id }) => [id, true]));
  const all = Object.fromEntries(allLessons);
  result = universalTrailStatus({ ...core, finished: 15 }, {}, noDraft);
  assert.equal(result.next.id, 'type1');
  result = universalTrailStatus({ ...core, finished: 15 }, { ...all, 'type2-class': false }, noDraft);
  assert.equal(result.next.id, 'type2');
  result = universalTrailStatus({ ...core, finished: 15 }, all, typeThreeDraft);
  assert.equal(result.finished, 32);
  assert.equal(result.next, null);
});

test('per-Type resume favors its valid unfinished draft, updates progress and never sends a completed draft as next', () => {
  const trail = TYPE_TRAILS.type2;
  const completion = { small: true, 'type2-class': true };
  const draft = { section: 'Type II', lessonId: 'type2-components' };
  assert.deepEqual(typeTrailStatus(trail, completion, draft), {
    next: 'type2-components', resuming: true, finished: 1, mastery: { 'type2-class': { ts: 1 } },
  });
  assert.equal(typeTrailStatus(TYPE_TRAILS.type3, completion, draft).next, 'type3-purge');
  assert.equal(typeTrailStatus(trail, { ...completion, [draft.lessonId]: true }, draft).next, 'type2-recover');
  const all = Object.fromEntries(trail.lessons.map(({ id }) => [id, true]));
  assert.equal(typeTrailStatus(trail, all, draft).next, null);
});

test('legacy draft migration preserves work in other Types after opening and finishing a second Type', () => {
  const legacy = { section: 'Type I', lessonId: 'small', stage: 'check', selected: 1 };
  const saved = new Map([[TYPE_LESSON_DRAFT_KEY, legacy]]);
  const storage = { get: (key, fallback) => saved.get(key) ?? fallback, set: (key, value) => saved.set(key, value) };
  const typeTwo = { section: 'Type II', lessonId: 'type2-class', stage: 'check' };
  const typeThree = { section: 'Type III', lessonId: 'type3-purge', stage: 'learn', active: true };
  assert.equal(readTypeTrailDraft('Type I', storage).selected, 1);
  writeTypeTrailDraft('Type II', typeTwo, storage);
  writeTypeTrailDraft('Type III', typeThree, storage);
  assert.equal(readTypeTrailDraft(null, storage).lessonId, 'type3-purge');
  assert.equal(readTypeTrailDraft('Type I', storage).selected, 1);
  assert.equal(readTypeTrailDraft('Type III', storage).active, true);
  writeTypeTrailDraft('Type II', null, storage);
  assert.equal(readTypeTrailDraft('Type II', storage), null);
  assert.equal(readTypeTrailDraft('Type I', storage).selected, 1);
  assert.equal(readTypeTrailDraft('Type III', storage).active, true);
});
