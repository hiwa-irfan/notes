// Map: what the notes are about, and what they circle around without saying
const DULL = new Set(
  (
    'that this with from have what when they them then than were will would could should about into onto your yours mine just like some more been there their theirs where which while after before every still never only also very much many most other others another each such same here over under again once back even ever well good best better great nice little long short away down want wants need needs make makes made take takes took come comes came going goes gone went know knows knew think thinks thought keep keeps kept find finds found look looks looked feel feels felt said says tell told give gave gives work works time times thing things something anything nothing everything someone anyone everyone year years month months week weeks today tomorrow yesterday morning evening night people first second last next through between without within because though although until since really maybe perhaps always often sometimes already almost enough quite rather being does doing done having might must shall cannot dont didnt wasnt cant wont youre were thats itself himself herself myself yourself ourselves themselves both either neither these those whose whom part place places kind sort start starts started stop stops leave leaves left right able around along across against during toward towards upon else instead anyway okay yeah sure idea ideas note notes write writes writing wrote written read reads reading page line lines word words list title chapter main small thick slow early badly finish finished finish began begin open close call calls called bring brings check ready person speak speaks answer answers answered sample number text fairly doesn isn aren wasn weren hadn hasn haven couldn wouldn shouldn didn ' +
    'على إلى هذا هذه ذلك التي الذي كان كانت لكن عندما حتى بعد قبل مع عند كل لأن أيضا'
  ).split(/\s+/),
);
const stem = (w) =>
  /^[a-z]+$/.test(w) ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w.replace(/^ال(?=.{3})/, '');
