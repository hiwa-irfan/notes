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
