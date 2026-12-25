/* The sidebar in sections that open and close */
let FO = { pin: 1, org: 1, kind: 1, topic: 1, year: 0, ...JSON.parse(ls('leaves-fold') || '{}') };
// How the tags are ordered. "grp" keeps years apart.
const TSO = [
  ['most', 'Most used first'],
  ['few', 'Least used first'],
  ['az', 'A to Z'],
  ['za', 'Z to A'],
  ['grp', 'Years in their own group'],
];
let tso = ls('leaves-tagsort') || (FO.az ? 'az' : 'most'),
  tfq = '';
if (!TSO.some((x) => x[0] === tso)) tso = 'most';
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
const tagOrder = (at) => {
  const nm = (a, b) => a[0].localeCompare(b[0], undefined, { numeric: true });
  if (tso === 'az') return [...at].sort(nm);
  if (tso === 'za') return [...at].sort((a, b) => nm(b, a));
  if (tso === 'few') return [...at].sort((a, b) => a[1] - b[1] || nm(a, b));
  return at;
};
function sideTags(at) {
  if (!at.length) return '';
  at = tagOrder(at);
  const w = norm8(tfq.replace(/^#/, '').trim()),
    row = ([t, c], s, top = t) => {
      const K = kidsOf(at, t),
        open = K.length && (w || FO['t/' + t] || under(tag, t)),
        d = t.split('/').length - top.split('/').length;
      return (
        `<button draggable="true" ${typeof s === 'string' ? `data-in="${esc(s)}"` : ''} data-t="${esc(t)}" aria-pressed="${tag === t}" ${K.length ? `aria-expanded="${!!open}"` : ''} title="${esc(t)}" style="--c:var(--c${hue(t)});--d:${d}"><i></i><em dir="auto">${esc(d ? endOf(t) : t)}</em>${K.length ? `<b class="tfo" data-tfold="${esc(t)}" aria-hidden="true"></b>` : ''}<span>${c}</span><b class="tmo8" data-tmore="${esc(t)}" aria-hidden="true">${ico('dots')}</b></button>` +
        (open ? K.map((k) => row(k, s, top)).join('') : '')
      );
    };
  if (w) {
    // Looking for a tag: what matches, with the tags around it to show where it is
    const hit = at.filter((x) => norm8(x[0]).includes(w)).map((x) => x[0]);
    at = at.filter((x) => hit.some((h) => holds(x[0], h)));
    return at.length
      ? at.filter((x) => !x[0].includes('/')).map((r) => row(r)).join('')
      : '<p class="fem">No tag like that.</p>';
  }
  // Pinned tags move to the top. A pinned tag from inside another one stays there too.
  const PN = pinned(),
    pins = PN.map((t) => at.find((x) => x[0] === t)).filter(Boolean);
  const S8 = secLive(),
    IN = new Set([...S8.flatMap((s) => s.tags), ...PN]),
    fr = at.filter((x) => !IN.has(x[0]) && !x[0].includes('/')),
    sec = (k, l, L, x = '') =>
      L.length
        ? foldH(k, l, L.length, x, 'x') +
          (FO[k] ? L : L.filter((r) => holds(r[0], tag))).map((r) => row(r, 'x')).join('')
        : '',
    mine = S8.map((s) => {
      const k = 'u' + s.id;
      if (FO[k] === undefined) FO[k] = 1;
      const L = at.filter((x) => s.tags.includes(x[0]) && !PN.includes(x[0]) && !s.tags.some((y) => under(x[0], y)));
      return (
        foldH(
          k,
          esc(s.name),
          L.length,
          `<button class="fed" data-sec="${esc(s.id)}" aria-label="Edit ${esc(s.name)}">Edit</button>`,
          s.id,
        ) +
        (FO[k] ? L : L.filter((r) => holds(r[0], tag))).map((r) => row(r, s.id)).join('') +
        (FO[k] && !L.length ? `<p class="fem">Drag tags here, or press Edit.</p>` : '')
      );
    }).join(''),
    // Kinds are what a note is, so they stand apart from the tags
    KL = kinds(),
    kd = at.filter((x) => KL.includes(x[0]) && !IN.has(x[0]) && !KL.some((k) => under(x[0], k))),
    rest = fr.filter((x) => !isKind(x[0]));
  return (
    (pins.length
      ? foldH('pin', 'Pinned', pins.length) + (FO.pin ? pins : pins.filter((r) => holds(r[0], tag))).map((r) => row(r)).join('')
      : '') +
    mine +
    sec('kind', 'Kinds', kd, '<button class="fed" data-a="kinds" aria-label="Edit kinds">Edit</button>') +
    (tso === 'grp'
      ? sec('topic', 'Tags', rest.filter((x) => !yr(x[0]))) + sec('year', 'Years', rest.filter((x) => yr(x[0])))
      : sec('topic', 'Tags', rest)) +
    '<button class="fnew" data-sec="">New section</button>' +
    (twins().length ? `<button class="ftd" data-a="tidytags">${ico('tags')}Tidy up tags<span>${twins().length}</span></button>` : '')
  );
}
// The bar above the tags: find one, order them, open or close them all
const tagBars = () => document.querySelectorAll('.tf8');
tagBars().forEach((b) => {
  b.innerHTML = `<input type="search" placeholder="Find a tag" aria-label="Find a tag" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><label class="ic" title="Order of the tags">${ico('sort')}<select aria-label="Order of the tags">${TSO.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><button class="ic" data-tall></button>`;
});
const tagTops = (at) => at.filter((x) => kidsOf(at, x[0]).length).map((x) => x[0]);
function tagPane(at) {
  const h = sideTags(at),
    P = tagTops(at),
    open = P.some((t) => FO['t/' + t]);
  $('tags').innerHTML = h;
  if ($('tp8').open) $('tpl').innerHTML = h.replaceAll('<button draggable="true"', '<button');
  tagBars().forEach((b) => {
    const i = b.querySelector('input'),
      a = b.querySelector('[data-tall]'),
      l = open ? 'Close all tags' : 'Open all tags';
    b.hidden = !at.length;
    if (i.value !== tfq) i.value = tfq;
    b.querySelector('select').value = tso;
    a.hidden = !P.length;
    if (a.title !== l) {
      a.innerHTML = ico(open ? 'fold' : 'unfold');
      a.title = l;
      a.setAttribute('aria-label', l);
    }
  });
}
const keepFold = () => {
  ls('leaves-fold', JSON.stringify(FO));
  chrome();
  marks();
};
for (const box of [document.querySelector('nav'), $('tp8')]) {
  box.addEventListener('input', (e) => {
    if (!e.target.matches('.tf8 input')) return;
    tfq = e.target.value;
    chrome();
    marks();
  });
  box.addEventListener('change', (e) => {
    if (!e.target.matches('.tf8 select')) return;
    tso = e.target.value;
    ls('leaves-tagsort', tso);
    FO.topic = 1;
    keepFold();
  });
  box.addEventListener('keydown', (e) => {
    if (!e.target.matches('.tf8 input') || e.isComposing) return;
    const L = [...box.querySelectorAll('.tls [data-t]')],
      w = norm8(tfq.replace(/^#/, '').trim());
    if (e.key === 'Enter' && w) {
      e.preventDefault();
      const b = L.find((x) => norm8(endOf(x.dataset.t)).startsWith(w)) || L.find((x) => norm8(x.dataset.t).includes(w));
      if (b) b.click();
    } else if (e.key === 'Escape' && tfq) {
      e.preventDefault();
      e.stopPropagation();
      tfq = '';
      chrome();
      marks();
    } else if (e.key === 'ArrowDown' && L[0]) {
      e.preventDefault();
      L[0].focus();
    }
  });
  box.addEventListener('click', (e) => {
    const f = e.target.closest('[data-tfold]');
    if (f) {
      e.stopPropagation();
      if (!tfq.trim()) tagFold(f.dataset.tfold);
      return;
    }
    const b = e.target.closest('[data-fold],[data-tall]');
    if (!b) return;
    e.stopPropagation();
    const k = b.dataset.fold;
    if (k) FO[k] = FO[k] ? 0 : 1;
    else {
      const P = tagTops(treeTags()),
        open = P.some((t) => FO['t/' + t]);
      P.forEach((t) => (open ? delete FO['t/' + t] : (FO['t/' + t] = 1)));
    }
    keepFold();
    const x = k && [...box.querySelectorAll('[data-fold]')].find((y) => y.dataset.fold === k);
    x && x.focus({ preventScroll: true });
  });
}
/* On a phone the same list opens as a sheet */
A.tags = () => {
  $('tp8').showModal();
  chrome();
  const on = $('tpl').querySelector('[aria-pressed=true]');
  $('tpl').scrollTop = 0;
  if (on) on.scrollIntoView({ block: 'center' });
};
$('tp8').addEventListener('click', (e) => {
  if (e.target.closest('[data-tfold],[data-tmore]')) return;
  if (e.target === $('tp8') || e.target.closest('[data-t],[data-tpx]')) $('tp8').close();
});
$('tp8').addEventListener('close', () => {
  tfq = '';
  chrome();
  marks();
});
/* Opens a tag from inside a note */
function tagGo(t) {
  if (!docked() && $('ed').open) $('ed').close();
  q = fk = '';
  fy = 0;
  $('q').value = '';
  loose = false;
  gf = null;
  tag = t;
  if (view === 'notes' || view === 'index') {
    draw();
    scrollTo(0, 0);
  } else go('notes');
}
