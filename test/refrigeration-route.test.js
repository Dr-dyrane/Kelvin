import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceBasics as act, basicsIsPrimary, BASICS_FOCUS, BASICS_ROUTE as route, EMPTY_BASICS_PROGRESS as fresh, restoreBasicsProgress as restore } from '../src/refrigerationBasics.js';

const send = (progress, type, extra = {}) => act(progress, { type, ...extra });
function finishRoute() {
  let p = send(fresh, 'start');
  for (const [index, topic] of route.entries()) {
    assert.equal(p.index, index);
    assert.equal(p.phase, 'learn');
    assert.equal(send(p, 'next'), p);
    p = send(p, 'try');
    const answer = index % 2 === 0 ? (topic.answer + 1) % topic.choices.length : topic.answer;
    p = send(p, 'pick', { index: answer });
    assert.equal(send(p, 'pick', { index: topic.answer }), p);
    p = send(p, 'next');
  }
  return p;
}

test('all six required topics appear on the teaching route before their checks', () => {
  assert.deepEqual(route.map(({ id }) => id), ['cycle', 'sides', 'chart', 'tools', 'gauges', 'units']);
  assert.ok(route.every(t => t.note && t.page && t.identity && t.stem !== t.retry.stem && t.retry.choices[t.retry.answer]));
  const p = finishRoute();
  assert.equal(p.phase, 'result');
  assert.equal(p.completed, true);
  assert.deepEqual(Object.values(p.answers), [false, true, false, true, false, true]);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(p))), p);
});

test('focused review uses a new example and preserves all other results', () => {
  const p = finishRoute();
  let q = send(p, 'review', { id: 'gauges' });
  assert.equal(q.phase, 'learn');
  assert.equal(q.review, true);
  q = send(q, 'try');
  q = send(q, 'pick', { index: route[q.index].retry.answer });
  const restored = restore(JSON.parse(JSON.stringify(q)));
  assert.deepEqual(restored, q);
  q = send(restored, 'next');
  assert.equal(q.phase, 'result');
  assert.deepEqual(q.answers, { ...p.answers, gauges: true });
});

test('returning learners keep their lesson as the primary route', () => {
  assert.equal(basicsIsPrimary(fresh, 0, false), true);
  assert.equal(basicsIsPrimary(fresh, 0, true), false);
  assert.equal(basicsIsPrimary(fresh, 2, false), false);
  assert.equal(basicsIsPrimary(finishRoute(), 0, false), false);
  assert.equal(restore({ phase: 'result', index: 999, completed: true, answers: { bogus: true } }).phase, 'overview');
});

test('starting from Path enters the first explanation and does not restart a saved answer', () => {
  const lesson = send(fresh, 'start');
  assert.equal(lesson.phase, 'learn');
  assert.equal(route[lesson.index].id, 'cycle');
  const answered = restore(send(send(lesson, 'try'), 'pick', { index: route[0].answer }));
  assert.equal(answered.phase, 'check');
  assert.equal(answered.answers.cycle, true);
  assert.equal(send(answered, 'start'), answered);
});

test('going back across Basics keeps the exact saved answer without recording it twice', () => {
  let p = send(send(fresh, 'start'), 'try');
  const answer = (route[0].answer + 1) % route[0].choices.length;
  p = send(p, 'pick', { index: answer });
  p = send(p, 'next');
  p = restore(JSON.parse(JSON.stringify(send(p, 'back'))));
  assert.equal(p.index, 0);
  assert.equal(p.phase, 'learn');
  p = send(p, 'back');
  assert.equal(p.phase, 'overview');
  p = send(send(p, 'start'), 'try');
  assert.equal(p.attempt, answer);
  assert.equal(p.answers.cycle, false);
  assert.equal(send(p, 'pick', { index: route[0].answer }), p);
  assert.equal(send(p, 'next').index, 1);
});

test('jump opens the explanation, retains the exact answer and does not complete skipped steps', () => {
  let p = send(fresh, 'jump', { id: 'units' });
  assert.equal(p.index, 5);
  assert.equal(p.phase, 'learn');
  assert.deepEqual(p.answers, {});
  p = send(send(p, 'try'), 'pick', { index: route[5].answer });
  const answered = p;
  p = send(p, 'next');
  assert.equal(p.index, 0, 'the final step points to unfinished work');
  assert.equal(p.completed, false);
  assert.deepEqual(p.answers, { units: true });
  p = restore(send(p, 'jump', { id: 'units' }));
  assert.equal(p.phase, 'learn');
  assert.deepEqual(p.answers, answered.answers);
  assert.deepEqual(p.picks, answered.picks);
  assert.equal(send(p, 'try').attempt, route[5].answer);
  assert.equal(send(p, 'jump', { id: 'nonexistent' }), p);
});

test('jumping during review preserves both the retry and the original pick', () => {
  const before = finishRoute();
  let p = send(before, 'review', { id: 'gauges' });
  p = send(send(p, 'try'), 'pick', { index: route[4].retry.answer });
  p = restore(send(p, 'jump', { id: 'chart' }));
  assert.equal(p.phase, 'learn');
  assert.equal(p.attempt, null);
  p = restore(send(p, 'jump', { id: 'gauges' }));
  assert.equal(p.attempt, route[4].retry.answer);
  assert.deepEqual(p.picks, before.picks);
  assert.deepEqual(p.answers, { ...before.answers, gauges: true });
  assert.equal(p.completed, true);
});

test('the four heat pages resume inside the same saved topic without changing a score', () => {
  let p = send(fresh, 'start');
  for (const page of [1, 2, 3]) {
    p = restore(send(p, 'heat', { page }));
    assert.equal(p.heatPage, page);
    assert.equal(p.index, 0);
    assert.deepEqual(p.answers, {});
  }
  assert.equal(send(p, 'heat', { page: 4 }), p);
  assert.equal(send(p, 'back').heatPage, 2);
  const old = restore({ phase: 'check', index: 0, attempt: 1, answers: { cycle: false } });
  assert.equal(old.heatPage, 3);
  assert.equal(old.attempt, 1);
  assert.deepEqual(old.answers, { cycle: false });
  assert.equal(send(old, 'back').heatPage, 3);
  assert.equal(send(old, 'jump', { id: 'cycle' }).heatPage, 0);
});

test('every tool topic resumes its own explanation without treating it as a new question', () => {
  for (const id of Object.keys(BASICS_FOCUS)) {
    const first = send(fresh, 'jump', { id });
    const detail = restore(send(first, 'focus'));
    assert.equal(detail.index, first.index);
    assert.equal(detail.focusPage, 1);
    assert.deepEqual(detail.answers, {});
    assert.equal(send(detail, 'back').focusPage, 0);
    assert.equal(send(detail, 'jump', { id: 'cycle' }).focusPage, 0);
    const old = restore({ phase: 'check', index: detail.index, attempt: route[detail.index].answer,
      answers: { [id]: true } });
    assert.equal(old.focusPage, 1);
    assert.equal(old.attempt, route[detail.index].answer);
    assert.deepEqual(old.answers, { [id]: true });
    assert.equal(send(old, 'back').focusPage, 1);
  }
});
