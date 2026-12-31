const V = 'leaves-470df754ae',
  // The part that runs a Whisper model. Kept the first time it's used, and only fetched again when it changes.
  W = 'lv-whisper-62f63d75a6',
  // Fonts are kept from one version of the app to the next
  T = 'lv-fonts-bcc878f654',
  G = ['fonts/atkinson.woff2', 'fonts/courier-bold.woff2', 'fonts/courier.woff2', 'fonts/figtree.woff2', 'fonts/google-sans-italic.woff2', 'fonts/google-sans.woff2', 'fonts/literata.woff2', 'fonts/nunito.woff2', 'fonts/vazirmatn.woff2'],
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
    (async () => {
      const c = await caches.open(V),
        t = await caches.open(T),
        need = [];
      for (const f of G) if (!(await t.match(f))) need.push(new Request(f, { cache: 'reload' }));
      await Promise.all([c.addAll(F.map((f) => new Request(f, { cache: 'reload' }))), t.addAll(need)]);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if ((k.startsWith('leaves-') && k !== V) || (k.startsWith('lv-whisper-') && k !== W) || (k.startsWith('lv-fonts-') && k !== T)) await caches.delete(k);
      await self.clients.claim();
      for (const c of await self.clients.matchAll()) c.postMessage('new');
    })(),
  ),
);
// Tells the browser to keep the app apart from other sites, which lets the Whisper model use several cores.
// GitHub Pages can't send these headers itself.
const apart = (r) => {
  if (!r || !r.status || r.type === 'opaque' || r.type === 'opaqueredirect') return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  return new Response([101, 204, 205, 304].includes(r.status) ? null : r.body, {
    status: r.status,
    statusText: r.statusText,
    headers: h,
  });
};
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
            return apart(r);
          }
        } catch (x) {}
      }
      if (u.pathname.includes('/whisper/')) {
        const w = await caches.open(W),
          k = await w.match(e.request, { ignoreSearch: true });
        if (k) return apart(k);
        const r = await fetch(e.request, { cache: 'no-cache' });
        if (r.ok) await w.put(e.request, r.clone()).catch(() => {});
        return apart(r);
      }
      if (u.pathname.includes('/fonts/')) return apart((await (await caches.open(T)).match(e.request, { ignoreSearch: true })) || (await fetch(e.request)));
      const h = await c.match(
        e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname) ? 'index.html' : e.request,
        { ignoreSearch: true },
      );
      return apart(h || (await fetch(e.request)));
    })(),
  );
});