let MI = [];
try {
  MI = JSON.parse(localStorage.getItem('leaves-mapoff') || '[]');
} catch (e) {}
const plain = (n) => (n.t + '. ' + n.b).replace(/\[\[|\]\]|[*`#>]/g, ' ');
// The words of a note that say something: the word, its stem and how often. Worked out again only when the note changes.
const said8 = (n) => {
  if (n._sb !== n.b || n._st !== n.t) {
    n._sb = n.b;
    n._st = n.t;
    const W = new Map();
    for (const m of plain({
      t: /^Voice note, /.test(n.t) ? '' : n.t,
      b: n.b.replace(/\[\[[^\]]*\]\]/g, ' '),
    }).matchAll(/\p{L}[\p{L}'’]{3,}/gu)) {
      const w = m[0].replace(/['’].*$/, '').toLowerCase(),
        o = W.get(w);
      if (o) o[2]++;
      else W.set(w, [w, stem(w), 1]);
    }
    n._sw = [...W.values()].filter(([w, s]) => s.length >= 4 && !DULL.has(w) && !DULL.has(s));
  }
  return n._sw;
};
function terms(L) {
  const M = new Map(),
    own = new Set([
      ...allTags().flatMap((t) => t[0].split('/').map(stem)),
      ...N.filter((n) => n.t && !/^Voice note, /.test(n.t)).flatMap((n) =>
        (n.t.toLowerCase().match(/\p{L}{4,}/gu) || []).map(stem),
      ),
    ]);
  L.forEach((n) => {
    const seen = new Set();
    for (const [w, s, c] of said8(n)) {
      let o = M.get(s);
      if (!o) M.set(s, (o = { s, f: new Map(), ns: [], hits: 0 }));
      o.hits += c;
      o.f.set(w, (o.f.get(w) || 0) + c);
      if (!seen.has(s)) {
        seen.add(s);
        o.ns.push(n);
      }
    }
  });
  return [...M.values()].map((o) => ({
    ...o,
    w: [...o.f].sort((a, b) => b[1] - a[1])[0][0],
    own: own.has(o.s),
  }));
}
const Cap = (w) => w[0].toUpperCase() + w.slice(1),
  plu = (n, a) => n + ' ' + a + (n === 1 ? '' : 's'),
  quoteOf = (n, s) => {
    const x =
      plain(n)
        .split(/(?<=[.!?؟])\s+|\n+/)
        .map((y) => y.trim())
        .find((y) => (y.toLowerCase().match(/\p{L}+/gu) || []).some((w) => stem(w) === s)) || '';
    return esc(x.slice(0, 150)).replace(/\p{L}+/gu, (w) =>
      stem(w.toLowerCase()) === s ? `<mark>${w}</mark>` : w,
    );
  };
let mp = null,
  msel = null,
  mtrail = [],
  mkf = '',
  myf = 0;
// What kind of writing a note is works as a filter. What it is about is the map.
const yrOf = (n) => new Date(made(n)).getFullYear();
// Every outer tag and kind with its notes, years left out
function tagSets(L) {
  const m = new Map();
  L.forEach((n) =>
    new Set(tagsOf(n).map((t) => kinds().find((k) => holds(k, t)) || rootOf(t))).forEach((t) => {
      if (yr(t)) return;
      m.has(t) ? m.get(t).ns.push(n) : m.set(t, { t, ns: [n] });
    }),
  );
  return m;
}
function themes(L) {
  const all = [...tagSets(L).values()]
      .sort((a, b) => b.ns.length - a.ns.length || (a.t < b.t ? -1 : 1)),
    k = all.filter((x) => !isKind(x.t));
  return k.length >= 4 ? k : all;
}
const together = (a, b) => {
  const s = new Set(a.ns);
  let c = 0;
  b.ns.forEach((n) => {
    if (s.has(n)) c++;
  });
  return c;
};
function insight(L, T = terms(L)) {
  const 
    small = L.length < 40,
    mn = small ? 2 : Math.max(3, Math.ceil(L.length / 90)),
    off = new Set(MI),
    tags = themes(L);
  const said = T.filter(
    (o) => !o.own && !off.has('w:' + o.s) && o.ns.length >= mn && o.ns.length < Math.max(5, L.length * 0.6),
  ).sort((a, b) => b.ns.length - a.ns.length || b.hits - a.hits);
  const df = new Map(T.map((o) => [o.s, o.ns.length])),
    tw = new Map(L.map((n) => [n, new Set()]));
  T.forEach((o) => o.ns.forEach((n) => tw.get(n).add(o.s)));
  const pairs = [],
    tt = L.filter((n) => n.t).slice(0, 240);
  for (let i = 0; i < tt.length; i++)
    for (let j = i + 1; j < tt.length; j++) {
      const a = tt[i],
        b = tt[j];
      if (off.has('p:' + a.id + b.id)) continue;
      const sh = [];
      tw.get(a).forEach((s) => {
        if (tw.get(b).has(s) && df.get(s) <= Math.max(4, L.length * 0.05)) sh.push(s);
      });
      if (sh.length >= 2) pairs.push({ a, b, sh, k: sh.reduce((x, s) => x + 1 / df.get(s), 0) });
    }
  const good = pairs
    .sort((x, y) => y.k - x.k)
    .filter((p) => !joined(p.a).includes(p.b))
    .slice(0, 3);
  const qs = [];
  L.forEach((n) => {
    if (/[?؟]/.test(n.t + n.b))
      for (const m of plain(n).matchAll(/[^.!?؟\n]{8,140}[?؟]/g)) qs.push({ n, q: m[0].trim() });
  });
  const wk = L.filter((n) => Date.now() - n.at < 30 * D),
    tot = wk.reduce((s, n) => s + words(n), 0) || 1,
    share = tags
      .map((x) => ({ ...x, w: x.ns.filter((n) => wk.includes(n)).reduce((s, n) => s + words(n), 0) }))
      .sort((a, b) => b.w - a.w)[0];
  const quiet = tags
    .filter((x) => x.ns.length > 1)
    .map((x) => ({ ...x, last: Math.max(...x.ns.map((n) => n.at)) }))
    .filter((x) => Date.now() - x.last > 21 * D)
    .sort((a, b) => b.ns.length - a.ns.length)
    .slice(0, 2);
  const lost = [...new Set(L.flatMap((n) => links(n)).filter((l) => !find(l)))].slice(0, 3);
  return {
    T,
    tags,
    any: tagSets(L),
    said,
    good,
    qs,
    share: share && share.w ? { ...share, p: Math.round((share.w / tot) * 100) } : null,
    quiet,
    lost,
  };
}
const bothH = (x) => {
  const p = mtrail.length > 1 && mp.I.any.get(mtrail[mtrail.length - 2].replace(/^t:/, ''));
  if (!p) return '';
  const s = new Set(p.ns),
    b = x.ns.filter((n) => s.has(n)).sort((a, c) => c.at - a.at);
  return b.length
    ? `<h3>Also about ${esc(p.t)}, ${b.length} of them</h3>${b
        .slice(0, 3)
        .map(
          (n) =>
            `<button class="mr" data-n="${esc(n.id)}"><b dir="auto">${esc(name(n))}</b><small>${ago(n.at)}</small></button>`,
        )
        .join('')}`
    : '';
};
function mside() {
  const s = $('ms');
  if (!s || !mp) return;
  const I = mp.I,
    b = msel,
    back = `<button class="ic" data-k="${esc(mtrail.length > 1 && b && b[0] !== 'p' ? mtrail[mtrail.length - 2] : 'home')}" aria-label="Back">${ico('back')}</button>`,
    row = (n) =>
      `<button class="mr" data-n="${esc(n.id)}"><b dir="auto">${esc(name(n))}</b><small>${ago(n.at)}</small></button>`;
  let h = '';
  if (b && b[0] === 'n') {
    const n = N.find((x) => 'n:' + x.id === b);
    if (!n) {
      msel = null;
      return mside();
    }
    const j = joined(n).filter((o) => !o.lk),
      g = kindFirst(tagsOf(n)).filter((t) => !yr(t));
    h = `<div class="mh">${back}<h2 dir="auto">${esc(name(n))}</h2></div><p>${dmy(made(n), 1)}, ${plu(words(n), 'word')}</p><p class="mpre" dir="auto">${esc(n.lk ? 'This note is locked.' : snip(n))}</p>${g.length ? `<h3>Kind and tags</h3><div class="chips">${g.map((t) => `<button class="chip" style="${col(t)}" data-k="t:${esc(kinds().find((k) => holds(k, t)) || rootOf(t))}">${esc(t)}</button>`).join('')}</div>` : ''}${j.length ? `<h3>Linked notes</h3>${j.map((o) => `<button class="mr" data-k="n:${esc(o.id)}"><b dir="auto">${esc(name(o))}</b><small>${ago(o.at)}</small></button>`).join('')}` : ''}<div class="mb"><button class="nw" data-n="${esc(n.id)}">Open the note</button></div>`;
  } else if (b && b[0] === 't') {
    const x = I.any.get(b.slice(2));
    if (!x) {
      msel = null;
      return mside();
    }
    const ns = [...x.ns].sort((a, c) => c.at - a.at),
      wks = Array(12).fill(0);
    ns.forEach((n) => {
      const w = Math.floor((Date.now() - n.made) / (7 * D));
      if (w < 12) wks[11 - w]++;
    });
    const mx = Math.max(1, ...wks),
      w2 = mp.near(x),
      us = I.T.filter((o) => stem(x.t) !== o.s && o.ns.filter((n) => x.ns.includes(n)).length > 1 && !o.own)
        .sort((a, c) => c.ns.length - a.ns.length)
        .slice(0, 5);
    h = `<div class="mh">${back}<h2 class="dt" style="${col(x.t)}" dir="auto">${esc(x.t)}</h2></div><p>${plu(ns.length, 'note')}. The latest was ${ago(ns[0].at) === 'now' ? 'just now' : ago(ns[0].at) + (/\d (min|h|day)/.test(ago(ns[0].at)) ? ' ago' : '')}.</p><div class="mw" role="img" aria-label="Notes started each week for 12 weeks">${wks.map((v) => `<i style="height:${v ? 14 + (v / mx) * 34 : 4}px;${v ? col(x.t) : ''}"></i>`).join('')}</div><small class="mc"><span>12 weeks ago</span><span>This week</span></small>${bothH(x)}${
      w2.length
        ? `<h3>Often comes with</h3>${w2
            .slice(0, 8)
            .sort((a, b) => b.c - a.c)
            .map(
              (o) =>
                `<button class="mn3" data-k="t:${esc(o.t)}" style="${col(o.t)};--w:${Math.max(4, Math.round((o.c / ns.length) * 100))}%"><b dir="auto">${esc(o.t)}</b><i></i><small>${o.c}</small></button>`,
            )
            .join('')}`
        : '<h3>Stands alone</h3><p>None of these notes share a tag with your others.</p>'
    }${us.length ? `<h3>Words that keep coming up here</h3><div class="chips">${us.map((o) => `<button class="chip nt2" data-k="w:${esc(o.s)}">${esc(o.w)}</button>`).join('')}</div>` : ''}<h3>Notes</h3>${ns.slice(0, 5).map(row).join('')}<div class="mb"><button class="nw" data-k="write:${esc(x.t)}">Write about this</button><button class="b" data-k="open:${esc(x.t)}">See all</button></div>`;
  } else if (b && b[0] === 'w') {
    const o = I.T.find((t) => t.s === b.slice(2));
    if (!o) {
      msel = null;
      return mside();
    }
    h = `<div class="mh">${back}<h2 dir="auto">${esc(o.w)}</h2></div><p>You mention this in ${plu(o.ns.length, 'note')}, but it has no note or tag of its own.</p>${o.ns
      .slice(0, 6)
      .map(
        (n) =>
          `<button class="mr mq2" data-n="${esc(n.id)}"><span dir="auto">${quoteOf(n, o.s) || esc(name(n))}</span><small dir="auto">${esc(name(n))}</small></button>`,
      )
      .join(
        '',
      )}<div class="mb"><button class="nw" data-k="about:${esc(o.s)}">Write about it</button><button class="b" data-k="topic:${esc(o.s)}">Make it a tag</button><button class="b qt" data-k="off:w:${esc(o.s)}">Not interesting</button></div>`;
  } else if (b && b[0] === 'p') {
    const p = I.good[+b.slice(2)];
    if (!p) {
      msel = null;
      return mside();
    }
    const ws = p.sh.map((s) => I.T.find((o) => o.s === s).w);
    h = `<div class="mh">${back}<h2>Two notes that may belong together</h2></div><p>Both mention ${ws
      .slice(0, 4)
      .map((w) => `<mark>${esc(w)}</mark>`)
      .join(
        ', ',
      )}, but they aren't linked.</p>${row(p.a)}${row(p.b)}<div class="mb"><button class="nw" data-k="link:${b.slice(2)}">Link them</button><button class="b qt" data-k="off:p:${esc(p.a.id + p.b.id)}">Not related</button></div>`;
  } else {
    const F = [];
    I.said
      .slice(0, 3)
      .forEach((o) =>
        F.push([
          `w:${o.s}`,
          `You keep mentioning <q dir="auto">${esc(o.w)}</q>`,
          `In ${plu(o.ns.length, 'note')}, but never in one of its own.`,
        ]),
      );
    I.good
      .slice(0, 2)
      .forEach((p, i) =>
        F.push([
          `p:${i}`,
          `<bdi>${esc(name(p.a))}</bdi> and <bdi>${esc(name(p.b))}</bdi>`,
          `They share ${plu(p.sh.length, 'unusual word')} but aren't linked.`,
        ]),
      );
    if (I.share)
      F.push([
        `t:${I.share.t}`,
        `${I.share.p}% of your words went to <q dir="auto">${esc(I.share.t)}</q>`,
        'Counting the last 30 days.',
      ]);
    I.quiet.forEach((x) =>
      F.push([
        `t:${x.t}`,
        `<q dir="auto">${esc(x.t)}</q> has gone quiet`,
        `${plu(x.ns.length, 'note')}, the latest on ${ago(x.last)}.`,
      ]),
    );
    I.lost.forEach((l) =>
      F.push([`new:${l}`, `<q dir="auto">${esc(l)}</q> is linked but not written`, 'Start that note.']),
    );
    h = `<div class="mh"><h2>What stands out</h2></div>${F.length ? F.map(([k, t, d]) => `<button class="mf" data-k="${esc(k)}"><i class="${k[0] === 't' ? '' : 'o'}" style="${k[0] === 't' ? col(k.slice(2)) : ''}"></i><span><b>${t}</b><small>${d}</small></span></button>`).join('') : '<p>Nothing yet. Once you have written a few more notes, patterns will show up here.</p>'}${
      I.qs.length
        ? `<h3>Questions you asked</h3>${I.qs
            .slice(0, 4)
            .map(
              (x) =>
                `<button class="mr mq2" data-n="${esc(x.n.id)}"><span dir="auto">${esc(x.q)}</span><small dir="auto">${esc(name(x.n))}</small></button>`,
            )
            .join('')}`
        : ''
    }${I.tags.length > 4 ? `<h3>All tags</h3><div class="chips">${I.tags.map((x) => chipOf('t:' + x.t)).join('')}</div>` : ''}`;
  }
  s.innerHTML = h;
  s.scrollTop = 0;
  an(
    s,
    [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 220 },
  );
}
const chipOf = (k) => {
  const t = k.slice(2);
  if (k[0] === 't') return `<button class="chip" style="${col(t)}" data-k="${esc(k)}">${esc(t)}</button>`;
  const o = mp.I.T.find((x) => x.s === t);
  return `<button class="chip nt2" data-k="${esc(k)}">${esc(o ? o.w : t)}</button>`;
};
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || !mp) return;
    e.stopPropagation();
    const k = b.dataset.k,
      I = mp.I,
      i = k.indexOf(':'),
      a = i < 0 ? k : k.slice(0, i),
      z = k.slice(i + 1),
      off = (x) => {
        MI.push(x);
        try {
          localStorage.setItem('leaves-mapoff', JSON.stringify(MI));
        } catch (e) {}
        msel = null;
        draw();
        toast('Hidden from the map', () => {
          MI = MI.filter((y) => y !== x);
          try {
            localStorage.setItem('leaves-mapoff', JSON.stringify(MI));
          } catch (e) {}
          draw();
        });
      };
    if (a === 'home') {
      msel = null;
      mtrail = [];
    } else if (['t', 'w', 'p', 'n'].includes(a)) {
      msel = k;
      if (a !== 'p') {
        const j = mtrail.indexOf(k);
        j < 0 ? mtrail.push(k) : (mtrail.length = j + 1);
      }
    } else if (a === 'write') {
      open(add({ g: [z] }), true);
      return;
    } else if (a === 'open') {
      tag = z;
      gf = null;
      go('index');
      return;
    } else if (a === 'new') {
      open(add({ t: z }), true);
      return;
    } else if (a === 'about') {
      const o = I.T.find((t) => t.s === z),
        ls = o.ns
          .filter((n) => n.t)
          .slice(0, 5)
          .map((n) => `[[${n.t}]]`);
      open(add({ t: Cap(o.w), b: ls.length ? '\n\nMentioned in ' + ls.join(', ') : '' }), true);
      $('ex').setSelectionRange(0, 0);
      msel = null;
      return;
    } else if (a === 'topic') {
      const o = I.T.find((t) => t.s === z),
        t = o.w.toLowerCase();
      o.ns.forEach((n) => n.g.push(t));
      save();
      msel = 't:' + t;
      draw();
      toast(`${plu(o.ns.length, 'note')} filed under ${t}`, () => {
        o.ns.forEach((n) => (n.g = n.g.filter((x) => x !== t)));
        msel = null;
        save();
        draw();
      });
      return;
    } else if (a === 'off') {
      off(z);
      return;
    } else if (a === 'link') {
      const p = I.good[+z],
        was = p.a.b;
      p.a.b = was.trimEnd() + `\n\nSee also [[${p.b.t}]]`;
      p.a.at = Date.now();
      save();
      msel = null;
      draw();
      toast('Linked', () => {
        p.a.b = was;
        save();
        draw();
      });
      return;
    }
    mside();
    mp.wake(true);
    if (innerWidth <= 820 && b.closest('#ms'))
      scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  },
  true,
);
