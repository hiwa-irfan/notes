/* Trash. A deleted note waits here for 30 days: on this device, and in a folder called Trash inside the notes folder. */
/** @type {Note8[]} */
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
  page8(
    $('v'),
    `<div class="trh"><h2>Trash</h2>${a ? '<button class="b" data-a="empty">Empty Trash</button>' : ''}<p>Notes stay here for 30 days, then they are deleted.</p></div>` +
    (L.length
      ? '<div class="wall" id="w4"></div>'
      : `<div class="none">${a ? 'No notes match.' : 'Trash is empty.'}</div>`),
  );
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
