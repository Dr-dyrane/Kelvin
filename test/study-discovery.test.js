import assert from 'node:assert/strict';
import test from 'node:test';
import { findTypeLessons } from '../src/studyDiscovery.js';
import { answerKelvinGuide } from '../src/kelvinGuide.js';
import { selectSearchHits } from '../src/studySelectors.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('chat and search resolve trade synonyms to the same exact lessons', () => {
  for (const [question, id, section] of [
    ['How does a purge unit work?', 'type3-purge', 'Type III'],
    ['What is a suction accumulator?', 'type2-components', 'Type II'],
    ['Where is the process stub?', 'small-access', 'Type I'],
    ['Type 3: 25 mm Hg absolute', 'type3-recover', 'Type III'],
  ]) {
    assert.equal(selectSearchHits('All', question, true)[0]?.id, id, question);
    assert.equal(selectSearchHits('Chapters', question, true)[0]?.id, id, question);
    assert.equal(answerKelvinGuide(question).actions[0].value, id, question);
    assert.equal(answerKelvinGuide(question).actions[0].section, section, question);
    assert.equal(selectSearchHits('Exam Qs', question, true).some(hit => hit.kind === 'typeLesson'), false);
  }
});

test('browsing a Type lists its own lessons in trail order and does not invent a chat answer', () => {
  assert.deepEqual(findTypeLessons('Type II', { browse:true }).map(x => x.id),
    UNIVERSAL_LESSONS['Type II'].lessons.map(x => x.id));
  assert.equal(answerKelvinGuide('Type II').actions[0].id, 'trail');
  assert.deepEqual(findTypeLessons('Type I purge unit'), []);
  assert.deepEqual(findTypeLessons('What time is it?'), []);
});

test('a cylinder-contamination question reaches Type I, not the chiller purge lesson', () => {
  const question = 'Can air in a recovery cylinder raise its pressure?';
  const result = selectSearchHits('All', question, true)[0];
  assert.equal(result.id, 'small-recover');
  assert.equal(answerKelvinGuide(question).actions[0].value, 'small-recover');
  assert.match(findTypeLessons(question)[0].answer, /liquid and vapor both present/);
  assert.equal(findTypeLessons('How does a purge unit work?')[0].id, 'type3-purge');
});

test('equipment phrasing reaches the same repair or chiller lesson through Ask and Search', () => {
  for (const [question, id, cue] of [
    ['Do I need follow-up verification below 200 lb?', 'type2-paper', /Neither 200 lb nor a 35% leak rate/],
    ['Chiller purge', 'type3-purge', /doesn’t locate a leak/],
    ['Does mothballing a chiller pause the repair clock?', 'type3-purge', /resume when refrigerant is added/],
    ['Pump says On but no flow', 'type3-freeze', /does not prove water is moving/],
  ]) {
    assert.equal(selectSearchHits('All', question, true)[0]?.id, id);
    const guide = answerKelvinGuide(question);
    assert.equal(guide.actions[0].value, id);
    assert.match(guide.body, cue);
    assert.equal(selectSearchHits('Exam Qs', question, true).some(hit => hit.kind === 'typeLesson'), false);
  }
});

test('sight-glass wording selects the existing worked example, not a different tank lesson', () => {
  for (const phrase of ['Why are there bubbles in the sight glass?', 'sightglass', 'What do the bubbles mean?']) {
    for (const scope of ['All', 'Chapters']) {
      const hit = selectSearchHits(scope, phrase, true)[0];
      assert.equal(hit.id, 'type2-components');
      assert.equal(hit.detail, 'sight-glass');
      assert.equal(hit.title, 'What do the bubbles mean?');
    }
    assert.equal(answerKelvinGuide(phrase).actions[0].detail, 'sight-glass');
    assert.equal(selectSearchHits('Exam Qs', phrase, true).some(hit => hit.kind === 'typeLesson'), false);
  }
  assert.equal(answerKelvinGuide('Where is the suction accumulator?').actions[0].detail, undefined);
});

test('Type I scope questions distinguish vehicle service from small-appliance disposal', () => {
  for (const [q,id,cue] of [
    ['Is 150 grams the A3 charge limit?', 'small-safety', /charge mass per separate circuit/],
    ['Can I vent R-744?', 'small-recover', /specifically exempt/],
    ['Is a 4 lb MVAC-like appliance Type I?', 'small', /qualifying off-road cab/],
    ['Do I need a Type I card for disposal?', 'small-disposal', /still requires proper recovery/],
  ]) {
    assert.equal(selectSearchHits('All',q,true)[0]?.id,id);
    assert.equal(answerKelvinGuide(q).actions[0].value,id);
    assert.match(answerKelvinGuide(q).body,cue);
  }
});
