/* Locked notes. The text, title and tags are encrypted on this device before anything is stored or sent.
   A random key does that. The password only opens the key, so it can be changed without touching the notes. */
let KEYS = [],
  BIO = null,
  LN = null,
  LX = null,
  LTH = null,
  ltm = 0,
  lat = 0,
  lhid = 0,
  LBUSY = false;
const KEYF = 'Leaves lock.json',
  DK = new Map(),
  TE = new TextEncoder(),
  TDC = new TextDecoder(),
  b64e = (u) => {
    let s = '';
    u = new Uint8Array(u);
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  },
  b64d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
  rb = (n) => crypto.getRandomValues(new Uint8Array(n)),
  aes = (r) => crypto.subtle.importKey('raw', r, 'AES-GCM', false, ['encrypt', 'decrypt']);
const passKey = async (p, salt, it) =>
    crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it },
      await crypto.subtle.importKey('raw', TE.encode(p.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']),
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    ),
  enc8 = async (k, d) => {
    const iv = rb(12);
    return b64e(iv) + '.' + b64e(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, d));
  },
  dec8 = async (k, s) => {
    const [a, b] = s.split('.');
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(a) }, k, b64d(b)));
  };
const hold8 = async (kid, raw) => DK.set(kid, { raw, key: await aes(raw) }),
  wrap8 = async (p, raw) => {
    const salt = rb(16),
      it = 600000;
    return { salt: b64e(salt), it, w: await enc8(await passKey(p, salt, it), raw), at: Date.now() };
  },
  keySave = async () => {
    await kvPut('lock', KEYS);
    await kvPut('lockM');
    wantSync();
  };
const seal = async (o) => {
    const [kid, d] = [...DK][0];
    return kid + '.' + (await enc8(d.key, TE.encode(JSON.stringify(o))));
  },
  unseal = async (s) => {
    const i = s.indexOf('.'),
      d = DK.get(s.slice(0, i));
    if (!d) throw Error('locked');
    return JSON.parse(TDC.decode(await dec8(d.key, s.slice(i + 1))));
  };
const openKid = (n) => DK.has((n.en || '').split('.')[0]);
async function tryPass(p) {
  let ok = false;
  for (const k of KEYS)
    try {
      await hold8(k.kid, await dec8(await passKey(p, b64d(k.salt), k.it), k.w));
      ok = true;
    } catch (e) {}
  return ok;
}
async function showTitles() {
  for (const n of N.concat(BIN))
    if (n.lk && openKid(n) && n._le !== n.en)
      try {
        const o = await unseal(n.en);
        n._lt = o.t || o.b.trim().split('\n')[0].slice(0, 60) || 'Empty note';
        n._le = n.en;
      } catch (e) {}
  if (!cur || docked()) draw();
}
const stay = () => {
  lat = Date.now();
  clearTimeout(ltm);
  if (DK.size) ltm = setTimeout(() => (Date.now() - lat >= 295e3 ? lockNow() : stay()), 3e5);
};
async function lockNow() {
  clearTimeout(ltm);
  if ($('lk').open && LX) await lkSave();
  LX = null;
  DK.clear();
  for (const n of N.concat(BIN)) {
    delete n._lt;
    delete n._le;
  }
  if ($('lk').open) $('lk').close();
  draw();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    lhid = Date.now();
    if (LX) lkSave();
  } else if (DK.size && Date.now() - lhid > 6e4) lockNow();
});
for (const k of ['pointerdown', 'keydown'])
  document.addEventListener(
    k,
    () => {
      if (DK.size) lat = Date.now();
    },
    { passive: true, capture: true },
  );
const lockSync = () =>
  shareFile(
    KEYF,
    'lockM',
    () =>
      JSON.stringify(
        {
          about:
            'Opens the locked notes of the Leaves app, together with your password. Do not delete this file: without it locked notes can not be opened.',
          keys: [...KEYS].sort((a, b) => (a.kid < b.kid ? -1 : 1)),
        },
        null,
        1,
      ),
    async (o) => {
      let ch = false;
      for (const k of o.keys || []) {
        if (!k || !k.kid || !k.w) continue;
        const m = KEYS.find((x) => x.kid === k.kid);
        if (!m) {
          KEYS.push(k);
          ch = true;
        } else if (k.at > m.at) {
          Object.assign(m, k);
          ch = true;
        }
      }
      if (ch) await kvPut('lock', KEYS);
    },
    () => !KEYS.length,
  );
/* The sheet */
const lkHead = (t, x = '') => {
  $('lkh').textContent = t;
  $('lkx2').innerHTML = x;
};
const pwIn = (id, l, a) =>
  `<label for="${id}"><h3>${l}</h3></label><input id="${id}" class="fin" type="password" autocomplete="${a}" autocapitalize="off" spellcheck="false">`;
