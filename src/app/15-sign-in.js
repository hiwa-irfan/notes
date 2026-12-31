/* Google sign-in. The keys stay on this device. */
const BID = (window.LEAVES || {}).client || '',
  HELP = (window.LEAVES || {}).helper || '',
  cid = () => (SY.auth && SY.auth.cid) || BID,
  canHelp = () => !!HELP && !(SY.auth && SY.auth.cid),
  helped = () => canHelp() && !!(SY.auth && SY.auth.h),
  PATH = location.pathname.replace(/index\.html$/i, ''),
  HOME = location.origin + (/\.github\.io$/.test(location.hostname) ? PATH.toLowerCase() : PATH),
  SCOPE = 'https://www.googleapis.com/auth/drive';
/** @type {Sync8} */
const SY = {
  folder: null,
  auth: null,
  at: '',
  exp: 0,
  run: false,
  again: false,
  err: '',
  last: 0,
  bad: 0,
  first: false,
};
const b64u = (b) =>
    btoa(String.fromCharCode(...new Uint8Array(b)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
  rnd = () => b64u(crypto.getRandomValues(new Uint8Array(32)));
// The helper keeps its Client ID to itself and gives it only to this app
let HID = '';
async function helperId() {
  if (HID) return HID;
  let j;
  try {
    const r = await fetch(HELP, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
    if (r.status >= 500 || r.status === 429) throw 0;
    j = await r.json();
  } catch (e) {
    throw oops('net');
  }
  if (!j.client) throw oops('help');
  return (HID = j.client);
}
let going = false;
async function signIn() {
  if (going || (!cid() && !canHelp())) return;
  going = true;
  try {
    await toGoogle();
  } catch (e) {
    toast(
      e.code === 'help'
        ? "Sign-in isn't set up properly. The person who set up this app needs to check the helper."
        : "Couldn't reach Google sign-in. Check your internet and try again.",
    );
  } finally {
    going = false;
  }
}
async function toGoogle() {
  keepAll();
  const he = canHelp(),
    id = he ? await helperId() : cid();
  const v = rnd(),
    s = rnd();
  ls('leaves-pkce', JSON.stringify({ v, s, h: he ? 1 : 0, t: Date.now() }));
  await saveNow();
  const c = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))),
    q = new URLSearchParams({
      client_id: id,
      redirect_uri: HOME,
      response_type: 'code',
      scope: SCOPE,
      state: s,
      code_challenge: c,
      code_challenge_method: 'S256',
      access_type: 'offline',
      prompt: 'consent',
    });
  if (SY.auth && SY.auth.email) q.set('login_hint', SY.auth.email);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + q);
}
/* Ask the browser never to clear this app's notes and sign-in to save space */
const keepAll = async () => {
  try {
    if (navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted()))
      await navigator.storage.persist();
  } catch (e) {}
};
/* Each Google key keeps its own sign-in, so changing over and back never means signing in again */
async function useKey(id, secret) {
  id = id === BID ? '' : id || '';
  while (SY.run) await nap(60);
  const a = SY.auth || {},
    keep = { ...a.keep },
    was = a.cid || '';
  if (id !== was) keep[was] = { h: a.h, rt: a.rt, secret: a.secret, email: a.email };
  const k = id === was ? a : keep[id] || {};
  delete keep[id];
  SY.auth = {
    cid: id,
    keep,
    h: k.h,
    rt: secret && secret !== k.secret ? null : k.rt,
    secret: secret || k.secret,
    email: SY.folder ? a.email : k.email,
  };
  SY.at = '';
  SY.exp = 0;
  SY.ids = null;
  SY.err = '';
  SY.need = 0;
  await kvPut('auth', SY.auth);
}
const oops = (code, msg) => Object.assign(Error(msg || code), { code });
async function tokenCall(p, he = helped()) {
  // Signed in long ago with a Client ID this copy no longer has: one new sign-in is needed
  if (!he && !cid()) throw oops('auth');
  const b = new URLSearchParams({ client_id: cid(), ...p }),
    sec = !he && SY.auth && SY.auth.secret;
  if (he) b.delete('client_id');
  if (sec) b.set('client_secret', sec);
  let r;
  try {
    r = await fetch(he ? HELP : 'https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: b,
      signal: AbortSignal.timeout(30000),
    });
  } catch (e) {
    throw oops('net');
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok)
    throw oops(
      he &&
        (['invalid_client', 'helper_setup', 'not_this_app', 'request', 'unauthorized_client'].includes(
          j.error,
        ) ||
          /client_secret/.test(j.error_description || ''))
        ? 'help'
        : /client_secret/.test(j.error_description || '') || j.error === 'invalid_client'
          ? 'secret'
          : // Only this answer means that the sign-in is over. Anything else can pass by itself.
            j.error === 'invalid_grant' || (p.code && r.status < 500 && r.status !== 429)
            ? 'auth'
            : 'net',
      j.error_description,
    );
  return j;
}
async function useCode(code, v, he) {
  const j = await tokenCall(
    { grant_type: 'authorization_code', code, code_verifier: v, redirect_uri: HOME },
    !!he,
  );
  SY.at = j.access_token;
  SY.exp = Date.now() + (j.expires_in - 90) * 1000;
  SY.auth = { ...SY.auth, h: he ? 1 : 0, rt: j.refresh_token || (SY.auth || {}).rt };
  if (j.scope && !j.scope.includes('auth/drive')) throw oops('scope');
  // Keep the sign-in first. If the connection drops during the next question, a refresh must not sign you out.
  SY.auth.ask = 1;
  await kvPut('auth', SY.auth);
  try {
    await whoAmI();
  } catch (e) {
    if (e.code === 'other') throw e;
  }
}
// Which account is this? Asked right after signing in, or at the next sync if that didn't work.
async function whoAmI() {
  const a = await (await api('about?fields=user(emailAddress)')).json(),
    other = SY.auth.email && SY.auth.email !== a.user.emailAddress && SY.folder;
  delete SY.auth.ask;
  if (other) {
    SY.auth.rt = null;
    SY.at = '';
  } else SY.auth.email = a.user.emailAddress;
  await kvPut('auth', SY.auth);
  if (other) throw oops('other');
}
let tkp = null;
const token = () =>
  SY.at && Date.now() < SY.exp
    ? Promise.resolve(SY.at)
    : tkp ||
      (tkp = (async () => {
        if (!SY.auth || !SY.auth.rt) throw oops('auth');
        const again = () => tokenCall({ grant_type: 'refresh_token', refresh_token: SY.auth.rt });
        let j;
        try {
          j = await again();
        } catch (e) {
          // Another window of the app may have signed in again in the meantime
          const k = e.code === 'auth' && (await kvGet('auth'));
          if (!k || !k.rt || k.rt === SY.auth.rt || (k.cid || '') !== (SY.auth.cid || '')) throw e;
          SY.auth = k;
          j = await again();
        }
        SY.at = j.access_token;
        SY.exp = Date.now() + (j.expires_in - 90) * 1000;
        if (j.refresh_token) {
          SY.auth.rt = j.refresh_token;
          await kvPut('auth', SY.auth);
        }
        return SY.at;
      })().finally(() => (tkp = null)));
