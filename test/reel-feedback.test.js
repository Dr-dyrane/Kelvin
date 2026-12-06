import test from 'node:test';
import assert from 'node:assert/strict';
import { REEL_ANSWER_WHY, reelGateWhy } from '../src/reelFeedback.js';
import { REEL_BEATS, REFLEX_GATES } from '../src/syllabus.js';
import { HUMAN_REEL_CHECKS } from '../src/humanPractice.js';

test('all ordinary Reel checks have an explanation', () => {
  assert.deepEqual(Object.keys(REEL_ANSWER_WHY).map(Number), [...new Set(REEL_BEATS.map(beat => beat.num))]);
  for (const beat of REEL_BEATS) assert.match(REEL_ANSWER_WHY[beat.num], /\.$/);
});

test('reflex explanations match the same answer in both lenses', () => {
  const pairs = [
    [/Bubble Point/, /boiling starts/, /liquid line/],
    [/Microns/, /vacuum gauge/, /micron gauge/],
    [/AHRI 700/, /new-gas purity/, /new-refrigerant purity/],
    [/Left-Hand/, /^Left$/, /Left-hand threads/],
    [/Moisture/, /^Water$/, /Moisture/],
    [/Type II/, /connected pipes/, /connected on site/],
    [/Incompatible/, /approved material/, /silicone is not compatible/],
    [/Recovery Pitch/, /sound of the machine/, /Pump sound/],
  ];
  assert.equal(REFLEX_GATES.length, pairs.length);
  assert.equal(HUMAN_REEL_CHECKS.length, pairs.length);
  pairs.forEach(([exam, plain, why], index) => {
    assert.match(REFLEX_GATES[index][1], exam);
    assert.match(HUMAN_REEL_CHECKS[index][1], plain);
    assert.match(reelGateWhy(index), why);
    assert.equal(reelGateWhy(index + pairs.length), reelGateWhy(index));
  });
});
