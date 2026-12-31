/* Search that forgives: accents, Arabic and Kurdish letter variants, and small typing mistakes */
const FOLDL = {
    ك: 'ک',
    ي: 'ی',
    ى: 'ی',
    ې: 'ی',
    ێ: 'ی',
    ة: 'ه',
    ە: 'ه',
    ۆ: 'و',
    ۇ: 'و',
    ڕ: 'ر',
    ڵ: 'ل',
    ڤ: 'ف',
    ٱ: 'ا',
    ß: 'ss',
    ø: 'o',
    ł: 'l',
    đ: 'd',
    ı: 'i',
    '’': "'",
  },
  norm8 = (s) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\p{M}\u0640\u200b-\u200f]/gu, '')
      .replace(/[كيىېێةەۆۇڕڵڤٱßøłđı’]/g, (c) => FOLDL[c]);
const nx8 = (n) => {
  const g = tagsOf(n).join(' ');
  if (n._xb !== n.b || n._xt !== n.t || n._xg !== g) {
    n._xb = n.b;
    n._xt = n.t;
    n._xg = g;
    n._x1 = norm8(n.t);
    n._x2 = norm8(
      n.t +
        ' ' +
        n.b +
        ' ' +
        tagsOf(n)
          .map((t) => '#' + t)
          .join(' '),
    );
  }
  return n._x2;
};
let fk = '',
  fy = 0,
  fixq = '',
  FXN = -1,
  FXV = null;
