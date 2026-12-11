import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import vm from 'node:vm';
import { BASICS_ROUTE, BASICS_CASE } from '../src/refrigerationBasics.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const script = JSON.parse(read('src/basicsNarrationScript.json'));
const timings = JSON.parse(read('src/basicsNarrationTiming.json'));
test('each teaching beat has an offline clip and ordered caption cues', () => {
  const ids = ['overview', ...BASICS_ROUTE.map(({ id }) => id)];
  assert.deepEqual(Object.keys(script), ids);
  assert.deepEqual(Object.keys(timings), ids);
  let bytes = 0;
  for (const id of ids) {
    assert.equal(timings[id].length, script[id].length);
    assert.equal(timings[id][0], 0);
    assert(timings[id].every((n, i, a) => !i || n > a[i - 1]));
    const size = statSync(new URL(`../public/lesson-audio/${id}.mp3`, import.meta.url)).size;
    assert(size > 10000);
    bytes += size;
  }
  assert(bytes < 550_000);
  assert.deepEqual([BASICS_CASE.pressure, BASICS_CASE.saturation, BASICS_CASE.pipe], ['133.1', 45, 55]);
});
test('worker serves a full offline clip and the media byte ranges Safari requests', async () => {
  const ctx = vm.createContext({ self: { addEventListener() {} }, Request, Response, URL });
  vm.runInContext(read('public/sw.js').toString(), ctx);
  const bytes = read('public/lesson-audio/overview.mp3');
  const cache = { match: async () => new Response(bytes, { headers: { 'Content-Type': 'audio/mpeg' } }) };
  for (const [range, status, length] of [[null, 200, bytes.length], ['bytes=0-1', 206, 2], ['bytes=-5', 206, 5], ['bytes=5-', 206, bytes.length - 5], ['bytes=-',416,0], ['bytes=999999-', 416, 0]]) {
    const request = new Request('https://kelvin.test/lesson-audio/overview.mp3', { headers: range ? { Range: range } : {} });
    const response = await ctx.narrationResponse(request, cache);
    assert.equal(response.status, status);
    assert.equal((await response.arrayBuffer()).byteLength, length);
  }
});
