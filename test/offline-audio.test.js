import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { AUDIO_CACHE, AUDIO_PACK, fillAudioPack, savedAudio } from '../src/offlineAudioPack.js';

const root = rel => new URL('../' + rel, import.meta.url);
const clip = () => new Response('test audio', { headers: { 'Content-Type': 'audio/mpeg' } });
function sampleCache(initial = []) {
  const saved = new Map(initial);
  const key = path => new URL(typeof path === 'string' ? path : path.url, 'https://kelvin.test').pathname;
  return {
    keys: async () => [...saved.keys()].map(path => new Request('https://kelvin.test' + path)),
    match: async path => saved.get(key(path))?.clone(),
    put: async (path, response) => { saved.set(key(path), response.clone()); },
  };
}
function worker(caches) {
  const handlers = {};
  const ctx = vm.createContext({ Request, Response, URL, caches, self: {
    addEventListener: (name, handler) => { handlers[name] = handler; }, clients: { claim: async () => {} },
  } });
  vm.runInContext(readFileSync(root('public/sw.js'), 'utf8'), ctx);
  return { ctx, handlers };
}

test('the download covers every shipped clip and the worker plays them from the same cache', () => {
  const { ctx } = worker();
  const files = readdirSync(root('public/lesson-audio')).filter(f => f.endsWith('.mp3')).map(f => '/lesson-audio/' + f);
  assert.deepEqual([...AUDIO_PACK].sort(), files.sort());
  assert.equal(vm.runInContext('AUDIO_CACHE', ctx), AUDIO_CACHE);
  assert(AUDIO_PACK.every(path => ctx.isNarration(path)));
  assert(!ctx.isNarration('/lesson-audio/example.mp3'));
});
test('interrupted downloads keep completed audio and retry only missing clips', async () => {
  const paths = AUDIO_PACK.slice(0, 7);
  const cache = sampleCache([[paths[0], clip()]]);
  const first = await fillAudioPack(cache, async path => {
    assert.notEqual(path, paths[0]);
    if (path === paths[2]) return new Response('stale shell', { headers: { 'Content-Type': 'text/html' } });
    return clip();
  }, undefined, paths);
  assert(first > 1 && first < paths.length);
  const alreadySaved = new Set(await savedAudio(cache, paths));
  const count = await fillAudioPack(cache, async path => {
    assert(!alreadySaved.has(path));
    return clip();
  }, undefined, paths);
  assert.equal(count, paths.length);
});
test('updating the shell migrates old audio and does not delete the permanent audio cache', async () => {
  const path = '/lesson-audio/core-c2_1-exam.mp3';
  const old = 'kelvin-v41-cache-v148';
  const audio = sampleCache();
  const map = new Map([[old, sampleCache([[path, clip()], ['/index.html', new Response('shell')]])], [AUDIO_CACHE, audio]]);
  const { handlers } = worker({
    keys: async () => [...map.keys()],
    open: async key => map.get(key),
    delete: async key => map.delete(key),
  });
  let result;
  handlers.activate({ waitUntil: promise => { result = promise; } });
  await result;
  assert(!map.has(old));
  assert(map.has(AUDIO_CACHE));
  assert(await audio.match(path));
  assert.equal(await audio.match('/index.html'), undefined);
});
