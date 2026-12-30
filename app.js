// Built by src/build.py. Change the files in src/, not this one.
'use strict';
{
const $ = (i) => document.getElementById(i),
  E = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' },
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => E[c]);
const I = {
    dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
    col: '<path d="M4 5h9M4 10h9M4 15h5M17 11v8M13 15h8"/>',
    past: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500M12 8v4.500l3 2"/>',
    lock8: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    out: '<path d="M12 15V4M7.500 8 12 3.500 16.500 8M5 13v5.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V13"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.800 8.800h.01M15.200 8.800h.01M12 12h.01M8.800 15.200h.01M15.200 15.200h.01" stroke-width="2.600"/>',
    notes:
      '<rect x="3" y="3" width="8" height="11" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="12" width="8" height="9" rx="2"/><rect x="3" y="17" width="8" height="4" rx="1.5"/>',
    index: '<path d="M3 6h18M3 12h18M3 18h18M9 6v12"/>',
    map: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="9" r="3"/><circle cx="9" cy="18" r="3"/><path d="m9 7 6 1.4M7 9l1.4 6M16 11.4 11 16"/>',
    stats: '<path d="M5 20v-7M12 20V4M19 20v-11"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    list: '<path d="m3 6 1.5 1.5L7 5M3 13l1.5 1.5L7 12M11 6h10M11 13h10M11 19h10M4 19h2"/>',
    pic: '<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.6"/><path d="M8 5l1.5-2h5L16 5"/>',
    pen: '<path d="M4 20h4L20 8l-4-4L4 16zM14 6l4 4"/>',
    look: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.6-2.1-.5-1.50 .4-2.900 2-2.900H18a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><path d="M7.500 11h.01M11 7.500h.01M16 9h.01" stroke-width="2.600"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
    type: '<path d="M7 9V4h10v5M5 17v3h14v-3M7 12h.01M12 12h.01M17 12h.01M9 14.5h6"/><rect x="3" y="9" width="18" height="8" rx="2"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    done: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.700 2.700L16 9.500"/>',
    cross: '<path d="M6 6l12 12M18 6 6 18"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    pin: '<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    sort: '<path d="M7 4v16M3.500 16.500 7 20l3.500-3.500M13 6h8M13 12h6M13 18h4"/>',
    fold: '<path d="m7 4 5 5 5-5M7 20l5-5 5 5"/>',
    unfold: '<path d="m7 9 5-5 5 5M7 15l5 5 5-5"/>',
    tags: '<path d="M9.500 4 7.500 20M16.500 4l-2 16M4.500 9h16M3.500 15h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 5v9.500A1.500 1.500 0 0 0 5.500 16H8"/>',
    bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  },
  ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
document.querySelectorAll('[data-i]').forEach((b) => (b.innerHTML = ico(b.dataset.i)));
// A tag in the text: #topic, or #topic/inner
const HTAG = /(^|\s)#([\p{L}\p{N}_-]+(?:\/[\p{L}\p{N}_-]+)*)/gu;
const H = 36e5,
  D = 24 * H;
let N = [],
  view = 'notes',
  tag = '',
  q = '',
  cur = null,
  write = false,
  loose = false,
  sim = null;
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
// Every note has two times: when it was made and when it was last changed
const made = (n) => n.made || n.at,
  edited = (n) => n.at - made(n) > 6e4,
  clock = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  dmy = (t, y) => {
    const d = new Date(t);
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      ...(y || d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
    });
  },
  full8 = (t) =>
    new Date(t).toLocaleDateString('en-GB', { weekday: 'short' }) + ' ' + dmy(t, 1) + ', ' + clock(t);
const iso = (t) => {
  const d = new Date(t),
    o = -d.getTimezoneOffset(),
    p = (x) => String(Math.floor(Math.abs(x))).padStart(2, '0');
  return new Date(t + o * 6e4).toISOString().slice(0, 19) + (o < 0 ? '-' : '+') + p(o / 60) + ':' + p(o % 60);
};
const when = (n) =>
  n.bin
    ? `<span class="wh"><span>${esc(gone(n))}</span></span>`
    : `<span class="wh"><time datetime="${iso(made(n))}" title="Created ${full8(made(n))}">${dmy(made(n))}, ${clock(made(n))}</time>${SY.folder && (!navigator.onLine || SY.err) && n !== cur && due(n) ? '<span class="wt">Waiting</span>' : ''}${edited(n) ? `<time datetime="${iso(n.at)}" title="Edited ${full8(n.at)}">Edited ${ago(n.at)}${/^\d+ (min|h|day)/.test(ago(n.at)) ? ' ago' : ''}</time>` : ''}</span>`;
const stamps = () => {
  if (!cur) return;
  const e = $('e8'),
    b = e.closest('.eb'),
    h = e.offsetHeight,
    y = b.scrollTop;
  part8(
    'e8',
    `<span>Created <time datetime="${iso(made(cur))}">${full8(made(cur))}</time></span><span>${edited(cur) ? `Edited <time datetime="${iso(cur.at)}">${full8(cur.at)}</time>` : 'Not edited since'}</span>`,
    true,
  );
  // "Edited" can need a line of its own. Safari doesn't make up for that above what you see, so the text would move.
  const d = e.offsetHeight - h;
  if (d && y > 0 && b.scrollTop === y && !(window.CSS && CSS.supports('overflow-anchor', 'auto'))) b.scrollTop = y + d;
};
// Web addresses can be pressed in an open note. On a card they are plain text, because the card itself is the button.
let LNK = null;
const mdl = (b) => {
  LNK = [];
  try {
    return md(b).replace(/\u0001(\d+)\u0001/g, (_, i) => LNK[i]);
  } finally {
    LNK = null;
  }
};
const web = (u, t) =>
  `\u0001${LNK.push(`<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`) - 1}\u0001`;
const linked = (s) =>
  LNK
    ? s
        .replace(/\u0001/g, '')
        .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s()<>]+)\)/g, (_, t, u) => web(u, t))
        .replace(/https?:\/\/[\p{L}\p{N}](?:(?!&quot;|&#39;|&lt;|&gt;)[^\s\u0001])*/gu, (u) => {
          // A full stop or closing bracket after an address belongs to the sentence
          let a = u;
          for (;;) {
            const c = a.replace(/[.,;:!?\]*']+$/, ''),
              n = (x) => c.split(x).length;
            a = c.endsWith(')') && n(')') > n('(') ? c.slice(0, -1) : c;
            if (a === c) break;
          }
          return web(a, a) + u.slice(a.length);
        })
    : s.replace(/\[([^\]\n]+)\]\(https?:\/\/[^\s()<>]+\)/g, '$1');
const il = (s) =>
  linked(esc(s))
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>')
    .replace(/~~([^~]+)~~/g, '<s>$1</s>')
    .replace(/\[\[([^\]]+)\]\]/g, '<span class="lk" role="link" tabindex="0" data-l="$1">$1</span>')
    .replace(HTAG, (m, a, t) =>
      // In an open note a tag can be pressed. On a card the card itself is the button.
      LNK
        ? `${a}<span class="hs" role="link" tabindex="0" data-gt="${t.toLowerCase()}">#${t}</span>`
        : `${a}<span class="hs">#${t}</span>`,
    );
function md(b) {
  const o = [];
  let L = null,
    P = [];
  const fp = () => {
      if (P.length) o.push('<p>' + P.join('<br>') + '</p>');
      P = [];
    },
    fl = () => {
      if (L) o.push(`<${L[0]}${L[2] > 1 ? ` start="${L[2]}"` : ''}>${L[1].join('')}</${L[0]}>`);
      L = null;
    },
    // How far a list item is moved in
    li = (l, t) => {
      const n = Math.min(4, l.match(/^\s*/)[0].replace(/\t/g, '  ').length >> 1);
      return `<li${n ? ` class="in${n}"` : ''}>${il(t)}</li>`;
    },
    cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|'),
    A = b.split('\n');
  let to = 0;
  A.forEach((l, i) => {
    let m;
    if (i < to) return;
    if (/^```/.test(l) && (m = A.findIndex((x, j) => j > i && /^```\s*$/.test(x))) > 0) {
      fp();
      fl();
      o.push(`<pre dir="ltr"><code>${esc(A.slice(i + 1, m).join('\n'))}</code></pre>`);
      to = m + 1;
    } else if (/^\s*\|.*\|\s*$/.test(l) && /^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(A[i + 1] || '')) {
      fp();
      fl();
      for (to = i + 2; /^\s*\|.*\|\s*$/.test(A[to] || ''); ) to++;
      o.push(
        `<div class="tb"><table><thead><tr>${cells(l)
          .map((c) => `<th>${il(c.trim())}</th>`)
          .join('')}</tr></thead><tbody>${A.slice(i + 2, to)
          .map((r) => `<tr>${cells(r).map((c) => `<td>${il(c.trim())}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>`,
      );
    } else if ((m = l.match(/^\s*[-*] \[([ xX])\] ?(.*)/))) {
      fp();
      fl();
      const on = m[1] !== ' ';
      o.push(
        `<div class="ck ${on ? 'on' : ''}" data-ck="${i}" role="checkbox" tabindex="0" aria-checked="${on}"><b>${on ? '✓' : ''}</b><span>${il(m[2])}</span></div>`,
      );
    } else if ((m = l.match(/^\s*[-*] (.*)/))) {
      fp();
      if (!L || L[0] !== 'ul') {
        fl();
        L = ['ul', []];
      }
      L[1].push(li(l, m[1]));
    } else if ((m = l.match(/^\s*\d+[.)] (.*)/))) {
      fp();
      if (!L || L[0] !== 'ol') {
        fl();
        L = ['ol', [], parseInt(l, 10)];
      }
      L[1].push(li(l, m[1]));
    } else {
      fl();
      if ((m = l.match(/^(#{1,4}) (.*)/))) {
        fp();
        o.push(`<h${m[1].length > 1 ? 4 : 3}>${il(m[2])}</h${m[1].length > 1 ? 4 : 3}>`);
      } else if (/^(---+|\*\*\*+)$/.test(l.trim())) {
        fp();
        o.push('<hr>');
      } else if ((m = l.match(/^> ?(.*)/))) {
        fp();
        o.push('<blockquote>' + il(m[1]) + '</blockquote>');
      } else if (!l.trim()) fp();
      else P.push(il(l));
    }
  });
  fp();
  fl();
  return o.join('');
}
const BLANK =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><path fill="#8883" d="M0 0h4v3H0z"/></svg>',
  );
let mdt = 0;
async function fetchMedia(n, k) {
  const u = k === 'img' ? 'url' : 'aurl',
    d = n[k];
  if (!d || d instanceof Blob || n[u] || (n['_l' + k] && Date.now() - n['_l' + k] < 8000)) return;
  n['_l' + k] = Date.now();
  try {
    let b = await mGet(d.n);
    if (!b && d.id && navigator.onLine && SY.folder) {
      b = await (await api('files/' + d.id + '?alt=media')).blob();
      await mPut(d.n, b);
    }
    if (b && n[k] === d) {
      n[u] = URL.createObjectURL(b);
      clearTimeout(mdt);
      mdt = setTimeout(() => {
        if (cur && (cur.img || cur.audio) && $('ed').open && !write) ed(true);
        if (!cur || docked()) draw();
      }, 140);
    }
  } catch (e) {}
}
const pic = (n) =>
    !n.img
      ? ''
      : n.img instanceof Blob
        ? n.url || (n.url = URL.createObjectURL(n.img))
        : n.url || (fetchMedia(n, 'img'), BLANK),
  snd = (n) =>
    !n.audio
      ? ''
      : n.audio instanceof Blob
        ? n.aurl || (n.aurl = URL.createObjectURL(n.audio))
        : n.aurl || (fetchMedia(n, 'audio'), '');
const isLoose = (n) => !n.lk && !tagsOf(n).some((t) => !yr(t));
const listDone = (b) => {
  const m = b.match(/^\s*[-*] \[[ xX]\]/gm);
  return m ? m.filter((x) => /x/i.test(x)).length + ' of ' + m.length + ' done' : '';
};
const wave = (n) =>
    `<div class="wv" aria-hidden="true">${(n.pk || Array(26).fill(0.15)).map((p) => `<i style="height:${Math.round(4 + p * 32)}px"></i>`).join('')}</div>`,
  mmss = (x) => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
// Which of the six card colours a note has. It comes from the date it was made, so it's the same on every device.
const khue = (n) => (Math.imul(Math.floor(made(n) / 6e4), 2654435761) >>> 16) % 6;
// The colour of its first tag, the same as the dot. Nothing for a note without one, so those stand out as not sorted.
const ktop = (n) => {
  const t = tagsOf(n)[0];
  return t ? hue(t) : '';
};
function card(n) {
  if (n.lk && !n.bin)
    return `<div data-f="${esc(n.id)}" data-hue="${khue(n)}" class="card lkd${slc(n)}" role="button" tabindex="0" data-n="${esc(n.id)}"><span class="tk" aria-hidden="true">${tickIco}</span><div class="lkc">${ico('lock8')}<span dir="auto">${esc(name(n))}</span></div><footer>${when(n)}</footer></div>`;
  const g = kindFirst(tagsOf(n)),
    j = joined(n).length,
    w = words(n),
    k = n.img
      ? 'photo'
      : n.audio
        ? 'voice'
        : q
          ? ''
          : !n.t && w > 7 && w < 30 && !/^\s*([-*]|\d+\.) /m.test(n.b)
            ? 'idea'
            : w > 28 && !/^\s*([-*]|\d+[.)]) /m.test(n.b)
              ? 'long'
              : '',
    o = `<div data-f="${esc(n.id)}" data-hue="${khue(n)}" data-top="${ktop(n)}" class="card ${k} ${cur === n && docked() ? 'sel' : ''}${slc(n)}" role="button" tabindex="0" ${SEL.size ? `aria-pressed="${SEL.has(n.id)}" ` : ''}data-n="${esc(n.id)}"><span class="tk" aria-hidden="true">${tickIco}</span>`,
    f = `<footer>${g.map((t) => `<span class="tl1" style="${col(t)}">${esc(t)}</span>`).join('')}${j ? `<b>${j} ${j > 1 ? 'links' : 'link'}</b>` : ''}${when(n)}</footer>`;
  // A page of handwriting stays light, with its words below it
  if (isInk(n.img))
    return (
      o.replace('card photo', 'card inkc') +
      `<img src="${esc(pic(n))}" alt="Handwriting">${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${n.b.trim() ? `<div class="t md" dir="auto">${q && !n.bin ? hitline(n) : md(n.b)}</div>` : ''}${f}</div>`
    );
  if (k === 'photo') {
    const d =
      listDone(n.b) ||
      n.b
        .replace(/[#*>\[\]]/g, '')
        .split('\n')[0]
        .slice(0, 60);
    return (
      o +
      `<img src="${esc(pic(n))}" alt="">${n.im && n.im.length ? `<span class="mor">+${n.im.length}</span>` : ''}<div class="cp">${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${d ? `<p dir="auto">${esc(d)}</p>` : ''}${when(n)}</div></div>`
    );
  }
  if (k === 'voice')
    return (
      o +
      `<div class="vp"><button data-play="${esc(n.id)}" aria-label="Play ${esc(name(n))}">${ico(playing && playing.id === n.id ? 'stop' : 'play')}</button>${wave(n)}</div>${auto.test(n.t) && !n.b ? `<button class="ask" data-ab="${esc(n.id)}">What is it about?</button>` : `<h3 dir="auto">${esc(auto.test(n.t) ? brief(n.b) : name(n))}</h3>`}${n.b ? `<div class="t md" dir="auto">${q && !n.bin ? hitline(n) : md(n.b)}</div>` : ''}<footer><span>${mmss(n.sec || 0)}</span>${g.map((t) => `<span>${esc(t)}</span>`).join('')}${when(n)}</footer></div>`
    );
  return (
    o +
    `${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}<div class="t md" dir="auto">${q && !n.bin ? hitline(n) : md(n.b)}</div>${f}</div>`
  );
}
let playing = null;
function play(id) {
  const n = N.find((x) => x.id === id),
    was = playing;
  if (was) {
    was.a.pause();
    playing = null;
  }
  if (!was || was.id !== id) {
    if (!snd(n)) {
      draw();
      setTimeout(() => (n.aurl ? play(id) : toast("This recording isn't on this device yet.")), 1200);
      return;
    }
    const a = new Audio(snd(n));
    playing = { id, a };
    a.onended = () => {
      playing = null;
      draw();
    };
    a.play().catch(() => {
      playing = null;
      draw();
    });
  }
  draw();
}
let wt = 0;
function wall(el, ns) {
  const w = el.clientWidth,
    k = Math.max(w < 300 ? 1 : 2, Math.floor((w + 14) / 246));
  el.innerHTML = '<div></div>'.repeat(k);
  const c = [...el.children];
  const put = (n) => {
      const m = c.reduce((a, b) => (b.offsetHeight < a.offsetHeight - 4 ? b : a));
      m.insertAdjacentHTML('beforeend', card(n));
    },
    me = wt;
  let i = 0;
  // What you can see comes first, the rest follows in small batches
  const far = Math.max(scrollY, keepY) + innerHeight * 1.6;
  while (
    i < ns.length &&
    (i < k * 3 || i % k || Math.min(...c.map((x) => x.getBoundingClientRect().bottom + scrollY)) < far)
  )
    put(ns[i++]);
  const more = () => {
    if (me !== wt) return;
    const t = performance.now();
    while (i < ns.length && performance.now() - t < 7) put(ns[i++]);
    vineNear(el);
    if (i < ns.length) setTimeout(more, 12);
  };
  if (i < ns.length) setTimeout(more, 420);
  vineOnto(el);
}
const docked = () => innerWidth >= 1180;
let od = 0;
const later = () => {
  clearTimeout(od);
  od = setTimeout(() => {
    if (cur && docked() && view !== 'map' && !$('zen').open) draw();
  }, 350);
};
const VS = [
  ['notes', 'Notes'],
  ['index', 'Index'],
  ['map', 'Map'],
  ['stats', 'Stats'],
];
function chrome() {
  const at = treeTags();
  $('navs').innerHTML =
    VS.map(
      ([v, l]) =>
        `<button data-v="${v}" ${view === v && !(v === 'index' && loose) ? 'aria-current="page"' : ''}>${l}${v === 'notes' ? `<span>${N.length}</span>` : ''}</button>`,
    ).join('') + sideNav();
  tagPane(at);
  $('mt').innerHTML =
    (at.length ? `<button class="mtg" data-a="tags" aria-haspopup="dialog">${ico('tags')}Tags</button>` : '') +
    `<button data-a="all" aria-pressed="${!tag && !(view === 'index' && loose)}">Everything</button>` +
    barTags(at)
      .map((t) => `<button data-t="${esc(t)}" aria-pressed="${tag === t}">${esc(barName(t))}</button>`)
      .join('');
  $('bot').innerHTML =
    `<button data-v="notes" aria-label="Notes" ${view === 'notes' ? 'aria-current="page"' : ''}>${ico('notes')}Notes</button><button data-v="index" aria-label="Index" ${view === 'index' ? 'aria-current="page"' : ''}>${ico('index')}Index</button><button data-v="map" aria-label="Map" ${view === 'map' ? 'aria-current="page"' : ''}>${ico('map')}Map</button><button data-v="stats" aria-label="Statistics" ${view === 'stats' ? 'aria-current="page"' : ''}>${ico('stats')}Stats</button><button class="talk" data-a="talk" aria-label="Talk to make a note">${ico('mic')}</button><button class="pn" data-a="write" aria-haspopup="menu" aria-label="Write. Hold for a quick note">${ico('pen')}</button>`;
}
function draw0() {
  wt++;
  LV++;
  chrome();
  const v = $('v'),
    L = hits();
  if (sim) {
    cancelAnimationFrame(sim.raf);
    sim.keep && sim.keep();
    sim = null;
  }
  if (view === 'notes') {
    const p = L.filter((n) => n.pin),
      r = L.filter((n) => !n.pin);
    v.innerHTML =
      oldDay() +
      (L.length
        ? (p.length ? '<h2 class="s">Pinned</h2><div class="wall" id="w1"></div>' : '') +
          (r.length
            ? (p.length ? '<h2 class="s">Everything else</h2>' : '') + '<div class="wall" id="w2"></div>'
            : '')
        : N.length
          ? '<div class="none">Nothing here. Try another word or tag.</div>'
          : SY.folder
            ? `<div class="none">${SY.run ? 'Reading your folder' : 'No notes yet. Press the pen to write your first one.'}</div>`
            : '<div class="hero"><h2>Notes that live in your own Google Drive</h2><p>Every note is a plain Markdown file in a folder you choose. Write here or there, and both stay the same.</p><button class="nw" data-a="drive">Connect Google Drive</button><button class="b" data-a="quick">Write first</button></div>');
    if (p.length) wall($('w1'), p);
    if (r.length) wall($('w2'), r);
  } else if (view === 'index') index(L);
  else if (view === 'trash') trash();
  else if (view === 'cols') cols();
  else if (view === 'stats') stats(L);
  else map(L);
  fltDraw(L);
  if (SEL.size) selPaint();
}
const kind = (n) =>
  n.audio ? 'Voice' : n.img ? 'Photo' : /^\s*[-*] \[/m.test(n.b) ? 'List' : words(n) > 45 ? 'Long' : 'Quick';
// Index: every topic is a pocket with its newest notes showing.
let grp = 'topic',
  gf = null,
  so = 'at';
try {
  const g = localStorage.getItem('leaves-group');
  if (['topic', 'date', 'az'].includes(g)) grp = g;
} catch (e) {}
const STOP = new Set(
  'that this with from have what when they them then than were will would could about into your just like some more been there their where which while after before every still never only also very much'.split(
    ' ',
  ),
);
const guess = (n) => fitting(n);
const snip = (n) =>
  listDone(n.b) ||
  n.b
    .replace(/\[\[|\]\]|[*`]|^\s*(#{1,4}|>|[-*]|\d+[.)])\s/gm, '')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s && s !== name(n))
    .join(' ')
    .slice(0, 150);
const KN = [
  ['List', 'Lists', 'list'],
  ['Voice', 'Voice notes', 'mic'],
  ['Photo', 'Photos', 'pic'],
  ['Long', 'Long writing', 'type'],
];
const on = (n) => (cur === n && docked() ? 'sel' : '') + slc(n);
// A small view of a note, used inside the pockets
const mini = (n) => {
  const ls = n.b.match(/^\s*[-*] \[[ xX]\] .*/gm);
  if (n.img) return `<img src="${esc(pic(n))}" alt=""><b class="mt" dir="auto">${esc(name(n))}</b>`;
  if (n.audio)
    return `<b dir="auto">${esc(name(n))}</b>${wave(n)}${n.b ? `<span dir="auto">${esc(snip(n))}</span>` : ''}`;
  if (ls)
    return `${n.t ? `<b dir="auto">${esc(n.t)}</b>` : ''}${ls
      .slice(0, 4)
      .map(
        (l) =>
          `<span class="mk ${/\[[xX]\]/.test(l) ? 'on' : ''}" dir="auto"><i></i><span>${esc(l.replace(/^\s*[-*] \[.\] /, ''))}</span></span>`,
      )
      .join('')}`;
  return n.t
    ? `<b dir="auto">${esc(n.t)}</b><span dir="auto">${esc(snip(n))}</span>`
    : `<span class="mq" dir="auto">${esc(n.b.slice(0, 130))}</span>`;
};
const pocket = (t, ns, big) => {
  const f = big ? ns.slice(0, 3) : ns.slice(0, 1);
  return `<button class="pk ${big ? 'big' : ''}" data-t="${esc(t)}" data-f="t:${esc(t)}" style="${col(t)}"><span class="pkh"><b dir="auto">${esc(t)}</b><small>${ns.length}</small></span><span class="pks">${!big && ns.length > 2 ? '<span class="sh s3"></span>' : ''}${!big && ns.length > 1 ? '<span class="sh s2"></span>' : ''}${f.map((n) => `<span class="sh s1 ${n.img ? 'im' : ''}">${mini(n)}</span>`).join('')}</span></button>`;
};
const day = (n) => {
  const d = new Date(made(n));
  d.setHours(0, 0, 0, 0);
  return +d;
};
const tline = (n) => {
  const p = snip(n),
    g = tagsOf(n);
  return `<button class="tl2 ${on(n)}" data-f="${esc(n.id)}" data-n="${esc(n.id)}">${n.img ? `<img src="${esc(pic(n))}" alt="">` : ''}<span class="tlm"><b dir="auto">${esc(name(n))}</b>${n.audio && !p ? wave(n) : p ? `<span dir="auto">${esc(p)}</span>` : ''}<small class="tlt"><time datetime="${iso(made(n))}">${clock(made(n))}</time>${edited(n) ? `<time datetime="${iso(n.at)}" title="${full8(n.at)}">Edited ${day({ made: n.at }) === day(n) ? clock(n.at) : dmy(n.at) + ', ' + clock(n.at)}</time>` : ''}</small></span><span class="tld">${g.map((t) => `<i style="${col(t)}" title="${esc(t)}"></i>`).join('')}</span></button>`;
};
const ord = (ns) =>
  [...ns].sort(
    {
      at: (a, b) => b.at - a.at,
      c: (a, b) => made(b) - made(a),
      t: (a, b) => name(a).localeCompare(name(b)),
      w: (a, b) => words(b) - words(a),
      l: (a, b) => joined(b).length - joined(a).length,
    }[so],
  );
function index(L) {
  const v = $('v'),
    un = L.filter(isLoose);
  if (tag || gf) {
    const K = gf && KN.find((k) => k[0] === gf),
      ns = ord(tag ? L : L.filter((n) => kind(n) === gf)),
      ti = tag || K[1];
    v.innerHTML =
      `<div class="ih" style="${tag ? col(tag) : ''}"><button class="ic" data-a="up" aria-label="${tag.includes('/') ? 'Back to ' + esc(upOf(tag)) : 'Back to the whole index'}">${ico('back')}</button><h2 dir="auto">${tag ? pathName(tag) : esc(ti)}</h2><small>${ns.length} ${ns.length === 1 ? 'note' : 'notes'}</small>${tag && !yr(tag) ? `<button class="tb8 tmv" data-a="tagmove">Rename or move</button><button class="tb8 tpn" data-a="tagpin" aria-pressed="${pinned().includes(tag)}">${pinned().includes(tag) ? 'Pinned' : 'Pin'}</button>` : ''}</div>${tag ? innerTags(L) : ''}<div class="sb" role="group" aria-label="Order">${[
        ['at', 'Last edited'],
        ['c', 'Created'],
        ['t', 'A to Z'],
        ['w', 'Longest'],
        ['l', 'Most linked'],
      ]
        .map(([k, l]) => `<button data-s="${k}" aria-pressed="${so === k}">${l}</button>`)
        .join('')}</div>` +
      (ns.length ? '<div class="wall" id="w3"></div>' : '<div class="none">No notes match.</div>');
    if (ns.length) wall($('w3'), ns);
    return;
  }
  const head = `<div class="ixh"><div class="sb" role="group" aria-label="Arrange by">${[
      ['topic', 'Tags'],
      ['date', 'Timeline'],
      ['az', 'A to Z'],
    ]
      .map(([k, l]) => `<button data-gb="${k}" aria-pressed="${grp === k}">${l}</button>`)
      .join(
        '',
      )}</div><span class="ixb"><button class="tb8" data-a="cols">${XI.col}Collections</button><button class="tb8" data-a="trash">${ico('bin')}Trash</button></span></div>`,
    none = '<div class="none">No notes match.</div>';
  if (!L.length) {
    v.innerHTML = head + none;
    return;
  }
  if (grp === 'date') {
    const days = new Map();
    [...L]
      .sort((a, b) => made(b) - made(a))
      .forEach((n) => {
        const d = day(n);
        days.has(d) || days.set(d, []);
        days.get(d).push(n);
      });
    let mo = '',
      t0 = new Date().setHours(0, 0, 0, 0);
    v.innerHTML =
      head +
      `<div class="tm">${[...days]
        .map(([d, ns]) => {
          const D0 = new Date(d),
            m = D0.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
            nm = m !== mo;
          mo = m;
          return `${nm ? `<h3 class="tmo">${m}</h3>` : ''}<section class="td ${d === t0 ? 'now' : ''}"><div class="dd"><b>${D0.getDate()}</b><small>${d === t0 ? 'Today' : D0.toLocaleDateString('en-GB', { weekday: 'short' })}</small></div><div class="dn">${ns.map(tline).join('')}</div></section>`;
        })
        .join('')}</div>`;
    vineOnto(v.querySelector('.tm'));
    return;
  }
  if (grp === 'az') {
    const m = new Map();
    [...L]
      .sort((a, b) => name(a).localeCompare(name(b)))
      .forEach((n) => {
        let c = (name(n).match(/[\p{L}\p{N}]/u) || ['#'])[0].toUpperCase();
        if (/\p{N}/u.test(c)) c = '#';
        m.has(c) || m.set(c, []);
        m.get(c).push(n);
      });
    v.innerHTML =
      head +
      `<div class="az">${[...m].map(([c, ns]) => `<section><h3 dir="auto">${esc(c)}</h3>${ns.map((n) => `<button class="ln ${on(n)}" data-f="${esc(n.id)}" data-n="${esc(n.id)}"><i style="${ncol(n)}"></i><span dir="auto">${esc(name(n))}</span></button>`).join('')}</section>`).join('')}</div>`;
    return;
  }
  const G = treeTags()
    .filter((x) => !yr(x[0]) && !x[0].includes('/'))
    .map(([t]) => [t, L.filter((n) => inTag(n, t))])
    .filter((g) => g[1].length);
  v.innerHTML =
    head +
    (un.length
      ? `<button class="srt" data-a="tidy"><span class="stk"><span class="sh s2"></span><span class="sh s1" dir="auto">${esc(name(un[0]))}</span></span><span class="stt"><b>${un.length} ${un.length === 1 ? 'note' : 'notes'} to sort</b><small>Give each one a tag, one at a time.</small></span><span class="nw">Sort</span></button>`
      : '') +
    pockets(G) +
    (KN.some((k) => L.some((n) => kind(n) === k[0]))
      ? `<h3 class="kh">What’s in them</h3><div class="kds">${KN.map(([k, l, i]) => {
          const c = L.filter((n) => kind(n) === k).length;
          return c ? `<button data-gf="${k}">${ico(i)}${l}<small>${c}</small></button>` : '';
        }).join('')}</div>`
      : '');
}
// Sorting: one note at a time
let sq = [],
  sn = 0;
function sorter() {
  sq = N.filter(isLoose)
    .sort((a, b) => b.at - a.at)
    .map((n) => n.id);
  sn = 0;
  $('so').showModal();
  soDraw();
}
function soDraw(dir) {
  const n = N.find((x) => x.id === sq[sn]),
    left = sq.length - sn;
  if (!n && sn < sq.length) {
    sn++;
    return soDraw(dir);
  }
  if (!n) {
    $('sb0').innerHTML =
      `<div class="sod">${ico('done')}<h2>All sorted</h2><p>New notes without a tag will wait here.</p><button class="nw" data-o="x">Done</button></div>`;
    $('sb0').querySelector('button').focus();
    return;
  }
  const g = guess(n),
    rest = allTags()
      .map((t) => t[0])
      .filter((t) => !g.includes(t));
  $('sb0').innerHTML =
    `<div class="soh"><small>${sn + 1} of ${sq.length}</small><button class="ic" data-o="x" aria-label="Close">${ico('cross')}</button></div><div class="sow">${left > 2 ? '<div class="sh s3"></div>' : ''}${left > 1 ? '<div class="sh s2"></div>' : ''}<div class="sh s1" id="soc">${n.img ? `<img src="${esc(pic(n))}" alt="">` : ''}${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${n.audio ? wave(n) : ''}<div class="md" dir="auto">${md(n.b)}</div></div></div><div class="sot">${g.map((t) => `<button class="chip gu" style="${col(t)}" data-o="t" data-q1="${esc(t)}">${esc(t)}</button>`).join('')}${rest.map((t) => `<button class="chip" style="${col(t)}" data-o="t" data-q1="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="sof"><input id="son" placeholder="New tag" aria-label="New tag" autocomplete="off"><button class="b" data-o="open">Open</button><button class="b" data-o="skip">Skip</button></div>`;
  if (dir)
    an(
      $('soc'),
      [
        { transform: 'translateY(9px) scale(.955)', opacity: 0.5 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 280 },
    );
}
function soGo(t) {
  const n = N.find((x) => x.id === sq[sn]),
    c = $('soc'),
    next = () => {
      sn++;
      soDraw(1);
    };
  if (t) {
    n.g.push(t);
    save();
    draw();
    toast('Filed under ' + t, () => {
      n.g = n.g.filter((x) => x !== t);
      sn = Math.max(0, sq.indexOf(n.id));
      save();
      draw();
      if ($('so').open) soDraw(1);
    });
  }
  const a = an(
    c,
    [
      { transform: 'none', opacity: 1 },
      { transform: t ? 'translateY(-70px) scale(.9)' : 'translateX(110%) rotate(4deg)', opacity: 0 },
    ],
    { duration: 190, easing: 'ease-in' },
  );
  if (a) {
    $('sb0').inert = true;
    a.onfinish = () => {
      $('sb0').inert = false;
      next();
    };
  } else next();
}
$('so').addEventListener('click', (e) => {
  e.stopPropagation();
  if (e.target === $('so')) {
    $('so').close();
    return;
  }
  const b = e.target.closest('[data-o]');
  if (!b) return;
  const o = b.dataset.o;
  if (o === 'x') $('so').close();
  else if (o === 't') soGo(b.dataset.q1);
  else if (o === 'skip') soGo('');
  else {
    const n = N.find((x) => x.id === sq[sn]);
    $('so').close();
    open(n, false);
  }
});
$('so').addEventListener('keydown', (e) => {
  if (e.target.id === 'son' && e.key === 'Enter') {
    e.preventDefault();
    const v = tagf(e.target.value);
    if (v) soGo(v);
  }
});
// Map: what the notes are about, and what they circle around without saying
const DULL = new Set(
  (
    'that this with from have what when they them then than were will would could should about into onto your yours mine just like some more been there their theirs where which while after before every still never only also very much many most other others another each such same here over under again once back even ever well good best better great nice little long short away down want wants need needs make makes made take takes took come comes came going goes gone went know knows knew think thinks thought keep keeps kept find finds found look looks looked feel feels felt said says tell told give gave gives work works time times thing things something anything nothing everything someone anyone everyone year years month months week weeks today tomorrow yesterday morning evening night people first second last next through between without within because though although until since really maybe perhaps always often sometimes already almost enough quite rather being does doing done having might must shall cannot dont didnt wasnt cant wont youre were thats itself himself herself myself yourself ourselves themselves both either neither these those whose whom part place places kind sort start starts started stop stops leave leaves left right able around along across against during toward towards upon else instead anyway okay yeah sure idea ideas note notes write writes writing wrote written read reads reading page line lines word words list title chapter main small thick slow early badly finish finished finish began begin open close call calls called bring brings check ready person speak speaks answer answers answered sample number text fairly doesn isn aren wasn weren hadn hasn haven couldn wouldn shouldn didn ' +
    'على إلى هذا هذه ذلك التي الذي كان كانت لكن عندما حتى بعد قبل مع عند كل لأن أيضا'
  ).split(/\s+/),
);
const stem = (w) =>
  /^[a-z]+$/.test(w) ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w.replace(/^ال(?=.{3})/, '');
let MI = [];
try {
  MI = JSON.parse(localStorage.getItem('leaves-mapoff') || '[]');
} catch (e) {}
const plain = (n) => (n.t + '. ' + n.b).replace(/\[\[|\]\]|[*`#>]/g, ' ');
function terms(L) {
  const M = new Map(),
    own = new Set([
      ...allTags().flatMap((t) => t[0].split('/').map(stem)),
      ...N.filter((n) => n.t && !/^Voice note, /.test(n.t)).flatMap((n) =>
        (n.t.toLowerCase().match(/\p{L}{4,}/gu) || []).map(stem),
      ),
    ]);
  L.forEach((n) => {
    const seen = new Set();
    for (const m of plain({
      t: /^Voice note, /.test(n.t) ? '' : n.t,
      b: n.b.replace(/\[\[[^\]]*\]\]/g, ' '),
    }).matchAll(/\p{L}[\p{L}'’]{3,}/gu)) {
      const raw = m[0].replace(/['’].*$/, ''),
        w = raw.toLowerCase(),
        s = stem(w);
      if (s.length < 4 || DULL.has(w) || DULL.has(s)) continue;
      let o = M.get(s);
      if (!o) M.set(s, (o = { s, f: new Map(), ns: [], hits: 0 }));
      o.hits++;
      o.f.set(w, (o.f.get(w) || 0) + 1);
      if (!seen.has(s)) {
        seen.add(s);
        o.ns.push(n);
      }
    }
  });
  return [...M.values()].map((o) => ({
    ...o,
    w: [...o.f].sort((a, b) => b[1] - a[1])[0][0],
    own: own.has(o.s),
  }));
}
const Cap = (w) => w[0].toUpperCase() + w.slice(1),
  plu = (n, a) => n + ' ' + a + (n === 1 ? '' : 's'),
  quoteOf = (n, s) => {
    const x =
      plain(n)
        .split(/(?<=[.!?؟])\s+|\n+/)
        .map((y) => y.trim())
        .find((y) => (y.toLowerCase().match(/\p{L}+/gu) || []).some((w) => stem(w) === s)) || '';
    return esc(x.slice(0, 150)).replace(/\p{L}+/gu, (w) =>
      stem(w.toLowerCase()) === s ? `<mark>${w}</mark>` : w,
    );
  };
let mp = null,
  msel = null,
  mtrail = [],
  mkf = '',
  myf = 0;
// What kind of writing a note is works as a filter. What it is about is the map.
const yrOf = (n) => new Date(made(n)).getFullYear();
// Every outer tag and kind with its notes, years left out
function tagSets(L) {
  const m = new Map();
  L.forEach((n) =>
    new Set(tagsOf(n).map((t) => kinds().find((k) => holds(k, t)) || rootOf(t))).forEach((t) => {
      if (yr(t)) return;
      m.has(t) ? m.get(t).ns.push(n) : m.set(t, { t, ns: [n] });
    }),
  );
  return m;
}
function themes(L) {
  const all = [...tagSets(L).values()]
      .sort((a, b) => b.ns.length - a.ns.length || (a.t < b.t ? -1 : 1)),
    k = all.filter((x) => !isKind(x.t));
  return k.length >= 4 ? k : all;
}
const together = (a, b) => {
  const s = new Set(a.ns);
  let c = 0;
  b.ns.forEach((n) => {
    if (s.has(n)) c++;
  });
  return c;
};
function insight(L) {
  const T = terms(L),
    small = L.length < 40,
    mn = small ? 2 : Math.max(3, Math.ceil(L.length / 90)),
    off = new Set(MI),
    tags = themes(L);
  const said = T.filter(
    (o) => !o.own && !off.has('w:' + o.s) && o.ns.length >= mn && o.ns.length < Math.max(5, L.length * 0.6),
  ).sort((a, b) => b.ns.length - a.ns.length || b.hits - a.hits);
  const df = new Map(T.map((o) => [o.s, o.ns.length])),
    tw = new Map(L.map((n) => [n, new Set()]));
  T.forEach((o) => o.ns.forEach((n) => tw.get(n).add(o.s)));
  const pairs = [],
    tt = L.filter((n) => n.t).slice(0, 240);
  for (let i = 0; i < tt.length; i++)
    for (let j = i + 1; j < tt.length; j++) {
      const a = tt[i],
        b = tt[j];
      if (off.has('p:' + a.id + b.id)) continue;
      const sh = [];
      tw.get(a).forEach((s) => {
        if (tw.get(b).has(s) && df.get(s) <= Math.max(4, L.length * 0.05)) sh.push(s);
      });
      if (sh.length >= 2) pairs.push({ a, b, sh, k: sh.reduce((x, s) => x + 1 / df.get(s), 0) });
    }
  const good = pairs
    .sort((x, y) => y.k - x.k)
    .filter((p) => !joined(p.a).includes(p.b))
    .slice(0, 3);
  const qs = [];
  L.forEach((n) => {
    if (/[?؟]/.test(n.t + n.b))
      for (const m of plain(n).matchAll(/[^.!?؟\n]{8,140}[?؟]/g)) qs.push({ n, q: m[0].trim() });
  });
  const wk = L.filter((n) => Date.now() - n.at < 30 * D),
    tot = wk.reduce((s, n) => s + words(n), 0) || 1,
    share = tags
      .map((x) => ({ ...x, w: x.ns.filter((n) => wk.includes(n)).reduce((s, n) => s + words(n), 0) }))
      .sort((a, b) => b.w - a.w)[0];
  const quiet = tags
    .filter((x) => x.ns.length > 1)
    .map((x) => ({ ...x, last: Math.max(...x.ns.map((n) => n.at)) }))
    .filter((x) => Date.now() - x.last > 21 * D)
    .sort((a, b) => b.ns.length - a.ns.length)
    .slice(0, 2);
  const lost = [...new Set(L.flatMap((n) => links(n)).filter((l) => !find(l)))].slice(0, 3);
  return {
    T,
    tags,
    any: tagSets(L),
    said,
    good,
    qs,
    share: share && share.w ? { ...share, p: Math.round((share.w / tot) * 100) } : null,
    quiet,
    lost,
  };
}
const bothH = (x) => {
  const p = mtrail.length > 1 && mp.I.any.get(mtrail[mtrail.length - 2].replace(/^t:/, ''));
  if (!p) return '';
  const s = new Set(p.ns),
    b = x.ns.filter((n) => s.has(n)).sort((a, c) => c.at - a.at);
  return b.length
    ? `<h3>Also about ${esc(p.t)}, ${b.length} of them</h3>${b
        .slice(0, 3)
        .map(
          (n) =>
            `<button class="mr" data-n="${esc(n.id)}"><b dir="auto">${esc(name(n))}</b><small>${ago(n.at)}</small></button>`,
        )
        .join('')}`
    : '';
};
function mside() {
  const s = $('ms');
  if (!s || !mp) return;
  const I = mp.I,
    b = msel,
    back = `<button class="ic" data-k="${esc(mtrail.length > 1 && b && b[0] !== 'p' ? mtrail[mtrail.length - 2] : 'home')}" aria-label="Back">${ico('back')}</button>`,
    row = (n) =>
      `<button class="mr" data-n="${esc(n.id)}"><b dir="auto">${esc(name(n))}</b><small>${ago(n.at)}</small></button>`;
  let h = '';
  if (b && b[0] === 'n') {
    const n = N.find((x) => 'n:' + x.id === b);
    if (!n) {
      msel = null;
      return mside();
    }
    const j = joined(n).filter((o) => !o.lk),
      g = kindFirst(tagsOf(n)).filter((t) => !yr(t));
    h = `<div class="mh">${back}<h2 dir="auto">${esc(name(n))}</h2></div><p>${dmy(made(n), 1)}, ${plu(words(n), 'word')}</p><p class="mpre" dir="auto">${esc(n.lk ? 'This note is locked.' : snip(n))}</p>${g.length ? `<h3>Kind and tags</h3><div class="chips">${g.map((t) => `<button class="chip" style="${col(t)}" data-k="t:${esc(kinds().find((k) => holds(k, t)) || rootOf(t))}">${esc(t)}</button>`).join('')}</div>` : ''}${j.length ? `<h3>Linked notes</h3>${j.map((o) => `<button class="mr" data-k="n:${esc(o.id)}"><b dir="auto">${esc(name(o))}</b><small>${ago(o.at)}</small></button>`).join('')}` : ''}<div class="mb"><button class="nw" data-n="${esc(n.id)}">Open the note</button></div>`;
  } else if (b && b[0] === 't') {
    const x = I.any.get(b.slice(2));
    if (!x) {
      msel = null;
      return mside();
    }
    const ns = [...x.ns].sort((a, c) => c.at - a.at),
      wks = Array(12).fill(0);
    ns.forEach((n) => {
      const w = Math.floor((Date.now() - n.made) / (7 * D));
      if (w < 12) wks[11 - w]++;
    });
    const mx = Math.max(1, ...wks),
      w2 = mp.near(x),
      us = I.T.filter((o) => stem(x.t) !== o.s && o.ns.filter((n) => x.ns.includes(n)).length > 1 && !o.own)
        .sort((a, c) => c.ns.length - a.ns.length)
        .slice(0, 5);
    h = `<div class="mh">${back}<h2 class="dt" style="${col(x.t)}" dir="auto">${esc(x.t)}</h2></div><p>${plu(ns.length, 'note')}. The latest was ${ago(ns[0].at) === 'now' ? 'just now' : ago(ns[0].at) + (/\d (min|h|day)/.test(ago(ns[0].at)) ? ' ago' : '')}.</p><div class="mw" role="img" aria-label="Notes started each week for 12 weeks">${wks.map((v) => `<i style="height:${v ? 14 + (v / mx) * 34 : 4}px;${v ? col(x.t) : ''}"></i>`).join('')}</div><small class="mc"><span>12 weeks ago</span><span>This week</span></small>${bothH(x)}${
      w2.length
        ? `<h3>Often comes with</h3>${w2
            .slice(0, 8)
            .sort((a, b) => b.c - a.c)
            .map(
              (o) =>
                `<button class="mn3" data-k="t:${esc(o.t)}" style="${col(o.t)};--w:${Math.max(4, Math.round((o.c / ns.length) * 100))}%"><b dir="auto">${esc(o.t)}</b><i></i><small>${o.c}</small></button>`,
            )
            .join('')}`
        : '<h3>Stands alone</h3><p>None of these notes share a tag with your others.</p>'
    }${us.length ? `<h3>Words that keep coming up here</h3><div class="chips">${us.map((o) => `<button class="chip nt2" data-k="w:${esc(o.s)}">${esc(o.w)}</button>`).join('')}</div>` : ''}<h3>Notes</h3>${ns.slice(0, 5).map(row).join('')}<div class="mb"><button class="nw" data-k="write:${esc(x.t)}">Write about this</button><button class="b" data-k="open:${esc(x.t)}">See all</button></div>`;
  } else if (b && b[0] === 'w') {
    const o = I.T.find((t) => t.s === b.slice(2));
    if (!o) {
      msel = null;
      return mside();
    }
    h = `<div class="mh">${back}<h2 dir="auto">${esc(o.w)}</h2></div><p>You mention this in ${plu(o.ns.length, 'note')}, but it has no note or tag of its own.</p>${o.ns
      .slice(0, 6)
      .map(
        (n) =>
          `<button class="mr mq2" data-n="${esc(n.id)}"><span dir="auto">${quoteOf(n, o.s) || esc(name(n))}</span><small dir="auto">${esc(name(n))}</small></button>`,
      )
      .join(
        '',
      )}<div class="mb"><button class="nw" data-k="about:${esc(o.s)}">Write about it</button><button class="b" data-k="topic:${esc(o.s)}">Make it a tag</button><button class="b qt" data-k="off:w:${esc(o.s)}">Not interesting</button></div>`;
  } else if (b && b[0] === 'p') {
    const p = I.good[+b.slice(2)];
    if (!p) {
      msel = null;
      return mside();
    }
    const ws = p.sh.map((s) => I.T.find((o) => o.s === s).w);
    h = `<div class="mh">${back}<h2>Two notes that may belong together</h2></div><p>Both mention ${ws
      .slice(0, 4)
      .map((w) => `<mark>${esc(w)}</mark>`)
      .join(
        ', ',
      )}, but they aren't linked.</p>${row(p.a)}${row(p.b)}<div class="mb"><button class="nw" data-k="link:${b.slice(2)}">Link them</button><button class="b qt" data-k="off:p:${esc(p.a.id + p.b.id)}">Not related</button></div>`;
  } else {
    const F = [];
    I.said
      .slice(0, 3)
      .forEach((o) =>
        F.push([
          `w:${o.s}`,
          `You keep mentioning <q dir="auto">${esc(o.w)}</q>`,
          `In ${plu(o.ns.length, 'note')}, but never in one of its own.`,
        ]),
      );
    I.good
      .slice(0, 2)
      .forEach((p, i) =>
        F.push([
          `p:${i}`,
          `<bdi>${esc(name(p.a))}</bdi> and <bdi>${esc(name(p.b))}</bdi>`,
          `They share ${plu(p.sh.length, 'unusual word')} but aren't linked.`,
        ]),
      );
    if (I.share)
      F.push([
        `t:${I.share.t}`,
        `${I.share.p}% of your words went to <q dir="auto">${esc(I.share.t)}</q>`,
        'Counting the last 30 days.',
      ]);
    I.quiet.forEach((x) =>
      F.push([
        `t:${x.t}`,
        `<q dir="auto">${esc(x.t)}</q> has gone quiet`,
        `${plu(x.ns.length, 'note')}, the latest on ${ago(x.last)}.`,
      ]),
    );
    I.lost.forEach((l) =>
      F.push([`new:${l}`, `<q dir="auto">${esc(l)}</q> is linked but not written`, 'Start that note.']),
    );
    h = `<div class="mh"><h2>What stands out</h2></div>${F.length ? F.map(([k, t, d]) => `<button class="mf" data-k="${esc(k)}"><i class="${k[0] === 't' ? '' : 'o'}" style="${k[0] === 't' ? col(k.slice(2)) : ''}"></i><span><b>${t}</b><small>${d}</small></span></button>`).join('') : '<p>Nothing yet. Once you have written a few more notes, patterns will show up here.</p>'}${
      I.qs.length
        ? `<h3>Questions you asked</h3>${I.qs
            .slice(0, 4)
            .map(
              (x) =>
                `<button class="mr mq2" data-n="${esc(x.n.id)}"><span dir="auto">${esc(x.q)}</span><small dir="auto">${esc(name(x.n))}</small></button>`,
            )
            .join('')}`
        : ''
    }${I.tags.length > 4 ? `<h3>All tags</h3><div class="chips">${I.tags.map((x) => chipOf('t:' + x.t)).join('')}</div>` : ''}`;
  }
  s.innerHTML = h;
  s.scrollTop = 0;
  an(
    s,
    [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 220 },
  );
}
const chipOf = (k) => {
  const t = k.slice(2);
  if (k[0] === 't') return `<button class="chip" style="${col(t)}" data-k="${esc(k)}">${esc(t)}</button>`;
  const o = mp.I.T.find((x) => x.s === t);
  return `<button class="chip nt2" data-k="${esc(k)}">${esc(o ? o.w : t)}</button>`;
};
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || !mp) return;
    e.stopPropagation();
    const k = b.dataset.k,
      I = mp.I,
      i = k.indexOf(':'),
      a = i < 0 ? k : k.slice(0, i),
      z = k.slice(i + 1),
      off = (x) => {
        MI.push(x);
        try {
          localStorage.setItem('leaves-mapoff', JSON.stringify(MI));
        } catch (e) {}
        msel = null;
        draw();
        toast('Hidden from the map', () => {
          MI = MI.filter((y) => y !== x);
          try {
            localStorage.setItem('leaves-mapoff', JSON.stringify(MI));
          } catch (e) {}
          draw();
        });
      };
    if (a === 'home') {
      msel = null;
      mtrail = [];
    } else if (['t', 'w', 'p', 'n'].includes(a)) {
      msel = k;
      if (a !== 'p') {
        const j = mtrail.indexOf(k);
        j < 0 ? mtrail.push(k) : (mtrail.length = j + 1);
      }
    } else if (a === 'write') {
      open(add({ g: [z] }), true);
      return;
    } else if (a === 'open') {
      tag = z;
      gf = null;
      go('index');
      return;
    } else if (a === 'new') {
      open(add({ t: z }), true);
      return;
    } else if (a === 'about') {
      const o = I.T.find((t) => t.s === z),
        ls = o.ns
          .filter((n) => n.t)
          .slice(0, 5)
          .map((n) => `[[${n.t}]]`);
      open(add({ t: Cap(o.w), b: ls.length ? '\n\nMentioned in ' + ls.join(', ') : '' }), true);
      $('ex').setSelectionRange(0, 0);
      msel = null;
      return;
    } else if (a === 'topic') {
      const o = I.T.find((t) => t.s === z),
        t = o.w.toLowerCase();
      o.ns.forEach((n) => n.g.push(t));
      save();
      msel = 't:' + t;
      draw();
      toast(`${plu(o.ns.length, 'note')} filed under ${t}`, () => {
        o.ns.forEach((n) => (n.g = n.g.filter((x) => x !== t)));
        msel = null;
        save();
        draw();
      });
      return;
    } else if (a === 'off') {
      off(z);
      return;
    } else if (a === 'link') {
      const p = I.good[+z],
        was = p.a.b;
      p.a.b = was.trimEnd() + `\n\nSee also [[${p.b.t}]]`;
      p.a.at = Date.now();
      save();
      msel = null;
      draw();
      toast('Linked', () => {
        p.a.b = was;
        save();
        draw();
      });
      return;
    }
    mside();
    mp.wake(true);
    if (innerWidth <= 820 && b.closest('#ms'))
      scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  },
  true,
);
/* one note */
const TL = [
  ['#', 'Tag'],
  ['[[', 'Link note'],
  ['# ', 'Heading'],
  ['**', 'Bold'],
  ['*', 'Italic'],
  ['- ', 'Bullets'],
  ['- [ ] ', 'Tick list'],
  ['> ', 'Quote'],
];
$('tl').innerHTML =
  TL.map(([m, l]) => `<button data-m="${esc(m)}">${l}</button>`).join('') +
  '<button data-a="pic2">Photo</button><button data-a="ink2">Handwriting</button><button data-a="now">Date and time</button>';
function open(n, w) {
  if (n.lk) {
    lockOpen(n);
    return;
  }
  const p = cur;
  if (p && p !== n && !p.t && !p.b.trim() && !p.img && !p.audio) N = N.filter((x) => x !== p);
  cur = n;
  write = w ?? !n.b;
  const D2 = docked(),
    first = !$('ed').open;
  if (first) {
    origin();
    document.body.classList.toggle('dock', D2);
    D2 ? $('ed').show() : $('ed').showModal();
  }
  if (D2 && (first || view !== 'map')) draw();
  $('ed').querySelector('.eb').scrollTop = 0;
  $('et').value = n.t;
  $('ex').value = n.b;
  ed();
  if (write) $('ex').focus();
}
// A long title goes on below, so all of it can be read
const etFit = () => {
  if (window.CSS && CSS.supports('field-sizing', 'content')) return;
  $('et').style.height = 'auto';
  $('et').style.height = $('et').scrollHeight + 'px';
};
addEventListener('resize', etFit);
const toBody = () => {
  write = true;
  ed();
  $('ex').focus();
};
// Puts a part of the open note on the page. After a sync only what really changed is drawn again:
// drawing the same text once more makes it jump under your finger.
function part8(id, h, quiet) {
  const e = $(id);
  if (quiet && e.h8 === h) return false;
  e.h8 = h;
  e.innerHTML = h;
  return true;
}
function ed(quiet) {
  const n = cur,
    g = tagsOf(n).filter((t) => !isKind(t));
  stamps();
  etFit();
  $('eh').style = ncol(n);
  $('ed').dataset.hue = khue(n);
  $('ed').dataset.top = n.lk ? '' : ktop(n);
  $('es').textContent = wst8(n);
  $('erd').hidden = RND !== n.id;
  $('ei').style.color = n.pin ? 'var(--go)' : '';
  $('ei').setAttribute('aria-pressed', !!n.pin);
  $('ep').hidden = write;
  $('ex').hidden = !write;
  const fresh = !write && part8('ep', mdl(n.b) || '<p class="smp">Tap to write</p>', quiet);
  part8(
    'em',
    shotsHtml(n) +
    (n.audio
      ? `<div class="au"><audio controls src="${esc(snd(n))}"></audio>${ears() ? (TQ.some((x) => x.id === n.id) ? '<p class="smp tw8" id="twp">' + esc(earSays(n)) + '</p>' : plainOld(n.b) ? '<button class="b tw8" data-a="totext">Turn into text</button>' : '<button class="b tw8" data-a="again">Write it out again</button>') : '<button class="b tw8" data-a="toai">Write it out with AI</button>'}</div>`
      : ''),
    quiet,
  );
  part8(
    'tg',
    (n.lk ? '' : kindSlot(n)) +
    g
      .map(
        (t) =>
          `<span class="chip tgc8" style="${col(t)}"><button data-gt="${esc(t)}" title="Show every note with this tag">${esc(t)}</button><button data-g="${esc(t)}" aria-label="Remove tag ${esc(t)}">×</button></span>`,
      )
      .join('') +
    '<input id="gi" placeholder="Add a tag" aria-label="Add a tag" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span id="tsg"></span>',
    quiet,
  );
  hintSoon(180);
  const j = joined(n);
  const eh = j.length
    ? '<h4>Linked notes</h4><div class="chips">' +
      j
        .map(
          (o) =>
            `<button class="chip" style="${ncol(o)};min-height:40px" data-n="${esc(o.id)}">${esc(name(o))}</button>`,
        )
        .join('') +
      '</div>'
    : '';
  if (part8('el', eh + inCols(n) + '<div id="el8"></div>', quiet) || fresh) similar(n);
  if (fresh) lamp8();
  exFit();
}
/* Reading and writing happen in the same place: the text box is as long as the text, and going
   from one to the other keeps the words where they are on the screen */
const NEWBOX = window.CSS && CSS.supports('field-sizing', 'content');
function exFit() {
  const x = $('ex');
  if (NEWBOX || x.hidden) return;
  const b = x.parentElement,
    y = b.scrollTop;
  x.style.height = 'auto';
  x.style.height = x.scrollHeight + 'px';
  if (b.scrollTop !== y) b.scrollTop = y;
}
addEventListener('resize', exFit);
// How often a piece of text comes before a place in it
const nthOf = (s, w, end) => {
  let c = 0;
  for (let i = s.indexOf(w); i >= 0 && i < end; i = s.indexOf(w, i + 1)) c++;
  return c;
};
const nthAt = (s, w, k) => {
  let i = s.indexOf(w);
  while (k-- > 0 && i >= 0) i = s.indexOf(w, i + 1);
  return i;
};
// The letter under your finger in the reading view, as a place in the note's own text
function atTap(x, y) {
  const r = document.caretPositionFromPoint
      ? document.caretPositionFromPoint(x, y)
      : document.caretRangeFromPoint && document.caretRangeFromPoint(x, y),
    t = r && (r.offsetNode || r.startContainer),
    o = r ? (r.offsetNode ? r.offset : r.startOffset) : 0;
  if (!t || t.nodeType !== 3 || !$('ep').contains(t)) return null;
  const a = Math.max(0, Math.min(o, t.data.length) - 24),
    w = t.data.slice(a, o + 24);
  if (!w.trim()) return null;
  const all = document.createRange();
  all.selectNodeContents($('ep'));
  all.setEnd(t, a);
  const i = nthAt(cur.b, w, nthOf($('ep').textContent, w, all.toString().length));
  if (i < 0) return null;
  const c = document.createRange();
  c.setStart(t, Math.min(o, t.data.length));
  const q = c.getClientRects()[0];
  return { i: i + o - a, y: q ? q.top : y - 12 };
}
function writeAt(x, y) {
  const p = atTap(x, y),
    b = $('ed').querySelector('.eb'),
    k = b.scrollTop / Math.max(1, b.scrollHeight - b.clientHeight);
  write = true;
  ed();
  const e = $('ex');
  e.focus({ preventScroll: true });
  if (p) {
    e.setSelectionRange(p.i, p.i);
    b.scrollTop += spot8(e, p.i).t - p.y;
  } else b.scrollTop = k * (b.scrollHeight - b.clientHeight);
}
// When the keyboard comes up, the cursor must not end up behind it
new ResizeObserver(() => {
  const e = $('ex'),
    b = e.parentElement;
  if (document.activeElement !== e || e.hidden) return;
  const p = spot8(e, e.selectionStart),
    z = b.getBoundingClientRect();
  if (p.b > z.bottom - 14 && p.t < z.bottom + innerHeight) b.scrollTop += p.b - z.bottom + 14;
}).observe($('ex').parentElement);
// Back to reading: the line with the cursor stays where it is, if you can see it
function readAt() {
  const e = $('ex'),
    b = $('ed').querySelector('.eb'),
    m = b.scrollHeight - b.clientHeight,
    k = m > 0 ? b.scrollTop / m : 0,
    i = e.selectionStart,
    s = e.value,
    y = spot8(e, i).t,
    z = b.getBoundingClientRect(),
    a = s.lastIndexOf('\n', i - 1) + 1,
    c = (s.indexOf('\n', i) + 1 || s.length + 1) - 1,
    // A piece of the line without signs that are not shown
    w = (s.slice(Math.max(a, i - 12), c).match(/[^*_#[\]`>|~\\-]{3,30}/) || [''])[0],
    at = s.indexOf(w, Math.max(a, i - 12)),
    // Not the space before it, which can still be on the line above
    sp = w.length - w.trimStart().length,
    y1 = spot8(e, at + sp).t;
  write = false;
  ed();
  if (m <= 0) return;
  if (w.trim() && y > z.top && y < z.bottom) {
    const T = $('ep').textContent,
      j = nthAt(T, w, nthOf(s, w, at)) + sp;
    if (j >= sp) {
      const W = document.createTreeWalker($('ep'), NodeFilter.SHOW_TEXT);
      for (let n = 0, t; (t = W.nextNode()); n += t.data.length)
        if (n + t.data.length > j) {
          const r = document.createRange();
          r.setStart(t, j - n);
          r.setEnd(t, j - n + 1);
          b.scrollTop += r.getBoundingClientRect().top - y1;
          return;
        }
    }
  }
  b.scrollTop = k * (b.scrollHeight - b.clientHeight);
}
const touch = () => {
  cur.at = Date.now();
  save();
  stamps();
  later();
  hintSoon(1100);
};
const undock = () => {
  document.body.classList.remove('dock');
  $('ed').classList.remove('full');
};
function shut() {
  undock();
  if (!cur) return;
  const n = cur;
  cur = null;
  if (!n.t && !n.b.trim() && !n.img && !n.audio) N = N.filter((x) => x !== n);
  save();
  draw();
}
$('ed').addEventListener('close', shut);
$('et').oninput = (e) => {
  const x = $('et');
  // A title is one line of text, also when it is pasted or the keyboard sends Enter in its own way
  if (/[\r\n]/.test(x.value)) {
    const a = x.selectionStart;
    x.value = x.value.replace(/[\r\n]/g, ' ');
    x.setSelectionRange(a, a);
    if (e && /insert(LineBreak|Paragraph)/.test(e.inputType)) {
      x.value = x.value.trim();
      setTimeout(toBody, 0);
    }
  }
  etFit();
  const old = cur.t,
    t = x.value;
  if (old && t && N.filter((n) => n.t === old).length === 1)
    N.forEach((n) => {
      if (n !== cur) n.b = n.b.split('[[' + old + ']]').join('[[' + t + ']]');
    });
  cur.t = t;
  touch();
};
$('et').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    toBody();
  }
};
$('ex').oninput = () => {
  cur.b = $('ex').value;
  exFit();
  touch();
  $('es').textContent = wst8(cur);
};
$('ex').onblur = () =>
  setTimeout(() => {
    if (
      cur &&
      document.hasFocus() &&
      !$('kdm').open &&
      !$('ed').querySelector('.ft').contains(document.activeElement) &&
      document.activeElement !== $('ex') &&
      cur.b.trim()
    ) {
      readAt();
    }
  }, 150);
$('ex').onkeydown = (e) => carry(e);
function carry(e) {
  if (e.key !== 'Enter' || e.shiftKey) return;
  const x = e.target,
    p = x.selectionStart,
    l = x.value.slice(0, p).split('\n').pop(),
    m = l.match(/^(\s*[-*] \[[ xX]\] |\s*[-*] |\s*(\d+)\. )(.*)/);
  if (!m) return;
  e.preventDefault();
  if (!m[3]) {
    x.setRangeText('', p - l.length, p, 'end');
  } else
    x.setRangeText('\n' + (m[2] ? +m[2] + 1 + '. ' : m[1].replace(/[xX]/, ' ')), p, x.selectionEnd, 'end');
  x.oninput();
}
function mark(m) {
  write = true;
  ed();
  const x = $('ex');
  x.focus();
  let a = x.selectionStart,
    b = x.selectionEnd,
    s = x.value.slice(a, b);
  if (m === '[[') {
    put8(x, a, b, '[[' + s + ']]', s ? undefined : a + 2);
    acFor(x);
    return;
  } else if (m === '#') {
    // Selected words become the tag
    const g = tagf(s);
    put8(x, a, b, (/(^|\s)$/.test(x.value.slice(0, a)) ? '' : ' ') + '#' + g);
    acFor(x);
    return;
  } else if (m[0] === '*') {
    x.setRangeText(m + (s || 'text') + m, a, b, 'end');
    if (!s) x.setSelectionRange(a + m.length, a + m.length + 4);
  } else {
    a = x.value.lastIndexOf('\n', a - 1) + 1;
    x.setRangeText(
      x.value
        .slice(a, b)
        .split('\n')
        .map((l) => m + l)
        .join('\n'),
      a,
      b,
      'end',
    );
  }
  x.oninput();
}
const add = (o) => {
    const n = {
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      t: '',
      b: '',
      g: tag ? [tag] : [],
      at: Date.now(),
      made: Date.now(),
      ...o,
    };
    N.push(n);
    save();
    if (n.audio || n.img) saveNow();
    if (navigator.storage && navigator.storage.persist && !asked) {
      asked = true;
      navigator.storage.persist().catch(() => {});
    }
    return n;
  },
  localStorageOk = () => {
    try {
      return !!localStorage;
    } catch (e) {
      return false;
    }
  };
let asked = false;
let tt = 0;
function toast(s, u, label) {
  $('toast').textContent = s;
  if (u) {
    const b = document.createElement('button');
    b.textContent = label || 'Undo';
    b.onclick = () => {
      $('toast').hidden = true;
      u();
    };
    $('toast').append(b);
  } else $('toast').style.paddingRight = '18px';
  const h =
    [...document.querySelectorAll('dialog:modal')].pop() ||
    ($('zen').open
      ? $('zen')
      : $('so').open
        ? $('so')
        : $('vs').open
          ? $('vs')
          : $('sy').open
            ? $('sy')
            : $('xp').open
              ? $('xp')
              : $('look').open
                ? $('look')
                : $('ed').open
                  ? $('ed')
                  : document.body);
  h.append($('toast'));
  $('toast').hidden = false;
  clearTimeout(tt);
  tt = setTimeout(bye, 5000);
}
let forNote = null;
$('file').onchange = async () => {
  const f = $('file').files[0];
  $('file').value = '';
  if (!f) return;
  let blob = f;
  try {
    const b = await createImageBitmap(f),
      k = Math.min(1, 1600 / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = b.width * k;
    c.height = b.height * k;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    blob = (await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85))) || f;
  } catch {}
  if (forNote) {
    forNote.img = blob;
    forNote.url = null;
    touch();
    ed();
  } else {
    const n = add({ img: blob });
    await saveNow();
    open(n, false);
  }
};
/* Looks after a recording: keeps the screen on, and notices when the device stopped listening.
   A web app can't record reliably behind a locked screen, so the least it can do is say so. */
function recWatch(mr, track) {
  let wl = null,
    over = false,
    lost = 0,
    pieces = 0,
    muted = 0,
    away = null,
    timer = 0;
  const say = (s) => {
    $('rw').textContent = s;
    $('rw').hidden = !s;
  };
  const long = (ms) => {
    const s = Math.round(ms / 1000);
    return s < 90 ? s + ' seconds' : Math.round(s / 60) + ' minutes';
  };
  const gap = () => 'About ' + long(lost) + ' may be missing. The device stopped listening for a while.';
  const awake = async () => {
    if (over || document.hidden || (wl && !wl.released)) return;
    try {
      const w = await navigator.wakeLock.request('screen');
      if (over) w.release().catch(() => {});
      else wl = w;
    } catch (e) {
      if (!over && !lost && !document.hidden) say('Your screen may turn off by itself. Keep it on while you record.');
    }
  };
  const unmute = () => {
    if (!muted) return;
    const d = Date.now() - muted;
    muted = 0;
    if (d > 2000) lost += d;
  };
  // Pieces come about once a second, a little slower on some devices. Far too few means a gap.
  const back = () => {
    clearTimeout(timer);
    if (muted) {
      const d = Date.now() - muted;
      if (d > 2000) {
        lost += d;
        muted = Date.now();
      }
    }
    if (away) {
      const miss = Date.now() - away.at - (pieces - away.pieces) * 1150;
      if (miss > 3000) lost = Math.max(lost, away.lost + miss);
      away = null;
    }
    if (lost && !over) say(gap());
  };
  const seen = () => {
    clearTimeout(timer);
    if (document.hidden) {
      if (!away) away = { at: Date.now(), pieces, lost };
    } else {
      awake();
      // Give pieces that were waiting a moment to arrive
      timer = setTimeout(back, 1500);
    }
  };
  mr.addEventListener('dataavailable', (e) => e.data.size && pieces++);
  track.addEventListener('mute', () => (muted = muted || Date.now()));
  track.addEventListener('unmute', () => {
    unmute();
    if (lost && !document.hidden && !away) say(gap());
  });
  document.addEventListener('visibilitychange', seen);
  say('');
  awake();
  return {
    // Ends the watch. Gives back what to tell the person, or nothing if all went well.
    end(cut) {
      back();
      over = true;
      document.removeEventListener('visibilitychange', seen);
      if (wl) wl.release().catch(() => {});
      return cut ? 'The device stopped this recording early. What it heard until then is saved.' : lost ? gap() : '';
    },
  };
}
// Says it once the person is looking at the app again
function tellSeen(s) {
  if (document.hidden || ALK) setTimeout(tellSeen, 700, s);
  else toast(s);
}
/* voice */
let R = null;
$('lv').innerHTML = '<i></i>'.repeat(24);
async function talk() {
  let s;
  try {
    s = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    toast("The microphone isn't available. Allow it for this app in your browser or device settings.");
    return;
  }
  const mr = new MediaRecorder(s),
    ch = [],
    t = Date.now();
  R = { mr, s, ok: false };
  const watch = recWatch(mr, s.getAudioTracks()[0]);
  let cut = false;
  let rc = 0;
  const me0 = { off: false };
  mr.ondataavailable = (e) => {
    if (!e.data.size) return;
    ch.push(e.data);
    const i = rc++;
    pack(e.data)
      .then((v) =>
        tx(['media', 'kv'], 'readwrite', (m, k) => {
          if (me0.off) return;
          m.put(v, 'rec:' + t + ':' + i);
          k.put({ t, c: i + 1, type: mr.mimeType, last: Date.now() }, 'rec');
        }),
      )
      .catch(() => {});
  };
  s.getTracks().forEach(
    (x) =>
      (x.onended = () => {
        if (R && R.mr === mr && mr.state !== 'inactive') {
          cut = true;
          mr.stop();
        }
      }),
  );
  let ac, an, da;
  try {
    ac = new AudioContext();
    an = ac.createAnalyser();
    an.fftSize = 64;
    ac.createMediaStreamSource(s).connect(an);
    da = new Uint8Array(32);
  } catch {}
  const pk = [];
  let lp = 0;
  const bars = [...$('lv').children],
    me = R,
    tick = () => {
      if (R !== me) return;
      const k = Math.floor((Date.now() - t) / 1000);
      $('rt').textContent = Math.floor(k / 60) + ':' + String(k % 60).padStart(2, '0');
      if (an) {
        an.getByteFrequencyData(da);
        if (Date.now() - lp > 90) {
          lp = Date.now();
          pk.push(Math.max(...da) / 255);
        }
        bars.forEach((b, i) => (b.style.height = 6 + (da[Math.abs(i - 12)] / 255) * 74 + 'px'));
      }
      requestAnimationFrame(tick);
    };
  mr.onstop = async () => {
    const len = Math.max(1, Math.round((Date.now() - t) / 1000));
    s.getTracks().forEach((x) => x.stop());
    ac && ac.close();
    const warn = watch.end(cut);
    const ok = !me.no;
    R = null;
    if ($('rec').open) $('rec').close();
    const wipe = () => {
      me0.off = true;
      return tx(['kv', 'media'], 'readwrite', (k, m) => {
        k.delete('rec');
        for (let i = 0; i <= rc; i++) m.delete('rec:' + t + ':' + i);
      }).catch(() => {});
    };
    if (!ok || !ch.length) {
      heard();
      wipe();
      return;
    }
    const d = new Date(),
      n = add({
        t:
          'Voice note, ' +
          d.toLocaleDateString('en-GB', { weekday: 'short' }) +
          ' ' +
          d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        audio: new Blob(ch, { type: mr.mimeType }),
        pk: pk.length
          ? Array.from(
              { length: 26 },
              (_, i) =>
                +Math.max(
                  ...pk.slice(
                    Math.floor((i * pk.length) / 26),
                    Math.floor((i * pk.length) / 26) + Math.max(1, Math.ceil(pk.length / 26)),
                  ),
                ).toFixed(2),
            )
          : null,
        sec: len,
      });
    saveNow().then(() => {
      if (!dirty) wipe();
    });
    const said = await heard();
    if (said) {
      n.b = said;
      n.at = Date.now();
      save();
    }
    draw();
    about(n);
    if (warn) tellSeen(warn);
    wantText(n, { draft: said });
  };
  mr.start(1000);
  HR = null;
  hearUI();
  $('rec').showModal();
  tick();
  listen();
}
$('rs').onclick = () => {
  if (R) {
    R.ok = true;
    R.mr.stop();
  }
};
$('rx').onclick = () => {
  if (R) {
    R.no = true;
    R.mr.stop();
  }
};
$('rec').addEventListener('cancel', (e) => {
  e.preventDefault();
  R && R.mr.stop();
});
const go = (v) => {
  if (location.hash !== '#' + v) location.hash = v;
  else {
    view = v;
    draw();
  }
  scrollTo(0, 0);
};
addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  view = v === 'trash' || v === 'cols' || VS.some((x) => x[0] === v) ? v : 'notes';
  draw();
});
const A = {
  now: () => {
    write = true;
    ed();
    const x = $('ex');
    x.focus();
    x.setRangeText(
      (/\S$/.test(x.value.slice(0, x.selectionStart)) ? ' ' : '') + full8(Date.now()) + ' ',
      x.selectionStart,
      x.selectionEnd,
      'end',
    );
    x.oninput();
  },
  look: () => lookOpen(),
  new: () => open(add({}), true),
  list: () => {
    open(add({ b: '- [ ] ' }), true);
    const x = $('ex');
    x.setSelectionRange(6, 6);
  },
  pic: () => {
    forNote = null;
    $('file').click();
  },
  pic2: () => {
    forNote = cur;
    $('file').click();
  },
  talk,
  close: () => $('ed').close(),
  pin: () => {
    cur.pin = !cur.pin;
    save();
    ed();
    later();
  },
  full: () => $('ed').classList.toggle('full'),
  noimg: () => {
    const n = cur,
      o = n.img;
    n.img = null;
    n.url = null;
    touch();
    ed();
    toast('Photo removed', () => {
      n.img = o;
      save();
      cur ? ed() : draw();
    });
  },
  copy: () => {
    const n = cur,
      g = tagsOf(n);
    navigator.clipboard
      .writeText(
        '---\ntitle: ' +
          JSON.stringify(name(n)) +
          '\ntags: [' +
          g.join(', ') +
          ']\ncreated: ' +
          iso(made(n)) +
          '\nedited: ' +
          iso(n.at) +
          '\n---\n\n' +
          n.b,
      )
      .then(
        () => toast('Copied as Markdown'),
        () => toast("Couldn't copy here"),
      );
  },
  up: () => {
    loose = false;
    gf = null;
    // From an inner tag, back goes to the one around it
    tag = upOf(tag);
    draw();
  },
  all: () => {
    fk = '';
    fy = 0;
    tag = '';
    loose = false;
    gf = null;
    draw();
  },
  tidy: () => {
    sorter();
    return;
    loose = true;
    tag = '';
    gf = null;
    if (view === 'index') draw();
    else go('index');
  },
};
function press(e) {
  if (e.target.closest('.md a[href]')) return false;
  const c = e.target.closest('[data-ck]');
  if (c && cur && c.closest('#ep')) {
    const L = cur.b.split('\n'),
      i = +c.dataset.ck;
    L[i] = L[i].replace(/\[([ xX])\]/, (_, k) => (k === ' ' ? '[x]' : '[ ]'));
    cur.b = L.join('\n');
    $('ex').value = cur.b;
    touch();
    ed();
    pop(i);
    return true;
  }
  const pb = e.target.closest('[data-play]');
  if (pb) {
    play(pb.dataset.play);
    return true;
  }
  const gt = e.target.closest('[data-gt]');
  if (gt && gt.closest('#ep,#tg')) {
    tagGo(gt.dataset.gt);
    return true;
  }
  const l = e.target.closest('[data-l]');
  if (l && l.closest('#ep')) {
    const t = l.dataset.l;
    open(find(t) || add({ t }));
    return true;
  }
  const b = e.target.closest(
    '[data-a],[data-v],[data-t],[data-n],[data-s],[data-gb],[data-gf],[data-q],[data-nt],[data-m],[data-g]',
  );
  if (!b) {
    if (e.type === 'click' && e.target.closest('#ep')) {
      writeAt(e.clientX, e.clientY);
    }
    return false;
  }
  const d = b.dataset;
  if (d.a) A[d.a]();
  else if (d.v) {
    if (d.v === 'index') {
      loose = false;
      gf = null;
      tag = '';
    }
    view === d.v ? draw() : go(d.v);
  } else if (d.t && (e.ctrlKey || e.metaKey) && tag && tag !== d.t) {
    // Ctrl adds a second tag to the search, or takes it out again
    const w = '#' + d.t,
      L = q.split(/\s+/).filter(Boolean);
    q = (L.includes(w) ? L.filter((x) => x !== w) : [...L, w]).join(' ');
    $('q').value = q;
    draw();
  } else if (d.t) {
    tag = tag === d.t ? '' : d.t;
    if (view === 'index') {
      loose = false;
      gf = null;
      scrollTo(0, 0);
    }
    draw();
  } else if (d.n) {
    const n = N.find((x) => x.id === d.n);
    if (n) open(n, false);
  } else if (d.s) {
    so = d.s;
    draw();
  } else if (d.gb) {
    grp = d.gb;
    try {
      localStorage.setItem('leaves-group', grp);
    } catch (e) {}
    draw();
  } else if (d.gf) {
    gf = d.gf;
    draw();
    scrollTo(0, 0);
  } else if (d.nt) {
    const n = N.find((x) => x.id === d.nt);
    if (n) {
      open(n, false);
      $('gi').focus();
    }
  } else if (d.q) {
    const n = N.find((x) => x.id === d.id);
    if (n) {
      n.g.push(d.q);
      save();
      draw();
      if (cur === n) ed();
      toast('Filed under ' + d.q, () => {
        n.g = n.g.filter((t) => t !== d.q);
        save();
        draw();
        if (cur === n) ed();
      });
    }
  } else if (d.m) mark(d.m);
  else if (d.g) {
    cur.g = cur.g.filter((t) => t !== d.g);
    cur.b = cur.b.replace(HTAG, (m, a, t) => (t.toLowerCase() === d.g ? a + t : m));
    $('ex').value = cur.b;
    touch();
    ed();
  }
  return true;
}
document.addEventListener('click', press);
document.addEventListener('mousedown', (e) => {
  if (e.target.closest('.tl')) e.preventDefault();
});
document.addEventListener('keydown', (e) => {
  const t = e.target;
  if (
    $('so').open ||
    $('vs').open ||
    $('sy').open ||
    $('look').open ||
    $('zen').open ||
    $('qk').open ||
    document.querySelector('.sh8[open],#rd[open],#pv[open],#kdm[open],#tgm[open]')
  )
    return;
  if (e.key === 'Escape' && $('ed').open && docked() && !$('rec').open) {
    if ($('ed').classList.contains('full')) $('ed').classList.remove('full');
    else $('ed').close();
    return;
  }
  if (t.id === 'gi' && (e.key === 'Enter' || e.key === ',')) {
    e.preventDefault();
    const v = tagf(t.value);
    if (v && !cur.g.includes(v)) {
      cur.g.push(v);
      touch();
    }
    ed();
    $('gi').focus();
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('.card,.ck,.lk,.hs')) {
    e.preventDefault();
    press(e);
  }
  if (!$('ed').open && !/INPUT|TEXTAREA/.test(t.tagName) && !e.ctrlKey && !e.metaKey) {
    if (e.key === 'n') {
      e.preventDefault();
      A.new();
    }
    if (e.key === '/') {
      e.preventDefault();
      $('q').focus();
    }
    if (e.key === 'r' && !e.altKey) {
      e.preventDefault();
      A.random();
    }
  }
});
// Appearance panel
let edt = null;
const lookBtn = (k, v, l, x = '') =>
  `<button data-${k}="${v}" aria-pressed="${Look.S[k === 'lm' ? 'mode' : k === 'lf' ? 'font' : 'theme'] === v}" ${x}>${l}</button>`;
const swat = (t) => {
  const p = Look.pal(t),
    M = Look.many(t);
  if (M)
    return `<button class="sw" data-lt="${esc(t.id)}" aria-pressed="${Look.now().id === t.id}"><span class="pv" style="background:${p[0]}"><span class="pvm">${M.slice(0, 6).map((c) => `<u style="background:${c};border-radius:${Math.min(t.r, 14) / 2.4}px"></u>`).join('')}</span></span><em dir="auto">${esc(t.name)}</em></button>`;
  return `<button class="sw" data-lt="${esc(t.id)}" aria-pressed="${Look.now().id === t.id}"><span class="pv" style="background:${p[0]}"><span style="background:${p[1]};border-radius:${Math.min(t.r, 14) / 1.6}px;box-shadow:0 0 0 1px ${p[2]}1f"><i style="background:${p[2]}"></i><i style="background:${p[2]};opacity:.45;width:62%"></i><b style="background:${p[3]}"></b></span>${t.vine ? `<svg class="pvv" viewBox="0 0 20 46" aria-hidden="true"><path d="M9 0C12 15 6 30 10 46" stroke="${Look.dark() ? '#8a7f6d' : '#a5967e'}"/><path d="M10 12c0 4 3 4 6 2c-1-4-4-4-6-2zM9 30c-1-4-4-4-7-2c2 4 5 4 7 2z" fill="${p[3]}"/></svg>` : ''}</span><em dir="auto">${esc(t.name)}</em></button>`;
};
const hardToRead = (t) => {
  const p = Look.pal(t);
  return [p[0], p[1], ...(Look.many(t) || [])].some((c) => Look.con(p[2], c) < 4.5);
};
function lookDraw0() {
  const all = Look.all(),
    t = Look.now(),
    mine = Look.S.mine.includes(t),
    i = all.indexOf(t),
    D = Look.dark();
  if (edt && edt === t.id) {
    const p = Look.pal(t),
      bad = hardToRead(t);
    $('lb').innerHTML =
      `<label class="fl1">Name<input id="ln" maxlength="24" value="${esc(t.name)}"></label><h4>${D ? 'Dark' : 'Light'} colours</h4><div class="cols">${['Background', 'Cards', 'Text', 'Accent'].map((l, k) => `<label><input type="color" data-col="${k}" value="${p[k]}"><span>${l}</span></label>`).join('')}</div><p class="smp" id="lw" ${bad ? '' : 'hidden'}>The text is hard to read on these colours. Try a ${D ? 'lighter' : 'darker'} text.</p><h4>Card colours</h4><div class="seg">${[
        ['one', 'One'],
        ['note', 'Each note'],
        ['topic', 'Each tag'],
      ]
        .map(([k, l]) => `<button data-lb="${k}" aria-pressed="${(t.m ? t.by || 'note' : 'one') === k}">${l}</button>`)
        .join('')}</div><h4>Corners</h4><input type="range" id="lc" min="0" max="26" value="${t.r}" aria-label="Corner roundness"><p class="smp">${t.own ? '' : `The ${D ? 'light' : 'dark'} version is made for you. `}Switch to ${D ? 'light' : 'dark'} to change it yourself.</p><div class="seg">${lookBtn('lm', 'light', 'Light')}${lookBtn('lm', 'dark', 'Dark')}</div><div class="lbs"><button class="b" data-la="done" aria-pressed="true">Done</button><button class="b" data-la="del">Delete theme</button></div>`;
    return;
  }
  $('lb').innerHTML =
    `<div class="seg">${lookBtn('lm', 'light', 'Light')}${lookBtn('lm', 'dark', 'Dark')}${lookBtn('lm', 'device', 'Same as device')}</div>
 <h4>Theme</h4><div class="stp"><button class="ic" data-la="prev" aria-label="Previous theme">${ico('back')}</button><strong aria-live="polite" dir="auto">${esc(t.name)}</strong><button class="ic nx" data-la="next" aria-label="Next theme">${ico('back')}</button></div><p class="smp why">${esc(t.why || '')}</p>
 ${[
   ['calm', 'Calm'],
   ['ease', 'Easy on the eyes'],
   ['write', 'For writing'],
   ['bold', 'Colourful'],
   ['many', 'A colour for each note'],
   ['topic', 'A colour for each tag'],
 ]
   .map(([k, l]) => `<h5>${l}</h5><div class="sws">${Look.BASE.filter((x) => x.set === k).map(swat).join('')}</div>`)
   .join('')}<h5>Yours</h5><div class="sws">${Look.S.mine.map(swat).join('')}<button class="sw" data-la="new"><span class="pv add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><em>New theme</em></button></div>${mine ? '<div class="lbs"><button class="b" data-la="edit">Edit this theme</button></div>' : ''}
 <h4>Front page</h4><label class="xc"><input type="checkbox" id="ldy" ${ls('leaves-day') === 'off' ? '' : 'checked'}><span>Show an old note from this day</span></label>
 <h4>Tags</h4><label class="xc"><input type="checkbox" id="lhn" ${ls('leaves-hints') === 'off' ? '' : 'checked'}><span>Suggest tags under a note</span></label>
 <h4>Font</h4><div class="fts">${Look.FONTS.map((f) => lookBtn('lf', f[0], `<span style='font-family:${f[2].includes('"') ? f[2] : f[2].includes(' ') ? `"${f[2]}"` : f[2]}'>${f[1]}</span>`)).join('')}</div>`;
}
const lookOpen = () => {
  edt = null;
  lookDraw();
  $('look').showModal();
};
Look.redraw = () => {
  draw();
  if ($('look').open) lookDraw();
};
$('look').addEventListener('click', (e) => {
  if (e.target === $('look')) {
    $('look').close();
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  e.stopPropagation();
  const d = b.dataset,
    all = Look.all(),
    i = all.indexOf(Look.now());
  let foc = null;
  if (d.lm) {
    Look.set({ mode: d.lm });
    foc = `[data-lm=${d.lm}]`;
  } else if (d.lf) {
    Look.set({ font: d.lf });
    foc = `[data-lf=${d.lf}]`;
  } else if (d.lb) {
    const t = Look.now();
    t.m = d.lb === 'one' ? undefined : true;
    t.by = d.lb === 'topic' ? 'topic' : undefined;
    Look.set({});
    foc = `[data-lb=${d.lb}]`;
  } else if (d.lt) {
    Look.set({ theme: d.lt });
    foc = `[data-lt="${d.lt}"]`;
  } else if (d.la === 'next' || d.la === 'prev') {
    Look.set({ theme: all[(i + (d.la === 'next' ? 1 : -1) + all.length) % all.length].id });
    foc = `[data-la=${d.la}]`;
  } else if (d.la === 'new') {
    const t = Look.now(),
      id = 'my' + Date.now(),
      n = Look.S.mine.length + 1;
    Look.S.mine.push({
      id,
      name: 'My theme' + (n > 1 ? ' ' + n : ''),
      l: [...t.l],
      d: [...t.d],
      m: t.m ? true : undefined,
      by: t.by,
      r: t.r,
      vine: t.vine,
      own: false,
    });
    edt = id;
    Look.set({ theme: id });
    foc = '#ln';
  } else if (d.la === 'edit') {
    edt = Look.S.theme;
    foc = '#ln';
  } else if (d.la === 'done') edt = null;
  else if (d.la === 'del') {
    const t = Look.now(),
      k = Look.S.mine.indexOf(t);
    Look.S.mine.splice(k, 1);
    edt = null;
    Look.set({ theme: 'clear' });
    toast('Theme deleted', () => {
      Look.S.mine.splice(k, 0, t);
      Look.set({ theme: t.id });
      Look.redraw();
    });
  } else if (d.la === 'x') {
    $('look').close();
    return;
  }
  const y = $('lb').scrollTop;
  lookDraw();
  $('lb').scrollTop = y;
  draw();
  if (foc) {
    const f = $('look').querySelector(foc);
    if (f) {
      f.focus({ preventScroll: true });
      if (d.la === 'new') f.select();
    }
  }
});
$('look').addEventListener('input', (e) => {
  const t = Look.now(),
    x = e.target;
  if (x.id === 'ln') t.name = x.value.trim() || 'My theme';
  else if (x.id === 'lc') t.r = +x.value;

  else if (x.dataset.col) {
    const D = Look.dark(),
      p = D ? t.d : t.l;
    p[x.dataset.col] = x.value;
    if (t.side === undefined) t.side = D;
    if (t.side !== D) t.own = true;
    if (!t.own) {
      const o = Look.flip(p, !D);
      if (D) t.l = o;
      else t.d = o;
    }
    $('lw').hidden = !hardToRead(t);
  }
  Look.apply();
  Look.keep();
});
$('look').addEventListener('close', () => draw());
// Quick note, focus page and typewriter
const ls = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  } catch (e) {
    return null;
  }
};
// While it is measured the box is short for a moment. What is around it keeps its height, or the page would jump.
const grow = (x) => {
  const p = x.parentElement.style;
  p.minHeight = x.parentElement.offsetHeight + 'px';
  x.style.height = 'auto';
  x.style.height = x.scrollHeight + 'px';
  p.minHeight = '';
};
function quick() {
  if ($('zen').open || $('qk').open) return;
  $('qt').value = ls('leaves-quick') || '';
  $('qk').showModal();
  above();
  grow($('qt'));
  $('qt').focus();
}
const takeQuick = () => {
  const b = $('qt').value.trim();
  $('qt').value = '';
  ls('leaves-quick', null);
  return b;
};
function quickSave() {
  const b = takeQuick();
  if (b) {
    const n = add({ b });
    draw();
    toast('Saved', () => {
      N = N.filter((x) => x !== n);
      save();
      draw();
    });
  }
}
$('qt').oninput = () => {
  grow($('qt'));
  ls('leaves-quick', $('qt').value);
};
$('qt').onkeydown = (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    $('qk').close();
  } else if (!e.isComposing) carry(e);
};
$('qk').addEventListener('close', quickSave);
$('qk').addEventListener('click', (e) => {
  if (e.target === $('qk')) {
    const r = $('qk').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      $('qk').close();
  }
});
const Z = {
    mode: ls('leaves-write') === 'type' ? 'type' : 'focus',
    snd: ls('leaves-keys') !== 'off',
    own: false,
    w0: 0,
    x: 0,
    y: 0,
    s: 1,
    tx: 0,
    ty: 0,
    ts: 1,
    raf: 0,
    idle: 0,
    look: false,
    gx: 0,
    gy: 0,
    cw: 0,
    lt: 0,
    pf: 1,
    pt: 1,
    wide: 1,
    cx: null,
  },
  zen = $('zen'),
  zt = $('zt'),
  zs = $('zs'),
  mk = document.createElement('span'),
  calm = matchMedia('(prefers-reduced-motion:reduce)');
function zenOpen(mode, text) {
  if (mode) Z.mode = mode;
  Z.own = false;
  if (text !== undefined || !cur) {
    const n = add({ b: text || '' });
    if ($('ed').open) open(n, true);
    else {
      cur = n;
      Z.own = true;
    }
  }
  zt.value = cur.b;
  $('zn').value = cur.t;
  Z.w0 = words(cur);
  zenMode();
  if (!zen.open) {
    Z.from = document.activeElement;
    zen.showModal();
    // Safari goes on drawing all the notes behind this page, which makes everything slow
    document.body.classList.add('zenon');
  }
  zenMode();
  Z.o = Z.key = null;
  size();
  zt.focus();
  zt.setSelectionRange(zt.value.length, zt.value.length);
  warm();
}
const warm = () => {
  if (Z.mode === 'type' && !calm.matches) {
    Z.s = 0.82;
    Z.pf = 0.08;
  }
  an($('zs'), [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
  place(true);
};
function zenMode() {
  zen.classList.toggle('tw', Z.mode === 'type');
  ls('leaves-write', Z.mode);
  zen.querySelectorAll('.zq button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.z === Z.mode));
  $('zx').textContent = Z.mode === 'type' ? 'Options' : 'Appearance';
  zenTools();
  pan(false);
  count();
  if (zen.open) {
    sameWidth();
    paintLight();
  }
  pill(zen.querySelector('.zq'), zen.querySelector('.zq [aria-pressed=true]'), 'zq');
}
const zenTools = () => ($('zrb').hidden = !(Z.mode === 'type' && lp.fade));
const count = () => {
  const w = words(cur || { b: '' }),
    d = w - Z.w0;
  $('zc').textContent = w + (w === 1 ? ' word' : ' words') + (d > 0 && Z.w0 ? `, ${d} new` : '');
};
function size() {
  const v = window.visualViewport,
    h = v ? v.height : innerHeight;
  zen.style.setProperty('--zh', h + 'px');
  zen.style.setProperty('--zt', (v ? v.offsetTop : 0) + 'px');
  const w = innerWidth;
  Z.lw = (Math.min(620, Math.max(330, w * 0.62)) * lp.r) / 100;
  Z.lt = (Math.min(430, Math.max(300, h * 0.62)) * lp.r) / 100;
  Z.W = w;
  Z.H = h;
  if (zen.open) paintLight();
  if (zen.open) place(true);
}
// While the keyboard slides in, many of these come at once. One a frame is enough.
let sized = 0;
const resized = () => {
  if (!zen.open || sized) return;
  sized = requestAnimationFrame(() => {
    sized = 0;
    if (zen.open) size();
  });
};
addEventListener('resize', resized);
if (window.visualViewport) {
  visualViewport.addEventListener('resize', resized);
  // An iPad can also move the visible part without changing its size
  visualViewport.addEventListener(
    'scroll',
    () => zen.open && zen.style.setProperty('--zt', visualViewport.offsetTop + 'px'),
  );
}
function spot() {
  const T = document.activeElement === $('zn') && !Z.play;
  if (T) {
    const r = $('zn').getBoundingClientRect(),
      z = zs.getBoundingClientRect();
    return [
      r.left + Math.min(r.width / 2, 60 + $('zn').value.length * 8),
      r.bottom - z.top - 10 + zs.scrollTop,
      10,
    ];
  }
  const p = zt.selectionEnd,
    v = zt.value;
  Z.pv = v;
  Z.pe = p;
  zm.replaceChildren(...mirror(v, p), '\u200b');
  // The next letter goes to the left after Arabic or Kurdish, to the right after anything else
  const last = v.slice(0, p).match(/(?:([\u0590-\u08ff\ufb1d-\ufefc])|\p{L})[^\p{L}]*$/u);
  Z.rtl = !!(last && last[1]);
  const cw = parseFloat(getComputedStyle(zm).fontSize) * 0.6;
  if (cw !== Z.cw) $('zu').style.setProperty('--cw', (Z.cw = cw) + 'px');
  const m = mk.getBoundingClientRect(),
    z = zs.getBoundingClientRect();
  return [m.left, m.bottom - z.top + zs.scrollTop, 0];
}
const zm = $('zm');
function place(now) {
  // After a replay the page rests as it is
  if (!zen.open || (Z.play && Z.play.fin)) return;
  const [x, y] = spot(),
    h = zs.clientHeight;
  // The copy has the same lines as the text, so one measurement gives the height as well
  const tall = zm.offsetHeight + 'px';
  if (zt.style.height !== tall) zt.style.height = tall;
  Z.h = h;
  // The lamp comes back gently after a look at older lines
  if (Z.look && !calm.matches) Z.pf = Math.min(Z.pf, 0.2);
  Z.look = false;
  Z.ts = Z.play ? Z.wide || 1 : 1;
  zen.classList.remove('up');
  Z.px = x;
  Z.py = y;
  state();
  Z.sc = Math.max(0, y - h * (!$('zk').hidden && innerWidth <= 820 ? 0.26 : Z.mode === 'type' ? 0.6 : 0.48));
  if (now || calm.matches) {
    zs.scrollTop = Z.sc;
    Z.sc = zs.scrollTop;
    Z.x = x;
    Z.y = y - zs.scrollTop;
    Z.gx = x;
    Z.gy = y;
    if (calm.matches) Z.s = 1;
    light();
    if (!calm.matches) run();
    return;
  }
  run();
}
/* The light is painted once, small, and after that only moved. Safari can move a finished picture quickly,
   but takes far too long to paint a new one over the whole screen for every step. */
const shift8 = (e, x, y, k) => {
  e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${k ? ` scale(${k.toFixed(3)})` : ''}`;
};
const light = () => {
  if (Z.mode === 'type') {
    if (!Z.day) shift8($('zdk'), Z.x - Z.W * 1.25, Z.y - 26 - Z.H * 1.25, Math.max(0.8, Z.s));
    const o = beamNow().toFixed(3);
    if (o !== Z.o) zlc.style.opacity = Z.o = o;
  }
  guide();
};
// The cursor glides to its place in the text, and the lamp in it goes along
function guide() {
  if (Z.mode !== 'type') return;
  const x = Z.gx + (Z.rtl ? -Z.cw : Z.cw) / 2,
    y = Z.gy - zs.scrollTop;
  shift8($('zu'), x, y - 2);
  shift8(zlc, x - Z.lt, y + 14 - Z.lt);
}
// Whether the cursor shows, and whether there is text after it
function state() {
  const on =
    Z.mode === 'type' && (!!Z.play || (document.activeElement === zt && zt.selectionStart === zt.selectionEnd));
  zen.classList.toggle('on', on);
  if (on) zen.classList.toggle('mid', /\S/.test(zt.value.slice(zt.selectionEnd)));
}
const zlc = $('zlc'),
  beamNow = () => Math.min(1, (Z.day ? 0.86 : 0.76 * Z.gl) * Z.pf),
  // A value between points: [place, value, place, value, ...]
  ramp = (t, a) => {
    for (let i = 2; i < a.length; i += 2)
      if (t < a[i]) return a[i - 1] + ((a[i + 1] - a[i - 1]) * (t - a[i - 2])) / (a[i] - a[i - 2]);
    return a[a.length - 1];
  },
  rgb3 = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
function paintLight() {
  const key = [Z.lt, Z.lw, Z.W, Z.H, lp.lamp, lp.room, lp.b, Z.day].join();
  if (key === Z.key || !Z.lt) return;
  Z.key = key;
  const dot = (c, n, f) => {
    c.width = c.height = n;
    const g = c.getContext('2d'),
      m = g.createImageData(n, n);
    for (let j = 0, i = 0; j < n; j++)
      for (let k = 0; k < n; k++, i += 4) {
        const [r, a] = f(((k + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1);
        m.data[i] = r[0];
        m.data[i + 1] = r[1];
        m.data[i + 2] = r[2];
        // A little noise, so that the light has no visible steps
        m.data[i + 3] = a > 0 ? a * 255 + Math.random() : 0;
      }
    g.putImageData(m, 0, 0);
  };
  const la = rgb3(lp.lamp),
    l1 = rgb3(mx2(lp.lamp, '#ffffff', 0.2)),
    rm = rgb3(lp.room),
    T = Z.lt;
  // The beam, open upwards, and the small glow around the cursor
  dot(zlc, 460, (x, y) => {
    const q = Math.hypot(x, y);
    if (q >= 1) return [la, 0];
    const w = (Math.abs(Math.atan2(x, -y)) * 180) / Math.PI,
      far = ramp(q, [0, 1, 0.45, 0.6, 0.75, 0.2, 1, 0]);
    if (Z.day) {
      const a = ramp(w, [0, 1, 32, 1, 66, 0, 180, 0]) * far,
        b = ramp((q * T) / 150, [0, 0.68, 0.45, 0.24, 1, 0]);
      return [rm, 1 - (1 - a) * (1 - b)];
    }
    const a = ramp(w, [0, 0.84, 36, 0.64, 66, 0, 180, 0]) * far,
      b = ramp((q * T) / 190, [0, 0.28, 1, 0]),
      c = ramp((q * T) / 46, [0, 0.83, 0.4, 0.36, 1, 0]),
      u = 1 - (1 - a) * (1 - b),
      all = 1 - (1 - u) * (1 - c),
      k = all ? Math.max(0, (c - 0.36) / 0.47) : 0;
    return [la.map((v, i) => v + (l1[i] - v) * k), all];
  });
  zlc.style.width = zlc.style.height = 2 * T + 'px';
  // The dark around it, which lies over the words far from the lamp
  if (!Z.day) {
    const e = $('zdk');
    dot(e, 256, (x, y) => [
      rm,
      ramp(Math.hypot((x * Z.W * 1.25) / Z.lw, (y * Z.H * 1.25) / (T * 0.95)), [0, 0, 0.26, 0, 0.45, 0.13, 0.65, 0.4, 0.85, 0.6, 1, 0.73]),
    ]);
    e.style.width = Z.W * 2.5 + 'px';
    e.style.height = Z.H * 2.5 + 'px';
  }
  // Small gaps in the letters, as a worn ribbon leaves them
  const c = document.createElement('canvas');
  c.width = c.height = 440;
  const g = c.getContext('2d');
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = Z.day ? mx2(lp.room, '#2c1a14', 0.8) : lp.room;
  g.globalAlpha = Z.day ? 0.28 : 0.34;
  for (let i = 0; i < 330; i++) {
    g.beginPath();
    g.arc(rnd() * 440, rnd() * 440, [0.8, 1, 1.2, 1.6, 2][(rnd() * 5) | 0], 0, 7);
    g.fill();
  }
  zt.parentElement.style.setProperty('--wear', `url(${c.toDataURL()})`);
}
/* An iPad puts three hidden pixels beside the words in a text box. Without them in the copy, lines would break
   elsewhere and the cursor would stand in the wrong place. So this measures what the browser really does. */
function sameWidth() {
  const t = document.createElement('textarea'),
    s = document.createElement('span'),
    c = getComputedStyle(zt),
    css = 'position:absolute;visibility:hidden;left:0;top:0;border:0;margin:0;min-height:0;letter-spacing:0;overflow-wrap:normal;';
  t.style.cssText = css + 'height:1px;resize:none;overflow:hidden;white-space:pre-wrap;box-sizing:border-box;padding:' + c.padding;
  s.style.cssText = css + 'white-space:pre';
  t.style.font = s.style.font = c.font;
  t.tabIndex = -1;
  t.value = s.textContent = 'mm mm mm mm';
  zt.parentElement.append(t, s);
  const w = s.getBoundingClientRect().width,
    one = parseFloat(c.lineHeight) * 1.5;
  let p = 0;
  for (; p < 14; p++) {
    t.style.width = w + p + 0.4 + 'px';
    if (t.scrollHeight < one) break;
  }
  t.remove();
  s.remove();
  zm.style.padding = p && p < 14 ? `0 ${p / 2}px` : '';
}
zs.addEventListener('scroll', () => zen.open && guide(), { passive: true });
function run() {
  if (!Z.raf) {
    Z.was = 0;
    Z.raf = requestAnimationFrame(tick);
  }
}
function tick(now) {
  Z.raf = 0;
  // Some screens show 60 steps a second and an iPad Pro 120. The movement takes the same time on both.
  const f = Z.was ? Math.min(4, Math.max(0.2, (now - Z.was) / 16.7)) : 1,
    part = (k) => 1 - (1 - k) ** f;
  if (!zen.open) return;
  let more = false;
  if (!Z.look) {
    const d = Z.sc - zs.scrollTop,
      b = zs.scrollTop;
    if (Math.abs(d) > 1) {
      zs.scrollTop = b + (Math.abs(d) < 6 ? Math.sign(d) * Math.min(1, Math.abs(d)) : d * part(0.18));
      if (zs.scrollTop !== b) more = true;
    }
  }
  const gx = Z.look ? innerWidth / 2 : Z.px,
    gy = Z.look ? Z.h * 0.62 : Z.py - zs.scrollTop;
  Z.x += (gx - Z.x) * part(0.26);
  Z.y += (gy - Z.y) * part(0.26);
  // At the end of a replay the light opens slowly
  Z.s += (Z.ts - Z.s) * part(Z.play && Z.play.fin ? 0.022 : Z.play ? 0.05 : 0.12);
  Z.pf += ((Z.play ? Z.pt : 1) - Z.pf) * part(Z.play ? 0.055 : 0.11);
  if (Math.abs((Z.play ? Z.pt : 1) - Z.pf) > 0.006) more = true;
  Z.gx += (Z.px - Z.gx) * part(0.42);
  Z.gy += (Z.py - Z.gy) * part(0.42);
  if (Math.abs(Z.px - Z.gx) + Math.abs(Z.py - Z.gy) > 0.3) more = true;
  else {
    Z.gx = Z.px;
    Z.gy = Z.py;
  }
  if (Math.abs(gx - Z.x) + Math.abs(gy - Z.y) > 0.4 || Math.abs(Z.ts - Z.s) > 0.004) more = true;
  light();
  if (more) {
    Z.was = now;
    Z.raf = requestAnimationFrame(tick);
  }
}
// Scrolling back lifts the lamp, so older lines can be read
const lift = () => {
  if (Z.mode !== 'type') return;
  if (Z.play) {
    Z.play.held = true;
    if (Z.play.fin) return;
    if (Z.play.on || Z.play.last) replayPause(false);
  }
  Z.look = true;
  Z.ts = 2.3;
  zen.classList.add('up');
  run();
};
zs.addEventListener('wheel', lift, { passive: true });
zs.addEventListener('touchmove', lift, { passive: true });
const wake = () => {
  zen.classList.remove('busy');
  clearTimeout(Z.idle);
};
zen.addEventListener('mousemove', (e) => {
  if (e.movementX || e.movementY) wake();
});
zen.addEventListener('pointerdown', wake);
function strike(kind) {
  zen.classList.add('busy');
  clearTimeout(Z.idle);
  Z.idle = setTimeout(wake, 3500);
  if (Z.mode !== 'type') return;
  if (!calm.matches && kind !== 'space')
    zen
      .querySelector('.zub')
      .animate(
        kind === 'key'
          ? [
              { transform: 'translateY(12px)' },
              { transform: 'translateY(-16px)', offset: 0.35 },
              { transform: 'translateY(12px)' },
            ]
          : [{ transform: 'translateY(20px)' }, { transform: 'translateY(12px)' }],
        { duration: 130, easing: 'ease-out' },
      );
  if (!calm.matches)
    // More light, not brighter colours: those would turn an amber lamp green
    zlc.animate([{ opacity: Math.min(1, beamNow() * 1.32) }, { opacity: beamNow() }], {
      duration: kind === 'line' ? 420 : 190,
      easing: 'ease-out',
    });
  if (Z.snd) clack(kind);
}
function clack(k) {
  try {
    const c = Z.cx || (Z.cx = new (window.AudioContext || webkitAudioContext)());
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime,
      hit = (at, f, len, v) => {
        const n = Math.floor(c.sampleRate * len),
          b = c.createBuffer(1, n, c.sampleRate),
          d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 5;
        const s = c.createBufferSource(),
          q = c.createBiquadFilter(),
          g = c.createGain();
        s.buffer = b;
        q.type = 'bandpass';
        q.frequency.value = f * (0.92 + Math.random() * 0.16);
        q.Q.value = 1.1;
        g.gain.value = v;
        s.connect(q).connect(g).connect(c.destination);
        s.start(at);
      };
    if (k === 'line') {
      for (let i = 0; i < 7; i++) hit(t + i * 0.022, 1500, 0.02, 0.12);
      const o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = 2093;
      g.gain.setValueAtTime(0.09, t + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g).connect(c.destination);
      o.start(t + 0.16);
      o.stop(t + 1.15);
    } else if (k === 'space') hit(t, 420, 0.06, 0.5);
    else {
      hit(t, 2600, 0.035, 0.42);
      hit(t + 0.004, 300, 0.05, 0.55);
      if (k === 'back') hit(t + 0.03, 900, 0.03, 0.2);
    }
  } catch (e) {}
}
zt.oninput = (e) => {
  // While a note replays, the page shows only a part of it. That part must never be saved.
  if (Z.play) return;
  if (e && e.isTrusted && !putting && hard()) {
    const k = kept(cur.b, zt.value, e);
    if (k) {
      zt.value = k[0];
      zt.setSelectionRange(k[1], k[1]);
    }
  }
  cur.b = zt.value;
  touch();
  count();
  place();
  const d = e && e.data,
    k = (e && e.inputType) || '';
  strike(
    !e || /Line|Paragraph/.test(k) || d === '\n'
      ? 'line'
      : /^delete/.test(k)
        ? 'back'
        : d === ' '
          ? 'space'
          : 'key',
  );
};
zt.onkeydown = (e) => {
  if (!e.isComposing) carry(e);
};
$('zn').oninput = () => {
  if (Z.play) return;
  $('et').value = $('zn').value;
  $('et').oninput();
  strike('key');
  place();
};
$('zn').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === 'ArrowDown') {
    e.preventDefault();
    zt.focus();
    if (e.key === 'Enter') strike('line');
    place();
  }
};
$('zn').onfocus = () => place();
zt.addEventListener('blur', () => zen.open && state());
// Letters change width when their font arrives
document.fonts && document.fonts.addEventListener('loadingdone', () => zen.open && place(true));
document.addEventListener('selectionchange', () => {
  // Typing has already placed the cursor by the time this comes
  if (zen.open && document.activeElement === zt && !Z.look) {
    if (zt.selectionStart !== zt.selectionEnd || Z.pe !== zt.selectionEnd || Z.pv !== zt.value) place();
    else state();
  }
});
zt.addEventListener('pointerup', () => setTimeout(() => place(), 0));
zen.addEventListener('close', () => {
  document.body.classList.remove('zenon');
  if (Z.from && Z.from.isConnected && document.activeElement === document.body) Z.from.focus({ preventScroll: true });
  Z.from = null;
  wake();
  if (Z.play) replayStop();
  if (!cur) return;
  const n = cur;
  if (Z.own) {
    cur = null;
    Z.own = false;
    if (!n.t && !n.b.trim()) N = N.filter((x) => x !== n);
    else toast('Saved');
    save();
    draw();
  } else {
    $('et').value = n.t;
    $('ex').value = n.b;
    write = !n.b.trim();
    ed();
    draw();
  }
});
for (const D0 of [zen, $('qk')])
  D0.addEventListener('click', (e) => {
    const b = e.target.closest('[data-z]');
    if (!b) return;
    e.stopPropagation();
    const z = b.dataset.z;
    if (z === 'qsave') $('qk').close();
    else if (z === 'qfocus' || z === 'qtype') {
      const t = takeQuick();
      $('qk').close();
      zenOpen(z === 'qtype' ? 'type' : 'focus', t);
    } else if (z === 'done') zen.close();
    else if (z === 'ribbon') {
      freshRibbon();
      zt.focus();
    }
    else if (z === 'pan') {
      if (Z.mode === 'type') {
        pan($('zk').hidden);
        if ($('zk').hidden) zt.focus();
      } else lookOpen();
    } else if (z !== Z.mode) {
      Z.mode = z;
      zenMode();
      zt.focus();
      warm();
    } else zt.focus();
  });
Object.assign(A, {
  quick,
  write: () => menu(),
  zen: () => zenOpen(),
  newfocus: () => zenOpen('focus', ''),
  newtype: () => zenOpen('type', ''),
});
document.addEventListener('keydown', (e) => {
  if (
    e.key.toLowerCase() === 'q' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
    !document.querySelector('dialog:modal')
  ) {
    e.preventDefault();
    quick();
  }
});
// The lamp: colours of the typewriter
const LP = [
  ['candle', 'Candle', '#f0a848', '#ffffff', '#000000'],
  ['moon', 'Moonlight', '#7fb0ff', '#ffffff', '#02050d'],
  ['green', 'Terminal', '#46f58a', '#eafff1', '#010803'],
  ['ember', 'Ember', '#ff5b38', '#ffffff', '#090201'],
  ['violet', 'Violet', '#b78bff', '#ffffff', '#06030d'],
  ['paper', 'Paper', '#ffc978', '#23150a', '#f3e6cb'],
  ['rose', 'Rose', '#ff9db8', '#33141f', '#f6dbe3'],
  ['sage', 'Sage', '#a9d68c', '#17260f', '#dfe9d8'],
  ['sky', 'Sky', '#8cc4f2', '#10202e', '#d9e6f1'],
];
let lp = { p: 'candle', lamp: '#f0a848', word: '#ffffff', room: '#000000', b: 45, r: 100 };
try {
  lp = { ...lp, ...JSON.parse(ls('leaves-lamp') || '{}') };
} catch (e) {}
const mx2 = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.substr(i, 2), 16) * k + parseInt(b.substr(i, 2), 16) * (1 - k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
function lamp() {
  const s = (k, v) => zen.style.setProperty('--' + k, v),
    L = lp.lamp,
    b = lp.b / 100,
    K = '#000000',
    W = '#ffffff',
    up = Math.min(1, 0.72 + b * 0.62);
  s('la', L);
  s('wd', lp.word);
  s('rm', lp.room);
  s('l1', mx2(L, W, 0.2));
  s('l2', mx2(L, W, 0.52));
  s('l3', mx2(L, K, Math.min(1, up)));
  s('l4', mx2(L, K, 0.42 + b * 0.55));
  s('l5', mx2(L, K, 0.22 + b * 0.5));
  s('l6', mx2(L, K, 0.1 + b * 0.42));
  const light = Look.con(lp.room, '#000000') > 6;
  Z.day = light;
  zen.classList.toggle('day', light);
  // On paper the sheet is dim, and the beam shows its real colour
  s('dim', mx2(lp.room, '#2c1a14', 0.6 + b * 0.12));
  s('g1', light ? lp.word : mx2(L, W, 0.2));
  s('g2', light ? mx2(lp.word, L, 0.6) : mx2(L, K, Math.min(1, up)));
  Z.gl = 0.45 + b * 1.22;
  s('gl', (light ? 0.22 : 1) * Z.gl);
  s('b1', mx2(L, W, 0.45));
  s('b2', mx2(L, '#0a0a0a', 0.24));
  s('b3', light ? '#120d08' : mx2(lp.room, K, 0.9));
  s('b4', mx2(L, '#121212', 0.09));
  if (zen.open) {
    paintLight();
    run();
  }
}
function pan(o) {
  const k = $('zk'),
    was = !k.hidden;
  k.hidden = !o;
  $('zx').setAttribute('aria-expanded', !!o);
  $('zk').scrollTop = 0;
  if (o) {
    if (innerWidth <= 820) document.activeElement.blur();
    panDraw();
  }
  if (was !== !!o && zen.open) place();
}
function panDraw() {
  $('zk').innerHTML =
    `<div class="lps">${LP.map(([id, l, a, w, r]) => `<button data-p2="${id}" aria-pressed="${lp.p === id}"><span style="background:radial-gradient(ellipse 60% 70% at 50% 100%,${a}${Look.con(r, '#000000') > 6 ? '99' : '66'},transparent),${r};color:${Look.con(r, '#000000') > 6 ? w : mx2(a, '#ffffff', 0.55)}">Aa</span>${l}</button>`).join('')}</div><div class="lpc">${[
      ['lamp', 'Lamp'],
      ['word', 'Words'],
      ['room', 'Room'],
    ]
      .map(([k, l]) => `<label><input type="color" data-lc="${k}" value="${lp[k]}">${l}</label>`)
      .join(
        '',
      )}</div><label class="lpr">Brightness<input type="range" data-lr="b" min="10" max="90" value="${lp.b}"></label><label class="lpr">Spread<input type="range" data-lr="r" min="60" max="200" value="${lp.r}"></label><div class="lpx">${[
      ['hard', 'No going back', 'Backspace crosses out instead of deleting'],
      ['fade', 'Fading ribbon', 'The ink gets paler until you put in a fresh ribbon'],
      ['sent', 'Light one sentence', 'The rest of the page goes dim'],
    ]
      .map(
        ([k, l, d]) =>
          `<button role="switch" data-p6="${k}" aria-checked="${!!lp[k]}"><span>${l}<small>${d}</small></span><i></i></button>`,
      )
      .join('')}</div><div class="lpb"><button data-p3="replay">Replay</button><button data-p3="snd" aria-pressed="${Z.snd}">${Z.snd ? 'Sound on' : 'Sound off'}</button><button data-p3="reset">Reset</button></div>`;
}
$('zk').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  e.stopPropagation();
  const p = LP.find((x) => x[0] === b.dataset.p2);
  if (b.dataset.p3 === 'replay') {
    pan(false);
    return replay(false);
  }
  if (b.dataset.p6) lp[b.dataset.p6] = !lp[b.dataset.p6];
  else if (p) lp = { ...lp, p: p[0], lamp: p[2], word: p[3], room: p[4] };
  else if (b.dataset.p3 === 'snd') {
    Z.snd = !Z.snd;
    ls('leaves-keys', Z.snd ? 'on' : 'off');
    if (Z.snd) clack('key');
  } else lp = { ...lp, p: 'candle', lamp: LP[0][2], word: LP[0][3], room: LP[0][4], b: 45, r: 100 };
  const f = b.dataset.p6 ? `[data-p6=${b.dataset.p6}]` : b.dataset.p2 ? `[data-p2=${b.dataset.p2}]` : `[data-p3=${b.dataset.p3}]`;
  ls('leaves-lamp', JSON.stringify(lp));
  lamp();
  if (zen.open) light();
  size();
  zenTools();
  const y = $('zk').scrollTop;
  panDraw();
  $('zk').querySelector(f).focus({ preventScroll: true });
  $('zk').scrollTop = y;
});
$('zk').addEventListener('input', (e) => {
  const d = e.target.dataset;
  if (d.lc) {
    lp[d.lc] = e.target.value;
    lp.p = 'own';
    $('zk')
      .querySelectorAll('[data-p2]')
      .forEach((b) => b.setAttribute('aria-pressed', 'false'));
  } else if (d.lr) lp[d.lr] = +e.target.value;
  ls('leaves-lamp', JSON.stringify(lp));
  lamp();
  if (zen.open) light();
  size();
});
zen.addEventListener('cancel', (e) => {
  if (!$('zk').hidden) {
    e.preventDefault();
    pan(false);
    zt.focus();
  }
});
zt.addEventListener('focus', () => {
  if (innerWidth <= 820 && !$('zk').hidden) pan(false);
});
lamp();
// One Write button: tap to choose, hold for a quick note straight away
const WR = [
  ['quick', 'bolt', 'Quick note'],
  ['new', 'pen', 'Full note'],
  ['newfocus', 'full', 'Focus page'],
  ['newtype', 'type', 'Typewriter'],
  ['list', 'list', 'List'],
  ['newink', 'nib', 'Handwriting'],
  ['pic', 'pic', 'Photo'],
];
function menu() {
  const w = $('wm'),
    b = [...document.querySelectorAll('[data-a=write]')].find(
      (x) => x.offsetParent || x.getClientRects().length,
    ),
    r = b.getBoundingClientRect(),
    low = innerWidth <= 820;
  w.innerHTML = WR.map(([a, i, l]) => `<button data-w="${a}">${ico(i)}${l}</button>`).join('');
  Object.assign(
    w.style,
    low
      ? { inset: `auto ${Math.max(12, innerWidth - r.right)}px ${innerHeight - r.top + 12}px auto` }
      : { inset: `${r.bottom + 8}px ${innerWidth - r.right}px auto auto` },
  );
  w.showModal();
}
$('wm').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-w]');
  if (b || e.target === $('wm')) $('wm').close();
  if (b) A[b.dataset.w]();
});
let hold = 0,
  held = false;
document.addEventListener('pointerdown', (e) => {
  held = false;
  if (!e.target.closest('[data-a=write]')) return;
  clearTimeout(hold);
  hold = setTimeout(() => {
    held = true;
    quick();
  }, 420);
});
['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, () => clearTimeout(hold)));
document.addEventListener(
  'click',
  (e) => {
    if (held) {
      held = false;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('[data-a=write]')) e.preventDefault();
});
const above = () => {
  const v = window.visualViewport;
  $('qk').style.setProperty('--qb', (v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0) + 'px');
};
if (window.visualViewport) {
  visualViewport.addEventListener('resize', above);
  visualViewport.addEventListener('scroll', above);
}

let keepY = 0;
/* Typewriter extras: no going back, a ribbon that fades, light on one sentence, and replay */

/* No going back. Backspace crosses out: the letters stay in the note between ~~ and ~~, as in other markdown apps. */
const SPAN = /~~([^~\n]+)~~/g,
  hard = () => !!lp.hard && Z.mode === 'type' && !Z.play;
// Is there a crossed-out part that ends right here? Gives where it starts.
const spanEnds = (line) => {
  if (!line.endsWith('~~') || line.length < 5 || line.split('~~').length % 2 === 0) return -1;
  return line.lastIndexOf('~~', line.length - 4);
};
// One more letter before the cursor is crossed out. At the start of a line there is nothing to cross out.
function backOne(t, c) {
  const L = t.lastIndexOf('\n', c - 1) + 1;
  let before = c ? t.slice(L, c) : '',
    inner = '',
    got = false;
  const swallow = () => {
    const o = spanEnds(before);
    if (o < 0) return;
    inner = before.slice(o + 2, -2) + inner;
    before = before.slice(0, o);
  };
  swallow();
  while (!got) {
    // A letter with everything that belongs to it, such as vowel marks
    const ch = (before.match(/(?:\P{M}|^)\p{M}*$/u) || [''])[0];
    if (!ch) break;
    inner = ch + inner;
    before = before.slice(0, -ch.length);
    got = /\S/.test(ch);
    swallow();
  }
  if (!got) return null;
  const s = t.slice(0, L) + before + '~~' + inner + '~~';
  return [s + t.slice(c), s.length];
}
// Any part of the text, over several lines too
function crossOut(t, a, b) {
  let o = '',
    at = 0,
    end = b;
  for (const line of t.split('\n')) {
    const z = at + line.length;
    if (at) o += '\n';
    if (z < a || at > b) o += line;
    else {
      let s = Math.max(0, a - at),
        e = Math.min(line.length, b - at);
      for (const m of line.matchAll(SPAN))
        if (m.index <= e && m.index + m[0].length >= s) {
          s = Math.min(s, m.index);
          e = Math.max(e, m.index + m[0].length);
        }
      const w = line
        .slice(s, e)
        .replace(/~~/g, '')
        .match(/^(\s*)([^]*?)(\s*)$/);
      o += line.slice(0, s) + w[1] + (w[2] ? '~~' + w[2] + '~~' : '') + w[3];
      end = o.length;
      o += line.slice(e);
    }
    at = z + 1;
  }
  return [o, end];
}
// Compares the text before and after a change. Gives the text to keep instead, or nothing when the change is fine.
function kept(old, now, e) {
  const c = zt.selectionStart,
    tail = now.slice(c);
  if (!old.endsWith(tail)) return null;
  const b = old.length - tail.length;
  let a = 0;
  while (a < c && a < b && old[a] === now[a]) a++;
  const gone = old.slice(a, b),
    put = now.slice(a, c),
    type = e.inputType || '';
  if (!gone) return null;
  if (put) {
    // Typing over selected words crosses them out first. A word that the keyboard corrects may change.
    if (!Z.sel || !/^insert(Text|FromPaste|LineBreak|Paragraph)$/.test(type)) return null;
    const [t, p] = crossOut(old, a, b);
    return [t.slice(0, p) + put + t.slice(p), p + put.length];
  }
  if (Z.sel || /Forward/.test(type)) return crossOut(old, a, b);
  let r = [old, b];
  for (let n = Math.max(1, [...gone.replace(/~~|\s/g, '')].length); n > 0; n--) {
    const x = backOne(...r);
    if (!x) break;
    r = x;
  }
  return r;
}
addEventListener(
  'beforeinput',
  (e) => {
    if (e.target !== zt) return;
    Z.sel = zt.selectionEnd > zt.selectionStart;
    if (!hard()) return;
    if (/^history/.test(e.inputType)) e.preventDefault();
    // The helper that removes a pair of brackets has to stay out of it
    if (/^delete/.test(e.inputType)) e.stopPropagation();
  },
  true,
);

/* The copy of the text. Mostly it is hidden and only tells where the cursor is. It also draws the lines through what is
   crossed out, and with a fading ribbon or light on one sentence it is the copy that you see, piece by piece. */
function mirror(v, p) {
  const type = Z.mode === 'type',
    title = document.activeElement === $('zn'),
    S = type && lp.sent && !title && !(Z.play && Z.play.fin) ? sentence(v, p) : null,
    ink = type && lp.fade && !Z.play && cur ? inkParts(v) : [],
    out = type && v.includes('~~') ? [...v.matchAll(SPAN)].map((m) => [m.index, m.index + m[0].length]) : [],
    show = !!S || ink.length > 0;
  zen.classList.toggle('sent', !!S);
  zen.classList.toggle('mir', show);
  if (!show && !out.length) return [v.slice(0, p), mk, v.slice(p)];
  const cuts = [...new Set([0, p, v.length, ...(S || []), ...ink.flatMap((x) => [x.a, x.b]), ...out.flat()])].sort((a, b) => a - b),
    o = p === 0 ? [mk] : [];
  let i = 0,
    j = 0;
  for (let c = 0; c + 1 < cuts.length; c++) {
    const a = cuts[c],
      b = cuts[c + 1];
    while (i < out.length && out[i][1] <= a) i++;
    while (j < ink.length && ink[j].b <= a) j++;
    const gone = i < out.length && out[i][0] <= a;
    if (gone || show) {
      const e = document.createElement(gone ? 's' : 'span');
      e.textContent = v.slice(a, b);
      if (show) {
        e.className = S && (a < S[0] || a >= S[1]) ? 'zi un' : 'zi';
        if (j < ink.length && ink[j].a <= a) e.style.setProperty('--a', ink[j].k.toFixed(2));
      }
      o.push(e);
    } else o.push(v.slice(a, b));
    if (b === p) o.push(mk);
  }
  return o;
}

/* A ribbon that fades: what you type gets paler, until you put in a fresh one. Only how it looks, never the note. */
const INK = 1500,
  pale = (u) => 1 - 0.55 * Math.min(1, u / INK);
let RB = { id: null, seg: [] };
function ribbon() {
  const len = zt.value.length;
  if (RB.id !== cur.id) RB = { id: cur.id, seg: [{ p: len, u: +ls('leaves-ribbon') || 0 }] };
  for (const s of RB.seg) s.p = Math.min(s.p, len);
  const s = RB.seg[RB.seg.length - 1],
    used = s.u + len - s.p;
  ls('leaves-ribbon', Math.round(used));
  $('zrb').classList.toggle('low', used > INK * 0.8);
  return used;
}
function freshRibbon() {
  if (!cur) return;
  ribbon();
  RB.seg.push({ p: zt.value.length, u: 0 });
  ls('leaves-ribbon', 0);
  if (Z.snd) clack('line');
  place();
}
// Parts of the text with how dark their ink is. They end at spaces, because Arabic letters belong together.
function inkParts(v) {
  ribbon();
  const o = [];
  RB.seg.forEach((s, i) => {
    const e = i + 1 < RB.seg.length ? RB.seg[i + 1].p : v.length;
    for (let a = s.p; a < e; ) {
      let b = s.u + a - s.p >= INK ? e : Math.min(e, a + 50);
      while (b < e && !/\s/.test(v[b])) b++;
      o.push({ a, b, k: pale(s.u + (a + Math.min(b, a + 50)) / 2 - s.p) });
      a = b;
    }
  });
  return o;
}

/* Light on one sentence */
function sentence(v, p) {
  // Right after a full stop the last sentence keeps its light, until the next one begins
  while (p > 0 && /\s/.test(v[p - 1])) p--;
  const cut = /[.!?؟…][)\]"'”’»]*(?=\s)|\n/g;
  let a = 0,
    b = v.length;
  for (let m; (m = cut.exec(v)); ) {
    const e = m[0] === '\n' ? m.index : m.index + m[0].length;
    if (e >= p) {
      b = e;
      break;
    }
    a = m.index + m[0].length;
  }
  while (a < b && /\s/.test(v[a])) a++;
  return a < b ? [a, b] : null;
}
/* Replay: the note types itself again, as a small performance. The note is only read, never changed. */
// Every step knows how long it rests afterwards. The rhythm comes from the words.
function replayOps(b) {
  const O = [],
    lines = b.split('\n'),
    full = lines.filter((l) => l.trim()),
    mid = full.map((l) => l.length).sort((x, y) => x - y)[full.length >> 1] || 0,
    poem = full.length > 2 && mid < 46,
    any = (a, z) => a + Math.random() * (z - a);
  let at = 0;
  const plain = (to) => {
    for (const ch of b.slice(at, to)) {
      at += ch.length;
      O.push({ i: at, ch });
    }
  };
  for (const m of b.matchAll(SPAN)) {
    plain(m.index);
    // Crossed-out words are typed first, and then crossed out
    const L = [...m[1]];
    L.forEach((ch, j) => O.push({ i: at, s: L.slice(0, j + 1).join(''), ch }));
    O[O.length - 1].stop = any(520, 760);
    L.forEach((ch, j) =>
      O.push({
        i: at,
        s: L.slice(0, L.length - j - 1).join('') + '~~' + L.slice(L.length - j - 1).join('') + '~~',
        ch: '',
        x: j + 1,
        w: any(70, 105),
      }),
    );
    O[O.length - 1].stop = any(260, 420);
    at += m[0].length;
    O.push({ i: at, ch: '', quiet: true, w: 0 });
  }
  plain(b.length);
  // How far into its sentence each letter is, and how long that sentence is
  let from = 0;
  // The space before the last word
  let last = O.length - 1;
  while (last >= 0 && !/\S/.test(O[last].ch)) last--;
  while (last >= 0 && !/\s/.test(O[last].ch)) last--;
  let word = 1;
  for (let k = 0; k < O.length; k++) {
    const o = O[k],
      nx = O[k + 1];
    if (o.w !== undefined) continue;
    const ends = o.ch === '\n' || (/[.!?؟…]/.test(o.ch) && (!nx || /\s/.test(nx.ch)));
    if (k === from || O[k - 1].len === undefined) {
      let z = k;
      while (z < O.length - 1 && !(O[z].ch === '\n' || (/[.!?؟…]/.test(O[z].ch) && /\s/.test(O[z + 1].ch)))) z++;
      o.len = z - k + 1;
      o.from = k;
    } else {
      o.len = O[k - 1].len;
      o.from = O[k - 1].from;
    }
    // A long sentence gathers speed and slows down again before its end. Short lines and poems take their time.
    const rush = 1 - 0.5 * Math.min(1, o.len / 150) * Math.sin((Math.PI * (k - o.from)) / Math.max(1, o.len)),
      slow = poem || o.len < 28 ? 112 : 88;
    if (/\s/.test(o.ch)) {
      word = any(0.82, 1.2);
      let n = 0;
      while (O[k + 1 + n] && /[\p{L}\p{M}]/u.test(O[k + 1 + n].ch)) n++;
      // A moment to look for a big word
      if (n > 8 && Math.random() < 0.65) o.stop = any(190, 400);
    }
    o.w = slow * rush * word * any(0.72, 1.28);
    if (k > last && last >= 0) o.w *= 1.55;
    if (k === last) o.stop = Math.max(o.stop || 0, 420);
    if (o.ch === '\n') o.stop = nx && nx.ch === '\n' ? any(700, 900) : k && O[k - 1].ch === '\n' ? any(420, 620) : poem ? any(430, 620) : any(300, 430);
    else if (ends) o.stop = /[?؟…]/.test(o.ch) ? any(680, 900) : any(440, 620);
    else if (/[,;:،؛—–]/.test(o.ch)) o.stop = any(190, 290);
    if (ends) from = k + 1;
  }
  return O;
}
const RATES = [0.25, 0.5, 0.75, 1, 2, 5, 12],
  rateNow = () => {
    const r = +ls('leaves-rate');
    return RATES.includes(r) ? r : 0;
  };
function replay(note) {
  if (!cur) return;
  if (!cur.b.trim()) return toast('There are no words to replay yet.');
  const was = Z.mode;
  if (!zen.open) zenOpen('type');
  else if (Z.mode !== 'type') {
    Z.mode = 'type';
    zenMode();
  }
  ls('leaves-write', was);
  pan(false);
  const b = cur.b;
  Z.play = { note, was, b, O: replayOps(b), n: 0, rate: rateNow() || (b.length > 6000 ? 12 : b.length > 2500 ? 5 : 1), on: true, t: 0 };
  zt.readOnly = $('zn').readOnly = true;
  zen.classList.add('play');
  $('zpl').hidden = $('zps').hidden = false;
  zt.value = '';
  zt.focus();
  place(true);
  // The lamp comes up from almost nothing
  if (!calm.matches) Z.pf = 0.05;
  mood(0.8, 1);
  ambience();
  replayDraw();
  Z.play.t = setTimeout(replayStep, 1200);
}
function replayDraw() {
  const p = Z.play,
    q = (k) => $('zpl').querySelector(`[data-zp=${k}]`),
    end = p.n >= p.O.length,
    a = AMB.find((x) => x[0] === (lp.amb || '')) || AMB[0];
  $('zps').textContent = a[1];
  $('zps').setAttribute('aria-label', 'Background sound: ' + (a[0] ? a[1] : 'none'));
  q('pause').textContent = end ? 'Again' : p.on ? 'Pause' : 'Go on';
  q('rate').textContent = p.rate + '×';
  q('slow').disabled = p.rate === RATES[0];
  q('fast').disabled = p.rate === RATES[RATES.length - 1];
  q('end').hidden = end;
}
function replayShow() {
  const p = Z.play,
    o = p.O[p.n - 1];
  zt.value = p.n >= p.O.length ? p.b : o ? p.b.slice(0, o.i) + (o.s || '') : '';
  zt.setSelectionRange(zt.value.length, zt.value.length);
  place();
}
// The light plays along: low while the writing rests, higher when it runs
function mood(beam, wide) {
  if (calm.matches) beam = wide = 1;
  Z.pt = beam;
  Z.ts = Z.wide = wide;
  run();
}
function replayStep() {
  const p = Z.play;
  if (!p || !p.on) return;
  let wait = 0,
    kind = '',
    heat = 0;
  // At high speed several letters go into one step
  while (wait < 26 && p.n < p.O.length) {
    const o = p.O[p.n++];
    if (!o.quiet) kind = o.ch === '\n' ? 'line' : kind || (o.ch === ' ' ? 'space' : 'key');
    wait += (o.w + (o.stop || 0)) / p.rate;
    heat = o.stop ? 0 : Math.max(0, Math.min(1, (115 - o.w) / 75));
    // The light trembles once at a crossed-out word. Never often enough to disturb.
    if (o.x === 1 && !calm.matches && performance.now() - (p.shook || 0) > 900) {
      p.shook = performance.now();
      Z.pf = 0.3;
    }
  }
  if (wait > 330) mood(0.42, 0.86);
  else mood(0.74 + 0.26 * heat, 1 + 0.16 * heat);
  replayShow();
  if (kind) strike(kind);
  if (p.n >= p.O.length) {
    p.on = false;
    p.last = true;
    mood(0.5, 0.95);
    hush(5);
    replayDraw();
    p.t = setTimeout(replayEnd, 1300);
  } else p.t = setTimeout(replayStep, wait);
}
// The end: the lamp opens slowly until the whole page is there, with the day it was written above it
function replayEnd(fast) {
  const p = Z.play;
  if (!p || p.fin) return;
  p.fin = true;
  p.last = false;
  clearTimeout(p.t);
  hush(fast === true ? 1 : 5);
  replayDraw();
  zen.classList.add('fin');
  $('zdt').textContent = cur ? full8(made(cur)) : '';
  $('zdt').style.top = (cur && cur.t ? $('zn').offsetTop : zt.parentElement.offsetTop) - 36 + 'px';
  Z.look = true;
  Z.ts = 4;
  Z.pt = 1;
  zen.classList.add('up');
  const a = zs.scrollTop,
    top = cur && cur.t ? $('zn').offsetTop : zt.parentElement.offsetTop,
    tall = zt.parentElement.offsetTop + zt.offsetHeight - top,
    // A short piece ends up in the middle, a longer one at its beginning
    b = Math.max(0, top - Math.max(innerWidth <= 820 ? 92 : 104, (zs.clientHeight - tall) / 2)),
    far = Math.abs(a - b) > zs.clientHeight * 4;
  run();
  if (calm.matches || fast === true) zs.scrollTop = b;
  else if (far) {
    an(zs, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease', fill: 'forwards' });
    p.t = setTimeout(() => {
      zs.scrollTop = b;
      zs.getAnimations().forEach((x) => x.cancel());
      an(zs, [{ opacity: 0 }, { opacity: 1 }], { duration: 1500, easing: 'ease' });
    }, 620);
  } else {
    const t0 = performance.now(),
      T = 2600,
      go = (t) => {
        if (Z.play !== p || !p.fin || p.held) return;
        const k = Math.min(1, (t - t0) / T);
        zs.scrollTop = a + (b - a) * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
        if (k < 1) requestAnimationFrame(go);
      };
    requestAnimationFrame(go);
  }
}
const finOff = () => {
  zen.classList.remove('fin', 'up');
  zs.getAnimations().forEach((x) => x.cancel());
  Z.look = false;
  Z.pt = 1;
  Z.wide = 1;
};

/* Quiet sound behind a replay, made on the device from plain noise */
const AMB = [
  ['', 'No background sound'],
  ['rain', 'Rain'],
  ['fire', 'Fireplace'],
];
let amb = null;
function hush(sec) {
  const a = amb;
  amb = null;
  if (!a) return;
  clearTimeout(a.t);
  try {
    const t = a.c.currentTime;
    a.g.gain.cancelScheduledValues(t);
    a.g.gain.setValueAtTime(a.g.gain.value, t);
    a.g.gain.linearRampToValueAtTime(0, t + sec);
    a.s.stop(t + sec + 0.1);
  } catch (e) {}
}
function ambience() {
  const kind = lp.amb;
  if (!kind || amb) return;
  try {
    const c = Z.cx || (Z.cx = new (window.AudioContext || webkitAudioContext)());
    if (c.state === 'suspended') c.resume();
    const g = c.createGain(),
      n = c.sampleRate * 5,
      b = c.createBuffer(1, n, c.sampleRate),
      d = b.getChannelData(0),
      s = c.createBufferSource(),
      f = (type, hz) => {
        const q = c.createBiquadFilter();
        q.type = type;
        q.frequency.value = hz;
        return q;
      };
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    s.buffer = b;
    s.loop = true;
    const bed = c.createGain();
    if (kind === 'rain') {
      bed.gain.value = 0.05;
      s.connect(f('highpass', 700)).connect(f('lowpass', 5200)).connect(bed).connect(g);
    } else {
      bed.gain.value = 0.2;
      s.connect(f('lowpass', 420)).connect(f('lowpass', 800)).connect(bed).connect(g);
    }
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(1, c.currentTime + 2);
    g.connect(c.destination);
    s.start();
    const a = (amb = { c, g, s, kind, t: 0 }),
      // Single drops, or the crackle of the wood
      bit = () => {
        if (amb !== a) return;
        const q = c.createBufferSource(),
          v = c.createGain(),
          t = c.currentTime,
          len = kind === 'rain' ? 0.02 + Math.random() * 0.03 : 0.008 + Math.random() * 0.03,
          p = f('bandpass', kind === 'rain' ? 1800 + Math.random() * 3200 : 900 + Math.random() * 2600);
        p.Q.value = kind === 'rain' ? 6 : 1.6;
        q.buffer = b;
        v.gain.setValueAtTime((kind === 'rain' ? 0.1 : 0.22) * Math.random() ** 2, t);
        v.gain.exponentialRampToValueAtTime(0.0001, t + len);
        q.connect(p).connect(v).connect(g);
        q.start(t, Math.random() * 4, len + 0.02);
        a.t = setTimeout(bit, kind === 'rain' ? 30 + Math.random() * 150 : Math.random() < 0.3 ? 40 : 160 + Math.random() * 900);
      };
    bit();
  } catch (e) {
    amb = null;
  }
}
function replayPause(on) {
  const p = Z.play;
  if (!p) return;
  clearTimeout(p.t);
  if (on && p.n >= p.O.length) {
    p.n = 0;
    p.fin = p.last = p.held = false;
    finOff();
  }
  p.on = on;
  if (on) {
    replayShow();
    ambience();
    p.t = setTimeout(replayStep, p.n ? 250 : 900);
  } else {
    hush(1.2);
    mood(0.7, 1);
  }
  replayDraw();
}
// Back to how it was. The text on the page comes from the note itself.
function replayStop() {
  const p = Z.play;
  if (!p) return;
  clearTimeout(p.t);
  hush(0.8);
  finOff();
  Z.play = null;
  zt.readOnly = $('zn').readOnly = false;
  zen.classList.remove('play');
  $('zpl').hidden = $('zps').hidden = true;
  zt.value = cur ? cur.b : '';
  $('zn').value = cur ? cur.t : '';
  Z.mode = p.was;
  ls('leaves-write', p.was);
  if (!zen.open) return;
  if (p.note) return zen.close();
  zenMode();
  zt.setSelectionRange(zt.value.length, zt.value.length);
  zt.focus();
  place(true);
}
A.replay = () => replay(true);
$('zpl').addEventListener('click', (e) => {
  const b = e.target.closest('[data-zp]'),
    p = Z.play;
  if (!b || !p) return;
  e.stopPropagation();
  const k = b.dataset.zp;
  if (k === 'pause') replayPause(!p.on);
  else if (k === 'slow' || k === 'fast') {
    p.rate = RATES[RATES.indexOf(p.rate) + (k === 'slow' ? -1 : 1)] || p.rate;
    ls('leaves-rate', p.rate);
    replayDraw();
  } else if (k === 'end') {
    replayPause(false);
    p.n = p.O.length;
    replayShow();
    replayEnd(true);
  } else replayStop();
});
$('zps').addEventListener('click', (e) => {
  e.stopPropagation();
  lp.amb = AMB[(AMB.findIndex((x) => x[0] === (lp.amb || '')) + 1) % AMB.length][0];
  ls('leaves-lamp', JSON.stringify(lp));
  hush(0.5);
  if (Z.play && Z.play.on) ambience();
  if (Z.play) replayDraw();
});
zs.addEventListener('click', () => {
  if (Z.play && Z.play.n < Z.play.O.length) replayPause(!Z.play.on);
});
zen.addEventListener('cancel', (e) => {
  if (!Z.play) return;
  e.preventDefault();
  replayStop();
});
zen.addEventListener(
  'keydown',
  (e) => {
    if (!Z.play || e.key !== ' ' || e.target.closest('#zpl')) return;
    e.preventDefault();
    replayPause(!Z.play.on);
  },
  true,
);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && Z.play && Z.play.on) replayPause(false);
});
/* Pasting keeps the formatting: what other apps and web pages put on the clipboard becomes markdown.
   Nothing from the page itself gets into Leaves, only text. */
const SKIP = /^(SCRIPT|STYLE|HEAD|TITLE|META|LINK|NOSCRIPT|TEMPLATE|SVG|BUTTON|SELECT|TEXTAREA|IFRAME|OBJECT|CANVAS|AUDIO|VIDEO|IMG|PICTURE)$/,
  // These stand apart from what is around them. The number is how many line breaks come between.
  BLOCK = {
    P: 2, H1: 2, H2: 2, H3: 2, H4: 2, H5: 2, H6: 2, UL: 2, OL: 2, BLOCKQUOTE: 2, PRE: 2, TABLE: 2, HR: 2, FIGURE: 2, DL: 2,
    DIV: 1, SECTION: 1, ARTICLE: 1, HEADER: 1, FOOTER: 1, MAIN: 1, ASIDE: 1, NAV: 1, LI: 1, TR: 1, DT: 1, DD: 1, FIGCAPTION: 1, ADDRESS: 1, DETAILS: 1, SUMMARY: 1,
  },
  MARKER = /^\s*(?:[-*]|\d+[.)]) /;
function htmlMd(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let marks = 0;
  // Bold, italic and crossed out, for the pieces of one line
  const wrap = (t, k, off) => {
    const m = t.match(/^(\s*)([^]*?)(\s*)$/);
    let x = m[2];
    if (!x) return t;
    const put = (c, on, no) => {
      if (on && !off && !no.test(m[2])) {
        x = c + x + c;
        marks++;
      }
    };
    put('*', k & 2, /[*`]/);
    put('**', k & 1, /[*`]/);
    put('~~', k & 4, /[~`]/);
    return m[1] + x + m[3];
  };
  // Gives the text of everything inside el
  const render = (el, st, plain) => {
    let out = '',
      gap = 0,
      brs = 0,
      runs = [];
    const flush = () => {
        const L = [];
        for (const r of runs) {
          const l = L[L.length - 1];
          l && l.k === r.k && !l.raw && !r.raw ? (l.t += r.t) : L.push({ ...r });
        }
        runs = [];
        out += L.map((r) => wrap(r.t, r.k, plain))
          .join('')
          .replace(/[ \t]+/g, ' ')
          .replace(/ $/, '');
      },
      sep = () => {
        if (out) out += '\n'.repeat(Math.min(2, gap + brs));
        gap = brs = 0;
      },
      // Text that belongs to the current line
      text = (t, k, raw) => {
        if (!t.trim() && !runs.length) return;
        if (gap || brs) sep();
        runs.push({ t: runs.length ? t : t.replace(/^\s+/, ''), k, raw });
      },
      line = () => {
        if (runs.length) flush();
        brs++;
      },
      block = (t, n) => {
        flush();
        if (t) {
          gap = Math.max(gap, n);
          sep();
          out += t;
        }
        gap = Math.max(gap, n);
      };
    const walk = (nodes, s) => {
      for (const n of nodes) {
        if (n.nodeType === 3) {
          let t = n.data.replace(/\u00a0/g, ' ').replace(/[\u200b\ufeff\r]/g, '');
          if (s.pre && t.trim())
            t.split('\n').forEach((l, i) => {
              if (i) line();
              if (l) text(l, s.k);
            });
          else text(t.replace(/\s+/g, ' '), s.k);
          continue;
        }
        if (n.nodeType !== 1) continue;
        const g = n.nodeName.toUpperCase(),
          css = n.style || {},
          raw = n.getAttribute('style') || '';
        if (SKIP.test(g) || css.display === 'none' || /mso-list:\s*ignore/i.test(raw)) continue;
        if (g === 'BR') {
          line();
          continue;
        }
        let k = s.k;
        const on = (bit, yes) => (k = yes ? k | bit : k & ~bit),
          w = css.fontWeight,
          deco = css.textDecorationLine || css.textDecoration || '';
        if (/^(B|STRONG|TH)$/.test(g)) on(1, true);
        if (/^(I|EM|CITE)$/.test(g)) on(2, true);
        if (/^(S|DEL|STRIKE)$/.test(g)) on(4, true);
        if (w) on(1, /^bold/.test(w) || +w >= 600);
        if (css.fontStyle) on(2, /italic|oblique/.test(css.fontStyle));
        if (deco.includes('line-through')) on(4, true);
        if (s.done) on(4, false);
        const ns = { k, done: s.done, pre: css.whiteSpace ? /^(pre|break-spaces)/.test(css.whiteSpace) : s.pre };
        if (g === 'A') {
          const u = address(n.getAttribute('href')),
            t = render(n, { k: 0 }, true).replace(/\s+/g, ' ').trim();
          if (!t) continue;
          if (!u || plain || /[`]/.test(t)) walk(n.childNodes, ns);
          else {
            marks++;
            text(t === u || t === u.replace(/\/$/, '') ? u : `[${t.replace(/\[/g, '(').replace(/\]/g, ')')}](${u})`, k, true);
          }
        } else if (/^(CODE|KBD|SAMP|TT)$/.test(g)) {
          const t = n.textContent.replace(/\s+/g, ' ').trim();
          if (t && !t.includes('`') && !plain) {
            marks++;
            text('`' + t + '`', 0, true);
          } else text(t, 0);
        } else if (/^H[1-6]$/.test(g)) {
          const t = render(n, { k: 0 }, true).replace(/\s*\n\s*/g, ' ').trim();
          if (t && !plain) marks++;
          block(t && (plain ? t : '#'.repeat(Math.min(4, +g[1])) + ' ' + t), 2);
        } else if (g === 'HR') {
          marks++;
          block('---', 2);
        } else if (g === 'PRE') {
          // Lines of code are often one element each
          for (const b of n.querySelectorAll('br')) b.replaceWith('\n');
          for (const b of n.querySelectorAll('button,style,script')) b.remove();
          const t = n.textContent.replace(/\r/g, '').replace(/^\n+|\s+$/g, '');
          if (t) marks++;
          block(t && (/^```/m.test(t) ? t : '```\n' + t + '\n```'), 2);
        } else if (g === 'BLOCKQUOTE') {
          const t = render(n, ns, plain);
          if (t) marks++;
          block(t && t.split('\n').map((l) => ('> ' + l).trim()).join('\n'), 2);
        } else if (g === 'UL' || g === 'OL') block(list(n, ns), 2);
        else if (g === 'TABLE') {
          const t = table(n);
          t === null ? (block('', 1), walk(n.childNodes, ns), block('', 1)) : block(t, 2);
        } else if (g === 'P' && /mso-list:\s*l\d/i.test(raw)) {
          // Word has no real lists here, only paragraphs with a bullet drawn in front
          const lv = +(raw.match(/level(\d)/i) || [0, 1])[1],
            ig = [...n.querySelectorAll('[style]')].find((x) => /mso-list:\s*ignore/i.test(x.getAttribute('style'))),
            no = ig && ig.textContent.match(/^\s*\(?(\d+)[.)]/);
          marks++;
          block('  '.repeat(Math.min(4, lv - 1)) + (no ? no[1] + '. ' : '- ') + render(n, ns, plain).replace(/\s*\n\s*/g, ' '), 1);
        } else if (BLOCK[g] || /^(block|flex|grid|list-item)$/.test(css.display)) {
          // Google Docs writes every line as a paragraph without space around it
          const zero = (v) => /^0(pt|px|cm|in)?$/.test(v || ''),
            tight = g === 'P' && ((zero(css.marginTop) && zero(css.marginBottom)) || /MsoNoSpacing/.test(n.className)),
            q = tight ? 1 : BLOCK[g] || 1;
          block('', q);
          const had = out.length;
          walk(n.childNodes, ns);
          flush();
          // A line break at the very end of a block shows nothing
          if (brs && out.length > had) brs--;
          gap = Math.max(gap, q);
        } else walk(n.childNodes, ns);
      }
    };
    walk(el.childNodes, st);
    flush();
    return out;
  };
  const list = (el, st) => {
    const o = [];
    let i = parseInt(el.getAttribute('start'), 10);
    if (!(i >= 0)) i = 1;
    for (const c of el.children) {
      const g = c.nodeName.toUpperCase();
      if (g === 'UL' || g === 'OL') {
        const t = list(c, st);
        if (t) o.push(t.replace(/^(?=.)/gm, '  '));
        continue;
      }
      if (g !== 'LI') continue;
      const v = parseInt(c.getAttribute('value'), 10);
      if (v >= 0) i = v;
      const box = c.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox], :scope > label input[type=checkbox]'),
        tick = box
          ? box.hasAttribute('checked')
          : c.getAttribute('role') === 'checkbox'
            ? c.getAttribute('aria-checked') === 'true'
            : null,
        // In a finished item the line through it comes from the tick
        s = tick ? { ...st, k: st.k & ~4, done: true } : st,
        L = [];
      let fence = false;
      for (const l of render(c, s).split('\n')) {
        if (/^```/.test(l)) {
          fence = !fence;
          L.push(l);
        } else if (fence || /^\|/.test(l)) L.push(l);
        else if (!l.trim()) continue;
        else if (L.length && MARKER.test(l)) L.push('  ' + l);
        else if (L.length && !MARKER.test(L[L.length - 1]) && !/^(```|\|)/.test(L[L.length - 1])) L[L.length - 1] += ' ' + l;
        else L.push(l);
      }
      if (!L.length) continue;
      marks++;
      const m = tick !== null ? `- [${tick ? 'x' : ' '}] ` : g && el.nodeName.toUpperCase() === 'OL' ? i + '. ' : '- ';
      i++;
      // An item that holds nothing but another list
      o.push((MARKER.test(L[0]) ? '  ' + L[0] : m + L[0]) + (L.length > 1 ? '\n' + L.slice(1).join('\n') : ''));
    }
    return o.join('\n');
  };
  // Many pages and mails use tables only to place things. Those give null, and count as ordinary text.
  const table = (el) => {
    if (el.querySelector('table') || el.getAttribute('role') === 'presentation') return null;
    const R = [...el.rows].map((r) =>
        [...r.cells].map((c) =>
          render(c, { k: 0 }, false)
            .replace(/\s*\n\s*/g, ' ')
            .replace(/\|/g, '/')
            .trim(),
        ),
      ),
      n = Math.max(0, ...R.map((r) => r.length));
    if (n < 2 || R.length < 2) return null;
    if ([...el.querySelectorAll('td,th')].some((c) => c.querySelector('ul,ol,pre,blockquote,h1,h2,h3'))) return null;
    marks++;
    const row = (r) => '| ' + Array.from({ length: n }, (_, i) => r[i] || ' ').join(' | ') + ' |',
      F = R.filter((r) => r.some(Boolean));
    return [row(F[0] || []), '|' + ' --- |'.repeat(n), ...F.slice(1).map(row)].join('\n');
  };
  const t = render(doc.body, { k: 0 })
    .replace(/[ \t]+$/gm, '')
    .replace(/^\n+|\s+$/g, '');
  return { t, marks };
}
// Only web addresses, in a form that the note can show as a link
function address(h) {
  if (!/^https?:\/\//i.test(h || '')) return '';
  try {
    let u = new URL(h);
    // Google Docs sends its links through a page of Google
    if (/(^|\.)google\.com$/.test(u.hostname) && u.pathname === '/url' && /^https?:/.test(u.searchParams.get('q') || ''))
      u = new URL(u.searchParams.get('q'));
    return u.href.replace(/[()<>\s*~]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  } catch (e) {
    return '';
  }
}
document.addEventListener('paste', (e) => {
  const x = e.target,
    d = e.clipboardData;
  if (!d || !['ex', 'zt', 'qt'].includes(x.id) || x.readOnly || e.defaultPrevented) return;
  const html = d.getData('text/html'),
    plain = d.getData('text/plain').replace(/\r\n?/g, '\n');
  // Code editors send their colours along, and the plain text is the better copy
  if (!html || html.length > 3e6 || [...d.types].some((t) => /vscode/.test(t))) return;
  let r;
  try {
    r = htmlMd(html);
  } catch (err) {
    return;
  }
  if (!r.marks || !r.t) return;
  let a = x.selectionStart,
    b = x.selectionEnd;
  const v = x.value;
  // Inside a block of code everything stays as it is
  if ((v.slice(0, a).match(/^```/gm) || []).length % 2) return;
  if (x === zt && hard()) a = b;
  const L = v.lastIndexOf('\n', a - 1) + 1,
    before = a ? v.slice(L, a) : '',
    after = v.slice(b).split('\n')[0],
    own = /^(\s*(?:[-*]|\d+[.)]) |#{1,4} |> |\||```|---$)/m,
    first = own.test(r.t.split('\n')[0]),
    last = own.test(r.t.slice(r.t.lastIndexOf('\n') + 1));
  let s = r.t;
  // An empty bullet that waits for text makes room for the pasted list
  if (first && /^\s*(?:[-*]( \[[ xX]\])?|\d+[.)]|#{1,4}|>) ?$/.test(before)) a = L;
  else if (first && before.trim()) s = '\n' + s;
  if (last && after.trim()) s += '\n';
  e.preventDefault();
  put8(x, a, b, s);
  const z = a + s.length;
  if (plain.trim())
    toast(
      'Pasted with its formatting.',
      () => {
        if (!x.isConnected || x.value.slice(a, z) !== s) return toast('The text has changed since. Use Undo on your keyboard.');
        put8(x, a, z, plain);
      },
      'Plain text',
    );
});
// Movement. Everything here is skipped when the device asks for less motion.
const EO = 'cubic-bezier(.22,.8,.24,1)',
  an = (e, k, o) => (calm.matches || !e.animate ? null : e.animate(k, { easing: EO, duration: 260, ...o })),
  PP = {};
function pill(c, btn, key) {
  if (!c) return;
  let p = c.querySelector(':scope>.pill');
  if (!btn || !btn.offsetWidth) {
    p && p.remove();
    c.classList.remove('hp');
    delete PP[key];
    return;
  }
  if (!p) {
    p = document.createElement('b');
    p.className = 'pill';
    p.setAttribute('aria-hidden', 'true');
    c.prepend(p);
  }
  c.classList.add('hp');
  const cut = c.id === 'bot' ? 7 : 0,
    n = {
      left: btn.offsetLeft,
      top: btn.offsetTop + cut,
      width: btn.offsetWidth,
      height: btn.offsetHeight - cut * 2,
    },
    px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + 'px'])),
    o = PP[key];
  Object.assign(p.style, px(n));
  PP[key] = n;
  if (!o) an(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
  else if (Object.keys(n).some((k) => Math.abs(n[k] - o[k]) > 1)) an(p, [px(o), px(n)], { duration: 300 });
}
const CUR = ':scope>[aria-current=page],:scope>[aria-pressed=true]',
  marks = () => {
    for (const id of ['navs', 'tags', 'bot']) pill($(id), $(id).querySelector(CUR), id);
    const s = $('v').querySelector('.sb');
    if (s) {
      const k = 'sb' + (s.querySelector('[data-gb]') ? 'g' : s.querySelector('[data-sp]') ? 'p' : 's');
      if (k !== PP.sb) delete PP[k];
      PP.sb = k;
      pill(s, s.querySelector(CUR), k);
    } else PP.sb = '';
  };
const inView = (r) => r.bottom > -120 && r.top < innerHeight + 120;
const snap = () => {
  const m = new Map();
  document.querySelectorAll('#v [data-f]').forEach((e) => {
    const r = e.getBoundingClientRect();
    if (inView(r)) m.set(e.dataset.f, { r, e });
  });
  return m;
};
function flip(old) {
  const ids = new Set(N.map((n) => n.id)),
    now = new Map();
  document.querySelectorAll('#v [data-f]').forEach((e) => now.set(e.dataset.f, e));
  let c = 0;
  const mv = (id, e, k, o) => {
    an(e, k, o);
    if (vineOn()) vineMove(id, k, o);
  };
  for (const [id, e] of now) {
    const r = e.getBoundingClientRect(),
      o = old.get(id);
    if (!inView(r) || c > 60) continue;
    c++;
    if (!o)
{
      an(
        e,
        [
          { opacity: 0, transform: 'scale(.96)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240 },
      );
      if (vineOn()) vineMove(id, [{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
    }
    else {
      const x = o.r.left - r.left,
        y = o.r.top - r.top;
      if (Math.abs(x) > 1 || Math.abs(y) > 1)
        mv(id, e, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 340 });
    }
  }
  if (calm.matches) return;
  let g = 0;
  for (const [id, { r, e }] of old)
    if (!now.has(id) && g++ < 14 && r.top < innerHeight) {
      const k = e.cloneNode(true);
      k.classList.add('ghost');
      k.removeAttribute('data-f');
      k.setAttribute('aria-hidden', 'true');
      k.inert = true;
      Object.assign(k.style, {
        left: r.left + 'px',
        top: r.top + 'px',
        width: r.width + 'px',
        height: r.height + 'px',
      });
      document.body.append(k);
      const a = k.animate(
        [{ opacity: 1 }, { opacity: 0, transform: ids.has(id) ? 'scale(.97)' : 'scale(.9)' }],
        { duration: 190, easing: 'ease-out', fill: 'forwards' },
      );
      a.onfinish = a.oncancel = () => k.remove();
    }
}
function rise() {
  [...document.querySelectorAll('#v [data-f],#v .srt')]
    .map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter((x) => x.r.top < innerHeight)
    .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left)
    .forEach(({ e }, i) =>
      an(
        e,
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, delay: Math.min(i * 28, 330), fill: 'backwards' },
      ),
    );
}
let was = null;
const place0 = () => ({
  v: VS.findIndex((x) => x[0] === view),
  d: view === 'index' && (loose || tag || gf) ? 1 : 0,
  g: view === 'index' ? grp + '|' + so + '|' + (loose ? '~' : tag || gf || '') : '',
});
function draw() {
  const w = place0(),
    o = was,
    same = o && o.v === w.v && o.g === w.g,
    s = same && view !== 'map' ? snap() : null;
  keepY = same ? scrollY : 0;
  const y0 = keepY;
  draw0();
  if (same && Math.abs(scrollY - y0) > 1) scrollTo(0, y0);
  keepY = 0;
  was = w;
  marks();
  const v = $('v');
  if (!o) rise();
  else if (s) flip(s);
  else if (!same) {
    const x = w.v !== o.v ? Math.sign(w.v - o.v) : w.d - o.d;
    for (const k of v.children)
      an(
        k,
        [
          { opacity: 0, transform: x ? `translateX(${x * 22}px)` : 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: x ? 300 : 240 },
      );
  }
}
function lookDraw() {
  const y = $('lb').scrollTop;
  lookDraw0();
  const s = $('lb').querySelector('.seg');
  if (s) pill(s, s.querySelector(CUR), 'seg' + s.children.length);
  $('lb').scrollTop = y;
}
// Where a note grows from
let src = null;
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest && e.target.closest('#v [data-n]');
    src = b ? b.getBoundingClientRect() : null;
  },
  true,
);
function origin() {
  const e = $('ed'),
    r = src;
  src = null;
  e.classList.toggle('dk', docked());
  const m = !!r && innerWidth <= 820 && view !== 'map';
  e.classList.toggle('grow', m);
  if (m) {
    const p = (x) => Math.max(0, Math.round(x)) + 'px';
    e.style.setProperty(
      '--mo',
      `${p(r.top)} ${p(innerWidth - r.right)} ${p(innerHeight - r.bottom)} ${p(r.left)}`,
    );
  }
}
const pop = (i) => {
  const b = $('ep').querySelector(`[data-ck="${i}"] b`);
  b &&
    an(b, [{ transform: 'scale(.6)' }, { transform: 'scale(1.22)' }, { transform: 'none' }], {
      duration: 280,
    });
};
const bye = () => {
  const t = $('toast'),
    a = an(t, [{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,10px)' }], {
      duration: 180,
      easing: 'ease-in',
    });
  if (!a) {
    t.hidden = true;
    return;
  }
  a.onfinish = () => (t.hidden = true);
};
// Photos appear softly the first time they load
const seen = new Set();
document.addEventListener(
  'load',
  (e) => {
    const i = e.target;
    if (i.tagName === 'IMG' && !seen.has(i.src)) {
      seen.add(i.src);
      an(i, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
    }
  },
  true,
);
/* The Vine theme: a thin stem between the notes, and each note hangs from it by a leaf in the colour of its tag.
   Only a drawing. It never takes a tap, and nothing depends on it. */
const vineOn = () => !!Look.now().vine,
  // The same small differences every time, so nothing moves when the page is drawn again
  vary8 = (k) => {
    const x = Math.sin(k * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
  },
  vcurve = (a, b, c, d, n = 8) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        u = 1 - t;
      return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
    }),
  // A line that gets thicker or thinner along the way
  vstem = (P, w) => {
    const L = [],
      R = [],
      n = P.length - 1;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(n, i + 1)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        k = w(i / (n || 1)) / 2 / (Math.hypot(dx, dy) || 1);
      L.push([p[0] - dy * k, p[1] + dx * k]);
      R.unshift([p[0] + dy * k, p[1] - dx * k]);
    });
    return `<path fill="var(--bark)" d="M${L.concat(R)
      .map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1))
      .join('L')}Z"/>`;
  },
  vleaf = (x, y, deg, s, c, o) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${Math.round(deg)})scale(${s})"${o ? ` opacity="${o}"` : ''}><path fill="${c}" d="M0 0C2.8-5 8.7-4.8 14 0C9.8 3.6 3.5 4 0 0Z"/><path class="rib" d="M1.4 0Q6.3-.5 11.2 0"/></g>`,
  leafCol = (n) => {
    const g = n && !n.lk ? tagsOf(n).filter((t) => !yr(t)) : [],
      t = g.find((t) => !isKind(t)) || g[0];
    return t ? `var(--c${hue(t)})` : 'var(--bark)';
  };
let vineNew = true;
// Long pages are drawn in pieces, so the browser only paints the ones you can see.
// A piece that stays the same is left alone: putting it there again would make it blink.
function vineIn(el, bits) {
  const B = 2400,
    w = el.clientWidth,
    h = el.offsetHeight,
    m = new Map(),
    old = new Map([...el.querySelectorAll(':scope>.vine')].map((x) => [+x.dataset.k, x]));
  for (const [y, s, top] of bits) {
    const k = Math.max(0, Math.floor(y / B));
    m.has(k) || m.set(k, ['', '']);
    m.get(k)[top ? 1 : 0] += s;
  }
  for (const [k, s] of m) {
    // The last piece ends with the page
    const H = Math.max(1, Math.min(B, h - k * B)),
      z = s.join(''),
      o = old.get(k);
    old.delete(k);
    if (o && o.vz === z && o.vw === w && o.vh === H) continue;
    el.insertAdjacentHTML(
      'beforeend',
      `<svg class="vine" data-k="${k}" aria-hidden="true" viewBox="0 ${k * B} ${w} ${H}" style="top:${k * B}px;width:${w}px;height:${H}px">${z}</svg>`,
    );
    const x = el.lastElementChild;
    Object.assign(x, { vz: z, vw: w, vh: H });
    if (o) o.remove();
    // It only fades in once, when the app opens
    if (vineNew) an(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
  }
  old.forEach((x) => x.remove());
  vineNew = false;
}
// When a note slides to another place, its leaf goes along
function vineMove(id, k, o) {
  for (const x of document.querySelectorAll(`.vine [data-l="${CSS.escape(id)}"]`)) an(x, k, o);
}
// The stem in pieces of the same length as the drawings
const stemBits = (X, y0, y1, w) => {
  const R = [];
  for (let a = y0; a < y1; ) {
    const b = Math.min(y1, (Math.floor(Math.max(0, a) / 2400) + 1) * 2400),
      P = [],
      f = (y) => w((y - y0) / (y1 - y0 || 1), y1 - y);
    for (let y = a; y < b; y += 10) P.push([X(y), y]);
    P.push([X(b), b]);
    R.push([a, vstem(P, (t) => f(a + (b - a) * t))]);
    a = b;
  }
  return R;
};
function vineWall(el) {
  const by = new Map(N.map((n) => [n.id, n])),
    C = [...el.children].filter((x) => x.tagName === 'DIV'),
    G = [],
    bits = [];
  for (let i = 0; i + 1 < C.length; i += 2) G.push([i, i + 1]);
  if (C.length % 2 && C.length > 1) G.push([C.length - 2, C.length - 1]);
  // It hangs from the card above, if there is one
  const p = el.previousElementSibling,
    y0 = p && p.offsetHeight > 60 && p.offsetWidth > el.offsetWidth * 0.7 ? -14 : 0;
  G.forEach(([a, b], gi) => {
    const own = C.length % 2 && gi === G.length - 1 ? [b] : [a, b],
      L = C[a].offsetLeft + C[a].offsetWidth,
      R = C[b].offsetLeft,
      X = (y) => (L + R) / 2 + Math.sin(y / 74 + gi * 2.1) * 3.8 + Math.sin(y / 31 + gi) * 1.2;
    let end = 0;
    own.forEach((k) =>
      [...C[k].children].forEach((e, j) => {
        const right = k === b,
          s = right ? 1 : -1,
          top = e.offsetTop,
          y = top + Math.min(27 + vary8(j + k * 9) * 14, e.offsetHeight / 2),
          f = Math.max(y0, y - 17),
          ex = right ? R : L,
          n = by.get(e.dataset.n),
          c = leafCol(n),
          q = (right ? 0 : 180) - s * (34 + vary8(j * 3 + k) * 16),
          l = e.querySelector('footer>b');
        end = Math.max(end, y);
        const g = `<g data-l="${esc(e.dataset.n)}">`;
        bits.push([y, g + vstem(vcurve([X(f), f], [X(f) + s, f + 9], [ex - s * 7, y + 1], [ex, y]), (t) => 1.6 - t * 0.6) + '</g>']);
        // One more leaf if the note is linked to others
        bits.push([y, g + vleaf(ex - s, y, q, 1, c) + (l ? vleaf(ex - s * 2, y + 1, (right ? 0 : 180) + s * 38, 0.75, c, 0.75) : '') + '</g>', 1]);
      }),
    );
    if (end) bits.push(...stemBits(X, y0, end + 16, (t, d) => Math.min(2.1 - t * 0.6, 0.5 + d / 18)));
  });
  vineIn(el, bits);
}
// In the timeline today is the growing tip, and the stem gets thicker the further back you go
function vineTime(el) {
  const A = [...el.querySelectorAll('.tl2')],
    by = new Map(N.map((n) => [n.id, n])),
    bits = [];
  if (!A.length) return;
  const ex = A[0].offsetParent.offsetLeft + A[0].offsetLeft,
    x0 = ex - (innerWidth > 820 ? 16 : 13),
    k = innerWidth > 820 ? 3 : 1.8,
    X = (y) => x0 + Math.sin(y / 74) * k + Math.sin(y / 31) * 0.8,
    at = (e) => e.offsetParent.offsetTop + e.offsetTop,
    y0 = at(A[0]) - 12;
  A.forEach((e, j) => {
    const y = at(e) + 23,
      f = y - 13,
      n = by.get(e.dataset.n),
      c = leafCol(n);
    const g = `<g data-l="${esc(e.dataset.n)}">`;
    bits.push([y, g + vstem(vcurve([X(f), f], [X(f) + 1, f + 8], [ex - 6, y + 1], [ex, y]), (t) => 1.6 - t * 0.6) + '</g>']);
    bits.push([y, g + vleaf(ex - 1, y, -30 - vary8(j) * 14, 1, c) + '</g>', 1]);
  });
  bits.push(...stemBits(X, y0, at(A[A.length - 1]) + A[A.length - 1].offsetHeight - 6, (t) => 1.7 + t * 2.8));
  bits.push([y0, vleaf(X(y0), y0 + 1, -58, 1, 'var(--c0)') + vleaf(X(y0), y0 + 2, -124, 0.8, 'var(--c0)', 0.8), 1]);
  vineIn(el, bits);
}
const vineLen = (el) => (el.classList.contains('tm') ? 1 : [...el.children].reduce((s, c) => s + c.childElementCount, 0)),
  vine = (el) => {
    if (!el || !el.isConnected) return;
    el.vn = vineLen(el);
    el.vh = el.offsetHeight;
    if (!vineOn()) el.querySelectorAll(':scope>.vine').forEach((x) => x.remove());
    else if (el.classList.contains('tm')) vineTime(el);
    else if (el.id !== 'w4') vineWall(el);
  },
  vineEye = new ResizeObserver((E) => {
    for (const e of E) {
      const t = e.target,
        s = t.offsetWidth + ' ' + t.offsetHeight;
      if (!t.isConnected) vineEye.unobserve(t);
      else if (t.vsz !== s) {
        // The first time only notes the size: it is drawn already
        const el = t.closest('.wall,.tm');
        // While a long page is still filling up, the vine grows with it
        if (t.vsz && vineLen(el) > el.vn * 1.5) vine(el);
        else if (t.vsz) vineSoon(el);
        t.vsz = s;
      }
    }
  });
// Called while a long page fills up: if you are near the end of the vine, it goes on at once
function vineNear(el) {
  if (vineOn() && el.vh && el.offsetHeight > el.vh + 40 && el.getBoundingClientRect().top + el.vh < innerHeight * 2.5) vine(el);
}
let vineT = 0;
const vineQ = new Set();
function vineSoon(el) {
  vineQ.add(el);
  clearTimeout(vineT);
  vineT = setTimeout(() => {
    vineQ.forEach(vine);
    vineQ.clear();
  }, 90);
}
// Draws it now, and again when a note grows, a photo arrives or the page gets wider
function vineOnto(el) {
  if (!vineOn()) return;
  vine(el);
  for (const c of el.classList.contains('wall') ? el.children : [el]) if (c.tagName === 'DIV') {
    c.vsz = c.offsetWidth + ' ' + c.offsetHeight;
    vineEye.observe(c);
  }
}
// Connection and saving
let nt = 0,
  failed = false;
function net(kind) {
  const e = $('net'),
    T = {
      off: [
        "You're offline. Keep writing, it's all saved on this device and goes to Drive later.",
        'var(--wait)',
      ],
      on: ['Back online.', 'var(--ok)'],
      fail: [
        "This device didn't save your last change. Keep this page open.",
        'var(--bad)',
        '<button id="nr">Try again</button>',
      ],
    }[kind];
  clearTimeout(nt);
  if (!T) {
    e.classList.remove('on');
    return;
  }
  $('nx').innerHTML = `<p style="--dot:${T[1]}"><span>${T[0]}</span>${T[2] || ''}</p>`;
  e.classList.add('on');
  if (T[2]) $('nr').onclick = () => saveNow();
  if (kind === 'on') nt = setTimeout(() => net(''), 2600);
}
const online = () => {
  if (!failed) net(navigator.onLine ? 'on' : 'off');
};
addEventListener('online', online);
addEventListener('offline', online);
if (!navigator.onLine) net('off');
function saved(ok) {
  if (ok === !failed) return;
  failed = !ok;
  if (failed) net('fail');
  else net(navigator.onLine ? '' : 'off');
}
addEventListener('pagehide', () => dirty && saveNow());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && dirty) saveNow();
});
const sk = setTimeout(() => {
  const w = $('v').clientWidth,
    k = Math.max(w < 300 ? 1 : 2, Math.floor((w + 14) / 246)),
    H1 = [210, 130, 170, 120, 240, 150];
  $('v').innerHTML =
    `<div class="wall" aria-label="Opening your notes" role="status">${Array.from({ length: k }, (_, i) => `<div>${[0, 1, 2].map((j) => `<div class="sk" style="--h:${H1[(i * 2 + j * 3) % 6]}px"></div>`).join('')}</div>`).join('')}</div>`;
}, 160);
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('lively')));
Look.faded = () => {
  if (view === 'map') draw0();
};
// Voice notes say what they are about
const auto = /^Voice note, /,
  SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let hear = ls('leaves-hear') || 'en-US',
  HR = null;
function hearUI() {
  $('vl').hidden = !SR;
  $('vl')
    .querySelectorAll('button')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.h === hear));
  $('rn').textContent = SR && hear !== 'off' ? "Your browser's speech service writes down what you say." : '';
}
$('vl').onclick = (e) => {
  const b = e.target.closest('[data-h]');
  if (!b) return;
  hear = b.dataset.h;
  ls('leaves-hear', hear);
  hearUI();
  if (R) listen();
};
function listen() {
  if (HR) {
    HR.dead = true;
    try {
      HR.r.stop();
    } catch (e) {}
  }
  const keep = HR ? HR.done : '';
  const me = (HR = { done: keep, live: '', dead: false }),
    idle = "Talk as long as you like. It's saved as a note when you stop.",
    show = (t) => {
      $('rp').textContent = t.length > 130 ? '…' + t.slice(-130) : t || idle;
    };
  show(keep);
  if (!SR || hear === 'off') return;
  const go = () => {
    if (me.dead || HR !== me) return;
    let r;
    try {
      r = me.r = new SR();
    } catch (e) {
      return;
    }
    r.lang = hear;
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const x = e.results[i][0].transcript;
        if (e.results[i].isFinal) me.done = (me.done + ' ' + x).trim();
        else live += x;
      }
      me.live = live;
      if (HR === me) show((me.done + ' ' + live).trim());
    };
    r.onerror = (e) => {
      if (/not-allowed|service|language|audio-capture|network/.test(e.error)) {
        me.dead = true;
        if (HR === me)
          $('rn').textContent = "Writing down words isn't available here, but your voice is being recorded.";
      }
    };
    r.onend = () => {
      me.ended && me.ended();
      if (!me.dead && R) setTimeout(go, 250);
    };
    try {
      r.start();
    } catch (e) {}
  };
  go();
}
const heard = () =>
  new Promise((ok) => {
    const m = HR;
    HR = null;
    if (!m || !m.r || m.dead) return ok(m ? m.done : '');
    let t = 0;
    const fin = () => {
      clearTimeout(t);
      ok((m.done + ' ' + (m.done ? '' : m.live)).trim());
    };
    t = setTimeout(fin, 900);
    m.ended = fin;
    m.dead = true;
    try {
      m.r.stop();
    } catch (e) {
      fin();
    }
  });
const brief = (t) => {
  const s = t
      .split(/(?<=[.!?؟])\s/)[0]
      .trim()
      .split(/\s+/),
    x = s
      .slice(0, 8)
      .join(' ')
      .replace(/[.,!?؟]+$/, '');
  return x ? x[0].toUpperCase() + x.slice(1) + (s.length > 8 ? '…' : '') : '';
};
let vn = null,
  vtags = new Set();
function about(n) {
  vn = n;
  vtags = new Set(tagsOf(n));
  $('vw').innerHTML = wave(n);
  $('vt').textContent = mmss(n.sec || 0);
  $('vp').innerHTML = ico('play');
  $('vn').value = auto.test(n.t) || !n.t ? brief(n.b) : n.t;
  $('vx').textContent = n.b;
  vgDraw();
  $('vs').showModal();
  $('vn').focus();
  $('vn').select();
}
const vgDraw = () => {
  const g = vn.b ? guess(vn) : [],
    o = [...new Set([...vtags, ...g, ...allTags().map((t) => t[0])])].slice(0, 8);
  $('vg').innerHTML = o
    .map(
      (t) =>
        `<button class="chip" style="${col(t)}" aria-pressed="${vtags.has(t)}" data-vt="${esc(t)}">${esc(t)}</button>`,
    )
    .join('');
};
let va = null;
const vstop = () => {
  if (va) {
    va.pause();
    va = null;
  }
  $('vp').innerHTML = ico('play');
  $('vp').setAttribute('aria-label', 'Play');
};
$('vp').onclick = (e) => {
  e.stopPropagation();
  if (va) return vstop();
  va = new Audio(snd(vn));
  va.onended = vstop;
  va.play().catch(vstop);
  $('vp').innerHTML = ico('stop');
  $('vp').setAttribute('aria-label', 'Stop');
};
$('vs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  e.stopPropagation();
  if (!b) return;
  if (b.dataset.vt) {
    const t = b.dataset.vt;
    vtags.has(t) ? vtags.delete(t) : vtags.add(t);
    b.setAttribute('aria-pressed', vtags.has(t));
  } else if (b.dataset.vs === 'ok') vsave();
  else if (b.dataset.vs === 'no') $('vs').close();
});
$('vn').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    vsave();
  }
};
function vsave() {
  const n = vn,
    t = $('vn').value.trim(),
    inl = inline(n.b);
  if (t) n.t = t;
  n.g = [...vtags].filter((x) => !inl.includes(x));
  n.at = Date.now();
  save();
  $('vs').close();
  draw();
  if (cur === n) ed();
  toast('Saved');
}
$('vs').addEventListener('close', () => {
  vstop();
  vn = null;
});
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest('[data-ab]');
    if (!b) return;
    e.stopPropagation();
    const n = N.find((x) => x.id === b.dataset.ab);
    if (n) about(n);
  },
  true,
);
hearUI();
let rw = innerWidth;
addEventListener('resize', () => {
  if (innerWidth !== rw) {
    const was = rw >= 1180;
    rw = innerWidth;
    if ($('ed').open && was !== docked()) $('ed').close();
    draw();
  }
});
/* A note as a Markdown file */
const san = (s) =>
    s
      .replace(/[\\/:*?"<>|#^\[\]\u0000-\u001f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[. ]+|[. ]+$/g, '')
      .slice(0, 90)
      .trim(),
  bare = (f) => f.replace(/\.(md|markdown|txt)$/i, ''),
  hsh = (s) => {
    let a = 0xdeadbeef,
      b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  };
function wantName(n) {
  if (n.lk) {
    if (n.fn) return n.fn;
    const u = new Set(
      N.concat(BIN)
        .filter((o) => o !== n && o.fn)
        .map((o) => bare(o.fn).toLowerCase()),
    );
    let x = 'Locked note',
      i = 2;
    while (u.has(x.toLowerCase())) x = 'Locked note ' + i++;
    return x + '.md';
  }
  if (n.fn && (n.ft === n.t || !n.t)) return bare(n.fn) + '.md';
  const base = san(n.t || name(n).slice(0, 60)) || 'Note',
    used = new Set(N.filter((o) => o !== n && o.fn).map((o) => bare(o.fn).toLowerCase()));
  let x = base,
    i = 2;
  while (used.has(x.toLowerCase())) x = base + ' ' + i++;
  return x + '.md';
}
const yq = (s) => JSON.stringify(s);
function toText(n, fn = wantName(n)) {
  const L = [];
  if (bare(fn) !== n.t) {
    L.push('title: ' + yq(n.t));
    if (fn) L.push('named: ' + yq(bare(fn)));
  }
  if (n.g.length) L.push('tags: [' + n.g.join(', ') + ']');
  L.push('created: ' + iso(made(n)), 'edited: ' + iso(n.at));
  if (n.pin) L.push('pinned: true');
  if (n.img && n.img.n) L.push('photo: ' + yq((n.img.s ? '' : 'Media/') + n.img.n));
  if (n.im && n.im.length)
    L.push('photos: [' + n.im.map((d) => yq((d.s ? '' : 'Media/') + d.n)).join(', ') + ']');
  if (n.lk) L.push('locked: true');
  if (n.audio && n.audio.n) {
    L.push('voice: ' + yq((n.audio.s ? '' : 'Media/') + n.audio.n));
    if (n.sec) L.push('voice_seconds: ' + n.sec);
    if (n.pk) L.push('voice_wave: [' + n.pk.join(', ') + ']');
  }
  if (n.fm) L.push(n.fm);
  return (
    '---\n' +
    L.join('\n') +
    '\n---\n\n' +
    (n.lk
      ? 'This note is locked. Open it in Leaves with your password.\n\n```leaves-lock\n' + n.en + '\n```'
      : n.b.replace(/\s+$/, '')) +
    '\n'
  );
}
const unq = (s) => {
    s = s.trim();
    if (/^".*"$/.test(s))
      try {
        return JSON.parse(s);
      } catch (e) {}
    return s.replace(/^(['"])(.*)\1$/, '$2');
  },
  tagf = (s) =>
    unq(s)
      .replace(/^#/, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\p{L}\p{N}_/-]/gu, '')
      .replace(/\/{2,}/g, '/')
      .replace(/^\/|\/$/g, '');
function fromText(txt, fn) {
  const o = { t: bare(fn), b: '', g: [], fm: '' };
  txt = txt.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const m = txt.match(/^---\n([\s\S]*?)\n?---[ \t]*(?:\n|$)/);
  o.b = (m ? txt.slice(m[0].length) : txt).replace(/^\n+/, '').replace(/\s+$/, '');
  if (!m) return o;
  const keep = [],
    G = [];
  for (const l of m[1].split('\n')) {
    if (/^\s|^- /.test(l) && G.length) G[G.length - 1][2].push(l);
    else {
      const k = l.match(/^([\w -]+):(.*)$/);
      G.push(k ? [k[1].trim().toLowerCase(), k[2].trim(), [], l] : ['', '', [], l]);
    }
  }
  for (const [k, v, more, l] of G) {
    const list = () =>
        (v.startsWith('[')
          ? v
              .slice(1)
              .replace(/\]\s*$/, '')
              .split(',')
          : v
            ? v.split(/[,\s]+/)
            : more.map((x) => x.replace(/^\s*-\s*/, ''))
        )
          .map((x) => x.trim())
          .filter(Boolean),
      T = Date.parse(/^\d{4}-\d\d-\d\d$/.test(unq(v)) ? unq(v) + 'T00:00:00' : unq(v));
    if (k === 'title' && !more.length) o.t = unq(v);
    else if (k === 'named' && !more.length) o.named = unq(v);
    else if (k === 'tags' || k === 'tag') o.g = [...new Set(list().map(tagf).filter(Boolean))];
    else if (k === 'created' && T) o.made = T;
    else if (k === 'edited' && T) o.at = T;
    else if (k === 'pinned') o.pin = /true|yes/i.test(v);
    else if (k === 'photo') o.photo = unq(v);
    else if (k === 'photos') o.photos = list().map(unq).filter(Boolean);
    else if (k === 'locked') o.lk = /true/.test(v) ? 1 : 0;
    else if (k === 'voice') o.voice = unq(v);
    else if (k === 'voice_seconds') o.sec = +v || 0;
    else if (k === 'voice_wave')
      o.pk = list()
        .map(Number)
        .filter((x) => x >= 0 && x <= 1);
    else
      keep.push(
        /^(title|created|edited|photo|voice|voice_seconds|voice_wave|pinned)$/.test(k)
          ? 'original_' + l.trimStart()
          : l,
        ...more,
      );
  }
  // Renamed in Drive since we wrote it: the file name wins
  if (o.named !== undefined && o.named !== bare(fn)) o.t = bare(fn);
  o.fm = keep.join('\n').trim();
  if (o.lk) {
    const m = o.b.match(/```leaves-lock\s+([\w.+\/=-]+)\s+```/);
    if (m) {
      o.en = m[1];
      o.b = '';
      o.t = '';
      o.g = [];
    } else o.lk = 0;
  }
  return o;
}
const sig = (n) => {
    const k = [
        n.t,
        n.b,
        n.at,
        n.made,
        n.pin ? 1 : 0,
        n.g.join(),
        n.fm || '',
        n.img && n.img.n,
        n.audio && n.audio.n,
        n.sec,
        n.pk,
        n.im,
        n.en,
      ],
      o = n._k;
    if (o && k.every((x, i) => x === o[i])) return n._sg;
    n._k = k;
    return (n._sg = hsh(toText(n, '')));
  },
  real = (n) => !!(n.t || n.b.trim() || n.img || n.audio || n.en),
  due = (n) => real(n) && n.sx !== sig(n);
/* Google sign-in. The keys stay on this device. */
const BID = (window.LEAVES || {}).client || '',
  HELP = (window.LEAVES || {}).helper || '',
  cid = () => (SY.auth && SY.auth.cid) || BID,
  canHelp = () => !!HELP && !(SY.auth && SY.auth.cid),
  helped = () => canHelp() && !!(SY.auth && SY.auth.h),
  PATH = location.pathname.replace(/index\.html$/i, ''),
  HOME = location.origin + (/\.github\.io$/.test(location.hostname) ? PATH.toLowerCase() : PATH),
  SCOPE = 'https://www.googleapis.com/auth/drive';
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
/* Bring in notes from a zip or from text files */
async function unzip(blob) {
  const B = new Uint8Array(await blob.arrayBuffer()),
    V = new DataView(B.buffer);
  let e = B.length - 22;
  while (e >= 0 && V.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw Error('zip');
  const out = [],
    D = new TextDecoder();
  let p = V.getUint32(e + 16, true);
  for (let i = V.getUint16(e + 10, true); i--;) {
    if (V.getUint32(p, true) !== 0x02014b50) throw Error('zip');
    const how = V.getUint16(p + 10, true),
      sz = V.getUint32(p + 20, true),
      nl = V.getUint16(p + 28, true),
      at = V.getUint32(p + 42, true),
      nm = D.decode(B.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + V.getUint16(p + 30, true) + V.getUint16(p + 32, true);
    if (nm.endsWith('/') || /(^|\/)(\.|__MACOSX)/.test(nm)) continue;
    const s = at + 30 + V.getUint16(at + 26, true) + V.getUint16(at + 28, true),
      raw = B.subarray(s, s + sz);
    out.push({
      name: nm,
      get: async () =>
        how === 0
          ? new Blob([raw])
          : how === 8
            ? await new Response(
                new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')),
              ).blob()
            : Promise.reject(Error('zip')),
    });
  }
  return out;
}
const MT = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  webm: 'audio/webm',
};
async function bringIn(files) {
  const F = [];
  for (const f of files)
    if (/\.zip$/i.test(f.name)) F.push(...(await unzip(f)));
    else F.push({ name: f.name, get: async () => f, at: f.lastModified });
  const key = (n) => {
      const p = (n.img && n.img.n) || (n.audio && n.audio.n) || '';
      return hsh(
        (n.en || n.b.trim()) +
          '|' +
          (n.b.trim() || p ? '' : n.t) +
          '|' +
          p +
          '|' +
          Math.floor(made(n) / 1000),
      );
    },
    have = new Set(N.map(key)),
    // A file without a date gets today's, so only its words can say whether it's here already
    words8 = (n) => hsh(n.t + '|' + n.b.trim()),
    haveW = new Set(N.filter((n) => !n.lk && n.b.trim()).map(words8)),
    M = new Map();
  let c = 0,
    same = 0;
  for (const x of F) if (MT[x.name.split('.').pop().toLowerCase()]) M.set(x.name.split('/').pop(), x);
  const add = [];
  for (const x of F) {
    if (!/\.(md|markdown|txt)$/i.test(x.name)) continue;
    const fn = x.name.split('/').pop(),
      o = fromText(await (await x.get()).text(), fn),
      T = o.at || o.made || x.at || Date.now(),
      m = {
        id: 'i' + Date.now().toString(36) + (c++).toString(36) + Math.random().toString(36).slice(2, 5),
        t: o.t,
        b: o.b,
        g: o.g,
        fm: o.fm,
        pin: o.pin ? 1 : 0,
        at: T,
        made: Math.min(o.made || T, T),
      };
    for (const [k, p] of [
      ['img', o.photo],
      ['audio', o.voice],
    ])
      if (p) {
        const n = p.split('/').pop(),
          z = M.get(n);
        if (z) {
          const b = await z.get();
          await mPut(n, new Blob([b], { type: MT[n.split('.').pop().toLowerCase()] }));
        }
        m[k] = { n };
      }
    if (o.photos)
      for (const p of o.photos) {
        const n = p.split('/').pop(),
          z = M.get(n);
        if (z) await mPut(n, new Blob([await z.get()], { type: MT[n.split('.').pop().toLowerCase()] }));
        m.im = [...(m.im || []), { n }];
      }
    if (o.lk) {
      m.lk = 1;
      m.en = o.en;
    }
    if (o.sec) m.sec = o.sec;
    if (o.pk && o.pk.length) m.pk = o.pk;
    if (!real(m)) {
      continue;
    }
    const k = key(m);
    if (have.has(k) || (!o.at && !o.made && !m.lk && m.b.trim() && haveW.has(words8(m)))) {
      same++;
      continue;
    }
    have.add(k);
    if (!m.lk) haveW.add(words8(m));
    add.push(m);
  }
  N.push(...add);
  await saveNow();
  draw();
  wantSync(300);
  return { n: add.length, same };
}
/* A list of new tags for many notes, made outside the app. It names each note by its Drive file and holds no text.
   Only tags change. The old ones are kept on this device, so all of it can be put back. */
const isPlan = (f) => /\.json$/i.test(f.name);
async function planRead(f) {
  const o = JSON.parse(await f.text());
  if (o.leaves !== 'tags' || !Array.isArray(o.notes)) throw Error('plan');
  const at = new Map(N.filter((n) => n.f).map((n) => [n.f, n])),
    ok = (g) => Array.isArray(g) && g.every((t) => typeof t === 'string'),
    same = (a, b) => [...a].sort().join() === [...b].sort().join(),
    L = [];
  let own = 0;
  for (const x of o.notes) {
    const [id, was, now] = Array.isArray(x) ? x : [],
      n = at.get(id);
    if (!n || n.lk || !ok(was) || !ok(now)) continue;
    const g = [...new Set(now.map(tagf).filter(Boolean))];
    if (same(n.g, g)) continue;
    // Tags you changed yourself since the list was made stay as they are
    if (!same(n.g, was)) own++;
    else L.push([n, g]);
  }
  return { L, own };
}
async function planGo(L) {
  await kvPut('tagsWas', { at: Date.now(), notes: L.map(([n, g]) => [n.id, n.g, g]) });
  L.forEach(([n, g]) => (n.g = g));
  await saveNow();
  if (cur && $('ed').open) ed();
  draw();
  wantSync(300);
  TWAS = await kvGet('tagsWas');
}
async function planBack() {
  const w = await kvGet('tagsWas');
  if (!w) return;
  const at = new Map(N.map((n) => [n.id, n]));
  let c = 0;
  for (const [id, was, now] of w.notes) {
    const n = at.get(id);
    if (n && !n.lk && n.g.join() === now.join()) {
      n.g = was;
      c++;
    }
  }
  TWAS = null;
  await kvPut('tagsWas', null);
  await saveNow();
  if (cur && $('ed').open) ed();
  draw();
  wantSync(300);
  toast(`${plu(c, 'note')} have their old tags again`);
}
let TWAS = null;
async function planAsk(f) {
  let p;
  try {
    p = await planRead(f);
  } catch (e) {
    toast('That file could not be read. Nothing was changed.');
    return;
  }
  if (!p.L.length) {
    toast('There is nothing to change.');
    return;
  }
  sure(
    `New tags for ${plu(p.L.length, 'note')}?`,
    `Only tags change, never the text.${p.own ? ` ${plu(p.own, 'note')} you changed yourself since then ${p.own === 1 ? 'stays' : 'stay'} as ${p.own === 1 ? 'it is' : 'they are'}.` : ''} You can put the old tags back from this page.`,
    'Change the tags',
    async () => {
      await planGo(p.L);
      if ($('sy').open) syDraw();
      toast(`${plu(p.L.length, 'note')} changed. Keep Leaves open until everything is in Drive.`);
    },
  );
}
/* Bring changes in from Drive */
const isTxt = (f) =>
    /\.(md|markdown|txt)$/i.test(f.name) || /^text\/(plain|markdown|x-markdown)$/.test(f.mimeType),
  isImg = (f) => /^image\/(jpeg|png|webp|gif|avif)$/.test(f.mimeType),
  isAud = (f) =>
    /^audio\//.test(f.mimeType) ||
    (/\.(m4a|mp3|ogg|wav|webm)$/i.test(f.name) && /^(video|audio)\//.test(f.mimeType));
async function listAll() {
  const r0 = await api('files/' + SY.folder.id + '?fields=trashed,name', {}, [404]),
    j0 = r0.status === 404 ? { trashed: true } : await r0.json();
  if (j0.trashed) throw oops('nofold');
  if (j0.name && j0.name !== SY.folder.name) {
    SY.folder.name = j0.name;
    await kvPut('folder', SY.folder);
  }
  const files = [],
    folders = new Set([SY.folder.id]);
  let lay = [SY.folder.id];
  SY.mid = new Map();
  SY.trash = null;
  while (lay.length) {
    const nx = [];
    for (let i = 0; i < lay.length; i += 20) {
      const got = await query(
        '(' +
          lay
            .slice(i, i + 20)
            .map((id) => `'${id}' in parents`)
            .join(' or ') +
          ') and trashed=false',
      );
      for (const f of got) {
        const top = (f.parents || []).includes(SY.folder.id);
        if (f.mimeType === FOLD) {
          if (top && f.name === 'Media') {
            SY.media = f.id;
            nx.push(f.id);
            folders.add(f.id);
          } else if (top && f.name === 'Originals') SY.orig = f.id;
          else if (top && f.name === 'Trash') SY.trash = f.id;
          else if (top && f.name === 'Exports') SY.exps = f.id;
          else if (f.name[0] !== '.') {
            nx.push(f.id);
            folders.add(f.id);
          }
        } else files.push(f);
      }
    }
    lay = nx;
  }
  for (const f of files) if (isImg(f) || isAud(f)) SY.mid.set(f.name, f);
  return { files, folders, tf: SY.trash ? await query(`'${SY.trash}' in parents and trashed=false`) : [] };
}
const body = async (f) =>
    (
      await api(
        f.mimeType === GDOC ? `files/${f.id}/export?mimeType=text/markdown` : `files/${f.id}?alt=media`,
      )
    ).text(),
  mref = (p) => {
    if (!p) return;
    const n = p.split('/').pop(),
      f = SY.mid.get(n);
    return { n, ...(f ? { id: f.id } : {}), ...(/^Media\//.test(p) ? {} : { s: 1 }) };
  };
function take(n, f, txt) {
  const o = fromText(txt, f.name),
    T = Date.parse(f.modifiedTime);
  n.t = o.t;
  n.b = o.b;
  n.g = o.g;
  n.fm = o.fm;
  if (o.lk) {
    n.lk = 1;
    n.en = o.en;
  } else if (n.lk) {
    delete n.lk;
    delete n.en;
  }
  n.pin = o.pin ? 1 : 0;
  const ims = (o.photos || []).map(mref);
  if (JSON.stringify(ims.map((d) => d.n)) !== JSON.stringify((n.im || []).map((d) => d.n)))
    n.im = ims.length ? ims : null;
  n.made = o.made || n.made || Date.parse(f.createdTime);
  n.at = T;
  if (n.made > n.at) n.made = n.at;
  const im = mref(o.photo),
    au = mref(o.voice);
  if (!im || !n.img || im.n !== n.img.n) {
    n.url = null;
    n.img = im || null;
  }
  if (!au || !n.audio || au.n !== n.audio.n) {
    n.aurl = null;
    n.audio = au || null;
  }
  if (o.sec) n.sec = o.sec;
  if (o.pk && o.pk.length) n.pk = o.pk;
  stampN(n, f);
}
function stampN(n, f) {
  QUIET.delete(f.id);
  DONE.delete(f.id);
  if (f.mimeType === GDOC) {
    n.x = 1;
    n.od = f.id;
  } else n.x = 0;
  n.f = f.id;
  n.nf = n.ns = null;
  n.fn = f.name;
  n.ft = n.t;
  n.md5 = f.md5Checksum || '';
  n.rv = f.modifiedTime;
  n.sx = sig(n);
}
const pool = async (L, k, f) => {
  const it = L.values();
  let no = null;
  // After a problem nothing new starts, and it isn't over until everything under way has ended
  await Promise.all(
    Array.from({ length: Math.min(k, L.length) }, async () => {
      for (const x of it) {
        if (no) return;
        try {
          await f(x);
        } catch (e) {
          no = no || { e };
        }
      }
    }),
  );
  if (no) throw no.e;
};
async function pull() {
  const { files, folders, tf } = await listAll(),
    by = new Map(),
    main = new Set(files.map((f) => f.id));
  // Deleted before its upload got an answer, and it did arrive after all: now it can go to Trash
  for (const b of BIN)
    if (!b.f && b.nf && main.has(b.nf)) {
      b.f = b.nf;
      b.nf = b.ns = null;
      b.bs = 0;
    }
  // Put back from Trash on another device
  const nb = BIN.filter((b) => !(b.bs === 1 && !b.kill && main.has(b.f || b.sf) && Date.now() - b.mv > 9e4));
  if (nb.length !== BIN.length) {
    BIN = nb;
    await saveBin();
  }
  const binned = new Set(BIN.concat(N).flatMap((n) => [...(n.bin ? binIds(n) : []), ...(n.of || [])]));
  N.forEach((n) => {
    if (n.f) by.set(n.f, n);
    if (n.nf) by.set(n.nf, n);
    if (n.od) by.set(n.od, n);
  });
  let ch = 0,
    got = 0;
  const here = new Set(files.map((f) => f.id)),
    notes = files.filter(
      (f) =>
        (isTxt(f) || f.mimeType === GDOC) &&
        +(f.size || 0) < 3e6 &&
        f.name[0] !== '.' &&
        !(f.parents || []).includes(SY.media) &&
        !DEL.has(f.id) &&
        !binned.has(f.id) &&
        !(Date.now() - DONE.get(f.id) < 9e4),
    );
  const todo = notes.filter((f) => {
    const n = by.get(f.id);
    if (!n) return true;
    if (n.od === f.id && n.f !== f.id) return false;
    return f.mimeType === GDOC
      ? f.modifiedTime !== n.rv
      : f.md5Checksum !== n.md5 || (n.f === f.id && f.name !== n.fn);
  });
  SY.total = todo.length;
  SY.got = 0;
  SY.t0 = Date.now();
  await pool(todo, 6, async (f) => {
    let txt;
    try {
      txt = await body(f);
    } catch (e) {
      if (e.code === 'gone' || /^http4/.test(e.code)) return;
      throw e;
    }
    SY.got = ++got;
    if (got % 10 === 0) paintSync();
    const n = by.get(f.id) || N.find((x) => x.f === f.id);
    // Our last save got no answer: see whether it covered something
    if (n && typeof n.ck === 'string' && f.mimeType !== GDOC) {
      await unhide(n, f.id, n.ck, f.md5Checksum, f.name);
      n.ck = null;
    }
    if (!n) {
      if (DEL.has(f.id)) return;
      const m = { id: 'd' + f.id, t: '', b: '', g: [], at: 0, made: 0 };
      take(m, f, txt);
      N.push(m);
      ch++;
      if (got % 40 === 0) {
        draw();
        save();
      }
      return;
    }
    if (due(n)) {
      const o = fromText(txt, f.name);
      if (n.t === n.ft && f.name !== n.fn) {
        n.t = o.t;
        n.fn = f.name;
        n.ft = n.t;
      }
      both(n, o, Date.parse(f.modifiedTime));
      n.md5 = f.md5Checksum || '';
      n.rv = f.modifiedTime;
      if (n.x && f.mimeType === GDOC) n.f = f.id;
      ch++;
      return;
    }
    take(n, f, txt);
    ch++;
    if (cur === n) refresh();
  });
  for (const f of notes) {
    const n = by.get(f.id);
    if (n && !n.f && n.nf === f.id) {
      n.f = f.id;
      n.nf = null;
      n.md5 = f.md5Checksum;
      n.fn = f.name;
      n.ft = n.t;
    }
  }
  // Loose photos and recordings dropped in the folder become notes too
  const used = new Set(
    N.concat(BIN)
      .flatMap((n) => meds(n).map((d) => d.n))
      .filter(Boolean),
  );
  for (const f of files)
    if (
      (isImg(f) || isAud(f)) &&
      !(f.parents || []).includes(SY.media) &&
      !used.has(f.name) &&
      !DEL.has(f.id) &&
      !binned.has(f.id) &&
      !(Date.now() - DONE.get(f.id) < 9e4)
    ) {
      const T = Date.parse(f.createdTime),
        m = {
          id: 'p' + f.id,
          t: f.name.replace(/\.\w+$/, ''),
          b: '',
          g: [],
          at: T,
          made: T,
          sf: f.id,
          [isImg(f) ? 'img' : 'audio']: { n: f.name, id: f.id, s: 1 },
        };
      m.sx = sig(m);
      N.push(m);
      ch++;
    }
  // Gone from Drive: check each one before believing it
  const lost = N.filter(
    (n) => ((n.f && !here.has(n.f)) || (!n.f && n.sf && !here.has(n.sf))) && n !== cur && !n.back,
  );
  await pool(lost, 5, async (n) => {
    const id = n.f || n.sf,
      r = await api('files/' + id + '?fields=trashed,parents', {}, [404]);
    let out = r.status === 404;
    if (!out) {
      const j = await r.json();
      out = j.trashed || !(j.parents || []).some((p) => folders.has(p));
    }
    if (!out) return;
    if (n.of && n.of.length) return;
    if (due(n)) {
      n.f = n.nf = n.md5 = null;
      n.sx = '';
      ch++;
      return;
    }
    QUIET.add(id);
    if (r.status !== 404)
      await tx('kv', 'readwrite', (s) => {
        s.put({ ...lite(n), gone: Date.now() }, 'gone:' + n.id);
      });
    N = N.filter((x) => x !== n);
    ch++;
  });
  // The same notes brought in on two devices: once is enough
  const twin = new Map();
  for (const n of N) if (n.f && !n.lk) twin.set(n.t + '\n' + n.b.trim(), n);
  N = N.filter((n) => {
    if (n.id[0] !== 'i' || n.f || n.nf || n === cur || n.lk || meds(n).length || !n.b.trim()) return true;
    const o = twin.get(n.t + '\n' + n.b.trim());
    if (!o || !n.g.every((t) => o.g.includes(t))) return true;
    ch++;
    return false;
  });
  await binPull(tf);
  for (const n of N)
    for (const k of ['img', 'audio'])
      if (n[k] && !(n[k] instanceof Blob) && !n[k].id) {
        const f = SY.mid.get(n[k].n);
        if (f) n[k] = { ...n[k], id: f.id };
      }
  for (const n of N)
    if (n.im && n.im.some((d) => !d.id && SY.mid.has(d.n)))
      n.im = n.im.map((d) => (d.id || !SY.mid.has(d.n) ? d : { ...d, id: SY.mid.get(d.n).id }));
  const c0 = N.length;
  tidy();
  if (ch || N.length !== c0) {
    await saveNow();
    draw();
  }
}
const refresh = () => {
  if (!cur) return;
  for (const [id, v] of [
    ['et', cur.t],
    ['ex', cur.b],
    ['zn', cur.t],
    ['zt', cur.b],
  ]) {
    const x = $(id);
    // A replay shows a part of the note on purpose
    if (Z.play && id[0] === 'z') continue;
    if (x.value !== v) {
      const a = x.selectionStart,
        b = x.selectionEnd;
      x.value = v;
      if (document.activeElement === x) x.setSelectionRange(Math.min(a, v.length), Math.min(b, v.length));
    }
  }
  if ($('ed').open) ed(true);
};
/* Send changes to Drive */
async function sendMedia(n) {
  for (const k of ['img', 'audio']) {
    const d = n[k];
    if (!d || d instanceof Blob || d.id) continue;
    const f = (SY.mid || new Map()).get(d.n);
    if (f) {
      n[k] = { ...d, id: f.id };
      continue;
    }
    const b = await mGet(d.n);
    if (!b) continue;
    const j = await mkfile(
      { name: d.n, parents: [await sub('Media')] },
      b,
      b.type.split(';')[0] || 'application/octet-stream',
    );
    if (SY.mid) SY.mid.set(j.name, j);
    if (n[k] && n[k].n === d.n) n[k] = { ...n[k], id: j.id };
  }
  for (const d of n.im || []) {
    if (d.id) continue;
    const f = (SY.mid || new Map()).get(d.n);
    let id = f && f.id;
    if (!id) {
      const b = await mGet(d.n);
      if (!b) continue;
      const j = await mkfile(
        { name: d.n, parents: [await sub('Media')] },
        b,
        b.type.split(';')[0] || 'image/jpeg',
      );
      if (SY.mid) SY.mid.set(j.name, j);
      id = j.id;
    }
    n.im = (n.im || []).map((x) => (x.n === d.n ? { ...x, id } : x));
  }
}
// Did our save cover a change made at the very same moment? Drive still has it, so bring it back as its own note.
const copyOf = (n, o, T) => {
  N.push({
    id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
    t: (o.t || name(n)) + ' (other version)',
    b: o.b,
    g: [...o.g],
    at: T,
    made: o.made || T,
  });
  SY.two = (SY.two || 0) + 1;
};
const both = (n, o, T) => {
  if (n.lk || o.lk) {
    if (o.en !== n.en)
      N.push({
        id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
        t: o.lk ? '' : (o.t || 'Note') + ' (other version)',
        b: o.b,
        g: [...o.g],
        ...(o.lk ? { lk: 1, en: o.en } : {}),
        at: T,
        made: o.made || T,
      });
    return;
  }
  const a = n.b.trim(),
    b = o.b.trim();
  if (a.includes(b)) return;
  if (b.includes(a)) {
    n.b = o.b;
    if (cur === n) refresh();
    return;
  }
  if (N.some((x) => x !== n && x.b.trim() === b)) return;
  copyOf(n, o, T);
};
// Two devices can make the same safety copy. Keep one.
const tidy = () => {
  const m = new Map(
    N.filter((n) => !/\(other version\)/.test(n.t) && n.f && !due(n) && n.b.trim()).map((n) => [
      n.b.trim(),
      { f: '' },
    ]),
  );
  for (const n of N)
    if (/\(other version\)/.test(n.t) && n.f && !due(n) && n !== cur && !n.img && !n.audio) {
      const k = n.b.trim(),
        o = m.get(k);
      if (!o) m.set(k, n);
      else {
        const x = o.f < n.f ? n : o;
        m.set(k, x === n ? o : n);
        N = N.filter((y) => y !== x);
      }
    }
};
async function unhide(n, id, base, mine, fname) {
  const v =
    (
      await (
        await api(`files/${id}/revisions?pageSize=1000&fields=revisions(id,md5Checksum,modifiedTime)`)
      ).json()
    ).revisions || [];
  let e = v.length - 1;
  while (e >= 0 && v[e].md5Checksum === mine) e--;
  const F = [];
  for (; e >= 0 && v[e].md5Checksum !== base; e--) F.push(v[e]);
  if (e < 0) F.length = Math.min(F.length, 3);
  for (const w of F) {
    const o = fromText(await (await api(`files/${id}/revisions/${w.id}?alt=media`)).text(), fname);
    both(n, o, Date.parse(w.modifiedTime) || Date.now());
    await saveNow();
    draw();
  }
}
async function sendNote(n) {
  await adopt(n);
  await sendMedia(n);
  const fn = wantName(n),
    txt = toText(n, fn),
    sx = sig(n),
    t = n.t,
    mt = new Date(n.at).toISOString(),
    blob = new Blob([txt]),
    done = (f) => {
      n.f = f.id;
      n.nf = n.ns = null;
      n.fn = f.name;
      n.ft = t;
      n.md5 = f.md5Checksum;
      n.rv = f.modifiedTime;
      n.sx = sx;
    };
  if (n.f && !n.x) {
    const r = await api(`files/${n.f}?fields=${FIE}`, {}, [404]),
      f = r.status === 404 ? null : await r.json();
    if (f && !f.trashed) {
      if (f.md5Checksum !== n.md5) {
        SY.again = true;
        return;
      }
      await pinOld(n, f);
      const base = n.md5,
        id = n.f;
      n.ck = base || '';
      await saveNow();
      const x = await (
        await api(`files/${id}?uploadType=multipart&fields=${FIE}`, {
          method: 'PATCH',
          ...multi({ name: fn, mimeType: 'text/markdown', modifiedTime: mt }, blob, 'text/markdown'),
        })
      ).json();
      done(x);
      await unhide(n, id, base, x.md5Checksum, f.name);
      n.ck = null;
      return;
    }
    n.f = n.nf = null;
  }
  // What earlier tries sent, in case one of them did arrive
  const was = n.ns || [];
  if (!n.nf) n.nf = await newId();
  if (!was.includes(sx)) n.ns = [...was, sx];
  // A note in Trash is stored apart. Without its new id there, closing the app now would leave a stray copy in Drive.
  if (n.bin) await saveBin();
  await saveNow();
  const meta = {
      id: n.nf,
      name: fn,
      parents: [SY.folder.id],
      mimeType: 'text/markdown',
      modifiedTime: mt,
      createdTime: new Date(Math.min(made(n), n.at)).toISOString(),
    },
    r = await api(
      'files?uploadType=multipart&fields=' + FIE,
      { method: 'POST', ...multi(meta, blob, 'text/markdown') },
      [409],
    );
  if (r.status === 409 && !n.x) {
    // An earlier try did reach Drive, but its answer got lost. The first version there is what we sent,
    // so anything after it is someone else's and must not be covered.
    const id = n.nf,
      g = await api(`files/${id}?fields=${FIE}`, {}, [404]),
      f = g.status === 404 ? { trashed: true } : await g.json();
    if (f.trashed) {
      n.nf = n.ns = null;
      if (was.includes(sx)) {
        // It arrived, and then it was deleted in Drive. The next look at Drive takes it off this device too.
        n.f = id;
        n.sx = sx;
        SY.again = true;
        await saveNow();
        return;
      }
      // Changed here since then, so it goes up as a new file
      return sendNote(n);
    }
    const v = (await (await api(`files/${id}/revisions?pageSize=1000&fields=revisions(id,md5Checksum)`)).json())
        .revisions;
    n.f = id;
    n.nf = n.ns = null;
    n.fn = f.name;
    if (f.name === fn) n.ft = t;
    n.md5 = v && v.length ? v[0].md5Checksum : f.md5Checksum;
    n.rv = f.modifiedTime;
    await saveNow();
    return sendNote(n);
  }
  if (r.status === 409) {
    const id = n.nf,
      { id: _, parents: __, createdTime: ___, ...m } = meta;
    done(
      await (
        await api(`files/${id}?uploadType=multipart&fields=${FIE}`, {
          method: 'PATCH',
          ...multi(m, blob, 'text/markdown'),
        })
      ).json(),
    );
  } else done(await r.json());
  if (n.x) {
    const o = n.od;
    n.x = 0;
    await saveNow();
    const f = await (await api('files/' + o + '?fields=parents')).json();
    await api(
      `files/${o}?addParents=${await sub('Originals')}&removeParents=${(f.parents || []).join(',')}`,
      { method: 'PATCH' },
    );
    n.od = null;
  }
  n.sf = null;
}
// Many new notes at once (an import): plain text ones go out six at a time, with their names and ids settled first
async function pushMany() {
  const L = N.filter((n) => due(n) && !n.f && !n.x && !n.img && !n.audio && !n.lk);
  if (L.length < 30) return;
  const used = new Set(N.filter((o) => o.fn).map((o) => bare(o.fn).toLowerCase()));
  let stop = null;
  for (let i = 0; i < L.length && !stop; i += 60) {
    const P = L.slice(i, i + 60).filter((n) => N.includes(n) && due(n) && !n.f && n !== cur);
    for (const n of P) {
      if (!n.nf) n.nf = await newId();
      const base = san(n.t || name(n).slice(0, 60)) || 'Note';
      let x = base,
        k = 2;
      while (used.has(x.toLowerCase())) x = base + ' ' + k++;
      used.add(x.toLowerCase());
      n._fn = x + '.md';
      if (!(n.ns || []).includes(sig(n))) n.ns = [...(n.ns || []), sig(n)];
    }
    await saveNow();
    await pool(P, 6, async (n) => {
      if (stop) return;
      const fn = n._fn,
        txt = toText(n, fn),
        sx = sig(n),
        t = n.t,
        meta = {
          id: n.nf,
          name: fn,
          parents: [SY.folder.id],
          mimeType: 'text/markdown',
          modifiedTime: new Date(n.at).toISOString(),
          createdTime: new Date(Math.min(made(n), n.at)).toISOString(),
        };
      try {
        const r = await api(
          'files?uploadType=multipart&fields=' + FIE,
          { method: 'POST', ...multi(meta, new Blob([txt]), 'text/markdown') },
          [409],
        );
        if (r.status === 409) return;
        const f = await r.json();
        n.f = f.id;
        n.nf = n.ns = null;
        n.fn = f.name;
        n.ft = t;
        n.md5 = f.md5Checksum;
        n.rv = f.modifiedTime;
        n.sx = sx;
        SY.up.n++;
      } catch (e) {
        if (HALT.includes(e.code)) stop = e;
        else n._e = e.message;
      }
    });
    await saveNow();
    paintSync();
  }
  if (stop) throw stop;
}
const HALT = ['stop', 'net', 'auth', 'secret', 'help', 'full', 'off'];
async function sendOne(n) {
  if (!N.includes(n) || SY.up.bad.has(n)) return;
  try {
    SY.up.now.add(n);
    await sendNote(n);
    if (!due(n)) SY.up.n++;
  } catch (e) {
    if (HALT.includes(e.code)) throw e;
    SY.bad++;
    SY.up.bad.add(n);
    n._e = e.message;
  } finally {
    SY.up.now.delete(n);
  }
  paintSync();
}
// Many changed notes at once (new tags, say): five at a time. Only notes that keep their file and its name, with nothing else to send.
const MANY = 30;
async function pushChanged() {
  const ok = (n) =>
      n !== cur &&
      due(n) &&
      n.f &&
      !n.x &&
      !n.lk &&
      wantName(n) === n.fn &&
      [n.img, n.audio, ...(n.im || [])].every((d) => !d || d.id),
    L = N.filter(ok);
  if (L.length < MANY) return;
  let stop = null;
  await pool(L, 5, async (n) => {
    if (stop || !ok(n)) return;
    try {
      await sendOne(n);
    } catch (e) {
      stop = e;
    }
  });
  if (stop) throw stop;
}
async function push() {
  SY.bad = 0;
  SY.up = { n: 0, t: Date.now(), now: new Set(), bad: new Set() };
  SY.many = N.filter(due).length > 30;
  await pushMany();
  await pushChanged();
  for (const n of N.filter(due)) await sendOne(n);
  let d = 0;
  for (const [f, o] of DEL) {
    if (Date.now() - o.t < 6500) {
      SY.again = true;
      continue;
    }
    for (const id of [f, ...o.m.filter((m) => !N.some((n) => meds(n).some((d) => d.id === m)))])
      await api(
        'files/' + id,
        { method: 'PATCH', body: '{"trashed":true}', headers: { 'Content-Type': 'application/json' } },
        [404, 403],
      );
    DEL.delete(f);
    DONE.set(f, Date.now());
    SY.up.n++;
    d++;
  }
  if (d) await kvPut('del', [...DEL]);
  await binPush();
  await dropOld();
  await saveNow();
}
/* Themes follow the person too */
const SETF = 'Leaves settings.json',
  setNow = () => JSON.stringify({ look: Look.S, lamp: lp, quiet: MI });
async function settings() {
  const f = (await query(`'${SY.folder.id}' in parents and trashed=false and name='${SETF}'`))[0],
    s = (await kvGet('set')) || {},
    mine = setNow();
  if (f && f.md5Checksum !== s.md5 && (!s.md5 || hsh(mine) === s.h)) {
    try {
      const o = await (await api(`files/${f.id}?alt=media`)).json();
      if (o.look && Array.isArray(o.look.mine)) {
        for (const k of ['mode', 'theme', 'font', 'mine']) if (o.look[k] !== undefined) Look.S[k] = o.look[k];
        Look.set({});
      }
      if (o.lamp) {
        lp = { ...lp, ...o.lamp };
        ls('leaves-lamp', JSON.stringify(lp));
        lamp();
      }
      if (Array.isArray(o.quiet)) {
        MI = o.quiet;
        ls('leaves-mapoff', JSON.stringify(MI));
      }
    } catch (e) {
      if (e.code) throw e;
    }
    await kvPut('set', { md5: f.md5Checksum, h: hsh(setNow()) });
    return;
  }
  if (f && hsh(mine) === s.h) return;
  const r = f
    ? await (
        await api(`files/${f.id}?uploadType=multipart&fields=${FIE}`, {
          method: 'PATCH',
          ...multi({}, new Blob([mine]), 'application/json'),
        })
      ).json()
    : await mkfile({ name: SETF, parents: [SY.folder.id] }, new Blob([mine]), 'application/json');
  await kvPut('set', { md5: r.md5Checksum, h: hsh(mine) });
}
let wst = 0;
const wantSync = (t = 2500) => {
  if (!SY.folder) return;
  clearTimeout(wst);
  wst = setTimeout(() => sync(false), t);
  paintSync();
};
async function sync(all = true) {
  if (!SY.folder) return paintSync();
  if (SY.run) {
    SY.again = true;
    return;
  }
  if (!navigator.onLine) return paintSync();
  const go = async () => {
    if (SY.run) return;
    SY.run = true;
    SY.again = false;
    SY.two = 0;
    paintSync();
    try {
      if (dirty) await saveNow();
      if (!SY.met) {
        SY.met = 1;
        await nap(120);
      }
      await catchUp();
      await token();
      if (SY.auth.ask) await whoAmI();
      if (all || !SY.mid) await pull();
      if (KEYS.length && !(await kvGet('lockM'))) await lockSync();
      await push();
      if (all || CDY) await colSync();
      if (all) {
        await lockSync();
        await settings();
      }
      SY.err = '';
      SY.last = Date.now();
      SY.first = false;
      kvPut('last', SY.last);
      if (SY.two)
        toast(
          SY.two === 1
            ? 'A note was changed in two places. Both versions are kept.'
            : 'Some notes were changed in two places. Both versions are kept.',
        );
    } catch (e) {
      SY.err = e.code === 'stop' ? '' : e.code || 'bug';
      SY.msg = e.message;
    } finally {
      SY.run = false;
      SY.total = 0;
      SY.up = null;
      paintSync();
      if ($('ed').open && cur && !write) ed(true);
      if (SY.again && !SY.err) {
        clearTimeout(wst);
        wst = setTimeout(() => sync(true), 3000);
      }
    }
  };
  if (navigator.locks) await navigator.locks.request('leaves-sync', { ifAvailable: true }, (l) => l && go());
  else await go();
}
// End a running sync at the next safe point. What it didn't get to stays marked, so nothing is lost.
// A request that hangs is cut off after three seconds, which is the same as losing the connection for a moment.
function halt() {
  SY.stop = true;
  setTimeout(() => SY.stop && LIVE.forEach((a) => a.abort()), 3000);
}
async function pause() {
  halt();
  while (SY.run) await nap(40);
  SY.stop = false;
  clearTimeout(wst);
}
setInterval(() => {
  if (!document.hidden && SY.folder && !SY.run && !['auth', 'secret', 'other'].includes(SY.err)) sync();
}, 30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sync();
});
addEventListener('online', () => sync());
/* Trash. A deleted note waits here for 30 days: on this device, and in a folder called Trash inside the notes folder. */
let BIN = [];
const MON = 30 * D,
  TKEY = 'leavesDeleted',
  STOPS = ['stop', 'net', 'auth', 'secret', 'help', 'full', 'off'];
const binIds = (b) => [b.f, b.sf, b.nf, b.od, ...(b.of || [])].filter(Boolean),
  daysLeft = (b) => Math.max(0, Math.ceil((b.bin + MON - Date.now()) / D)),
  shown = () => BIN.filter((b) => !b.kill);
const saveBin = async () => {
    await kvPut('bin', BIN.map(lite));
    chan && chan.postMessage({ bin: 1 });
  },
  loadBin = async () => {
    const a = (await kvGet('bin')) || [],
      old = new Map(BIN.map((b) => [b.id, b]));
    BIN = a
      .filter((b) => !N.some((n) => n.id === b.id))
      .map((b) => {
        const o = old.get(b.id);
        return o ? Object.assign(o, b) : b;
      });
  };
async function toBin(L, say = true) {
  L = L.filter((n) => N.includes(n));
  if (!L.length) return;
  const t = Date.now(),
    S = new Set(L);
  for (const n of L) {
    // Also when it was only just restored: that may be on its way to Drive right now
    n.bs = 0;
    n.bin = t;
    delete n.back;
    delete n.kill;
  }
  BIN.push(...L);
  N = N.filter((n) => !S.has(n));
  if (cur && S.has(cur)) {
    cur = null;
    undock();
    $('ed').close();
  }
  selEnd();
  draw();
  if (say) toast(L.length === 1 ? 'Moved to Trash' : `${L.length} notes moved to Trash`, () => fromBin(L));
  for (const n of L) if (n.img instanceof Blob || n.audio instanceof Blob) await adopt(n).catch(() => {});
  // Into Trash and out of the notes in one go, so closing the app now can't bring them back
  await sv;
  await tx(['notes', 'kv'], 'readwrite', (s, k) => {
    k.put(BIN.map(lite), 'bin');
    L.forEach((n) => s.delete(n.id));
  }).catch(() => {});
  await saveBin();
  await saveNow();
  wantSync();
}
async function fromBin(L) {
  L = L.filter((b) => BIN.includes(b));
  if (!L.length) return;
  const S = new Set(L);
  BIN = BIN.filter((b) => !S.has(b));
  for (const n of L) {
    delete n.bin;
    delete n.bs;
    delete n.kill;
    delete n.mv;
    if (n.f || n.sf) n.back = 1;
    // Its file is no longer in Drive, so it has to go up again
    else n.sx = '';
    N.push(n);
  }
  selEnd();
  LV++;
  draw();
  await saveNow();
  await saveBin();
  wantSync();
}
async function wipeBin(L) {
  for (const b of L) b.kill = 1;
  if (!SY.folder) BIN = BIN.filter((b) => !b.kill);
  selEnd();
  draw();
  await saveBin();
  wantSync(300);
}
// Move one file, whatever folder it is in now. False when Drive no longer has it.
async function moveTo(id, to, del, mt) {
  const r = await api('files/' + id + '?fields=parents,trashed', {}, [404]);
  if (r.status === 404) return false;
  const j = await r.json();
  if (j.trashed) return false;
  const ps = j.parents || [],
    rm = ps.filter((p) => p !== to);
  await api(
    `files/${id}?fields=id${ps.includes(to) ? '' : '&addParents=' + to}${rm.length ? '&removeParents=' + rm.join(',') : ''}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        properties: { [TKEY]: del ? String(del) : null },
        ...(mt ? { modifiedTime: mt } : {}),
      }),
      headers: { 'Content-Type': 'application/json' },
    },
  );
  return true;
}
async function binPush() {
  const bad = (e) => {
      if (STOPS.includes(e.code)) throw e;
      SY.bad++;
    },
    mt = (n) => n.rv || new Date(n.at).toISOString();
  let ch = 0,
    k = 0;
  // Saved along the way, so closing the app halfway doesn't start it all over
  const step = async () => {
    ch = 1;
    SY.up.n++;
    if (++k % 5 === 0) paintSync();
    if (k % 25 === 0) await saveBin();
  };
  const old = Date.now() - MON;
  for (const b of BIN)
    if (!b.kill && b.bin < old) {
      b.kill = 1;
      ch = 1;
    }
  await pool(
    N.filter((n) => n.back),
    6,
    async (n) => {
      try {
        if (!(await moveTo(n.f || n.sf, SY.folder.id, 0, mt(n)))) {
          n.f = n.nf = n.md5 = n.sf = null;
          n.sx = '';
        }
        delete n.back;
        await step();
      } catch (e) {
        bad(e);
      }
    },
  );
  const T = BIN.filter((b) => !b.bs && !b.kill);
  if (T.length) {
    const to = T.some((b) => b.f || b.sf || b.nf) && (await sub('Trash')),
      last = (b) => b.f && due(b) && !b.x,
      small = (b) => [b.img, b.audio, ...(b.im || [])].every((d) => !d || d.id),
      send = async (b) => {
        if (!BIN.includes(b)) return;
        try {
          await sendNote(b);
        } catch (e) {
          bad(e);
        }
      };
    // Changed just before it was deleted: Trash gets the last words
    await pool(
      T.filter((b) => last(b) && small(b)),
      5,
      send,
    );
    for (const b of T) if (last(b) && !small(b)) await send(b);
    await pool(T, 6, async (b) => {
      if (!BIN.includes(b)) return;
      try {
        // One that never reached Drive isn't sent there just to be deleted. It waits in Trash on this device.
        const id = b.f || b.sf || b.nf,
          ok = id && (await moveTo(id, to, b.bin, mt(b)));
        if (!BIN.includes(b)) return;
        if (!ok) b.f = b.sf = null;
        else if (id === b.nf) {
          b.f = id;
          b.nf = b.ns = null;
        }
        b.bs = 1;
        b.mv = Date.now();
        await step();
      } catch (e) {
        bad(e);
      }
    });
  }
  await pool(
    BIN.filter((b) => b.kill),
    6,
    async (b) => {
      try {
        const M = meds(b)
          .filter(
            (x) =>
              x.id && !N.concat(BIN.filter((o) => o !== b)).some((n) => meds(n).some((d) => d.id === x.id)),
          )
          .map((x) => x.id);
        for (const id of new Set([...binIds(b), ...M]))
          await api(
            'files/' + id,
            { method: 'PATCH', body: '{"trashed":true}', headers: { 'Content-Type': 'application/json' } },
            [404, 403],
          );
        binIds(b).forEach((id) => DONE.set(id, Date.now()));
        BIN = BIN.filter((x) => x !== b);
        await step();
      } catch (e) {
        bad(e);
      }
    },
  );
  if (ch) {
    await saveBin();
    if (view === 'trash') draw();
  }
}
// What other devices put in or took out of Trash
async function binPull(tf) {
  const here = new Set(tf.map((f) => f.id)),
    mine = new Set(BIN.flatMap(binIds)),
    inN = new Set(N.flatMap((n) => [n.f, n.sf].filter(Boolean)));
  let ch = 0;
  const keep = BIN.filter(
    (b) =>
      b.bs !== 1 ||
      b.kill ||
      (!(b.f || b.sf) && Date.now() - b.bin < MON) ||
      here.has(b.f || b.sf) ||
      Date.now() - b.mv < 9e4,
  );
  if (keep.length !== BIN.length) {
    BIN = keep;
    ch = 1;
  }
  await pool(
    tf.filter(
      (f) =>
        !mine.has(f.id) &&
        !inN.has(f.id) &&
        !DONE.has(f.id) &&
        f.name[0] !== '.' &&
        (isTxt(f) || f.mimeType === GDOC || isImg(f) || isAud(f)),
    ),
    6,
    async (f) => {
      let at = +(f.properties || {})[TKEY];
      if (!at) {
        at = Date.now();
        await moveTo(f.id, SY.trash, at, f.modifiedTime);
      }
      const T = Date.parse(f.createdTime);
      let m = { id: 'd' + f.id, t: '', b: '', g: [], at: 0, made: 0 };
      if (isTxt(f) || f.mimeType === GDOC) {
        let txt;
        try {
          txt = await body(f);
        } catch (e) {
          if (STOPS.includes(e.code)) throw e;
          return;
        }
        take(m, f, txt);
      } else {
        m = {
          ...m,
          t: f.name.replace(/\.\w+$/, ''),
          at: T,
          made: T,
          sf: f.id,
          [isImg(f) ? 'img' : 'audio']: { n: f.name, id: f.id, s: 1 },
        };
        m.sx = sig(m);
      }
      m.bin = at;
      m.bs = 1;
      m.mv = 0;
      if (!BIN.some((b) => binIds(b).includes(f.id))) {
        BIN.push(m);
        ch = 1;
      }
    },
  );
  if (ch) {
    await saveBin();
    if (view === 'trash') draw();
    else chrome();
  }
}
/* The Trash page */
const binHits = () => {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean);
    return shown()
      .filter((n) => w.every((x) => (n.t + ' ' + n.b).toLowerCase().includes(x)))
      .sort((a, b) => b.bin - a.bin);
  },
  gone = (b) =>
    `${ago(b.bin) === 'now' ? 'Deleted just now' : 'Deleted ' + ago(b.bin) + (/^\d+ (min|h|day)/.test(ago(b.bin)) ? ' ago' : '')}, ${daysLeft(b)} ${daysLeft(b) === 1 ? 'day' : 'days'} left`;
function trash() {
  const L = binHits(),
    a = shown().length;
  $('v').innerHTML =
    `<div class="trh"><h2>Trash</h2>${a ? '<button class="b" data-a="empty">Empty Trash</button>' : ''}<p>Notes stay here for 30 days, then they are deleted.</p></div>` +
    (L.length
      ? '<div class="wall" id="w4"></div>'
      : `<div class="none">${a ? 'No notes match.' : 'Trash is empty.'}</div>`);
  if (L.length) wall($('w4'), L);
}
let bv = null;
function binOpen(id) {
  const n = (bv = BIN.find((b) => b.id === id));
  if (!n) return;
  $('bvb').innerHTML =
    `<p class="smp">${esc(gone(n))}</p>${n.t ? `<h2 dir="auto">${esc(n.t)}</h2>` : ''}${shots(n)
      .map((d) => `<img src="${esc(d instanceof Blob ? pic(n) : picOf(n, d))}" alt="">`)
      .join(
        '',
      )}${n.audio ? `<audio controls src="${esc(snd(n))}"></audio>` : ''}<div class="md" dir="auto">${n.lk ? '<p>This note is locked. Restore it to open it.</p>' : md(n.b)}</div>`;
  $('bv').showModal();
  $('bvb').scrollTop = 0;
}
let cfy = null;
function sure(h, p, b, f) {
  $('cfh').textContent = h;
  $('cfp').textContent = p;
  $('cfb').textContent = b;
  cfy = f;
  $('cf').showModal();
  $('cfn').focus();
}
const forGood = (L) =>
  L.length &&
  sure(
    L.length === 1 ? 'Delete this note for good?' : `Delete ${L.length} notes for good?`,
    SY.folder
      ? 'You can no longer restore them in Leaves. Google Drive keeps the files in its own trash for up to 30 more days.'
      : 'This can not be undone.',
    'Delete for good',
    () => {
      if ($('bv').open) $('bv').close();
      wipeBin(L);
    },
  );
$('cf').addEventListener('click', (e) => {
  e.stopPropagation();
  if (e.target === $('cf') || e.target.closest('#cfn')) $('cf').close();
  else if (e.target.closest('#cfb')) {
    $('cf').close();
    cfy && cfy();
    cfy = null;
  }
});
$('bv').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('bv') || (b && b.id === 'bvx')) $('bv').close();
  else if (b && b.id === 'bvr') {
    $('bv').close();
    fromBin([bv]);
    toast('Restored');
  } else if (b && b.id === 'bvd') forGood([bv]);
});
Object.assign(A, {
  trash: () => {
    selEnd();
    view === 'trash' ? draw() : go('trash');
  },
  empty: () => forGood(shown()),
  del: () => toBin([cur]),
});
/* Choosing several notes: holdT one on a phone, or use the circle on its corner with a mouse */
const SEL = new Set();
let selAt = '',
  quietUp = 0;
const slc = (n) => (SEL.has(n.id) ? ' pkd' : ''),
  tickIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.500 12.500 3.700 3.700 7.500-8"/></svg>';
const picked = () => {
    const P = view === 'trash' ? BIN : N,
      m = new Map(P.map((n) => [n.id, n]));
    return [...SEL].map((i) => m.get(i)).filter(Boolean);
  },
  onPage = () =>
    view === 'trash' ? binHits() : hits().filter((n) => view !== 'index' || !gf || kind(n) === gf);
function selPaint() {
  const n = SEL.size,
    b = $('sbar');
  document.body.classList.toggle('sel8', !!n);
  document.querySelectorAll('#v [data-n]').forEach((e) => {
    const o = SEL.has(e.dataset.n);
    e.classList.toggle('pkd', o);
    if (n) e.setAttribute('aria-pressed', o);
    else e.removeAttribute('aria-pressed');
  });
  if (!n) {
    b.hidden = true;
    return;
  }
  const all = onPage(),
    full = all.length && all.every((x) => SEL.has(x.id)),
    T = (k, i, l, x = '') => `<button data-sb="${k}" ${x}>${i}<span>${l}</span></button>`,
    P = picked(),
    pins = P.every((x) => x.pin);
  b.innerHTML = `<button class="ic" data-sb="x" aria-label="Stop selecting">${ico('cross')}</button><strong aria-live="polite">${n} selected</strong><div>${T('all', XI.all, full ? 'None' : 'All')}${view === 'trash' ? T('back', XI.back, 'Restore') + T('kill', ico('bin'), 'Delete') : T('pin', ico('pin'), pins ? 'Unpin' : 'Pin') + T('tag', XI.tag, 'Tag') + T('col', XI.col, 'Collect') + T('out', XI.out, 'Export') + T('del', ico('bin'), 'Delete')}</div>`;
  b.hidden = false;
}
const selEnd = () => {
    if (SEL.size) {
      SEL.clear();
      selPaint();
    }
    selAt = '';
  },
  selTog = (id, on) => {
    (on === undefined ? !SEL.has(id) : on) ? SEL.add(id) : SEL.delete(id);
    selAt = id;
  };
const XI = Object.fromEntries(
  Object.entries({
    plus: '<path d="M12 5v14M5 12h14"/>',
    next: '<path d="M4 12a8 8 0 0 1 14-5.300M20 4v4.500h-4.500M20 12a8 8 0 0 1-14 5.300M4 20v-4.500h4.500"/>',
    col: '<path d="M4 5h9M4 10h9M4 15h5M17 11v8M13 15h8"/>',
    all: '<circle cx="12" cy="12" r="9"/><path d="m8 12.500 2.700 2.700L16 9.500"/>',
    tag: '<path d="M3 12V4.500A1.500 1.500 0 0 1 4.500 3H12l9 9-9 9zM7.500 7.500h.01"/>',
    out: '<path d="M12 15V4M7.500 8 12 3.500 16.500 8M5 13v5.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V13"/>',
    back: '<path d="M4 9h10a5.500 5.500 0 0 1 0 11H8M8 5 4 9l4 4"/>',
    gdoc: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>',
    word: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 12l1.300 5L12 13l1.700 4 1.300-5"/>',
    pdf: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M12.500 11v6M10 14.700l2.500 2.500 2.500-2.500"/>',
    print: '<path d="M7 9V3h10v6M7 17H4v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6h-3M7 14h10v7H7z"/>',
    zip: '<path d="M4 4h16v5H4zM5.500 9v11h13V9M10 13h4"/>',
  }).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]),
);
document.addEventListener(
  'click',
  (e) => {
    const c = e.target.closest && e.target.closest('#v [data-n]');
    if (!c) return;
    const id = c.dataset.n,
      stop = () => {
        e.preventDefault();
        e.stopPropagation();
      };
    if (quietUp) {
      quietUp = 0;
      stop();
      return;
    }
    if (c.closest('#ms')) return;
    const tk = e.target.closest('.tk');
    if (e.shiftKey && SEL.size) {
      stop();
      const E = [...document.querySelectorAll('#v [data-n]')].map((x) => x.dataset.n),
        O = onPage().map((n) => n.id),
        L = O.includes(selAt) && O.includes(id) ? O : E,
        a = L.indexOf(selAt),
        b = L.indexOf(id);
      if (a < 0) selTog(id, true);
      else for (let i = Math.min(a, b); i <= Math.max(a, b); i++) SEL.add(L[i]);
      selAt = id;
      selPaint();
      return;
    }
    if (tk || SEL.size || e.ctrlKey || e.metaKey) {
      stop();
      selTog(id);
      selPaint();
      return;
    }
    if (view === 'trash') {
      stop();
      binOpen(id);
    }
  },
  true,
);
let holdT = 0,
  hx = 0,
  hy = 0;
const letGo = () => {
  clearTimeout(holdT);
  holdT = 0;
};
document.addEventListener(
  'pointerdown',
  (e) => {
    quietUp = 0;
    letGo();
    if (e.pointerType === 'mouse') return;
    const c = e.target.closest && e.target.closest('#v [data-n]');
    if (!c || c.closest('#ms')) return;
    hx = e.clientX;
    hy = e.clientY;
    holdT = setTimeout(() => {
      holdT = 0;
      quietUp = 1;
      selTog(c.dataset.n);
      selPaint();
      try {
        navigator.vibrate && navigator.vibrate(12);
      } catch (x) {}
    }, 430);
  },
  { passive: true },
);
document.addEventListener(
  'pointermove',
  (e) => {
    if (holdT && Math.hypot(e.clientX - hx, e.clientY - hy) > 10) letGo();
  },
  { passive: true },
);
for (const k of ['pointerup', 'pointercancel'])
  document.addEventListener(
    k,
    () => {
      letGo();
      if (quietUp) setTimeout(() => (quietUp = 0), 350);
    },
    { passive: true },
  );
addEventListener('scroll', letGo, { passive: true });
document.addEventListener('contextmenu', (e) => {
  const c = e.target.closest && e.target.closest('#v [data-n]');
  if (c && (holdT || quietUp || matchMedia('(pointer:coarse)').matches)) e.preventDefault();
});
document.addEventListener(
  'keydown',
  (e) => {
    const t = e.target;
    if (document.querySelector('dialog:modal') || /INPUT|TEXTAREA/.test(t.tagName)) return;
    const c = t.closest && t.closest('#v [data-n]');
    if (
      c &&
      !c.closest('#ms') &&
      (((e.key === 'Enter' || e.key === ' ') && (SEL.size || view === 'trash')) || e.key === 'x')
    ) {
      e.preventDefault();
      e.stopPropagation();
      if (SEL.size || e.key === 'x') {
        selTog(c.dataset.n);
        selPaint();
      } else binOpen(c.dataset.n);
      return;
    }
    if (!SEL.size) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      selEnd();
    } else if (e.key === 'a' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onPage().forEach((n) => SEL.add(n.id));
      selPaint();
    } else if (e.key === 'Delete') {
      e.preventDefault();
      view === 'trash' ? forGood(picked()) : toBin(picked());
    }
  },
  true,
);
addEventListener('hashchange', selEnd);
$('sbar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sb]');
  if (!b) return;
  e.stopPropagation();
  const k = b.dataset.sb,
    P = picked();
  if (k === 'x') selEnd();
  else if (k === 'all') {
    const L = onPage(),
      f = L.every((n) => SEL.has(n.id));
    L.forEach((n) => (f ? SEL.delete(n.id) : SEL.add(n.id)));
    selPaint();
  } else if (k === 'pin') {
    const on = !P.every((n) => n.pin);
    P.forEach((n) => (n.pin = on ? 1 : 0));
    selEnd();
    save();
    draw();
    toast(P.length === 1 ? (on ? 'Pinned' : 'Unpinned') : `${P.length} notes ${on ? 'pinned' : 'unpinned'}`);
  } else if (k === 'del') toBin(P);
  else if (k === 'back') {
    fromBin(P);
    toast(P.length === 1 ? 'Restored' : `${P.length} notes restored`);
  } else if (k === 'kill') forGood(P);
  else if (k === 'out') expOpen(P);
  else if (k === 'tag') tagOpen(P);
  else if (k === 'col') collect(P);
});
/* One tag for many notes */
let TG = [];
const tagList = () => {
  const w = tagf($('tgi').value),
    L = allTags()
      .map((x) => x[0])
      .filter((t) => !w || t.includes(w))
      .slice(0, 14),
    new1 = w && !L.includes(w);
  $('tgc').innerHTML =
    (new1 ? `<button class="chip" data-tg="${esc(w)}">New tag: ${esc(w)}</button>` : '') +
    L.map((t) => {
      const c = TG.filter((n) => tagsOf(n).includes(t)).length;
      return `<button class="chip" data-tg="${esc(t)}" aria-pressed="${c === TG.length}" style="${col(t)}">${esc(t)}${c ? `<small>${c === TG.length ? 'on all' : 'on ' + c}</small>` : ''}</button>`;
    }).join('');
};
function tagOpen(P) {
  P = P.filter((n) => !n.lk);
  if (!P.length) {
    toast('Locked notes keep their tags inside.');
    return;
  }
  TG = P;
  $('tgh').textContent = P.length === 1 ? 'Tag this note' : `Tag ${P.length} notes`;
  $('tgi').value = '';
  tagList();
  $('tgd').showModal();
}
function tagDo(t) {
  if (!t) return;
  const had = TG.filter((n) => tagsOf(n).includes(t)),
    off = had.length === TG.length,
    ch = off ? TG.filter((n) => n.g.includes(t)) : TG.filter((n) => !tagsOf(n).includes(t));
  ch.forEach((n) => (n.g = off ? n.g.filter((x) => x !== t) : [...n.g, t]));
  $('tgd').close();
  selEnd();
  save();
  draw();
  if (cur) ed();
  toast(off ? `Removed ${t}` : `Tagged ${t}`, () => {
    ch.forEach((n) => (n.g = off ? [...n.g, t] : n.g.filter((x) => x !== t)));
    save();
    draw();
  });
}
$('tgi').oninput = tagList;
$('tgi').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    tagDo(tagf($('tgi').value));
  }
};
$('tgd').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('tgd') || (b && b.dataset.tg === undefined)) $('tgd').close();
  else if (b) tagDo(b.dataset.tg);
});
/* Search that forgives: accents, Arabic and Kurdish letter variants, and small typing mistakes */
const FOLDL = {
    ك: 'ک',
    ي: 'ی',
    ى: 'ی',
    ې: 'ی',
    ێ: 'ی',
    ة: 'ه',
    ە: 'ه',
    ۆ: 'و',
    ۇ: 'و',
    ڕ: 'ر',
    ڵ: 'ل',
    ڤ: 'ف',
    ٱ: 'ا',
    ß: 'ss',
    ø: 'o',
    ł: 'l',
    đ: 'd',
    ı: 'i',
    '’': "'",
  },
  norm8 = (s) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\p{M}\u0640\u200b-\u200f]/gu, '')
      .replace(/[كيىېێةەۆۇڕڵڤٱßøłđı’]/g, (c) => FOLDL[c]);
const nx8 = (n) => {
  const g = tagsOf(n).join(' ');
  if (n._xb !== n.b || n._xt !== n.t || n._xg !== g) {
    n._xb = n.b;
    n._xt = n.t;
    n._xg = g;
    n._x1 = norm8(n.t);
    n._x2 = norm8(
      n.t +
        ' ' +
        n.b +
        ' ' +
        tagsOf(n)
          .map((t) => '#' + t)
          .join(' '),
    );
  }
  return n._x2;
};
let fk = '',
  fy = 0,
  fixq = '',
  FXN = -1,
  FXV = null;
const FXC = new Map();
const near8 = (a, b, k) => {
  if (Math.abs(a.length - b.length) > k) return 9;
  let p = null,
    c = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const d = [i];
    let m = i;
    for (let j = 1; j <= b.length; j++) {
      d[j] = Math.min(c[j] + 1, d[j - 1] + 1, c[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[j] = Math.min(d[j], p[j - 2] + 1);
      if (d[j] < m) m = d[j];
    }
    if (m > k) return 9;
    p = c;
    c = d;
  }
  return c[b.length];
};
function guess8(w) {
  if (w.length < 4 || /^[#\d]/.test(w)) return '';
  if (FXN !== N.length) {
    FXN = N.length;
    FXC.clear();
    FXV = new Map();
    for (const n of N)
      for (const x of new Set(nx8(n).match(/[\p{L}\p{N}]{3,}/gu) || [])) FXV.set(x, (FXV.get(x) || 0) + 1);
  }
  if (FXC.has(w)) return FXC.get(w);
  const k = w.length > 7 ? 2 : 1;
  let b = '',
    bs = 9;
  for (const [x, c] of FXV) {
    if (Math.abs(x.length - w.length) > k) continue;
    const d = near8(w, x, k);
    if (d <= k) {
      const s = d - Math.min(0.9, c / 200) + (x[0] === w[0] ? 0 : 0.5);
      if (s < bs) {
        bs = s;
        b = x;
      }
    }
  }
  FXC.set(w, b);
  return b;
}
const terms8 = () => norm8(q).split(/\s+/).filter(Boolean),
  flt8 = (n) =>
    (!fy || new Date(made(n)).getFullYear() === fy) &&
    (!fk ||
      (fk === '@photo'
        ? !!n.img
        : fk === '@voice'
          ? !!n.audio
          : fk === '@list'
            ? /^\s*[-*] \[/m.test(n.b)
            : fk === '@lock'
              ? !!n.lk
              : inTag(n, fk)));
let TM = [];
// #story finds notes with that tag, or a tag inside it. While you're still typing, the start of a tag is enough.
const tagTerm = (w) => {
  const t = w.slice(1),
    all = new Set(N.flatMap((n) => tagsOf(n).flatMap(chain)).map(norm8));
  if (all.has(t)) return (n) => tagsOf(n).some((x) => holds(t, norm8(x)));
  if ([...all].some((x) => x.startsWith(t))) return (n) => tagsOf(n).some((x) => norm8(x).startsWith(t));
  return (n) => nx8(n).includes(w);
};
function seek8(P, ask = q) {
  let w = norm8(ask).replace(/(^|\s)tag:\s*#?(?=\S)/g, '$1#').split(/\s+/).filter(Boolean);
  const has = new Map(w.map((x) => [x, /^#./.test(x) ? tagTerm(x) : (n) => nx8(n).includes(x)]));
  let L = P.filter((n) => w.every((x) => has.get(x)(n)));
  fixq = '';
  if (!L.length && w.length) {
    const v = w.map((x) => (P.some(has.get(x)) ? x : guess8(x) || x));
    if (v.join() !== w.join()) {
      const M = P.filter((n) => v.every((x) => (has.get(x) || ((o) => nx8(o).includes(x)))(n)));
      if (M.length) {
        L = M;
        fixq = v.join(' ');
        w = v;
      }
    }
  }
  TM = w;
  if (w.length) {
    const s = (n) => (nx8(n), w.every((x) => n._x1.includes(x)) ? 2 : w.some((x) => n._x1.includes(x)) ? 1 : 0);
    return L.sort((a, b) => s(b) - s(a) || b.at - a.at);
  }
  return L.sort((a, b) => b.at - a.at);
}
const hits = () => seek8(N.filter((n) => (!tag || inTag(n, tag)) && flt8(n)));
const lit8 = (s) => {
  let o = '',
    i = 0;
  for (const m of s.matchAll(/[\p{L}\p{N}\p{M}\u200c'’_-]+/gu)) {
    const w = norm8(m[0]);
    if (TM.some((t) => w.includes(t.replace(/^#/, '')))) {
      o += esc(s.slice(i, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      i = m.index + m[0].length;
    }
  }
  return o + esc(s.slice(i));
};
// The lines around the first place where the words are
function hitline(n) {
  const s = n.b.replace(/\[\[|\]\]|[*`]|^\s*(#{1,4}|>|[-*])\s/gm, '');
  let at = -1;
  for (const m of s.matchAll(/[\p{L}\p{N}\p{M}\u200c'’_-]+/gu))
    if (TM.some((t) => norm8(m[0]).includes(t))) {
      at = m.index;
      break;
    }
  if (at < 0) return esc(s.slice(0, 170)).replace(/\n+/g, '<br>');
  let a = s.lastIndexOf('\n', at) + 1;
  if (at - a > 70) a = s.indexOf(' ', at - 60) + 1 || at;
  return (
    (a ? '… ' : '') +
    lit8(s.slice(a, a + 190).trim()).replace(/\n+/g, '<br>') +
    (a + 190 < s.length ? ' …' : '')
  );
}
function fltDraw(L) {
  const e = $('flt'),
    on = q || fk || fy,
    show =
      (view === 'notes' || view === 'index') &&
      (on || document.activeElement === $('q') || e.contains(document.activeElement));
  e.hidden = !show;
  if (!show) return;
  const have = new Set(N.flatMap((n) => tagsOf(n).map(rootOf))),
    ys = [...new Set(N.map((n) => new Date(made(n)).getFullYear()))].sort((a, b) => b - a),
    op = (v, l, s) =>
      `<option value="${esc(v)}" ${String(s) === String(v) ? 'selected' : ''}>${esc(l)}</option>`,
    nm = { 'story-idea': 'Story ideas', story: 'Stories', 'dream-log': 'Dreams', journal: 'Journal', poem: 'Poems', thought: 'Thoughts', letter: 'Letters', quote: 'Quotes' };
  e.innerHTML = `<select id="fks" aria-label="Kind" class="${fk ? 'on' : ''}">${op('', 'Any kind', fk)}<optgroup label="Kinds">${kinds().filter(
    (k) => have.has(rootOf(k)) && N.some((n) => inTag(n, k)),
  )
    .map((k) => op(k, nm[k] || kindName(k), fk))
    .join(
      '',
    )}</optgroup><optgroup label="What’s in them">${N.some((n) => n.img) ? op('@photo', 'With a photo', fk) : ''}${N.some((n) => n.audio) ? op('@voice', 'With a recording', fk) : ''}${op('@list', 'Tick lists', fk)}${N.some((n) => n.lk) ? op('@lock', 'Locked', fk) : ''}</optgroup></select><select id="fys" aria-label="Year" class="${fy ? 'on' : ''}">${op(0, 'Any year', fy)}${ys.map((y) => op(y, y, fy)).join('')}</select>${on ? `<span role="status">${L.length ? (fixq ? `No exact match. Showing <b dir="auto">${esc(fixq)}</b>, ` : '') + `${L.length} ${L.length === 1 ? 'note' : 'notes'}` : 'Nothing found'}</span><button class="b" id="fxc">Clear</button>` : ''}`;
}
$('flt').addEventListener('change', (e) => {
  if (e.target.id === 'fks') fk = e.target.value;
  else fy = +e.target.value;
  draw();
});
$('flt').addEventListener('click', (e) => {
  if (e.target.id === 'fxc') {
    fk = '';
    fy = 0;
    q = '';
    $('q').value = '';
    draw();
  }
});
$('q').addEventListener('focus', () => fltDraw(hits()));
$('q').addEventListener('blur', () =>
  setTimeout(() => {
    if (!q && !fk && !fy && !$('flt').contains(document.activeElement)) $('flt').hidden = true;
  }, 180),
);
let qt8 = 0;
$('q').oninput = () => {
  clearTimeout(qt8);
  qt8 = setTimeout(
    () => {
      q = $('q').value;
      draw();
    },
    N.length > 600 ? 110 : 0,
  );
};
// The same words light up inside an opened note
function lamp8() {
  if (!q || !TM.length || write) return;
  const w = document.createTreeWalker($('ep'), NodeFilter.SHOW_TEXT),
    T = [];
  while (w.nextNode()) T.push(w.currentNode);
  let f = null;
  for (const t of T) {
    const h = lit8(t.data);
    if (h.includes('<mark>')) {
      const s = document.createElement('span');
      s.innerHTML = h;
      t.replaceWith(s);
      f = f || s.querySelector('mark');
    }
  }
  return f;
}
/* Similar notes: rare words in common count most */
let SMN = -1,
  SMD = null;
const tok8 = (n) => {
  if (n._kb !== n.b) {
    n._kb = n.b;
    const m = new Map();
    for (const w of norm8(n.t + ' ' + n.b).match(/[\p{L}]{4,}/gu) || [])
      if (!STOP.has(w) && !DULL.has(w)) m.set(w, (m.get(w) || 0) + 1);
    n._kt = m;
  }
  return n._kt;
};
function alike(n, k = 4) {
  if (SMN !== N.length) {
    SMN = N.length;
    SMD = new Map();
    for (const o of N) for (const w of tok8(o).keys()) SMD.set(w, (SMD.get(w) || 0) + 1);
  }
  const idf = (w) => Math.log((N.length + 1) / ((SMD.get(w) || 0) + 1)),
    A = tok8(n);
  if (A.size < 3) return [];
  const wt = (m, w) => (1 + Math.log(m.get(w))) * idf(w),
    len = (m) => {
      let s = 0;
      for (const w of m.keys()) s += wt(m, w) ** 2;
      return Math.sqrt(s) || 1;
    },
    la = len(A),
    J = new Set(joined(n)),
    R = [];
  for (const o of N) {
    if (o === n || o.lk || J.has(o)) continue;
    const B = tok8(o);
    if (B.size < 3) continue;
    let s = 0;
    const c = [];
    const [S, G] = A.size < B.size ? [A, B] : [B, A];
    for (const w of S.keys())
      if (G.has(w) && SMD.get(w) < N.length * 0.2 + 2) {
        const v = wt(A, w) * wt(B, w);
        s += v;
        c.push([v, w]);
      }
    if (c.length < 2) continue;
    if (o._ln === undefined || o._lb !== o.b) {
      o._ln = len(B);
      o._lb = o.b;
    }
    s /= la * o._ln;
    if (s > 0.09)
      R.push({
        o,
        s,
        c: c
          .sort((a, b) => b[0] - a[0])
          .slice(0, 3)
          .map((x) => x[1]),
      });
  }
  return R.sort((a, b) => b.s - a.s).slice(0, k);
}
// The list found last stays on the page until a different one is ready, so the note never gets shorter for a moment
let sit = 0,
  sim8 = ['', ''];
function similar(n) {
  clearTimeout(sit);
  const e = $('el8');
  if (write || n.lk) {
    e.innerHTML = '';
    return;
  }
  if (sim8[0] !== n.id) sim8 = [n.id, ''];
  if (!e.firstChild) e.innerHTML = sim8[1];
  sit = setTimeout(() => {
    if (cur !== n || write) return;
    const L = alike(n),
      h = !L.length
        ? ''
        : '<h4>Similar notes</h4>' +
        L.map(
          ({ o, c }) =>
            `<button class="mr" data-n="${esc(o.id)}"><b dir="auto">${esc(name(o))}</b><small>${esc(c.slice(0, 2).join(', '))}</small></button>`,
        ).join('');
    if (h !== sim8[1]) e.innerHTML = h;
    sim8 = [n.id, h];
  }, 260);
}
/* On this day */
function oldDay() {
  if (q || tag || fk || fy || ls('leaves-day') === 'off') return '';
  const d = new Date(),
    k = d.toDateString();
  if (ls('leaves-dayx') === k) return '';
  const Y = d.getFullYear(),
    ok = (n) => !n.lk && (n.b.trim().length > 20 || n.img) && !/^\s*[-*] \[/m.test(n.b),
    near = (n) => {
      const m = new Date(made(n));
      if (m.getFullYear() >= Y) return 99;
      return Math.abs(
        Math.round((new Date(Y, m.getMonth(), m.getDate()) - new Date(Y, d.getMonth(), d.getDate())) / D),
      );
    };
  let L = N.filter((n) => ok(n) && near(n) === 0),
    w = 'On this day';
  if (!L.length) {
    L = N.filter((n) => ok(n) && near(n) <= 3);
    w = 'Around this day';
  }
  if (!L.length) return '';
  L.sort((a, b) => made(b) - made(a));
  const n = L[(Math.floor(d / D) + dayi) % L.length],
    y = new Date(made(n)).getFullYear();
  return `<section class="otd" aria-label="${w}"><button class="otb" data-n="${esc(n.id)}">${n.img ? `<img src="${esc(pic(n))}" alt="">` : ''}<span><small>${w} in ${y}</small>${n.t ? `<b dir="auto">${esc(n.t)}</b>` : ''}<span dir="auto">${esc(snip(n) || name(n))}</span></span></button><span class="otx">${L.length > 1 ? '<button class="ic" data-a="daynext" aria-label="Another one" title="Another one">' + XI.next + '</button>' : ''}<button class="ic" data-a="dayoff" aria-label="Hide for today" title="Hide for today">${ico('cross')}</button></span></section>`;
}
let dayi = 0;
Object.assign(A, {
  daynext: () => {
    dayi++;
    draw();
  },
  dayoff: () => {
    ls('leaves-dayx', new Date().toDateString());
    draw();
    toast('Hidden until tomorrow. You can turn it off in Appearance.');
  },
});
$('look').addEventListener('change', (e) => {
  if (e.target.id === 'ldy') {
    ls('leaves-day', e.target.checked ? null : 'off');
    ls('leaves-dayx', null);
    draw();
  }
});
/* Opens any note, to see what is there. Goes through all of them before one comes back. */
let RND = '',
  RBAG = [],
  RKEY = '';
A.random = () => {
  // With a tag or a search on, it picks from those notes
  const P = (view === 'notes' || view === 'index' ? hits() : N).filter((n) => !n.lk && real(n)),
    k = [tag, q, fk, fy].join('|'),
    ok = new Map(P.map((n) => [n.id, n]));
  if (k !== RKEY) RBAG = [];
  RKEY = k;
  RBAG = RBAG.filter((id) => ok.has(id));
  if (!RBAG.length) RBAG = [...ok.keys()];
  if (cur && RBAG.length > 1) RBAG = RBAG.filter((id) => id !== cur.id);
  if (!RBAG.length) {
    toast(N.length ? 'No notes to pick from here.' : 'No notes yet.');
    return;
  }
  const [id] = RBAG.splice(Math.floor(Math.random() * RBAG.length), 1);
  if (cur && cur.id === id) {
    toast('This is the only note here.');
    return;
  }
  RND = id;
  const was = $('ed').open;
  open(ok.get(id), false);
  if (was)
    an(
      $('ed').querySelector('.eb'),
      [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260 },
    );
};
$('ed').addEventListener('close', () => (RND = ''));
/* More than one photo in a note. The first stays in n.img, the others are listed in n.im. */
const PU = new Map(),
  PUL = new Set(),
  meds = (n) => [n.img, n.audio, ...(n.im || [])].filter((x) => x && !(x instanceof Blob)),
  shots = (n) => [n.img, ...(n.im || [])].filter(Boolean);
const picOf = (n, d) => {
  if (d === n.img) return pic(n);
  if (PU.has(d.n)) return PU.get(d.n);
  if (!PUL.has(d.n)) {
    PUL.add(d.n);
    blobIt(d).then((b) => {
      setTimeout(() => PUL.delete(d.n), b ? 0 : 8000);
      if (!b) return;
      PU.set(d.n, URL.createObjectURL(b));
      if (cur === n && $('ed').open && !write) ed(true);
      if ($('rd').open) rdDraw();
    });
  }
  return BLANK;
};
const blobIt = async (d) => {
  let b = await mGet(d.n).catch(() => null);
  if (!b && d.id && navigator.onLine && SY.folder)
    try {
      b = await (await api('files/' + d.id + '?alt=media')).blob();
      await mPut(d.n, b);
    } catch (e) {}
  return b || null;
};
async function shrink(f) {
  try {
    const b = await createImageBitmap(f),
      k = Math.min(1, 1600 / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = b.width * k;
    c.height = b.height * k;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return (await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85))) || f;
  } catch (e) {
    return f;
  }
}
async function addShots(n, F) {
  for (const f of F) {
    const b = await shrink(f),
      d = new Date(),
      p = (x) => String(x).padStart(2, '0'),
      nm = `Photo ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())} ${Math.random().toString(36).slice(2, 6)}.${EXT[b.type] || 'jpg'}`;
    await mPut(nm, b);
    if (!n.img) {
      n.img = { n: nm };
      n.url = URL.createObjectURL(b);
    } else {
      n.im = [...(n.im || []), { n: nm }];
      PU.set(nm, URL.createObjectURL(b));
    }
  }
  n.at = Date.now();
}
$('file').multiple = true;
$('file').onchange = async () => {
  const F = [...$('file').files];
  $('file').value = '';
  if (!F.length) return;
  const to = forNote;
  if (to) {
    await addShots(to, F);
    save();
    if (cur === to) {
      stamps();
      ed();
    } else draw();
  } else {
    const n = {
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      t: '',
      b: '',
      g: tag ? [tag] : [],
      at: Date.now(),
      made: Date.now(),
    };
    await addShots(n, F);
    N.push(n);
    await saveNow();
    draw();
    open(n, false);
  }
};
let RDG = '';
const shotsHtml = (n) => {
  const L = shots(n);
  return L.length
    ? `<div class="shots ${L.length > 1 ? 'many' : ''}">${L.map((d, i) => `<figure class="${isInk(d) ? 'hw' : ''}"><button data-big="${i}" aria-label="Open ${isInk(d) ? 'handwriting' : 'photo'} ${i + 1}"><img src="${esc(d instanceof Blob ? pic(n) : picOf(n, d))}" alt="${isInk(d) ? 'Handwriting' : 'Photo'} ${i + 1} in this note"></button><figcaption>${isInk(d) ? `<button data-ink="${i}">Write more</button>` : ''}${SY.folder || (GK && isInk(d)) ? (isInk(d) ? `<button data-inkt="${i}" ${inkWait(d.n) && navigator.onLine ? 'disabled' : ''}>${inkWait(d.n) ? (navigator.onLine ? 'Reading it' : 'Waits for internet') : 'Turn into text'}</button>` : `<button data-ocr="${i}" ${RDG ? 'disabled' : ''}>${RDG === n.id + i ? 'Reading it' : 'Copy its text'}</button>`) : ''}<button data-rp="${i}">Remove</button></figcaption></figure>`).join('')}</div>`
    : '';
};
function dropShot(n, i) {
  const im = n.img,
    l = n.im || [],
    u = n.url;
  if (i === 0) {
    n.img = l[0] || null;
    n.url = l[0] ? PU.get(l[0].n) || null : null;
    n.im = l.length > 1 ? l.slice(1) : null;
  } else n.im = l.length > 1 ? l.filter((_, k) => k !== i - 1) : null;
  touch();
  ed();
  toast('Photo removed', () => {
    n.img = im;
    n.im = l.length ? l : null;
    n.url = u;
    save();
    cur === n ? ed() : draw();
  });
}
/* Google Drive reads the words in a photo when it turns it into a Google Doc. That doc is removed again. */
async function driveRead(b, type) {
  let id = '';
  try {
    const r = await (
      await api('files?uploadType=multipart&fields=id', {
        method: 'POST',
        ...multi({ name: 'Text from a photo', mimeType: GDOC, parents: [await sub('Exports')] }, b, type),
      })
    ).json();
    id = r.id;
    return (await (await api(`files/${id}/export?mimeType=text/plain`)).text())
      .replace(/^\uFEFF/, '')
      .replace(/\r/g, '')
      .replace(/^[_\s]+/, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } finally {
    if (id)
      api(
        'files/' + id,
        { method: 'PATCH', body: '{"trashed":true}', headers: { 'Content-Type': 'application/json' } },
        [404, 403],
      ).catch(() => {});
  }
}
async function readShot(n, i) {
  if (!canGo()) {
    toast('This needs internet and your Google Drive.');
    return;
  }
  const d = shots(n)[i];
  RDG = n.id + i;
  ed();
  try {
    const b = d instanceof Blob ? d : await blobIt(d);
    if (!b) throw oops('nophoto');
    const t = await driveRead(b, b.type || 'image/jpeg');
    if (!t) toast('No text found in this photo.');
    else {
      const was = n.b;
      n.b = (n.b.trim() ? n.b.replace(/\s+$/, '') + '\n\n' : '') + t;
      n.at = Date.now();
      save();
      if (cur === n) $('ex').value = n.b;
      toast('Text added to the note', () => {
        n.b = was;
        n.at = Date.now();
        save();
        if (cur === n) {
          $('ex').value = was;
          ed();
        } else draw();
      });
    }
  } catch (e) {
    toast(
      e.code === 'nophoto'
        ? "This photo isn't on this device yet."
        : 'Google Drive could not read this photo. Try again in a moment.',
    );
  } finally {
    RDG = '';
    if (cur === n) ed();
    else draw();
  }
}
let bigL = [],
  bigI = 0;
const bigDraw = () => {
    $('pvi').src = bigL[bigI];
    $('pvn').textContent = bigL.length > 1 ? `${bigI + 1} of ${bigL.length}` : '';
    for (const k of ['pvp', 'pvx']) $(k).hidden = bigL.length < 2;
  },
  bigGo = (d) => {
    bigI = (bigI + d + bigL.length) % bigL.length;
    bigDraw();
  };
$('em').addEventListener('click', (e) => {
  const b = e.target.closest('[data-big],[data-ocr],[data-rp],[data-ink],[data-inkt]');
  if (!b || !cur) return;
  e.stopPropagation();
  const n = cur,
    d = b.dataset;
  if (d.rp) dropShot(n, +d.rp);
  else if (d.ocr) readShot(n, +d.ocr);
  else if (d.ink) inkMore(n, shots(n)[+d.ink]);
  else if (d.inkt) inkAgain(n, shots(n)[+d.inkt]);
  else {
    bigL = shots(n).map((x) => (x instanceof Blob ? pic(n) : picOf(n, x)));
    bigI = +d.big;
    bigDraw();
    $('pv').showModal();
  }
});
$('pv').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (b && b.id === 'pvp') bigGo(-1);
  else if (b && b.id === 'pvx') bigGo(1);
  else $('pv').close();
});
$('pv').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') bigGo(1);
  else if (e.key === 'ArrowLeft') bigGo(-1);
});
/* Handwriting with Apple Pencil, another pen, a finger or a mouse.
   A page is saved as an ordinary PNG picture in the note. The strokes are kept inside that same file,
   in a part other apps skip, so the page can be continued on any device. */
Object.assign(I, {
  nib: '<path d="M12 21l-4-7 3-10h2l3 10zM12 21v-7M12 12.500v1.5"/>',
  mark: '<path d="M8 13l7-9 5 4-7 9H8zM8 13v4l-3 3h5M4 21.500h16"/>',
  rub: '<path d="M9 19l-5-5 9-9 7 7-7 7zM9 19h11M8.5 9.500l7 7"/>',
  undo: '<path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9"/>',
  redo: '<path d="M16 5l4 4-4 4M20 9H10a5.5 5.5 0 0 0 0 11h5"/>',
});
const INKC = ['#16181d', '#1f4fd1', '#c2352b', '#1c7a45'],
  INKM = ['#ffd84d', '#7fc4ff', '#ff9f97', '#8fe0a8'],
  INKN = ['Black', 'Blue', 'Red', 'Green'],
  INKS = [2, 3.4, 6],
  INKH = 6000, // the longest page
  STRIP = 400,
  isInk = (d) => !!d && !(d instanceof Blob) && /^Handwriting .*\.png$/.test(d.n),
  ink = $('ink'),
  kc = $('kc'),
  kl = $('kl'),
  GC = kc.getContext('2d', { alpha: false }),
  GL = kl.getContext('2d');
const K = {
  S: [], // strokes: { c: colour, m: marker or not, s: size, p: [x, y, pressure, ...], b: box around it }
  from: [], // the strokes that were there when the page was opened
  H: [],
  F: [],
  w: 800,
  k: 1,
  top: 0,
  tool: 'pen',
  c: 0,
  z: 1,
  n: null,
  old: null,
  live: null,
  T: new Map(),
  L: new Map(),
  penAt: 0,
  raf: 0,
  busy: false,
  finger: ls('leaves-pen') !== '1',
  lines: ls('leaves-lines') !== 'off',
  auto: ls('leaves-inktext') !== 'off',
};
/* Drawing */
const boxOf = (s) => {
  const r = s.m ? s.s * 3 : s.s,
    b = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < s.p.length; i += 3) {
    b[0] = Math.min(b[0], s.p[i] - r);
    b[1] = Math.min(b[1], s.p[i + 1] - r);
    b[2] = Math.max(b[2], s.p[i] + r);
    b[3] = Math.max(b[3], s.p[i + 1] + r);
  }
  return b;
};
/* The line of a pen. Its place and its thickness are evened out, so a shaky hand or jumpy pressure leaves no steps.
   Corners stay sharp. t remembers how far a line has been drawn, so a long one only gets its new part added.
   Without "end" it stops where the line can no longer change. */
function inkLine(g, s, t, end) {
  const p = s.p,
    n = p.length / 3,
    wide = (q) => s.s * (0.45 + 1.1 * q),
    even = (i) => {
      const a = i * 3,
        x = p[a],
        y = p[a + 1];
      if (!i || i === n - 1) return [x, y];
      const ax = x - p[a - 3],
        ay = y - p[a - 2],
        bx = p[a + 3] - x,
        by = p[a + 4] - y,
        // Straight parts are evened out most, tight little loops hardly, and corners not at all
        k = (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1),
        f = Math.max(0, Math.min(1, (k - 0.6) / 0.35)) / 4;
      return [x + (bx - ax) * f, y + (by - ay) * f];
    };
  if (!t.i) Object.assign(t, { i: 1, x: p[0], y: p[1], q: p[2], w: wide(p[2]) });
  let on = 0;
  const go = (x, y, w) => {
    // A new piece only when the thickness really changes, and by too little to see
    if (on && Math.abs(on - w) < 0.05) return;
    if (on) g.stroke();
    g.lineWidth = on = w;
    g.beginPath();
    g.moveTo(x, y);
  };
  for (const to = end ? n - 1 : n - 3; t.i <= to; t.i++) {
    const i = t.i,
      a = i * 3,
      [cx, cy] = even(i),
      nx = i < n - 1 ? even(i + 1) : [cx, cy],
      X = (cx + nx[0]) / 2,
      Y = (cy + nx[1]) / 2;
    t.q += (p[a + 2] - t.q) * (1 - Math.exp(-Math.hypot(p[a] - p[a - 3], p[a + 1] - p[a - 2]) / 7));
    const w = wide(t.q),
      m = Math.min(16, Math.max(1, Math.ceil(Math.abs(w - t.w) / 0.1)));
    let { x, y } = t;
    for (let k = 0; k < m; k++) {
      const u = k / m,
        v = (k + 1) / m,
        e = 1 - v,
        x2 = e * e * t.x + 2 * e * v * cx + v * v * X,
        y2 = e * e * t.y + 2 * e * v * cy + v * v * Y;
      go(x, y, t.w + ((w - t.w) * (k + 0.5)) / m);
      g.quadraticCurveTo(
        x + ((1 - u) * (cx - t.x) + u * (X - cx)) / m,
        y + ((1 - u) * (cy - t.y) + u * (Y - cy)) / m,
        x2,
        y2,
      );
      x = x2;
      y = y2;
    }
    Object.assign(t, { x: X, y: Y, w });
  }
  if (on) g.stroke();
}
const inkColor = (g, s, flat) => {
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = flat || (s.m ? INKM : INKC)[s.c];
};
function inkStroke(g, s, flat) {
  const p = s.p,
    n = p.length / 3;
  inkColor(g, s, flat);
  if (s.m) {
    g.globalAlpha = 0.55;
    g.lineWidth = s.s * 6;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    if (n === 1) g.lineTo(p[0] + 0.1, p[1]);
    for (let i = 1; i < n; i++) {
      const a = i * 3;
      if (i < n - 1) g.quadraticCurveTo(p[a], p[a + 1], (p[a] + p[a + 3]) / 2, (p[a + 1] + p[a + 4]) / 2);
      else g.lineTo(p[a], p[a + 1]);
    }
    g.stroke();
    g.globalAlpha = 1;
  } else if (n === 1) {
    g.beginPath();
    g.arc(p[0], p[1], Math.max(1.1, s.s * (0.45 + 1.1 * p[2]) * 0.7), 0, 7);
    g.fill();
  } else inkLine(g, s, {}, true);
}
const inkAll = (g, S, flat) => {
  for (const s of S) if (s.m) inkStroke(g, s, flat);
  for (const s of S) if (!s.m) inkStroke(g, s, flat);
};
const dpr = () => Math.min(2, devicePixelRatio || 1),
  inkEnd = () => K.S.reduce((m, s) => Math.max(m, s.b[3]), 0),
  inkMax = () => Math.max(0, Math.min(INKH, inkEnd() + kc.clientHeight / K.k / 1.6) - kc.clientHeight / K.k);
// The page is drawn in strips that are kept, so scrolling a full page stays smooth
function strip(i) {
  let c = K.L.get(i);
  if (c) {
    K.L.delete(i);
    K.L.set(i, c);
    return c;
  }
  const z = K.k * dpr();
  c = K.L.size > 8 ? K.L.get(K.L.keys().next().value) : document.createElement('canvas');
  if (K.L.size > 8) K.L.delete(K.L.keys().next().value);
  c.width = Math.ceil(K.w * z);
  c.height = Math.ceil(STRIP * z);
  const g = c.getContext('2d'),
    y = i * STRIP;
  g.setTransform(z, 0, 0, z, 0, -y * z);
  inkAll(
    g,
    K.S.filter((s) => s.b[3] >= y && s.b[1] <= y + STRIP),
  );
  K.L.set(i, c);
  return c;
}
const wipe = (b) => {
  for (let i = Math.floor(b[1] / STRIP); i <= Math.floor(b[3] / STRIP); i++) K.L.delete(i);
};
function inkView() {
  const z = K.k * dpr(),
    g = GC,
    W = kc.width,
    H = kc.height;
  K.top = Math.max(0, Math.min(K.top, inkMax()));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, H);
  if (K.lines) {
    g.fillStyle = '#d9e0ea';
    for (let y = Math.ceil(K.top / 44) * 44; (y - K.top) * z < H; y += 44)
      if (y) g.fillRect(0, Math.round((y - K.top) * z), W, Math.max(1, dpr() * 0.75));
  }
  for (let i = Math.floor(K.top / STRIP); (i * STRIP - K.top) * z < H; i++)
    g.drawImage(strip(i), 0, Math.round((i * STRIP - K.top) * z));
  if (K.live) K.live.t = {};
  inkLive();
}
// The line being written. The part that is settled goes on the page at once. Only its last bit is drawn again each time.
function inkLive() {
  const z = K.k * dpr(),
    l = K.live,
    d = K.wet;
  if (d) {
    GL.setTransform(1, 0, 0, 1, 0, 0);
    GL.clearRect(d[0], d[1], d[2], d[3]);
    K.wet = null;
  }
  if (!l || l.rub || !l.p.length) return;
  let e = l;
  if (!l.m) {
    if (l.p.length > 6) {
      GC.setTransform(z, 0, 0, z, 0, -K.top * z);
      inkColor(GC, l);
      inkLine(GC, l, l.t);
    }
    // Up to where the pen is now, and a touch further when the browser can tell where it goes
    e = { ...l, p: l.p.slice(Math.max(0, ((l.t.i || 1) - 1) * 3)) };
  } else e = { ...l, p: [...l.p] };
  const n = e.p.length;
  for (const q of [l.now, ...(l.next || [])])
    if (q && Math.hypot(q[0] - e.p[e.p.length - 3], q[1] - e.p[e.p.length - 2]) > 0.1) e.p.push(...q);
  GL.setTransform(z, 0, 0, z, 0, -K.top * z);
  if (l.t.i > 1 && n > 3) {
    inkColor(GL, l);
    inkLine(GL, e, { ...l.t, i: 1 }, true);
  } else inkStroke(GL, e);
  const b = boxOf(e);
  K.wet = [
    Math.floor(b[0] * z) - 3,
    Math.floor((b[1] - K.top) * z) - 3,
    Math.ceil((b[2] - b[0]) * z) + 7,
    Math.ceil((b[3] - b[1]) * z) + 7,
  ];
}
const inkPaint = (all) => {
  K.all = K.all || all;
  if (!K.raf)
    K.raf = requestAnimationFrame(() => {
      K.raf = 0;
      const a = K.all;
      K.all = false;
      a ? inkView() : inkLive();
    });
};
function inkSize() {
  if (!ink.open) return;
  const b = $('kp').getBoundingClientRect();
  K.k = Math.min(1.25, b.width / K.w);
  const w = Math.round(K.w * K.k),
    h = Math.round(b.height),
    x = Math.round((b.width - w) / 2);
  for (const c of [kc, kl]) {
    // On whole pixels, or every line would be a little blurred
    c.style.left = x + 'px';
    c.style.width = w + 'px';
    c.style.height = h + 'px';
    c.width = w * dpr();
    c.height = h * dpr();
  }
  K.r = kl.getBoundingClientRect();
  K.wet = null;
  K.L.clear();
  inkView();
}
addEventListener('resize', inkSize);
/* Pen, finger and mouse */
const at = (e) => {
  const r = K.r;
  return [(e.clientX - r.left) / K.k, (e.clientY - r.top) / K.k + K.top];
};
function rub(x, y) {
  const r = 9 / K.k,
    hit = (s) => {
      if (x < s.b[0] - r || x > s.b[2] + r || y < s.b[1] - r || y > s.b[3] + r) return false;
      const d = r + (s.m ? s.s * 3 : s.s / 2),
        p = s.p;
      for (let i = 0; i < p.length; i += 3) {
        const j = i + 3 < p.length ? i + 3 : i,
          dx = p[j] - p[i],
          dy = p[j + 1] - p[i + 1],
          t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / (dx * dx + dy * dy || 1)));
        if (Math.hypot(x - p[i] - t * dx, y - p[i + 1] - t * dy) < d) return true;
      }
      return false;
    };
  const G = K.S.filter(hit);
  if (!G.length) return;
  for (const s of G) {
    K.live.rub.push([K.S.indexOf(s), s]);
    K.S.splice(K.S.indexOf(s), 1);
    wipe(s.b);
  }
  inkPaint(true);
}
const put = (e) => {
  const [x, y] = at(e),
    s = K.live,
    p = s.p,
    n = p.length;
  if (s.rub) {
    // Every place in between counts too, so a quick swipe does not jump over a line
    const [a, b] = s.at || [x, y],
      m = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 6));
    for (let i = 1; i <= m; i++) rub(a + ((x - a) * i) / m, b + ((y - b) * i) / m);
    s.at = [x, y];
    return;
  }
  const X = Math.max(0, Math.min(K.w, x)),
    Y = Math.max(0, Math.min(INKH, y));
  // Only a pen feels how hard it is pressed
  s.now = [X, Y, e.pointerType === 'pen' && e.pressure ? Math.min(1, e.pressure) : 0.5];
  if (!n || Math.hypot(X - p[n - 3], Y - p[n - 2]) >= 0.8) p.push(...s.now);
};
kl.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button) return;
  e.preventDefault();
  $('kmo').hidden = true;
  if (document.activeElement !== $('kp')) $('kp').focus({ preventScroll: true });
  K.r = kl.getBoundingClientRect();
  const pen = e.pointerType === 'pen',
    touch = e.pointerType === 'touch';
  if (pen && K.finger && ls('leaves-pen') !== '1') {
    // From now on the hand can rest on the page, and a finger scrolls
    ls('leaves-pen', '1');
    K.finger = false;
    inkBar();
    inkSay('Double-tap with a finger for the eraser');
    clearTimeout(K.say);
    K.say = setTimeout(() => $('ksay').classList.remove('on'), 4000);
  }
  if (touch) {
    // The side of a hand, or anything just after the pen, is not a finger that wants to scroll
    if ((K.live && K.live.pen) || Date.now() - K.penAt < 300 || Math.max(e.width, e.height) > 70) return;
    K.T.set(e.pointerId, e.clientY);
    if (K.T.size === 1) {
      K.far = 0;
      K.go8 = false;
      K.tap = { at: Date.now(), n: 0, x: e.clientX, y: e.clientY, far: 0 };
      K.tp = new Map();
    }
    K.tp.set(e.pointerId, [e.clientX, e.clientY]);
    K.tap.n = Math.max(K.tap.n, K.T.size);
    if (!K.finger || K.T.size > 1) {
      if (K.live) inkDrop();
      K.v = 0;
      return;
    }
  }
  if (pen) {
    K.T.clear();
    K.tap1 = null;
  }
  inkHover();
  if (K.live) inkUp();
  try {
    kl.setPointerCapture(e.pointerId);
  } catch (x) {}
  const er = K.tool === 'rub' || (pen && e.buttons & 32);
  K.live = {
    id: e.pointerId,
    pen,
    c: K.c,
    m: K.tool === 'mark' ? 1 : 0,
    s: INKS[K.z],
    p: [],
    t: {},
    rub: er ? [] : null,
  };
  put(e);
  inkPaint();
});
kl.addEventListener('pointermove', (e) => {
  const o = K.T.has(e.pointerId) && K.tp.get(e.pointerId);
  if (o) K.tap.far = Math.max(K.tap.far, Math.hypot(e.clientX - o[0], e.clientY - o[1]));
  if (!K.live && e.pointerType === 'pen') return inkHover(e);
  if (K.live && e.pointerId === K.live.id) {
    const E = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const x of E.length ? E : [e]) put(x);
    if (K.live.rub) return;
    K.live.next =
      K.live.pen && e.getPredictedEvents
        ? e
            .getPredictedEvents()
            .slice(0, 2)
            .map((x) => [...at(x), K.live.now[2]])
        : null;
    inkPaint();
  } else if (K.T.has(e.pointerId)) {
    const d = (K.T.get(e.pointerId) - e.clientY) / K.T.size;
    K.T.set(e.pointerId, e.clientY);
    // A resting hand moves a little. That is not scrolling yet.
    K.far += d;
    if (!K.go8 && Math.abs(K.far) < 7) return;
    K.go8 = true;
    K.top += d / K.k;
    K.v = K.v * 0.5 + d * 0.5;
    inkPaint(true);
  }
});
/* Safari keeps the double tap and squeeze of the Pencil itself for apps from the App Store.
   So the other hand does it: two fingers undo, three redo, and a double tap with one finger is the eraser and back. */
function inkSay(t) {
  const e = $('ksay');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(K.say);
  K.say = setTimeout(() => e.classList.remove('on'), 900);
}
function inkTap(t) {
  const now = Date.now();
  if (now - t.at > 300 || t.far > 12) return false;
  if (t.n === 2 || t.n === 3) {
    const back = t.n === 2;
    if ((back ? K.H : K.F).length) {
      inkStep(back);
      inkSay(back ? 'Undo' : 'Redo');
    }
    return true;
  }
  if (t.n !== 1 || K.finger) return false;
  const l = K.tap1;
  if (l && now - l.at < 400 && Math.hypot(t.x - l.x, t.y - l.y) < 40) {
    K.tap1 = null;
    if (K.tool === 'rub') K.tool = K.was || 'pen';
    else {
      K.was = K.tool;
      K.tool = 'rub';
    }
    inkBar();
    inkSay({ pen: 'Pen', mark: 'Marker', rub: 'Eraser' }[K.tool]);
  } else K.tap1 = { at: now, x: t.x, y: t.y };
  return true;
}
// A pen held just above the page shows where it will write, how thick, or what the eraser covers
function inkHover(e) {
  const h = $('kh'),
    on = e && e.pointerType === 'pen' && !e.buttons && !K.live;
  if (h.hidden === !on && !on) return;
  h.hidden = !on;
  if (!on) return;
  const r = $('kp').getBoundingClientRect(),
    b = K.tool === 'rub',
    w = b ? 18 : Math.max(4, INKS[K.z] * K.k * (K.tool === 'mark' ? 6 : 1));
  h.className = b ? 'rub' : '';
  h.style.setProperty('--w', w + 'px');
  h.style.setProperty('--hc', b ? 'transparent' : (K.tool === 'mark' ? INKM : INKC)[K.c]);
  h.style.transform = `translate(${e.clientX - r.left - w / 2}px, ${e.clientY - r.top - w / 2}px)`;
}
for (const t of ['pointerleave', 'pointerout']) kl.addEventListener(t, () => inkHover());
const inkDrop = () => {
  // A second finger came down: this was a scroll, not a line
  const l = K.live;
  K.live = null;
  if (l.rub) {
    for (const [i, s] of l.rub.reverse()) K.S.splice(i, 0, s);
    K.L.clear();
  }
  inkPaint(true);
};
function inkUp() {
  const l = K.live;
  K.live = null;
  if (l.pen) K.penAt = Date.now();
  if (l.rub) {
    if (l.rub.length) inkDid({ del: l.rub });
    return;
  }
  if (!l.p.length) return;
  const q = l.now,
    n = l.p.length;
  // Where the pen really left the page
  if (q && Math.hypot(q[0] - l.p[n - 3], q[1] - l.p[n - 2]) > 0.2) l.p.push(...q);
  const s = { c: l.c, m: l.m, s: l.s, p: l.p };
  s.b = boxOf(s);
  K.S.push(s);
  if (s.m) wipe(s.b);
  else
    for (let i = Math.floor(s.b[1] / STRIP); i <= Math.floor(s.b[3] / STRIP); i++)
      if (K.L.has(i)) inkStroke(K.L.get(i).getContext('2d'), s);
  inkDid({ add: s });
  if (s.m || K.all) return inkPaint(true);
  // The page has all of it but the end, so there is no need to draw the whole page again
  const z = K.k * dpr();
  GC.setTransform(z, 0, 0, z, 0, -K.top * z);
  if (l.t.i) {
    inkColor(GC, s);
    inkLine(GC, s, l.t, true);
  } else inkStroke(GC, s);
  inkPaint();
}
for (const t of ['pointerup', 'pointercancel'])
  kl.addEventListener(t, (e) => {
    const had = K.T.delete(e.pointerId);
    if (K.live && e.pointerId === K.live.id) t === 'pointercancel' && !K.live.pen ? inkDrop() : inkUp();
    else if (had && !K.T.size && t === 'pointerup' && inkTap(K.tap)) return;
    else if (had && !K.T.size && Math.abs(K.v) > 2 && !calm.matches) {
      const glide = () => {
        if (K.T.size || K.live || !ink.open || Math.abs(K.v) < 0.4) return;
        K.top += K.v / K.k;
        K.v *= 0.94;
        inkPaint(true);
        requestAnimationFrame(glide);
      };
      glide();
    }
  });
// Without these, iPadOS shows its magnifier and drops parts of quick strokes
for (const t of ['touchstart', 'touchmove'])
  kl.addEventListener(t, (e) => e.preventDefault(), { passive: false });
kl.addEventListener('contextmenu', (e) => e.preventDefault());
kl.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    K.top += e.deltaY / K.k;
    inkPaint(true);
  },
  { passive: false },
);
/* Undo */
function inkUndo() {
  const [u, r] = $('ku').children;
  if (!K.H.length === u.disabled && !K.F.length === r.disabled) return;
  if ([u, r].includes(document.activeElement)) $('kp').focus({ preventScroll: true });
  u.disabled = !K.H.length;
  r.disabled = !K.F.length;
}
function inkDid(a) {
  K.H.push(a);
  K.F = [];
  inkUndo();
  inkKeep();
}
function inkStep(back) {
  if (K.live) return;
  const a = (back ? K.H : K.F).pop();
  if (!a) return;
  (back ? K.F : K.H).push(a);
  if (!!a.add === back) {
    const L = a.add ? [a.add] : a.del.map((x) => x[1]);
    K.S = K.S.filter((s) => !L.includes(s));
  }
  if (a.add && !back) K.S.push(a.add);
  if (a.del) {
    if (back) for (const [i, s] of [...a.del].reverse()) K.S.splice(i, 0, s);
    else K.S = K.S.filter((s) => !a.del.some((x) => x[1] === s));
  }
  K.L.clear();
  inkPaint(true);
  inkUndo();
  inkKeep();
}
/* The strokes as text, and back */
// A finished stroke never changes, so its text is made once
const INKT = new WeakMap(),
  inkPack = (S, w) =>
    `{"v":1,"w":${JSON.stringify(w)},"s":[${S.map((s) => {
        if (INKT.has(s)) return INKT.get(s);
        const o = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < s.p.length; i += 3) {
          const X = Math.round(s.p[i] * 10),
            Y = Math.round(s.p[i + 1] * 10);
          o.push(X - x, Y - y, Math.round(s.p[i + 2] * 100));
          x = X;
          y = Y;
        }
        const t = JSON.stringify([s.c, s.m, s.s, o]);
        INKT.set(s, t);
        return t;
      }).join(',')}]}`,
  inkUnpack = (t) => {
    const j = JSON.parse(t),
      num = (v, a, b) => Math.max(a, Math.min(b, +v || 0)),
      S = [];
    for (const [c, m, z, o] of j.s.slice(0, 30000)) {
      const p = [];
      let x = 0,
        y = 0;
      for (let i = 0; i + 2 < o.length && i < 60000; i += 3) {
        x += +o[i] || 0;
        y += +o[i + 1] || 0;
        p.push(num(x / 10, 0, 4000), num(y / 10, 0, INKH), num(o[i + 2] / 100, 0, 1));
      }
      if (!p.length) continue;
      const s = { c: num(c, 0, 3) | 0, m: m ? 1 : 0, s: num(z, 0.5, 20), p };
      s.b = boxOf(s);
      S.push(s);
    }
    return { S, w: num(j.w, 200, 4000) };
  },
  through = async (b, S) =>
    new Uint8Array(
      await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer(),
    );
const PART = [108, 118, 83, 116]; // "lvSt", the name of the part of the PNG that holds the strokes
async function inkPng(S, w) {
  const h = Math.min(INKH, Math.max(160, Math.ceil(S.reduce((m, s) => Math.max(m, s.b[3]), 0) + 30))),
    z = Math.min(2, 1600 / w, Math.sqrt(15e6 / (w * h))),
    c = document.createElement('canvas');
  c.width = w * z;
  c.height = h * z;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.scale(z, z);
  inkAll(g, S);
  const b = new Uint8Array(await (await new Promise((r) => c.toBlob(r, 'image/png'))).arrayBuffer()),
    d = await through(new TextEncoder().encode(inkPack(S, w)), CompressionStream),
    k = new Uint8Array(d.length + 12),
    v = new DataView(k.buffer);
  v.setUint32(0, d.length);
  k.set(PART, 4);
  k.set(d, 8);
  v.setUint32(d.length + 8, crc(k.subarray(4, d.length + 8)));
  return new Blob([b.subarray(0, -12), k, b.subarray(-12)], { type: 'image/png' });
}
async function inkRead(blob) {
  const b = new Uint8Array(await blob.arrayBuffer()),
    v = new DataView(b.buffer);
  for (let i = 8; i + 12 <= b.length;) {
    const n = v.getUint32(i);
    if (PART.every((x, j) => b[i + 4 + j] === x))
      return inkUnpack(
        new TextDecoder().decode(await through(b.subarray(i + 8, i + 8 + n), DecompressionStream)),
      );
    i += n + 12;
  }
  throw oops('noink');
}
/* Opening and finishing a page */
const inkMenu = [
  ['lines', 'Lines on the page'],
  ['auto', 'Turn into text when done'],
  ['finger', 'Draw with a finger'],
];
function inkBar() {
  const had = document.activeElement && document.activeElement.closest('#kt,#ku');
  const t = (k, i, l) =>
    `<button class="kb" data-kt="${k}" aria-pressed="${K.tool === k}" aria-label="${l}" title="${l}">${ico(i)}</button>`;
  $('kt').innerHTML =
    `<div class="kg">${t('pen', 'nib', 'Pen')}${t('mark', 'mark', 'Marker')}${t('rub', 'rub', 'Eraser')}</div>` +
    `<div class="kg">${INKN.map((l, i) => `<button class="kb kd" data-kc="${i}" aria-pressed="${K.c === i}" aria-label="${l}" title="${l}"><i style="background:${(K.tool === 'mark' ? INKM : INKC)[i]}"></i></button>`).join('')}</div>` +
    `<div class="kg">${['Thin', 'Medium', 'Thick'].map((l, i) => `<button class="kb kz" data-kz="${i}" aria-pressed="${K.z === i}" aria-label="${l}" title="${l}"><i style="--z:${5 + i * 5}px"></i></button>`).join('')}</div>`;
  $('ku').innerHTML =
    `<button class="kb" data-kx="undo" aria-label="Undo" title="Undo" ${K.H.length ? '' : 'disabled'}>${ico('undo')}</button><button class="kb" data-kx="redo" aria-label="Redo" title="Redo" ${K.F.length ? '' : 'disabled'}>${ico('redo')}</button>`;
  $('kmo').innerHTML = inkMenu
    .map(
      ([k, l]) =>
        `<button role="menuitemcheckbox" data-km="${k}" aria-checked="${K[k]}"><span>${K[k] ? ico('check8') : ''}</span>${l}</button>`,
    )
    .join('') + '<p>Tap with two fingers to undo, with three to redo.<br />When you write with a pen, double-tap with a finger for the eraser and back.</p>';
  // The pressed button was just redrawn, so the keyboard needs a new place to be
  if (had) $('kp').focus({ preventScroll: true });
}
I.check8 = '<path d="M5 12.500l4.5 4.500L19 7.5"/>';
function inkShow(n, old, S, w) {
  Object.assign(K, { n, old, S, w, from: [...S], H: [], F: [], top: 0, live: null, busy: false });
  K.T.clear();
  K.tool = 'pen';
  inkBar();
  $('kmo').hidden = true;
  if (!ink.open) {
    ink.showModal();
    if (navigator.locks) navigator.locks.request('leaves-ink', () => new Promise((r) => (K.free = r)));
  }
  inkSize();
  // Continue below what is there
  K.top = Math.max(0, inkEnd() - kc.clientHeight / K.k / 2);
  inkPaint(true);
}
const inkNew = (n) =>
  inkShow(n, null, [], Math.round(Math.max(340, Math.min(1000, innerWidth - (innerWidth > 820 ? 40 : 0)))));
async function inkMore(n, d) {
  const b = await blobIt(d);
  if (!b) return toast("This page isn't on this device yet. Connect to the internet and try again.");
  try {
    const { S, w } = await inkRead(b);
    inkShow(n, d.n, S, w);
  } catch (e) {
    toast('Another app changed this picture, so it can no longer be continued. You can add a new page.');
  }
}
const inkName = () => {
  const d = new Date(),
    p = (x) => String(x).padStart(2, '0');
  return `Handwriting ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())} ${Math.random().toString(36).slice(2, 6)}.png`;
};
// How many strokes at the start are the ones that were read before. 0 when one of them was erased.
const inkSame = () => (K.from.length && K.from.every((s, i) => K.S[i] === s) ? K.from.length : 0);
async function inkSave(o) {
  const nm = inkName(),
    b = await inkPng(o.S, o.w);
  await mPut(nm, b);
  let n = o.n;
  if (!n || !N.includes(n)) {
    n = {
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      t: '',
      b: '',
      g: tag ? [tag] : [],
      at: Date.now(),
      made: Date.now(),
    };
    N.push(n);
  }
  const url = URL.createObjectURL(b);
  if (o.old && n.img && n.img.n === o.old) {
    n.img = { n: nm };
    n.url = url;
  } else if (o.old && (n.im || []).some((d) => d.n === o.old)) {
    n.im = n.im.map((d) => (d.n === o.old ? { n: nm } : d));
    PU.set(nm, url);
  } else if (!n.img) {
    n.img = { n: nm };
    n.url = url;
  } else {
    n.im = [...(n.im || []), { n: nm }];
    PU.set(nm, url);
  }
  n.at = Date.now();
  await saveNow();
  await kvPut('inkd');
  if (o.auto && o.S.slice(o.same).some((s) => !s.m)) {
    IQ.push({ id: n.id, n: nm, k: o.same, old: o.old || '' });
    await kvPut('inkq', IQ);
  }
  return n;
}
async function inkDone() {
  if (K.busy) return;
  if (K.live) inkUp();
  clearTimeout(K.w8);
  const n = K.n,
    moved = K.S.length !== K.from.length || K.S.some((s, i) => s !== K.from[i]);
  if (!moved || (!K.S.length && !K.old)) {
    await kvPut('inkd');
    ink.close();
    return;
  }
  K.busy = true;
  try {
    if (!K.S.length) {
      // Everything on the page was erased
      const i = shots(n).findIndex((d) => d.n === K.old);
      await kvPut('inkd');
      ink.close();
      if (i >= 0) dropShot(n, i);
      return;
    }
    const m = await inkSave({ S: K.S, w: K.w, n, old: K.old, same: inkSame(), auto: K.auto });
    ink.close();
    if (cur === m && $('ed').open) {
      later();
      ed();
    } else {
      draw();
      open(m, false);
    }
    inkText();
  } catch (e) {
    toast('This page could not be saved. It is still here, so try again.');
  } finally {
    K.busy = false;
  }
}
// Every stroke is kept on the device at once, in case the app is closed before Done
function inkKeep(now) {
  clearTimeout(K.w8);
  const go = () =>
    K.S.length &&
    kvPut('inkd', {
      id: K.n && K.n.id,
      old: K.old,
      same: inkSame(),
      auto: K.auto,
      j: inkPack(K.S, K.w),
      at: Date.now(),
    });
  // Not in the middle of a line, that would make the pen hesitate
  const wait = () => (K.live && ink.open ? (K.w8 = setTimeout(wait, 250)) : go());
  now ? go() : (K.w8 = setTimeout(wait, 700));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ink.open && K.H.length && !K.busy) inkKeep(true);
});
async function inkRescue() {
  try {
    const d = await kvGet('inkd');
    if (!d || !d.j || ink.open) return;
    // Another window may be writing on it right now
    if (navigator.locks && (await navigator.locks.query()).held.some((l) => l.name === 'leaves-ink')) return;
    const { S, w } = inkUnpack(d.j);
    if (!S.length) return kvPut('inkd');
    await inkSave({ S, w, n: N.find((x) => x.id === d.id), old: d.old, same: d.same || 0, auto: d.auto });
    draw();
    toast('Handwriting that was cut off is saved.');
  } catch (e) {}
}
/* Handwriting into text. Google Drive reads the page, like text in a photo. Without internet it waits. */
let IQ = [],
  IR = false;
const inkCan = () => canGo() || (!!GK && navigator.onLine);
// With a key the AI reads it. If that does not work now, Google Drive does.
async function inkReads(b) {
  if (GK)
    try {
      return await aiRead(b);
    } catch (e) {
      if (!canGo()) throw e;
    }
  return driveRead(b, 'image/png');
}
const inkWait = (nm) => IQ.some((x) => x.n === nm);
async function inkFlat(S) {
  const b = S.reduce(
      (m, s) => [
        Math.min(m[0], s.b[0]),
        Math.min(m[1], s.b[1]),
        Math.max(m[2], s.b[2]),
        Math.max(m[3], s.b[3]),
      ],
      [1e9, 1e9, 0, 0],
    ),
    w = b[2] - b[0] + 80,
    h = b[3] - b[1] + 80,
    z = Math.min(2.5, 2400 / w, Math.sqrt(12e6 / (w * h))),
    c = document.createElement('canvas');
  c.width = w * z;
  c.height = h * z;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.setTransform(z, 0, 0, z, (40 - b[0]) * z, (40 - b[1]) * z);
  inkAll(g, S, '#000');
  return new Promise((r) => c.toBlob(r, 'image/png'));
}
function inkAdd(n, q, t, all) {
  const was = n.b,
    m = all[q.old] || '',
    set = (b) => {
      n.b = b;
      n.at = Date.now();
      save();
      if (cur === n && $('ed').open) {
        const x = $('ex'),
          p = x.selectionStart;
        x.value = b;
        if (document.activeElement === x) x.setSelectionRange(p, p);
        ed();
        if (docked()) draw();
      } else draw();
    },
    end = (b) => (b.trim() ? b.replace(/\s+$/, '') + '\n\n' : '') + t;
  delete all[q.old];
  // The whole page was read again: its new text takes the place of the old one, unless that was edited by hand
  if (q.old && !q.k && m && was.includes(m)) {
    all[q.n] = t;
    set(was.replace(m, () => t));
  } else if (q.old && !q.k && was.trim()) {
    toast('Your handwriting changed. The text below it was left as it is.', () => {
      all[q.n] = t;
      kvPut('inkx', all);
      set(end(n.b));
    });
    $('toast').querySelector('button').textContent = 'Add the new text';
    return;
  } else {
    all[q.n] = m && was.includes(m) && was.trimEnd().endsWith(m) ? m + '\n\n' + t : q.k ? '' : t;
    set(end(was));
  }
  toast('Your handwriting is written out below', () => set(was));
}
async function inkText() {
  if (IR || !IQ.length || !inkCan()) return;
  IR = true;
  try {
    while (IQ.length && inkCan()) {
      const q = IQ[0],
        n = N.find((x) => x.id === q.id),
        d = n && shots(n).find((x) => x.n === q.n);
      let done = true;
      if (d)
        try {
          const { S } = await inkRead(await blobIt(d)),
            t = await inkReads(await inkFlat(S.slice(q.k).filter((s) => !s.m)));
          if (N.includes(n) && shots(n).some((x) => x.n === q.n)) {
            if (t) {
              const all = (await kvGet('inkx')) || {};
              inkAdd(n, q, t, all);
              await kvPut('inkx', all);
            } else toast('No words found in this handwriting.');
          }
        } catch (e) {
          q.bad = (q.bad || 0) + 1;
          done = q.bad > 2 && e.code !== 'net';
          if (done) toast('Your handwriting could not be read. Press "Turn into text" to try again.');
        }
      if (done) IQ.shift();
      await kvPut('inkq', IQ);
      if (cur && n === cur && $('ed').open && !write) ed(true);
      if (!done) break;
    }
  } finally {
    IR = false;
  }
}
const inkAgain = async (n, d) => {
  if (inkWait(d.n)) return inkText();
  IQ.push({ id: n.id, n: d.n, k: 0, old: d.n });
  await kvPut('inkq', IQ);
  ed();
  if (!inkCan()) toast('This needs internet, and Google Drive or an AI key.');
  inkText();
};
addEventListener('online', () => setTimeout(inkText, 2000));
/* Buttons */
Object.assign(A, { newink: () => inkNew(null), ink2: () => inkNew(cur) });
ink.addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.km) {
    K[d.km] = !K[d.km];
    if (d.km === 'finger') ls('leaves-pen', K.finger ? '2' : '1');
    else ls(d.km === 'lines' ? 'leaves-lines' : 'leaves-inktext', K[d.km] ? 'on' : 'off');
    inkView();
  } else if (d.kx !== 'more') $('kmo').hidden = true;
  if (d.kt) K.tool = d.kt;
  else if (d.kc) {
    K.c = +d.kc;
    if (K.tool === 'rub') K.tool = 'pen';
  } else if (d.kz) K.z = +d.kz;
  else if (d.kx === 'more') {
    $('kmo').hidden = !$('kmo').hidden;
    return;
  } else if (d.kx === 'done') return void inkDone();
  else if (d.kx) return inkStep(d.kx === 'undo');
  inkBar();
});
ink.addEventListener('cancel', (e) => {
  e.preventDefault();
  inkDone();
});
ink.addEventListener('close', () => {
  if (K.free) K.free();
  K.L.clear();
  for (const c of [kc, kl]) c.width = c.height = 0;
});
ink.addEventListener('keydown', (e) => {
  e.stopPropagation();
  const c = e.ctrlKey || e.metaKey,
    k = e.key.toLowerCase();
  if (e.key === 'Escape') {
    e.preventDefault();
    inkDone();
  } else if (c && (k === 'z' || k === 'y')) {
    e.preventDefault();
    inkStep(k === 'z' && !e.shiftKey);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    K.top += (e.key === 'ArrowDown' ? 90 : -90) / K.k;
    inkPaint(true);
  }
});
/* Export: Word files are made here on the device. Google Docs and PDF files are made by the person's own Drive from that same Word file. */
const XT = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })(),
  crc = (b) => {
    let c = ~0;
    for (let i = 0; i < b.length; i++) c = XT[(c ^ b[i]) & 255] ^ (c >>> 8);
    return ~c >>> 0;
  };
async function zipUp(F, type = 'application/zip') {
  const E = new TextEncoder(),
    out = [],
    dir = [];
  let at = 0;
  const d = new Date(),
    dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  for (const [name, v] of F) {
    const nm = E.encode(name),
      raw = typeof v === 'string' ? E.encode(v) : new Uint8Array(await v.arrayBuffer());
    let z = raw,
      how = 0;
    if (typeof v === 'string' && raw.length > 400 && window.CompressionStream)
      try {
        const c = new Uint8Array(
          await new Response(
            new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw')),
          ).arrayBuffer(),
        );
        if (c.length < raw.length) {
          z = c;
          how = 8;
        }
      } catch (e) {}
    const h = new DataView(new ArrayBuffer(30)),
      k = crc(raw);
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x800, true);
    h.setUint16(8, how, true);
    h.setUint16(10, tm, true);
    h.setUint16(12, dt, true);
    h.setUint32(14, k, true);
    h.setUint32(18, z.length, true);
    h.setUint32(22, raw.length, true);
    h.setUint16(26, nm.length, true);
    out.push(h.buffer, nm, z);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x800, true);
    c.setUint16(10, how, true);
    c.setUint16(12, tm, true);
    c.setUint16(14, dt, true);
    c.setUint32(16, k, true);
    c.setUint32(20, z.length, true);
    c.setUint32(24, raw.length, true);
    c.setUint16(28, nm.length, true);
    c.setUint32(42, at, true);
    dir.push(c.buffer, nm);
    at += 30 + nm.length + z.length;
  }
  const sz = dir.reduce((a, x) => a + x.byteLength, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, F.length, true);
  e.setUint16(10, F.length, true);
  e.setUint32(12, sz, true);
  e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e.buffer], { type });
}
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xm = (s) =>
    (s.toWellFormed ? s.toWellFormed() : s)
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
      .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  rtl = (s) => {
    const m = s.match(/\p{L}/u);
    return !!m && /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(m[0]);
  };
const blobOf = async (n, k) => {
  const d = n[k];
  if (!d) return null;
  if (d instanceof Blob) return d;
  let b = await mGet(d.n).catch(() => null);
  if (!b && d.id && navigator.onLine && SY.folder)
    try {
      b = await (await api('files/' + d.id + '?alt=media')).blob();
      await mPut(d.n, b);
    } catch (e) {}
  return b || null;
};
async function photo(d) {
  const b = d instanceof Blob ? d : await blobIt(d);
  if (!b) return null;
  try {
    const m = await createImageBitmap(b),
      jp = b.type === 'image/jpeg' || b.type === 'image/png',
      k = Math.min(1, 2000 / Math.max(m.width, m.height));
    if (jp && k === 1) return { b, w: m.width, h: m.height, x: b.type === 'image/png' ? 'png' : 'jpg' };
    const c = document.createElement('canvas');
    c.width = Math.round(m.width * k);
    c.height = Math.round(m.height * k);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(m, 0, 0, c.width, c.height);
    return {
      b: await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88)),
      w: c.width,
      h: c.height,
      x: 'jpg',
    };
  } catch (e) {
    return null;
  }
}
function runs(s, extra = '') {
  const R = rtl(s) ? '<w:rtl/>' : '',
    one = (t, p = '') =>
      t
        ? `<w:r>${p || extra || R ? `<w:rPr>${extra}${p}${R}</w:rPr>` : ''}<w:t xml:space="preserve">${xm(t)}</w:t></w:r>`
        : '';
  let o = '',
    i = 0;
  for (const m of s.matchAll(/\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|`([^`]+)`|\[\[([^\]]+)\]\]|~~([^~]+)~~/g)) {
    o += one(s.slice(i, m.index));
    o += m[1]
      ? one(m[1], '<w:b/><w:bCs/>')
      : m[2]
        ? one(m[2], '<w:i/><w:iCs/>')
        : m[3]
          ? one(m[3], '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>')
          : m[4]
            ? one(m[4])
            : one(m[5], '<w:strike/>');
    i = m.index + m[0].length;
  }
  return o + one(s.slice(i));
}
const para = (s, style = '', pp = '', extra = '') =>
  `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${pp}${rtl(s) ? '<w:bidi/>' : ''}</w:pPr>${runs(s, extra)}</w:p>`;
// Lines that follow each other stay together, as in a poem
function bodyX(b, num) {
  const o = [];
  let P = [],
    ol = 0;
  const fp = () => {
    if (!P.length) return;
    const s = P.join('\n');
    o.push(
      `<w:p>${rtl(s) ? '<w:pPr><w:bidi/></w:pPr>' : ''}${P.map((l, i) => (i ? '<w:r><w:br/></w:r>' : '') + runs(l)).join('')}</w:p>`,
    );
    P = [];
  };
  const A = b.replace(/\s+$/, '').split('\n'),
    isRow = (l) => /^\s*\|.*\|\s*$/.test(l || '');
  let to = 0;
  for (const [i, l] of A.entries()) {
    let m;
    if (i < to) continue;
    // The marks around a block of code
    if (/^```/.test(l)) {
      fp();
      continue;
    }
    if (isRow(l) && /^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(A[i + 1] || '')) {
      fp();
      for (to = i + 2; isRow(A[to]); ) to++;
      const R = [l, ...A.slice(i + 2, to)].map((r) => r.trim().replace(/^\||\|$/g, '').split('|')),
        n = Math.max(...R.map((r) => r.length)),
        w = Math.floor(9000 / n);
      o.push(
        `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((k) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="BBBBBB"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(n)}</w:tblGrid>${R.map((r, j) => `<w:tr>${Array.from({ length: n }, (_, k) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr><w:p>${runs(j || !(r[k] || '').trim() || /\*/.test(r[k]) ? (r[k] || '').trim() : `**${r[k].trim()}**`)}</w:p></w:tc>`).join('')}</w:tr>`).join('')}</w:tbl><w:p/>`,
      );
      continue;
    }
    const isO = /^\s*\d+[.)] /.test(l);
    if (!isO && l.trim()) ol = 0;
    if ((m = l.match(/^\s*[-*] \[([ xX])\] ?(.*)/))) {
      fp();
      o.push(para((m[1] === ' ' ? '\u2610 ' : '\u2611 ') + m[2], 'Tick'));
    } else if ((m = l.match(/^\s*[-*] (.*)/))) {
      fp();
      o.push(para(m[1], 'Bul', '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'));
    } else if (isO) {
      fp();
      if (!ol) ol = num();
      o.push(
        para(
          l.replace(/^\s*\d+[.)] /, ''),
          'Bul',
          `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${ol}"/></w:numPr>`,
        ),
      );
    } else if ((m = l.match(/^(#{1,4}) (.*)/))) {
      fp();
      o.push(para(m[2], m[1].length > 1 ? 'Heading3' : 'Heading2'));
    } else if (/^(---+|\*\*\*+)$/.test(l.trim())) {
      fp();
      o.push(
        '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="BBBBBB"/></w:pBdr></w:pPr></w:p>',
      );
    } else if ((m = l.match(/^> ?(.*)/))) {
      fp();
      o.push(para(m[1], 'Quote'));
    } else if (!l.trim()) fp();
    else P.push(l);
  }
  fp();
  return o.join('');
}
const metaOf = (n) =>
  [
    new Date(made(n)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    ...tagsOf(n).filter((t) => !yr(t)),
  ].join(', ');
async function docx(L, { br = true, meta = true } = {}) {
  let nums = 1,
    pics = 0;
  const media = [],
    rel = [],
    num = () => ++nums,
    out = [];
  for (const [i, n] of L.entries()) {
    const first = n.b.split('\n')[0].trim(),
      pb = i && br ? '<w:pageBreakBefore/>' : '';
    if (n.t) out.push(para(n.t, 'Heading1', pb));
    else if (pb)
      out.push(`<w:p><w:pPr>${pb}<w:spacing w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>`);
    else if (i) out.push('<w:p><w:pPr><w:pStyle w:val="Gap"/></w:pPr></w:p>');
    if (meta) out.push(para(metaOf(n), 'Meta'));
    for (const d of shots(n)) {
      const p = await photo(d);
      if (!p) continue;
      const id = ++pics,
        k = Math.min(1, 468 / (p.w * 0.75), 560 / (p.h * 0.75)),
        W = Math.round(p.w * 0.75 * k * 12700),
        H2 = Math.round(p.h * 0.75 * k * 12700),
        f = `image${id}.${p.x}`;
      media.push(['word/media/' + f, p.b]);
      rel.push(
        `<Relationship Id="rP${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${f}"/>`,
      );
      out.push(
        `<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${W}" cy="${H2}"/><wp:docPr id="${id}" name="Photo ${id}" descr="${xm(name(n)).slice(0, 120)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="Photo ${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rP${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${H2}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`,
      );
    }
    if (n.audio) out.push(para(`Voice recording, ${mmss(n.sec || 0)}`, 'Meta'));
    out.push(bodyX(n.b, num));
  }
  const NS =
      'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"',
    X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',
    st = (id, nm, pp, rp, based = 'Normal') =>
      `<w:style w:type="paragraph"${id === 'Normal' ? ' w:default="1"' : ''} w:styleId="${id}"><w:name w:val="${nm}"/>${id === 'Normal' ? '' : `<w:basedOn w:val="${based}"/><w:next w:val="Normal"/>`}<w:qFormat/><w:pPr>${pp}</w:pPr><w:rPr>${rp}</w:rPr></w:style>`,
    sz = (n, b) => `${b ? '<w:b/><w:bCs/>' : ''}<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`,
    ab = (id, f, t, fn = '') =>
      `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${f}"/><w:lvlText w:val="${t}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="500" w:hanging="300"/></w:pPr>${fn}</w:lvl></w:abstractNum>`;
  return zipUp(
    [
      [
        '[Content_Types].xml',
        X +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>',
      ],
      [
        '_rels/.rels',
        X +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      ],
      [
        'word/_rels/document.xml.rels',
        X +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rN" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>${rel.join('')}</Relationships>`,
      ],
      [
        'word/styles.xml',
        X +
          `<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/>${sz(23)}</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>${st('Normal', 'Normal', '', '')}${st('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="0" w:after="60"/><w:outlineLvl w:val="0"/>', sz(36, 1))}${st('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/>', sz(28, 1))}${st('Heading3', 'heading 3', '<w:keepNext/><w:spacing w:before="200" w:after="60"/><w:outlineLvl w:val="2"/>', sz(24, 1))}${st('Meta', 'Note details', '<w:spacing w:after="240"/>', '<w:color w:val="666666"/>' + sz(19))}${st('Gap', 'Space between notes', '<w:spacing w:before="360" w:after="0"/>', '')}${st('Quote', 'Quote', '<w:ind w:left="400"/>', '<w:color w:val="444444"/>')}${st('Bul', 'List item', '<w:spacing w:after="60"/>', '')}${st('Tick', 'Tick item', '<w:spacing w:after="60"/>', '')}</w:styles>`,
      ],
      [
        'word/numbering.xml',
        X +
          `<w:numbering ${NS}>${ab(0, 'bullet', '\u2022')}${ab(1, 'decimal', '%1.')}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${Array.from({ length: nums - 1 }, (_, i) => `<w:num w:numId="${i + 2}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`).join('')}</w:numbering>`,
      ],
      [
        'word/document.xml',
        X +
          `<w:document ${NS}><w:body>${out.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1270" w:bottom="1440" w:left="1270" w:header="700" w:footer="700" w:gutter="0"/></w:sectPr></w:body></w:document>`,
      ],
      ...media,
    ],
    DOCX,
  );
}
// Google gives Docs their own ids, so this one asks for none
async function mkdoc(nm, blob) {
  const meta = { name: nm, mimeType: GDOC, parents: [await sub('Exports')] };
  if (blob.size > 4e6) {
    const u = await api('files?uploadType=resumable&fields=id,webViewLink', {
        method: 'POST',
        up: true,
        body: JSON.stringify(meta),
        headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': DOCX },
      }),
      at = u.headers.get('Location'),
      x = await fetch(at, { method: 'PUT', body: blob, headers: { 'Content-Type': DOCX } });
    if (!x.ok) throw oops('http' + x.status);
    return x.json();
  }
  return (
    await api('files?uploadType=multipart&fields=id,webViewLink', {
      method: 'POST',
      ...multi(meta, blob, DOCX),
    })
  ).json();
}
async function pdfOf(nm, blob) {
  const d = await mkdoc(nm, blob);
  try {
    return new Blob([await (await api(`files/${d.id}/export?mimeType=application/pdf`)).blob()], {
      type: 'application/pdf',
    });
  } finally {
    await api(
      'files/' + d.id,
      { method: 'PATCH', body: '{"trashed":true}', headers: { 'Content-Type': 'application/json' } },
      [404, 403],
    ).catch(() => {});
  }
}
/* The sheet */
let XNM = '',
  XP = [],
  XO = { one: 1, br: 1, meta: 1, ...JSON.parse(ls('leaves-export') || '{}') },
  XB = 0,
  XR = null;
const titleOf = (n) => san(n.t || name(n).slice(0, 60)) || 'Note',
  xname = () =>
    XNM ? san(XNM) || 'Collection' : XP.length === 1 ? titleOf(XP[0]) : `Leaves, ${XP.length} notes`,
  canGo = () =>
    !!SY.folder &&
    navigator.onLine &&
    !!SY.auth &&
    !!(SY.auth.rt || SY.at) &&
    !['auth', 'other', 'scope', 'help', 'secret'].includes(SY.err);
function expDraw(msg) {
  const m = XP.length > 1,
    on = canGo(),
    row = (k, l, s, dis) =>
      `<button class="xr" data-x="${k}" ${dis ? 'disabled' : ''}>${XI[k]}<span><b>${l}</b><small>${s}</small></span></button>`,
    ck = (k, l) =>
      `<label class="xc"><input type="checkbox" data-xo="${k}" ${XO[k] ? 'checked' : ''}><span>${l}</span></label>`,
    no = 'Needs internet and your Google Drive';
  $('xh').textContent = m ? `Export ${XP.length} notes` : 'Export this note';
  $('xb').innerHTML = XB
    ? `<div class="sys go" style="--dot:var(--busy)"><span role="status">${esc(msg || 'Making it')}</span></div>`
    : XR
      ? `<div class="sys" style="--dot:var(--ok)"><span role="status">${esc(XR.say)}</span></div><div class="syr">${XR.url ? `<a class="nw" href="${esc(XR.url)}" target="_blank" rel="noopener">${esc(XR.go)}</a>` : ''}${XR.file ? `<button class="nw" data-x="save">Save again</button>${XR.can ? '<button class="b" data-x="share">Share</button>' : ''}` : ''}<button class="b" data-x="more">Export another way</button></div>`
      : `${msg ? `<p role="alert" class="xe">${esc(msg)}</p>` : ''}${m ? `<div class="seg" role="group" aria-label="How many files"><button data-x="one" aria-pressed="${!!XO.one}">All in one file</button><button data-x="each" aria-pressed="${!XO.one}">A file for each</button></div>` : ''}<div class="xl">${row('gdoc', m && !XO.one ? 'Google Docs' : 'Google Doc', on ? 'Goes in the Exports folder in your notes folder' : no, !on)}${row('word', 'Word', 'A .docx file')}${row('pdf', 'PDF', on ? 'Your Google Drive makes the file' : 'Opens printing, where you choose Save as PDF')}${row('print', 'Print', 'On paper, or save as PDF')}${row('zip', 'Markdown', 'A zip with photos and recordings, for backup or another app')}</div>${ck('meta', 'Show date and tags')}${m && XO.one ? ck('br', 'Start each note on a new page') : ''}`;
}
function expOpen(P, nm = '') {
  const k0 = P.length;
  P = P.filter((n) => !n.lk);
  if (!P.length) {
    if (k0) toast('Locked notes are not exported. Take the lock off first.');
    return;
  }
  XNM = P.length > 1 ? nm : '';
  XP = P;
  XR = null;
  XB = 0;
  expDraw();
  $('xp').showModal();
}
const give = (b, nm) => {
    const u = URL.createObjectURL(b),
      a = document.createElement('a');
    a.href = u;
    a.download = nm;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 6e4);
  },
  uniq = () => {
    const s = new Set();
    return (x) => {
      let y = x,
        i = 2;
      while (s.has(y.toLowerCase())) y = x + ' ' + i++;
      s.add(y.toLowerCase());
      return y;
    };
  };
async function printOut() {
  const m = XP.length > 1,
    U = [];
  let h = '';
  for (const [i, n] of XP.entries()) {
    let im = '';
    for (const d of shots(n)) {
      const b = d instanceof Blob ? d : await blobIt(d);
      if (b) {
        const u = URL.createObjectURL(b);
        U.push(u);
        im += `<img src="${u}" alt="">`;
      }
    }
    h += `<article class="${i && (!XO.one || XO.br) ? 'pb' : ''}">${n.t ? `<h1 dir="auto">${esc(n.t)}</h1>` : ''}${XO.meta ? `<p class="pm">${esc(metaOf(n))}</p>` : ''}${im}<div class="md" dir="auto">${md(n.b)}</div></article>`;
  }
  $('prn').innerHTML = h;
  await Promise.all([...$('prn').querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  $('xp').close();
  const t = document.title;
  document.title = xname();
  const done = () => {
    document.title = t;
    $('prn').innerHTML = '';
    U.forEach((u) => URL.revokeObjectURL(u));
    removeEventListener('afterprint', done);
  };
  addEventListener('afterprint', done);
  await nap(80);
  print();
}
async function expDo(k) {
  if (k === 'print' || (k === 'pdf' && !canGo())) return printOut();
  const P = XP,
    m = P.length > 1,
    o = { br: !!XO.br, meta: !!XO.meta },
    each = m && !XO.one,
    step = (i) => {
      const e = $('xb').querySelector('[role=status]');
      if (e && XB) e.textContent = `Making ${i} of ${P.length}`;
    };
  XB = 1;
  expDraw();
  try {
    let R;
    if (k === 'zip') {
      const F = [],
        u = uniq(),
        um = uniq();
      for (const [i, n] of P.entries()) {
        if (i % 20 === 0) step(i + 1);
        const c = { ...n };
        for (const q of ['img', 'audio']) {
          const b = n[q] && (await blobOf(n, q));
          if (b) {
            const nm = n[q].n || `${titleOf(n)}.${EXT[b.type.split(';')[0]] || 'bin'}`,
              x = nm.lastIndexOf('.'),
              z = um(nm.slice(0, x)) + nm.slice(x);
            F.push(['Media/' + z, b]);
            c[q] = { n: z };
          } else if (n[q] && n[q].n) c[q] = { n: n[q].n };
        }
        if (n.im) {
          c.im = [];
          for (const d of n.im) {
            const b = await blobIt(d),
              x = d.n.lastIndexOf('.'),
              z = um(d.n.slice(0, x)) + d.n.slice(x);
            if (b) F.push(['Media/' + z, b]);
            c.im.push({ n: z });
          }
        }
        const fn = u(titleOf(n)) + '.md';
        F.push([fn, toText(c, fn)]);
      }
      R = { file: await zipUp(F), nm: xname() + '.zip' };
    } else if (!each) {
      const w = await docx(P, o);
      if (k === 'word') R = { file: w, nm: xname() + '.docx' };
      else if (k === 'pdf') R = { file: await pdfOf(xname(), w), nm: xname() + '.pdf' };
      else {
        const d = await mkdoc(xname(), w);
        R = {
          url: d.webViewLink || 'https://docs.google.com/document/d/' + d.id + '/edit',
          go: 'Open the Google Doc',
          say: 'Your Google Doc is ready.',
        };
      }
    } else {
      const u = uniq(),
        F = [];
      let i = 0;
      if (k !== 'word') await sub('Exports');
      await pool(
        P.map((n) => [n, u(titleOf(n))]),
        k === 'word' ? 1 : 3,
        async ([n, t]) => {
          step(++i);
          const w = await docx([n], o);
          if (k === 'word') F.push([t + '.docx', w]);
          else if (k === 'pdf') F.push([t + '.pdf', await pdfOf(t, w)]);
          else await mkdoc(t, w);
        },
      );
      R =
        k === 'gdoc'
          ? {
              url: 'https://drive.google.com/drive/folders/' + (await sub('Exports')),
              go: 'Open the folder',
              say: `${P.length} Google Docs are ready.`,
            }
          : { file: await zipUp(F), nm: xname() + '.zip' };
    }
    if (R.file) {
      R.say = `${R.nm} is saved.`;
      const f = new File([R.file], R.nm, { type: R.file.type });
      R.f = f;
      try {
        R.can = !!navigator.canShare && navigator.canShare({ files: [f] });
      } catch (e) {}
      give(R.file, R.nm);
    }
    XB = 0;
    XR = R;
    if ($('xp').open) expDraw();
    else toast(R.say);
  } catch (e) {
    XB = 0;
    const s =
      k === 'pdf' && /^http4/.test(e.code || '')
        ? 'Google could not make this PDF, it may be too long. Use Print and choose Save as PDF, or export fewer notes.'
        : STOPS.includes(e.code)
          ? 'Google Drive did not answer. Check the Google Drive panel, or use Word or Print.'
          : 'That did not work. Your notes are fine. Try another way.';
    if ($('xp').open) expDraw(s);
    else toast(s);
  }
}
$('xp').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-x]');
  if (e.target === $('xp')) {
    $('xp').close();
    return;
  }
  if (!b) return;
  const k = b.dataset.x;
  if (k === 'x') $('xp').close();
  else if (k === 'one' || k === 'each') {
    XO.one = k === 'one' ? 1 : 0;
    ls('leaves-export', JSON.stringify(XO));
    expDraw();
  } else if (k === 'more') {
    XR = null;
    expDraw();
  } else if (k === 'save') give(XR.file, XR.nm);
  else if (k === 'share') navigator.share({ files: [XR.f] }).catch(() => {});
  else if (!XB) expDo(k);
});
$('xp').addEventListener('change', (e) => {
  const k = e.target.dataset.xo;
  if (k) {
    XO[k] = e.target.checked ? 1 : 0;
    ls('leaves-export', JSON.stringify(XO));
  }
});
A.export = () => cur && expOpen([cur]);
/* Older versions. Drive keeps every save for about 30 days. Before each new round of writing the app asks it to keep the last one for good. */
async function pinOld(n, f) {
  if (SY.many || !f.headRevisionId || Date.now() - Date.parse(n.rv || 0) < 36e5) return;
  await api(
    `files/${n.f}/revisions/${f.headRevisionId}`,
    { method: 'PATCH', body: '{"keepForever":true}', headers: { 'Content-Type': 'application/json' } },
    [400, 403, 404],
  ).catch(() => {});
}
let VN = null,
  VL = [],
  VC = null;
const VT = new Map();
function lineDiff(a, b) {
  const A = a.split('\n'),
    B = b.split('\n');
  if (A.length * B.length > 4e5) return B.map((x) => [' ', x]);
  const L = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--)
    for (let j = B.length - 1; j >= 0; j--)
      L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const o = [];
  let i = 0,
    j = 0;
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && A[i] === B[j]) {
      o.push([' ', A[i]]);
      i++;
      j++;
    } else if (i < A.length && (j >= B.length || L[i + 1][j] >= L[i][j + 1])) o.push(['-', A[i++]]);
    else o.push(['+', B[j++]]);
  }
  return o;
}
async function verOpen(n) {
  if (!n) return;
  VN = n;
  VL = [];
  VC = null;
  $('vrb').innerHTML =
    '<div class="sys go" style="--dot:var(--busy)"><span role="status">Looking for older versions</span></div>';
  $('vr').showModal();
  const say = (t) => {
    $('vrb').innerHTML = `<p>${t}</p>`;
  };
  if (!canGo())
    return say('Older versions are kept in your Google Drive. Connect it, or go online, to see them.');
  if (!n.f || n.x)
    return say(
      'This note has no older versions yet. They appear once it has been saved to Drive and changed.',
    );
  try {
    const R = (
        (
          await (
            await api(`files/${n.f}/revisions?pageSize=1000&fields=revisions(id,md5Checksum,modifiedTime)`)
          ).json()
        ).revisions || []
      )
        .map((r) => ({ ...r, t: Date.parse(r.modifiedTime) }))
        .reverse(),
      seen = new Set([n.md5]);
    let last = Infinity;
    for (const r of R) {
      if (seen.has(r.md5Checksum)) continue;
      if (last - r.t < 5 * 6e4 && r !== R[R.length - 1]) continue;
      seen.add(r.md5Checksum);
      last = r.t;
      VL.push(r);
    }
    if (VN !== n) return;
    if (!VL.length) return say('This note has no older versions yet.');
    verDraw();
  } catch (e) {
    say('Google Drive did not answer. Try again in a moment.');
  }
}
const verText = async (r) => {
  const k = VN.f + r.id;
  if (!VT.has(k)) VT.set(k, await (await api(`files/${VN.f}/revisions/${r.id}?alt=media`)).text());
  return fromText(VT.get(k), VN.fn || '');
};
function verDraw() {
  const n = VN;
  if (!VC) {
    $('vrb').innerHTML = `<p>Pick one to see what is different from now.</p><div class="vl8">${VL.slice(0, 80)
      .map(
        (r, i) => `<button class="mr" data-vi="${i}"><b>${full8(r.t)}</b><small>${ago(r.t)}</small></button>`,
      )
      .join('')}</div>`;
    return;
  }
  const o = VC.o,
    df = lineDiff((o.t ? o.t + '\n\n' : '') + o.b, (n.t ? n.t + '\n\n' : '') + n.b);
  $('vrb').innerHTML =
    `<p>From ${full8(VC.r.t)}. Lines you have since <span class="vm">taken out</span> and <span class="vp8">added</span> are marked.</p><div class="vd" dir="auto">${df.map(([k, l]) => (k === ' ' ? `<div>${esc(l) || '&nbsp;'}</div>` : k === '-' ? `<div class="vm">${esc(l) || '&nbsp;'}</div>` : `<div class="vp8">${esc(l) || '&nbsp;'}</div>`)).join('')}</div><div class="syr"><button class="nw" data-vb="use">Bring this one back</button><button class="b" data-vb="copy">Keep it as a new note</button><button class="b" data-vb="list">Other versions</button></div>`;
  $('vrb').scrollTop = 0;
}
$('vr').addEventListener('click', async (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('vr') || (b && b.dataset.vx !== undefined)) {
    $('vr').close();
    return;
  }
  if (!b) return;
  const d = b.dataset,
    n = VN;
  if (d.vi) {
    b.disabled = true;
    try {
      const r = VL[+d.vi];
      VC = { r, o: await verText(r) };
      verDraw();
    } catch (x) {
      b.disabled = false;
      toast('That version could not be opened.');
    }
  } else if (d.vb === 'list') {
    VC = null;
    verDraw();
  } else if (d.vb === 'copy') {
    const o = VC.o;
    $('vr').close();
    N.push({
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      t: (o.t || name(n)) + ' (older)',
      b: o.b,
      g: [...o.g],
      at: Date.now(),
      made: o.made || made(n),
    });
    save();
    draw();
    toast('Saved as a new note');
  } else if (d.vb === 'use') {
    const o = VC.o,
      was = { t: n.t, b: n.b, g: n.g };
    n.t = o.t;
    n.b = o.b;
    n.g = o.g;
    n.at = Date.now();
    $('vr').close();
    const show = () => {
      save();
      if (cur === n) {
        $('et').value = n.t;
        $('ex').value = n.b;
        ed();
      }
      later();
      draw();
    };
    show();
    toast('The older version is back', () => {
      Object.assign(n, was);
      n.at = Date.now();
      show();
    });
  }
});
A.versions = () => verOpen(cur);
/* Collections: notes in an order you choose, kept in one small file in the notes folder */
// Ids from the shared file go into the page, so only plain ones are accepted
const okId = (x) => /^[\w-]{1,40}$/.test(x);
let COL = [],
  CI = '',
  CDY = false,
  BR = null,
  BRv = '';
const COLF = 'Leaves collections.json';
const byRef = () => {
    const k = LV + '|' + N.length;
    if (BRv !== k) {
      BRv = k;
      BR = new Map();
      for (const n of N) {
        BR.set(n.id, n);
        if (n.nf) BR.set(n.nf, n);
        if (n.f) BR.set(n.f, n);
      }
    }
    return BR;
  },
  refOf = (n) => n.f || n.nf || n.id,
  colNotes = (c) => {
    const m = byRef(),
      s = new Set();
    return c.items.map((i) => m.get(i.r)).filter((n) => n && !s.has(n) && s.add(n));
  },
  colLive = () => COL.filter((c) => !c.del).sort((a, b) => b.at - a.at),
  colGet = (id) => COL.find((c) => c.id === id && !c.del),
  colWords = (L) => L.reduce((s, n) => s + words(n), 0),
  num8 = (x) => x.toLocaleString('en-US');
const colSave = async (c) => {
    if (c) {
      c.at = Date.now();
    }
    CDY = true;
    await kvPut('cols', COL);
    chan && chan.postMessage({ cols: 1 });
    wantSync();
  },
  colSet = (c, L) => {
    const m = byRef(),
      keep = c.items.filter((i) => !m.has(i.r));
    c.items = [...L.map((n) => ({ r: refOf(n), t: n.lk ? 'Locked note' : name(n).slice(0, 60) })), ...keep];
  };
const colFresh = () => {
  const m = byRef();
  for (const c of COL)
    for (const i of c.items) {
      const n = m.get(i.r);
      if (n && n.f && i.r !== n.f) i.r = n.f;
    }
};
// One small shared file: take what is new from it, then write what is new here
async function shareFile(nm, key, get, merge, empty) {
  const f = (await query(`'${SY.folder.id}' in parents and trashed=false and name='${nm}'`))[0],
    s = (await kvGet(key)) || {};
  let h = s.h;
  if (f && f.md5Checksum !== s.md5) {
    const t = await (await api(`files/${f.id}?alt=media`)).text();
    h = hsh(t);
    try {
      await merge(JSON.parse(t));
    } catch (e) {
      if (e.code) throw e;
    }
  }
  const mine = get();
  if (empty() && !f) return;
  if (f && hsh(mine) === h) {
    await kvPut(key, { md5: f.md5Checksum, h });
    return;
  }
  const b = new Blob([mine]),
    r = f
      ? await (
          await api(`files/${f.id}?uploadType=multipart&fields=${FIE}`, {
            method: 'PATCH',
            ...multi({}, b, 'application/json'),
          })
        ).json()
      : await mkfile({ name: nm, parents: [SY.folder.id] }, b, 'application/json');
  await kvPut(key, { md5: r.md5Checksum, h: hsh(mine) });
}
const colSync = async () => {
  CDY = false;
  colFresh();
  await shareFile(
    COLF,
    'colsM',
    () =>
      JSON.stringify(
        {
          about: 'Collections of the Leaves notes app. Each one lists notes by their Drive file.',
          secs: [...SEC]
            .filter((s) => s.at)
            .map(({ id, name, tags, n, at, del }) => ({
              id,
              name,
              tags: del ? [] : tags,
              n,
              at,
              ...(del ? { del } : {}),
            }))
            .sort((a, b) => (a.id < b.id ? -1 : 1)),
          cols: COL.map(({ id, name, at, del, items }) => ({
            id,
            name,
            at,
            ...(del ? { del } : {}),
            items: del ? [] : items,
          })).sort((a, b) => (a.id < b.id ? -1 : 1)),
        },
        null,
        1,
      ),
    async (o) => {
      await secMerge(o.secs);
      let ch = false;
      for (const c of o.cols || []) {
        if (!c || !c.id || !okId(c.id) || !Array.isArray(c.items)) continue;
        const m = COL.find((x) => x.id === c.id);
        if (!m) {
          COL.push(c);
          ch = true;
        } else if (c.at > m.at) {
          Object.assign(m, c);
          if (!c.del) delete m.del;
          ch = true;
        }
      }
      if (ch) {
        await kvPut('cols', COL);
        if (view === 'cols') draw();
      }
    },
    () => !COL.length && !SEC.length,
  );
  await kvPut('cols', COL);
};
const colNew = (nm) => {
  const c = {
    id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: nm || 'New collection',
    items: [],
    at: Date.now(),
  };
  COL.push(c);
  return c;
};
const gripI =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.600"/></svg>';
function cols() {
  const v = $('v'),
    c = CI && colGet(CI);
  if (!c) {
    CI = '';
    const L = colLive().filter((c) => !q || norm8(c.name).includes(norm8(q)));
    v.innerHTML = `<div class="trh"><h2>Collections</h2><button class="nw" data-c8="new">New collection</button><p>Put notes in the order you want, read them as one piece, and export them together.</p></div>${
      L.length
        ? `<div class="cgr">${L.map((c) => {
            const T = colNotes(c);
            return `<button class="cc8" data-c8="open" data-id="${esc(c.id)}"><b dir="auto">${esc(c.name)}</b><small>${T.length} ${T.length === 1 ? 'note' : 'notes'}, ${num8(colWords(T))} words</small><span>${
              T.slice(0, 4)
                .map((n) => `<i dir="auto">${esc(name(n))}</i>`)
                .join('') || '<i>Nothing in it yet</i>'
            }</span></button>`;
          }).join('')}</div>`
        : '<div class="none">No collections yet. A set of poems or the pieces of a story is a good first one.</div>'
    }`;
    return;
  }
  const T = colNotes(c);
  v.innerHTML = `<div class="chd"><button class="ic" data-c8="back" aria-label="All collections">${ico('back')}</button><input id="cnm" value="${esc(c.name)}" aria-label="Name of the collection" dir="auto" maxlength="80" autocomplete="off"><button class="ic" data-c8="del" aria-label="Delete collection" title="Delete collection">${ico('bin')}</button></div><p class="cst">${T.length} ${T.length === 1 ? 'note' : 'notes'}, ${num8(colWords(T))} words</p><div class="syr cba"><button class="nw" data-c8="add">Add notes</button>${T.length ? '<button class="b" data-c8="read">Read</button><button class="b" data-c8="out">Export</button>' : ''}</div><ol class="cls" id="cls">${T.map((n, i) => `<li data-ci="${i}"><button class="grp" data-grip="${i}" aria-label="Move ${esc(name(n))}. Use the up and down arrow keys">${gripI}</button><button class="crw" data-c8="note" data-id="${esc(n.id)}"><b dir="auto">${n.lk ? ico('lock8') : ''}${esc(name(n))}</b><small dir="auto">${esc(n.lk ? 'Locked' : snip(n).slice(0, 90))}</small></button><small class="cwd">${words(n)}</small><button class="ic" data-c8="rm" data-id="${esc(n.id)}" aria-label="Take ${esc(name(n))} out">${ico('cross')}</button></li>`).join('')}</ol>${T.length ? '' : '<div class="none">Nothing in it yet. Press Add notes, or select notes anywhere and press Collect.</div>'}`;
}
const colMove = (c, a, b) => {
  const T = colNotes(c);
  if (b < 0 || b >= T.length || a === b) return false;
  const [x] = T.splice(a, 1);
  T.splice(b, 0, x);
  colSet(c, T);
  colSave(c);
  return true;
};
$('v').addEventListener('click', (e) => {
  const b = e.target.closest('[data-c8]');
  if (!b) return;
  e.stopPropagation();
  const k = b.dataset.c8,
    c = colGet(CI),
    n = b.dataset.id;
  if (k === 'new') {
    const x = colNew();
    colSave(x);
    CI = x.id;
    draw();
    $('cnm').focus();
    $('cnm').select();
  } else if (k === 'open') {
    CI = n;
    scrollTo(0, 0);
    draw();
  } else if (k === 'back') {
    CI = '';
    draw();
  } else if (!c) return;
  else if (k === 'del') {
    c.del = 1;
    const it = c.items;
    colSave(c);
    CI = '';
    draw();
    toast('Collection deleted. The notes stay.', () => {
      delete c.del;
      c.items = it;
      colSave(c);
      CI = c.id;
      draw();
    });
  } else if (k === 'add') pickOpen(c);
  else if (k === 'read') rdOpen(c.name, colNotes(c));
  else if (k === 'out') expOpen(colNotes(c), c.name);
  else if (k === 'note') {
    const o = N.find((x) => x.id === n);
    if (o) open(o, false);
  } else if (k === 'rm') {
    const was = c.items,
      o = N.find((x) => x.id === n);
    colSet(
      c,
      colNotes(c).filter((x) => x !== o),
    );
    colSave(c);
    draw();
    toast('Taken out. The note stays.', () => {
      c.items = was;
      colSave(c);
      draw();
    });
  }
});
$('v').addEventListener('input', (e) => {
  if (e.target.id !== 'cnm') return;
  const c = colGet(CI);
  if (c) {
    c.name = e.target.value.trim() || 'Collection';
    colSave(c);
  }
});
$('v').addEventListener('keydown', (e) => {
  if (e.target.id === 'cnm' && e.key === 'Enter') {
    e.preventDefault();
    e.target.blur();
    return;
  }
  const g = e.target.closest('[data-grip]');
  if (g && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    const a = +g.dataset.grip,
      b = a + (e.key === 'ArrowUp' ? -1 : 1);
    if (colMove(colGet(CI), a, b)) {
      draw();
      const x = $('cls').querySelector(`[data-grip="${b}"]`);
      x && x.focus();
    }
  }
});
// Drag by the dots
let DG = null;
$('v').addEventListener('pointerdown', (e) => {
  const g = e.target.closest('[data-grip]');
  if (!g || e.button) return;
  e.preventDefault();
  const li = g.closest('li'),
    L = [...$('cls').children],
    i = L.indexOf(li);
  DG = {
    li,
    L,
    i,
    to: i,
    y: e.clientY + scrollY,
    cy: e.clientY,
    h: li.offsetHeight + 8,
    mid: L.map((x) => x.offsetTop + x.offsetHeight / 2),
    raf: 0,
  };
  li.classList.add('drg');
  try {
    g.setPointerCapture(e.pointerId);
  } catch (x) {}
  const tick = () => {
    if (!DG) return;
    const m = 90,
      y = DG.cy;
    if (y < m) scrollBy(0, -(m - y) / 7);
    else if (y > innerHeight - m - 60) scrollBy(0, (y - (innerHeight - m - 60)) / 7);
    dgMove();
    DG.raf = requestAnimationFrame(tick);
  };
  DG.raf = requestAnimationFrame(tick);
});
function dgMove() {
  const d = DG,
    dy = d.cy + scrollY - d.y,
    c = d.mid[d.i] + dy;
  d.li.style.transform = `translateY(${dy}px) scale(1.015)`;
  let to = 0;
  d.mid.forEach((m, k) => {
    if (k !== d.i && c > m) to++;
  });
  if (to !== d.to) {
    d.to = to;
    d.L.forEach((x, k) => {
      if (k !== d.i)
        x.style.transform =
          k > d.i && k <= to ? `translateY(${-d.h}px)` : k < d.i && k >= to ? `translateY(${d.h}px)` : '';
    });
  }
}
addEventListener(
  'pointermove',
  (e) => {
    if (DG) DG.cy = e.clientY;
  },
  { passive: true },
);
const dgEnd = (ok) => {
  if (!DG) return;
  const { i, to, raf } = DG;
  cancelAnimationFrame(raf);
  DG = null;
  if (ok && to !== i) colMove(colGet(CI), i, to);
  draw();
};
addEventListener('pointerup', () => dgEnd(true));
addEventListener('pointercancel', () => dgEnd(false));
/* Pick notes for a collection */
let PK = null,
  PKS = new Set();
function pickOpen(c) {
  PK = c;
  PKS = new Set(colNotes(c).map((n) => n.id));
  $('cph').textContent = 'Add to ' + c.name;
  $('cpi').value = '';
  pickDraw();
  $('cp').showModal();
}
function pickDraw() {
  const v = $('cpi').value.trim(),
    sq0 = [TM, fixq],
    L = (v ? seek8(N.slice(), v) : N.slice().sort((a, b) => b.at - a.at)).slice(0, 80);
  [TM, fixq] = sq0;
  $('cpl').innerHTML =
    L.map(
      (n) =>
        `<button class="pkr" data-pk="${esc(n.id)}" aria-pressed="${PKS.has(n.id)}"><i>${tickIco}</i><span><b dir="auto">${esc(name(n))}</b><small dir="auto">${esc(n.lk ? 'Locked' : snip(n).slice(0, 80) || tagsOf(n).join(', '))}</small></span></button>`,
    ).join('') || '<p>Nothing found.</p>';
}
$('cpi').oninput = pickDraw;
$('cp').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (b && b.dataset.pk) {
    const i = b.dataset.pk;
    PKS.has(i) ? PKS.delete(i) : PKS.add(i);
    b.setAttribute('aria-pressed', PKS.has(i));
  } else if (e.target === $('cp') || b) $('cp').close();
});
$('cp').addEventListener('close', () => {
  const c = PK;
  PK = null;
  if (!c) return;
  const T = colNotes(c),
    keep = T.filter((n) => PKS.has(n.id)),
    m = new Set(T.map((n) => n.id)),
    ad = [...PKS]
      .filter((i) => !m.has(i))
      .map((i) => N.find((n) => n.id === i))
      .filter(Boolean);
  if (keep.length !== T.length || ad.length) {
    colSet(c, [...keep, ...ad]);
    colSave(c);
    draw();
  }
});
/* Put chosen notes in a collection */
let CTO = [];
const ctoDraw = () => {
  $('coc').innerHTML = colLive()
    .map((c) => {
      const m = new Set(colNotes(c)),
        k = CTO.filter((n) => m.has(n)).length;
      return `<button class="mr" data-co="${esc(c.id)}"><b dir="auto">${esc(c.name)}</b><small>${k === CTO.length ? 'already in it' : colNotes(c).length + ' notes'}</small></button>`;
    })
    .join('');
};
function collect(P) {
  if (!P.length) return;
  CTO = P;
  $('coh').textContent = P.length === 1 ? 'Add this note to' : `Add ${P.length} notes to`;
  $('coi').value = '';
  ctoDraw();
  $('co').showModal();
  if (!colLive().length) $('coi').focus();
}
function ctoDo(c) {
  const T = colNotes(c),
    s = new Set(T),
    ad = CTO.filter((n) => !s.has(n)),
    was = c.items;
  $('co').close();
  selEnd();
  if (ad.length) {
    colSet(c, [...T, ...ad]);
    colSave(c);
  }
  draw();
  if (cur) ed();
  toast(
    ad.length ? `Added to ${c.name}` : `Already in ${c.name}`,
    ad.length
      ? () => {
          c.items = was;
          colSave(c);
          draw();
        }
      : undefined,
  );
}
$('co').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('co') || (b && b.dataset.cox !== undefined)) $('co').close();
  else if (b && b.dataset.co) ctoDo(colGet(b.dataset.co));
  else if (b && b.id === 'con') {
    const v = $('coi').value.trim();
    if (!v) {
      $('coi').focus();
      return;
    }
    ctoDo(colNew(v));
  }
});
$('coi').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('con').click();
  }
};
/* Read them as one piece */
let RDL = [],
  RDT = '';
function rdOpen(t, L) {
  RDT = t;
  RDL = L;
  rdDraw();
  $('rd').showModal();
  $('rdb').scrollTop = 0;
  rdBar();
}
function rdDraw() {
  $('rdt').textContent = RDT;
  $('rdb').innerHTML = RDL.map((n) =>
    n.lk
      ? `<article><p class="smp">A locked note is here.</p></article>`
      : `<article data-rn="${esc(n.id)}">${n.t ? `<h2 dir="auto">${esc(n.t)}</h2>` : ''}${shots(n)
          .map((d) => `<img src="${esc(d instanceof Blob ? pic(n) : picOf(n, d))}" alt="">`)
          .join('')}<div class="md" dir="auto">${mdl(n.b)}</div></article>`,
  ).join('');
}
const rdBar = () => {
  const e = $('rdb'),
    m = e.scrollHeight - e.clientHeight,
    p = m > 0 ? e.scrollTop / m : 1;
  $('rdp').style.transform = `scaleX(${p})`;
  const w = colWords(RDL);
  $('rdw').textContent = `${num8(w)} words, about ${Math.max(1, Math.round(w / 220))} min`;
};
$('rdb').addEventListener('scroll', rdBar, { passive: true });
$('rd').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (b && b.dataset.rd === 'x') $('rd').close();
  else if (b && b.dataset.rd === 'out') {
    $('rd').close();
    expOpen(RDL, RDT);
  }
});
const inCols = (n) => {
  const L = colLive().filter((c) => colNotes(c).includes(n));
  return L.length
    ? '<h4>In collections</h4><div class="chips">' +
        L.map(
          (c) =>
            `<button class="chip" data-ic="${esc(c.id)}" style="min-height:40px">${esc(c.name)}</button>`,
        ).join('') +
        '</div>'
    : '';
};
$('el').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ic]');
  if (b) {
    e.stopPropagation();
    const id = b.dataset.ic;
    $('ed').close();
    CI = id;
    view === 'cols' ? draw() : go('cols');
  }
});
Object.assign(A, {
  cols: () => {
    selEnd();
    CI = '';
    view === 'cols' ? draw() : go('cols');
  },
  collect: () => collect([cur]),
});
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
/* The small menu in an open note */
$('mo8b').addEventListener('click', (e) => {
  e.stopPropagation();
  const m = $('mo8');
  m.hidden = !m.hidden;
  $('mo8b').setAttribute('aria-expanded', !m.hidden);
  if (!m.hidden) m.querySelector('button').focus();
});
const moShut = () => {
  if (!$('mo8').hidden) {
    $('mo8').hidden = true;
    $('mo8b').setAttribute('aria-expanded', 'false');
  }
};
document.addEventListener('click', moShut);
$('ed').addEventListener('close', moShut);
$('ed').addEventListener('cancel', (e) => {
  if (!$('mo8').hidden) {
    e.preventDefault();
    moShut();
    $('mo8b').focus();
  }
});
$('mo8').addEventListener('keydown', (e) => {
  const L = [...$('mo8').children],
    i = L.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    moShut();
    $('mo8b').focus();
  }
});
/* The sidebar in sections that open and close */
let FO = { pin: 1, org: 1, kind: 1, topic: 1, year: 0, ...JSON.parse(ls('leaves-fold') || '{}') };
// How the tags are ordered. "grp" keeps years apart.
const TSO = [
  ['most', 'Most used first'],
  ['few', 'Least used first'],
  ['az', 'A to Z'],
  ['za', 'Z to A'],
  ['grp', 'Years in their own group'],
];
let tso = ls('leaves-tagsort') || (FO.az ? 'az' : 'most'),
  tfq = '';
if (!TSO.some((x) => x[0] === tso)) tso = 'most';
const foldH = (k, l, c, x = '', into = '') =>
  `<div class="fh" ${into ? `data-in="${esc(into)}"` : ''}><button data-fold="${esc(k)}" aria-expanded="${!!FO[k]}">${l}${FO[k] ? '' : `<span>${c}</span>`}</button>${x}</div>`;
function sideNav() {
  const item = (a, l, c, on) =>
      `<button data-a="${a}" ${on ? 'aria-current="page"' : ''}>${l}<span>${c}</span></button>`,
    I = [
      ['tidy', 'To sort', N.filter(isLoose).length, view === 'index' && loose],
      ['cols', 'Collections', colLive().length, view === 'cols'],
      ['trash', 'Trash', shown().length, view === 'trash'],
    ];
  return (
    foldH('org', 'Organise', I[0][2] ? I[0][2] + ' to sort' : '') +
    I.filter((i) => FO.org || i[3])
      .map((i) => item(...i))
      .join('')
  );
}
const tagOrder = (at) => {
  const nm = (a, b) => a[0].localeCompare(b[0], undefined, { numeric: true });
  if (tso === 'az') return [...at].sort(nm);
  if (tso === 'za') return [...at].sort((a, b) => nm(b, a));
  if (tso === 'few') return [...at].sort((a, b) => a[1] - b[1] || nm(a, b));
  return at;
};
function sideTags(at) {
  if (!at.length) return '';
  at = tagOrder(at);
  const w = norm8(tfq.replace(/^#/, '').trim()),
    row = ([t, c], s, top = t) => {
      const K = kidsOf(at, t),
        open = K.length && (w || FO['t/' + t] || under(tag, t)),
        d = t.split('/').length - top.split('/').length;
      return (
        `<button draggable="true" ${typeof s === 'string' ? `data-in="${esc(s)}"` : ''} data-t="${esc(t)}" aria-pressed="${tag === t}" ${K.length ? `aria-expanded="${!!open}"` : ''} title="${esc(t)}" style="--c:var(--c${hue(t)});--d:${d}"><i></i><em dir="auto">${esc(d ? endOf(t) : t)}</em>${K.length ? `<b class="tfo" data-tfold="${esc(t)}" aria-hidden="true"></b>` : ''}<span>${c}</span><b class="tmo8" data-tmore="${esc(t)}" aria-hidden="true">${ico('dots')}</b></button>` +
        (open ? K.map((k) => row(k, s, top)).join('') : '')
      );
    };
  if (w) {
    // Looking for a tag: what matches, with the tags around it to show where it is
    const hit = at.filter((x) => norm8(x[0]).includes(w)).map((x) => x[0]);
    at = at.filter((x) => hit.some((h) => holds(x[0], h)));
    return at.length
      ? at.filter((x) => !x[0].includes('/')).map((r) => row(r)).join('')
      : '<p class="fem">No tag like that.</p>';
  }
  // Pinned tags move to the top. A pinned tag from inside another one stays there too.
  const PN = pinned(),
    pins = PN.map((t) => at.find((x) => x[0] === t)).filter(Boolean);
  const S8 = secLive(),
    IN = new Set([...S8.flatMap((s) => s.tags), ...PN]),
    fr = at.filter((x) => !IN.has(x[0]) && !x[0].includes('/')),
    sec = (k, l, L, x = '') =>
      L.length
        ? foldH(k, l, L.length, x, 'x') +
          (FO[k] ? L : L.filter((r) => holds(r[0], tag))).map((r) => row(r, 'x')).join('')
        : '',
    mine = S8.map((s) => {
      const k = 'u' + s.id;
      if (FO[k] === undefined) FO[k] = 1;
      const L = at.filter((x) => s.tags.includes(x[0]) && !PN.includes(x[0]) && !s.tags.some((y) => under(x[0], y)));
      return (
        foldH(
          k,
          esc(s.name),
          L.length,
          `<button class="fed" data-sec="${esc(s.id)}" aria-label="Edit ${esc(s.name)}">Edit</button>`,
          s.id,
        ) +
        (FO[k] ? L : L.filter((r) => holds(r[0], tag))).map((r) => row(r, s.id)).join('') +
        (FO[k] && !L.length ? `<p class="fem">Drag tags here, or press Edit.</p>` : '')
      );
    }).join(''),
    // Kinds are what a note is, so they stand apart from the tags
    KL = kinds(),
    kd = at.filter((x) => KL.includes(x[0]) && !IN.has(x[0]) && !KL.some((k) => under(x[0], k))),
    rest = fr.filter((x) => !isKind(x[0]));
  return (
    (pins.length
      ? foldH('pin', 'Pinned', pins.length) + (FO.pin ? pins : pins.filter((r) => holds(r[0], tag))).map((r) => row(r)).join('')
      : '') +
    mine +
    sec('kind', 'Kinds', kd, '<button class="fed" data-a="kinds" aria-label="Edit kinds">Edit</button>') +
    (tso === 'grp'
      ? sec('topic', 'Tags', rest.filter((x) => !yr(x[0]))) + sec('year', 'Years', rest.filter((x) => yr(x[0])))
      : sec('topic', 'Tags', rest)) +
    '<button class="fnew" data-sec="">New section</button>' +
    (twins().length ? `<button class="ftd" data-a="tidytags">${ico('tags')}Tidy up tags<span>${twins().length}</span></button>` : '')
  );
}
// The bar above the tags: find one, order them, open or close them all
const tagBars = () => document.querySelectorAll('.tf8');
tagBars().forEach((b) => {
  b.innerHTML = `<input type="search" placeholder="Find a tag" aria-label="Find a tag" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><label class="ic" title="Order of the tags">${ico('sort')}<select aria-label="Order of the tags">${TSO.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><button class="ic" data-tall></button>`;
});
const tagTops = (at) => at.filter((x) => kidsOf(at, x[0]).length).map((x) => x[0]);
function tagPane(at) {
  const h = sideTags(at),
    P = tagTops(at),
    open = P.some((t) => FO['t/' + t]);
  $('tags').innerHTML = h;
  if ($('tp8').open) $('tpl').innerHTML = h.replaceAll('<button draggable="true"', '<button');
  tagBars().forEach((b) => {
    const i = b.querySelector('input'),
      a = b.querySelector('[data-tall]'),
      l = open ? 'Close all tags' : 'Open all tags';
    b.hidden = !at.length;
    if (i.value !== tfq) i.value = tfq;
    b.querySelector('select').value = tso;
    a.hidden = !P.length;
    if (a.title !== l) {
      a.innerHTML = ico(open ? 'fold' : 'unfold');
      a.title = l;
      a.setAttribute('aria-label', l);
    }
  });
}
const keepFold = () => {
  ls('leaves-fold', JSON.stringify(FO));
  chrome();
  marks();
};
for (const box of [document.querySelector('nav'), $('tp8')]) {
  box.addEventListener('input', (e) => {
    if (!e.target.matches('.tf8 input')) return;
    tfq = e.target.value;
    chrome();
    marks();
  });
  box.addEventListener('change', (e) => {
    if (!e.target.matches('.tf8 select')) return;
    tso = e.target.value;
    ls('leaves-tagsort', tso);
    FO.topic = 1;
    keepFold();
  });
  box.addEventListener('keydown', (e) => {
    if (!e.target.matches('.tf8 input') || e.isComposing) return;
    const L = [...box.querySelectorAll('.tls [data-t]')],
      w = norm8(tfq.replace(/^#/, '').trim());
    if (e.key === 'Enter' && w) {
      e.preventDefault();
      const b = L.find((x) => norm8(endOf(x.dataset.t)).startsWith(w)) || L.find((x) => norm8(x.dataset.t).includes(w));
      if (b) b.click();
    } else if (e.key === 'Escape' && tfq) {
      e.preventDefault();
      e.stopPropagation();
      tfq = '';
      chrome();
      marks();
    } else if (e.key === 'ArrowDown' && L[0]) {
      e.preventDefault();
      L[0].focus();
    }
  });
  box.addEventListener('click', (e) => {
    const f = e.target.closest('[data-tfold]');
    if (f) {
      e.stopPropagation();
      if (!tfq.trim()) tagFold(f.dataset.tfold);
      return;
    }
    const b = e.target.closest('[data-fold],[data-tall]');
    if (!b) return;
    e.stopPropagation();
    const k = b.dataset.fold;
    if (k) FO[k] = FO[k] ? 0 : 1;
    else {
      const P = tagTops(treeTags()),
        open = P.some((t) => FO['t/' + t]);
      P.forEach((t) => (open ? delete FO['t/' + t] : (FO['t/' + t] = 1)));
    }
    keepFold();
    const x = k && [...box.querySelectorAll('[data-fold]')].find((y) => y.dataset.fold === k);
    x && x.focus({ preventScroll: true });
  });
}
/* On a phone the same list opens as a sheet */
A.tags = () => {
  $('tp8').showModal();
  chrome();
  const on = $('tpl').querySelector('[aria-pressed=true]');
  $('tpl').scrollTop = 0;
  if (on) on.scrollIntoView({ block: 'center' });
};
$('tp8').addEventListener('click', (e) => {
  if (e.target.closest('[data-tfold],[data-tmore]')) return;
  if (e.target === $('tp8') || e.target.closest('[data-t],[data-tpx]')) $('tp8').close();
});
$('tp8').addEventListener('close', () => {
  tfq = '';
  chrome();
  marks();
});
/* Opens a tag from inside a note */
function tagGo(t) {
  if (!docked() && $('ed').open) $('ed').close();
  q = fk = '';
  fy = 0;
  $('q').value = '';
  loose = false;
  gf = null;
  tag = t;
  if (view === 'notes' || view === 'index') {
    draw();
    scrollTo(0, 0);
  } else go('notes');
}
/* Tags inside tags, written with a slash: story/novel is inside story. Opening a tag shows everything inside it too. */
const rootOf = (t) => t.split('/')[0],
  endOf = (t) => t.slice(t.lastIndexOf('/') + 1),
  upOf = (t) => (t.includes('/') ? t.slice(0, t.lastIndexOf('/')) : ''),
  under = (t, top) => t.startsWith(top + '/'),
  holds = (top, t) => t === top || under(t, top),
  inTag = (n, t) => tagsOf(n).some((x) => holds(t, x)),
  // story/novel/ideas gives story, story/novel and itself
  chain = (t) => t.split('/').map((_, i, a) => a.slice(0, i + 1).join('/'));
// Like allTags, with the tags around the others added, each counting all the notes inside it
const treeTags = () => {
  const m = new Map();
  N.forEach((n) => new Set(tagsOf(n).flatMap(chain)).forEach((t) => m.set(t, (m.get(t) || 0) + 1)));
  return [...m].sort(
    (a, b) => yr(a[0]) - yr(b[0]) || (yr(a[0]) ? b[0] - a[0] : b[1] - a[1] || (a[0] < b[0] ? -1 : 1)),
  );
};
const kidsOf = (at, t) => at.filter((x) => upOf(x[0]) === t);
// The row of tags on a phone: the outer ones, and the way down to the open one
const barTags = (at) => {
  const o = [],
    go = (t) => {
      o.push(t);
      if (tag && holds(t, tag)) kidsOf(at, t).forEach((x) => go(x[0]));
    };
  const P = pinned(),
    T = at.filter((x) => !x[0].includes('/')).map((x) => x[0]);
  T.filter((t) => P.includes(t)).concat(T.filter((t) => !P.includes(t))).forEach(go);
  return o;
};
const barName = (t) => (t.includes('/') ? '/ ' + endOf(t) : t);
const pathName = (t) =>
  chain(t)
    .map((x) => (x === t ? esc(endOf(x)) : `<button class="tup" data-t="${esc(x)}">${esc(endOf(x))}</button>`))
    .join('<span class="tsl">/</span>');
function innerTags(L) {
  const m = new Map();
  L.forEach((n) =>
    new Set(
      tagsOf(n)
        .filter((t) => under(t, tag))
        .map((t) => tag + '/' + t.slice(tag.length + 1).split('/')[0]),
    ).forEach((t) => m.set(t, (m.get(t) || 0) + 1)),
  );
  return m.size
    ? `<div class="chips tin" role="group" aria-label="Tags inside ${esc(tag)}">${[...m]
        .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
        .map(
          ([t, c]) =>
            `<button class="chip" style="${col(t)}" data-t="${esc(t)}">${esc(endOf(t))}<small>${c}</small></button>`,
        )
        .join('')}</div>`
    : '';
}
function tagFold(t) {
  const k = 't/' + t;
  // The open tag keeps its own way in sight, so closing around it also leaves it
  if (tag && under(tag, t)) {
    delete FO[k];
    tag = t;
    draw();
  } else FO[k] ? delete FO[k] : (FO[k] = 1);
  keepFold();
}
document.querySelector('nav').addEventListener('keydown', (e) => {
  const b = e.target.closest('[data-t][aria-expanded]');
  if (!b || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
  if ((b.getAttribute('aria-expanded') === 'true') === (e.key === 'ArrowRight')) return;
  e.preventDefault();
  const t = b.dataset.t;
  tagFold(t);
  const x = [...document.querySelectorAll('#tags [data-t]')].find((y) => y.dataset.t === t);
  x && x.focus({ preventScroll: true });
});
/* Rename a tag, or put it inside another one. Everything inside it comes along. */
let TMV = '';
const tmTo = () => tagf($('tmi').value);
function tmDraw() {
  const to = tmTo(),
    at = treeTags(),
    c = N.filter((n) => !n.lk && inTag(n, TMV)).length,
    P = at.map((x) => x[0]).filter((t) => !yr(t) && !holds(TMV, t));
  $('tmc').innerHTML =
    (TMV.includes('/') ? `<button class="chip" data-tp="">On its own</button>` : '') +
    P.slice(0, 40)
      .map(
        (t) =>
          `<button class="chip" style="${col(t)}" data-tp="${esc(t)}" aria-pressed="${upOf(to) === t}">${esc(t)}</button>`,
      )
      .join('');
  $('tmp').textContent = !to
    ? 'Type a name.'
    : under(to, TMV)
      ? 'A tag can’t go inside itself.'
      : to === TMV
        ? ''
        : `${plu(c, 'note')} will change.` + (at.some((x) => x[0] === to) ? ` “${to}” exists already, so they become one tag.` : '');
  $('tm8').querySelector('[data-tm=ok]').disabled = !to || to === TMV || under(to, TMV);
}
function tagMoveOpen(t) {
  TMV = t;
  $('tmi').value = t;
  tmDraw();
  $('tm8').showModal();
}
A.tagmove = () => tagMoveOpen(tag);
$('tmi').oninput = tmDraw;
$('tmi').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    tmGo();
  }
};
$('tm8').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('tm8') || (b && b.dataset.tm === 'x')) $('tm8').close();
  else if (b && b.dataset.tm === 'ok') tmGo();
  else if (b && b.dataset.tp !== undefined) {
    const e0 = endOf(tmTo() || TMV);
    $('tmi').value = b.dataset.tp ? b.dataset.tp + '/' + e0 : e0;
    tmDraw();
  }
});
function tmGo() {
  const from = TMV,
    to = tmTo();
  if (!to || holds(from, to)) return;
  $('tm8').close();
  mvTags([[from, to]], (n) => `${plu(n, 'note')} moved to ${to}`);
}
// Changes tags in every note at once, with what is inside them. M is a list of [old name, new name]. Without a new name the tag is taken off.
function mvTags(M, say) {
  const mv = (t) => {
      const m = M.find(([a]) => holds(a, t));
      return m ? m[1] && m[1] + t.slice(m[0].length) : t;
    },
    hit = (t) => mv(t) !== t,
    uni = (L) => [...new Set(L.map(mv))].filter(Boolean),
    was = [],
    tag0 = tag;
  for (const n of N) {
    if (n.lk || !tagsOf(n).some(hit)) continue;
    const o = { n, g: n.g, b: n.b };
    n.g = uni(n.g);
    n.b = n.b.replace(HTAG, (m, a, t) => {
      const to = mv(t.toLowerCase());
      return !hit(t.toLowerCase()) ? m : to ? a + '#' + to : a + t;
    });
    o.g2 = n.g.join();
    o.b2 = n.b;
    was.push(o);
  }
  if (M.some(([a, b]) => b && kinds().some((k) => holds(a, k)))) kindOwn();
  // A kind stays on its list when it is taken off all notes
  const S0 = SEC.filter((s) => !s.del && s.tags.some(hit) && !(s.id === KIN8 && M.some((m) => !m[1]))).map((s) => [s, s.tags]),
    show = () => {
      save();
      if (cur && $('ed').open) {
        $('ex').value = cur.b;
        ed();
      }
      draw();
      if ($('td8').open) twDraw();
      if ($('kd8').open) kdDraw();
    };
  S0.forEach(([s]) => (s.tags = uni(s.tags)));
  tag = tag && mv(tag);
  show();
  if (S0.length) secSave(...S0.map((x) => x[0]));
  toast(say(was.length), () => {
    // Only notes nobody touched since then go back
    was.forEach((o) => {
      if (o.n.g.join() === o.g2) o.n.g = o.g;
      if (o.n.b === o.b2) o.n.b = o.b;
    });
    S0.forEach(([s, t]) => (s.tags = t));
    tag = tag0;
    show();
    if (S0.length) secSave(...S0.map((x) => x[0]));
  });
}
/* Suggestions while writing: # lists your tags, [[ lists your notes. The same list helps in the tag box of a note and in search. */
const AC = document.createElement('div'),
  WRT = new Set(['ex', 'qt', 'zt']);
AC.id = 'ac';
AC.hidden = true;
AC.setAttribute('role', 'listbox');
AC.setAttribute('aria-label', 'Suggestions');
// The top layer keeps the list from being cut off by a small window. Older browsers get a plain one.
if (AC.showPopover) AC.setAttribute('popover', 'manual');
let ac = null,
  putting = false;
// Changes the text like typing does, so Ctrl+Z still works
function put8(x, a, b, s, at) {
  x.focus({ preventScroll: true });
  x.setSelectionRange(a, b);
  putting = true;
  let ok = a === b && !s;
  try {
    ok = ok || document.execCommand(s ? 'insertText' : 'delete', false, s);
  } catch (e) {}
  if (!ok) {
    x.setRangeText(s, a, b, 'end');
    x.dispatchEvent(new Event('input', { bubbles: true }));
  }
  putting = false;
  if (at !== undefined) x.setSelectionRange(at, at);
}
function acHide() {
  if (!ac) return;
  const x = ac.x;
  ac = null;
  AC.hidden = true;
  if (AC.hidePopover)
    try {
      AC.hidePopover();
    } catch (e) {}
  x.removeAttribute('aria-activedescendant');
}
// 0: starts with it. 1: a part inside starts with it. 2: it is somewhere in the middle.
const rank8 = (s, w) =>
    s.startsWith(w) ? 0 : s.split(/[\s/_-]+/).some((p) => p.startsWith(w)) ? 1 : s.includes(w) ? 2 : 9,
  best8 = (L, w, key) =>
    L.map((v, i) => [w ? rank8(norm8(key(v)), w) : 0, i, v])
      .filter((r) => r[0] < 9)
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
// What is being typed at the cursor, if it asks for suggestions
function acAsk(x) {
  if (x.id === 'gi') return { k: 'g', w: x.value, a: 0, b: x.value.length };
  if (x.selectionStart !== x.selectionEnd) return null;
  const p = x.selectionStart,
    pre = x.value.slice(0, p),
    post = x.value.slice(p);
  let m;
  if (WRT.has(x.id) && (m = pre.match(/\[\[([^\[\]\n]*)$/)))
    return { k: 'n', w: m[1], a: m.index, b: p + (post.match(/^[^\[\]\n]*\]\]/) || post.match(/^\]?/))[0].length };
  if ((WRT.has(x.id) || x.id === 'q') && (m = pre.match(/(?:^|\s|\btag:)#([\p{L}\p{N}_/-]*)$/u)))
    return { k: 't', w: m[1], a: p - m[1].length, b: p + post.match(/^[\p{L}\p{N}_/-]*/u)[0].length };
  return null;
}
function acFor(x) {
  const c = acAsk(x);
  // The note can have closed in the meantime
  if (!c || (c.k === 'g' && !cur)) return acHide();
  let L,
    on = 0;
  if (c.k === 'n') {
    const R = best8(
      N.filter((n) => n !== cur && n.t && !n.lk).sort((a, b) => b.at - a.at),
      norm8(c.w.trim()),
      (n) => n.t,
    ).slice(0, 30);
    L = R.map((r) => ({ v: r[2].t }));
    if (R.length && R[0][0] > 1) on = -1;
  } else {
    const typed = tagf(c.w),
      whole = x.value.slice(c.a, c.b).toLowerCase(),
      mine = c.k === 'g' ? tagsOf(cur) : [],
      // The word being typed is already in this note, but isn't a tag of yours yet
      half = (t, n) => c.k === 't' && x.id !== 'q' && cur && whole && n === 1 && holds(t, whole) && inTag(cur, t),
      PN = pinned(),
      at = (typed ? treeTags() : [...treeTags()].sort((a, b) => PN.includes(b[0]) - PN.includes(a[0]))).filter(([t, n]) => !mine.includes(t) && !half(t, n)),
      // A year only comes up when you type from its start
      R = best8(at, norm8(typed), (r) => r[0]).filter((r) => !/^\d+$/.test(typed) || r[0] === 0);
    L = R.slice(0, 40).map((r) => ({ v: r[2][0], c: r[2][1] }));
    if (R.length && R[0][0] > 1) on = -1;
    if (c.k === 'g') {
      if (typed && !mine.includes(typed) && !L.some((o) => o.v === typed)) L.push({ v: typed, nu: 1 });
      if (!typed) on = -1;
      else if (on < 0 || !R.length) on = L.findIndex((o) => o.nu);
    }
    // Finished already: Enter should start a new line
    if (c.k === 't' && L.length === 1 && L[0].v === typed) return acHide();
    const same = L.findIndex((o) => o.v === typed && !o.nu);
    if (same > 0) L.unshift(...L.splice(same, 1));
    if (same >= 0) on = c.k === 't' && x.id !== 'q' ? -1 : 0;
  }
  if (!L.length) return acHide();
  const host = x.closest('dialog') || document.body;
  if (AC.parentNode !== host) {
    acHide();
    host.append(AC);
  }
  ac = { x, c, L, on };
  AC.innerHTML = L.map((o, i) => {
    if (c.k === 'n') return `<div role="option" id="ac${i}" data-ac="${i}" dir="auto">${esc(o.v)}</div>`;
    const u = upOf(o.v);
    return `<div role="option" id="ac${i}" data-ac="${i}" style="${col(o.v)}"><i></i><span dir="auto">${o.nu ? 'New tag: ' : ''}${u ? `<small>${esc(u)}/</small>` : ''}${esc(endOf(o.v))}</span>${o.c ? `<em>${o.c}</em>` : ''}</div>`;
  }).join('');
  AC.hidden = false;
  if (AC.showPopover && !AC.matches(':popover-open')) AC.showPopover();
  acOn(on);
  acPlace();
}
function acOn(i) {
  ac.on = i;
  [...AC.children].forEach((e, j) => e.setAttribute('aria-selected', j === i));
  if (i >= 0) {
    ac.x.setAttribute('aria-activedescendant', 'ac' + i);
    AC.children[i].scrollIntoView({ block: 'nearest' });
  } else {
    ac.x.removeAttribute('aria-activedescendant');
    AC.scrollTop = 0;
  }
}
// Where a letter of a text box is on the screen, found with an invisible copy of the box
function spot8(x, p) {
  const r = x.getBoundingClientRect();
  if (x.tagName !== 'TEXTAREA') return { x: r.left, t: r.top, b: r.bottom };
  const s = getComputedStyle(x),
    d = document.createElement('div'),
    m = document.createElement('span');
  for (const k of 'fontFamily fontSize fontWeight fontStyle lineHeight letterSpacing wordSpacing textAlign textIndent direction unicodeBidi paddingTop paddingRight paddingBottom paddingLeft'.split(' '))
    d.style[k] = s[k];
  Object.assign(d.style, {
    position: 'fixed',
    left: r.left + 'px',
    top: r.top - x.scrollTop + 'px',
    width: x.clientWidth + 'px',
    boxSizing: 'border-box',
    visibility: 'hidden',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'break-word',
  });
  m.textContent = x.value.slice(p, p + 1).trim() || '\u200b';
  d.append(x.value.slice(0, p), m);
  // On the page itself, away from windows that are still moving in
  document.body.append(d);
  const q8 = m.getBoundingClientRect();
  d.remove();
  return { x: q8.left, t: q8.top, b: q8.bottom };
}
function acPlace() {
  if (!ac) return;
  const v = window.visualViewport,
    top = v ? v.offsetTop : 0,
    H8 = v ? v.height : innerHeight,
    W = innerWidth,
    s = spot8(ac.x, ac.c.a),
    below = top + H8 - s.b - 12,
    above = s.t - top - 12,
    want = Math.min(268, AC.scrollHeight + 2),
    up = below < Math.min(want, 170) && above > below;
  // Scrolled away with the text
  if (s.b < top - 4 || s.t > top + H8) return acHide();
  AC.style.maxHeight = Math.max(90, Math.min(268, up ? above : below)) + 'px';
  AC.style.left = Math.max(8, Math.min(s.x - 12, W - AC.offsetWidth - 8)) + 'px';
  AC.style.top = (up ? s.t - 6 - AC.offsetHeight : s.b + 6) + 'px';
}
function acPick(i) {
  const { x, c, L } = ac,
    o = L[i];
  acHide();
  if (c.k === 'g') {
    if (!tagsOf(cur).includes(o.v)) {
      cur.g.push(o.v);
      touch();
    }
    ed();
    $('gi').focus();
    return;
  }
  if (c.k === 'n') put8(x, c.a, c.b, '[[' + o.v + ']]');
  else {
    const sp = /^\s/.test(x.value.slice(c.b));
    put8(x, c.a, c.b, o.v + (sp ? '' : ' '));
    if (sp) x.setSelectionRange(x.selectionEnd + 1, x.selectionEnd + 1);
  }
  acHide();
}
document.addEventListener('input', (e) => {
  const x = e.target;
  if (WRT.has(x.id) || x.id === 'q' || x.id === 'gi') acFor(x);
});
document.addEventListener('focusin', (e) => {
  if (e.target.id === 'gi') acFor(e.target);
  else if (ac && e.target !== ac.x) acHide();
});
document.addEventListener('focusout', (e) => ac && e.target === ac.x && acHide());
// Moving the cursor away from the word closes the list
document.addEventListener('selectionchange', () => {
  if (!ac || ac.c.k === 'g') return;
  const c = acAsk(ac.x);
  if (!c || c.k !== ac.c.k || c.a !== ac.c.a) acHide();
});
document.addEventListener('scroll', (e) => ac && e.target !== AC && acPlace(), true);
addEventListener('resize', acPlace);
window.visualViewport && visualViewport.addEventListener('resize', acPlace);
AC.addEventListener('mousedown', (e) => e.preventDefault());
AC.addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-ac]');
  if (b && ac) acPick(+b.dataset.ac);
});
document.addEventListener(
  'keydown',
  (e) => {
    if (!ac || e.target !== ac.x || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = ac.L.length;
    if (e.key === 'ArrowDown') acOn((ac.on + 1) % n);
    else if (e.key === 'ArrowUp') acOn(ac.on < 1 ? n - 1 : ac.on - 1);
    else if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && ac.on >= 0) acPick(ac.on);
    else if (e.key === 'Escape') acHide();
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);
/* Brackets close themselves */
const PAIR = { '(': ')', '[': ']', '{': '}' },
  SHUT = new Set(Object.values(PAIR)),
  // Not in front of a word, and not in a sad face
  mayPair = (v, p) => /^($|[\s)\]}.,:;!?،؛؟])/.test(v.slice(p, p + 1)) && !/(^|\s)[:;]-?$/.test(v.slice(Math.max(0, p - 3), p));
document.addEventListener('beforeinput', (e) => {
  const x = e.target;
  if (!WRT.has(x.id) || !e.cancelable || e.isComposing) return;
  const v = x.value,
    a = x.selectionStart,
    b = x.selectionEnd,
    d = e.data;
  if (e.inputType === 'insertText' && PAIR[d]) {
    if (a !== b) {
      // Selected words go inside the brackets
      e.preventDefault();
      put8(x, a, b, d + v.slice(a, b) + PAIR[d]);
      x.setSelectionRange(a + 1, b + 1);
    } else if (mayPair(v, a)) {
      e.preventDefault();
      put8(x, a, a, d + PAIR[d], a + 1);
    } else return;
    acFor(x);
  } else if (e.inputType === 'insertText' && SHUT.has(d) && a === b && v[a] === d) {
    // Typing the closing one steps over it, unless one more is needed
    const l = v.slice(v.lastIndexOf('\n', a - 1) + 1, (v.indexOf('\n', a) + 1 || v.length + 1) - 1),
      o = Object.keys(PAIR).find((k) => PAIR[k] === d);
    if (l.split(o).length > l.split(d).length) return;
    e.preventDefault();
    x.setSelectionRange(a + 1, a + 1);
  } else if (e.inputType === 'deleteContentBackward' && a === b && a && PAIR[v[a - 1]] && PAIR[v[a - 1]] === v[a]) {
    e.preventDefault();
    put8(x, a - 1, a + 1, '');
    acFor(x);
  }
});
// Some phone keyboards don't let a letter be stopped. There the closing bracket is added right after.
document.addEventListener('input', (e) => {
  const x = e.target,
    d = (e.data || '').slice(-1);
  if (!WRT.has(x.id) || e.inputType !== 'insertCompositionText' || !PAIR[d]) return;
  setTimeout(() => {
    const p = x.selectionStart;
    if (p === x.selectionEnd && x.value[p - 1] === d && mayPair(x.value, p) && !/(^|\s)[:;]-?\($/.test(x.value.slice(Math.max(0, p - 4), p)))
      put8(x, p, p, PAIR[d], p);
    acFor(x);
  }, 0);
});
/* Help with tags: pins at the top, suggestions under a note, and tags that look like the same one */
// Pins travel with the sections, as one more record that no list shows as a section
const pinRec = () => SEC.find((s) => s.id === PIN8 && !s.del),
  pinned = () => (pinRec() || { tags: [] }).tags;
function pinSet(t, on) {
  let s = SEC.find((x) => x.id === PIN8);
  if (!s) {
    s = { id: PIN8, name: 'Pinned', tags: [], n: 0, at: 0 };
    SEC.push(s);
  }
  delete s.del;
  s.tags = on ? [...s.tags.filter((x) => x !== t), t] : s.tags.filter((x) => x !== t);
  if (on) FO.pin = 1;
  secSave(s);
}
/* The menu of one tag: right-click it, hold it on a phone, or press the dots */
let TGM = '';
function tagMenu(t, x, y) {
  const m = $('tgm'),
    on = pinned().includes(t);
  TGM = t;
  m.innerHTML =
    `<b dir="auto">${esc(t)}</b><button data-gm="pin">${ico('pin')}${on ? 'Take the pin off' : 'Pin to the top'}</button>` +
    (yr(t) ? '' : `<button data-gm="move">${ico('pen')}Rename or move</button><button data-gm="kind">${ico('tags')}${kinds().includes(t) ? 'Make it an ordinary tag' : 'Make it a kind'}</button>`) +
    `<button data-gm="off">${ico('cross')}Remove from all notes</button>`;
  m.showModal();
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
}
$('tgm').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-gm]'),
    t = TGM;
  if (b || e.target === $('tgm')) $('tgm').close();
  if (!b) return;
  if (b.dataset.gm === 'move') tagMoveOpen(t);
  else if (b.dataset.gm === 'kind') kindMark(t, !kinds().includes(t));
  else if (b.dataset.gm === 'off')
    // The words stay in the text, only the # goes
    mvTags([[t, '']], (n) => `${t} removed from ${plu(n, 'note')}`);
  else {
    const on = !pinned().includes(t);
    pinSet(t, on);
    toast(on ? `${t} is pinned` : `${t} is no longer pinned`, () => pinSet(t, !on));
  }
});
A.tagpin = () => tag && pinSet(tag, !pinned().includes(tag));
let lpT = 0,
  lpAt = 0;
for (const box of [document.querySelector('nav'), $('tp8')]) {
  box.addEventListener('contextmenu', (e) => {
    const b = e.target.closest('.tls [data-t]');
    if (!b) return;
    e.preventDefault();
    if ($('tgm').open) return;
    const r = b.getBoundingClientRect();
    tagMenu(b.dataset.t, e.clientX || r.left + 20, e.clientY || r.bottom);
  });
  box.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.tls [data-t]');
    clearTimeout(lpT);
    if (!b || e.pointerType === 'mouse' || e.target.closest('[data-tfold],[data-tmore]')) return;
    lpT = setTimeout(() => {
      lpAt = Date.now();
      if (!$('tgm').open) tagMenu(b.dataset.t, e.clientX, e.clientY + 8);
    }, 480);
  });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(k, () => clearTimeout(lpT));
  box.addEventListener('scroll', () => clearTimeout(lpT), true);
}
document.addEventListener(
  'click',
  (e) => {
    // Lifting the finger after a long press is not a press
    if (Date.now() - lpAt < 700 && e.target.closest('.tls,#tgm')) {
      lpAt = 0;
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    const m = e.target.closest && e.target.closest('[data-tmore]');
    if (!m) return;
    e.stopPropagation();
    const r = m.getBoundingClientRect();
    tagMenu(m.dataset.tmore, r.right - 200, r.bottom + 4);
  },
  true,
);
/* Suggested tags. Notes that share unusual words with this one, or are linked to it, show which of your tags fit. All on this device. */
const stem8 = (w) =>
  w.length > 4 && /ies$/.test(w)
    ? w.slice(0, -3) + 'y'
    : w.length > 4 && /(s|x|z|ch|sh)es$/.test(w)
      ? w.slice(0, -2)
      : w.length > 3 && /[^sui]s$/.test(w)
        ? w.slice(0, -1)
        : w;
// A word in the text only counts when it usually comes with the tag. "One" and "life" are in many notes that aren't about them.
function tells(n, t, c) {
  const w = norm8(endOf(t)).split(/[_-]+/).filter(Boolean);
  if (c < 2 || isKind(t) || STOP.has(w.join('')) || DULL.has(w.join('')) || w.join('').length < 4) return 0;
  const re = new RegExp('(?<![\\p{L}\\p{N}#/_-])' + w.map(stem8).join('[\\s_-]+') + '(?:s|es)?(?![\\p{L}\\p{N}])', 'u'),
    has = (o) => re.test(nx8(o));
  if (!has(n)) return 0;
  let all = 0,
    yes = 0;
  for (const o of N)
    if (o !== n && !o.lk && has(o)) {
      all++;
      if (inTag(o, t)) yes++;
    }
  if (all < 3) return c > 2 && yes >= all / 2 ? 0.5 : 0;
  return yes / all >= 0.5 ? yes / all : 0;
}
// Better no suggestion than a wrong one: a note that has its topics gets none
function fitting(n, k = 3) {
  if (n.lk || n.bin) return [];
  const mine = tagsOf(n),
    topics = mine.filter((t) => !yr(t) && !isKind(t)).length;
  k = Math.min(k, 3 - topics);
  if (k < 1) return [];
  const at = treeTags().filter(([t]) => !yr(t) && !mine.some((x) => holds(t, x))),
    near = new Map(alike(n, 12).map((x) => [x.o, x.s]));
  joined(n).forEach((o) => !o.lk && near.set(o, 0.25));
  let sum = 0;
  for (const s of near.values()) sum += s;
  const R = [];
  for (const [t, c] of at) {
    let s = 0,
      m = 0;
    for (const [o, v] of near)
      if (inTag(o, t)) {
        s += v;
        m++;
      }
    const share = sum ? s / sum : 0,
      // Tags that are on many notes anyway have to stand out more
      base = c / N.length,
      // Short, everyday words are no topic, whatever the notes say
      dull = STOP.has(endOf(t)) || DULL.has(endOf(t)) || endOf(t).length < 3,
      fit = !dull && m > 2 && share >= 0.5 && share > base * 2 ? share - base : 0,
      p = fit + tells(n, t, c);
    if (p) R.push([t, p]);
  }
  R.sort((a, b) => b[1] - a[1]);
  // Of a tag and one inside it, only the better one
  const L = [];
  for (const [t] of R) if (L.length < k && !L.some((x) => holds(x, t) || holds(t, x))) L.push(t);
  return L;
}
let hnt = 0;
function hintSoon(ms) {
  clearTimeout(hnt);
  hnt = setTimeout(() => {
    const e = $('tsg');
    if (!cur || !e || !$('ed').open) return;
    const L = ls('leaves-hints') === 'off' || cur.lk ? [] : fitting(cur),
      h = L.map(
        (t) =>
          `<button data-hint="${esc(t)}" style="${col(t)}" aria-label="Suggested tag: add ${esc(t)}" title="Fits this note. Press to add it">+ ${esc(t)}</button>`,
      ).join('');
    if (e.innerHTML !== h) e.innerHTML = h;
  }, ms);
}
$('tg').addEventListener('mousedown', (e) => e.target.closest('[data-hint]') && e.preventDefault());
$('tg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hint]');
  if (!b || !cur) return;
  e.stopPropagation();
  const t = b.dataset.hint;
  if (!tagsOf(cur).includes(t)) cur.g = [...cur.g, t];
  touch();
  ed();
});
$('look').addEventListener('change', (e) => {
  if (e.target.id !== 'lhn') return;
  ls('leaves-hints', e.target.checked ? null : 'off');
  hintSoon(0);
});
/* Tags that look like the same one: poem and poems, to-do and todo, or a typing mistake */
let APT = new Set(JSON.parse(ls('leaves-apart') || '[]')),
  twK = '',
  twL = [];
const pairK = (a, b) => [a, b].sort().join(' ');
function twins() {
  const at = treeTags().filter((x) => !yr(x[0])),
    k = at.join('|') + APT.size;
  if (k === twK) return twL;
  twK = k;
  const G = [],
    by = new Map(),
    used = new Set(),
    apart = (L) => L.every((a, i) => L.every((b, j) => j <= i || APT.has(pairK(a[0], b[0]))));
  for (const x of at) {
    const e = norm8(endOf(x[0])).split(/[_-]+/);
    e.push(stem8(e.pop()));
    const key = upOf(x[0]) + '/' + e.join('');
    by.has(key) ? by.get(key).push(x) : by.set(key, [x]);
  }
  for (const L of by.values())
    if (L.length > 1 && !apart(L)) {
      G.push(L);
      L.forEach((x) => used.add(x[0]));
    }
  // One letter off, and hardly used next to one that is used more
  const rare = at.filter((x) => x[1] <= 2 && !used.has(x[0]) && endOf(x[0]).length > 4 && !/\d/.test(x[0])),
    known = at.filter((x) => x[1] >= 3 && !/\d/.test(x[0]));
  for (const x of rare.slice(0, 400)) {
    const w = norm8(endOf(x[0])),
      y = known.find(
        (z) => upOf(z[0]) === upOf(x[0]) && !used.has(z[0]) && near8(w, norm8(endOf(z[0])), 1) === 1 && !APT.has(pairK(x[0], z[0])),
      );
    if (y) {
      G.push([y, x]);
      used.add(x[0]).add(y[0]);
    }
  }
  return (twL = G);
}
const twKeep = new Map();
function twDraw() {
  const G = twins();
  $('tdb').innerHTML = G.length
    ? '<p class="smp">Choose the name to keep. The other one changes to it in every note, except locked ones.</p>' +
      G.map((L, i) => {
        const keep = L.some((x) => x[0] === twKeep.get(L[0][0])) ? twKeep.get(L[0][0]) : L[0][0];
        return `<section class="tw8g"><div class="chips" role="group" aria-label="Name to keep">${L.map(([t, c]) => `<button class="chip" style="${col(t)}" data-tk="${esc(t)}" data-i8="${i}" aria-pressed="${t === keep}">${esc(t)}<small>${c}</small></button>`).join('')}</div><div class="syr"><button class="nw" data-tj="${i}">Merge into ${esc(endOf(keep))}</button><button class="b" data-ta="${i}">Keep apart</button></div></section>`;
      }).join('')
    : `<div class="sod">${ico('done')}<h2>All tidy</h2><p>No two tags look like the same one.</p></div>`;
}
A.tidytags = () => {
  twKeep.clear();
  twDraw();
  $('td8').showModal();
};
$('td8').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('td8') || (b && b.dataset.tdx !== undefined)) return $('td8').close();
  if (!b) return;
  const d = b.dataset,
    G = twins();
  if (d.tk !== undefined) {
    twKeep.set(G[+d.i8][0][0], d.tk);
    twDraw();
    const x = [...$('tdb').querySelectorAll('[data-tk]')].find((y) => y.dataset.tk === d.tk);
    x && x.focus();
  } else if (d.tj !== undefined) {
    const L = G[+d.tj],
      keep = L.some((x) => x[0] === twKeep.get(L[0][0])) ? twKeep.get(L[0][0]) : L[0][0];
    mvTags(
      L.map((x) => x[0]).filter((t) => t !== keep).map((t) => [t, keep]),
      (n) => `${plu(n, 'note')} changed to ${keep}`,
    );
    twDraw();
  } else if (d.ta !== undefined) {
    const L = G[+d.ta];
    L.forEach((a, i) => L.slice(i + 1).forEach((c) => APT.add(pairK(a[0], c[0]))));
    ls('leaves-apart', JSON.stringify([...APT]));
    twDraw();
    draw();
  }
});
/* Kinds: what a note is, such as a poem or a journal. A kind is a tag from this list, so the files stay plain. The list is yours to change. */
// It travels with the sections, as one more record. Without one, these are the kinds.
const KIN0 = 'poem story story-idea thought journal letter dream-log essay speech quote lyrics reference list photo voice codes scrap'.split(' '),
  kindRec = () => SEC.find((s) => s.id === KIN8 && !s.del),
  kinds = () => (kindRec() || { tags: KIN0 }).tags,
  // poem/short is a poem too
  isKind = (t) => kinds().some((k) => holds(k, t)),
  kindsOf = (n) => tagsOf(n).filter(isKind),
  kindName = (k) => Cap(endOf(k).replace(/[-_]+/g, ' ')),
  // On cards and in notes the kind comes first
  kindFirst = (g) => [...g.filter(isKind), ...g.filter((t) => !isKind(t))];
const kindOwn = () => {
  let s = SEC.find((x) => x.id === KIN8);
  if (!s) {
    s = { id: KIN8, name: 'Kinds', tags: [...KIN0], n: 0, at: 0 };
    SEC.push(s);
  } else if (s.del) {
    delete s.del;
    s.tags = [...KIN0];
  }
  return s;
};
function kindsSet(L) {
  const s = kindOwn();
  s.tags = [...new Set(L)];
  secSave(s);
  if (cur && $('ed').open) ed();
  if ($('kd8').open) kdDraw();
}
function kindMark(t, on) {
  const was = kinds();
  kindsSet(on ? [...was, t] : was.filter((k) => k !== t));
  toast(on ? `${t} is a kind now` : `${t} is an ordinary tag now`, () => kindsSet(was));
}
/* The kind of the open note */
const kindSlot = (n) =>
  (kindsOf(n).length ? kindsOf(n) : [''])
    .map(
      (t) =>
        `<button class="kdc ${t ? '' : 'no'}" data-kd="${esc(t)}" aria-haspopup="dialog" ${t ? `style="${col(t)}" aria-label="Kind: ${esc(kindName(t))}. Press to change"` : 'aria-label="Choose what kind of note this is"'}>${t ? esc(kindName(t)) : 'Kind'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>`,
    )
    .join('');
let KDT = '',
  KDW = null;
function kindMenu(b) {
  // Whoever was writing goes on writing, at the same place
  KDW = document.activeElement === $('ex') ? [$('ex').selectionStart, $('ex').selectionEnd] : null;
  const m = $('kdm'),
    t = (KDT = b.dataset.kd),
    k0 = kinds().find((k) => t && holds(k, t)),
    r = b.getBoundingClientRect();
  m.innerHTML =
    `<div class="kdl">${kinds()
      .map(
        (k) =>
          `<button data-kp="${esc(k)}" style="${col(k)}" aria-pressed="${k === k0}"><i></i><span dir="auto">${esc(kindName(k))}</span>${k === k0 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>' : ''}</button>`,
      )
      .join('')}</div><div class="kde">` +
    (t ? `<button data-ks>${ico('notes')}See all of this kind</button><button data-kp="">${ico('cross')}No kind</button>` : '') +
    `<button data-ke>${ico('pen')}Edit kinds</button></div>`;
  m.showModal();
  const up = r.top - 12,
    down = innerHeight - r.bottom - 12;
  m.style.maxHeight = Math.min(430, Math.max(up, down)) + 'px';
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = (up >= down ? Math.max(8, r.top - 6 - m.offsetHeight) : r.bottom + 6) + 'px';
  const on = m.querySelector('[aria-pressed=true]');
  on && on.scrollIntoView({ block: 'center' });
}
function kindPut(n, old, k) {
  // Where the kind stands in the text it changes there. Otherwise it is one of the note's tags.
  if (old) {
    n.g = [...new Set(n.g.map((t) => (t === old ? k : t)))].filter(Boolean);
    n.b = n.b.replace(HTAG, (m, a, t) => (t.toLowerCase() === old ? a + (k ? '#' + k : t) : m));
  }
  if (k && !tagsOf(n).includes(k)) n.g = [k, ...n.g];
}
$('tg').addEventListener('mousedown', (e) => e.target.closest('[data-kd]') && e.preventDefault());
$('tg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-kd]');
  if (!b || !cur) return;
  e.stopPropagation();
  kindMenu(b);
});
$('kdm').addEventListener('close', () => {
  if (!KDW || !cur || $('kd8').open || !$('ed').open) return;
  const [a, b] = KDW;
  KDW = null;
  write = true;
  $('ep').hidden = true;
  $('ex').hidden = false;
  $('ex').focus({ preventScroll: true });
  $('ex').setSelectionRange(a, b);
});
$('kdm').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button'),
    t = KDT;
  if (b || e.target === $('kdm')) $('kdm').close();
  if (!b) return;
  const d = b.dataset;
  if (d.ke !== undefined) kdOpen();
  else if (d.ks !== undefined) tagGo(kinds().find((k) => holds(k, t)) || t);
  else if (cur && !(t && d.kp && holds(d.kp, t))) {
    kindPut(cur, t, d.kp);
    $('ex').value = cur.b;
    touch();
    ed();
  }
});
/* The list of kinds */
function kdDraw() {
  const at = new Map(treeTags()),
    L = kinds(),
    w = tagf($('kda').value);
  $('kdb').innerHTML = L.length
    ? L.map(
        (k, i) =>
          `<li style="${col(k)}"><i></i><input data-kn="${esc(k)}" value="${esc(k)}" aria-label="Name of the kind ${esc(k)}" dir="auto" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><small>${at.get(k) || 0}</small><button class="ic" data-ku="${esc(k)}" aria-label="Move ${esc(k)} up" ${i ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M12 19V6M6 11.500 12 5.500l6 6"/></svg></button><button class="ic" data-kx="${esc(k)}" aria-label="Take ${esc(k)} off the list" title="Take off the list">${ico('cross')}</button></li>`,
      ).join('')
    : '<li class="smp">No kinds. Add one below.</li>';
  $('kds').innerHTML = w
    ? [...at.keys()]
        .filter((t) => !yr(t) && !isKind(t) && t !== w && t.includes(w))
        .slice(0, 8)
        .map((t) => `<button class="chip" style="${col(t)}" data-kq="${esc(t)}">${esc(t)}<small>${at.get(t)}</small></button>`)
        .join('')
    : '';
  $('kdg').disabled = !w || L.includes(w) || yr(w);
}
function kdOpen() {
  $('kda').value = '';
  kdDraw();
  $('kd8').showModal();
}
A.kinds = kdOpen;
function kdName(x) {
  const k = x.dataset.kn,
    to = tagf(x.value);
  if (!to || to === k || yr(to) || holds(k, to)) {
    x.value = k;
    return;
  }
  // The new name goes into every note that has the old one
  mvTags([[k, to]], (n) => (n ? `${k} is now ${to}, in ${plu(n, 'note')}` : `${k} is now ${to}`));
}
function kdAdd(t) {
  if (!t || kinds().includes(t) || yr(t)) return;
  $('kda').value = '';
  kindsSet([...kinds(), t]);
  $('kdb').lastElementChild.scrollIntoView({ block: 'nearest' });
}
$('kda').oninput = kdDraw;
$('kd8').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing) return;
  if (e.target.id === 'kda') {
    e.preventDefault();
    kdAdd(tagf(e.target.value));
  } else if (e.target.dataset.kn) {
    e.preventDefault();
    e.target.blur();
  }
});
$('kdb').addEventListener('change', (e) => e.target.dataset.kn && kdName(e.target));
$('kd8').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('kd8') || (b && b.dataset.kc !== undefined)) return $('kd8').close();
  if (!b) return;
  const d = b.dataset;
  if (b.id === 'kdg') {
    kdAdd(tagf($('kda').value));
    $('kda').focus();
  } else if (d.kq) kdAdd(d.kq);
  else if (d.kx) kindMark(d.kx, false);
  else if (d.ku) {
    const L = [...kinds()],
      i = L.indexOf(d.ku);
    if (i < 1) return;
    [L[i - 1], L[i]] = [L[i], L[i - 1]];
    kindsSet(L);
    const y = [...$('kdb').querySelectorAll('[data-ku]')].find((x) => x.dataset.ku === d.ku);
    y && !y.disabled && y.focus();
  }
});
/* The map as a graph you can move: notes, tags and kinds are points, and lines join what belongs together.
   Drawn on a canvas. The points push each other away, the lines pull, and everything settles by itself. */
const MM = [
  ['notes', 'All notes'],
  ['tags', 'Tags'],
  ['kinds', 'Kinds'],
];
let mmode = ls('leaves-mapmode');
if (!MM.some((m) => m[0] === mmode)) mmode = 'notes';
// Places and the view are kept while the app is open, so nothing jumps when a note is saved
const GP = new Map(),
  GCAM = {};
const h32 = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};
// What is on the map: points with an id, lines between them
function graphOf(L, I, mode, word) {
  const V = new Map(),
    E = [],
    put = (id, o) => V.set(id, { id, ...o }).get(id),
    any = [...I.any.values()].sort((a, b) => b.ns.length - a.ns.length || (a.t < b.t ? -1 : 1)),
    tg = any.filter((x) => !kinds().includes(x.t)),
    kd = any.filter((x) => kinds().includes(x.t)),
    many = tg.filter((x) => x.ns.length > 1),
    T = many.length > 7 ? many : tg,
    mx = Math.max(1, ...tg.map((x) => x.ns.length)),
    hub = (x, k, m, r0, r1) => put('t:' + x.t, { k, l: x.t, c: x.ns.length, h: hue(x.t), r: r0 + Math.sqrt(x.ns.length / m) * r1 });
  if (mode === 'notes') {
    T.slice(0, 160).forEach((x) => hub(x, 't', mx, 3.6, 6.4));
    const S = [...L].sort((a, b) => b.at - a.at).slice(0, 1500),
      has = new Set(S);
    S.forEach((n) => {
      const g = [...new Set(tagsOf(n).filter((t) => !yr(t) && !isKind(t)).map(rootOf))].filter((t) => V.has('t:' + t)),
        a = tagsOf(n).find((t) => !yr(t));
      put('n:' + n.id, { k: 'n', l: name(n), n, h: g[0] ? hue(g[0]) : a ? hue(a) : -1, r: 2 + Math.min(1.6, joined(n).length * 0.4) });
      g.forEach((t) => E.push({ a: 'n:' + n.id, b: 't:' + t, w: 0, k: 'nt' }));
    });
    S.forEach((n) => joined(n).forEach((o) => has.has(o) && n.id < o.id && E.push({ a: 'n:' + n.id, b: 'n:' + o.id, w: 1, k: 'nn' })));
  } else if (mode === 'tags') {
    const S = T.slice(0, 90),
      P = [];
    S.forEach((x) => hub(x, 't', mx, 3.6, 7.4));
    S.forEach((x, i) =>
      S.slice(i + 1).forEach((y) => {
        const c = together(x, y);
        if (c > (L.length > 60 ? 1 : 0)) P.push({ a: 't:' + x.t, b: 't:' + y.t, c, s: c / Math.sqrt(x.ns.length * y.ns.length) });
      }),
    );
    // Only the closest ties of each tag. All of them would be a knot.
    const deg = new Map(),
      d = (t) => deg.get(t) || 0;
    P.sort((p, q) => q.s - p.s || q.c - p.c).forEach((p) => {
      if (Math.min(d(p.a), d(p.b)) > 2 || Math.max(d(p.a), d(p.b)) > 7) return;
      deg.set(p.a, d(p.a) + 1);
      deg.set(p.b, d(p.b) + 1);
      E.push({ ...p, w: 0.35 + p.s, k: 'tt' });
    });
  } else {
    const km = Math.max(1, ...kd.map((x) => x.ns.length));
    kd.forEach((x) => hub(x, 'k', km, 8, 8));
    // Each kind with the tags it's most about, and each tag with the kind it leans to
    const Y = T.slice(0, 60),
      ln = new Map(),
      tie = (x, y) => {
        const c = together(x, y);
        if (c) ln.set(x.t + ' ' + y.t, { a: 't:' + x.t, b: 't:' + y.t, c, w: 0.25 + Math.min(0.75, (c / x.ns.length) * 1.6), k: 'kt', y });
      };
    kd.forEach((x) =>
      Y.map((y) => [y, together(x, y)])
        .filter((o) => o[1])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .forEach((o) => tie(x, o[0])),
    );
    Y.forEach((y) => {
      const b = kd.map((x) => [x, together(x, y)]).filter((o) => o[1] > 1);
      if (b.length) tie(b.sort((p, q) => q[1] / Math.sqrt(q[0].ns.length) - p[1] / Math.sqrt(p[0].ns.length))[0][0], y);
    });
    [...ln.values()].forEach((e) => {
      V.has(e.b) || hub(e.y, 't', mx, 3, 4.5);
      E.push(e);
    });
  }
  if (word) {
    // A word you keep mentioning joins the map while you look at it
    put('w:' + word.s, { k: 'w', l: word.w, c: word.ns.length, h: -1, r: 8 });
    if (mode === 'notes') word.ns.forEach((n) => V.has('n:' + n.id) && E.push({ a: 'w:' + word.s, b: 'n:' + n.id, w: 1, k: 'w' }));
    else
      any.forEach((x) => {
        const c = V.has('t:' + x.t) && x.ns.filter((n) => word.ns.includes(n)).length;
        if (c) E.push({ a: 'w:' + word.s, b: 't:' + x.t, c, w: 0.6, k: 'w' });
      });
  }
  return { V, E };
}
// One step of the movement. Far points are taken together in boxes, so thousands stay quick.
function graphStep(P, E, al) {
  const n = P.length;
  if (!n) return;
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of P) {
    if (p.x < x0) x0 = p.x;
    if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.y > y1) y1 = p.y;
  }
  const root = { x: x0, y: y0, s: Math.max(x1 - x0, y1 - y0, 1) + 1, q: 0, cx: 0, cy: 0, p: null, c: null };
  const ins = (b, p, d) => {
    for (;;) {
      const q = b.q + p.q;
      b.cx = (b.cx * b.q + p.x * p.q) / q;
      b.cy = (b.cy * b.q + p.y * p.q) / q;
      b.q = q;
      if (!b.c && !b.p) {
        b.p = [p];
        return;
      }
      if (!b.c) {
        if (d > 18) {
          b.p.push(p);
          return;
        }
        b.c = [null, null, null, null];
        const o = b.p;
        b.p = null;
        for (const z of o) ins(kid(b, z), z, d + 1);
      }
      b = kid(b, p);
      d++;
    }
  };
  const kid = (b, p) => {
    const h = b.s / 2,
      i = (p.x >= b.x + h ? 1 : 0) + (p.y >= b.y + h ? 2 : 0);
    return b.c[i] || (b.c[i] = { x: b.x + (i & 1 ? h : 0), y: b.y + (i & 2 ? h : 0), s: h, q: 0, cx: 0, cy: 0, p: null, c: null });
  };
  for (const p of P) ins(root, p, 0);
  const st = [];
  for (const p of P) {
    st.push(root);
    while (st.length) {
      const b = st.pop(),
        dx = p.x - b.cx,
        dy = p.y - b.cy,
        d2 = dx * dx + dy * dy;
      if (b.c && b.s * b.s > d2 * 0.8) {
        for (const c of b.c) c && st.push(c);
        continue;
      }
      if (b.p) {
        for (const o of b.p) {
          if (o === p) continue;
          let ex = p.x - o.x,
            ey = p.y - o.y,
            e2 = ex * ex + ey * ey;
          if (e2 < 1) {
            ex = p.j - 0.5;
            ey = o.j - 0.5;
            e2 = 1;
          }
          const f = (o.q * al) / Math.max(e2, 30);
          p.vx += ex * f;
          p.vy += ey * f;
          // No two points on top of each other
          const m = p.r + o.r + p.pad + o.pad;
          if (e2 < m * m) {
            const e = Math.sqrt(e2),
              g = ((m - e) / e) * 0.24;
            p.vx += ex * g;
            p.vy += ey * g;
          }
        }
      } else if (d2 > 0 && d2 < 1.4e6) {
        const f = (b.q * al) / Math.max(d2, 30);
        p.vx += dx * f;
        p.vy += dy * f;
      }
    }
    p.vx -= p.x * 0.024 * al * p.g * p.pl;
    p.vy -= p.y * 0.024 * al * p.fy8 * p.g * p.pl;
  }
  for (const e of E) {
    const a = e.A,
      b = e.B,
      dx = b.x + b.vx - a.x - a.vx,
      dy = b.y + b.vy - a.y - a.vy,
      d = Math.hypot(dx, dy) || 1,
      f = ((d - e.len) / d) * al * e.str,
      t = a.deg / (a.deg + b.deg);
    b.vx -= dx * f * t;
    b.vy -= dy * f * t;
    a.vx += dx * f * (1 - t);
    a.vy += dy * f * (1 - t);
  }
  for (const p of P) {
    if (p.fix) {
      p.vx = p.vy = 0;
      continue;
    }
    p.vx *= 0.62;
    p.vy *= 0.62;
    const v = Math.hypot(p.vx, p.vy),
      k = v > 60 ? 60 / v : 1;
    p.x += p.vx * k;
    p.y += p.vy * k;
  }
}
function map(L0) {
  const v = $('v');
  v.innerHTML = `<div class="mg"><section class="mapw"><div class="mbar"><div class="seg mms" role="group" aria-label="What the map shows">${MM.map(([k, l]) => `<button data-mm="${k}" aria-pressed="${k === mmode}">${l}</button>`).join('')}</div><div class="mks" id="mks" role="group" aria-label="Show only one kind"></div></div><div id="mapbox"><canvas id="gc" tabindex="0" role="img"></canvas><p id="mnone" hidden></p><div class="mlg" id="mlg" aria-hidden="true"></div><div class="mzb"><button data-mz="in" aria-label="Closer" title="Closer"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button data-mz="out" aria-label="Further away" title="Further away"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button data-mz="fit" aria-label="Show all of it and arrange it again" title="Show all of it">${ico('full')}</button></div><div id="mcard" hidden></div></div><div class="mys" id="mys" role="group" aria-label="Show only one year"></div></section><aside id="ms" aria-live="polite"></aside></div>`;
  if (mkf && !L0.some((n) => inTag(n, mkf))) mkf = '';
  if (myf && !L0.some((n) => yrOf(n) === myf)) myf = 0;
  const box = $('mapbox'),
    cv = $('gc'),
    c = cv.getContext('2d'),
    me = { raf: 0 };
  sim = me;
  let W = box.clientWidth,
    H = box.clientHeight,
    I,
    G = { V: new Map(), E: [] },
    P = [],
    al = 0,
    dim = 0,
    hot = null,
    live = 0,
    C = {},
    old = [];
  const sm = () => W < 620,
    cam = () => GCAM[mmode] || (GCAM[mmode] = { x: 0, y: 0, z: 1, auto: true, to: null }),
    bars = () => {
      const ky = L0.filter((n) => !myf || yrOf(n) === myf),
        yk = L0.filter((n) => !mkf || inTag(n, mkf)),
        kc = kinds()
          .map((k) => [k, ky.filter((n) => inTag(n, k)).length])
          .filter((x) => x[1] || x[0] === mkf),
        K = $('mks');
      K.hidden = kc.length < 2 || mmode === 'kinds';
      K.innerHTML =
        `<button data-mk="" aria-pressed="${!mkf}">Every kind</button>` +
        kc
          .map(([k, c]) => `<button data-mk="${esc(k)}" aria-pressed="${mkf === k}">${esc(kindName(k))}<small>${c}</small></button>`)
          .join('');
      const ys = L0.map(yrOf),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys),
        Y = $('mys');
      Y.hidden = !L0.length || y0 === y1;
      if (Y.hidden) return;
      const S = [];
      for (let y = Math.max(y0, y1 - 14); y <= y1; y++) S.push([y, yk.filter((n) => yrOf(n) === y).length]);
      const m = Math.max(1, ...S.map((c) => c[1]));
      Y.innerHTML = S.map(
        ([y, c]) =>
          `<button data-my="${y}" aria-pressed="${myf === y}" ${c || myf === y ? '' : 'disabled'} aria-label="${y}, ${plu(c, 'note')}"><i style="height:${c ? Math.round(4 + (c / m) * 20) : 2}px"></i><span>${sm() ? "'" + String(y).slice(2) : y}</span></button>`,
      ).join('');
    };
  // The theme's colours, worked out by the browser so that the canvas can use them
  const probe = document.createElement('i');
  probe.hidden = true;
  box.append(probe);
  const paint = () => {
    const g = (x) => {
      probe.style.color = x;
      return getComputedStyle(probe).color;
    };
    C = { card: g('var(--card)'), ink: g('var(--ink)'), soft: g('var(--soft)'), line: g('var(--line)'), go: g('var(--go)'), h: [0, 1, 2, 3, 4, 5, 6].map((i) => g(`var(--c${i})`)) };
    C.d = [0, 1, 2, 3, 4, 5, 6].map((i) => g(`color-mix(in srgb, var(--c${i}) 72%, var(--ink))`));
    C.t = [0, 1, 2, 3, 4, 5, 6].map((i) => g(`color-mix(in srgb, var(--c${i}) 20%, var(--card))`));
    C.grid = g('color-mix(in srgb, var(--ink) 9%, var(--card))');
    C.edge = g('color-mix(in srgb, var(--ink) 34%, var(--card))');
  };
  const fam = getComputedStyle(document.body).fontFamily,
    hc = (p) => (p.h < 0 ? C.soft : C.h[p.h]);
  const size = () => {
    W = box.clientWidth;
    H = box.clientHeight;
    const d = Math.min(3, devicePixelRatio || 1);
    cv.width = W * d;
    cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  };
  const fitTo = (Q, mxz, now) => {
    if (!Q.length) return;
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const p of Q) {
      x0 = Math.min(x0, p.x - p.r);
      x1 = Math.max(x1, p.x + p.r);
      y0 = Math.min(y0, p.y - p.r);
      y1 = Math.max(y1, p.y + p.r);
    }
    const px = sm() ? 34 : 70,
      z = Math.max(0.08, Math.min(mxz, (W - px * 2) / (x1 - x0 || 1), (H - (sm() ? 70 : 100)) / (y1 - y0 || 1))),
      t = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 6 / z, z },
      k = cam();
    if (now) Object.assign(k, t, { to: null });
    else k.to = t;
  };
  const near8 = (id) => {
    const s = new Set([id]);
    for (const e of G.E) {
      if (e.a === id) s.add(e.b);
      if (e.b === id) s.add(e.a);
    }
    return s;
  };
  // What is lit up: the point you chose, or the one under the mouse
  let lit = null,
    litId = '';
  const light = () => {
    const pr = msel && msel[0] === 'p' && I.good[+msel.slice(2)],
      id = pr ? '' : (hot && hot.id) || (msel && G.V.has(msel) ? msel : '');
    litId = id;
    lit = pr && mmode === 'notes' ? new Set(['n:' + pr.a.id, 'n:' + pr.b.id]) : id ? near8(id) : null;
  };
  const draw8 = () => {
    const k = cam(),
      sx = (p) => (p.x - k.x) * k.z + W / 2,
      sy = (p) => (p.y - k.y) * k.z + H / 2,
      // Points grow a little slower than the space between them
      rz = Math.max(sm() ? 0.6 : 0.8, Math.min(2.4, Math.pow(k.z, 0.7) * (sm() ? 0.86 : 1))),
      rr = (p) => p.r * rz * p.s;
    c.clearRect(0, 0, W, H);
    // A quiet grid of dots that moves along
    let gs = 34 * k.z;
    while (gs < 24) gs *= 2;
    while (gs > 52) gs /= 2;
    c.fillStyle = C.grid;
    const ox = (((W / 2 - k.x * k.z) % gs) + gs) % gs,
      oy = (((H / 2 - k.y * k.z) % gs) + gs) % gs;
    for (let x = ox; x < W; x += gs) for (let y = oy; y < H; y += gs) c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
    const low = 1 - dim * 0.86,
      is = (id) => !lit || lit.has(id);
    c.lineCap = 'round';
    // Lines, the lit ones last
    for (const e of G.E) {
      const on = lit && (litId ? e.a === litId || e.b === litId : lit.has(e.a) && lit.has(e.b)),
        s = Math.min(e.A.s, e.B.s);
      if (on && dim > 0.3) continue;
      const base = e.k === 'nt' ? 0.42 : e.k === 'nn' ? 0.5 : 0.42 + e.w * 0.5;
      c.globalAlpha = base * s * (lit ? low * 0.8 : 1);
      c.strokeStyle = e.k === 'nt' ? hc(e.B) : C.edge;
      c.lineWidth = e.k === 'nt' ? 0.8 : e.k === 'nn' ? 0.8 : 0.8 + e.w * 1.2;
      c.beginPath();
      c.moveTo(sx(e.A), sy(e.A));
      c.lineTo(sx(e.B), sy(e.B));
      c.stroke();
    }
    const tagsOn = [];
    if (lit && dim > 0.3)
      for (const e of G.E) {
        if (!(litId ? e.a === litId || e.b === litId : lit.has(e.a) && lit.has(e.b))) continue;
        const o = e.a === litId ? e.B : e.A;
        c.globalAlpha = Math.min(1, dim * 1.1) * 0.9;
        c.strokeStyle = o.h < 0 || o.k === 'n' ? hc(e.a === litId ? e.A : e.B) : C.h[o.h];
        c.lineWidth = e.k === 'nt' ? 1.3 : 1.4 + e.w * 1.6;
        if (e.k === 'w') c.setLineDash([5, 5]);
        c.beginPath();
        c.moveTo(sx(e.A), sy(e.A));
        c.lineTo(sx(e.B), sy(e.B));
        c.stroke();
        c.setLineDash([]);
        if (e.c) tagsOn.push([(sx(e.A) + sx(e.B)) / 2, (sy(e.A) + sy(e.B)) / 2, e.c, Math.hypot(sx(e.A) - sx(e.B), sy(e.A) - sy(e.B)) - rr(e.A) - rr(e.B)]);
      }
    // How many notes the two have together, written on the line
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `500 12px ${fam}`;
    for (const [x, y, t, d] of tagsOn) {
      if (d < 40) continue;
      const w = c.measureText(t).width + 10;
      c.globalAlpha = dim;
      c.fillStyle = C.card;
      c.beginPath();
      c.roundRect(x - w / 2, y - 9, w, 18, 5);
      c.fill();
      c.fillStyle = C.soft;
      c.fillText(t, x, y + 0.5);
    }
    // Points
    for (const p of [...old, ...P]) {
      const x = sx(p),
        y = sy(p),
        r = rr(p);
      if (x < -60 || y < -60 || x > W + 60 || y > H + 60 || r < 0.2) continue;
      c.globalAlpha = is(p.id) ? 1 : low;
      if (p.k === 'n') {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fillStyle = p.h < 0 ? C.edge : C.h[p.h];
        c.fill();
        if (r > 3) {
          c.lineWidth = 1;
          c.strokeStyle = C.card;
          c.stroke();
        }
      } else {
        // The lines stop at the edge of a point, not under a see-through one
        c.beginPath();
        c.arc(x, y, r + (p.k === 't' ? 4.4 : 2.5), 0, 7);
        c.globalAlpha = 1;
        c.fillStyle = C.card;
        c.fill();
        c.globalAlpha = is(p.id) ? 1 : low;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fillStyle = p.k === 't' ? C.h[p.h] : p.k === 'k' ? C.t[p.h] : C.card;
        c.fill();
        c.lineWidth = p.k === 'k' ? 2 : 1;
        c.strokeStyle = p.k === 'w' ? C.ink : p.k === 'k' ? C.h[p.h] : C.d[p.h];
        if (p.k === 'w') c.setLineDash([4, 3.5]);
        c.stroke();
        c.setLineDash([]);
        if (p.k === 't') {
          // A fine ring around each tag
          c.globalAlpha *= 0.55;
          c.beginPath();
          c.arc(x, y, r + 3.2, 0, 7);
          c.lineWidth = 1;
          c.strokeStyle = C.h[p.h];
          c.stroke();
        } else if (p.k === 'k') {
          c.beginPath();
          c.arc(x, y, r * 0.36, 0, 7);
          c.fillStyle = C.h[p.h];
          c.fill();
        }
      }
      if (p.id === msel || p === hot) {
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(x, y, r + 6.5, 0, 7);
        c.lineWidth = 2;
        c.strokeStyle = p.id === msel ? C.go : C.soft;
        c.stroke();
      }
    }
    // Names: the biggest first, and none on top of another
    const R = [],
      Q = P.filter((p) => p.k !== 'n' || (lit && lit.has(p.id)) || k.z > 1.55).sort(
        (a, b) => (b === hot || b.id === msel) - (a === hot || a.id === msel) || (lit ? lit.has(b.id) - lit.has(a.id) : 0) || (a.k === 'n') - (b.k === 'n') || b.r - a.r,
      );
    c.lineJoin = 'round';
    c.textBaseline = 'top';
    const over = (b, me8) =>
      ((b[0] < 2 || b[2] > W - 2) && sx(me8) > 8 && sx(me8) < W - 8) ||
      R.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      D8.some((o) => o[4] !== me8 && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    // A name goes below its point, or beside or above it when something is in the way
    const D8 = P.filter((p) => p.k !== 'n' && p.s > 0.5 && (!lit || dim < 0.5 || lit.has(p.id))).map((p) => {
      const x = sx(p),
        y = sy(p),
        r = rr(p) + 2;
      return [x - r, y - r, x + r, y + r, p];
    });
    let nn = 0;
    for (const p of Q) {
      const x = sx(p),
        y = sy(p),
        g = rr(p) + (p.k === 't' ? 7 : 6);
      if (x < -40 || y < -30 || x > W + 40 || y > H + 20 || p.s < 0.5) continue;
      const note = p.k === 'n',
        on = p === hot || p.id === msel;
      if (note && !on && ++nn > 70) continue;
      const f = note ? (on ? 13.5 : 12) : Math.min(16, (sm() ? 11 : 11.5) + p.r * (p.k === 'k' ? 0.22 : 0.3));
      c.font = `${note ? (on ? 600 : 400) : 600} ${f.toFixed(1)}px ${fam}`;
      let t = p.l;
      const cap = on ? 44 : note ? 24 : 26;
      if (t.length > cap) t = t.slice(0, cap - 1).trimEnd() + '…';
      const cn = note || !p.c ? '' : ' ' + p.c,
        w0 = c.measureText(t).width,
        w = w0 + (cn ? c.measureText(cn).width * 0.9 : 0),
        S = [
          [x - w / 2, y + g],
          [x + g, y - f / 2 - 1],
          [x - g - w, y - f / 2 - 1],
          [x - w / 2, y - g - f - 2],
        ],
        bx = ([a, b]) => [a - 2, b - 1, a + w + 2, b + f + 2];
      // The side it was on last time comes first, so names don't hop about
      let i = [p.sd || 0, 0, 1, 2, 3].find((i) => !over(bx(S[i]), p));
      if (i === undefined) {
        if (!on) continue;
        i = 0;
      }
      p.sd = i;
      const [lx, ly] = S[i];
      R.push(bx(S[i]));
      c.globalAlpha = (is(p.id) ? 1 : low) * p.s;
      c.lineWidth = 4;
      c.strokeStyle = C.card;
      c.textAlign = 'left';
      c.strokeText(t, lx, ly);
      c.fillStyle = note && !on ? C.soft : C.ink;
      c.fillText(t, lx, ly);
      if (cn) {
        c.font = `400 ${(f * 0.9).toFixed(1)}px ${fam}`;
        c.strokeText(cn, lx + w0, ly + f * 0.07);
        c.fillStyle = C.soft;
        c.fillText(cn, lx + w0, ly + f * 0.07);
      }
      c.textAlign = 'center';
    }
    c.globalAlpha = 1;
  };
  const tick = () => {
    me.raf = 0;
    if (!cv.isConnected || sim !== me) return;
    let more = live > 0;
    if (live > 0) {
      live--;
      paint();
    }
    if (al > 0.012) {
      graphStep(P, G.E, al);
      al *= drag && drag.p ? 0.995 : 0.972;
      more = true;
    }
    for (const p of P)
      if (p.s < 1) {
        p.s = Math.min(1, p.s + 0.07);
        more = true;
      }
    if (old.length) {
      old.forEach((p) => (p.s -= 0.12));
      old = old.filter((p) => p.s > 0.05);
      more = true;
    }
    const k = cam(),
      want = lit ? 1 : 0;
    if (Math.abs(want - dim) > 0.01) {
      dim += (want - dim) * 0.22;
      more = true;
    } else dim = want;
    if (k.auto && !k.to && al > 0.012) fitTo(P, 1.9);
    if (k.to) {
      k.x += (k.to.x - k.x) * 0.16;
      k.y += (k.to.y - k.y) * 0.16;
      k.z *= Math.pow(k.to.z / k.z, 0.16);
      if (Math.abs(k.to.x - k.x) * k.z + Math.abs(k.to.y - k.y) * k.z < 0.4 && Math.abs(k.to.z / k.z - 1) < 0.004) k.to = null;
      else if (k.auto && al > 0.012) k.to = null;
      more = true;
    }
    draw8();
    if (more) run();
  };
  const run = () => {
    if (!me.raf) me.raf = requestAnimationFrame(tick);
  };
  const card = () => {
    // On a phone the panel is below the map, so what you chose also shows here
    const e = $('mcard'),
      p = msel && G.V.get(msel);
    e.hidden = !p || innerWidth > 820;
    if (e.hidden) return;
    e.innerHTML = `<span><b dir="auto">${esc(p.l)}</b><small>${p.k === 'n' ? `${dmy(made(p.n), 1)}, ${plu(words(p.n), 'word')}` : plu(p.c, 'note')}</small></span>${p.k === 'n' ? `<button class="nw" data-n="${esc(p.n.id)}">Open</button>` : p.k === 'w' ? '' : `<button class="nw" data-k="open:${esc(p.l)}">See all</button>`}<button class="b" data-mz="more">More</button><button class="ic" data-k="home" aria-label="Close">${ico('cross')}</button>`;
  };
  // Builds the points and lines for this view, and keeps everything that was there in its place
  const build = (fresh) => {
    const w = msel && msel[0] === 'w' && I.T.find((o) => o.s === msel.slice(2)),
      g = graphOf(Lf, I, mmode, w || null),
      was = new Map(P.map((p) => [p.id, p]));
    let nw = 0;
    G = g;
    P = [...g.V.values()];
    for (const e of g.E) {
      e.A = g.V.get(e.a);
      e.B = g.V.get(e.b);
      e.A.deg = (e.A.deg || 0) + 1;
      e.B.deg = (e.B.deg || 0) + 1;
    }
    P.forEach((p, i) => {
      const o = was.get(p.id),
        at = GP.get(mmode + p.id) || o || GP.get('any' + p.id);
      p.deg = p.deg || 1;
      p.j = h32(p.id);
      p.vx = p.vy = 0;
      p.pad = p.k === 'n' ? 1.8 : mmode === 'notes' ? 9 : 17;
      p.q = p.k === 'n' ? 30 : mmode === 'notes' ? 420 + p.c * 9 : p.k === 'k' ? 2600 : 1150 + p.r * 40;
      p.pl = mmode === 'notes' ? 1 : 1.7;
      // A note without tags stays near the rest
      p.g = p.k === 'n' && !g.E.some((e) => e.A === p || e.B === p) ? 2.6 : 1;
      p.fy8 = Math.max(0.7, Math.min(2.2, W / H));
      p.s = o ? o.s : GP.has(mmode + p.id) ? 1 : 0;
      if (at) {
        p.x = at.x;
        p.y = at.y;
        p.fix = GP.has(mmode + p.id) && at.fix;
      } else {
        nw++;
        // Round the middle, the biggest first, or beside something it belongs to
        const a = i * 2.39996,
          d = 26 * Math.sqrt(i + 1);
        p.x = Math.cos(a) * d + p.j * 8;
        p.y = Math.sin(a) * d + p.j * 5;
      }
    });
    P.forEach((p) => {
      if (p.k !== 'n' || GP.has(mmode + p.id) || was.has(p.id)) return;
      const M = g.E.filter((e) => e.k === 'nt' && e.A === p).map((e) => e.B);
      if (M.length) {
        p.x = M.reduce((s, m) => s + m.x, 0) / M.length + Math.cos(p.j * 40) * 30;
        p.y = M.reduce((s, m) => s + m.y, 0) / M.length + Math.sin(p.j * 40) * 30;
      }
    });
    for (const e of g.E) {
      e.len = e.A.r + e.B.r + { nt: 20 + e.A.j * 16, nn: 44, tt: 96 - Math.min(44, e.w * 44), kt: 74, w: mmode === 'notes' ? 60 : 90 }[e.k];
      e.str = (e.k === 'nn' ? 0.12 : e.k === 'tt' ? 0.5 + e.w * 0.5 : 0.9) / Math.min(e.A.deg, e.B.deg) + (e.k === 'nn' ? 0 : 0.02);
    }
    old = [...was.values()].filter((p) => !g.V.has(p.id) && p.s > 0.1).slice(0, 400);
    if (nw || fresh) {
      al = Math.max(al, nw > P.length * 0.3 ? 1 : 0.32);
      // The first rough arranging happens before anything shows
      const t = performance.now();
      if (nw > P.length * 0.5) while (al > (calm.matches ? 0.013 : 0.34) && performance.now() - t < (calm.matches ? 900 : 160)) {
        graphStep(P, G.E, al);
        al *= 0.972;
      }
      if (cam().auto) fitTo(P, 1.9, nw > P.length * 0.5);
    }
    if (calm.matches) {
      P.forEach((p) => (p.s = 1));
      old = [];
      const t = performance.now();
      while (al > 0.013 && performance.now() - t < 500) {
        graphStep(P, G.E, al);
        al *= 0.95;
      }
      al = 0;
      if (cam().auto) fitTo(P, 1.9, true);
    }
    const none = $('mnone');
    none.hidden = P.length > 0;
    none.textContent = mmode === 'kinds' ? 'No kinds here yet. Give a note a kind and it shows up on this map.' : mmode === 'tags' ? 'No tags here yet. Add tags to your notes and they show up on this map.' : 'No notes here yet.';
    $('mlg').innerHTML = (mmode === 'notes' ? '<span><i class="n"></i>Note</span><span><i class="t"></i>Tag</span>' : mmode === 'kinds' ? '<span><i class="k"></i>Kind</span><span><i class="t"></i>Tag</span>' : '') + (mmode === 'notes' && Lf.length > 1500 ? '<span>The 1,500 latest notes</span>' : '');
    cv.setAttribute('aria-label', `Map of ${plu(P.length, 'point')}. Arrow keys move it, plus and minus change the size. The panel beside it lists the same things.`);
    cv.graph = { P, E: G.E, cam };
  };
  const keep = () =>
    P.forEach((p) => {
      const o = { x: p.x, y: p.y, fix: p.fix };
      GP.set(mmode + p.id, o);
      if (p.k !== 'n') GP.set('any' + p.id, o);
    });
  let Lf = L0;
  const filt = (fresh) => {
    Lf = L0.filter((n) => (!mkf || inTag(n, mkf)) && (!myf || yrOf(n) === myf));
    I = insight(Lf);
    if (
      (msel && msel[0] === 't' && !I.any.has(msel.slice(2))) ||
      (msel && msel[0] === 'n' && !Lf.some((n) => 'n:' + n.id === msel)) ||
      (msel && msel[0] === 'w' && !I.T.some((o) => o.s === msel.slice(2)))
    ) {
      msel = null;
      mtrail = [];
    }
    bars();
    mp = { I, near: (x) => nearT(x, I.tags), wake, box };
    build(fresh);
    light();
    card();
    mside();
    run();
  };
  const nearT = (x, tags) =>
    tags
      .filter((y) => y.t !== x.t)
      .map((y) => ({ t: y.t, ns: y.ns, c: together(x, y) }))
      .filter((y) => y.c)
      .map((y) => ({ ...y, k: y.c / Math.sqrt(x.ns.length * y.ns.length) }))
      .sort((a, b) => b.c * b.k - a.c * a.k);
  // Something was chosen. From the panel, the map also goes there.
  const wake = (go8) => {
    if (sim !== me) return;
    if (msel && msel[0] === 'n' && mmode !== 'notes') return mode('notes');
    if ((msel && msel[0] === 'w') || P.some((p) => p.k === 'w')) {
      keep();
      build(true);
    }
    hot = null;
    light();
    card();
    if (go8 && lit) {
      cam().auto = false;
      fitTo(
        P.filter((p) => lit.has(p.id)),
        1.5,
        calm.matches,
      );
    } else if (go8 && !msel) {
      cam().auto = true;
      fitTo(P, 1.9, calm.matches);
    }
    run();
  };
  const mode = (m) => {
    keep();
    mmode = m;
    ls('leaves-mapmode', m);
    if (m === 'kinds') mkf = '';
    v.querySelectorAll('[data-mm]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mm === m));
    pill(v.querySelector('.mms'), v.querySelector('.mms [aria-pressed=true]'), 'mms');
    hot = null;
    al = 0;
    filt(true);
    if (msel && G.V.has(msel)) wake(true);
  };
  const pick8 = (id) => {
    msel = id;
    if (id) {
      const j = mtrail.indexOf(id);
      j < 0 ? mtrail.push(id) : (mtrail.length = j + 1);
    } else mtrail = [];
    mside();
    wake();
  };
  const zoom = (f, x = W / 2, y = H / 2) => {
    const k = cam(),
      z = Math.max(0.08, Math.min(6, k.z * f));
    k.auto = false;
    k.to = null;
    // What is under the finger stays under it
    k.x += (x - W / 2) * (1 / k.z - 1 / z);
    k.y += (y - H / 2) * (1 / k.z - 1 / z);
    k.z = z;
    run();
  };
  const glide = (f) => {
    const k = cam();
    k.auto = false;
    k.to = { x: k.x, y: k.y, z: Math.max(0.08, Math.min(6, (k.to ? k.to.z : k.z) * f)) };
    if (calm.matches) Object.assign(k, k.to, { to: null });
    run();
  };
  const hit = (x, y, touch) => {
    const k = cam(),
      rz = Math.max(sm() ? 0.6 : 0.8, Math.min(2.4, Math.pow(k.z, 0.7) * (sm() ? 0.86 : 1)));
    let b = null,
      bd = Infinity;
    for (const p of P) {
      const d = Math.hypot((p.x - k.x) * k.z + W / 2 - x, (p.y - k.y) * k.z + H / 2 - y) - p.r * rz;
      if (d < (touch ? 14 : 6) && d < bd) {
        bd = d;
        b = p;
      }
    }
    return b;
  };
  const F = new Map();
  let drag = null,
    last = { t: 0, id: '' };
  const at8 = (e) => {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  cv.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (x) {}
    const [x, y] = at8(e);
    F.set(e.pointerId, [x, y]);
    cam().to = null;
    if (F.size === 1) {
      const p = hit(x, y, e.pointerType !== 'mouse');
      drag = { p, x, y, mv: false, t: performance.now() };
    } else if (drag) {
      // A second finger: now it's a pinch
      if (drag.p) drag.p.fix = drag.was;
      drag = { pinch: true, mv: true };
    }
    cv.classList.add('gr');
  });
  cv.addEventListener('pointermove', (e) => {
    const [x, y] = at8(e),
      o = F.get(e.pointerId),
      k = cam();
    if (!o) {
      if (e.pointerType !== 'mouse') return;
      const p = hit(x, y);
      if (p !== hot) {
        hot = p;
        cv.style.cursor = p ? 'pointer' : '';
        light();
        run();
      }
      return;
    }
    if (F.size > 1) {
      const z = [...F].find((f) => f[0] !== e.pointerId)[1],
        d0 = Math.hypot(o[0] - z[0], o[1] - z[1]) || 1,
        d1 = Math.hypot(x - z[0], y - z[1]) || 1;
      k.auto = false;
      k.x -= (x - o[0]) / 2 / k.z;
      k.y -= (y - o[1]) / 2 / k.z;
      zoom(d1 / d0, (x + z[0]) / 2, (y + z[1]) / 2);
      F.set(e.pointerId, [x, y]);
      return;
    }
    if (drag && !drag.mv && Math.hypot(x - drag.x, y - drag.y) > 5) {
      drag.mv = true;
      if (drag.p) drag.was = drag.p.fix;
    }
    if (drag && drag.mv && !drag.pinch) {
      k.auto = false;
      if (drag.p) {
        // The point follows, and what hangs on it comes along
        drag.p.fix = true;
        drag.p.x = (x - W / 2) / k.z + k.x;
        drag.p.y = (y - H / 2) / k.z + k.y;
        al = Math.max(al, calm.matches ? 0 : 0.22);
      } else {
        k.x -= (x - o[0]) / k.z;
        k.y -= (y - o[1]) / k.z;
      }
      run();
    }
    F.set(e.pointerId, [x, y]);
  });
  const up8 = (e) => {
    if (!F.delete(e.pointerId)) return;
    cv.classList.remove('gr');
    if (F.size) return;
    const d = drag;
    drag = null;
    if (!d || e.type === 'pointercancel') return;
    if (d.mv) {
      keep();
      run();
      return;
    }
    if (d.pinch) return;
    const id = d.p ? d.p.id : '',
      now = performance.now(),
      two = now - last.t < 340 && last.id === id;
    last = { t: two ? 0 : now, id };
    if (two && d.p) {
      if (d.p.k === 'n') open(d.p.n, false);
      else if (d.p.k !== 'w') {
        tag = d.p.l;
        gf = null;
        go('index');
      }
      return;
    }
    if (two) return zoom(1.7, d.x, d.y);
    if (id !== (msel || '')) pick8(id || null);
  };
  cv.addEventListener('pointerup', up8);
  cv.addEventListener('pointercancel', up8);
  cv.addEventListener('pointerleave', () => {
    if (hot) {
      hot = null;
      light();
      run();
    }
  });
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const [x, y] = at8(e);
      zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaMode ? e.deltaY * 20 : e.deltaY)) * (e.ctrlKey ? 0.012 : 0.0045)), x, y);
    },
    { passive: false },
  );
  cv.addEventListener('keydown', (e) => {
    const k = cam(),
      s = 60 / k.z,
      m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (m) {
      k.auto = false;
      k.x += m[0];
      k.y += m[1];
      run();
    } else if (e.key === '+' || e.key === '=') glide(1.4);
    else if (e.key === '-') glide(1 / 1.4);
    else if (e.key === 'Escape' && msel) pick8(null);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mz]');
    if (!b) return;
    e.stopPropagation();
    const z = b.dataset.mz;
    if (z === 'more') $('ms').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    else if (z === 'fit') {
      P.forEach((p) => (p.fix = false));
      cam().auto = true;
      al = calm.matches ? 0 : 0.5;
      fitTo(P, 1.9, calm.matches);
      run();
      setTimeout(keep, 1500);
    } else glide(z === 'in' ? 1.5 : 1 / 1.5);
  });
  v.querySelector('.mbar').onclick = (e) => {
    const m = e.target.closest('[data-mm]'),
      b = e.target.closest('[data-mk]');
    if (m && m.dataset.mm !== mmode) mode(m.dataset.mm);
    if (b) {
      mkf = b.dataset.mk;
      const x = $('mks').scrollLeft;
      keep();
      filt(true);
      $('mks').scrollLeft = x;
    }
  };
  $('mys').onclick = (e) => {
    const b = e.target.closest('[data-my]');
    if (b) {
      myf = myf === +b.dataset.my ? 0 : +b.dataset.my;
      keep();
      filt(true);
    }
  };
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      if (!cv.isConnected || (box.clientWidth === W && box.clientHeight === H)) return;
      size();
      if (cam().auto) fitTo(P, 1.9, true);
      run();
    }).observe(box);
  // New theme, new colours
  const mo = new MutationObserver(() => {
    if (!cv.isConnected) return mo.disconnect();
    live = 45;
    run();
  });
  mo.observe(document.documentElement, { attributes: true });
  me.keep = keep;
  if (msel && msel[0] === 'p') msel = null;
  size();
  paint();
  filt();
  size();
  bars();
  pill(v.querySelector('.mms'), v.querySelector('.mms [aria-pressed=true]'), 'mms');
}
/* Your own sections: a name and the tags you put under it. Kept in the collections file, so every device has them. */
const PIN8 = 'pinned',
  KIN8 = 'kinds';
let SEC = [],
  SED = null;
const secLive = () => SEC.filter((s) => !s.del && s.id !== PIN8 && s.id !== KIN8).sort((a, b) => a.n - b.n),
  secOf = (t) => secLive().find((s) => s.tags.includes(t)),
  secGet = (id) => SEC.find((s) => s.id === id && !s.del),
  secSave = async (...S) => {
    for (const s of S) s.at = Date.now();
    CDY = true;
    draw();
    await kvPut('secs', SEC);
    chan && chan.postMessage({ cols: 1 });
    wantSync();
  };
const secPut = (s, t) => {
  const o = secOf(t),
    C = [];
  if (o === s) return;
  if (o) {
    o.tags = o.tags.filter((x) => x !== t);
    C.push(o);
  }
  if (s) {
    s.tags = [...s.tags, t];
    C.push(s);
  }
  if (C.length) secSave(...C);
};
const secMerge = async (L) => {
  let ch = false;
  for (const c of L || []) {
    if (!c || !c.id || !okId(c.id) || !Array.isArray(c.tags)) continue;
    const m = SEC.find((x) => x.id === c.id);
    if (!m) {
      SEC.push(c);
      ch = true;
    } else if (c.at > m.at) {
      Object.assign(m, c);
      if (!c.del) delete m.del;
      ch = true;
    }
  }
  if (ch) {
    await kvPut('secs', SEC);
    draw();
  }
};
function secOpen(id) {
  SED = id ? secGet(id) : null;
  const N1 = !SED;
  if (N1) {
    SED = {
      id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      name: '',
      tags: [],
      n: Math.max(0, ...SEC.map((s) => s.n || 0)) + 1,
      at: 0,
    };
    SEC.push(SED);
  }
  $('sch').textContent = N1 ? 'New section' : 'Edit section';
  $('scn').value = SED.name;
  $('sci').value = '';
  secDraw();
  $('sc8').showModal();
  if (N1) $('scn').focus();
}
function secDraw() {
  const w = tagf($('sci').value),
    live = secLive(),
    i = live.indexOf(SED),
    at = treeTags().filter((x) => !yr(x[0]) || w),
    L = [...at.filter((x) => SED.tags.includes(x[0])), ...at.filter((x) => !SED.tags.includes(x[0]))].filter(
      (x) => !w || x[0].includes(w),
    );
  $('scc').innerHTML =
    L.slice(0, w ? 80 : 60)
      .map(([t, c]) => {
        const on = SED.tags.includes(t),
          o = !on && secOf(t);
        return `<button class="chip" data-st="${esc(t)}" aria-pressed="${on}" style="${col(t)}">${esc(t)}<small>${o ? 'in ' + esc(o.name || 'another section') : c}</small></button>`;
      })
      .join('') || '<p>No tag like that.</p>';
  $('scb').innerHTML =
    `${live.length > 1 && SED.at ? `<button class="b" data-sx="up" ${i < 1 ? 'disabled' : ''}>Move up</button><button class="b" data-sx="down" ${i > live.length - 2 ? 'disabled' : ''}>Move down</button>` : ''}${SED.at ? '<button class="b" data-sx="del">Delete section</button>' : ''}`;
}
$('sci').oninput = () => secDraw();
$('scn').oninput = () => {
  SED.name = $('scn').value.trim();
};
$('scn').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('sci').focus();
  }
};
$('sc8').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('sc8') || (b && b.dataset.sx === 'ok')) {
    $('sc8').close();
    return;
  }
  if (!b) return;
  const t = b.dataset.st,
    x = b.dataset.sx;
  if (t !== undefined) {
    const on = SED.tags.includes(t);
    if (on) SED.tags = SED.tags.filter((y) => y !== t);
    else {
      const o = secOf(t);
      if (o) {
        o.tags = o.tags.filter((y) => y !== t);
        o.at = Date.now();
      }
      SED.tags = [...SED.tags, t];
    }
    SED.ed = 1;
    const y = $('scc').scrollTop;
    b.setAttribute('aria-pressed', !on);
    b.querySelector('small').textContent = treeTags().find((z) => z[0] === t)[1];
    $('scc').scrollTop = y;
  } else if (x === 'up' || x === 'down') {
    const L = secLive(),
      i = L.indexOf(SED),
      o = L[i + (x === 'up' ? -1 : 1)];
    if (o) {
      [o.n, SED.n] = [SED.n, o.n];
      secSave(o, SED);
      secDraw();
    }
  } else if (x === 'del') {
    const s = SED;
    SED = null;
    s.del = 1;
    $('sc8').close();
    secSave(s);
    toast('Section deleted. The tags and notes stay.', () => {
      delete s.del;
      secSave(s);
    });
  }
});
$('sc8').addEventListener('close', () => {
  const s = SED;
  SED = null;
  if (!s) return;
  if (!s.name && !s.tags.length && !s.at) {
    SEC = SEC.filter((x) => x !== s);
    return;
  }
  s.name = s.name || 'Section';
  delete s.ed;
  secSave(s);
});
/* With a mouse: drag a tag onto a section */
let DT = '';
const nav8 = document.querySelector('nav'),
  dropOf = (e) => {
    const x = e.target.closest && e.target.closest('[data-in]');
    return x && x.dataset.in;
  },
  dropLit = (k) =>
    nav8
      .querySelectorAll('.fh[data-in]')
      .forEach((h) => h.classList.toggle('dov', h.dataset.in === k && !!k));
nav8.addEventListener('dragstart', (e) => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  DT = b.dataset.t;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', DT);
  setTimeout(() => DT && nav8.classList.add('dgn'), 0);
});
nav8.addEventListener('dragover', (e) => {
  const k = DT && dropOf(e);
  if (k && !(k === 'x' && !secOf(DT))) {
    e.preventDefault();
    dropLit(k);
  } else dropLit('');
});
nav8.addEventListener('drop', (e) => {
  const k = DT && dropOf(e);
  if (!k) return;
  e.preventDefault();
  const t = DT;
  dragOff();
  secPut(k === 'x' ? null : secGet(k), t);
});
const dragOff = () => {
  DT = '';
  nav8.classList.remove('dgn');
  dropLit('');
};
nav8.addEventListener('dragend', dragOff);
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest && e.target.closest('[data-sec]');
    if (b) {
      e.stopPropagation();
      e.preventDefault();
      secOpen(b.dataset.sec);
    }
  },
  true,
);
/* The same sections on the Index page */
function pockets(G) {
  const S = secLive(),
    P = (L, big) =>
      `<div class="pkg">${L.map(([t, ns], i) => pocket(t, ns, big && i === 0 && ns.length > 2)).join('')}</div>`,
    add = `<button class="tb8 sadd" data-sec="">${XI.plus}New section</button>`;
  // Kinds that are in none of your sections come last, under their own heading
  const KP = G.filter((g) => isKind(g[0]) && !secOf(g[0])),
    kh = KP.length
      ? `<div class="ish"><h3>Kinds</h3><button class="tb8" data-a="kinds" aria-label="Edit kinds">Edit</button></div>${P(KP)}`
      : '';
  G = G.filter((g) => !KP.includes(g));
  if (!S.length) return P(G, true) + (G.length > 3 ? add : '') + kh;
  const m = new Map(G),
    used = new Set();
  let h = '';
  for (const s of S) {
    const L = s.tags
      .filter((t) => m.has(t))
      .map((t) => [t, m.get(t)])
      .sort((a, b) => b[1].length - a[1].length);
    s.tags.forEach((t) => used.add(t));
    h += `<div class="ish"><h3 dir="auto">${esc(s.name)}</h3><button class="tb8" data-sec="${esc(s.id)}" aria-label="Edit ${esc(s.name)}">Edit</button></div>${L.length ? P(L) : '<p class="smp">No notes match in this section.</p>'}`;
  }
  const R = G.filter((g) => !used.has(g[0]));
  return h + (R.length ? `<div class="ish"><h3>Everything else</h3></div>${P(R)}` : '') + add + kh;
}
/* Statistics: what is in the notes, in numbers. Counted here on the device, each time the page opens.
   Words count on the day the note was made, because that is the only day every note has. */
let SPR = ls('leaves-stats') || 'y';
const wc = (n) => {
    if (n._wb !== n.b) {
      n._wb = n.b;
      n._wc = words(n);
    }
    return n._wc;
  },
  num = (x) => Math.round(x).toLocaleString('en-US'),
  short8 = (x) => (x >= 1e6 ? +(x / 1e6).toFixed(1) + 'M' : x >= 1e4 ? Math.round(x / 1e3) + 'k' : num(x)),
  long8 = (s) => {
    const m = Math.round(s / 60);
    return m < 1 ? s + ' sec' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  },
  day0 = (t) => new Date(t).setHours(0, 0, 0, 0),
  // Notes from another app often have a date without a time, which would all count as midnight
  timed = (n) => {
    const t = made(n);
    return t % D !== 0 && t !== day0(t);
  };
// Columns with one line of words above them, which says what you point at, tap or reach with the arrow keys
const cols8 = (title, rest, C, cls = '') => {
  const m = Math.max(1, ...C.map((c) => c.v));
  return `<section class="sx ${cls}"><h3>${title}</h3><p class="sro" data-rest="${esc(rest)}">${esc(rest)}</p><div class="sco" tabindex="0" role="group" aria-label="${title}. Use the arrow keys to go through them.">${C.map(
    (c) =>
      `<span data-say="${esc(c.say)}"><i style="height:${c.v ? Math.max(3, (c.v / m) * 100).toFixed(1) : 0}%"></i></span>`,
  ).join('')}</div><div class="sla" aria-hidden="true">${C.map((c) => `<span>${c.l || ''}</span>`).join('')}</div></section>`;
};
const rows8 = (title, R, cls = '') => {
  const m = Math.max(1, ...R.map((r) => r[1]));
  return R.length
    ? `<section class="sx ${cls}"><h3>${title}</h3>${R.map(([t, c]) => `<button class="sr8" data-st8="${esc(t)}"><b dir="auto">${esc(t)}</b><i><u style="width:${Math.max(1.5, (c / m) * 100).toFixed(1)}%"></u></i><small>${num(c)}</small></button>`).join('')}</section>`
    : '';
};
const best = (C, f) => {
  const b = C.reduce((a, c) => (c.v > a.v ? c : a), C[0]);
  return b && b.v ? f(b) : '';
};
function stats(L0) {
  const v = $('v'),
    ALL = L0.filter((n) => !n.lk && real(n)),
    locked = L0.filter((n) => n.lk).length,
    now = new Date(),
    Y = now.getFullYear(),
    today = day0(now),
    // 29 days back by the calendar, since a day with a clock change is not 24 hours
    d30 = +new Date(Y, now.getMonth(), now.getDate() - 29),
    L = ALL.filter((n) =>
      SPR === '30' ? made(n) >= d30 : SPR === 'y' ? new Date(made(n)).getFullYear() === Y : true,
    ),
    head = `<div class="sb" role="group" aria-label="Which notes to count">${[
      ['30', '30 days'],
      ['y', 'This year'],
      ['all', 'All time'],
    ]
      .map(([k, l]) => `<button data-sp="${k}" aria-pressed="${SPR === k}">${l}</button>`)
      .join('')}</div>`,
    only =
      L0.length < N.length
        ? `<p class="smp son">Counting only ${tag ? `notes in ${esc(tag)}` : 'the notes you searched for'}${tag && (q || fk || fy) ? ' that match your search' : ''}. <button data-a="scount">Count all</button></p>`
        : '';
  if (!L.length) {
    v.innerHTML = `<div class="stv">${head}${only}<div class="none">${ALL.length ? 'No notes from this time.' : 'Statistics show up here once you have written something.'}</div></div>`;
    return;
  }
  const W = L.reduce((s, n) => s + wc(n), 0),
    days = new Map();
  L.forEach((n) => {
    const d = day0(made(n));
    days.has(d) ? days.get(d).push(n) : days.set(d, [n]);
  });
  const V = L.filter((n) => n.audio),
    sec = V.reduce((s, n) => s + (n.sec || 0), 0),
    tile = (b, l) => `<div><b>${b}</b><span>${l}</span></div>`,
    tiles = `<div class="sti">${tile(num(L.length), L.length === 1 ? 'note' : 'notes')}${tile(num(W), W === 1 ? 'word' : 'words')}${tile(num(days.size), days.size === 1 ? 'day with a new note' : 'days with a new note')}${sec ? tile(long8(sec), `in ${plu(V.length, 'recording')}`) : tile(num(W / L.length), 'words per note on average')}</div>`;
  // Words over time: days, months or years, whichever leaves columns wide enough to touch
  const first = new Date(Math.min(...L.map(made))),
    B = [];
  const mon = (d, o) => d.toLocaleDateString('en-GB', o);
  if (SPR === '30')
    for (let i = 0; i < 30; i++) {
      const d = new Date(Y, now.getMonth(), now.getDate() - 29 + i);
      B.push({ a: +d, l: i % 7 === 1 ? dmy(+d) : '', nm: mon(d, { weekday: 'long', day: 'numeric', month: 'long' }) });
    }
  else {
    const y0 = first.getFullYear(),
      m0 = SPR === 'y' ? 0 : first.getMonth(),
      last = Math.max(Y * 12 + now.getMonth(), ...L.map((n) => new Date(made(n)).getFullYear() * 12 + new Date(made(n)).getMonth())),
      k = last - (y0 * 12 + m0) + 1;
    if (SPR === 'all' && k > 30)
      for (let y = y0; y <= Math.floor(last / 12); y++) {
        const span = Math.floor(last / 12) - y0 + 1,
          every = Math.ceil(span / 10);
        B.push({ a: +new Date(y, 0, 1), l: (y - y0) % every ? '' : span > 6 ? "'" + String(y).slice(2) : y, nm: String(y) });
      }
    else
      for (let i = 0; i < (SPR === 'y' ? 12 : k); i++) {
        const d = new Date(y0, m0 + i, 1),
          every = Math.ceil((SPR === 'y' ? 12 : k) / 12);
        B.push({ a: +d, l: i % every ? '' : mon(d, { month: 'narrow' }), nm: mon(d, { month: 'long', year: 'numeric' }) });
      }
  }
  B.forEach((b) => {
    b.v = 0;
    b.c = 0;
  });
  L.forEach((n) => {
    let i = B.length - 1;
    while (i > 0 && B[i].a > made(n)) i--;
    B[i].v += wc(n);
    B[i].c++;
  });
  B.forEach((b) => (b.say = `${b.nm}: ${plu2(b.v, 'word')} in ${plu2(b.c, 'note')}`));
  // The last year as a calendar, one square for a day
  const from = new Date(Y, now.getMonth(), now.getDate() - 364);
  from.setDate(from.getDate() - from.getDay());
  const cal = new Map();
  ALL.forEach((n) => {
    const d = day0(made(n));
    cal.set(d, (cal.get(d) || 0) + 1);
  });
  let cells = '',
    mths = '',
    x = 0,
    pm = -1,
    lx = -9,
    in12 = 0,
    d12 = 0;
  for (let i = 0; ; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i),
      t = +d,
      r = d.getDay();
    if (t > today) break;
    x = Math.floor(i / 7);
    const c = cal.get(t) || 0;
    in12 += c;
    d12 += c ? 1 : 0;
    if (r === 0 && d.getMonth() !== pm) {
      if (x - lx > 2) {
        mths += `<text x="${x * 14}" y="9">${mon(d, { month: 'short' })}</text>`;
        lx = x;
      }
      pm = d.getMonth();
    }
    cells += `<rect x="${x * 14}" y="${16 + r * 14}" width="11" height="11" rx="3" class="q${c > 5 ? 4 : c > 2 ? 3 : c > 1 ? 2 : c}" data-say="${mon(d, { weekday: 'short' })} ${dmy(t, 1)}: ${c ? plu(c, 'note') : 'nothing'}"/>`;
  }
  const cr = `${plu2(in12, 'note')} on ${plu2(d12, 'day')}`,
    cala = in12
      ? `<section class="sx wide"><h3>The last 12 months</h3><p class="sro" data-rest="${cr}">${cr}</p><div class="scal"><svg viewBox="0 0 ${x * 14 + 12} 114" style="width:${x * 14 + 12}px;height:114px" role="img" aria-label="Calendar of days with new notes. ${cr}.">${mths}${cells}</svg></div></section>`
      : '';
  // When: only notes that know their time
  const T = L.filter(timed),
    hr = (h) => new Date(2026, 0, 1, h).toLocaleTimeString('en-US', { hour: 'numeric' }),
    HR8 = Array.from({ length: 24 }, (_, h) => ({ h, v: 0, l: h % 6 ? '' : hr(h).replace(' ', ' ') })),
    WD = Array.from({ length: 7 }, (_, i) => ({ v: 0, nm: mon(new Date(2026, 0, 4 + i), { weekday: 'long' }), l: mon(new Date(2026, 0, 4 + i), { weekday: 'short' }) }));
  T.forEach((n) => HR8[new Date(made(n)).getHours()].v++);
  L.forEach((n) => WD[new Date(made(n)).getDay()].v++);
  HR8.forEach((c) => (c.say = `${hr(c.h)} to ${hr((c.h + 1) % 24)}: ${plu2(c.v, 'note')}`));
  WD.forEach((c) => (c.say = `${c.nm}: ${plu2(c.v, 'note')}`));
  // Topics and kinds, with everything inside them
  const tg = new Map();
  L.forEach((n) =>
    new Set(
      tagsOf(n).flatMap((t) => (tag ? (under(t, tag) ? [tag + '/' + t.slice(tag.length + 1).split('/')[0]] : holds(t, tag) ? [] : [rootOf(t)]) : [rootOf(t)])),
    ).forEach((t) => yr(t) || t === rootOf(tag) || tg.set(t, (tg.get(t) || 0) + 1)),
  );
  const S = [...tg].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)),
    top = (f) => S.filter((s) => f(isKind(s[0]))).slice(0, 8);
  // Single notes and days that stand out
  const lng = L.reduce((a, n) => (wc(n) > wc(a) ? n : a)),
    lnk = L.reduce((a, n) => (joined(n).length > joined(a).length ? n : a)),
    old = L.reduce((a, n) => (made(n) < made(a) ? n : a)),
    big = [...days].reduce((a, d) => (d[1].length > a[1].length ? d : a)),
    vo = V.length ? V.reduce((a, n) => ((n.sec || 0) > (a.sec || 0) ? n : a)) : null,
    it = (l, n, s) =>
      `<button class="mr" data-n="${esc(n.id)}"><small>${l}</small><b dir="auto">${esc(name(n))}</b><small>${s}</small></button>`;
  const out =
    (wc(lng) > 1 ? it('Longest note', lng, plu2(wc(lng), 'word')) : '') +
    (joined(lnk).length ? it('Most linked note', lnk, plu(joined(lnk).length, 'link')) : '') +
    (vo && vo.sec ? it('Longest recording', vo, long8(vo.sec)) : '') +
    (L.length > 1 ? it(SPR === 'all' ? 'Oldest note' : 'First one', old, dmy(made(old), 1)) : '') +
    (big[1].length > 1 ? `<p class="mr sbd"><small>Most notes in a day</small><b>${dmy(big[0], 1)}</b><small>${plu(big[1].length, 'note')}</small></p>` : '');
  v.innerHTML = `<div class="stv">${head}${only}${tiles}<div class="sgr">${cols8(
    'Words',
    best(B, (b) => `Most in ${b.nm}: ${plu2(b.v, 'word')}`).replace(/^Most in (\w+day)/, 'Most on $1') || 'No words yet',
    B,
    'wide',
  )}${cala}${
    T.length > 4
      ? cols8('Time of day', best(HR8, (b) => `Mostly from ${hr(b.h)} to ${hr((b.h + 1) % 24)}`) + (T.length < L.length ? `. ${plu2(L.length - T.length, 'note')} without a time left out` : ''), HR8)
      : ''
  }${L.length > 4 ? cols8('Day of the week', best(WD, (b) => `Mostly on ${b.nm}s`), WD, 'few') : ''}${rows8(tag ? 'Tags with it' : 'Tags', top((k) => !k), 'tall')}${rows8('Kinds', top((k) => k))}${out ? `<section class="sx"><h3>Stands out</h3>${out}</section>` : ''}</div><p class="smp">Words count on the day a note was created.${locked ? ` ${plu2(locked, 'locked note')} left out.` : ''}</p></div>`;
  const cl = v.querySelector('.scal');
  if (cl) cl.scrollLeft = cl.scrollWidth;
}
const plu2 = (n, a) => num(n) + ' ' + a + (n === 1 ? '' : 's');
const stSay = (e) => {
  const s = e && e.closest('.sx');
  $('v')
    .querySelectorAll('.sx .on')
    .forEach((x) => x !== e && x.classList.remove('on'));
  $('v')
    .querySelectorAll('.sro')
    .forEach((p) => {
      const t = s && s.contains(p) ? e.dataset.say : p.dataset.rest;
      if (p.textContent !== t) p.textContent = t;
    });
  if (e) e.classList.add('on');
};
$('v').addEventListener('pointerover', (e) => {
  if (view !== 'stats' || e.pointerType !== 'mouse') return;
  stSay(e.target.closest('[data-say]'));
});
$('v').addEventListener('pointerleave', () => view === 'stats' && stSay(null));
$('v').addEventListener('keydown', (e) => {
  const c = e.target.closest && e.target.closest('.sco');
  if (!c || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
  e.preventDefault();
  const L = [...c.children],
    i = L.findIndex((x) => x.classList.contains('on')),
    n = e.key === 'ArrowRight' ? i + 1 : i < 0 ? L.length - 1 : i - 1;
  c.previousElementSibling.setAttribute('aria-live', 'polite');
  stSay(L[(n + L.length) % L.length]);
});
$('v').addEventListener('click', (e) => {
  if (view !== 'stats') return;
  const p = e.target.closest('[data-sp]'),
    t = e.target.closest('[data-st8]');
  if (p) {
    SPR = p.dataset.sp;
    ls('leaves-stats', SPR);
    draw();
  } else if (t) {
    tag = t.dataset.st8;
    gf = null;
    loose = false;
    go('index');
  } else stSay(e.target.closest('[data-say]'));
});
A.scount = () => {
  tag = q = fk = '';
  fy = 0;
  $('q').value = '';
  draw();
};
/* What the person sees of the sync */
const waiting = () =>
  SY.folder
    ? N.reduce((c, n) => c + (n !== cur && (due(n) || n.back) ? 1 : 0), 0) +
      DEL.size +
      BIN.filter((b) => !b.bs || b.kill).length
    : 0;
// How far a long sync is. Small ones are over too soon to count.
function syPart() {
  if (!SY.run) return null;
  const u = SY.up,
    [did, of, t, w] = u ? [u.n, u.n + waiting() + [...u.now].filter((n) => !due(n)).length, u.t, u.now.size || N.some((n) => n !== cur && due(n)) ? 'Sending' : 'Updating Trash:'] : [SY.got, SY.total, SY.t0, 'Reading'];
  if (!(of > (u ? 5 : 20))) return null;
  const s = (Date.now() - t) / 1000,
    m = did > 9 && s > 5 ? ((s / did) * (of - did)) / 60 : 0,
    left = !m
      ? ''
      : m < 1
        ? 'Less than a minute left.'
        : m < 90
          ? `About ${plu(Math.round(m), 'minute')} left.`
          : `About ${plu(Math.round(m / 60), 'hour')} left.`;
  return {
    p: did / of,
    a: `${w} ${did.toLocaleString('en')} of ${of.toLocaleString('en')}`,
    b: (left + ' Keep Leaves open.').trim(),
  };
}
function syState() {
  const w = waiting();
  if (SY.err === 'secret' && canHelp()) SY.err = 'auth';
  if (!cid() && !canHelp())
    return ['Not set up yet', 'var(--wait)', 'This copy of the app has no Google Client ID yet.'];
  if (!SY.auth || (!SY.auth.rt && !SY.at))
    return [
      'Connect Google Drive',
      'var(--wait)',
      N.length ? 'Your notes are only on this device for now.' : '',
    ];
  if (!SY.folder) return ['Choose a folder', 'var(--wait)', 'Pick where your notes should live.'];
  const E1 = {
    auth: [
      'Sign in again',
      'var(--bad)',
      'Google asked you to sign in again. Nothing is lost, your notes are waiting here.',
    ],
    help: [
      'Sign-in helper needs fixing',
      'var(--bad)',
      'Your notes are safe on this device. The person who set up this app needs to check the helper.',
    ],
    secret: ['One more key needed', 'var(--bad)', 'Google wants the client secret too.'],
    other: ['Wrong Google account', 'var(--bad)', 'This folder belongs to another account.'],
    nofold: [
      'Folder not found',
      'var(--bad)',
      'Your notes folder was moved to the trash or deleted. Nothing here was changed. Restore it in Drive, or choose another folder.',
    ],
    full: ['Your Drive is full', 'var(--bad)', 'New notes stay safe on this device until there is room.'],
    off: [
      'Drive is not switched on',
      'var(--bad)',
      'Turn on the Google Drive API in your Google project, then try again.',
    ],
    scope: ['Drive access was not ticked', 'var(--bad)', 'Sign in again and tick the box for Google Drive.'],
  }[SY.err];
  if (E1) return E1;
  if (!navigator.onLine)
    return [
      w ? `Offline, ${w} waiting` : 'Offline',
      'var(--wait)',
      w ? 'They go to Drive when you are back online.' : 'Everything so far is in Drive.',
    ];
  if (SY.run) {
    const x = syPart();
    return x ? [x.a, 'var(--busy)', x.b, 1, x.p] : ['Syncing', 'var(--busy)', '', 1];
  }
  if (SY.err)
    return [w ? `${w} waiting` : 'Trying again', 'var(--wait)', "Drive didn't answer. The app keeps trying."];
  if (SY.bad)
    return [
      `${SY.bad} couldn't sync`,
      'var(--bad)',
      'Drive refused these notes. They are safe on this device.',
    ];
  if (w) return [`${w} waiting`, 'var(--wait)', 'They go to Drive in a moment.'];
  return [
    'In Drive',
    'var(--ok)',
    SY.last ? 'Checked ' + (ago(SY.last) === 'now' ? 'just now' : ago(SY.last) + ' ago') + '.' : '',
  ];
}
let pst = 0;
function paintSync() {
  // One already on its way shows the newest state too. Starting over each time would mean never, in a fast sync.
  if (pst) return;
  pst = setTimeout(() => {
    pst = 0;
    const [a, c, b, go, p] = syState();
    for (const id of ['dr1', 'dr2']) {
      const e = $(id);
      e.style.setProperty('--dot', c);
      e.classList.toggle('go', !!go);
      e.classList.toggle('part', p !== undefined);
      e.style.setProperty('--p', p || 0);
      if (id === 'dr1') e.textContent = a;
      else e.setAttribute('aria-label', 'Google Drive: ' + a);
    }
    if ($('sy').open && !fd && !KY) {
      // While it runs only the top line changes, so buttons stay put under the finger
      const s = $('syb').querySelector('.sys.go');
      if (go && s) s.outerHTML = syHead();
      else if (!typing()) syDraw();
    }
    if ($('ed').open && cur) $('es').textContent = wst8(cur);
  }, 60);
}
const wst8 = (n) =>
  words(n) +
  (words(n) === 1 ? ' word' : ' words') +
  ', ' +
  (SY.folder && !due(n) ? 'in Drive' : 'saved here');
let fd = null,
  ip = null,
  KY = false,
  IM = '';
const typing = () => {
  const a = document.activeElement;
  if (a && a.id === 'wlang') return true;
  return a && a.tagName === 'INPUT' && $('syb').contains(a) && a.value;
};
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  ip = e;
  if ($('sy').open && !fd && !KY && !typing()) syDraw();
});
const folderIco =
    '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  homed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function syHead() {
  const [a, c, b, go, p] = syState();
  return `<div class="sys ${go ? 'go' : ''}" style="--dot:${c}"><span>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}${p === undefined ? '' : `<i class="pbar" role="progressbar" aria-label="Sync" aria-valuenow="${Math.floor(p * 100)}" aria-valuemin="0" aria-valuemax="100" style="--p:${p}"></i>`}</span></div>`;
}
function syDraw() {
  const B = (k, l, p) => `<button class="${p ? 'nw' : 'b'}" data-y="${k}">${l}</button>`,
    au = SY.auth || {};
  let h = syHead();
  const own = au.cid ? `<p class="own">Using your own Client ID.</p>` : '',
    kb =
      B('key', au.cid ? 'Change Client ID' : 'Use my own Client ID') +
      (au.cid && BID ? B('keyb', 'Go back to the built-in one') : '');
  if (!cid() && !canHelp())
    h += `<p>You can already write here. The notes stay on this device until Drive is connected.</p><div class="syr">${kb}</div>`;
  else if (SY.err === 'secret' || SY.need)
    h += `<label for="ysec"><h3>Client secret</h3></label><p>Paste it from the Google page where you made the key. It stays on this device only.</p><input id="ysec" class="fin dots" type="text" autocapitalize="off" autocomplete="off" spellcheck="false"><div class="syr">${B('sec', 'Save and sign in', 1)}${kb}</div>`;
  else if ((!au.rt && !SY.at) || ['auth', 'other', 'scope', 'help'].includes(SY.err))
    h += `<p>You sign in on Google's own page. The app never sees your password, and your notes go straight from this device to your Drive. You stay signed in on this device.</p>${canHelp() ? '<p>Google may say it has not checked this app. Press Advanced, then the link to continue.</p>' : ''}${own}<div class="syr">${B('in', SY.folder ? 'Sign in again' : 'Sign in with Google', 1)}${canHelp() ? '' : B('sec1', 'Add a client secret')}${kb}</div>`;
  else if (!SY.folder) h += `<div class="syr">${B('pick', 'Choose a folder', 1)}</div>`;
  else
    h += `<dl class="kv"><dt>Folder</dt><dd>${esc(SY.folder.name)}</dd><dt>Account</dt><dd>${esc(au.email || '')}</dd>${au.cid ? '<dt>Client ID</dt><dd>Your own</dd>' : ''}<dt>Notes</dt><dd>${N.filter(real).length}</dd></dl><div class="syr">${SY.err === 'nofold' ? '' : B('now', 'Sync now', 1)}${B('pick', 'Change folder')}${B('out', 'Sign out')}</div>`;
  h += `<h3>Bring in notes</h3><p>Choose a zip of Markdown notes, or text files from your device. Notes you already have are skipped.</p><input id="yin" type="file" accept=".zip,.md,.markdown,.txt,.json" multiple hidden>${B('bring', IM || 'Choose files')}${TWAS ? `<h3>Tags changed from a list</h3><p>${plu(TWAS.notes.length, 'note')} got new tags on ${dmy(TWAS.at, 1)}. Notes you changed again since then keep what you gave them.</p>${B('tback', 'Put the old tags back')}` : ''}`;
  h += groqUI(B) + nearUI(B) + alUI(B);
  if (ip)
    h += `<h3>Install the app</h3><p>It gets its own icon and opens without internet.</p>${B('inst', 'Install')}`;
  else if (!homed && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    h +=
      '<h3>Put it on your Home Screen</h3><p>In Safari, tap Share, then Add to Home Screen. Always open it from that icon.</p>';
  $('syb').innerHTML = h;
}
function keyDraw(msg) {
  KY = true;
  const o = (SY.auth && SY.auth.cid) || '';
  $('syb').innerHTML =
    `<p>For someone with a different Google account. It is free, and it is only used on this device.</p><ol class="kst"><li>On <a href="https://console.cloud.google.com/auth/overview/personal" target="_blank" rel="noopener">Google's setup page</a>, make a client of the type Web application.</li><li>Add this under Authorized JavaScript origins:<span class="cpy"><code>${esc(location.origin)}</code><button class="b" data-cp="${esc(location.origin)}">Copy</button></span></li><li>Add this under Authorized redirect URIs:<span class="cpy"><code>${esc(HOME)}</code><button class="b" data-cp="${esc(HOME)}">Copy</button></span></li><li>Turn on the <a href="https://console.cloud.google.com/apis/library/drive.googleapis.com" target="_blank" rel="noopener">Google Drive API</a> in the same project.</li></ol><label for="ycid"><h3>Client ID</h3></label><input id="ycid" class="fin" value="${esc(o)}" placeholder="Ends in .apps.googleusercontent.com" autocomplete="off" autocapitalize="off" spellcheck="false"><label for="yks"><h3>Client secret</h3></label><input id="yks" class="fin dots" type="text" autocapitalize="off" autocomplete="off" spellcheck="false"${o ? ' placeholder="Leave empty to keep the saved one"' : ''}><p id="kmsg" role="alert">${esc(msg || '')}</p><div class="syr"><button class="nw" data-y="keys">Save and sign in</button><button class="b" data-y="keyx">Cancel</button></div>`;
}
async function fdDraw() {
  const at = fd.path[fd.path.length - 1];
  $('syb').innerHTML =
    `<p>Choose one folder. The app only looks inside this one, and everything you add there shows up as notes.</p><div class="crumb">${fd.path.map((p, i) => `<button data-c="${i}">${esc(p.name)}</button>`).join('<span>/</span>')}</div><div class="fdl" id="fdl"><p>Looking</p></div><h3>Or make a new one here</h3><input id="fnew" class="fin" value="Leaves" aria-label="New folder name" maxlength="60"><div class="syr">${fd.path.length > 1 ? `<button class="nw" data-y="use">Use ${esc(at.name)}</button>` : ''}<button class="${fd.path.length > 1 ? 'b' : 'nw'}" data-y="mk">Create and use</button><button class="b" data-y="bk">Cancel</button></div>`;
  try {
    const l = (
      await query(`'${at.id}' in parents and trashed=false and mimeType='${FOLD}'`, '&orderBy=name_natural')
    ).filter((f) => f.name[0] !== '.');
    if (fd && fd.path[fd.path.length - 1] === at)
      $('fdl').innerHTML = l.length
        ? l
            .map(
              (f) =>
                `<button data-fo="${esc(f.id)}">${folderIco}<span dir="auto">${esc(f.name)}</span></button>`,
            )
            .join('')
        : '<p>No folders in here.</p>';
  } catch (e) {
    SY.err = e.code;
    fd = null;
    syDraw();
  }
}
async function useFolder(f, how) {
  const lost = SY.err === 'nofold';
  if (SY.folder && SY.folder.id !== f.id && lost && N.some(real) && !how) {
    const w = N.filter(due).length;
    $('syb').innerHTML =
      `<h3>The folder “${esc(SY.folder.name)}” is no longer in Drive</h3><p>${plu(N.filter(real).length, 'note')} from it ${N.filter(real).length === 1 ? 'is' : 'are'} still on this device.${w ? ` ${plu(w, 'note')} ${w === 1 ? 'has' : 'have'} changes that never reached Drive.` : ''}</p><div class="syr"><button class="${w ? 'b' : 'nw'}" data-how="leave">Take them off this device</button><button class="${w ? 'nw' : 'b'}" data-how="copy">Put them in ${esc(f.name)}</button><button class="b" data-y="bk">Cancel</button></div>`;
    fd.to = f;
    return;
  }
  if (SY.folder && SY.folder.id !== f.id && N.some((n) => n.f || n.sf) && !how) {
    $('syb').innerHTML =
      `<h3>What about the ${N.filter(real).length} notes you have now?</h3><p>They stay in ${esc(SY.folder.name)} on Drive either way.</p><div class="syr"><button class="nw" data-how="leave">Leave them there</button><button class="b" data-how="copy">Copy them to ${esc(f.name)}</button><button class="b" data-y="bk">Cancel</button></div>`;
    fd.to = f;
    return;
  }
  const from = SY.folder,
    other = from && from.id !== f.id;
  if (SY.busy) return;
  SY.busy = true;
  // Something to look at right away, and a way out
  let quit = false;
  const left = () => (how === 'leave' && !lost ? waiting() : 0),
    say = () => {
      const e = $('fwt'),
        w = left();
      if (e && w) e.textContent = `Finishing your last changes in ${from.name} first. ${w.toLocaleString('en')} left.`;
    },
    tick = setInterval(say, 300);
  if (other) {
    $('syb').innerHTML =
      `<h3>Changing to ${esc(f.name)}</h3><p id="fwt" role="status">One moment.</p><div class="syr"><button class="b" id="fwx">Cancel</button></div>`;
    $('fwx').onclick = (e) => {
      e.stopPropagation();
      e.target.disabled = true;
      quit = true;
      halt();
    };
  }
  await pause();
  // Until the folder has changed no other sync may start
  SY.run = true;
  try {
    if (quit || !(await toFolder(f, how, lost, () => quit))) return;
  } finally {
    clearInterval(tick);
    SY.busy = SY.run = SY.stop = false;
    SY.up = null;
    fd = null;
    syDraw();
    paintSync();
  }
  draw();
  sync();
}
// False when it stays with the folder it had
async function toFolder(f, how, lost, quit) {
  if (how === 'leave') {
    const no = () => {
      if (!quit()) toast('Some notes have not reached Drive yet. Sync them first.');
      return false;
    };
    if (!lost && N.some(due) && (SY.err || !navigator.onLine)) return no();
    if (!lost && (N.some((n) => due(n) || n.back) || BIN.some((b) => !b.bs || b.kill)))
      try {
        await push();
        // Changed in Drive at the same time: bring that in, then send again
        if (N.some(due)) {
          await pull();
          await push();
        }
      } catch (e) {
        return no();
      }
    if (quit() || (!lost && N.some(due))) return no();
    if (lost)
      // A copy stays on this device for 30 days, as with every note that is gone from Drive
      await tx('kv', 'readwrite', (s) => {
        for (const n of N) s.put({ ...lite(n), gone: Date.now() }, 'gone:' + n.id);
      });
    // Deleted ones that exist only here have no other place to wait
    BIN = lost ? [] : BIN.filter((b) => !b.kill && !binIds(b).length);
    await saveBin();
    COL = [];
    await kvPut('cols');
    for (const n of N) if (n.f || n.sf) QUIET.add(n.f || n.sf);
    N = N.filter((n) => !lost && !(n.f || n.sf));
    if (cur && !N.includes(cur)) {
      cur = null;
      undock();
      $('ed').close();
    }
    await saveNow();
    QUIET.clear();
  } else if (SY.folder && SY.folder.id !== f.id) {
    for (const n of N) for (const d of meds(n)) if (d.id && !quit()) await blobIt(d);
    if (quit()) return false;
    BIN = BIN.filter((b) => !b.bs && !b.kill);
    for (const n of N.concat(BIN)) {
      delete n.back;
      for (const k of ['f', 'nf', 'ns', 'ck', 'fn', 'ft', 'md5', 'rv', 'od', 'sf']) n[k] = null;
      n.x = 0;
      n.sx = '';
      for (const k of ['img', 'audio']) if (n[k]) n[k] = { n: n[k].n };
      if (n.im) n.im = n.im.map((d) => ({ n: d.n }));
    }
    await saveBin();
  }
  DEL.clear();
  DONE.clear();
  SY.folder = { id: f.id, name: f.name };
  SY.media = SY.orig = SY.trash = SY.exps = null;
  SY.mid = null;
  SY.err = '';
  SY.first = true;
  await kvPut('folder', SY.folder);
  await kvPut('set');
  await kvPut('colsM');
  await kvPut('lockM');
  await kvPut('del');
  return true;
}
$('sy').addEventListener('click', async (e) => {
  e.stopPropagation();
  if (e.target === $('sy')) {
    $('sy').close();
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  const y = b.dataset.y;
  if (b.dataset.cp) {
    try {
      await navigator.clipboard.writeText(b.dataset.cp);
      b.textContent = 'Copied';
    } catch (x) {
      getSelection().selectAllChildren(b.previousElementSibling);
    }
    return;
  }
  if (b.dataset.how) {
    b.disabled = true;
    useFolder(fd.to, b.dataset.how);
  } else if (b.dataset.fo) {
    fd.path.push({ id: b.dataset.fo, name: b.textContent.trim() });
    fdDraw();
  } else if (b.dataset.c) {
    fd.path.length = +b.dataset.c + 1;
    fdDraw();
  } else if (y === 'x') $('sy').close();
  else if (y === 'in') signIn();
  else if (y === 'sec1') {
    SY.need = 1;
    syDraw();
    $('ysec').focus();
  } else if (y === 'sec') {
    const v = $('ysec').value.trim();
    if (!v) return;
    SY.auth = { ...SY.auth, secret: v };
    SY.need = 0;
    SY.err = '';
    await kvPut('auth', SY.auth);
    signIn();
  } else if (y === 'key') keyDraw();
  else if (y === 'keyx') {
    KY = false;
    syDraw();
  } else if (y === 'keys') {
    const id = $('ycid').value.trim(),
      sec = $('yks').value.trim();
    if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)) {
      $('kmsg').textContent = /^GOCSPX/.test(id)
        ? 'That is the Client secret. It goes in the second box.'
        : 'That is not a Client ID. It ends in .apps.googleusercontent.com.';
      $('ycid').focus();
      return;
    }
    b.disabled = true;
    await useKey(id, sec);
    KY = false;
    if (SY.auth.rt) {
      syDraw();
      paintSync();
      sync();
    } else signIn();
  } else if (y === 'keyb') {
    b.disabled = true;
    await useKey('');
    syDraw();
    paintSync();
    sync();
  } else if (['gon', 'goff', 'gall'].includes(y)) groqDo(y, b);
  else if (/^w[a-z]+$/.test(y || '')) nearDo(y, b);
  else if (/^al/.test(y || '')) alDo(y);
  else if (y === 'bring') {
    if (!IM) $('yin').click();
  } else if (y === 'tback') {
    b.disabled = true;
    await planBack();
    syDraw();
  } else if (y === 'pick') {
    if (!navigator.onLine) {
      toast('You need internet to choose a folder.');
      return;
    }
    fd = { path: [{ id: 'root', name: 'My Drive' }] };
    fdDraw();
  } else if (y === 'bk') {
    fd = null;
    syDraw();
  } else if (y === 'use') {
    b.disabled = true;
    useFolder(fd.path[fd.path.length - 1]);
  } else if (y === 'mk') {
    const nm = $('fnew').value.trim();
    if (!nm) return;
    b.disabled = true;
    try {
      useFolder(await mkdir(nm, fd.path[fd.path.length - 1].id));
    } catch (x) {
      SY.err = x.code;
      fd = null;
      syDraw();
    }
  } else if (y === 'now') sync();
  else if (y === 'out') {
    SY.auth = { ...SY.auth, rt: null };
    SY.at = '';
    SY.err = 'auth';
    await kvPut('auth', SY.auth);
    // Only here. Telling Google would sign out every other device too.
    syDraw();
    paintSync();
  } else if (y === 'inst') {
    const p = ip;
    ip = null;
    p.prompt();
    await p.userChoice.catch(() => {});
    syDraw();
  }
});
$('sy').addEventListener('change', async (e) => {
  if (e.target.id !== 'yin' || !e.target.files.length) return;
  const F = [...e.target.files];
  if (F.length === 1 && isPlan(F[0])) {
    await planAsk(F[0]);
    e.target.value = '';
    return;
  }
  IM = 'Reading them';
  syDraw();
  try {
    const r = await bringIn(F);
    toast(
      r.n
        ? `${r.n} ${r.n === 1 ? 'note' : 'notes'} added` + (r.same ? `, ${r.same} you already had` : '')
        : r.same
          ? 'You already have all of these.'
          : 'No notes found in there.',
    );
  } catch (x) {
    toast(
      x.message === 'zip'
        ? 'That zip could not be opened. Nothing was changed.'
        : 'Something went wrong. Notes that were read are kept.',
    );
  }
  IM = '';
  if (!fd && !KY) syDraw();
});
$('sy').addEventListener('close', () => {
  fd = null;
  KY = false;
});
A.totext = () => wantText(cur, { ask: 1 });
A.again = () => wantText(cur, { ask: 1, again: 1 });
A.toai = () => {
  A.drive();
  setTimeout(() => {
    const k = $('gkey');
    if (k) {
      k.scrollIntoView({ block: 'center' });
      k.focus();
    }
  }, 350);
};
A.drive = () => {
  fd = null;
  KY = false;
  syDraw();
  $('sy').showModal();
};
/* Voice notes and handwriting into text, with the person's own Groq or Gemini key. The key stays on this device.
   Its first letters say whose it is. */
let GK = '',
  TQ = [],
  tbusy = false,
  tnote = '';
const AIS = {
  groq: { name: 'Groq', url: 'https://api.groq.com/openai/v1/', big: 25e6 },
  // Sound and pictures go inside the request, which may be 20 MB in all
  gemini: { name: 'Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/', big: 14e6 },
};
// Tried in this order, because Google retires its models often
const GEMS = ['gemini-3.8-flash', 'gemini-flash-latest'];
const whose = (k) => (/^gsk_\w{20,}$/.test(k) ? 'groq' : /^(AIza|AQ\.)[\w.-]{20,}$/.test(k) ? 'gemini' : ''),
  ai = () => AIS[whose(GK)] || AIS.groq,
  keyHead = (k) => (whose(k) === 'gemini' ? { 'x-goog-api-key': k } : { Authorization: 'Bearer ' + k });
async function aiCall(path, body, type) {
  let r;
  try {
    r = await fetch(ai().url + path, {
      method: 'POST',
      headers: { ...keyHead(GK), ...(type ? { 'Content-Type': type } : {}) },
      body,
    });
  } catch (e) {
    throw oops('net');
  }
  if (r.ok) return r.json();
  const x = await r.text().catch(() => '');
  throw oops(
    r.status === 401 || r.status === 403 || /API_KEY_INVALID|API key not valid/.test(x)
      ? 'key'
      : r.status === 429
        ? 'busy'
        : r.status === 404
          ? 'model'
          : r.status >= 500
            ? 'net'
            : 'bad',
    x.slice(0, 200),
  );
}
async function gemini(say, blob, type) {
  const body = JSON.stringify({
    contents: [
      {
        role: 'user',
        parts: [{ inline_data: { mime_type: type, data: b64e(await blob.arrayBuffer()) } }, { text: say }],
      },
    ],
  });
  for (const m of GEMS)
    try {
      const j = await aiCall(`models/${m}:generateContent`, body, 'application/json');
      return clean8(
        (((j.candidates || [])[0] || {}).content || { parts: [] }).parts
          .filter((p) => p.text && !p.thought)
          .map((p) => p.text)
          .join(''),
      );
    } catch (e) {
      if (e.code !== 'model' || m === GEMS[GEMS.length - 1]) throw e;
    }
}
const clean8 = (t) => {
  const s = t.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  return /^NONE\.?$/.test(s) ? '' : s;
};
/* Handwriting: the model gets a black and white picture of the strokes, and nothing else from the note */
const SEE =
    'Write out the handwriting in this picture exactly as it is written, in its own language and script. Do not translate, correct or explain. Join lines that only wrap, keep a blank line between paragraphs, and start list items with "- ". Reply with the text only. If there are no words, reply with NONE.',
  HEAR =
    'Write down what is said in this recording, word for word, in the language it is spoken in. Do not translate, summarise or explain. Use normal punctuation and start a new paragraph when the subject changes. Reply with the text only. If nobody speaks, reply with NONE.';
async function aiRead(blob) {
  if (whose(GK) === 'gemini') return gemini(SEE, blob, 'image/png');
  const j = await aiCall(
    'chat/completions',
    JSON.stringify({
      model: 'qwen/qwen3.8-27b',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: SEE },
            {
              type: 'image_url',
              image_url: { url: 'data:image/png;base64,' + b64e(await blob.arrayBuffer()) },
            },
          ],
        },
      ],
    }),
    'application/json',
  );
  return clean8(((j.choices || [])[0] || { message: {} }).message.content || '');
}
const plainOld = (b) => !b.trim() || /^\W*Transcription failed\W*$/i.test(b.trim());
async function soundOf(n) {
  const a = n.audio;
  if (a instanceof Blob) return a;
  let b = await mGet(a.n);
  if (!b && a.id && navigator.onLine && SY.folder) {
    b = await (await api('files/' + a.id + '?alt=media')).blob();
    await mPut(a.n, b);
  }
  return b;
}
async function aiHear(blob) {
  const ty = blob.type.split(';')[0];
  if (whose(GK) === 'gemini')
    return gemini(
      HEAR,
      blob,
      { 'audio/mp4': 'audio/m4a', 'audio/x-m4a': 'audio/m4a' }[ty] || ty || 'audio/webm',
    );
  const ex =
      {
        'audio/mp4': 'm4a',
        'video/mp4': 'mp4',
        'audio/mpeg': 'mp3',
        'audio/ogg': 'ogg',
        'audio/wav': 'wav',
        'audio/x-m4a': 'm4a',
        'audio/aac': 'm4a',
      }[ty] || 'webm',
    ask = (more = {}) => {
      const f = new FormData();
      f.append('file', new File([blob], 'voice.' + ex, { type: ty || 'audio/webm' }));
      f.append('model', 'whisper-large-v3');
      f.append('response_format', 'verbose_json');
      f.append('temperature', '0');
      for (const k in more) f.append(k, more[k]);
      return aiCall('audio/transcriptions', f);
    },
    j = await ask(),
    s = (j.text || '').trim(),
    how = MARKS[String(j.language || '').toLowerCase()];
  if (!how || !noMarks(s)) return s;
  // The words came without punctuation. Ask once more, and keep the first answer if the second is no better.
  try {
    const s2 = ((await ask({ language: how[0], prompt: how[1] })).text || '').trim();
    if (!noMarks(s2) && shareOf(s, s2) > 0.6 && shareOf(s2, s) > 0.6) return s2;
  } catch (e) {}
  return s;
}
/* Whisper copies the style of the prompt, so a few punctuated words get it to punctuate. By the language it heard. */
const MARKS = {
  english: ['en', "Hello, how are you? I'm fine, thanks. Well, let's begin."],
  arabic: ['ar', 'مرحباً، كيف حالك؟ أنا بخير، شكراً. حسناً، لنبدأ.'],
  japanese: ['ja', 'こんにちは、お元気ですか？はい、元気です。では、始めましょう。'],
};
const wordsOf = (s) => s.toLowerCase().replace(/['’]/g, '').match(/[\p{L}\p{M}\p{N}]+/gu) || [];
// More than about 40 words for each mark means it left them out
const noMarks = (s) => {
  const w = Math.max(wordsOf(s).length, s.length / 8);
  return w >= 8 && w > 40 * (s.match(/[.,!?;:…،؛؟。、？！]/g) || []).length;
};
// How much of a is also in b, from 0 to 1
const shareOf = (a, b) => {
  const w = [wordsOf(a), wordsOf(b)],
    // Languages without spaces go by letter
    [x, y] = w[0].length < a.length / 12 ? [[...a], [...b]] : w,
    m = new Map();
  y.forEach((k) => m.set(k, (m.get(k) || 0) + 1));
  let hit = 0;
  x.forEach((k) => {
    if (m.get(k)) {
      hit++;
      m.set(k, m.get(k) - 1);
    }
  });
  return x.length ? hit / x.length : 0;
};
/* Puts a new version of the words where the old one was. Anything else in the note stays.
   If the old words can't be found for sure, the new ones go below. */
function putAgain(old, s) {
  const P = old.split(/\n{2,}/),
    mine = (p) => /^\s*([-*>#]|\d+[.)])|\[\[|(^|\s)#[\p{L}\p{N}]/u.test(p),
    was = P.map((p) => !mine(p) && (wordsOf(p).length > 3 || P.length === 1) && shareOf(p, s) >= 0.7),
    part = P.filter((_, i) => was[i]).join(' ');
  if (!part || shareOf(s, part) < 0.5) return { b: old.replace(/\s+$/, '') + '\n\n' + s, below: true };
  const at = was.indexOf(true);
  return { b: P.flatMap((p, i) => (i === at ? [s] : was[i] ? [] : [p])).join('\n\n') };
}
const tqSave = () => kvPut('trq', TQ.length ? TQ : undefined).catch(() => {});
/* o.draft: words the browser guessed while you talked, replaced if you have not touched them */
function wantText(n, o = {}) {
  if (!ears() || !n.audio || TQ.some((x) => x.id === n.id)) return;
  TQ.push({ id: n.id, draft: o.draft || '', ask: !!o.ask, again: !!o.again });
  tqSave();
  textRun();
  if (cur === n && $('ed').open && !write) ed();
}
async function textRun() {
  if (tbusy || !ears() || !TQ.length) return;
  if (!navigator.onLine && !near()) return;
  tbusy = true;
  try {
    while (TQ.length && ears()) {
      const q = TQ[0],
        n = N.find((x) => x.id === q.id);
      if (!n || !n.audio) {
        TQ.shift();
        tqSave();
        continue;
      }
      try {
        const b = await soundOf(n);
        if (!b && !navigator.onLine) break;
        if (!b) {
          TQ.shift();
          tqSave();
          if (q.ask) toast("This recording isn't on this device yet.");
          continue;
        }
        let s;
        if (near()) s = await nearHear(b, q);
        else {
          if (b.size > ai().big) throw oops('big');
          s = await aiHear(b);
        }
        TQ.shift();
        tqSave();
        // Locked while it was waiting: its text can't be touched now
        if (n.lk && !openKid(n)) continue;
        let back = null,
          told = 'Turned into text';
        if (!s) {
          if (q.ask) toast('No words were heard in this recording.');
        } else {
          const old = n.b;
          if (old.includes(s)) {
            if (q.again) told = 'It came out the same';
          } else if (q.again && !plainOld(old)) {
            const r = putAgain(old, s);
            n.b = r.b;
            n.at = Date.now();
            save();
            told = r.below ? 'The new text is below the old one' : 'Written out again';
            back = () => {
              if (n.b !== r.b || (n.lk && !openKid(n))) {
                toast('The note has changed since, so nothing was undone');
                return;
              }
              n.b = old;
              n.at = Date.now();
              save();
              if (cur === n && $('ed').open) {
                refresh();
                if (!write) ed();
              }
              draw();
            };
          } else {
            n.b =
              plainOld(old) || (q.draft && old.trim() === q.draft.trim())
                ? s
                : old.replace(/\s+$/, '') + '\n\n' + s;
            n.at = Date.now();
            save();
          }
          if (vn === n) {
            const was = brief(old);
            $('vx').textContent = n.b;
            if (!$('vn').value.trim() || $('vn').value === was) $('vn').value = brief(n.b);
            vgDraw();
          }
          if (cur === n && $('ed').open) {
            refresh();
            if (!write) ed();
          }
          draw();
          if (q.ask) toast(told, back);
        }
      } catch (e) {
        if (e.code === 'key') {
          tnote = ai().name + ' did not accept the key. Check it and paste it again.';
          toast(tnote);
          break;
        }
        if (e.code === 'busy' || e.code === 'net' || e.code === 'auth') {
          tnote = e.code === 'busy' ? ai().name + "'s limit is reached for now. The rest follow later." : '';
          clearTimeout(textRun.t);
          textRun.t = setTimeout(textRun, e.code === 'busy' ? 3e5 : 6e4);
          break;
        }
        TQ.shift();
        tqSave();
        toast(
          e.near
            ? e.near
            : e.code === 'big'
            ? 'This recording is too long to send.'
            : ai().name + ' could not read this recording. It is still saved.',
        );
      }
    }
  } finally {
    tbusy = false;
    if (vn && !TQ.some((x) => x.id === vn.id)) $('vs').removeAttribute('data-wait');
    if (cur && $('ed').open && !write) ed(true);
    if ($('sy').open && !fd && !KY && !typing()) syDraw();
  }
}
addEventListener('online', () => setTimeout(textRun, 1500));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) textRun();
});
const untold = () => N.filter((n) => n.audio && plainOld(n.b) && !TQ.some((x) => x.id === n.id));
function groqUI(B) {
  const u = untold().length;
  return (
    '<h3>Write it out with AI</h3>' +
    (GK
      ? `<p>On, with ${ai().name}. It turns ${near() ? 'handwriting into text. Voice notes are written out on this device.' : 'voice notes and handwriting into text.'}${TQ.length && !near() ? ` ${TQ.length} waiting.` : ''}${tnote ? ' ' + esc(tnote) : ''}</p><div class="syr">${u && !near() ? B('gall', `Write down ${u} older ${u === 1 ? 'recording' : 'recordings'}`) : ''}${B('goff', 'Remove the key')}</div>`
      : `<p>Turns voice notes into text, and usually reads handwriting better than Google Drive does. Paste your own key from <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq</a> or <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Gemini</a>. Both are free up to a limit.</p><p>Your recordings and handwriting are sent to that company. With a free Gemini key, Google can use them to improve its products, so don't use it for private notes. The key stays on this device.</p><input id="gkey" class="fin dots" type="text" autocapitalize="off" placeholder="Paste the key" aria-label="Groq or Gemini key" autocomplete="off" spellcheck="false"><div class="syr">${B('gon', 'Turn on')}</div>`)
  );
}
async function groqDo(y, b) {
  if (y === 'gon') {
    const k = $('gkey').value.trim();
    const w = whose(k);
    if (!w) {
      toast('That does not look like a Groq or Gemini key. Copy the whole key and paste it again.');
      return;
    }
    b.disabled = true;
    let ok = true;
    try {
      const r = await fetch(AIS[w].url + 'models', { headers: keyHead(k) });
      ok = ![400, 401, 403].includes(r.status);
    } catch (e) {}
    if (!ok) {
      toast(AIS[w].name + ' did not accept that key.');
      b.disabled = false;
      return;
    }
    GK = k;
    tnote = '';
    await kvPut('groq', k);
    document.activeElement.blur();
    syDraw();
    toast(near() ? 'Handwriting is now written out' : 'Voice notes and handwriting are now written out');
    textRun();
    inkText();
  } else if (y === 'goff') {
    GK = '';
    if (!near()) TQ = [];
    tnote = '';
    await kvPut('groq');
    tqSave();
    syDraw();
  } else if (y === 'gall') {
    untold().forEach((n) => wantText(n));
    syDraw();
    toast('Writing them down');
  }
}
/* App lock: asks for a fingerprint, a face or a code before the app opens on this device.
   It covers the screen. It does not encrypt anything, that is what locked notes are for. */
let AL = null, // { c: the code, checked by opening a small box with it, b: fingerprint id, g: minutes away before it locks, bad, till }
  ALK = false, // covered now
  alDone = [],
  alHash = false,
  alAsk = null;
const alNum = (s) =>
    s
      .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
      .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6f0)
      .replace(/\s/g, ''),
  alSay = (t) => {
    $('alm').textContent = t;
  },
  alHide = (on) => document.documentElement.classList.toggle('al8', on),
  alAway = () => {
    const t = Date.now() - +(ls('leaves-seen') || 0);
    return t < 0 || t > AL.g * 6e4;
  };
function alShow() {
  ALK = true;
  alHide(true);
  $('alc').value = '';
  $('alh').hidden = true;
  $('alf').hidden = !AL.b;
  alSay('');
  if (!$('al').open) $('al').showModal();
  if (AL.b) $('alf').focus();
  if (AL.b && !document.hidden) alFinger(true);
}
function alLock() {
  if (!AL || ALK) return;
  if (dirty) saveNow();
  if (DK.size) lockNow();
  alShow();
}
// Resolves when the right person has opened it
const alPass = () =>
  new Promise((r) => {
    alDone.push(r);
    alShow();
  });
function alOpen() {
  ALK = false;
  if (alAsk) alAsk.abort();
  ls('leaves-seen', Date.now());
  if (AL.bad) {
    AL.bad = 0;
    AL.till = 0;
    kvPut('applock', AL);
  }
  $('al').close();
  alHide(false);
  alDone.splice(0).forEach((f) => f());
  if (alHash) {
    alHash = false;
    dispatchEvent(new HashChangeEvent('hashchange'));
  }
}
async function alTry() {
  const wait = () => Math.ceil(((AL.till || 0) - Date.now()) / 1000),
    v = alNum($('alc').value);
  if (!ALK || !v || $('alg').disabled) return;
  if (wait() > 0) return alSay(`Too many tries. Wait ${wait()} seconds.`);
  $('alg').disabled = true;
  let ok = false;
  try {
    await dec8(await passKey(v, b64d(AL.c.salt), AL.c.it), AL.c.w);
    ok = true;
  } catch (e) {}
  $('alg').disabled = false;
  if (!ALK) return;
  if (ok) return alOpen();
  AL.bad = (AL.bad || 0) + 1;
  if (AL.bad >= 5) AL.till = Date.now() + Math.min(300, 30 * 2 ** (AL.bad - 5)) * 1000;
  await kvPut('applock', AL);
  $('alc').value = '';
  alSay(wait() > 0 ? `Too many tries. Wait ${wait()} seconds.` : 'That is not the code. Try again.');
}
async function alFinger(quiet) {
  if (alAsk) alAsk.abort();
  const me = (alAsk = new AbortController());
  try {
    const c = await navigator.credentials.get({
      signal: me.signal,
      publicKey: {
        challenge: rb(32),
        allowCredentials: [{ type: 'public-key', id: b64d(AL.b) }],
        userVerification: 'required',
      },
    });
    // The device says whether it really checked the person
    if (new Uint8Array(c.response.authenticatorData)[32] & 4) {
      if (ALK && alAsk === me) alOpen();
    } else throw 0;
  } catch (e) {
    if (ALK && alAsk === me && !quiet) alSay('That did not work. Try again, or type your code.');
  }
}
async function alStart() {
  AL = (await kvGet('applock').catch(() => null)) || null;
  if (AL && alAway()) await alPass();
}
$('al').addEventListener('click', (e) => {
  e.stopPropagation();
  const k = (e.target.closest('button') || {}).id;
  if (k === 'alf') alFinger();
  else if (k === 'alg') alTry();
  else if (k === 'alq') $('alh').hidden = !$('alh').hidden;
});
$('al').addEventListener('cancel', (e) => e.preventDefault());
$('al').addEventListener('close', () => ALK && $('al').showModal());
// While it is locked, keys and links from outside reach nothing behind the cover
addEventListener(
  'keydown',
  (e) => {
    if (!ALK) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape' || !$('al').contains(e.target)) e.preventDefault();
    else if (e.key === 'Enter' && e.target.id === 'alc') {
      e.preventDefault();
      alTry();
    }
  },
  true,
);
addEventListener(
  'hashchange',
  (e) => {
    if (!ALK) return;
    e.stopImmediatePropagation();
    alHash = true;
  },
  true,
);
// The cover goes on as soon as the app is left, so the list of open apps does not show notes
const alSeen = () => {
  if (AL && !ALK) ls('leaves-seen', Date.now());
};
addEventListener('pagehide', alSeen);
addEventListener('pageshow', (e) => e.persisted && AL && !ALK && alAway() && alLock());
document.addEventListener('visibilitychange', () => {
  if (!AL) return;
  if (document.hidden) {
    alSeen();
    alHide(true);
  } else if (ALK) {
    if (AL.b && !alDone.length) alFinger(true);
  } else if (alAway()) alLock();
  else alHide(false);
});
/* Its part of the Google Drive panel */
function alUI(B) {
  return (
    '<h3>Lock the app</h3>' +
    (AL
      ? `<p>On. This device asks for ${AL.b ? 'your fingerprint, face or code' : 'your code'} before Leaves opens.</p><label class="alw">Lock after leaving the app<select id="alg8" class="fin">${[
          [0, 'Right away'],
          [1, '1 minute'],
          [5, '5 minutes'],
          [30, '30 minutes'],
        ]
          .map(([v, l]) => `<option value="${v}" ${AL.g === v ? 'selected' : ''}>${l}</option>`)
          .join(
            '',
          )}</select></label><div class="syr">${B('alnow', 'Lock now')}${B('alcode', 'Change')}${B('aloff', 'Turn off')}</div>`
      : `<p>Asks for your fingerprint, face or a code before Leaves opens on this device. It keeps out someone who has your phone in their hand. It does not encrypt your notes.</p><div class="syr">${B('alon', 'Turn on')}</div>`)
  );
}
async function alDo(y) {
  if (y === 'alnow') {
    $('sy').close();
    alLock();
  } else if (y === 'aloff') {
    await alPass();
    AL = null;
    await kvPut('applock');
    syDraw();
    toast('The app lock is off');
  } else {
    if (AL) await alPass();
    alSet();
  }
}
$('syb').addEventListener('change', (e) => {
  if (e.target.id !== 'alg8') return;
  AL.g = +e.target.value;
  kvPut('applock', AL);
});
function alSet() {
  $('asb').innerHTML =
    '<p>Choose a code of 6 digits or more. You need it when the fingerprint does not work.</p><label for="as1"><h3>Code</h3></label><input id="as1" class="fin dots" type="text" autocapitalize="off" inputmode="numeric" autocomplete="off" maxlength="20"><label for="as2"><h3>Type it once more</h3></label><input id="as2" class="fin dots" type="text" autocapitalize="off" inputmode="numeric" autocomplete="off" maxlength="20"><p id="asm" role="alert" class="xe"></p><div class="syr"><button class="nw" data-as="code">Continue</button></div>';
  if (!$('as').open) $('as').showModal();
  $('as1').focus();
}
async function alCode(b) {
  const p = alNum($('as1').value),
    no = (t) => {
      $('asm').textContent = t;
    };
  if (!/^\d{6,20}$/.test(p)) return no('Use at least 6 digits.');
  if (/^(\d)\1+$/.test(p) || '01234567890123456789'.includes(p) || '98765432109876543210'.includes(p))
    return no('That is easy to guess. Choose another one.');
  if (p !== alNum($('as2').value)) return no('The two do not match.');
  b.disabled = true;
  AL = { c: await wrap8(p, rb(16)), g: AL ? AL.g : 1, b: '' };
  await kvPut('applock', AL);
  if (!(await bioCan())) return alSetDone();
  $('asb').innerHTML =
    '<p>The code is saved and the lock is on. Open Leaves with your fingerprint or face as well?</p><p id="asm" role="alert" class="xe"></p><div class="syr"><button class="nw" data-as="bio">Use fingerprint or face</button><button class="b" data-as="x">Only the code</button></div>';
}
async function alBio() {
  try {
    const c = await navigator.credentials.create({
      publicKey: {
        challenge: rb(32),
        rp: { name: 'Leaves' },
        user: { id: rb(16), name: 'Leaves app lock', displayName: 'Leaves app lock' },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'discouraged',
        },
      },
    });
    AL.b = b64e(c.rawId);
    await kvPut('applock', AL);
    alSetDone();
  } catch (e) {
    $('asm').textContent = 'That was not set up. You can try again, or use only the code.';
  }
}
function alSetDone() {
  $('as').close();
  toast(AL.b ? 'Leaves opens with your fingerprint or face now' : 'Leaves opens with your code now');
}
$('as').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('as') || (b && b.dataset.as === 'x')) $('as').close();
  else if (b && b.dataset.as === 'code') alCode(b);
  else if (b && b.dataset.as === 'bio') alBio();
});
$('as').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  e.target.id === 'as1' ? $('as2').focus() : $('asb').querySelector('[data-as=code]').click();
});
$('as').addEventListener('close', () => $('sy').open && syDraw());
/* Voice notes into text on this device, with a Whisper model file the person picks.
   The engine is whisper.cpp in the whisper folder. Nothing is sent anywhere. */
let WM = null, // what is known about the model: name, size, kind
  WBY = 'near', // who writes voice notes out when there is also a key: near or far
  WW = null,
  WP = '',
  WBUSY = '',
  wrest = 0,
  wfile = null;
const near = () => !!WM && (!GK || WBY !== 'far'),
  ears = () => !!GK || !!WM;
const WL = [
  ['auto', 'Find out by itself'],
  ['en', 'English'],
  ['ar', 'Arabic'],
  ['ja', 'Japanese'],
  ['fa', 'Persian'],
  ['tr', 'Turkish'],
  ['de', 'German'],
  ['fr', 'French'],
  ['es', 'Spanish'],
];
const wlang = () => ls('leaves-wlang') || 'auto';
const earSays = (n) =>
  near()
    ? TQ[0] && TQ[0].id === n.id && tbusy
      ? 'Writing it down on this device' + (WP ? ', ' + WP : '')
      : 'Next in line'
    : navigator.onLine
      ? 'Writing it down'
      : 'Waits for internet';
/* The model has a storage of its own, apart from the notes */
const wdb = (mode, f) =>
  new Promise((ok, no) => {
    const o = indexedDB.open('leaves-model', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('m');
    o.onerror = () => no(o.error);
    o.onsuccess = () => {
      const t = o.result.transaction('m', mode),
        r = f(t.objectStore('m'));
      t.oncomplete = () => {
        o.result.close();
        ok(r.result);
      };
      t.onerror = t.onabort = () => {
        o.result.close();
        no(t.error || Error('storage'));
      };
    };
  });
const KIND8 = { 4: 'Tiny', 6: 'Base', 12: 'Small', 24: 'Medium', 32: 'Large' };
// Reads the start of the file, so a wrong one is refused before it is copied
async function modelOf(f) {
  const b = await f.slice(0, 48).arrayBuffer();
  if (b.byteLength < 48 || f.size < 1e6) return null;
  const v = new DataView(b),
    g = (i) => v.getInt32(i * 4, true);
  if (g(0) !== 0x67676d6c || g(1) < 51000 || g(1) > 53000 || ![80, 128].includes(g(10))) return null;
  return { name: f.name, size: f.size, kind: KIND8[g(5)] || 'Whisper', many: g(1) >= 51865 };
}
const noNear = (s) => Object.assign(Error('near'), { near: s });
const wsleep = () => {
  if (WW) WW.terminate();
  WW = null;
};
function ask8(w, msg, move) {
  return new Promise((ok, no) => {
    w.onmessage = (e) => {
      const d = e.data;
      if (d.p !== undefined) {
        WP = d.p + '%';
        const x = $('twp');
        if (x && cur && TQ[0] && TQ[0].id === cur.id) x.textContent = earSays(cur);
      } else if (d.bad) no(Error(d.bad));
      else ok(d);
    };
    w.onerror = (e) => {
      e.preventDefault && e.preventDefault();
      no(Error(e.message || 'worker'));
    };
    w.postMessage(msg, move || []);
  });
}
async function wake8(blob) {
  if (WW) return WW;
  const go = async (threads) => {
    const w = new Worker('whisper/worker.js');
    try {
      const r = await Promise.race([
        ask8(w, { open: blob, threads }),
        new Promise((_, no) => setTimeout(() => no(Error('slow')), 120000)),
      ]);
      w.many = r.ready === 2;
      return w;
    } catch (e) {
      w.terminate();
      throw e;
    }
  };
  // Several cores need a page the browser keeps apart from others, which sw.js asks for
  const t = self.crossOriginIsolated ? Math.max(1, Math.min(4, navigator.hardwareConcurrency || 1)) : 1;
  try {
    WW = await go(t);
  } catch (e) {
    if (t === 1 || e.message === 'model') throw e;
    WW = await go(1);
  }
  return WW;
}
async function pcmOf(blob) {
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let a;
  try {
    a = await new C(1, 1, 16000).decodeAudioData(await blob.arrayBuffer());
  } catch (e) {
    throw noNear("This device can't open that recording. It is still saved.");
  }
  const x = new Float32Array(a.getChannelData(0));
  for (let c = 1; c < a.numberOfChannels; c++) {
    const y = a.getChannelData(c);
    for (let i = 0; i < x.length; i++) x[i] += y[i];
  }
  if (a.numberOfChannels > 1) for (let i = 0; i < x.length; i++) x[i] /= a.numberOfChannels;
  // Whisper leaves out sounds shorter than a second
  if (x.length >= 17600) return x;
  const y = new Float32Array(17600);
  y.set(x);
  return y;
}
// Whisper names sounds in brackets, such as [Music]. Those are not words.
const clean9 = (s) =>
  s
    .replace(/\[[^\]\n]{1,40}\]|\((?:music|silence|applause|laughter|laughs|sighs|inaudible)[^)\n]{0,30}\)|[♪♫]/gi, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
async function nearHear(blob, q) {
  // If the app was closed by the device in the middle of this twice, the model is too big for it
  if ((q.tries || 0) >= 2)
    throw noNear('This recording could not be written out here. Try a smaller model. The recording is still saved.');
  q.tries = (q.tries || 0) + 1;
  await tqSave();
  clearTimeout(wrest);
  WP = '';
  try {
    const x = await pcmOf(blob),
      m = await wdb('readonly', (s) => s.get('model'));
    if (!m) {
      WM = null;
      await kvPut('wmodel');
      throw noNear('The model file is gone from this device. Choose it again in the Google Drive panel.');
    }
    const w = await wake8(m),
      r = await ask8(w, { pcm: x, lang: w.many ? wlang() : 'en' }, [x.buffer]);
    return clean9(r.text);
  } catch (e) {
    wsleep();
    if (e.near) throw e;
    // The engine comes from the app's own address the first time
    if (!navigator.onLine && /importScripts|fetch|load|network/i.test(e.message)) {
      q.tries = 0;
      throw oops('net');
    }
    throw noNear(
      'This device could not write out the recording. A smaller model may work. The recording is still saved.',
    );
  } finally {
    WP = '';
    // The model takes a lot of memory, so it goes when nothing is waiting
    clearTimeout(wrest);
    wrest = setTimeout(() => !tbusy && wsleep(), 45000);
  }
}
const mb = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.round(n / 1e6) + ' MB');
function nearUI(B) {
  if (WBUSY) return `<h3>Write out voice notes on this device</h3><p role="status">${esc(WBUSY)}</p>`;
  if (!WM)
    return `<h3>Write out voice notes on this device</h3><p>Uses a Whisper model file, like the ones for whisper.cpp. Your recordings stay here and it works without internet. It's slower than Groq and makes more mistakes.</p><p>Get a file from <a href="https://huggingface.co/ggerganov/whisper.cpp/tree/main" target="_blank" rel="noopener">the whisper.cpp page</a>, then choose it here. For a phone or tablet, take <b>ggml-base-q5_1.bin</b> (about 60 MB). <b>ggml-small-q5_1.bin</b> (about 190 MB) is more accurate and slower.</p>${B('wpick', 'Choose a model file')}`;
  const u = untold().length;
  return `<h3>Write out voice notes on this device</h3><dl class="kv"><dt>Model</dt><dd dir="auto">${esc(WM.name)}</dd><dt>Size</dt><dd>${WM.kind}, ${mb(WM.size)}</dd></dl>${GK ? `<div class="seg wby" role="group" aria-label="Who writes voice notes out"><button data-y="wnear" aria-pressed="${near()}">This device</button><button data-y="wfar" aria-pressed="${!near()}">${ai().name}</button></div>` : ''}${WM.many ? `<label class="fl1" for="wlang">Language you speak</label><select id="wlang" class="fin">${WL.map(([k, l]) => `<option value="${k}" ${wlang() === k ? 'selected' : ''}>${l}</option>`).join('')}</select>` : '<p>This model only knows English.</p>'}${near() && TQ.length ? `<p>${TQ.length} waiting.</p>` : ''}<p>${hear === 'off' ? 'While you record, nothing listens but this device.' : `While you record, your browser's own speech service listens too. Choose Sound only there to keep the sound on this device.`}</p><div class="syr">${u && near() ? B('gall', `Write down ${u} older ${u === 1 ? 'recording' : 'recordings'}`) : ''}${B('wpick', 'Choose another file')}${B('wdel', 'Remove the model')}</div>`;
}
const wsay = (s) => {
  WBUSY = s;
  if ($('sy').open && !fd && !KY) syDraw();
};
async function nearTake(f) {
  const m = await modelOf(f).catch(() => null);
  if (!m) {
    toast("That isn't a Whisper model Leaves can use. Its name should start with ggml and end with .bin.");
    return;
  }
  if (m.size > 1.7e9) {
    toast('This model is too big for a browser. Choose one under 1.7 GB.');
    return;
  }
  if (tbusy && near()) {
    toast('Wait until the recording is written out, then choose again.');
    return;
  }
  const old = WM;
  try {
    wsay('Copying the model into Leaves.');
    try {
      const e = await navigator.storage.estimate();
      if (e.quota - e.usage < m.size * 1.1) throw noNear('There is not enough free space for this model.');
    } catch (e) {
      if (e.near) throw e;
    }
    wsay('Trying the model. This can take a minute.');
    wsleep();
    // Tried before it is kept, so a broken file never replaces a good one
    await wake8(f);
    await wdb('readwrite', (s) => s.put(f, 'model'));
    WM = m;
    if (!old) {
      // The point of this is to keep the sound here
      hear = 'off';
      ls('leaves-hear', hear);
      hearUI();
    }
    await kvPut('wmodel', m);
    wsay('');
    toast('Voice notes are now written out on this device');
    clearTimeout(wrest);
    wrest = setTimeout(() => !tbusy && wsleep(), 45000);
    textRun();
  } catch (e) {
    wsleep();
    wsay('');
    toast(
      e.near ||
        (!navigator.onLine
          ? 'You need internet once, to get the part that runs the model.'
          : e.name === 'QuotaExceededError'
            ? 'There is not enough free space for this model.'
            : "This model didn't start on this device. Try a smaller one."),
    );
  }
}
async function nearDo(y) {
  if (y === 'wpick') {
    // Not part of the panel, which may be drawn again while the person is still choosing
    const i = (wfile = document.createElement('input'));
    i.type = 'file';
    i.onchange = () => i.files[0] && nearTake(i.files[0]);
    i.click();
  } else if (y === 'wnear' || y === 'wfar') {
    WBY = y.slice(1);
    await kvPut('wby', WBY);
    syDraw();
    textRun();
  } else if (y === 'wdel') {
    wsleep();
    WM = null;
    if (!GK) {
      TQ = [];
      tqSave();
    }
    await kvPut('wmodel');
    await wdb('readwrite', (s) => s.delete('model')).catch(() => {});
    syDraw();
    toast('Model removed from this device');
  }
}
$('sy').addEventListener('change', (e) => {
  if (e.target.id === 'wlang') ls('leaves-wlang', e.target.value);
});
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
    const x = [q0.get('text'), q0.get('url')].filter(Boolean).join('\n');
    add({ t: q0.get('title') || '', b: x });
    draw();
    toast('Saved as a note');
  }
  if (h === 'quick') quick();
  else if (h === 'type') zenOpen('type', '');
  else if (h === 'talk') talk();
  else if (h === 'ink') inkNew(null);
  wantOpen();
  sync().then(wantOpen);
}
start();
}
