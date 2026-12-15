import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE, exactTypePracticeIndex, nextExpandedTypeQuestion } from '../src/allTypePractice.js';
import { TYPE_TWO_STUDY_CASES } from '../src/typeTwoStudyCases.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('Type II supplemental choices have unique IDs, sources and real lesson destinations', () => {
  const section = 'Type II';
  const lessons = new Set(UNIVERSAL_LESSONS[section].lessons.map(({ id }) => id));
  const original = ALL_TYPE_PRACTICE[section];
  const study = TYPE_STUDY_PRACTICE[section];
  assert.equal(original.length, 27);
  assert.equal(TYPE_TWO_STUDY_CASES.length, 25);
  assert.equal(study.length, 52);
  assert.deepEqual(study.slice(0, 27), original);
  assert.equal(new Set(study.map(({ id }) => id)).size, 52);
  assert.equal(new Set(study.map(({ stem }) => stem)).size, 52);
  for (const q of TYPE_TWO_STUDY_CASES) {
    assert.ok(lessons.has(q.lesson), q.id);
    assert.equal(new Set(q.opts).size, 4, q.id);
    assert.match(q.source.url, /^https:\/\//);
    assert.ok(q.trap);
    assert.ok(!original.includes(q));
    assert.equal(study[exactTypePracticeIndex(section,q.id)], q);
  }
  const answered = Object.fromEntries(original.map(({id}) => [id,0]));
  assert.equal(nextExpandedTypeQuestion(section, answered), 27);
  for (const other of ['Type I','Type III']) assert.equal(TYPE_STUDY_PRACTICE[other], ALL_TYPE_PRACTICE[other]);
});