const nap = (t) => new Promise((r) => setTimeout(r, t));
const LIVE = new Set();
async function api(path, o = {}, ok = []) {
  // On a bad connection a request can hang without ever failing. Big files get more time.
  const ms = o.body && o.body.size ? 6e4 + o.body.size / 15 : /alt=media/.test(path) ? 3e5 : 6e4;
  let old = false;
  for (let i = 0; ; i++) {
    if (SY.stop) throw oops('stop');
    const t = await token();
    let r;
    const ab = new AbortController(),
      tm = setTimeout(() => ab.abort(), ms);
    LIVE.add(ab);
    try {
      r = await fetch(
        (o.up ? 'https://www.googleapis.com/upload/drive/v3/' : 'https://www.googleapis.com/drive/v3/') +
          path,
        {
          method: o.method || 'GET',
          body: o.body,
          headers: { Authorization: 'Bearer ' + t, ...o.headers },
          signal: ab.signal,
        },
      );
      // Take in the whole answer here, so one that breaks off halfway is asked for again
      if (r.ok && r.status !== 204) r = new Response(await r.blob(), { status: r.status, headers: r.headers });
    } catch (e) {
      if (SY.stop) throw oops('stop');
      if (i < 2 && navigator.onLine) {
        await nap(700 * (i + 1));
        continue;
      }
      throw oops('net');
    } finally {
      clearTimeout(tm);
      LIVE.delete(ab);
    }
    if (r.ok || (ok.includes(r.status) && r.status !== 403)) return r;
    const x = await r.text().catch(() => ''),
      slow = r.status === 403 && /rateLimit|quotaExceeded/i.test(x);
    // "Slow down" is not a no: what was asked for has not happened yet
    if (ok.includes(r.status) && !slow) return r;
    // Once, with a fresh pass, also when the first try failed for another reason
    if (r.status === 401 && !old) {
      old = true;
      SY.at = '';
      continue;
    }
    if (
      (r.status === 429 || r.status >= 500 || slow) &&
      i < 5
    ) {
      for (let w = Math.min(16000, 600 * 2 ** i) + Math.random() * 400; w > 0 && !SY.stop; w -= 200)
        await nap(Math.min(w, 200));
      continue;
    }
    throw oops(
      r.status === 401
        ? 'auth'
        : r.status === 404
          ? 'gone'
          : /storageQuota/.test(x)
            ? 'full'
            : r.status === 403 && /accessNotConfigured|has not been used|SERVICE_DISABLED/.test(x)
              ? 'off'
              : 'http' + r.status,
      x.slice(0, 200),
    );
  }
}
const FIE =
  'id,name,mimeType,modifiedTime,createdTime,md5Checksum,parents,size,trashed,properties,headRevisionId';
