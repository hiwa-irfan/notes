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
