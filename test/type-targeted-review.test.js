import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { recallCasesFor, recallSection } from '../src/recallCases.js';
import { recallTeachingFor } from '../src/recallTeaching.js';
import { dueRecallItems, recordRecallAnswer, recordRecallMiss } from '../src/nextDayRecall.js';
import { TYPE_REVIEW_GROUPS, typeReviewTarget } from '../src/typeReviewTargets.js';
import { selectTargetedReview } from '../src/targetedReview.js';

test('mapped drill IDs are unique and resolve to an exact lesson and example in the same track', () => {
  const questions = new Map(Object.entries(ALL_TYPE_PRACTICE).flatMap(([type, bank]) => bank.map(q => [q.id, type])));
  const ids = Object.values(TYPE_REVIEW_GROUPS).flat();
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    const reviewId = typeReviewTarget(id);
    assert.ok(questions.has(id), id);
    assert.equal(recallTeachingFor(reviewId).kind, 'type', id);
    assert.equal(recallSection(reviewId), questions.get(id), id);
    assert.ok(recallCasesFor(reviewId)[0]?.prompt, id);
  }
  assert.equal(typeReviewTarget('tp-2-12'), undefined);
});
test('a Type miss is eligible when due, and a used case is not offered as fresh again', () => {
  const id = typeReviewTarget('tp-2-4');
  const at = Date.parse('2026-12-09T12:00:00Z');
  const next = at + 48*3600000;
  const log = recordRecallMiss({}, id, at);
  assert.equal(selectTargetedReview([], dueRecallItems(log, at)), null);
  const target = selectTargetedReview(['core-case-2'], dueRecallItems(log, next));
  assert.equal(target.id, id);
  assert.equal(target.lesson.item.id, 'type2-recover');
  const answered = recordRecallAnswer(log, target, true, next);
  assert.equal(selectTargetedReview([], dueRecallItems(answered, next + 48*3600000)), null);
});
