import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actionableReview, addStudyScore, inspectStudyBackup, makeStudyBackup, restoreStudyBackup } from '../src/studyHubData.js';
import { nextReminderSlot, parseReviewTarget, validateReminderPlan } from '../src/reminderPlan.js';
import reminders from '../api/reminders.js';

test('badge counts only real, unique, reachable Core review items', () => {
  assert.deepEqual(actionableReview([{id:'ch2'}],['core-case-6','retired-id','core-case-6']), {
    lessons:[{id:'ch2'}],questions:['core-case-6'],memory:[],total:2,
  });
});
test('portable progress excludes subscriptions and active proctor state', () => {
  const records=new Map([
    ['kelvin_saved_v41','["r1"]'], ['kelvin_study_profile_v1','{"name":"Alex","examDate":""}'],
    ['kelvin_universal_exam_v41','{"active":true}'], ['kelvin_reminders_v1','{"token":"secret"}'],
    ['alien','true'],
  ]);
  const storage={getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value),removeItem:key=>records.delete(key)};
  const payload = makeStudyBackup(storage);
  const restored=inspectStudyBackup(payload);
  assert.deepEqual(Object.keys(restored),['kelvin_saved_v41','kelvin_study_profile_v1']);
  storage.setItem('kelvin_saved_v41','[]');
  restoreStudyBackup(storage,restored);
  assert.equal(storage.getItem('kelvin_saved_v41'),'["r1"]');
  assert.equal(storage.getItem('kelvin_reminders_v1'),'{"token":"secret"}');
  assert.throws(()=>inspectStudyBackup('{"format":"kelvin-study","version":1,"records":{"__proto__":{"kelvin_saved_v41":["fake"]}}}'));
  assert.throws(()=>inspectStudyBackup('{"format":"kelvin-study","version":1,"records":{"kelvin_lesson_drafts_v41":{"ch2":{"step":{}}}}}'));
});

test('scores record each real completed attempt once, with the correct denominators', () => {
  const entry={kind:'quick',id:'round',score:2,at:100};
  const list=addStudyScore([],entry);
  assert.deepEqual(list,[entry]);
  assert.equal(addStudyScore(list,entry),list);
  assert.equal(addStudyScore(list,{...entry,id:'new',score:14}),list);
  assert.equal(addStudyScore(list,{...entry,id:'new',at:9e15}),list);
});
test('reminders honor selected weekdays, DST, quiet hours and one send per local date', () => {
  const plan = validateReminderPlan({ days:[1,1,5], time:'18:00',quietStart:'21:00',quietEnd:'07:00',zone:'America/Los_Angeles' });
  assert.deepEqual(plan.days,[1,5]);
  assert.equal(validateReminderPlan({...plan,time:'23:00'}),null);
  assert.equal(validateReminderPlan({...plan,time:'06:45'}),null);
  assert.equal(validateReminderPlan({...plan,zone:'fake/zone'}),null);
  assert.deepEqual(nextReminderSlot(plan,Date.parse('2027-03-13T00:00Z')),{
    at:Date.parse('2027-03-13T02:00Z'),day:'2027-03-12',
  });
  assert.deepEqual(nextReminderSlot(plan,Date.parse('2027-03-13T00:00Z'),'2027-03-12'),{
    at:Date.parse('2027-03-16T01:00Z'),day:'2027-03-15',
  });
  assert.deepEqual(parseReviewTarget('lesson:ch2'),{kind:'lesson',id:'ch2'});
  assert.deepEqual(parseReviewTarget('question:core-case-4'),{kind:'question',id:'core-case-4'});
  assert.equal(parseReviewTarget('lesson:ch2:redirect'),null);
  assert.equal(parseReviewTarget('https://example.org'),null);
});
test('server launch gate exposes neither enrollment nor push keys before infrastructure is configured', async () => {
  const output=[];
  const res={setHeader(){},status(code){return {json:body=>output.push([code,body])}}};
  await reminders({method:'GET'},res);
  await reminders({method:'POST'},res);
  assert.deepEqual(output,[[200,{available:false,key:null}],[503,{error:'Push service not enabled'}]]);
});

test('badge counts a due memory check once even when a drill retry also exists', () => {
  const memory = [{ id:'core-case-6', variant:0 }, { id:'type-lesson:type2-recover', variant:0 }];
  assert.deepEqual(actionableReview([{id:'ch2'}], ['core-case-6','retired-id','core-case-7'], memory), {
    lessons:[{id:'ch2'}], questions:['core-case-6','core-case-7'], memory, total:4,
  });
});
