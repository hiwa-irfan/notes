/* Storage on this device. Every note is its own record, photos and recordings live beside them. */
let dbp = null;
const idb = () =>
  dbp ||
  (dbp = new Promise((r, j) => {
    const o = indexedDB.open('leaves', 1);
    o.onupgradeneeded = () => {
      const d = o.result;
      d.createObjectStore('notes', { keyPath: 'id' });
      d.createObjectStore('media');
      d.createObjectStore('kv');
    };
    o.onsuccess = () => {
      o.result.onversionchange = () => {
        o.result.close();
        dbp = null;
      };
      r(o.result);
    };
    o.onerror = () => j(o.error);
  }));
const tx = (names, mode, f) =>
  idb().then(
    (d) =>
      new Promise((ok, no) => {
        const t = d.transaction(names, mode),
          out = f(...[].concat(names).map((n) => t.objectStore(n)));
        t.oncomplete = () => ok(out && out.result !== undefined ? out.result : out);
        t.onerror = t.onabort = () => no(t.error || Error('storage'));
      }),
  );
const kvGet = (k) =>
    tx('kv', 'readonly', (s) => s.get(k)).then((v) => (v instanceof IDBRequest ? undefined : v)),
  kvPut = (k, v) =>
    tx('kv', 'readwrite', (s) => {
      v === undefined ? s.delete(k) : s.put(v, k);
    }),
  mGet = (k) =>
    tx('media', 'readonly', (s) => s.get(k)).then((v) =>
      v instanceof IDBRequest || !v ? undefined : v.b ? new Blob([v.b], { type: v.t }) : v,
    ),
  pack = async (b) => ({
    t: b.type,
    b: await (b.arrayBuffer ? b.arrayBuffer() : new Response(b).arrayBuffer()),
  }),
  mPut = async (k, b) => {
    const v = await pack(b);
    return tx('media', 'readwrite', (s) => {
      s.put(v, k);
    });
  };
const lite = (n) => {
  const o = {};
  for (const k in n)
    if (
      k[0] !== '_' &&
      k !== 'url' &&
      k !== 'aurl' &&
      n[k] !== undefined &&
      n[k] !== null &&
      !(n[k] instanceof Blob)
    )
      o[k] = n[k];
  return o;
};
const MEMO = new Map(),
  DEL = new Map(),
  QUIET = new Set(),
  DONE = new Map();
let st = 0,
  dirty = false,
  okAt = Date.now(),
  sv = Promise.resolve();
const chan = window.BroadcastChannel ? new BroadcastChannel('leaves') : null;
const jot = () => {
    try {
      localStorage.setItem(
        'leaves-jot',
        JSON.stringify(N.filter((n) => n.at >= okAt - 1500 || n === cur).map(lite)),
      );
    } catch (e) {}
  },
  // Words typed just before the app closed. A note that was deleted after them stays in Trash.
  unjot = (s, bin = []) => {
    try {
      for (const j of JSON.parse(localStorage.getItem('leaves-jot') || '[]')) {
        const o = s.find((n) => n.id === j.id);
        if (!o && bin.some((b) => b.id === j.id && b.bin >= j.at)) continue;
        if (!o) s.push(j);
        else if (j.t !== o.t || j.b !== o.b || j.g.join() !== o.g.join()) {
          if ((o.md5 || '') === (j.md5 || '')) {
            o.t = j.t;
            o.b = j.b;
            o.g = j.g;
            o.at = Math.max(j.at, o.at + 1);
          } else if (!o.b.includes(j.b.trim()))
            s.push({
              id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
              t: (j.t || 'Note') + ' (other version)',
              b: j.b,
              g: j.g,
              at: j.at,
              made: j.made || j.at,
            });
        }
      }
    } catch (e) {}
    return s;
  };
const EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
  'audio/ogg': 'ogg',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
};
async function adopt(n) {
  for (const [k, u] of [
    ['img', 'url'],
    ['audio', 'aurl'],
  ]) {
    const b = n[k];
    if (!(b instanceof Blob)) continue;
    const d = new Date(),
      p = (x) => String(x).padStart(2, '0'),
      nm = `${k === 'img' ? 'Photo' : 'Voice'} ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())} ${Math.random().toString(36).slice(2, 6)}.${EXT[b.type.split(';')[0]] || (k === 'img' ? 'jpg' : 'webm')}`;
    await mPut(nm, b);
    if (n[k] === b) {
      n[u] = n[u] || URL.createObjectURL(b);
      n[k] = { n: nm };
    }
  }
}
async function putAll(t0) {
  let stuck = 0;
  for (const n of N)
    try {
      await adopt(n);
    } catch (e) {
      stuck++;
    }
  const P = [],
    G = [],
    seen = new Set();
  for (const n of N) {
    seen.add(n.id);
    const q = [
        n.t,
        n.b,
        n.at,
        n.made,
        n.pin,
        n.g.join(),
        n.fm,
        n.img,
        n.audio,
        n.im,
        n.en,
        n.lk,
        n.pk,
        n.sec,
        ...SF.map((k) => n[k]),
      ],
      m = MEMO.get(n.id);
    if (m !== undefined && n._m === m && n._q && q.every((x, i) => x === n._q[i])) continue;
    const j = JSON.stringify(lite(n));
    if (m !== j) P.push([n.id, j, n, q]);
    else {
      n._q = q;
      n._m = m;
    }
  }
  for (const id of MEMO.keys()) if (!seen.has(id)) G.push(id);
  let dl = false;
  for (const id of G) {
    const o = JSON.parse(MEMO.get(id));
    const fid = o.f || o.sf;
    if (fid && !QUIET.has(fid) && !BIN.some((b) => b.id === id)) {
      DEL.set(fid, {
        t: Date.now(),
        m: [o.img, o.audio, ...(o.im || [])].filter((x) => x && x.id).map((x) => x.id),
      });
      dl = true;
    }
  }
  for (const [id] of P) {
    const n = N.find((x) => x.id === id);
    const fid = n && (n.f || n.sf);
    if (fid && !MEMO.has(id)) {
      if (DEL.delete(fid)) dl = true;
      if (DONE.has(fid)) {
        DONE.delete(fid);
        n.f = n.nf = n.md5 = n.sf = null;
        n.sx = '';
        for (const k of ['img', 'audio']) if (n[k]) n[k] = { ...n[k], id: undefined };
        if (n.im) n.im = n.im.map((d) => ({ ...d, id: undefined }));
      }
    }
  }
  if (P.length || G.length || dl)
    await tx(['notes', 'kv'], 'readwrite', (s, k) => {
      P.forEach(([, j]) => s.put(JSON.parse(j)));
      G.forEach((id) => s.delete(id));
      if (dl) k.put([...DEL], 'del');
    });
  P.forEach(([id, j, n, q]) => {
    MEMO.set(id, j);
    n._q = q;
    n._m = j;
  });
  G.forEach((id) => MEMO.delete(id));
  okAt = t0;
  if (!dirty)
    try {
      localStorage.removeItem('leaves-jot');
    } catch (e) {}
  saved(!stuck);
  if (P.length || G.length) {
    chan && chan.postMessage({ p: P.map((x) => x[0]), g: G });
    wantSync();
  }
}
const saveNow = () => {
    clearTimeout(st);
    dirty = false;
    const t0 = Date.now();
    return (sv = sv
      .then(() => putAll(t0))
      .catch(() => {
        dirty = true;
        dbp = null;
        saved(false);
      }));
  },
  save = () => {
    LV++;
    dirty = true;
    jot();
    clearTimeout(st);
    st = setTimeout(saveNow, 250);
  };
const load = async () => {
  try {
    const a = await tx('notes', 'readonly', (s) => s.getAll());
    for (const [k, v] of (await kvGet('del')) || []) DEL.set(k, v);
    (a || []).forEach((n) => MEMO.set(n.id, JSON.stringify(lite(n))));
    return a || [];
  } catch (e) {
    return [];
  }
};
// Another open window of the app changed something. The note being typed in here keeps the newer text.
const SF = ['f', 'nf', 'fn', 'ft', 'md5', 'rv', 'sx', 'x', 'od', 'sf', 'ck', 'back', 'of', 'ns'];
function absorb(v) {
  const id = v.id,
    j = JSON.stringify(lite(v));
  if (MEMO.get(id) === j) return false;
  const o = N.find((n) => n.id === id);
  MEMO.set(id, j);
  if (!o) {
    N.push(v);
    return true;
  }
  if (o === cur && v.at <= o.at) {
    for (const k of SF) o[k] = v[k];
    for (const k of ['img', 'audio']) if (o[k] && v[k] && o[k].n === v[k].n) o[k] = v[k];
    return false;
  }
  for (const k in o) if (k[0] !== '_' && k !== 'url' && k !== 'aurl' && !(k in v)) delete o[k];
  Object.assign(o, v);
  if (o === cur) refresh();
  return true;
}
let peers = !chan;
async function catchUp() {
  await sv;
  if (!peers) return;
  const a = await tx('notes', 'readonly', (s) => s.getAll());
  if (!Array.isArray(a)) return;
  let ch = false;
  const ids = new Set();
  for (const v of a) {
    ids.add(v.id);
    if (N.some((n) => n.id === v.id) || !MEMO.has(v.id)) ch = absorb(v) || ch;
  }
  for (const n of N.slice())
    if (MEMO.has(n.id) && !ids.has(n.id) && n !== cur) {
      MEMO.delete(n.id);
      N = N.filter((x) => x !== n);
      ch = true;
    }
  const d = await kvGet('del');
  if (d) for (const [k, v] of d) if (!DEL.has(k) && !DONE.has(k)) DEL.set(k, v);
  if (ch) draw();
}
if (chan)
  chan.onmessage = async (e) => {
    const { p = [], g = [], hi, bin, cols: c8 } = e.data || {};
    peers = true;
    if (c8) {
      COL = (await kvGet('cols')) || [];
      if (!SED) SEC = (await kvGet('secs')) || [];
      draw();
      return;
    }
    if (bin) {
      await loadBin();
      draw();
      return;
    }
    if (hi) {
      if (hi === 1) chan.postMessage({ hi: 2 });
      return;
    }
    let ch = false;
    for (const id of p) {
      const v = await tx('notes', 'readonly', (s) => s.get(id));
      if (v && v.id) ch = absorb(v) || ch;
    }
    for (const id of g) {
      if (cur && cur.id === id) continue;
      MEMO.delete(id);
      N = N.filter((n) => n.id !== id);
      ch = true;
    }
    if (ch) draw();
  };
