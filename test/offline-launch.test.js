import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('the branded launch is HTML, includes inline art, and respects reduced motion', () => {
  const source = read('index.html');
  const start = source.indexOf('<div id="kelvin-boot">');
  const end = source.indexOf('<script>', start);
  assert.notEqual(start, -1);
  assert(end > start);
  const shell = source.slice(start, end);
  assert.match(shell, /<svg[^>]*viewBox=/);
  assert.match(shell, /role="status">Opening Kelvin…<\/p>/);
  assert.match(shell, /class="kelvin-boot-dots"><i><\/i><i><\/i><i><\/i>/);
  assert.doesNotMatch(shell, /stroke=|kelvin-boot-wordmark|kelvin-boot-spinner/);
  assert.doesNotMatch(shell, /<(?:link|img|script)[^>]*(?:src|href)=/);
  assert.match(source, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(source, /id="root"><\/div>\s*<div id="kelvin-boot">/);
  assert.match(source, /#kelvin-boot\[data-app-ready\] \{ pointer-events: none/);
  assert.match(source, /@keyframes kelvin-boot-handoff \{ from \{ opacity: 1; \} to \{ opacity: 0; \}/);
  assert.match(shell, /role="status"/);
  assert.match(shell, />Try again<\/button>/);
});

test('a stalled installed launch hands off to its own cached shell', async () => {
  const route = 'https://kelvin.test/?review=core';
  let listener, budget, returned;
  runInNewContext(read('public/sw.js'), {
    URL, Response,
    AbortSignal: { timeout(ms) { budget = ms; return 'fallback test token'; } },
    fetch: async (request, options) => {
      assert.equal(request.url, route);
      assert.equal(options.signal, 'fallback test token');
      throw new Error('timeout');
    },
    caches: { open: async () => ({ match: async path => {
      assert.equal(path, '/index.html');
      return new Response('installed Kelvin shell');
    } }) },
    self: { location: { origin: 'https://kelvin.test' }, addEventListener(name, fn) {
      if (name === 'fetch') listener = fn;
    } },
  });
  listener({ request: { url: route, method: 'GET', mode: 'navigate' },
    respondWith(promise) { returned = promise; } });
  assert.equal(await (await returned).text(), 'installed Kelvin shell');
  assert.equal(budget, 1500);
});

test('ordinary launch starts from the paired installed release without fetching HTML', async () => {
  let listener, returned, fetchCount = 0;
  runInNewContext(read('public/sw.js'), {
    URL, Response, AbortSignal,
    fetch: async () => { ++fetchCount; return new Response('fresh Kelvin shell'); },
    caches: { open: async () => ({ match: async () => new Response('installed Kelvin shell') }) },
    self: { location: { origin: 'https://kelvin.test' }, addEventListener(name, fn) {
      if (name === 'fetch') listener = fn;
    } },
  });
  const navigate = (url, cache) => {
    listener({ request: { url, method: 'GET', mode: 'navigate', cache },
      respondWith(promise) { returned = promise; } });
    return returned.then(response => response.text());
  };
  assert.equal(await navigate('https://kelvin.test/', 'default'), 'installed Kelvin shell');
  assert.equal(fetchCount, 0, 'a normal launch does not wait for the document request');
  assert.equal(await navigate('https://kelvin.test/', 'reload'), 'fresh Kelvin shell');
  assert.equal(await navigate('https://kelvin.test/?retry=1', 'default'), 'fresh Kelvin shell');
  assert.equal(fetchCount, 2);
});