function needKey(then, n) {
  LTH = then;
  if (DK.size && (!n || !n.lk || openKid(n))) {
    stay();
    const f = LTH;
    LTH = null;
    return f();
  }
  if (KEYS.length) {
    lkHead('Locked notes');
    $('lkb').innerHTML =
      `${pwIn('lkp', 'Password', 'current-password')}<p id="lkm" role="alert"></p><div class="syr"><button class="nw" data-lk="open">Unlock</button>${BIO ? '<button class="b" data-lk="bio">Use fingerprint or face</button>' : ''}</div>`;
  } else {
    lkHead('Lock private notes');
    $('lkb').innerHTML =
      `<p>A locked note is scrambled before it is saved, here and in your Drive. Only your password opens it again.</p><p><b>Nobody can reset this password.</b> If you forget it, your locked notes are lost.</p>${pwIn('lkp', 'Choose a password', 'new-password')}${pwIn('lkq', 'Type it once more', 'new-password')}<p id="lkm" role="alert"></p><div class="syr"><button class="nw" data-lk="make">Set password</button></div>`;
  }
  if (!$('lk').open) $('lk').showModal();
  setTimeout(() => $('lkp') && $('lkp').focus(), 60);
  if (KEYS.length && BIO) bioOpen();
}
const lkOn = async () => {
    stay();
    const f = LTH;
    LTH = null;
    await showTitles();
    if (f) await f();
    else $('lk').close();
  },
  lkMsg = (t) => {
    if ($('lkm')) $('lkm').textContent = t;
  };
async function lkMake() {
  const p = $('lkp').value,
    q2 = $('lkq').value;
  if (p.length < 8)
    return lkMsg('Use at least 8 characters. A few words together are easy to remember and hard to guess.');
  if (p !== q2) return lkMsg('The two do not match.');
  if (SY.folder && navigator.onLine)
    try {
      await lockSync();
    } catch (e) {}
  if (KEYS.length) {
    needKey(LTH);
    return lkMsg('You already set a password on another device. Use that one.');
  }
  const raw = rb(32),
    kid = b64u(rb(6));
  KEYS.push({ kid, ...(await wrap8(p, raw)) });
  await keySave();
  await hold8(kid, raw);
  await lkOn();
}
/* Fingerprint or face: the phone's own check gives a secret that opens the key on this device only */
const bioCan = async () => {
    try {
      return (
        !!window.PublicKeyCredential &&
        (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())
      );
    } catch (e) {
      return false;
    }
  },
  prfOf = (c) => {
    const r = c && c.getClientExtensionResults().prf;
    return r && r.results && r.results.first ? new Uint8Array(r.results.first) : null;
  },
  bioGet = (cid8, salt) =>
    navigator.credentials.get({
      publicKey: {
        challenge: rb(32),
        allowCredentials: [{ type: 'public-key', id: cid8 }],
        userVerification: 'required',
        extensions: { prf: { eval: { first: salt } } },
      },
    });
