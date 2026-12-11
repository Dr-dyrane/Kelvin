import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASICS_ROUTE, basicsRecallId, firstBasicsMiss } from '../src/refrigerationBasics.js';
import { learningRecallTopics, typeRecallId } from '../src/learningRecall.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { dueRecall, recordRecallMiss, recordRecallAnswer, latestRemembered } from '../src/nextDayRecall.js';
import { TP_ROWS } from '../src/studyPtRows.js';

test('the worked lookup, application, retry and delayed lookup use different real rows', () => {
  const chart = BASICS_ROUTE.find(topic => topic.id === 'chart');
  const delayed = learningRecallTopics['basics-chart'].item;
  const checks = [[chart.lookup, chart.lookup.options[chart.answer]], [chart.retry.lookup, chart.retry.lookup.options[chart.retry.answer]], [delayed.lookup, delayed.right]];
  assert.equal(new Set(checks.map(([, right]) => right)).size, 3);
  for (const [lookup, right] of checks) {
    assert.notEqual(right, 45);
    assert.equal(TP_ROWS.find(([temp]) => temp === right)[3], lookup.pressure);
    assert.ok(lookup.options.every(temp => TP_ROWS.some(([row]) => row === temp)));
  }
  assert.equal(firstBasicsMiss({ cycle:true, chart:false }).id, 'chart');
  assert.equal(firstBasicsMiss({ cycle:true }), undefined);
});

test('each Type lesson has a separate delayed example; queues and credit stay in their own tracks', () => {
  for (const [section, { lessons }] of Object.entries(UNIVERSAL_LESSONS)) {
    const yesterday = new Date(2026, 11, 10, 16).getTime();
    const today = new Date(2026, 11, 11, 16).getTime();
    const core = basicsRecallId('cycle');
    for (const lesson of lessons) {
      const id = typeRecallId(lesson.id);
      assert.equal(learningRecallTopics[id].section, section);
      const { item } = learningRecallTopics[id];
      assert.ok(item.prompt && item.right && item.wrong && item.why);
      assert.notEqual(item.prompt, lesson.prompt);
      let state = recordRecallMiss(recordRecallMiss({}, core, yesterday), id, yesterday);
      assert.equal(dueRecall(state, yesterday, section), null);
      assert.deepEqual(dueRecall(state, today, section), { id, variant: 0 });
      state = recordRecallAnswer(state, { id, variant: 0 }, true, today);
      assert.equal(latestRemembered(state, section), id);
      assert.equal(latestRemembered(state, 'Core'), null);
      assert.deepEqual(dueRecall(state, today, 'Core'), { id:core, variant:0 });
    }
  }
});
