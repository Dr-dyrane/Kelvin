import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { answerKelvinGuide, getKelvinGreeting } from '../src/kelvinGuide.js';

test('Kelvin welcomes beginners without sending them into assessment', () => {
  const fresh = getKelvinGreeting({ basicsPrimary: true, dueCount: 2 });
  assert.deepEqual([fresh.action.id, fresh.action.value, fresh.narration], ['diagram', 'basics', 'guide-welcome']);
  const resume = getKelvinGreeting({ basicsPrimary: true, basicsStarted: true });
  assert.deepEqual([resume.action.id, resume.action.value, resume.narration], ['diagram', 'basics', 'guide-resume']);
  assert.equal(getKelvinGreeting({ dueCount: 2, nextTitle: 'A chiller lesson' }).action.id, 'study');
  assert.equal(getKelvinGreeting({ nextTitle: 'A chiller lesson' }).action.id, 'continue');
  assert.equal(getKelvinGreeting({}).action.id, 'quick');
  assert.equal(answerKelvinGuide('how do I use the P/T chart?').narration, 'guide-chart');
  assert.equal(answerKelvinGuide('Proctor').narration, undefined);
});

test('all Guide clips have matching captions and are installed for offline use', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const scripts = JSON.parse(read('src/guideNarrationScript.json'));
  const timing = JSON.parse(read('src/guideNarrationTiming.json'));
  const worker = read('public/sw.js');
  assert.deepEqual(Object.keys(scripts), Object.keys(timing));
  let bytes = 0;
  for (const id of Object.keys(scripts)) {
    assert(worker.includes("'" + id + "'"));
    assert.equal(timing[id].length, scripts[id].length);
    assert.equal(timing[id][0], 0);
    assert(timing[id].every((n, i, all) => !i || n > all[i-1]));
    const size = statSync(new URL(`../public/lesson-audio/${id}.mp3`, import.meta.url)).size;
    assert(size > 10000);
    bytes += size;
  }
  assert(bytes < 300_000);
});
