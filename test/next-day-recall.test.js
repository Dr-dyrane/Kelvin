import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueRecall, latestRemembered, NEXT_DAY_RECALL_KEY, recordRecallAnswer, recordRecallMiss, restoreRecall } from '../src/nextDayRecall.js';
import { recallCasesFor } from '../src/recallCases.js';
import { QUICK_ROUND_BANK } from '../src/quickRound.js';
import { quickReviewFor } from '../src/quickReview.js';
import { inspectStudyBackup } from '../src/studyHubData.js';

const day = (num, hour = 12) => new Date(2026,11,num,hour).getTime();
const id = 'core-case-5';

test('every Quick Round concept has a separate transfer prompt', () => {
  for (const q of QUICK_ROUND_BANK) {
    const unseen = recallCasesFor(q.id);
    assert.ok(unseen.length);
    for (const {prompt, right, wrong, why} of unseen) {
      assert.ok(prompt && right && wrong && why);
      assert.notEqual(prompt, q.shortStem);
      assert.notEqual(prompt, quickReviewFor(q.id).prompt);
      assert.notEqual(right, wrong);
    }
  }
});

test('same-day answers cannot award Remembered; a later local day can', () => {
  const state = recordRecallMiss({}, id, day(8));
  assert.equal(dueRecall(state, day(8,23)), null);
  assert.equal(recordRecallAnswer(state,{id,variant:0},true,day(8,23)), state);
  const picked = dueRecall(state,day(9,0));
  assert.deepEqual(picked,{id,variant:0});
  const after = recordRecallAnswer(state,picked,true,day(9,0));
  assert.equal(latestRemembered(after),id);
  assert.equal(dueRecall(after,day(10)),null);
  assert.equal(recordRecallAnswer(after,picked,true,day(10)),after);
  assert.equal(latestRemembered(recordRecallMiss(after,id,day(11))),null);
});

test('a miss consumes that version; its alternate can only appear on a later day', () => {
  let state = recordRecallMiss({},id,day(8));
  state = recordRecallAnswer(state,{id,variant:0},false,day(9));
  assert.equal(dueRecall(state,day(9,23)),null);
  assert.equal(latestRemembered(state),null);
  assert.deepEqual(dueRecall(state,day(10)),{id,variant:1});
  assert.equal(recordRecallAnswer(state,{id,variant:0},true,day(10)),state);
  state = recordRecallAnswer(state,{id,variant:1},false,day(10));
  assert.equal(dueRecall(state,day(11)),null);
});

test('future timestamps and bogus records do not mark progress; verified records survive backup', () => {
  const miss = recordRecallMiss({},id,day(8));
  assert.equal(dueRecall(miss,day(7)),null);
  assert.deepEqual(restoreRecall({bogus:miss[id],[id]:{...miss[id],used:50}}),{});
  const result = recordRecallAnswer(miss,{id,variant:0},true,day(9));
  const file = JSON.stringify({format:'kelvin-study',version:1,records:{[NEXT_DAY_RECALL_KEY]:result}});
  assert.deepEqual(inspectStudyBackup(file)[NEXT_DAY_RECALL_KEY],result);
});
