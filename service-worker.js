/* BER-ASN PWA Service Worker */
const APP_VERSION = '2026.12.10.4';
const CACHE_NAME = `berasn-app-${APP_VERSION}`;
const SCOPE_URL = self.registration.scope;
const INDEX_URL = new URL('index.html', SCOPE_URL).href;
const VERSION_URL = new URL('version.json', SCOPE_URL).href;
const SHELL_URLS = [
  new URL('./', SCOPE_URL).href,
  INDEX_URL,
  new URL('manifest.webmanifest', SCOPE_URL).href,
  new URL('icons/icon-192.png', SCOPE_URL).href,
  new URL('icons/icon-512.png', SCOPE_URL).href,
  VERSION_URL
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Cache shell; index is refreshed explicitly on every new release.
    for (const url of SHELL_URLS) {
      try {
        const request = url === INDEX_URL ? new Request(url + '?pwa=' + APP_VERSION, {cache:'reload'}) : new Request(url, {cache:'reload'});
        const response = await fetch(request);
        if (response.ok) await cache.put(url, response.clone());
      } catch (_) { /* A later online visit can fill missing optional shell files. */ }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('berasn-app-') && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'BERASN_APPLY_UPDATE') return;
  const port = event.ports?.[0];
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const [pageResponse, versionResponse] = await Promise.all([
        fetch(INDEX_URL + '?update=' + Date.now(), {cache:'no-store'}),
        fetch(VERSION_URL + '?update=' + Date.now(), {cache:'no-store'})
      ]);
      if (!pageResponse.ok || !versionResponse.ok) throw new Error('Update fetch failed');
      const versionInfo = await versionResponse.clone().json();
      if (String(versionInfo.version) !== String(event.data.version)) throw new Error('Version mismatch');
      await cache.put(INDEX_URL, pageResponse.clone());
      await cache.put(SCOPE_URL, pageResponse.clone());
      await cache.put(VERSION_URL, versionResponse.clone());
      port?.postMessage({ok:true, version:versionInfo.version});
    } catch (error) {
      port?.postMessage({ok:false, message:String(error)});
    }
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (url.href.split('?')[0] === VERSION_URL) {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const fresh = await fetch(request, {cache:'no-store'});
          if (fresh.ok) { await cache.put(VERSION_URL, fresh.clone()); return fresh; }
        } catch (_) {}
        return (await cache.match(VERSION_URL)) || Response.error();
      })());
      return;
    }
    if (request.mode === 'navigate') {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = (await cache.match(INDEX_URL)) || (await cache.match(SCOPE_URL));
        if (cached) return cached;
        try {
          const fresh = await fetch(request);
          if (fresh.ok) { await cache.put(INDEX_URL, fresh.clone()); return fresh; }
          return fresh;
        } catch (_) { return Response.error(); }
      })());
      return;
    }
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, {ignoreSearch:true});
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch (_) { return cached || Response.error(); }
    })());
    return;
  }
  // Cache CDN assets after their first successful online load (Tailwind, Mammoth, fonts).
  if (['cdn.tailwindcss.com','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) await cache.put(request, response.clone());
        return response;
      } catch (_) { return cached || Response.error(); }
    })());
  }
});
