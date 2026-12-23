import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const vercel = JSON.parse(readFileSync(new URL('vercel.json', root)));
const source = readFileSync(new URL('public/sw.js', root), 'utf8');
const missingPage = readFileSync(new URL('public/404.html', root), 'utf8');

function serviceWorker(network, previous = new Map()) {
  const listeners = new Map();
  const cached = new Map();
  const origin = 'https://kelvin.test';
  const key = (x) => new URL(typeof x === 'string' ? x : x.url, origin).pathname;
  const fetch = async (input) => network(key(input));
  const cache = {
    async match(input) { return cached.get(key(input))?.clone(); },
    async put(input, response) { cached.set(key(input), response.clone()); },
    async addAll(values) {
      for (const value of values) {
        const response = await fetch(value);
        assert.ok(response.ok, value);
        await this.put(value, response);
      }
    },
  };
  runInNewContext(source, {
    Response, URL, fetch,
    caches: { keys: async () => [...previous.keys()], open: async name => previous.has(name) ? {match: async input => previous.get(name).get(key(input))?.clone()} : cache },
    self: { addEventListener(name, fn) { listeners.set(name, fn); }, skipWaiting() {}, location: { origin } },
  });
  const invoke = (name, details) => {
    let result;
    listeners.get(name)({ ...details, waitUntil(promise) { result = promise; }, respondWith(promise) { result = promise; } });
    return result;
  };
  return {
    install: () => invoke('install'),
    navigate: (path) => invoke('fetch', { request: { url: origin + path, mode: 'navigate', method: 'GET' } }),
    fetchAsset: (path) => invoke('fetch', { request: { url: origin + path, mode: 'cors', method: 'GET' } }),
    cached,
  };
}

test('deploys a real static 404 without catching unknown URLs in the SPA', () => {
  assert.equal(vercel.outputDirectory, 'dist');
  assert.equal(vercel.rewrites, undefined);
  assert.equal(vercel.routes, undefined);
  assert.match(missingPage, /<h1[^>]*>Page not found<\/h1>/);
  assert.match(missingPage, /<a href="\/">Open Kelvin<\/a>/);
  assert.doesNotMatch(missingPage, /<(?:script|link)[^>]+(?:src|href)=/);
});

test('updates are network first but do not replace the shell paired with the offline assets', async () => {
  const oldShell = '<script type="module" src="/assets/old-hash.js"></script>';
  const newShell = '<script type="module" src="/assets/new-hash.js"></script>';
  let epoch = 'old';
  let available = true;
  let homeStatus = 200;
  const worker = serviceWorker(path => {
    if (!available) throw new TypeError('Offline');
    if (path === '/index.html' || path === '/') return new Response(epoch === 'old' ? oldShell : newShell, { status: homeStatus });
    if (path === '/404.html') return new Response(missingPage);
    if (path.startsWith('/assets/') && !path.includes(epoch)) return new Response('missing', { status: 404 });
    return new Response('asset', { headers: { 'Content-Type': 'text/javascript' } });
  });
  await worker.install();
  assert.ok(worker.cached.has('/assets/old-hash.js'));
  epoch = 'new';
  assert.equal(await (await worker.navigate('/?quick=1')).text(), newShell);
  assert.equal(await (await worker.navigate('/index.html')).text(), newShell);
  homeStatus = 502;
  assert.equal(await (await worker.navigate('/')).text(), oldShell);
  assert.equal((await worker.fetchAsset('/assets/not-an-app-chunk.js')).status, 404);
  available = false;
  assert.equal(await (await worker.navigate('/?quick=1')).text(), oldShell);
  assert.equal(await (await worker.fetchAsset('/assets/old-hash.js')).text(), 'asset');
  const missing = await worker.navigate('/wrong-url');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Page not found/);
  worker.cached.clear();
  assert.equal((await worker.navigate('/')).status, 503);
});

test('a missing asset or HTML response is not cached as an app chunk', async () => {
  const worker = serviceWorker((path) => new Response(path === '/assets/missing.js' ? 'not found' : 'Not actually JS', {
    status: path === '/assets/missing.js' ? 404 : 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  }));
  assert.equal((await worker.fetchAsset('/assets/missing.js')).status, 404);
  assert.equal((await worker.fetchAsset('/assets/html-instead.js')).status, 200);
  assert.equal(worker.cached.size, 0);
});

test('old live tabs can fetch their exact lazy assets after a deployment, not a stale shell', async () => {
  const previous = new Map([
    ['kelvin-v41-cache-v650', new Map([['/assets/old-game.js',new Response('old game',{headers:{'Content-Type':'text/javascript'}})],['/index.html',new Response('old shell')],['/assets/bad.js',new Response('wrong type',{headers:{'Content-Type':'text/html'}})]])],
  ]);
  const worker=serviceWorker(path=>new Response(path==='/'||path==='/index.html'?'new shell':'not found',{status:path==='/'||path==='/index.html'?200:404}),previous);
  assert.equal(await (await worker.fetchAsset('/assets/old-game.js')).text(),'old game');
  assert.equal((await worker.fetchAsset('/assets/bad.js')).status,404);
  assert.equal(await (await worker.navigate('/')).text(),'new shell');
});
