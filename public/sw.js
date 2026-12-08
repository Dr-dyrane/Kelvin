const CACHE_NAME = 'kelvin-v41-cache-v100';
const SHELL_FILES = ['/', '/index.html', '/favicon.svg', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shell = await fetch('/index.html', { cache: 'reload' });
    if (!shell.ok) throw new Error('Kelvin shell unavailable');
    const html = await shell.clone().text();
    const assets = Array.from(new Set(
      Array.from(html.matchAll(/(?:src|href)=(["'])(\/assets\/[^"']+)\1/g), (m) => m[2])
    ));
    await cache.addAll([...SHELL_FILES.filter((path) => path !== '/index.html'), ...assets]);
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

// Network first: prefer the current release online; keep a complete local shell.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  const navigation = request.mode === 'navigate';
  const publicAsset = url.pathname.startsWith('/assets/') || SHELL_FILES.includes(url.pathname);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !(navigation || publicAsset)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch {
      const cached = await cache.match(request, { ignoreVary: publicAsset });
      if (cached) return cached;
      if (navigation) return (await cache.match('/index.html')) || Response.error();
      return Response.error();
    }
  })());
});
