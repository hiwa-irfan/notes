const V = 'leaves-c8908bdc7b',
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
// Something was shared to Leaves from another app. It's put away before anything else happens, and the app makes a note of it.
// What says that it's complete comes last, so half of it is never taken for the whole.
const take = async (q) => {
  let ok = 1;
  try {
    const f = await q.formData(),
      c = await caches.open('lv-shared'),
      at = Date.now(),
      id = at + Math.random().toString(36).slice(2, 6),
      files = f.getAll('files').filter((x) => x instanceof File && x.size),
      s = (k) => f.getAll(k).filter((x) => typeof x === 'string').join('\n');
    if (files.length || s('title') || s('text') || s('url')) {
      for (const [i, x] of files.entries())
        await c.put(`shared/${id}/${i}`, new Response(x, { headers: { 'content-type': x.type || 'application/octet-stream' } }));
      await c.put(
        `shared/${id}/meta`,
        new Response(
          JSON.stringify({
            id,
            at,
            title: s('title'),
            text: s('text'),
            url: s('url'),
            files: files.map((x) => ({ name: x.name || '', type: x.type })),
          }),
        ),
      );
    }
  } catch (x) {
    ok = 0;
  }
  return Response.redirect(new URL(ok ? './?shared=1' : './?shared=no', location).href, 303);
};
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname === new URL('./', location).pathname && u.searchParams.has('share')) {
    e.respondWith(take(e.request));
    return;
  }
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
