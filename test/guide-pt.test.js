import test from 'node:test';
import assert from 'node:assert/strict';
import { answerKelvinGuide, GUIDE_STARTERS } from '../src/kelvinGuide.js';

test('Ask Kelvin opens the inline P/T example from the starter and typed phrases', () => {
  const starter = GUIDE_STARTERS.find(({ identity }) => identity === 'pt');
  for (const prompt of [starter.prompt, starter.title, 'Make sense of the P/T chart', 'Show me the R-32 P/T chart', 'How do I use the T/P chart?']) {
    const reply = answerKelvinGuide(prompt, { inlinePt:true });
    assert.equal(reply.kind, 'ptCard', prompt);
    assert.equal(reply.narration, 'guide-chart');
  }
  assert.equal(answerKelvinGuide(starter.prompt).kind, 'navigation');
});

test('specific service and refrigerant questions do not get a generic R-32 card', () => {
  for (const prompt of ['What pressure should I charge R-32 to?', 'Show me the R-410A P/T chart', 'Compare R-32 and R-22', 'What is superheat?']) {
    assert.notEqual(answerKelvinGuide(prompt, { inlinePt:true }).kind, 'ptCard', prompt);
  }
});
