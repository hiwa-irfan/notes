/* Bring changes in from Drive */
const isTxt = (f: File8) =>
    /\.(md|markdown|txt)$/i.test(f.name) || /^text\/(plain|markdown|x-markdown)$/.test(f.mimeType),
  isImg = (f: File8) => /^image\/(jpeg|png|webp|gif|avif)$/.test(f.mimeType),
  isAud = (f: File8) =>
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
const body = async (f: File8) =>
    (
      await api(
        f.mimeType === GDOC ? `files/${f.id}/export?mimeType=text/markdown` : `files/${f.id}?alt=media`,
      )
    ).text(),
  mref = (p: string | undefined) => {
    if (!p) return;
    const n = p.split('/').pop()!,
      f = SY.mid.get(n);
    return { n, ...(f ? { id: f.id } : {}), ...(/^Media\//.test(p) ? {} : { s: 1 }) };
  };
function take(n: Note8, f: File8, txt: string) {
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
  const ims = (o.photos || []).map(mref) as Media8[];
  if (JSON.stringify(ims.map((d) => d.n)) !== JSON.stringify((n.im || []).map((d) => d.n)))
    n.im = ims.length ? ims : null;
  n.made = o.made || n.made || Date.parse(f.createdTime);
  n.at = T;
  if (n.made > n.at) n.made = n.at;
  const im = mref(o.photo),
    au = mref(o.voice);
  if (!im || !n.img || im.n !== (n.img as Media8).n) {
    n.url = null;
    n.img = im || null;
  }
  if (!au || !n.audio || au.n !== (n.audio as Media8).n) {
    n.aurl = null;
    n.audio = au || null;
  }
  if (o.sec) n.sec = o.sec;
  if (o.pk && o.pk.length) n.pk = o.pk;
  stampN(n, f);
}
function stampN(n: Note8, f: File8) {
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
const pool = async (L: any[], k: number, f: (x: any) => Promise<void>) => {
  const it = L.values();
  let no: { e: any } | null = null;
  // After a problem nothing new starts, and it isn't over until everything under way has ended
  await Promise.all(
    Array.from({ length: Math.min(k, L.length) }, async () => {
      for (const x of it) {
        if (no) return;
        try {
          await f(x);
        } catch (e: any) {
          no = no || { e };
        }
      }
    }),
  );
  if (no) throw (no as { e: any }).e;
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
  const nb = BIN.filter((b) => !(b.bs === 1 && !b.kill && main.has(b.f || b.sf) && Date.now() - b.mv! > 9e4));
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
        !(Date.now() - DONE.get(f.id)! < 9e4),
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
  await pool(todo, 6, async (f: File8) => {
    let txt;
    try {
      txt = await body(f);
    } catch (e: any) {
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
      !(Date.now() - DONE.get(f.id)! < 9e4)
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
  await pool(lost, 5, async (n: Note8) => {
    const id = n.f || n.sf,
      r = await api('files/' + id + '?fields=trashed,parents', {}, [404]);
    let out = r.status === 404;
    if (!out) {
      const j = await r.json();
      out = j.trashed || !(j.parents || []).some((p: string) => folders.has(p));
    }
    if (!out) return;
    if (n.of && n.of.length) return;
    if (due(n)) {
      n.f = n.nf = n.md5 = null;
      n.sx = '';
      ch++;
      return;
    }
    QUIET.add(id!);
    if (r.status !== 404)
      await tx('kv', 'readwrite', (s: any) => {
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
    if (!o || !n.g.every((t: string) => o.g.includes(t))) return true;
    ch++;
    return false;
  });
  await binPull(tf);
  for (const n of N)
    for (const k of ['img', 'audio'] as const)
      if (n[k] && !(n[k] instanceof Blob) && !(n[k] as Media8).id) {
        const f = SY.mid.get((n[k] as Media8).n);
        if (f) n[k] = { ...(n[k] as Media8), id: f.id };
      }
  for (const n of N)
    if (n.im && n.im.some((d: Media8) => !d.id && SY.mid.has(d.n)))
      n.im = n.im.map((d: Media8) => (d.id || !SY.mid.has(d.n) ? d : { ...d, id: SY.mid.get(d.n)!.id }));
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
    if ((Z as any).play && id[0] === 'z') continue;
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
async function sendMedia(n: Note8) {
  for (const k of ['img', 'audio'] as const) {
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
    if (n[k] && (n[k] as Media8).n === d.n) n[k] = { ...(n[k] as Media8), id: j.id };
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
    n.im = (n.im || []).map((x: Media8) => (x.n === d.n ? { ...x, id } : x));
  }
}
// Did our save cover a change made at the very same moment? Drive still has it, so bring it back as its own note.
const copyOf = (n: Note8, o: Read8, T: number) => {
  N.push({
    id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
    // @ts-expect-error: this is the app's own name(), not the one of the window
    t: (o.t || name(n)) + ' (other version)',
    b: o.b,
    g: [...o.g],
    at: T,
    made: o.made || T,
  });
  SY.two = (SY.two || 0) + 1;
};
const both = (n: Note8, o: Read8, T: number) => {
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
  const m = new Map<string, any>(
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
async function unhide(n: Note8, id: string, base: string | null, mine: string | undefined, fname: string) {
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
async function sendNote(n: Note8) {
  await adopt(n);
  await sendMedia(n);
  const fn = wantName(n),
    txt = toText(n, fn),
    sx = sig(n),
    t = n.t,
    mt = new Date(n.at).toISOString(),
    blob = new Blob([txt]),
    done = (f: File8) => {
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
      await unhide(n, id, base as string | null, x.md5Checksum, f.name);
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
  let stop: any = null;
  for (let i = 0; i < L.length && !stop; i += 60) {
    const P = L.slice(i, i + 60).filter((n) => N.includes(n) && due(n) && !n.f && n !== cur);
    for (const n of P) {
      if (!n.nf) n.nf = await newId();
      // @ts-expect-error: this is the app's own name(), not the one of the window
      const base = san(n.t || name(n).slice(0, 60)) || 'Note';
      let x = base,
        k = 2;
      while (used.has(x.toLowerCase())) x = base + ' ' + k++;
      used.add(x.toLowerCase());
      n._fn = x + '.md';
      if (!(n.ns || []).includes(sig(n))) n.ns = [...(n.ns || []), sig(n)];
    }
    await saveNow();
    await pool(P, 6, async (n: Note8) => {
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
      } catch (e: any) {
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
async function sendOne(n: Note8) {
  if (!N.includes(n) || SY.up.bad.has(n)) return;
  try {
    SY.up.now.add(n);
    await sendNote(n);
    if (!due(n)) SY.up.n++;
  } catch (e: any) {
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
  const ok = (n: Note8) =>
      n !== cur &&
      due(n) &&
      n.f &&
      !n.x &&
      !n.lk &&
      wantName(n) === n.fn &&
      [n.img, n.audio, ...(n.im || [])].every((d) => !d || (d as Media8).id),
    L = N.filter(ok);
  if (L.length < MANY) return;
  let stop: any = null;
  await pool(L, 5, async (n: Note8) => {
    if (stop || !ok(n)) return;
    try {
      await sendOne(n);
    } catch (e: any) {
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
    for (const id of [f, ...o.m.filter((m: string) => !N.some((n) => meds(n).some((d) => d.id === m)))])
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
