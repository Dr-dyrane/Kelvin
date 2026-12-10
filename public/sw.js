const CACHE_NAME = 'kelvin-v41-cache-v129';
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
    `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
    <meta name="color-scheme" content="light dark"><title>Kelvin unavailable</title>
    <style>
      body{margin:0;display:grid;place-items:center;min-height:100vh;min-height:100dvh;
        font:1rem/1.5 system-ui,sans-serif;text-align:center;background:#f1edf5;color:#282030}
      main{padding:1.5rem;max-width:23rem}.mark{margin:auto;display:grid;place-items:center;
        width:3rem;height:3rem;border-radius:1rem;background:#6e4696;color:#fff;font-size:1.5rem;font-weight:600}
      h1{font-size:1.375rem}a{display:inline-grid;place-items:center;color:inherit;min-height:44px}
      @media(prefers-color-scheme:dark){body{background:#110a10;color:#eee4f4}}
    </style><main><div class="mark" aria-hidden="true">K</div><h1>Kelvin couldn’t open</h1>
    <p>This device doesn’t have a saved copy. Reconnect to open Kelvin and make it available offline.</p>
    <a href="/">Try again</a></main></html>`,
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

    const appNavigation = navigation && APP_PATHS.has(pathname);
    const savedShell = appNavigation ? await cache.match('/index.html') : null;
    let response;
    try {
      // Keep normal requests network-first. On a hung connection a verified
      // installed shell can launch without waiting on network recovery.
      const options = savedShell && typeof AbortSignal !== 'undefined' && AbortSignal.timeout
        ? { signal: AbortSignal.timeout(1500) } : undefined;
      response = await fetch(request, options);
      if (response.ok && !navigation && response.status === 200
        && (!asset || !/^text\/html/i.test(response.headers.get('Content-Type') || ''))) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      if (!navigation || !APP_PATHS.has(pathname) || response.status < 500) return response;
    } catch {}

    if (appNavigation) {
      return savedShell || response || unavailable();
    }
    if (navigation) {
      const missing = await cache.match('/404.html');
      if (missing) return new Response(missing.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      return unavailable();
    }
    return (await cache.match(request, { ignoreVary: true })) || Response.error();
  })());
});

// Every received push is visible. Payloads never contain personal study data
// and notification clicks are restricted to the Kelvin root and review token.
self.addEventListener('push', event => {
  let target, pilot = false;
  try { const data = event.data?.json(); pilot = data?.kind === 'pilot'; target = pilot ? 'study' : data?.target; } catch { /* malformed payload */ }
  event.waitUntil(self.registration.showNotification('Kelvin', {
    body: pilot ? 'Your test notification arrived.' : 'A quick review is ready when you are.',
    tag: pilot ? 'kelvin-push-test' : 'kelvin-study-review',
    icon: '/favicon.svg',
    data: { target: typeof target === 'string' && target.length <= 70 ? target : '' },
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = event.notification.data?.target || 'study';
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type:'window', includeUncontrolled:true });
    const client = windows.find(win => new URL(win.url).origin === self.location.origin);
    if (client) {
      client.postMessage({ type:'kelvin-review', target });
      return client.focus();
    }
    return self.clients.openWindow('/?review=' + encodeURIComponent(target));
  })());
});
