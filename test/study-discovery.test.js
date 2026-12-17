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
