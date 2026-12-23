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
      if (cur === n && $('ed').open && !write) ed();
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
    ? `<div class="shots ${L.length > 1 ? 'many' : ''}">${L.map((d, i) => `<figure><button data-big="${i}" aria-label="Open photo ${i + 1}"><img src="${esc(d instanceof Blob ? pic(n) : picOf(n, d))}" alt="Photo ${i + 1} in this note"></button><figcaption>${SY.folder ? `<button data-ocr="${i}" ${RDG ? 'disabled' : ''}>${RDG === n.id + i ? 'Reading it' : 'Copy its text'}</button>` : ''}<button data-rp="${i}">Remove</button></figcaption></figure>`).join('')}</div>`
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
/* Google Drive reads the words in a photo when it turns it into a Google Doc */
async function readShot(n, i) {
  if (!canGo()) {
    toast('This needs internet and your Google Drive.');
    return;
  }
  const d = shots(n)[i];
  RDG = n.id + i;
  ed();
  let id = '';
  try {
    const b = d instanceof Blob ? d : await blobIt(d);
    if (!b) throw oops('nophoto');
    const r = await (
      await api('files?uploadType=multipart&fields=id', {
        method: 'POST',
        ...multi(
          { name: 'Text from a photo', mimeType: GDOC, parents: [await sub('Exports')] },
          b,
          b.type || 'image/jpeg',
        ),
      })
    ).json();
    id = r.id;
    const t = (await (await api(`files/${id}/export?mimeType=text/plain`)).text())
      .replace(/^\uFEFF/, '')
      .replace(/\r/g, '')
      .replace(/^[_\s]+/, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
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
    if (id)
      api(
        'files/' + id,
        { method: 'PATCH', body: '{"trashed":true}', headers: { 'Content-Type': 'application/json' } },
        [404, 403],
      ).catch(() => {});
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
  const b = e.target.closest('[data-big],[data-ocr],[data-rp]');
  if (!b || !cur) return;
  e.stopPropagation();
  const n = cur,
    d = b.dataset;
  if (d.rp) dropShot(n, +d.rp);
  else if (d.ocr) readShot(n, +d.ocr);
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