const FXC = new Map();
const near8 = (a, b, k) => {
  if (Math.abs(a.length - b.length) > k) return 9;
  let p = null,
    c = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const d = [i];
    let m = i;
    for (let j = 1; j <= b.length; j++) {
      d[j] = Math.min(c[j] + 1, d[j - 1] + 1, c[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[j] = Math.min(d[j], p[j - 2] + 1);
      if (d[j] < m) m = d[j];
    }
    if (m > k) return 9;
    p = c;
    c = d;
  }
  return c[b.length];
};
function guess8(w) {
  if (w.length < 4 || /^[#\d]/.test(w)) return '';
  if (FXN !== N.length) {
    FXN = N.length;
    FXC.clear();
    FXV = new Map();
    for (const n of N)
      for (const x of new Set(nx8(n).match(/[\p{L}\p{N}]{3,}/gu) || [])) FXV.set(x, (FXV.get(x) || 0) + 1);
  }
  if (FXC.has(w)) return FXC.get(w);
  const k = w.length > 7 ? 2 : 1;
  let b = '',
    bs = 9;
  for (const [x, c] of FXV) {
    if (Math.abs(x.length - w.length) > k) continue;
    const d = near8(w, x, k);
    if (d <= k) {
      const s = d - Math.min(0.9, c / 200) + (x[0] === w[0] ? 0 : 0.5);
      if (s < bs) {
        bs = s;
        b = x;
      }
    }
  }
  FXC.set(w, b);
  return b;
}
const terms8 = () => norm8(q).split(/\s+/).filter(Boolean),
  flt8 = (n) =>
    (!fy || new Date(made(n)).getFullYear() === fy) &&
    (!fk ||
      (fk === '@photo'
        ? !!n.img
        : fk === '@voice'
          ? !!n.audio
          : fk === '@list'
            ? /^\s*[-*] \[/m.test(n.b)
            : fk === '@lock'
              ? !!n.lk
              : inTag(n, fk)));
let TM = [];
// #story finds notes with that tag, or a tag inside it. While you're still typing, the start of a tag is enough.
const tagTerm = (w) => {
  const t = w.slice(1),
    all = new Set(N.flatMap((n) => tagsOf(n).flatMap(chain)).map(norm8));
  if (all.has(t)) return (n) => tagsOf(n).some((x) => holds(t, norm8(x)));
  if ([...all].some((x) => x.startsWith(t))) return (n) => tagsOf(n).some((x) => norm8(x).startsWith(t));
  return (n) => nx8(n).includes(w);
};
function seek8(P, ask = q) {
  let w = norm8(ask).replace(/(^|\s)tag:\s*#?(?=\S)/g, '$1#').split(/\s+/).filter(Boolean);
  const has = new Map(w.map((x) => [x, /^#./.test(x) ? tagTerm(x) : (n) => nx8(n).includes(x)]));
  let L = P.filter((n) => w.every((x) => has.get(x)(n)));
  fixq = '';
  if (!L.length && w.length) {
    const v = w.map((x) => (P.some(has.get(x)) ? x : guess8(x) || x));
    if (v.join() !== w.join()) {
      const M = P.filter((n) => v.every((x) => (has.get(x) || ((o) => nx8(o).includes(x)))(n)));
      if (M.length) {
        L = M;
        fixq = v.join(' ');
        w = v;
      }
    }
  }
  TM = w;
  if (w.length) {
    const s = (n) => (nx8(n), w.every((x) => n._x1.includes(x)) ? 2 : w.some((x) => n._x1.includes(x)) ? 1 : 0);
    return L.sort((a, b) => s(b) - s(a) || b.at - a.at);
  }
  return L.sort((a, b) => b.at - a.at);
}
const hits = () => seek8(N.filter((n) => (!tag || inTag(n, tag)) && flt8(n)));
const lit8 = (s) => {
  let o = '',
    i = 0;
  for (const m of s.matchAll(/[\p{L}\p{N}\p{M}\u200c'’_-]+/gu)) {
    const w = norm8(m[0]);
    if (TM.some((t) => w.includes(t.replace(/^#/, '')))) {
      o += esc(s.slice(i, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      i = m.index + m[0].length;
    }
  }
  return o + esc(s.slice(i));
};
// The lines around the first place where the words are
function hitline(n) {
  const s = n.b.replace(/\[\[|\]\]|[*`]|^\s*(#{1,4}|>|[-*])\s/gm, '');
  let at = -1;
  for (const m of s.matchAll(/[\p{L}\p{N}\p{M}\u200c'’_-]+/gu))
    if (TM.some((t) => norm8(m[0]).includes(t))) {
      at = m.index;
      break;
    }
  if (at < 0) return esc(s.slice(0, 170)).replace(/\n+/g, '<br>');
  let a = s.lastIndexOf('\n', at) + 1;
  if (at - a > 70) a = s.indexOf(' ', at - 60) + 1 || at;
  return (
    (a ? '… ' : '') +
    lit8(s.slice(a, a + 190).trim()).replace(/\n+/g, '<br>') +
    (a + 190 < s.length ? ' …' : '')
  );
}
function fltDraw(L) {
  const e = $('flt'),
    on = q || fk || fy,
    show =
      (view === 'notes' || view === 'index') &&
      (on || document.activeElement === $('q') || e.contains(document.activeElement));
  e.hidden = !show;
  if (!show) return;
  const have = new Set(N.flatMap((n) => tagsOf(n).map(rootOf))),
    ys = [...new Set(N.map((n) => new Date(made(n)).getFullYear()))].sort((a, b) => b - a),
    op = (v, l, s) =>
      `<option value="${esc(v)}" ${String(s) === String(v) ? 'selected' : ''}>${esc(l)}</option>`,
    nm = { 'story-idea': 'Story ideas', story: 'Stories', 'dream-log': 'Dreams', journal: 'Journal', poem: 'Poems', thought: 'Thoughts', letter: 'Letters', quote: 'Quotes' };
  e.innerHTML = `<select id="fks" aria-label="Kind" class="${fk ? 'on' : ''}">${op('', 'Any kind', fk)}<optgroup label="Kinds">${kinds().filter(
    (k) => have.has(rootOf(k)) && N.some((n) => inTag(n, k)),
  )
    .map((k) => op(k, nm[k] || kindName(k), fk))
    .join(
      '',
    )}</optgroup><optgroup label="What’s in them">${N.some((n) => n.img) ? op('@photo', 'With a photo', fk) : ''}${N.some((n) => n.audio) ? op('@voice', 'With a recording', fk) : ''}${op('@list', 'Tick lists', fk)}${N.some((n) => n.lk) ? op('@lock', 'Locked', fk) : ''}</optgroup></select><select id="fys" aria-label="Year" class="${fy ? 'on' : ''}">${op(0, 'Any year', fy)}${ys.map((y) => op(y, y, fy)).join('')}</select>${on ? `<span role="status">${L.length ? (fixq ? `No exact match. Showing <b dir="auto">${esc(fixq)}</b>, ` : '') + `${L.length} ${L.length === 1 ? 'note' : 'notes'}` : 'Nothing found'}</span><button class="b" id="fxc">Clear</button>` : ''}`;
}
$('flt').addEventListener('change', (e) => {
  if (e.target.id === 'fks') fk = e.target.value;
  else fy = +e.target.value;
  draw();
});
$('flt').addEventListener('click', (e) => {
  if (e.target.id === 'fxc') {
    fk = '';
    fy = 0;
    q = '';
    $('q').value = '';
    draw();
  }
});
$('q').addEventListener('focus', () => fltDraw(hits()));
$('q').addEventListener('blur', () =>
  setTimeout(() => {
    if (!q && !fk && !fy && !$('flt').contains(document.activeElement)) $('flt').hidden = true;
  }, 180),
);
let qt8 = 0;
$('q').oninput = () => {
  clearTimeout(qt8);
  qt8 = setTimeout(
    () => {
      q = $('q').value;
      draw();
    },
    N.length > 600 ? 110 : 0,
  );
};
// The same words light up inside an opened note
function lamp8() {
  if (!q || !TM.length || write) return;
  const w = document.createTreeWalker($('ep'), NodeFilter.SHOW_TEXT),
    T = [];
  while (w.nextNode()) T.push(w.currentNode);
  let f = null;
  for (const t of T) {
    const h = lit8(t.data);
    if (h.includes('<mark>')) {
      const s = document.createElement('span');
      s.innerHTML = h;
      t.replaceWith(s);
      f = f || s.querySelector('mark');
    }
  }
  return f;
}
/* Similar notes: rare words in common count most */
let SMN = -1,
  SMD = null;
const tok8 = (n) => {
  if (n._kb !== n.b) {
    n._kb = n.b;
    const m = new Map();
    for (const w of norm8(n.t + ' ' + n.b).match(/[\p{L}]{4,}/gu) || [])
      if (!STOP.has(w) && !DULL.has(w)) m.set(w, (m.get(w) || 0) + 1);
    n._kt = m;
  }
  return n._kt;
};
function alike(n, k = 4) {
  if (SMN !== N.length) {
    SMN = N.length;
    SMD = new Map();
    for (const o of N) for (const w of tok8(o).keys()) SMD.set(w, (SMD.get(w) || 0) + 1);
  }
  const idf = (w) => Math.log((N.length + 1) / ((SMD.get(w) || 0) + 1)),
    A = tok8(n);
  if (A.size < 3) return [];
  const wt = (m, w) => (1 + Math.log(m.get(w))) * idf(w),
    len = (m) => {
      let s = 0;
      for (const w of m.keys()) s += wt(m, w) ** 2;
      return Math.sqrt(s) || 1;
    },
    la = len(A),
    J = new Set(joined(n)),
    R = [];
  for (const o of N) {
    if (o === n || o.lk || J.has(o)) continue;
    const B = tok8(o);
    if (B.size < 3) continue;
    let s = 0;
    const c = [];
    const [S, G] = A.size < B.size ? [A, B] : [B, A];
    for (const w of S.keys())
      if (G.has(w) && SMD.get(w) < N.length * 0.2 + 2) {
        const v = wt(A, w) * wt(B, w);
        s += v;
        c.push([v, w]);
      }
    if (c.length < 2) continue;
    if (o._ln === undefined || o._lb !== o.b) {
      o._ln = len(B);
      o._lb = o.b;
    }
    s /= la * o._ln;
    if (s > 0.09)
      R.push({
        o,
        s,
        c: c
          .sort((a, b) => b[0] - a[0])
          .slice(0, 3)
          .map((x) => x[1]),
      });
  }
  return R.sort((a, b) => b.s - a.s).slice(0, k);
}
// The list found last stays on the page until a different one is ready, so the note never gets shorter for a moment
let sit = 0,
  sim8 = ['', ''];
function similar(n) {
  clearTimeout(sit);
  const e = $('el8');
  if (write || n.lk) {
    e.innerHTML = '';
    return;
  }
  if (sim8[0] !== n.id) sim8 = [n.id, ''];
  if (!e.firstChild) e.innerHTML = sim8[1];
  sit = setTimeout(() => {
    if (cur !== n || write) return;
    const L = alike(n),
      h = !L.length
        ? ''
        : '<h4>Similar notes</h4>' +
        L.map(
          ({ o, c }) =>
            `<button class="mr" data-n="${esc(o.id)}"><b dir="auto">${esc(name(o))}</b><small>${esc(c.slice(0, 2).join(', '))}</small></button>`,
        ).join('');
    if (h !== sim8[1]) e.innerHTML = h;
    sim8 = [n.id, h];
  }, 260);
}
// While nothing else is going on, every note's words are made ready, so the first search and the first open note don't wait
function warm8() {
  const L = [...N].sort((a, b) => b.at - a.at),
    idle = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 6 }), 50));
  let i = 0;
  const go = (d) => {
    while (i < L.length && d.timeRemaining() > 3) {
      const n = L[i++];
      if (n.lk) continue;
      nx8(n);
      tok8(n);
      words(n);
    }
    if (i < L.length) idle(go);
  };
  idle(go);
}
/* On this day */
function oldDay() {
  if (q || tag || fk || fy || ls('leaves-day') === 'off') return '';
  const d = new Date(),
    k = d.toDateString();
  if (ls('leaves-dayx') === k) return '';
  const Y = d.getFullYear(),
    ok = (n) => !n.lk && (n.b.trim().length > 20 || n.img) && !/^\s*[-*] \[/m.test(n.b),
    near = (n) => {
      const m = new Date(made(n));
      if (m.getFullYear() >= Y) return 99;
      return Math.abs(
        Math.round((new Date(Y, m.getMonth(), m.getDate()) - new Date(Y, d.getMonth(), d.getDate())) / D),
      );
    };
  let L = N.filter((n) => ok(n) && near(n) === 0),
    w = 'On this day';
  if (!L.length) {
    L = N.filter((n) => ok(n) && near(n) <= 3);
    w = 'Around this day';
  }
  if (!L.length) return '';
  L.sort((a, b) => made(b) - made(a));
  const n = L[(Math.floor(d / D) + dayi) % L.length],
    y = new Date(made(n)).getFullYear();
  return `<section class="otd" aria-label="${w}"><button class="otb" data-n="${esc(n.id)}">${n.img ? `<img${phn(n)} src="${esc(small(n))}" alt="">` : ''}<span><small>${w} in ${y}</small>${n.t ? `<b dir="auto">${esc(n.t)}</b>` : ''}<span dir="auto">${esc(snip(n) || name(n))}</span></span></button><span class="otx">${L.length > 1 ? '<button class="ic" data-a="daynext" aria-label="Another one" title="Another one">' + XI.next + '</button>' : ''}<button class="ic" data-a="dayoff" aria-label="Hide for today" title="Hide for today">${ico('cross')}</button></span></section>`;
}
let dayi = 0;
Object.assign(A, {
  daynext: () => {
    dayi++;
    draw();
  },
  dayoff: () => {
    ls('leaves-dayx', new Date().toDateString());
    draw();
    toast('Hidden until tomorrow. You can turn it off in Appearance.');
  },
});
$('look').addEventListener('change', (e) => {
  if (e.target.id === 'ldy') {
    ls('leaves-day', e.target.checked ? null : 'off');
    ls('leaves-dayx', null);
    draw();
  }
});
