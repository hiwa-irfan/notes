/* Things shared from other apps on Android. sw.js puts them in a store first, so nothing is lost if the app stops,
   and only when the notes are saved do they leave it. */
const INBOX = 'lv-shared';
// A screenshot keeps every pixel, so its words stay sharp. Only a very big photo is made smaller.
async function fitShot(b) {
  if (/^image\/(png|jpeg|webp|gif|avif)$/.test(b.type) && (b.size <= 3e6 || b.type === 'image/gif')) return b;
  try {
    const m = await createImageBitmap(b),
      k = Math.min(1, 1600 / Math.min(m.width, m.height), Math.sqrt(12e6 / (m.width * m.height))),
      c = document.createElement('canvas');
    c.width = Math.round(m.width * k);
    c.height = Math.round(m.height * k);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(m, 0, 0, c.width, c.height);
    m.close && m.close();
    return (await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88))) || b;
  } catch (e) {
    return b;
  }
}
const lasts = (b) =>
  new Promise((r) => {
    const a = new Audio(),
      u = URL.createObjectURL(b),
      end = () => {
        URL.revokeObjectURL(u);
        r(isFinite(a.duration) && a.duration > 0 ? Math.max(1, Math.round(a.duration)) : 0);
      };
    a.preload = 'metadata';
    a.onloadedmetadata = a.onerror = end;
    setTimeout(end, 3000);
    a.src = u;
  });
// A title and a link, without saying the same thing twice
const sharedText = (o) => {
  const t = (o.title || '').trim(),
    x = (o.text || '').trim(),
    u = (o.url || '').trim();
  return { t: t === x || t === u ? '' : t, b: [x, x.includes(u) ? '' : u].filter(Boolean).join('\n') };
};
async function sharedNotes(m, c) {
  const L = [],
    pics = [],
    at = m.at,
    d = new Date(at),
    p = (x) => String(x).padStart(2, '0'),
    day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`,
    id = (k) => 's' + m.id + '-' + k,
    blank = (k) => ({ id: id(k), t: '', b: '', g: [], at, made: at }),
    // The same name when it has to be done again, so nothing is stored twice
    nm = (w, i, b, f) =>
      `${w} ${day} ${m.id.slice(-4)}${i}.${EXT[b.type.split(';')[0]] || (f.name.match(/\.([a-z0-9]{2,4})$/i) || [0, w === 'Photo' ? 'jpg' : 'webm'])[1].toLowerCase()}`;
  let odd = 0;
  for (const [i, f] of m.files.entries()) {
    const r = await c.match(m.key + i);
    if (!r) {
      odd++;
      continue;
    }
    const type = (f.type || '').split(';')[0] || MT[f.name.split('.').pop().toLowerCase()] || '',
      b = new Blob([await r.arrayBuffer()], { type });
    if (/^image\//.test(type)) {
      const s = await fitShot(b),
        n = nm('Photo', i, s, f);
      await mPut(n, s);
      pics.push({ n });
    } else if (/^audio\//.test(type)) {
      const n = nm('Voice', i, b, f);
      await mPut(n, b);
      L.push({ ...blank(i), t: f.name.replace(/\.[^.]+$/, '') || 'Recording', audio: { n }, sec: await lasts(b) });
    } else if (/^text\/(plain|markdown|x-markdown)$/.test(type) || /\.(md|markdown|txt)$/i.test(f.name)) {
      const o = fromText(await b.text(), f.name);
      if (o.lk) L.push({ ...blank(i), t: o.t, lk: 1, en: o.en, fm: o.fm });
      else L.push({ ...blank(i), t: o.t, b: o.b, g: o.g, fm: o.fm, made: Math.min(o.made || at, at) });
    } else odd++;
  }
  // Words that came along belong to the pictures, or else to the only thing that was shared
  const w = sharedText(m);
  if (pics.length) L.unshift({ ...blank('p'), ...w, img: pics[0], ...(pics.length > 1 ? { im: pics.slice(1) } : {}) });
  else if (w.t || w.b) {
    if (L.length === 1 && !L[0].b && !L[0].lk) L[0].b = [w.t, w.b].filter((x) => x && x !== L[0].t).join('\n');
    else if (!L.length || w.b) L.unshift({ ...blank('p'), ...w });
  }
  return { L, odd };
}
let ibr = null;
const inbox = () => (ibr = ibr || inbox0().finally(() => (ibr = null)));
async function inbox0() {
  if (!window.caches || !(await caches.has(INBOX))) return;
  const c = await caches.open(INBOX),
    keys = await c.keys(),
    M = [];
  for (const k of keys)
    if (k.url.endsWith('/meta')) M.push({ ...(await (await c.match(k)).json()), key: k.url.slice(0, -4) });
  M.sort((a, b) => a.at - b.at);
  const made = [];
  let odd = 0;
  for (const m of M) {
    const s = await sharedNotes(m, c);
    odd += s.odd;
    for (const n of s.L)
      // Already here if the app stopped between saving and tidying up
      if (!N.some((x) => x.id === n.id) && !BIN.some((x) => x.id === n.id)) {
        N.push(n);
        made.push(n);
      }
    await saveNow();
    if (dirty) {
      toast("What you shared couldn't be saved yet. Leaves tries again when you open it.");
      draw();
      return;
    }
    await c.delete(m.key + 'meta');
    for (const k of keys) if (k.url.startsWith(m.key)) await c.delete(k);
  }
  // Pieces of something that never arrived whole
  for (const k of await c.keys()) {
    const t = +(k.url.match(/\/shared\/(\d+)/) || [])[1];
    if (t < Date.now() - 864e5) await c.delete(k);
  }
  if (odd && !made.length) toast("Leaves can't make a note from that kind of file.");
  if (!made.length) return;
  draw();
  wantSync(300);
  if (made.length === 1) open(made[0], false);
  toast(
    (made.length === 1 ? 'Saved as a note.' : `Saved as ${made.length} notes.`) +
      (odd ? ` ${odd === 1 ? "One file wasn't" : `${odd} files weren't`} a kind Leaves can use.` : ''),
  );
}
