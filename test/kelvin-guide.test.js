import test from 'node:test';
import assert from 'node:assert/strict';
import { answerKelvinGuide, GUIDE_STARTERS } from '../src/kelvinGuide.js';
import { CHAPTERS } from '../src/syllabus.js';
import { REFRIGERANTS } from '../src/refrigerants.js';

test('core guide starts align with the actual destinations rather than only explaining them', () => {
  assert.deepEqual(GUIDE_STARTERS.map(({prompt}) => answerKelvinGuide(prompt).actions[0].id),['continue','quick','diagram']);
  assert.equal(answerKelvinGuide('what is Lab?').actions[0].id,'lab');
  assert.equal(answerKelvinGuide('what are reels?').actions[0].id,'reel');
  assert.equal(answerKelvinGuide('change appearance').actions[0].id,'settings');
  assert.equal(answerKelvinGuide('notification').actions[0].id,'reminders');
});

test('entry help respects local progress and does not imply an unknown next lesson', () => {
  assert.equal(answerKelvinGuide('where do I start?').title,'Start with one Core lesson');
  const resume = answerKelvinGuide('where do I start?',{activeTrail:'type3',doneCount:0,primaryLabel:'Continue lesson',nextTitle:'Working with chillers'});
  assert.match(resume.body,/Type III.*Working with chillers/);
  assert.match(answerKelvinGuide('what should I review?',{dueCount:1}).body,/1 item ready/);
  assert.match(answerKelvinGuide('what should I review?',{dueCount:2}).body,/2 items ready/);
});

test('technical answers retain a local source, and all referenced chapter IDs are real', () => {
  assert.deepEqual(answerKelvinGuide('how do I read the P/T chart?').actions[0],{id:'diagram',label:'Open the P/T walkthrough',identity:'pt',value:'pt'});
  for (const q of ['What is superheat?','Explain temperature glide','What is A2L?', 'chapter 7','how does an AC work']) {
    const x = answerKelvinGuide(q);
    assert.match(x.source,/^Kelvin lesson /, q);
    assert.ok(CHAPTERS.some(ch=>ch.id===x.actions[0].value),q);
  }
  const eq = answerKelvinGuide('What is Type III?');
  assert.equal(eq.actions[0].value,'type3');
  assert.equal(answerKelvinGuide('Open Universal practice').actions[0].id,'universal');
});

test('exact refrigerant references use the chart; unrelated questions do not guess', () => {
  const r = REFRIGERANTS.find(g=>g.ref==='R-454B');
  const x = answerKelvinGuide('Tell me about r454b');
  assert.match(x.body,new RegExp(r.ashrae));
  assert.equal(x.actions[0].value,r.ref);
  assert.equal(answerKelvinGuide('what pressure should I use with R‑454B').actions[1].value,'pt');
  assert.equal(answerKelvinGuide('What is the weather in New York?').kind,'fallback');
  assert.equal(answerKelvinGuide('  '),null);
});


test('while Basics is next, a cooling question points to its diagram without overriding explicit chapters', () => {
  const context = { basicsPrimary: true };
  const intro = answerKelvinGuide('Where does heat go?', context);
  assert.match(intro.body, /picks up heat indoors and releases it outdoors/);
  assert.equal(intro.actions[0].label, 'Open Refrigeration Basics');
  const resume = answerKelvinGuide('How does an AC work?', { ...context, basicsStarted: true });
  assert.equal(resume.actions[0].label, 'Continue Refrigeration Basics');
  assert.equal(resume.actions[0].value, intro.actions[0].value);
  assert.equal(answerKelvinGuide('Chapter 5', context).actions[0].value, 'ch5');
  assert.equal(answerKelvinGuide('Where does heat go?').actions[0].value, 'ch5');
});
