import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_TYPE_PRACTICE, exactTypePracticeIndex } from '../src/allTypePractice.js';
import { TYPE_I, TYPE_ONE_PATH, TYPE_ONE_RECOVERY, TYPE_ONE_RECOVERY_CASES, TYPE_ONE_NAMEPLATES } from '../src/typeOnePath.js';
import { normalizeTypeLessonDraft } from '../src/typeLessonDraft.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('each Type I lesson links to a distinct practice case without changing the 27-question pool', () => {
  assert.deepEqual(UNIVERSAL_LESSONS[TYPE_I].lessons.map(l => l.id), Object.keys(TYPE_ONE_PATH));
  const pool = ALL_TYPE_PRACTICE[TYPE_I];
  assert.equal(pool.length, 27);
  const indices = Object.values(TYPE_ONE_PATH).map(c => exactTypePracticeIndex(TYPE_I, c.practice));
  assert.equal(new Set(indices).size, 5);
  assert.ok(indices.every(index => index >= 0));
  assert.equal(exactTypePracticeIndex(TYPE_I, 'q_ch6'), -1);
  assert.equal(exactTypePracticeIndex('Type II', TYPE_ONE_PATH.small.practice), -1);
});

test('Type I saves a newly revealed clue, including for lessons without legacy diagrams', () => {
  const draft = normalizeTypeLessonDraft({ section: TYPE_I, lessonId: 'small', active: true });
  assert.equal(draft.active, true);
  const check = normalizeTypeLessonDraft({ ...draft, stage: 'check', selected: 0 });
  assert.deepEqual(check.optionOrder, draft.optionOrder);
  assert.equal(check.selected, 0);
  assert.equal(normalizeTypeLessonDraft({ section: 'Type II', lessonId: 'type2-class', active: true }).active, false);
});

test('Type I recovery examples distinguish the older-machine and vacuum routes', () => {
  assert.deepEqual(TYPE_ONE_RECOVERY.map(row => row[2]), ['80%', '90%', '80%', '4 in Hg vacuum']);
});

test('the passive examples connect compressor condition to access and the modern percentage target', () => {
  assert.deepEqual(TYPE_ONE_RECOVERY_CASES.map(({ id, ports, target }) => [id, ports, target]), [
    ['working', ['High side'], '90%'],
    ['stopped', ['High side', 'Low side'], '80%'],
  ]);
  const recovery = UNIVERSAL_LESSONS[TYPE_I].lessons.find(lesson => lesson.id === 'small-recover');
  assert.equal(recovery.options[0], TYPE_ONE_RECOVERY_CASES[1].target);
});

test('Type I nameplates distinguish legacy and flammable refrigerants before the unchanged safety check', () => {
  assert.deepEqual(TYPE_ONE_NAMEPLATES.map(({ marking, family }) => [marking, family]), [
    ['R-12', 'CFC-12'], ['R-134a', 'HFC-134a'], ['R-600a', 'Isobutane · A3'],
  ]);
  assert.match(TYPE_ONE_NAMEPLATES[1].clue, /not a drop-in/i);
  const safety = UNIVERSAL_LESSONS[TYPE_I].lessons.find(lesson => lesson.id === 'small-safety');
  assert.match(safety.prompt, /R-600a/);
  assert.equal(safety.options[0], 'Check that the equipment and procedure are suitable for R-600a');
});
