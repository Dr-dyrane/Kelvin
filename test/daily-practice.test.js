import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUICK_LOOKUP, recordQuickRetry, restoreRoundState, startQuickRound } from '../src/quickRound.js';
import { PRACTICE_DAYS_KEY, practiceWeek, recordPracticeDay } from '../src/dailyPractice.js';
import { inspectStudyBackup } from '../src/studyHubData.js';

const chapters = attempt => attempt.ids.map(id => QUICK_LOOKUP.get(id).chNum);
const blank = () => restoreRoundState(null);

test('first daily practice introduces the loop, chart math and gauge', () => {
  for (let i = 0; i < 30; i++) {
    const { attempt } = startQuickRound(blank(), [], String(i), { daily: { basics:true } });
    assert.deepEqual(chapters(attempt), [5, 6, 7]);
  }
});
test('daily round prefers an unseen example on a missed chapter, then due, then next', () => {
  const missedId = 'core-case-11';
  const { attempt } = startQuickRound(blank(), [missedId], 'mix',
    { daily: { dueChapter: 11, nextChapter: 13 } });
  assert.deepEqual(chapters(attempt), [10, 11, 13]);
  assert(!attempt.ids.includes(missedId));
});
test('weekly goal counts local days once, rolls across months and backs up', () => {
  const date = (month, day, hour = 12) => new Date(2026,month,day,hour).getTime();
  const days = [date(10,30),date(11,1),date(11,5),date(11,5,23),date(11,6)]
    .reduce(recordPracticeDay, []);
  assert.equal(days.length, 4);
  assert.deepEqual(practiceWeek(days,date(11,6)), {today:true,count:4});
  assert.deepEqual(practiceWeek(days,date(11,8)), {today:false,count:2});
  const file = JSON.stringify({format:'kelvin-study',version:1,records:{[PRACTICE_DAYS_KEY]:days}});
  assert.deepEqual(inspectStudyBackup(file)[PRACTICE_DAYS_KEY],days);
});
test('fresh retry eligibility survives reloads and subsequent rounds', () => {
  const id = 'core-case-5';
  const missed = recordQuickRetry(blank(), id, false);
  const resumed = restoreRoundState(JSON.parse(JSON.stringify(missed)));
  assert.equal(recordQuickRetry(resumed,id,true), resumed);
  const next = startQuickRound(resumed, [], 'later', {daily:{basics:true}});
  assert.equal(recordQuickRetry(next,id,true),next);
});