async function bioAdd() {
  try {
    const salt = rb(32),
      c = await navigator.credentials.create({
        publicKey: {
          challenge: rb(32),
          rp: { name: 'Leaves' },
          user: { id: rb(16), name: 'Leaves locked notes', displayName: 'Leaves locked notes' },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred',
          },
          extensions: { prf: { eval: { first: salt } } },
        },
      });
    let s = prfOf(c);
    if (!s) s = prfOf(await bioGet(c.rawId, salt));
    if (!s) {
      toast('This device can not do that yet. Your password still works.');
      return;
    }
    const k = await aes(s),
      K = [];
    for (const [kid, d] of DK) K.push([kid, await enc8(k, d.raw)]);
    BIO = { cid: b64e(c.rawId), salt: b64e(salt), K };
    await kvPut('bio', BIO);
    toast('Fingerprint or face opens your locked notes on this device now.');
  } catch (e) {
    toast('That was not set up. Your password still works.');
  }
  lkFoot();
}
async function bioOpen() {
  try {
    const s = prfOf(await bioGet(b64d(BIO.cid), b64d(BIO.salt)));
    if (!s) throw Error();
    const k = await aes(s);
    for (const [kid, w] of BIO.K) await hold8(kid, await dec8(k, w));
    await lkOn();
  } catch (e) {
    lkMsg('Type your password instead.');
  }
}
/* One locked note */
const lockOpen = (n) =>
  needKey(async () => {
    LN = n;
    try {
      LX = await unseal(n.en);
    } catch (e) {
      lkHead('Locked note');
      $('lkb').innerHTML =
        '<p>This note was locked with another password that this device does not know.</p>';
      if (!$('lk').open) $('lk').showModal();
      return;
    }
    LX._ = JSON.stringify([LX.t, LX.b]);
    lkHead('Locked note', '<button class="b" data-lk="now">Lock now</button>');
    $('lkb').innerHTML =
      `<input id="lkt" placeholder="Title" aria-label="Title" dir="auto" autocomplete="off"><textarea id="lkw" aria-label="Note text" dir="auto" placeholder="Write" spellcheck="true"></textarea>${
        shots(n).length || n.audio
          ? '<p class="smp">Only the words are locked. The photos and recordings of this note can still be seen in your Drive.</p>' +
            shots(n)
              .map((d) => `<img src="${esc(d instanceof Blob ? pic(n) : picOf(n, d))}" alt="">`)
              .join('') +
            (n.audio ? `<audio controls src="${esc(snd(n))}"></audio>` : '')
          : ''
      }<div id="lkf"></div>`;
    $('lkt').value = LX.t;
    $('lkw').value = LX.b;
    $('lkt').oninput = $('lkw').oninput = () => {
      LX.t = $('lkt').value;
      LX.b = $('lkw').value;
      grow8();
      clearTimeout(LX.w8);
      LX.w8 = setTimeout(lkSave, 900);
    };
    lkFoot();
    if (!$('lk').open) $('lk').showModal();
    grow8();
  }, n);
const grow8 = () => {
  const e = $('lkw');
  if (e) {
    const y = $('lkb').scrollTop;
    e.style.height = 'auto';
    e.style.height = Math.max(180, e.scrollHeight + 4) + 'px';
    $('lkb').scrollTop = y;
  }
};
async function lkFoot() {
  if (!$('lkf')) return;
  const c = await bioCan();
  if ($('lkf'))
    $('lkf').innerHTML =
      `<div class="syr"><button class="b" data-lk="off">Take the lock off</button><button class="b" data-lk="bin">Move to Trash</button><button class="b" data-lk="pass">Change password</button>${BIO ? '<button class="b" data-lk="nobio">Stop using fingerprint</button>' : c ? '<button class="b" data-lk="addbio">Open with fingerprint or face</button>' : ''}</div>`;
}
async function lkSave() {
  const n = LN,
    o = LX;
  if (!n || !o) return;
  clearTimeout(o.w8);
  const j = JSON.stringify([o.t, o.b]);
  if (j === o._ || !DK.size) return;
  o._ = j;
  const { t, b, g, fm } = o;
  n.en = await seal({ t, b, g, fm });
  n._lt = t || b.trim().split('\n')[0].slice(0, 60) || 'Empty note';
  n._le = n.en;
  n.at = Date.now();
  await saveNow();
}
$('lk').addEventListener('close', async () => {
  LTH = null;
  if (LX) {
    await lkSave();
    LX = LN = null;
    draw();
  }
  $('lkb').innerHTML = '';
});
/* Put a lock on. The old file has the words in all its versions, so it is replaced by a new one and removed completely. */
function lockIt(n) {
  if (!n) return;
  if (n.x) {
    toast('This one is still a Google Doc. Change something in it first, then lock it.');
    return;
  }
  if (!n.b.trim() && !n.t) {
    toast('Write something first.');
    return;
  }
  const doit = () => {
    lkHead('Lock this note?');
    $('lkb').innerHTML =
      `<p>Its title, text and tags are scrambled. ${SY.folder ? 'The old file in your Drive, with all its older versions, is deleted for good and replaced by the locked one.' : ''}</p><p>You can still open it here with your password. Search, the map and exports leave it out.</p>${shots(n).length || n.audio ? '<p>Its photos and recordings are not locked and stay readable in your Drive.</p>' : ''}<p class="smp">Copies you have elsewhere, such as in Google Keep, Obsidian or an export, are not changed.</p><div class="syr"><button class="nw" data-lk="doit">Lock it</button><button class="b" data-lk="x">Cancel</button></div>`;
    LN = n;
    LX = null;
    if (!$('lk').open) $('lk').showModal();
  };
  needKey(doit);
}
async function lockDo(n) {
  while (SY.run) await nap(80);
  if (cur === n) {
    cur = null;
    undock();
    $('ed').close();
  }
  n.en = await seal({ t: n.t, b: n.b, g: n.g, fm: n.fm || '' });
  const lt = name(n);
  if (n.f || n.nf) n.of = [...(n.of || []), n.f || n.nf];
  n.f = n.nf = n.fn = n.ft = n.md5 = n.rv = n.ck = n.sf = null;
  n.sx = '';
  n.lk = 1;
  n.t = '';
  n.b = '';
  n.g = [];
  n.fm = '';
  n.at = Date.now();
  n._lt = lt;
  n._le = n.en;
  for (const c of COL)
    for (const i of c.items)
      if ((n.of || []).includes(i.r)) {
        i.r = n.id;
        i.t = 'Locked note';
      }
  LN = null;
  $('lk').close();
  await saveNow();
  try {
    localStorage.removeItem('leaves-jot');
  } catch (e) {}
  await goneWipe(true);
  CDY = true;
  await kvPut('cols', COL);
  draw();
  toast('Locked');
}
async function lockOff() {
  const n = LN,
    o = LX;
  while (SY.run) await nap(80);
  n.t = o.t;
  n.b = o.b;
  n.g = o.g || [];
  n.fm = o.fm || '';
  delete n.lk;
  delete n.en;
  delete n._lt;
  delete n._le;
  n.fn = n.ft = null;
  n.at = Date.now();
  LX = LN = null;
  $('lk').close();
  await saveNow();
  draw();
  toast('The lock is off');
}
const goneWipe = (all) =>
  tx('kv', 'readwrite', (s) => {
    const r = s.getAllKeys();
    r.onsuccess = () =>
      r.result
        .filter((k) => String(k).startsWith('gone:'))
        .forEach((k) => {
          if (all) s.delete(k);
          else {
            const g = s.get(k);
            g.onsuccess = () => {
              if (!(g.result && g.result.gone > Date.now() - MON)) s.delete(k);
            };
          }
        });
  }).catch(() => {});
