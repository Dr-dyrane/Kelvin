import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recallTeachingFor } from '../src/recallTeaching.js';
import { learningRecallTopics } from '../src/learningRecall.js';
import { QUICK_REVIEW } from '../src/quickReview.js';

test('all delayed topics resolve to their own teaching material', () => {
  for (const key of Object.keys(learningRecallTopics)) {
    const teaching = recallTeachingFor(key);
    if (key.startsWith('basics-')) {
      assert.equal(teaching.kind, 'basics');
      assert.equal('basics-' + teaching.item.id, key);
      assert.ok(teaching.item.note);
    } else {
      assert.equal(teaching.kind, 'type');
      assert.equal('type-lesson:' + teaching.item.id, key);
      assert.ok(teaching.item.learn && teaching.item.exam);
    }
  }
  for (const [number, item] of Object.entries(QUICK_REVIEW)) {
    assert.equal(recallTeachingFor('core-case-' + number).item, item);
  }
  assert.equal(recallTeachingFor('unknown'), null);
  assert.equal(recallTeachingFor('__proto__'), null);
});
