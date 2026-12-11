import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESCO_PT_URL } from '../src/escoPt2026.js';
import { ALL_TYPE_PRACTICE, nextExpandedTypeQuestion } from '../src/allTypePractice.js';
import { TYPE_OPTIONS, TYPE_PRACTICE } from '../src/typePracticeBank.js';
import { EXAM_BANK } from '../src/examBank.js';
import { nextUniversalLesson, UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { hydrateUniversal, startUniversal } from '../src/universalExam.js';

test('Every Type lesson has a distinct ID, a fresh recall prompt and a primary reference', () => {
  const all = Object.values(UNIVERSAL_LESSONS).flatMap(section => section.lessons);
  assert.equal(new Set(all.map(item => item.id)).size, all.length);
  assert.equal(all.length, 18);
  for (const item of all) {
    assert.ok(item.learn && item.exam && item.prompt && item.reason);
    assert.equal(new Set(item.options).size, 3);
    if (item.id === 'type2-pt') assert.equal(item.source, ESCO_PT_URL);
    else assert.match(item.source, /^https:\/\/www\.(epa|ecfr)\.gov\//);
    if (item.variant) assert.ok(item.action);
  }
});

test('A saved lesson does not skip unfinished lessons or mix progress across Types', () => {
  const one = UNIVERSAL_LESSONS['Type I'].lessons;
  const oneDone = Object.fromEntries(one.map(l => [l.id, true]));
  assert.equal(nextUniversalLesson(one), 'small');
  assert.equal(nextUniversalLesson(one, { small: true }), 'small-recover');
  assert.equal(nextUniversalLesson(one, oneDone), null);
  assert.equal(nextUniversalLesson(UNIVERSAL_LESSONS['Type II'].lessons, oneDone), 'type2-class');
});

test('Expanded banks preserve starter answers, include 27 questions apiece and can start a real full exam', () => {
  const allIds = new Set(EXAM_BANK.map(q => q.id));
  for (const section of TYPE_OPTIONS) {
    const bank = ALL_TYPE_PRACTICE[section];
    assert.equal(bank.length, 27);
    assert.deepEqual(bank.slice(0, 12), TYPE_PRACTICE[section]);
    const answered = Object.fromEntries(TYPE_PRACTICE[section].map(q => [q.id, 1]));
    assert.equal(nextExpandedTypeQuestion(section, answered), 12);
    for (const q of bank) {
      assert.equal(q.section, section);
      assert.ok(!allIds.has(q.id));
      assert.equal(new Set(q.opts).size, 4);
      assert.match(q.source.url, /^https:\/\/www\.(ecfr|epa)\.gov\//);
      allIds.add(q.id);
    }
  }
  const banks = { Core: EXAM_BANK, ...ALL_TYPE_PRACTICE };
  const run = startUniversal(banks, 'production-banks-check');
  assert.equal(run.ids.flat().length, 100);
  assert.equal(hydrateUniversal(banks, run).pools.flat().length, 100);
});