if (chan) chan.postMessage({ hi: 1 });
const inline = (b) => [...b.matchAll(HTAG)].map((m) => m[2].toLowerCase());
const tagsOf = (n) => {
  const g = n.g.join();
  if (n._tb !== n.b || n._tg !== g) {
    n._tb = n.b;
    n._tg = g;
    n._tt = [...new Set([...n.g, ...(n.b.includes('#') ? inline(n.b) : [])])];
  }
  return [...n._tt];
};
const links = (n) => [...n.b.matchAll(/\[\[([^\]\n]+)\]\]/g)].map((m) => m[1].trim()),
  name = (n) =>
    n.lk
      ? n._lt || 'Locked note'
      : n.t ||
        n.b
          .replace(/[#*>\[\]_-]/g, '')
          .trim()
          .split('\n')[0]
          .slice(0, 60) ||
        (n.audio ? 'Voice note' : isInk(n.img) ? 'Handwriting' : n.img ? 'Photo' : 'Empty note');
const find = (t) => N.find((n) => n.t.toLowerCase() === t.toLowerCase()),
  words = (n) => (n.b.match(/\S+/g) || []).length;
let LV = 0,
  LI = null,
  LIv = -1;
const linkIx = () => {
  if (LIv === LV && LI) return LI;
  const T = new Map(),
    B = new Map();
  for (const n of N)
    if (n.t) {
      const k = n.t.toLowerCase();
      if (!T.has(k)) T.set(k, n);
    }
  for (const n of N)
    if (n.b.includes('[['))
      for (const l of links(n)) {
        const k = l.toLowerCase();
        if (!B.has(k)) B.set(k, new Set());
        B.get(k).add(n);
      }
  LIv = LV;
  return (LI = { T, B });
};
const joined = (n) => {
  const { T, B } = linkIx(),
    s = new Set();
  if (n.b.includes('[['))
    for (const l of links(n)) {
      const o = T.get(l.toLowerCase());
      if (o && o !== n) s.add(o);
    }
  if (n.t) for (const o of B.get(n.t.toLowerCase()) || []) if (o !== n) s.add(o);
  return [...s];
};
const yr = (t) => /^(19|20)\d\d$/.test(t),
  allTags = () => {
    const m = new Map();
    N.forEach((n) => tagsOf(n).forEach((t) => m.set(t, (m.get(t) || 0) + 1)));
    return [...m].sort(
      (a, b) => yr(a[0]) - yr(b[0]) || (yr(a[0]) ? b[0] - a[0] : b[1] - a[1] || (a[0] < b[0] ? -1 : 1)),
    );
  };
const hue = (t) => {
    // A tag inside another one shares its colour
    t = rootOf(t);
    let h = 7;
    for (const c of t) h = (h * 31 + c.codePointAt(0)) % 9973;
    return { story: 4, home: 1, journal: 0, letters: 3, travel: 2, words: 5, character: 6 }[t] ?? h % 7;
  },
  col = (t) => `--c:var(--c${hue(t)})`,
  ncol = (n) => {
    const t = tagsOf(n)[0];
    return t ? col(t) : '';
  };
const ago = (t) => {
  const s = Date.now() - t,
    d = new Date(t);
  return s < 6e4
    ? 'now'
    : s < H
      ? Math.floor(s / 6e4) + ' min'
      : s < D
        ? Math.floor(s / H) + ' h'
        : s < 7 * D
          ? Math.floor(s / D) + (s < 2 * D ? ' day' : ' days')
          : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
