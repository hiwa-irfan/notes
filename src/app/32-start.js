/* Start */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker
    .register('sw.js')
    .then((r) => {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && r) r.update().catch(() => {});
      });
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data !== 'new') return;
    if (!had) {
      had = true;
      return;
    }
    {
      toast('A new version is ready.', async () => {
        await saveNow();
        location.reload();
      });
      $('toast').querySelector('button').textContent = 'Open it';
    }
  });
}
async function rescue() {
  try {
    const k = await tx('kv', 'readonly', (s) => s.get('rec'));
    if (!k || !k.t || R || Date.now() - k.last < 4000) return;
    const C = [];
    for (let i = 0; i < k.c; i++) {
      const b = await mGet('rec:' + k.t + ':' + i);
      if (b) C.push(b);
    }
    if (C.length > 1) {
      add({
        t: 'Voice note, saved after a stop ' + full8(k.t),
        audio: new Blob(C, { type: k.type }),
        sec: k.c,
        at: k.t,
        made: k.t,
      });
      await saveNow();
      draw();
      toast('A recording that was cut off is saved.');
    }
    await tx(['kv', 'media'], 'readwrite', (a, m) => {
      a.delete('rec');
      for (let i = 0; i <= k.c; i++) m.delete('rec:' + k.t + ':' + i);
    });
  } catch (e) {}
}
let WANT = '';
const wantOpen = () => {
  if (!WANT) return;
  const n = N.find((x) => x.f === WANT || x.nf === WANT);
  if (n) {
    WANT = '';
    open(n, false);
  }
};
addEventListener(
  'hashchange',
  (e) => {
    const m = location.hash.match(/^#open=([\w-]{10,})$/);
    if (m) {
      e.stopImmediatePropagation();
      history.replaceState(null, '', HOME);
      WANT = m[1];
      wantOpen();
      if (WANT) sync().then(wantOpen);
    } else if (['#quick', '#talk', '#type', '#ink', '#random'].includes(location.hash)) {
      const h = location.hash.slice(1);
      e.stopImmediatePropagation();
      history.replaceState(null, '', HOME);
      h === 'quick' ? quick() : h === 'talk' ? talk() : h === 'ink' ? inkNew(null) : h === 'random' ? A.random() : zenOpen('type', '');
    }
  },
  true,
);
async function start() {
  const q0 = new URLSearchParams(location.search),
    h = location.hash.slice(1);
  const wm = h.match(/^open=([\w-]{10,})$/);
  if (wm) WANT = wm[1];
  if (location.search || wm || ['quick', 'talk', 'type', 'ink', 'random'].includes(h))
    history.replaceState(null, '', HOME + (location.search ? '' : ''));
  if (h === 'trash' || h === 'cols' || VS.some((x) => x[0] === h)) view = h;
  await alStart();
  let s = await load();
  // Notes and Trash together: one without the other could be saved over what is stored
  const bin = (await kvGet('bin').catch(() => 0)) || [];
  s = unjot(s, bin);
  N = s;
  BIN = bin.filter((b) => !s.some((n) => n.id === b.id));
  try {
    SY.folder = (await kvGet('folder')) || null;
    SY.auth = (await kvGet('auth')) || null;
    SY.last = (await kvGet('last')) || 0;
    GK = (await kvGet('groq')) || '';
    TQ = (await kvGet('trq')) || [];
    WM = (await kvGet('wmodel')) || null;
    WBY = (await kvGet('wby')) || 'near';
    IQ = (await kvGet('inkq')) || [];
    COL = (await kvGet('cols')) || [];
    SEC = (await kvGet('secs')) || [];
    TWAS = await kvGet('tagsWas');
    KEYS = (await kvGet('lock')) || [];
    BIO = (await kvGet('bio')) || null;
    goneWipe();
    if (!SY.folder && BIN.some((b) => b.bin < Date.now() - MON)) {
      BIN = BIN.filter((b) => b.bin >= Date.now() - MON);
      await saveBin();
    }
  } catch (e) {}
  if (document.fonts) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 500))]);
  clearTimeout(sk);
  draw();
  paintSync();
  if (SY.auth || s.length) keepAll();
  if (s.length) save();
  rescue();
  inkRescue().then(() => setTimeout(inkText, 4000));
  setTimeout(textRun, 3000);
  setTimeout(warm8, 1800);
  setTimeout(keepPhotos, 9000);
  if (s.length > 1 && matchMedia('(pointer:coarse)').matches && !ls('leaves-held'))
    setTimeout(() => {
      if ($('toast').hidden && view === 'notes' && !document.querySelector('dialog[open]')) {
        ls('leaves-held', '1');
        toast('Hold a note to select it and others.');
      }
    }, 4000);
  if (q0.get('state')) {
    let p = {};
    try {
      p = JSON.parse(ls('leaves-pkce') || '{}');
    } catch (e) {}
    ls('leaves-pkce', null);
    if (p.s !== q0.get('state')) SY.err = 'auth';
    else if (q0.get('code')) {
      SY.err = '';
      try {
        await useCode(q0.get('code'), p.v, p.h);
        if (!SY.folder) {
          A.drive();
          fd = { path: [{ id: 'root', name: 'My Drive' }] };
          fdDraw();
        } else draw();
      } catch (e) {
        SY.err = e.code;
        SY.msg = e.message;
        A.drive();
      }
    } else {
      SY.err = q0.get('error') === 'access_denied' ? '' : 'auth';
      A.drive();
    }
    paintSync();
  } else if (q0.get('text') || q0.get('title') || q0.get('url')) {
    add(sharedText({ title: q0.get('title'), text: q0.get('text'), url: q0.get('url') }));
    draw();
    toast('Saved as a note');
  }
  if (q0.get('shared') === 'no') toast("That couldn't be saved. Your device may be full. Please share it again.");
  await inbox().catch(() => {});
  if (h === 'quick') quick();
  else if (h === 'type') zenOpen('type', '');
  else if (h === 'talk') talk();
  else if (h === 'ink') inkNew(null);
  wantOpen();
  sync().then(wantOpen);
}
start();
