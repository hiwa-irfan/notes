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
