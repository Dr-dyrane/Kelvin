import test from 'node:test';
import assert from 'node:assert/strict';
import { CORE_DRILLS, corePracticePool, findCoreDrillLaunch } from '../src/coreDrills.js';
import { EXAM_BANK, shuffleDet } from '../src/examBank.js';
import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE, exactTypePracticeIndex } from '../src/allTypePractice.js';

const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

test('all reachable practice cases count once across sections and have distinct IDs and stems', () => {
  const types = Object.values(TYPE_STUDY_PRACTICE).flat();
  const bank = [...CORE_DRILLS, ...types];
  assert.equal(CORE_DRILLS.length, 262);
  assert.deepEqual(Object.values(TYPE_STUDY_PRACTICE).map(bank => bank.length), [170, 223, 164]);
  assert.equal(bank.length, 819);
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length);
  assert.equal(new Set(bank.map(q => normalize(q.stem))).size, bank.length);
  for (const q of bank) {
    assert.equal(q.opts.length, 4, q.id);
    assert.equal(new Set(q.opts).size, 4, q.id);
    assert.equal(shuffleDet(q.opts, q.id).filter(o => o.ok).length, 1, q.id);
    if (q.section) assert.equal(TYPE_STUDY_PRACTICE[q.section][exactTypePracticeIndex(q.section, q.id)], q, q.id);
    else {
      const launch = findCoreDrillLaunch(q.id);
      assert.equal(corePracticePool(launch.domain)[launch.index], q, q.id);
    }
  }
});

test('new study inventory cannot leak into legacy closed-book banks', () => {
  assert.deepEqual(EXAM_BANK, CORE_DRILLS.slice(-44));
  assert.equal(EXAM_BANK.length, 44);
  for (const [section, items] of Object.entries(ALL_TYPE_PRACTICE)) {
    assert.equal(items.length, 27, section);
    assert.deepEqual(TYPE_STUDY_PRACTICE[section].slice(0, 27), items);
  }
});
