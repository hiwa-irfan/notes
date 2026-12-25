/* The sidebar in sections that open and close */
let FO = { org: 1, kind: 1, topic: 1, year: 0, all: 0, az: 0, ...JSON.parse(ls('leaves-fold') || '{}') };
const TOPN = 10;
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
function sideTags(at) {
  if (!at.length) return '';
  const row = ([t, c], s, top = t) => {
      const K = kidsOf(at, t),
        open = K.length && (FO['t/' + t] || under(tag, t)),
        d = t.split('/').length - top.split('/').length;
      return (
        `<button draggable="true" ${typeof s === 'string' ? `data-in="${esc(s)}"` : ''} data-t="${esc(t)}" aria-pressed="${tag === t}" ${K.length ? `aria-expanded="${!!open}"` : ''} title="${esc(t)}" style="--c:var(--c${hue(t)});--d:${d}"><i></i><em dir="auto">${esc(d ? endOf(t) : t)}</em>${K.length ? `<b class="tfo" data-tfold="${esc(t)}" aria-hidden="true"></b>` : ''}<span>${c}</span></button>` +
        (open ? K.map((k) => row(k, s, top)).join('') : '')
      );
    },
    S8 = secLive(),
    IN = new Set(S8.flatMap((s) => s.tags)),
    fr = at.filter((x) => !IN.has(x[0]) && !x[0].includes('/')),
    K = fr.filter((x) => KND.has(x[0])),
    Y = fr.filter((x) => yr(x[0])),
    P = fr.filter((x) => !KND.has(x[0]) && !yr(x[0]));
  if (FO.az) P.sort((a, b) => a[0].localeCompare(b[0]));
  const sec = (k, l, L, max, x) => {
      if (!L.length) return '';
      let S = FO[k] ? L : L.filter((r) => holds(r[0], tag)),
        more = '';
      if (FO[k] && max && L.length > max + 2) {
        if (!FO.all) S = L.filter((r, i) => i < max || holds(r[0], tag));
        more = `<button class="fmo" data-fall>${FO.all ? 'Show fewer' : `Show all ${L.length}`}</button>`;
      }
      return foldH(k, l, L.length, FO[k] ? x : '', 'x') + S.map((r) => row(r, 'x')).join('') + more;
    },
    mine = S8.map((s) => {
      const k = 'u' + s.id;
      if (FO[k] === undefined) FO[k] = 1;
      const L = at.filter((x) => s.tags.includes(x[0]) && !s.tags.some((y) => under(x[0], y)));
      return (
        foldH(
          k,
          esc(s.name),
          L.length,
          `<button class="fed" data-sec="${esc(s.id)}" aria-label="Edit ${esc(s.name)}">Edit</button>`,
          s.id,
        ) +
        (FO[k] ? (L.length ? L : []) : L.filter((r) => holds(r[0], tag))).map((r) => row(r, s.id)).join('') +
        (FO[k] && !L.length ? `<p class="fem">Drag tags here, or press Edit.</p>` : '')
      );
    }).join('');
  return (
    mine +
    sec('kind', 'Kinds', K) +
    sec(
      'topic',
      K.length ? 'Topics' : 'Tags',
      P,
      TOPN,
      P.length > 3
        ? `<button class="fso" data-faz aria-label="Order of topics: ${FO.az ? 'A to Z' : 'most used first'}. Press to change">${FO.az ? 'A to Z' : 'Most used'}</button>`
        : '',
    ) +
    sec('year', 'Years', Y) +
    '<button class="fnew" data-sec="">New section</button>'
  );
}
document.querySelector('nav').addEventListener('click', (e) => {
  const f = e.target.closest('[data-tfold]');
  if (f) {
    e.stopPropagation();
    tagFold(f.dataset.tfold);
    return;
  }
  const b = e.target.closest('[data-fold],[data-fall],[data-faz]');
  if (!b) return;
  e.stopPropagation();
  const d = b.dataset,
    s = d.fold ? `[data-fold=${d.fold}]` : d.fall !== undefined ? '[data-fall]' : '[data-faz]';
  if (d.fold) FO[d.fold] = FO[d.fold] ? 0 : 1;
  else if (d.fall !== undefined) FO.all = FO.all ? 0 : 1;
  else FO.az = FO.az ? 0 : 1;
  ls('leaves-fold', JSON.stringify(FO));
  chrome();
  marks();
  const x = document.querySelector('nav ' + s);
  x && x.focus({ preventScroll: true });
});
