import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import vm from 'node:vm';
import { CHAPTERS } from '../src/syllabus.js';

const file = path => new URL('../' + path, import.meta.url);
test('every Core teaching beat has a matching clip in each lens', () => {
  const beats = CHAPTERS.flatMap(ch => ch.beats.filter(b => b.kind === 'teach'));
  assert.equal(beats.length, 32);
  for (const { id } of beats) for (const lens of ['learn','exam']) {
    const clip = file(`public/lesson-audio/core-${id}-${lens}.mp3`);
    assert(statSync(clip).size > 6000);
    assert(readFileSync(clip).length > 6000);
  }
  assert(!/speechSynthesis|SpeechSynthesisUtterance/.test(readFileSync(file('src/appHooks.js'), 'utf8')));
});

test('a Core audio range request fetches once and saves the full clip for offline reuse', async () => {
  const bytes = readFileSync(file('public/lesson-audio/core-c2_1-learn.mp3'));
  const map = new Map();
  const cache = { match: async key => map.get(key)?.clone(), put: async (key, result) => map.set(key, result) };
  let requests = 0;
  const ctx = vm.createContext({self:{addEventListener(){}}, Request, Response, URL, AbortSignal,
    fetch: async (path) => { requests++; assert.equal(path, '/lesson-audio/core-c2_1-learn.mp3'); return new Response(bytes, {headers:{'Content-Type':'audio/mpeg'}}); }});
  vm.runInContext(readFileSync(file('public/sw.js'), 'utf8'), ctx);
  const clip = 'https://kelvin.test/lesson-audio/core-c2_1-learn.mp3';
  const r = await ctx.narrationResponse(new Request(clip, {headers:{Range:'bytes=0-1'}}), cache);
  assert.equal(r.status, 206);
  assert.equal((await r.arrayBuffer()).byteLength, 2);
  const offline = await ctx.narrationResponse(new Request(clip), cache);
  assert.equal((await offline.arrayBuffer()).byteLength, bytes.length);
  assert.equal(requests, 1);
});
