import assert from 'node:assert/strict';
import test from 'node:test';
import { STUDY_TRAILS, TYPE_TRAILS, typeTrailStatus, nextStudyTrack } from '../src/typeTrails.js';
import { STUDY_IDENTITY } from '../src/studyIdentity.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { TYPE_LESSON_DRAFT_KEY, finishTypeLessonDraft, readTypeLessonDraft, readTypeTrailDraft, typeLessonStep, writeTypeTrailDraft } from '../src/typeLessonDraft.js';

test('each Type trail links to the existing lessons in course order with valid icons', () => {
  assert.deepEqual(STUDY_TRAILS, [['core', 'Core'], ['type1', 'Type I'], ['type2', 'Type II'], ['type3', 'Type III']]);
  for (const trail of Object.values(TYPE_TRAILS)) {
    const checkpoints = trail.units.flatMap(unit => unit.chs);
    assert.deepEqual(checkpoints.map(item => item.id), UNIVERSAL_LESSONS[trail.section].lessons.map(item => item.id));
    assert(checkpoints.every(item => Object.hasOwn(STUDY_IDENTITY, item.identity)));
  }
});

test('completion advances in course order, skips completed tracks, and preserves the destination draft', () => {
  const core = { total: 15, finished: 15, next: 'ch2', resuming: false };
  const noDraft = () => null;
  const typeThreeDraft = name => name === 'Type III' ? { section: name, lessonId: 'type3-oil' } : null;
  assert.equal(nextStudyTrack('core', core, {}, noDraft).id, 'type1');
  assert.equal(nextStudyTrack('type1', core, {}, noDraft).id, 'type2');
  assert.deepEqual(nextStudyTrack('type2', core, {}, typeThreeDraft), {
    id: 'type3', name: 'Type III', next: 'type3-oil', resuming: true,
  });
  const all = Object.fromEntries(Object.values(TYPE_TRAILS).flatMap(({ lessons }) => lessons.map(({ id }) => [id, true])));
  assert.equal(nextStudyTrack('core', core, { ...all, 'type2-class': false }, noDraft).id, 'type2');
  assert.equal(nextStudyTrack('type3', { ...core, finished: 9, next: 'ch11' }, all, noDraft).next, 'ch11');
  assert.equal(nextStudyTrack('type3', core, all, typeThreeDraft), null);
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

test('opening and finishing a sibling lesson preserves an earlier answer and its option order', () => {
  for (const [section, { lessons }] of Object.entries(UNIVERSAL_LESSONS)) {
    const [first, second] = lessons;
    const draft = { section, lessonId: first.id, stage: 'check', selected: 1,
      optionOrder: first.options.map((_, i) => i).reverse() };
    const saved = new Map([[TYPE_LESSON_DRAFT_KEY, draft]]);
    const storage = { get: (key, fallback) => saved.get(key) ?? fallback, set: (key, value) => saved.set(key, value) };
    const original = readTypeLessonDraft(section, first.id, storage);
    writeTypeTrailDraft(section, typeLessonStep(original, 'learn'), storage);
    writeTypeTrailDraft(section, { section, lessonId: second.id, stage: 'check', selected: 0 }, storage);
    assert.equal(readTypeTrailDraft(section, storage).lessonId, second.id);
    assert.deepEqual(typeLessonStep(readTypeLessonDraft(section, first.id, storage), 'check'), original);
    finishTypeLessonDraft(section, second.id, storage);
    assert.equal(readTypeLessonDraft(section, second.id, storage), null);
    assert.deepEqual(typeLessonStep(readTypeTrailDraft(section, storage), 'check'), original);
  }
});
