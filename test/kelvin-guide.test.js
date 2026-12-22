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

test('contextual help uses the current stable lesson and not the last unrelated view', () => {
  const core = {currentView:'path',activeTrail:'core',coreChapter:9,nextTitle:'Earth’s shield'};
  const x = answerKelvinGuide('Explain this topic',core);
  assert.equal(x.actions[0].value,'ch9');
  assert.match(x.body,/ozone/i);
  const typed = answerKelvinGuide('What is superheat?',core);
  assert.equal(typed.actions[0].value,'ch7');
  const specialization = {currentView:'path',activeTrail:'type2',nextTypeLesson:'type2-leak',coreChapter:9};
  assert.equal(answerKelvinGuide('Explain this topic',specialization).actions[0].value,'type2-leak');
  assert.equal(answerKelvinGuide('Explain this topic',specialization).actions[0].section,'Type II');
  assert.equal(answerKelvinGuide('Explain this topic',{currentView:'lab',labTool:'vac'}).actions[0].value,'ch15');
  assert.equal(answerKelvinGuide('Explain this topic',{currentView:'lab',labTool:'figures',labFigure:11}).actions[0].value,'ch11');
  assert.equal(answerKelvinGuide('Explain this topic',{currentView:'chart'}).actions[0].id,'chart');
  assert.equal(answerKelvinGuide('Explain this topic',{currentView:'reel'}).actions[0].id,'reel');
  assert.equal(answerKelvinGuide('Explain this topic',{currentView:'path',activeTrail:'type3',nextTypeLesson:'bad-id'}).kind,'fallback');
  assert.equal(answerKelvinGuide('Explain this topic',{currentView:'path',activeTrail:'core',coreChapter:16}).kind,'fallback');
});

test('a follow-up uses an actual prior concept and opens a matching example', () => {
  const context = {currentView:'path',activeTrail:'core',coreChapter:9,nextTitle:'Earth’s shield'};
  const prev = answerKelvinGuide('What is superheat?',context);
  const follow = answerKelvinGuide('Show me an example',{...context,previousAnswer:prev});
  assert.equal(follow.title,'Superheat');
  assert.equal(follow.actions[0].value,'pt');
  assert.equal(follow.actions[1].value,'ch7');
  const type = answerKelvinGuide('Type III freeze risk');
  const related = answerKelvinGuide('Tell me more',{...context,previousAnswer:type});
  assert.equal(related.actions[0].value,'type3-freeze');
  const sight = answerKelvinGuide('sight glass');
  const sightMore = answerKelvinGuide('Tell me more',{previousAnswer:sight});
  assert.equal(sightMore.actions[0].detail,'sight-glass');
  assert.match(sightMore.body,/don’t prove a low charge/);
  const gas = answerKelvinGuide('R-454B');
  assert.equal(answerKelvinGuide('Tell me more',{previousAnswer:gas}).title,'R-454B');
  assert.equal(answerKelvinGuide('Explain this',{previousAnswer:{kind:'lesson',actions:[{id:'typeLesson',section:'fake',value:'fake'}]}}).kind,'fallback');
});

test('the Guide cannot provide contextual help in a proctored mode or supply answer keys', () => {
  const context = {currentView:'path',activeTrail:'core',coreChapter:9,nextTitle:'Earth’s shield', assessmentLocked:true};
  const locked = answerKelvinGuide('What is superheat?', context);
  assert.equal(locked.kind,'fallback');
  assert.deepEqual(locked.actions,[]);
  assert.match(locked.body,/closed-book/);
  assert.equal(answerKelvinGuide('What is the answer to exam question?').kind,'fallback');
  assert.equal(answerKelvinGuide('What is the weather in New York?', {...context, assessmentLocked:false}).kind,'fallback');
});
