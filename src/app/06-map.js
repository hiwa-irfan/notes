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
    for (const m of plain({
      t: /^Voice note, /.test(n.t) ? '' : n.t,
      b: n.b.replace(/\[\[[^\]]*\]\]/g, ' '),
    }).matchAll(/\p{L}[\p{L}'’]{3,}/gu)) {
      const raw = m[0].replace(/['’].*$/, ''),
        w = raw.toLowerCase(),
        s = stem(w);
      if (s.length < 4 || DULL.has(w) || DULL.has(s)) continue;
      let o = M.get(s);
      if (!o) M.set(s, (o = { s, f: new Map(), ns: [], hits: 0 }));
      o.hits++;
      o.f.set(w, (o.f.get(w) || 0) + 1);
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
  myf = 0,
  MLAY = {};
// What kind of writing a note is works as a filter. What it is about is the map.
const KND = new Set(
    'thought story-idea poem story journal letter dream-log essay speech quote lyrics reference list photo voice codes scrap'.split(
      ' ',
    ),
  ),
  KF = ['poem', 'story', 'story-idea', 'thought', 'journal', 'letter', 'dream-log', 'quote'],
  yrOf = (n) => new Date(made(n)).getFullYear();
function themes(L) {
  const m = new Map();
  L.forEach((n) =>
    new Set(tagsOf(n).map(rootOf)).forEach((t) => {
      if (/^(19|20)\d\d$/.test(t)) return;
      m.has(t) ? m.get(t).push(n) : m.set(t, [n]);
    }),
  );
  const all = [...m]
      .map(([t, ns]) => ({ t, ns }))
      .sort((a, b) => b.ns.length - a.ns.length || (a.t < b.t ? -1 : 1)),
    k = all.filter((x) => !KND.has(x.t));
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
function insight(L) {
  const T = terms(L),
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
    said,
    good,
    qs,
    share: share && share.w ? { ...share, p: Math.round((share.w / tot) * 100) } : null,
    quiet,
    lost,
  };
}
const bothH = (x) => {
  const p = mtrail.length > 1 && mp.I.tags.find((t) => 't:' + t.t === mtrail[mtrail.length - 2]);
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
  if (b && b[0] === 't') {
    const x = I.tags.find((t) => t.t === b.slice(2));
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
        : '<h3>Stands alone</h3><p>None of these notes share a topic with your others.</p>'
    }${us.length ? `<h3>Words that keep coming up here</h3><div class="chips">${us.map((o) => `<button class="chip nt2" data-k="w:${esc(o.s)}">${esc(o.w)}</button>`).join('')}</div>` : ''}<h3>Notes</h3>${ns.slice(0, 5).map(row).join('')}<div class="mb"><button class="nw" data-k="write:${esc(x.t)}">Write about this</button><button class="b" data-k="open:${esc(x.t)}">See all</button></div>`;
  } else if (b && b[0] === 'w') {
    const o = I.T.find((t) => t.s === b.slice(2));
    if (!o) {
      msel = null;
      return mside();
    }
    h = `<div class="mh">${back}<h2 dir="auto">${esc(o.w)}</h2></div><p>You mention this in ${plu(o.ns.length, 'note')}, but it has no note or topic of its own.</p>${o.ns
      .slice(0, 6)
      .map(
        (n) =>
          `<button class="mr mq2" data-n="${esc(n.id)}"><span dir="auto">${quoteOf(n, o.s) || esc(name(n))}</span><small dir="auto">${esc(name(n))}</small></button>`,
      )
      .join(
        '',
      )}<div class="mb"><button class="nw" data-k="about:${esc(o.s)}">Write about it</button><button class="b" data-k="topic:${esc(o.s)}">Make it a topic</button><button class="b qt" data-k="off:w:${esc(o.s)}">Not interesting</button></div>`;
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
    }${I.tags.length > 4 ? `<h3>All topics</h3><div class="chips">${I.tags.map((x) => chipOf('t:' + x.t)).join('')}</div>` : ''}`;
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
function map(L0) {
  const v = $('v');
  v.innerHTML = `<div class="mg"><section class="mapw"><div class="mtr" id="mtr" role="group" aria-label="Where you are on the map"></div><div class="mks" id="mks" role="group" aria-label="Show only one kind"></div><div id="mapbox"><svg id="ml" aria-hidden="true"></svg><div id="mn"></div></div><div class="mys" id="mys" role="group" aria-label="Show only one year"></div></section><aside id="ms" aria-live="polite"></aside></div>`;
  const sm = $('mapbox').clientWidth < 620;
  if (mkf && !L0.some((n) => inTag(n, mkf))) mkf = '';
  if (myf && !L0.some((n) => yrOf(n) === myf)) myf = 0;
  const bars = () => {
    const ky = L0.filter((n) => !myf || yrOf(n) === myf),
      yk = L0.filter((n) => !mkf || inTag(n, mkf)),
      kc = KF.map((k) => [k, ky.filter((n) => inTag(n, k)).length]).filter(
        (x) => x[1] || x[0] === mkf,
      ),
      K = $('mks');
    K.hidden = kc.length < 2;
    K.innerHTML =
      `<button data-mk="" aria-pressed="${!mkf}">Everything</button>` +
      kc
        .map(
          ([k, c]) =>
            `<button data-mk="${k}" aria-pressed="${mkf === k}">${{ 'story-idea': 'Story ideas', story: 'Stories', 'dream-log': 'Dreams', journal: 'Journal' }[k] || Cap(k) + 's'}<small>${c}</small></button>`,
        )
        .join('');
    const ys = L0.map(yrOf),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys),
      Y = $('mys');
    Y.hidden = !L0.length || y0 === y1;
    if (!Y.hidden) {
      const C = [];
      for (let y = Math.max(y0, y1 - 14); y <= y1; y++) C.push([y, yk.filter((n) => yrOf(n) === y).length]);
      const m = Math.max(1, ...C.map((c) => c[1]));
      Y.innerHTML = C.map(
        ([y, c]) =>
          `<button data-my="${y}" aria-pressed="${myf === y}" ${c || myf === y ? '' : 'disabled'} aria-label="${y}, ${plu(c, 'note')}"><i style="height:${c ? Math.round(5 + (c / m) * 31) : 2}px"></i><span>${sm ? "'" + String(y).slice(2) : y}</span></button>`,
      ).join('');
      Y.classList.toggle('one', !!myf);
    }
  };
  bars();
  const box = $('mapbox'),
    W = box.clientWidth,
    H = box.clientHeight,
    ALL = themes(L0),
    cx = document.createElement('canvas').getContext('2d'),
    fam = getComputedStyle(document.body).fontFamily;
  let mx = 1;

  // How big a topic is drawn: the name does the talking, the dot only hints
  const size = (c) => {
      const k = Math.sqrt(c / mx);
      return {
        d: Math.round((sm ? 9 : 11) + k * (sm ? 12 : 19)),
        f: Math.round((sm ? 13.5 : 14.5) + k * (sm ? 4.5 : 8.5)),
      };
    },
    near = (x, tags) =>
      tags
        .filter((y) => y.t !== x.t)
        .map((y) => ({ t: y.t, ns: y.ns, c: together(x, y) }))
        .filter((y) => y.c)
        .map((y) => ({ ...y, k: y.c / Math.sqrt(x.ns.length * y.ns.length) }))
        .sort((a, b) => b.c * b.k - a.c * a.k);
  // Each topic hangs on its closest relative, so there are no loops to get lost in
  const ties = (T) => {
    const E = [],
      g = new Map(T.map((x) => [x.t, x.t])),
      f = (t) => {
        while (g.get(t) !== t) t = g.get(t);
        return t;
      };
    T.forEach((x, i) =>
      T.slice(i + 1).forEach((y) => {
        const c = together(x, y);
        if (c > (Lf.length > 60 ? 1 : 0))
          E.push({ a: x.t, b: y.t, c, k: c / Math.sqrt(x.ns.length * y.ns.length) });
      }),
    );
    return E.sort((p, q) => q.k - p.k || q.c - p.c).filter((e) => {
      const a = f(e.a),
        b = f(e.b);
      if (a === b) return false;
      g.set(a, b);
      return true;
    });
  };
  // Places: worked out once for this screen, so topics stay where you remember them
  const lay = (top) => {
    const key = [W >> 4, H >> 4, top.map((x) => x.t + x.ns.length)].join();
    if (!MLAY[key]) {
      const E = ties(top),
        R = top.map((x) => {
          const z = size(x.ns.length);
          cx.font = `600 ${z.f}px ${fam}`;
          return {
            t: x.t,
            w: Math.max(z.d, cx.measureText(x.t).width) / 2 + (sm ? 5 : 13),
            h: (z.d + z.f * 1.3 + 20) / 2 + (sm ? 2 : 5),
            z,
          };
        }),
        at = new Map(R.map((p, i) => [p.t, i])),
        EE = E.map((e) => [at.get(e.a), at.get(e.b)]);
      let best = null,
        bc = 1e9;
      const apart = (P, s2) => {
          for (let m = 0; m < P.length; m++)
            for (let n = m + 1; n < P.length; n++) {
              const a = P[m],
                b = P[n],
                dx = b.x - a.x || 0.1,
                dy = b.y - a.y || 0.1,
                ox = a.w + b.w - Math.abs(dx),
                oy = a.h + b.h - Math.abs(dy);
              if (ox > 0 && oy > 0) {
                if (ox / W < oy / H) {
                  const q = Math.sign(dx) * ox * s2;
                  a.x -= q;
                  b.x += q;
                } else {
                  const q = Math.sign(dy) * oy * s2;
                  a.y -= q;
                  b.y += q;
                }
              }
            }
          for (const p of P) {
            p.x = Math.max(p.w, Math.min(W - p.w, p.x));
            p.y = Math.max(p.h, Math.min(H - p.h, p.y));
          }
        },
        side = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)),
        dot = (p) => ({ x: p.x, y: p.y - p.oy });
      for (let seed = 0; seed < (sm ? 26 : 18); seed++) {
        let rs = seed * 7919 + 13;
        const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647,
          P = R.map((p) => ({
            ...p,
            x: W * (0.1 + 0.8 * rnd()),
            y: H * (0.1 + 0.8 * rnd()),
            oy: (p.z.f * 1.3 + 20) / 2,
          }));
        // spread like magnets in a unit square stretched to the screen
        const kx = (W / Math.sqrt(P.length)) * 0.95,
          ky = (H / Math.sqrt(P.length)) * 0.95;
        for (let i = 0; i < 260; i++) {
          const T = 0.12 * (1 - i / 260) + 0.004,
            D = P.map(() => [0, 0]);
          for (let m = 0; m < P.length; m++)
            for (let n = m + 1; n < P.length; n++) {
              const dx = (P[n].x - P[m].x) / kx,
                dy = (P[n].y - P[m].y) / ky,
                d2 = dx * dx + dy * dy + 0.01;
              D[m][0] -= dx / d2;
              D[m][1] -= dy / d2;
              D[n][0] += dx / d2;
              D[n][1] += dy / d2;
            }
          for (const [a, b] of EE) {
            const dx = (P[b].x - P[a].x) / kx,
              dy = (P[b].y - P[a].y) / ky,
              d = Math.hypot(dx, dy);
            D[a][0] += dx * d;
            D[a][1] += dy * d;
            D[b][0] -= dx * d;
            D[b][1] -= dy * d;
          }
          P.forEach((p, m) => {
            D[m][0] -= ((p.x - W / 2) / kx) * 0.55;
            D[m][1] -= ((p.y - H / 2) / ky) * 0.55;
            const l = Math.hypot(...D[m]) || 1,
              q = Math.min(l, T * 6);
            p.x += (D[m][0] / l) * q * kx;
            p.y += (D[m][1] / l) * q * ky;
          });
        }
        const x0 = Math.min(...P.map((p) => p.x - p.w)),
          x1 = Math.max(...P.map((p) => p.x + p.w)),
          y0 = Math.min(...P.map((p) => p.y - p.h)),
          y1 = Math.max(...P.map((p) => p.y + p.h));
        if (P.length > 5)
          P.forEach((p) => {
            p.x = ((p.x - x0) / (x1 - x0)) * W;
            p.y = ((p.y - y0) / (y1 - y0)) * H;
          });
        for (let i = 0; i < 90; i++) apart(P, 0.5);
        let c = 0;
        EE.forEach(([a, b], i) => {
          const A = dot(P[a]),
            B = dot(P[b]);
          c += Math.hypot((A.x - B.x) / W, (A.y - B.y) / H) * 1.5;
          EE.slice(i + 1).forEach(([u, v]) => {
            if (a !== u && a !== v && b !== u && b !== v) {
              const C = dot(P[u]),
                D = dot(P[v]);
              if (side(A, B, C) !== side(A, B, D) && side(C, D, A) !== side(C, D, B)) c += 6;
            }
          });
          P.forEach((p, m) => {
            if (m === a || m === b) return;
            for (let t = 0.06; t < 0.96; t += 0.06) {
              const x = A.x + (B.x - A.x) * t,
                y = A.y + (B.y - A.y) * t;
              if (Math.abs(x - p.x) < p.w - 4 && Math.abs(y - p.y) < p.h - 3) {
                c += 4;
                break;
              }
            }
          });
        });
        P.forEach((p, m) =>
          P.slice(m + 1).forEach((o) => {
            const ox = p.w + o.w - Math.abs(p.x - o.x),
              oy = p.h + o.h - Math.abs(p.y - o.y);
            if (ox > 1 && oy > 1) c += 20;
          }),
        );
        let hole = 0;
        for (let gx = 1; gx < 8; gx++)
          for (let gy = 1; gy < 8; gy++) {
            let d = 9;
            for (const p of P)
              d = Math.min(d, Math.hypot((p.x - (gx * W) / 8) / W, (p.y - (gy * H) / 8) / H));
            hole = Math.max(hole, d);
          }
        c += hole * (sm ? 28 : 22);
        if (c < bc) {
          bc = c;
          best = P;
        }
      }
      if (Object.keys(MLAY).length > 40) MLAY = {};
      MLAY[key] = Object.fromEntries((best || []).map((p) => [p.t, [p.x, p.y]]));
    }
    return MLAY[key];
  };
  $('mn').innerHTML =
    ALL.map(
      (x) =>
        `<button class="mt" data-k="t:${esc(x.t)}" style="${col(x.t)}" hidden><i></i><b dir="auto">${esc(x.t)}</b><small></small></button>`,
    ).join('') + '<div class="mt mw2" id="mword" hidden><i></i><b dir="auto"></b><small></small></div>';
  const EL = new Map([...$('mn').querySelectorAll('button')].map((b, i) => [ALL[i].t, b])),
    word = $('mword');
  let I,
    Lf,
    first = true,
    lt = 0;
  const put = (e, x, y, c, o, sub, cls = '') => {
      const z = o.d ? o : size(c);
      e.className = 'mt ' + cls;
      e.style.setProperty('--x', x + 'px');
      e.style.setProperty('--y', y + 'px');
      e.style.setProperty('--d', z.d + 'px');
      e.style.setProperty('--f', z.f + 'px');
      e.lastElementChild.textContent = sub;
      if (e.hidden) {
        e.hidden = false;
        if (!first) {
          e.classList.add('off');
          void e.offsetWidth;
          e.classList.remove('off');
        }
      }
    },
    gone = (e) => {
      if (!e.hidden) e.classList.add('off');
    };
  const up = (f) => (f * 1.3 + 20) / 2,
    line = (x1, y1, x2, y2, w, o, c, id, cv = 0) => {
      const mx2 = (x1 + x2) / 2 - (y2 - y1) * cv,
        my = (y1 + y2) / 2 + (x2 - x1) * cv;
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx2.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke-width:${w};opacity:${o};${c || ''}" data-e="${esc(id)}"/>`;
    };
  const crumbs = () => {
    const l = (k) =>
      k[0] === 't' ? k.slice(2) : (I.T.find((o) => o.s === k.slice(2)) || { w: k.slice(2) }).w;
    $('mtr').innerHTML =
      `<button data-k="home" ${mtrail.length ? '' : 'aria-current="true"'}>All topics</button>` +
      mtrail
        .slice(-3)
        .map(
          (k, i, a) =>
            `<span aria-hidden="true">›</span><button data-k="${esc(k)}" dir="auto" ${i === a.length - 1 ? 'aria-current="true"' : ''}>${esc(l(k))}</button>`,
        )
        .join('');
  };
  const place = () => {
    if (!$('ml') || !mp || mp.box !== box) return;
    $('ml').classList.remove('hi');
    if (msel && msel[0] === 'p') mtrail = [];
    if (I.tags.some((x) => !EL.has(x.t))) {
      // A tag was added while the map was open: draw the map again with it
      I.tags = I.tags.filter((x) => EL.has(x.t));
      if (!first) setTimeout(() => view === 'map' && draw(), 0);
    }
    const T = I.tags,
      by = new Map(T.map((x) => [x.t, x])),
      svg = $('ml');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let lines = '',
      cen = msel && msel[0] !== 'p' ? msel : null,
      ring = [],
      c0 = null;
    if (cen && cen[0] === 't') {
      c0 = by.get(cen.slice(2));
      if (c0) ring = near(c0, T);
    } else if (cen) {
      const o = I.T.find((t) => t.s === cen.slice(2));
      if (o) {
        c0 = { t: null, w: o.w, ns: o.ns };
        ring = near(c0, T);
      }
    }
    if (c0) {
      ring = ring.slice(0, sm ? 6 : 9);
      const n = ring.length,
        rx = Math.min(W / 2 - (sm ? 54 : 95), 390),
        ry = Math.min(H / 2 - (sm ? 40 : 56), 270),
        X = W / 2,
        Y = H / 2,
        big = { d: sm ? 40 : 58, f: sm ? 20 : 26 },
        mxc = Math.max(1, ...ring.map((r) => r.c)),
        on = new Set(ring.map((r) => r.t));
      if (c0.t) {
        put(EL.get(c0.t), X, Y, 0, big, plu(c0.ns.length, 'note'), 'mid');
        gone(word);
      } else {
        word.children[1].textContent = c0.w;
        put(word, X, Y, 0, big, `in ${plu(c0.ns.length, 'note')}`, 'mid mw2');
      }
      // alternate strong and weak so the ring stays balanced
      const order = [];
      ring.forEach((r, i) => (i % 2 ? order.unshift(r) : order.push(r)));
      order.forEach((r, i) => {
        const a = -Math.PI / 2 + ((i + (n % 2 ? 0 : 0.5)) * 2 * Math.PI) / n,
          x = X + Math.cos(a) * rx,
          y = Y + Math.sin(a) * ry,
          k = Math.sqrt(r.c / mxc);
        put(
          EL.get(r.t),
          x,
          y,
          0,
          {
            d: Math.round((sm ? 10 : 12) + k * (sm ? 12 : 18)),
            f: Math.round((sm ? 13.5 : 15) + k * (sm ? 2.5 : 4)),
          },
          `${r.c} together`,
        );
        lines += line(
          X,
          Y - up(big.f),
          x,
          y - up((sm ? 13.5 : 15) + k * (sm ? 2.5 : 4)),
          (1.5 + k * 4).toFixed(1),
          (0.35 + k * 0.35).toFixed(2),
          `stroke:var(--c${hue(r.t)})`,
          r.t,
          0.05,
        );
      });
      EL.forEach((e, t) => {
        if (t !== c0.t && !on.has(t)) gone(e);
      });
    } else {
      gone(word);
      mx = Math.max(1, ...T.map((x) => x.ns.length));
      const T2 = T.filter((x) => x.ns.length > 1),
        S = (T2.length > 5 ? T2 : T).slice(0, sm ? 12 : 22),
        AT = lay(S),
        on = new Set(S.map((x) => x.t));
      S.forEach((x) => {
        const [a, b] = AT[x.t];
        put(EL.get(x.t), a, b, x.ns.length, {}, x.ns.length);
      });
      EL.forEach((e, t) => {
        if (!on.has(t)) gone(e);
      });
      const E = ties(S),
        km = Math.max(0.01, ...E.map((e) => e.k));
      E.forEach((e) => {
        const a = AT[e.a],
          b = AT[e.b];
        const h = (t) => up(size(by.get(t).ns.length).f);
        lines += line(
          a[0],
          a[1] - h(e.a),
          b[0],
          b[1] - h(e.b),
          (1.2 + (e.k / km) * 2.6).toFixed(1),
          (0.28 + (e.k / km) * 0.27).toFixed(2),
          '',
          e.a + '\u0001' + e.b,
        );
      });
    }
    $('mn').classList.toggle('in', !!c0);
    clearTimeout(lt);
    if (first || calm.matches) {
      svg.innerHTML = lines;
      svg.classList.remove('sw');
    } else {
      svg.classList.add('sw');
      lt = setTimeout(() => {
        svg.innerHTML = lines;
        svg.classList.remove('sw');
      }, 300);
    }
    first = false;
    crumbs();
    $('mnone') && $('mnone').remove();
    if (!T.length)
      $('mn').insertAdjacentHTML(
        'beforeend',
        '<p id="mnone">No topics here yet. Add tags to your notes and they show up on this map.</p>',
      );
  };
  const filt = () => {
    Lf = L0.filter((n) => (!mkf || inTag(n, mkf)) && (!myf || yrOf(n) === myf));
    I = insight(Lf);
    if (
      (msel && msel[0] === 't' && !I.tags.some((x) => x.t === msel.slice(2))) ||
      (msel && msel[0] === 'w' && !I.T.some((o) => o.s === msel.slice(2)))
    ) {
      msel = null;
      mtrail = [];
    }
    bars();
    mp = { I, near: (x) => near(x, I.tags), wake: place, box };
    place();
    mside();
  };
  $('mks').onclick = (e) => {
    const b = e.target.closest('[data-mk]');
    if (b) {
      mkf = b.dataset.mk;
      const x = $('mks').scrollLeft;
      filt();
      $('mks').scrollLeft = x;
    }
  };
  $('mys').onclick = (e) => {
    const b = e.target.closest('[data-my]');
    if (b) {
      myf = myf === +b.dataset.my ? 0 : +b.dataset.my;
      filt();
    }
  };
  // Pointing at a topic lights up its own ties
  const hi = (e) => {
    const b = e.target.closest('.mt[data-k]'),
      t = b && !$('mn').classList.contains('in') && b.dataset.k.slice(2);
    $('ml').classList.toggle('hi', !!t);
    $('ml')
      .querySelectorAll('path')
      .forEach((p) => p.classList.toggle('on', !!t && p.dataset.e.split('\u0001').includes(t)));
  };
  $('mn').onpointerover = (e) => {
    if (e.pointerType === 'mouse') hi(e);
  };
  $('mn').onpointerleave = () => hi({ target: box });
  $('mn').onfocusin = hi;
  $('mn').onfocusout = () => hi({ target: box });
  if (msel && msel[0] === 'p') msel = null;
  filt();
}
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
    } else if (['t', 'w', 'p'].includes(a)) {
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
    mp.wake();
    if (innerWidth <= 820 && b.closest('#ms') && a !== 'p')
      scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  },
  true,
);
