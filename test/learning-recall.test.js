import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASICS_ROUTE, basicsRecallId, firstBasicsMiss } from '../src/refrigerationBasics.js';
import { learningRecallTopics, typeRecallId } from '../src/learningRecall.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { dueRecall, recordRecallMiss, recordRecallAnswer, latestRemembered, restoreRecall } from '../src/nextDayRecall.js';
import { TP_ROWS } from '../src/studyPtRows.js';
import { recallCasesFor } from '../src/recallCases.js';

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

test('Type II full-charge follow-up preserves the first reviewed attempt and waits for another day', () => {
  const id = typeRecallId('type2-charge');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const cases = recallCasesFor(id);
  assert.equal(cases.length, 2);
  assert.match(cases[0].prompt, /8 lb/);
  assert.match(cases[1].right, /piping and components/);
  assert.notEqual(cases[0].prompt, cases[1].prompt);
  const original = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(original, {id,variant:0}, false, day(15));
  assert.deepEqual(restoreRecall(missed), missed);
  assert.equal(dueRecall(missed, day(15) + 3600000, 'Type II'), null);
  const retry = dueRecall(missed, day(16), 'Type II');
  assert.deepEqual(retry, {id,variant:1});
  assert.equal(dueRecall(missed, day(16), 'Core'), null);
  assert.equal(recordRecallAnswer(missed, {id,variant:0}, true, day(16)), missed);
  const remembered = recordRecallAnswer(missed, retry, true, day(16));
  assert.equal(latestRemembered(remembered, 'Type II'), id);
  assert.equal(dueRecall(remembered, day(17), 'Type II'), null);
  const previouslyCorrect = recordRecallAnswer(original, {id,variant:0}, true, day(15));
  assert.equal(dueRecall(previouslyCorrect, day(16), 'Type II'), null);
});

test('the Type II recovery-exception follow-up tests eligibility, not which part is isolated', () => {
  const id = typeRecallId('type2-exceptions');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const [first, later] = recallCasesFor(id);
  assert.match(first.prompt,/leaking-system exception automatically/);
  assert.match(later.right,/substantially contaminate/);
  assert.match(later.wrong,/reachable without substantial contamination/);
  assert.notEqual(first.prompt,later.prompt);
  const saved = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(saved, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type II'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type II');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type II'),id);
});

test('Basics superheat follow-up checks whether the inputs describe the same point', () => {
  const id = basicsRecallId('gauges');
  const day = date => new Date(2026,11,date,12).getTime();
  const [first, later] = recallCasesFor(id);
  assert.equal(first.right,'9°F');
  assert.match(later.right,/match the point/);
  assert.match(later.why,/same point/);
  const state = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(state, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(missed, day(15)+3600000, 'Core'),null);
  assert.equal(dueRecall(missed, day(16), 'Type II'),null);
  const next = dueRecall(restoreRecall(missed), day(16), 'Core');
  assert.deepEqual(next,{id,variant:1});
  assert.equal(latestRemembered(recordRecallAnswer(missed,next,true,day(16)),'Core'),id);
});

test('Type I disposal follow-up tests reliability of proof after a missed sticker check', () => {
  const id = typeRecallId('small-disposal');
  const day = date => new Date(2026,11,date,12).getTime();
  const [first,later] = recallCasesFor(id);
  assert.match(first.prompt,/sticker/);
  assert.match(later.prompt,/complete signed recovery statement/);
  assert.match(later.right,/known false statement/);
  const saved = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(saved, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type I'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type I');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Type II'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type I'),id);
});

test('Type III oil-service follow-up distinguishes a previous oil reading from standard disposal', () => {
  const id = typeRecallId('type3-oil');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const saved = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(saved, {id,variant:0}, false, day(15));
  const [first,later] = recallCasesFor(id);
  assert.match(first.prompt,/6 psig before an oil change/);
  assert.match(later.prompt,/no exception applies/);
  assert.match(later.right,/disposal target separately/);
  assert.match(later.why,/25 mm Hg absolute/);
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type III'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type III');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Type II'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type III'),id);
});


test('Type II vessel follow-up asks learners to correct a diagram, not repeat the earlier vessel-name question', () => {
  const id = typeRecallId('type2-components');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const [first,later] = recallCasesFor(id);
  assert.equal(first.right, 'Liquid receiver');
  assert.match(later.prompt,/training sketch/);
  assert.match(later.right,/captions are swapped/);
  assert.match(later.why,/between the evaporator and compressor/);
  const start = recordRecallMiss({},id,day(14));
  const missed = recordRecallAnswer(start,{id,variant:0},false,day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type II'),null);
  const next = dueRecall(restoreRecall(missed),day(16),'Type II');
  assert.deepEqual(next,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Core'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,next,true,day(16)),'Type II'),id);
  assert.equal(dueRecall(recordRecallAnswer(start,{id,variant:0},true,day(15)),day(16),'Type II'),null);
});


test('Type III freezing follow-up checks the compressor-off misconception on a later day', () => {
  const id = typeRecallId('type3-freeze');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const [first, later] = recallCasesFor(id);
  assert.equal(first.right, 'It can freeze.');
  assert.match(later.prompt, /compressor is off/);
  assert.match(later.right, /still boil/);
  assert.match(later.why, /absorb heat from water/);
  const before = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(before, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type III'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type III');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Type II'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type III'),id);
  assert.equal(dueRecall(recordRecallAnswer(before,{id,variant:0},true,day(15)),day(16),'Type III'),null);
});