const multi = (meta, blob, type) => {
  const B = 'leaves' + Math.random().toString(36).slice(2);
  return {
    body: new Blob([
      `--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${B}\r\nContent-Type: ${type}\r\n\r\n`,
      blob,
      `\r\n--${B}--`,
    ]),
    headers: { 'Content-Type': 'multipart/related; boundary=' + B },
    up: true,
  };
};
const FOLD = 'application/vnd.google-apps.folder',
  GDOC = 'application/vnd.google-apps.document';
async function query(q, extra = '') {
  const out = [];
  let p = '';
  do {
    const j = await (
      await api(
        `files?q=${encodeURIComponent(q)}&pageSize=1000&spaces=drive&fields=nextPageToken,files(${FIE})${extra}${p ? '&pageToken=' + encodeURIComponent(p) : ''}`,
      )
    ).json();
    out.push(...(j.files || []));
    p = j.nextPageToken;
  } while (p);
  return out;
}
const newId = async () => {
  if (!SY.ids || !SY.ids.length)
    SY.ids = (await (await api('files/generateIds?count=20&space=drive&type=files')).json()).ids;
  return SY.ids.shift();
};
const mkdir = async (name, parent) => {
    const id = await newId();
    await api(
      'files?fields=id',
      {
        method: 'POST',
        body: JSON.stringify({ id, name, mimeType: FOLD, parents: [parent] }),
        headers: { 'Content-Type': 'application/json' },
      },
      [409],
    );
    return { id, name };
  },
  mkfile = async (meta, b, type) => {
    const id = await newId();
    if (b.size > 4e6) {
      const u = await api(
          'files?uploadType=resumable&fields=' + FIE,
          {
            method: 'POST',
            up: true,
            body: JSON.stringify({ id, ...meta }),
            headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type },
          },
          [409],
        ),
        at = u.headers.get('Location');
      if (u.ok && at) {
        let x;
        try {
          x = await fetch(at, { method: 'PUT', body: b, headers: { 'Content-Type': type } });
        } catch (e) {}
        if (x && x.ok) return x.json();
      }
      const g = await api('files/' + id + '?fields=' + FIE, {}, [404]);
      if (g.ok) return g.json();
    }
    const x = await api(
      'files?uploadType=multipart&fields=' + FIE,
      { method: 'POST', ...multi({ id, ...meta }, b, type) },
      [409],
    );
    return (x.status === 409 ? await api('files/' + id + '?fields=' + FIE) : x).json();
  };
const sub = async (nm) => {
  const k = { Media: 'media', Trash: 'trash', Exports: 'exps' }[nm] || 'orig';
  if (SY[k]) return SY[k];
  const f = (
    await query(`'${SY.folder.id}' in parents and trashed=false and mimeType='${FOLD}' and name='${nm}'`)
  )[0];
  return (SY[k] = f ? f.id : (await mkdir(nm, SY.folder.id)).id);
};
