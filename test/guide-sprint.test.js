import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guideSprintQuestions } from '../src/guideSprint.js';
import { QUICK_REVIEW } from '../src/quickReview.js';
import { answerKelvinGuide } from '../src/kelvinGuide.js';
import { EXAM_BANK } from '../src/examBank.js';

test('inline sprint uses three unscored transfer questions near the next Core lesson', () => {
  for (const anchor of [undefined,2,5,8,12,16]) {
    const result = guideSprintQuestions({ coreChapter:anchor });
    assert.equal(result.length,3);
    assert.equal(new Set(result.map(x=>x.id)).size,3);
    for (const { id,prompt } of result) {
      assert.equal(QUICK_REVIEW[id].prompt,prompt);
      assert.equal(EXAM_BANK.some(q=>q.stem===prompt),false);
    }
    if (anchor) assert.equal(result[0].chapter,anchor);
  }
  assert.equal(answerKelvinGuide('I have five minutes',{inlineSprint:true}).kind,'sprint');
  assert.equal(answerKelvinGuide('I have five minutes').actions[0].id,'quick');
  assert.equal(answerKelvinGuide('How do I use the P/T chart?',{inlineSprint:true}).actions[0].value,'pt');
});
