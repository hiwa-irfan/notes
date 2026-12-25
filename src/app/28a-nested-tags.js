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
  at.filter((x) => !x[0].includes('/')).forEach((x) => go(x[0]));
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
  ls('leaves-fold', JSON.stringify(FO));
  chrome();
  marks();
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
A.tagmove = () => {
  TMV = tag;
  $('tmi').value = tag;
  tmDraw();
  $('tm8').showModal();
};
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
  const mv = (t) => (holds(from, t) ? to + t.slice(from.length) : t),
    uni = (L) => [...new Set(L.map(mv))],
    was = [];
  for (const n of N) {
    if (n.lk || !inTag(n, from)) continue;
    const o = { n, g: n.g, b: n.b };
    n.g = uni(n.g);
    n.b = n.b.replace(HTAG, (m, a, t) => (holds(from, t.toLowerCase()) ? a + '#' + mv(t.toLowerCase()) : m));
    o.g2 = n.g.join();
    o.b2 = n.b;
    was.push(o);
  }
  const S0 = secLive()
      .filter((s) => s.tags.some((t) => holds(from, t)))
      .map((s) => [s, s.tags]),
    show = () => {
      save();
      if (cur && $('ed').open) {
        $('ex').value = cur.b;
        ed();
      }
      draw();
    };
  S0.forEach(([s]) => (s.tags = uni(s.tags)));
  tag = to;
  $('tm8').close();
  show();
  if (S0.length) secSave(...S0.map((x) => x[0]));
  toast(`${plu(was.length, 'note')} moved to ${to}`, () => {
    // Only notes nobody touched since then go back
    was.forEach((o) => {
      if (o.n.g.join() === o.g2) o.n.g = o.g;
      if (o.n.b === o.b2) o.n.b = o.b;
    });
    S0.forEach(([s, t]) => (s.tags = t));
    tag = from;
    show();
    if (S0.length) secSave(...S0.map((x) => x[0]));
  });
}
