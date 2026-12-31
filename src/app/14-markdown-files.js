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
/** @returns {Read8} */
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
