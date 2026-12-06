import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPE_OPTIONS, TYPE_PRACTICE, OFFICIAL_PRACTICE, nextTypeQuestion } from '../src/typePracticeBank.js';
import { EXAM_BANK, shuffleDet } from '../src/examBank.js';

test('Type practice is separate from Core and has source-backed, uniquely keyed items', () => {
  assert.deepEqual(TYPE_OPTIONS, ['Type I', 'Type II', 'Type III']);
  const entries = Object.values(TYPE_PRACTICE).flat();
  assert.equal(entries.length, 36);
  assert.equal(new Set(entries.map(q => q.id)).size, 36);
  assert.equal(new Set(entries.map(q => q.stem)).size, 36);
  assert.match(OFFICIAL_PRACTICE, /^https:\/\/www\.escogroup\.org\//);
  for (const [section, items] of Object.entries(TYPE_PRACTICE)) {
    assert.equal(items.length, 12);
    assert.ok(new Set(items.map(q => q.dom)).size >= 4);
    for (const item of items) {
      assert.equal(item.section, section);
      assert.equal(item.opts.length, 4);
      assert.equal(new Set(item.opts).size, 4);
      assert.equal(shuffleDet(item.opts, item.id).filter(o => o.ok).length, 1);
      assert.ok(item.trap.length > 30);
      assert.match(item.source.url, /^https:\/\/www\.(epa|ecfr)\.gov\//);
      assert.ok(!EXAM_BANK.some(q => q.id === item.id));
    }
  }
  assert.equal(EXAM_BANK.length, 44);
});


test('resuming a Type set restores the first unanswered question without moving Core', () => {
  const [first, second] = TYPE_PRACTICE['Type I'];
  assert.equal(nextTypeQuestion('All', { [first.id]: 1 }), 0);
  assert.equal(nextTypeQuestion('Type I', {}), 0);
  assert.equal(nextTypeQuestion('Type I', { [first.id]: 2, [second.id]: 0 }), 2);
  const finished = Object.fromEntries(TYPE_PRACTICE['Type I'].map(q => [q.id, 0]));
  assert.equal(nextTypeQuestion('Type I', finished), 0);
  assert.equal(nextTypeQuestion('Type II', finished), 0);
});