// Old readable files go only after the locked one is safely in Drive
async function dropOld() {
  for (const n of N.concat(BIN))
    if (n.of && n.of.length && n.f && !due(n)) {
      for (const id of n.of.slice()) {
        const r = await api('files/' + id, { method: 'DELETE' }, [404, 403]);
        if (r.status === 403)
          await api(
            'files/' + id,
            { method: 'PATCH', body: '{"trashed":true}', headers: { 'Content-Type': 'application/json' } },
            [404, 403],
          );
        DONE.set(id, Date.now());
        n.of = n.of.filter((x) => x !== id);
      }
      if (!n.of.length) n.of = null;
    }
}
function passDraw() {
  lkHead('Change password');
  $('lkb').innerHTML =
    `${pwIn('lkp', 'New password', 'new-password')}${pwIn('lkq', 'Type it once more', 'new-password')}<p id="lkm" role="alert"></p><div class="syr"><button class="nw" data-lk="pass2">Change it</button><button class="b" data-lk="x">Cancel</button></div>`;
  $('lkp').focus();
}
$('lk').addEventListener('click', async (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('lk') || (b && b.dataset.lk === 'x')) {
    $('lk').close();
    return;
  }
  if (!b || LBUSY) return;
  const k = b.dataset.lk;
  LBUSY = true;
  try {
    if (k === 'open') {
      lkMsg('Opening');
      if (await tryPass($('lkp').value)) await lkOn();
      else {
        lkMsg('That password is not right.');
        $('lkp').select();
      }
    } else if (k === 'make') await lkMake();
    else if (k === 'bio') await bioOpen();
    else if (k === 'now') await lockNow();
    else if (k === 'doit') await lockDo(LN);
    else if (k === 'off') await lockOff();
    else if (k === 'bin') {
      const n = LN;
      await lkSave();
      LX = LN = null;
      $('lk').close();
      toBin([n]);
    } else if (k === 'pass') {
      await lkSave();
      LX = LN = null;
      passDraw();
    } else if (k === 'pass2') {
      const p = $('lkp').value;
      if (p.length < 8) lkMsg('Use at least 8 characters.');
      else if (p !== $('lkq').value) lkMsg('The two do not match.');
      else {
        for (const m of KEYS) if (DK.has(m.kid)) Object.assign(m, await wrap8(p, DK.get(m.kid).raw));
        await keySave();
        $('lk').close();
        toast('Password changed');
      }
    } else if (k === 'addbio') await bioAdd();
    else if (k === 'nobio') {
      BIO = null;
      await kvPut('bio');
      lkFoot();
    }
  } finally {
    LBUSY = false;
  }
});
$('lkb').addEventListener('submit', (e) => e.preventDefault());
$('lk').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.type === 'password') {
    e.preventDefault();
    const n = e.target.id === 'lkp' && $('lkq');
    if (n) n.focus();
    else $('lkb').querySelector('.nw').click();
  }
});
A.lockit = () => lockIt(cur);