test('Type III purge follow-up compares direction through the same opening on a later day', () => {
  const id = typeRecallId('type3-purge');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const [first, later] = recallCasesFor(id);
  assert.equal(first.right, 'Inward');
  assert.match(later.prompt, /below room pressure in the morning and above room pressure in the afternoon/);
  assert.equal(later.right, 'Only in the morning.');
  assert.match(later.why, /refrigerant can flow out instead/);
  const before = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(before, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type III'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type III');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Type II'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type III'),id);
  assert.equal(dueRecall(recordRecallAnswer(before,{id,variant:0},true,day(15)),day(16),'Type III'),null);
});


test('Type II superheat follow-up checks whether readings share an operating condition', () => {
  const id = typeRecallId('type2-pt');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const [first, later] = recallCasesFor(id);
  assert.equal(first.right, '9°F');
  assert.match(later.prompt, /temperature from startup.*pressure after the system settled/);
  assert.match(later.right, /temperature and pressure from the settled run/);
  assert.match(later.why, /same operating condition/);
  const before = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(before, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type II'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type II');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Type III'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type II'),id);
  assert.equal(dueRecall(recordRecallAnswer(before,{id,variant:0},true,day(15)),day(16),'Type II'),null);
});


test('Type III recovery follow-up separates a local gauge reference from the absolute target', () => {
  const id = typeRecallId('type3-recover');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const [first, later] = recallCasesFor(id);
  assert.equal(first.right, 'No, use the stated absolute scale.');
  assert.match(later.prompt, /sea level.*mountains/);
  assert.match(later.right, /absolute target is the same/);
  assert.match(later.why, /25 mm Hg absolute.*perfect vacuum/);
  const before = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(before, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type III'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type III');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Type II'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type III'),id);
  assert.equal(dueRecall(recordRecallAnswer(before,{id,variant:0},true,day(15)),day(16),'Type III'),null);
});

test('Type II leak-rate follow-up applies two equipment-use thresholds to the same rate', () => {
  const id = typeRecallId('type2-leak');
  const day = date => new Date(2026, 11, date, 12).getTime();
  const [first, later] = recallCasesFor(id);
  assert.equal(first.right, 'Comfort cooling');
  assert.match(later.prompt, /office AC.*grocery display rack.*15%/);
  assert.equal(later.right, 'The office AC only.');
  assert.match(later.why, /above 10%.*below 20%/);
  const before = recordRecallMiss({}, id, day(14));
  const missed = recordRecallAnswer(before, {id,variant:0}, false, day(15));
  assert.equal(dueRecall(restoreRecall(missed),day(15)+3600000,'Type II'),null);
  const retry = dueRecall(restoreRecall(missed),day(16),'Type II');
  assert.deepEqual(retry,{id,variant:1});
  assert.equal(dueRecall(missed,day(16),'Type III'),null);
  assert.equal(latestRemembered(recordRecallAnswer(missed,retry,true,day(16)),'Type II'),id);
  assert.equal(dueRecall(recordRecallAnswer(before,{id,variant:0},true,day(15)),day(16),'Type II'),null);
});

test('new Basics and Type I questions are fresh on a later day, including for old misses', () => {
  for (const [id, phrase] of [['basics-cycle', /outdoor coil rejects/], ['basics-units', /recovery endpoint does not verify/], [typeRecallId('small-recover'), /are alternatives/]]) {
    const firstDay = new Date(2026,11,15,15).getTime();
    const tomorrow = new Date(2026,11,16,15).getTime();
    const start = recordRecallMiss({},id,firstDay - 86400000);
    const missed = recordRecallAnswer(start,{id,variant:0},false,firstDay);
    assert.equal(dueRecall(missed,firstDay),null);
    const next = dueRecall(restoreRecall(JSON.parse(JSON.stringify(missed))),tomorrow);
    assert.deepEqual(next,{id,variant:1},id);
    const versions = recallCasesFor(id);
    assert.notEqual(versions[0].prompt,versions[1].prompt);
    assert.match(versions[1].why,phrase);
    assert.equal(dueRecall(recordRecallAnswer(missed,next,true,tomorrow),tomorrow),null);
  }
});
