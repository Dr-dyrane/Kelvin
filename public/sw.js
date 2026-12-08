const CACHE_NAME = 'kelvin-v41-cache-v103';
const APP_PATHS = new Set(['/', '/index.html']);
const PUBLIC_FILES = new Set(['/favicon.svg', '/manifest.webmanifest', '/404.html']);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shell = await fetch('/index.html', { cache: 'reload' });
    if (!shell.ok) throw new Error('Kelvin shell unavailable');
    const html = await shell.clone().text();
    const assets = Array.from(new Set(
      Array.from(html.matchAll(/(?:src|href)=(["'])(\/assets\/[^"']+)\1/g), (m) => m[2])
    ));
    await cache.addAll([...PUBLIC_FILES, ...assets]);
    // Keep the installed shell paired with the files this worker precached.
    // Don't overwrite it with newer HTML before its own cache is ready.
    await cache.put('/index.html', shell);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('kelvin-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

function unavailable() {
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>Kelvin unavailable</title><main><h1>Kelvin couldn’t open</h1><p>Reconnect, then <a href="/">try opening Kelvin again</a>.</p></main></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const { origin, pathname } = new URL(request.url);
  const navigation = request.mode === 'navigate';
  const asset = pathname.startsWith('/assets/');
  if (request.method !== 'GET' || origin !== self.location.origin
    || !(navigation || asset || PUBLIC_FILES.has(pathname))) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Build assets have content hashes; prefer the installed file instead of
    // depending on an older release's files still being on the server.
    if (asset && !navigation) {
      const cached = await cache.match(request, { ignoreVary: true });
      if (cached) return cached;
    }

    let response;
    try {
      response = await fetch(request);
      if (response.ok && !navigation && response.status === 200
        && (!asset || !/^text\/html/i.test(response.headers.get('Content-Type') || ''))) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      if (!navigation || !APP_PATHS.has(pathname) || response.status < 500) return response;
    } catch {}

    if (navigation && APP_PATHS.has(pathname)) {
      return (await cache.match('/index.html')) || response || unavailable();
    }
    if (navigation) {
      const missing = await cache.match('/404.html');
      if (missing) return new Response(missing.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      return unavailable();
    }
    return (await cache.match(request, { ignoreVary: true })) || Response.error();
  })());
});
