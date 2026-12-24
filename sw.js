const V = 'leaves-597e9637aa',
  F = [
    './',
    'index.html',
    'app.js',
    'look.js',
    'config.js',
    'manifest.webmanifest',
    'icon-192.png',
    'icon-512.png',
    'icon-180.png',
  ];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(V)
      .then((c) => c.addAll(F.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('leaves-') && k !== V) await caches.delete(k);
      await self.clients.claim();
      for (const c of await self.clients.matchAll()) c.postMessage('new');
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== 'GET' ||
    u.origin !== location.origin ||
    !u.pathname.startsWith(new URL('./', location).pathname)
  )
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(V);
      if (u.pathname.endsWith('/config.js')) {
        try {
          const r = await fetch(e.request, { cache: 'no-cache' });
          if (r.ok) {
            c.put('config.js', r.clone());
            return r;
          }
        } catch (x) {}
      }
      const h = await c.match(
        e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname) ? 'index.html' : e.request,
        { ignoreSearch: true },
      );
      return h || fetch(e.request);
    })(),
  );
});
