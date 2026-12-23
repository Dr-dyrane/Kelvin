const CACHE_NAME = 'kelvin-v41-cache-v652';
const SHELL_PREFIX = 'kelvin-v41-cache-v';
const isRecentShell = key => key !== CACHE_NAME && /^kelvin-v41-cache-v\d+$/.test(key) && Number(key.slice(SHELL_PREFIX.length)) >= 644;
const AUDIO_CACHE = 'kelvin-narration-edition-1';
const APP_PATHS = new Set(['/', '/index.html']);
const PUBLIC_FILES = new Set(['/favicon.svg', '/manifest.webmanifest', '/404.html']);

const NARRATION = new Set(['overview', 'cycle', 'sides', 'chart', 'tools', 'gauges', 'units',
  'walk-indoor', 'walk-compressor', 'walk-outdoor', 'walk-meter',
  'guide-welcome', 'guide-resume', 'guide-trail', 'guide-review', 'guide-quick', 'guide-chart']
  .map(topic => '/lesson-audio/' + topic + '.mp3'));

function isNarration(path) {
  return NARRATION.has(path) || /^\/lesson-audio\/core-c(?:[1-9]|1[0-6])_[12]-(?:learn|exam)\.mp3$/.test(path);
}

async function narrationResponse(request, cache) {
  const path = new URL(request.url).pathname;
  let cached = await cache.match(path);
  if (!cached) {
    try {
      const full = await fetch(path, typeof AbortSignal !== 'undefined' && AbortSignal.timeout
        ? { signal: AbortSignal.timeout(6500) } : undefined);
      if (!full.ok || !/^audio\//i.test(full.headers.get('Content-Type') || '')) return Response.error();
      if (full.status !== 200) return Response.error();
      await cache.put(path, full.clone()).catch(() => {});
      cached = full;
    } catch { return Response.error(); }
  }
  const range = request.headers.get('Range');
  if (!range) return cached;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  const body = await cached.arrayBuffer();
  const size = body.byteLength;
  const last = size - 1;
  const start = match?.[1] ? Number(match[1]) : Math.max(size - Number(match?.[2] ?? 0), 0);
  const end = match?.[1] && match[2] ? Math.min(Number(match[2]), last) : last;
  const headers = { 'Accept-Ranges': 'bytes', 'Content-Type': 'audio/mpeg' };
  if (!match || start > end || start >= size) {
    return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
  }
  return new Response(body.slice(start, end + 1), { status: 206, headers: {
    ...headers, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`,
  } });
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shell = await fetch('/index.html', { cache: 'reload' });
    if (!shell.ok) throw new Error('Kelvin shell unavailable');
    const html = await shell.clone().text();
    const gameAssets = Array.from(html.matchAll(/<link\b[^>]*href="(\/assets\/[^"]+)"[^>]*data-kelvin-game-asset[^>]*>/g),m=>m[1]);
    const assets = Array.from(new Set(
      Array.from(html.matchAll(/(?:src|href)=(["'])(\/assets\/[^"']+)\1/g), (m) => m[2])
    ));
    // A font fetch must not turn a readable app into an install failure.
    const fonts = assets.filter(path => path.endsWith('.woff2'));
    await cache.addAll([...PUBLIC_FILES, ...assets.filter(path => !fonts.includes(path) && !gameAssets.includes(path))]);
    await Promise.allSettled(fonts.map(path => cache.add(path)));
    await Promise.allSettled(gameAssets.map(path => cache.add(path)));
    // An unavailable clip must never prevent the written lesson from installing.
    const audio = await caches.open(AUDIO_CACHE).catch(() => null);
    if (audio) await Promise.allSettled([...NARRATION].map(async path => {
      if (await audio.match(path)) return;
      const clip = await fetch(path, typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(4000) } : undefined);
      if (clip.status === 200 && /^audio\//i.test(clip.headers.get('Content-Type') || '')) await audio.put(path, clip);
    }));
    // Keep the installed shell paired with the files this worker precached.
    // Don't overwrite it with newer HTML before its own cache is ready.
    await cache.put('/index.html', shell);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // Keep existing downloads when only the app shell changes. Migrate the
    // immediately previous release, which stored narration in its shell cache.
    if (keys.includes('kelvin-v41-cache-v148')) {
      try {
        const previous = await caches.open('kelvin-v41-cache-v148');
        const audio = await caches.open(AUDIO_CACHE);
        const oldTracks = (await previous.keys()).filter(request => isNarration(new URL(request.url).pathname));
        await Promise.allSettled(oldTracks.map(async request => {
          const path = new URL(request.url).pathname;
          if (await audio.match(path)) return;
          const clip = await previous.match(request);
          if (clip?.status === 200 && /^audio\//i.test(clip.headers.get('Content-Type') || '')) await audio.put(path, clip);
        }));
      } catch {}
    }
    // Existing tabs can still execute the older build after activation. Keep
    // two previous releases' hashed assets for their lazy imports, without
    // serving an old HTML shell to newly opened tabs. Bound storage growth.
    const prior = keys.filter(isRecentShell)
      .sort((a,b) => Number(b.slice(SHELL_PREFIX.length)) - Number(a.slice(SHELL_PREFIX.length))).slice(0,2);
    await Promise.all(keys.filter(key => key.startsWith('kelvin-') && key !== CACHE_NAME && key !== AUDIO_CACHE && !prior.includes(key)).map(key => caches.delete(key)));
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
  const { origin, pathname, searchParams } = new URL(request.url);
  const navigation = request.mode === 'navigate';
  const narration = !navigation && !searchParams.has('pack') && isNarration(pathname);
  const asset = pathname.startsWith('/assets/');
  if (request.method !== 'GET' || origin !== self.location.origin
    || !(navigation || narration || asset || PUBLIC_FILES.has(pathname))) return;

  event.respondWith((async () => {
    if (narration) {
      const audio = await caches.open(AUDIO_CACHE).catch(() => null);
      return audio ? narrationResponse(request, audio) : fetch(request);
    }
    const cache = await caches.open(CACHE_NAME);
    // Build assets have content hashes; prefer the installed file instead of
    // depending on an older release's files still being on the server.
    if (asset && !navigation) {
      const cached = await cache.match(request, { ignoreVary: true });
      if (cached) return cached;
      // Exact content-hashed URL only. Never fall back to a different build's
      // HTML or a similarly named asset.
      const prior = (await caches.keys()).filter(isRecentShell)
        .sort((a,b) => Number(b.slice(SHELL_PREFIX.length)) - Number(a.slice(SHELL_PREFIX.length))).slice(0,2);
      for (const key of prior) {
        const older = await (await caches.open(key)).match(request, {ignoreVary:true});
        if (older && older.ok && !/^text\/html/i.test(older.headers.get('Content-Type') || '')) return older;
      }
    }

    const appNavigation = navigation && APP_PATHS.has(pathname);
    const savedShell = appNavigation ? await cache.match('/index.html') : null;
    // A normal Home Screen launch shouldn't wait for navigation on a weak
    // connection. Start from the installed release and its own hashed assets;
    // the browser can still update the worker for the next visit.
    // Explicit reloads and links with parameters retain network-first behavior.
    const freshRequest = request.cache === 'reload' || request.cache === 'no-cache';
    if (savedShell && pathname === '/' && !searchParams.toString() && !freshRequest) return savedShell;
    let response;
    try {
      // First visits and explicit reloads still go to the network; installed
      // sessions keep a timeout fallback on those requests.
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
