// Index: every topic is a pocket with its newest notes showing.
let grp = 'topic',
  gf = null,
  so = 'at';
try {
  const g = localStorage.getItem('leaves-group');
  if (['topic', 'date', 'az'].includes(g)) grp = g;
} catch (e) {}
const STOP = new Set(
  'that this with from have what when they them then than were will would could about into your just like some more been there their where which while after before every still never only also very much'.split(
    ' ',
  ),
);
const keys = (n) =>
  new Set(((n.t + ' ' + n.b).toLowerCase().match(/\p{L}{4,}/gu) || []).filter((w) => !STOP.has(w)));
function guess(n) {
  // What fits best comes first, then the older and rougher way fills the places left
  return [...new Set([...fitting(n), ...rough(n)])].slice(0, 3);
}
function rough(n) {
  const k = keys(n),
    sc = allTags()
      .filter((x) => !yr(x[0]))
      .map(([t, c], i) => {
        let s = [...k].some((w) => w === t || w + 's' === t || w === t + 's') ? 6 : 0;
        N.forEach((o) => {
          if (o !== n && tagsOf(o).includes(t)) {
            let h = 0;
            keys(o).forEach((w) => {
              if (k.has(w)) h++;
            });
            s += h / Math.sqrt(c);
          }
        });
        return [t, s, i];
      });
  return sc
    .sort((a, b) => b[1] - a[1] || a[2] - b[2])
    .slice(0, 3)
    .map((x) => x[0]);
}
const snip = (n) =>
  listDone(n.b) ||
  n.b
    .replace(/\[\[|\]\]|[*`]|^\s*(#{1,4}|>|[-*]|\d+[.)])\s/gm, '')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s && s !== name(n))
    .join(' ')
    .slice(0, 150);
const KN = [
  ['List', 'Lists', 'list'],
  ['Voice', 'Voice notes', 'mic'],
  ['Photo', 'Photos', 'pic'],
  ['Long', 'Long writing', 'type'],
];
const on = (n) => (cur === n && docked() ? 'sel' : '') + slc(n);
// A small view of a note, used inside the pockets
const mini = (n) => {
  const ls = n.b.match(/^\s*[-*] \[[ xX]\] .*/gm);
  if (n.img) return `<img src="${esc(pic(n))}" alt=""><b class="mt" dir="auto">${esc(name(n))}</b>`;
  if (n.audio)
    return `<b dir="auto">${esc(name(n))}</b>${wave(n)}${n.b ? `<span dir="auto">${esc(snip(n))}</span>` : ''}`;
  if (ls)
    return `${n.t ? `<b dir="auto">${esc(n.t)}</b>` : ''}${ls
      .slice(0, 4)
      .map(
        (l) =>
          `<span class="mk ${/\[[xX]\]/.test(l) ? 'on' : ''}" dir="auto"><i></i>${esc(l.replace(/^\s*[-*] \[.\] /, ''))}</span>`,
      )
      .join('')}`;
  return n.t
    ? `<b dir="auto">${esc(n.t)}</b><span dir="auto">${esc(snip(n))}</span>`
    : `<span class="mq" dir="auto">${esc(n.b.slice(0, 130))}</span>`;
};
const pocket = (t, ns, big) => {
  const f = big ? ns.slice(0, 3) : ns.slice(0, 1);
  return `<button class="pk ${big ? 'big' : ''}" data-t="${esc(t)}" data-f="t:${esc(t)}" style="${col(t)}"><span class="pkh"><b dir="auto">${esc(t)}</b><small>${ns.length}</small></span><span class="pks">${!big && ns.length > 2 ? '<span class="sh s3"></span>' : ''}${!big && ns.length > 1 ? '<span class="sh s2"></span>' : ''}${f.map((n) => `<span class="sh s1 ${n.img ? 'im' : ''}">${mini(n)}</span>`).join('')}</span></button>`;
};
const day = (n) => {
  const d = new Date(made(n));
  d.setHours(0, 0, 0, 0);
  return +d;
};
const tline = (n) => {
  const p = snip(n),
    g = tagsOf(n);
  return `<button class="tl2 ${on(n)}" data-f="${esc(n.id)}" data-n="${esc(n.id)}">${n.img ? `<img src="${esc(pic(n))}" alt="">` : ''}<span class="tlm"><b dir="auto">${esc(name(n))}</b>${n.audio && !p ? wave(n) : p ? `<span dir="auto">${esc(p)}</span>` : ''}<small class="tlt"><time datetime="${iso(made(n))}">${clock(made(n))}</time>${edited(n) ? `<time datetime="${iso(n.at)}" title="${full8(n.at)}">Edited ${day({ made: n.at }) === day(n) ? clock(n.at) : dmy(n.at) + ', ' + clock(n.at)}</time>` : ''}</small></span><span class="tld">${g.map((t) => `<i style="${col(t)}" title="${esc(t)}"></i>`).join('')}</span></button>`;
};
const ord = (ns) =>
  [...ns].sort(
    {
      at: (a, b) => b.at - a.at,
      c: (a, b) => made(b) - made(a),
      t: (a, b) => name(a).localeCompare(name(b)),
      w: (a, b) => words(b) - words(a),
      l: (a, b) => joined(b).length - joined(a).length,
    }[so],
  );
function index(L) {
  const v = $('v'),
    un = L.filter(isLoose);
  if (tag || gf) {
    const K = gf && KN.find((k) => k[0] === gf),
      ns = ord(tag ? L : L.filter((n) => kind(n) === gf)),
      ti = tag || K[1];
    v.innerHTML =
      `<div class="ih" style="${tag ? col(tag) : ''}"><button class="ic" data-a="up" aria-label="${tag.includes('/') ? 'Back to ' + esc(upOf(tag)) : 'Back to the whole index'}">${ico('back')}</button><h2 dir="auto">${tag ? pathName(tag) : esc(ti)}</h2><small>${ns.length} ${ns.length === 1 ? 'note' : 'notes'}</small>${tag && !yr(tag) ? `<button class="tb8 tmv" data-a="tagmove">Rename or move</button><button class="tb8 tpn" data-a="tagpin" aria-pressed="${pinned().includes(tag)}">${pinned().includes(tag) ? 'Pinned' : 'Pin'}</button>` : ''}</div>${tag ? innerTags(L) : ''}<div class="sb" role="group" aria-label="Order">${[
        ['at', 'Last edited'],
        ['c', 'Created'],
        ['t', 'A to Z'],
        ['w', 'Longest'],
        ['l', 'Most linked'],
      ]
        .map(([k, l]) => `<button data-s="${k}" aria-pressed="${so === k}">${l}</button>`)
        .join('')}</div>` +
      (ns.length ? '<div class="wall" id="w3"></div>' : '<div class="none">No notes match.</div>');
    if (ns.length) wall($('w3'), ns);
    return;
  }
  const head = `<div class="ixh"><div class="sb" role="group" aria-label="Arrange by">${[
      ['topic', 'Topics'],
      ['date', 'Timeline'],
      ['az', 'A to Z'],
    ]
      .map(([k, l]) => `<button data-gb="${k}" aria-pressed="${grp === k}">${l}</button>`)
      .join(
        '',
      )}</div><span class="ixb"><button class="tb8" data-a="cols">${XI.col}Collections</button><button class="tb8" data-a="trash">${ico('bin')}Trash</button></span></div>`,
    none = '<div class="none">No notes match.</div>';
  if (!L.length) {
    v.innerHTML = head + none;
    return;
  }
  if (grp === 'date') {
    const days = new Map();
    [...L]
      .sort((a, b) => made(b) - made(a))
      .forEach((n) => {
        const d = day(n);
        days.has(d) || days.set(d, []);
        days.get(d).push(n);
      });
    let mo = '',
      t0 = new Date().setHours(0, 0, 0, 0);
    v.innerHTML =
      head +
      `<div class="tm">${[...days]
        .map(([d, ns]) => {
          const D0 = new Date(d),
            m = D0.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
            nm = m !== mo;
          mo = m;
          return `${nm ? `<h3 class="tmo">${m}</h3>` : ''}<section class="td ${d === t0 ? 'now' : ''}"><div class="dd"><b>${D0.getDate()}</b><small>${d === t0 ? 'Today' : D0.toLocaleDateString('en-GB', { weekday: 'short' })}</small></div><div class="dn">${ns.map(tline).join('')}</div></section>`;
        })
        .join('')}</div>`;
    return;
  }
  if (grp === 'az') {
    const m = new Map();
    [...L]
      .sort((a, b) => name(a).localeCompare(name(b)))
      .forEach((n) => {
        let c = (name(n).match(/[\p{L}\p{N}]/u) || ['#'])[0].toUpperCase();
        if (/\p{N}/u.test(c)) c = '#';
        m.has(c) || m.set(c, []);
        m.get(c).push(n);
      });
    v.innerHTML =
      head +
      `<div class="az">${[...m].map(([c, ns]) => `<section><h3 dir="auto">${esc(c)}</h3>${ns.map((n) => `<button class="ln ${on(n)}" data-f="${esc(n.id)}" data-n="${esc(n.id)}"><i style="${ncol(n)}"></i><span dir="auto">${esc(name(n))}</span></button>`).join('')}</section>`).join('')}</div>`;
    return;
  }
  const G = treeTags()
    .filter((x) => !yr(x[0]) && !x[0].includes('/'))
    .map(([t]) => [t, L.filter((n) => inTag(n, t))])
    .filter((g) => g[1].length);
  v.innerHTML =
    head +
    (un.length
      ? `<button class="srt" data-a="tidy"><span class="stk"><span class="sh s2"></span><span class="sh s1" dir="auto">${esc(name(un[0]))}</span></span><span class="stt"><b>${un.length} ${un.length === 1 ? 'note' : 'notes'} to sort</b><small>Give each one a topic, one at a time.</small></span><span class="nw">Sort</span></button>`
      : '') +
    pockets(G) +
    (KN.some((k) => L.some((n) => kind(n) === k[0]))
      ? `<h3 class="kh">By kind</h3><div class="kds">${KN.map(([k, l, i]) => {
          const c = L.filter((n) => kind(n) === k).length;
          return c ? `<button data-gf="${k}">${ico(i)}${l}<small>${c}</small></button>` : '';
        }).join('')}</div>`
      : '');
}
