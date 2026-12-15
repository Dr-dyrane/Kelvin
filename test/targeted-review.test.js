import test from 'node:test';
import assert from 'node:assert/strict';
import { selectTargetedReview } from '../src/targetedReview.js';

test('no review is invented for empty or unsupported practice evidence', () => {
  for (const misses of [undefined, {}, [], [null, 13, 'q_ch6', 'core-case-18', 'unknown-13']])
    assert.equal(selectTargetedReview(misses), null);
});

test('chooses the latest eligible unresolved review with an actual transfer example', () => {
  const misses = Object.freeze(['core-case-5', 'core-case-13', 'q_ch6']);
  const target = selectTargetedReview(misses);
  assert.equal(target.id, 'core-case-13');
  assert.match(target.item.title, /[Bb]ubble/);
  assert.equal(target.item.options.length, 2);
  assert.equal(selectTargetedReview(misses.filter(id => id !== target.id)).id, 'core-case-5');
});

test('standard drills get exact review examples without changing the original ID or prompt', async () => {
  const { CORE_REVIEW_ALIASES, CORE_DRILL_REVIEWS } = await import('../src/coreReviewTargets.js');
  const { EXAM_BANK } = await import('../src/examBank.js');
  for (const id of [...Object.keys(CORE_REVIEW_ALIASES), ...Object.keys(CORE_DRILL_REVIEWS)]) {
    const target=selectTargetedReview([id]);
    const question=EXAM_BANK.find(q=>q.id===id);
    assert.ok(question, id);
    assert.equal(target.id,id);
    assert.notEqual(target.item.prompt, question.stem);
    assert.ok(target.item.options[target.item.answer]);
  }
  assert.equal(selectTargetedReview(['q_ex6']).exampleId,'core-case-13');
});

test('a heat-rejection miss gets a new reverse comparison, not the drill again', async () => {
  const { CORE_CASES } = await import('../src/corePracticeCases.js');
  const id = 'core-case-40';
  const review = selectTargetedReview([id, 'q_ch6']);
  assert.equal(review.id, id);
  assert.equal(review.item.options[review.item.answer], 'Unit A');
  assert.notEqual(review.item.prompt, CORE_CASES.find(item => item.id === id).stem);
});

test('saturation-pressure miss leads to an independent amount comparison', () => {
  const example = selectTargetedReview(['core-case-42']).item;
  assert.equal(example.art, 'c6_net_weight');
  assert.equal(example.options[example.answer], 'Vessel A');
  assert.match(example.why, /7 lb.*6 lb/);
  assert.equal(selectTargetedReview([]), null);
});

test('a coil cooling miss reviews opposite phase changes without repeating the drill', async () => {
  const { CORE_CASES } = await import('../src/corePracticeCases.js');
  const target = selectTargetedReview(['core-case-44']);
  assert.equal(target.id, 'core-case-44');
  assert.equal(target.item.art, 'c5_coil_water');
  assert.notEqual(target.item.prompt, CORE_CASES.find(q => q.id === target.id).stem);
  assert.equal(target.item.options[target.item.answer], 'Water vapor outside the coil');
  assert.match(target.item.why, /Condensing water gives up heat.*refrigerant absorbs heat/);
});

test('cooling-capacity review makes the learner solve for time rather than repeating the rated-total comparison', async () => {
  const { CORE_CASES } = await import('../src/corePracticeCases.js');
  const target = selectTargetedReview(['core-case-45']);
  assert.equal(target.id, 'core-case-45');
  assert.notEqual(target.item.prompt, CORE_CASES.find(q => q.id === target.id).stem);
  assert.equal(target.item.options[target.item.answer], `${(6000 / 18000) * 60} minutes`);
  assert.match(target.item.why, /one-third of an hour/);
});
