/* The map as a graph you can move: notes, tags and kinds are points, and lines join what belongs together.
   Drawn on a canvas. The points push each other away, the lines pull, and everything settles by itself. */
const MM = [
  ['notes', 'All notes'],
  ['tags', 'Tags'],
  ['kinds', 'Kinds'],
];
let mmode = ls('leaves-mapmode');
if (!MM.some((m) => m[0] === mmode)) mmode = 'notes';
// Places and the view are kept while the app is open, so nothing jumps when a note is saved
const GP = new Map(),
  GCAM = {};
const h32 = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};
// What is on the map: points with an id, lines between them
function graphOf(L, I, mode, word) {
  const V = new Map(),
    E = [],
    put = (id, o) => V.set(id, { id, ...o }).get(id),
    any = [...I.any.values()].sort((a, b) => b.ns.length - a.ns.length || (a.t < b.t ? -1 : 1)),
    tg = any.filter((x) => !kinds().includes(x.t)),
    kd = any.filter((x) => kinds().includes(x.t)),
    many = tg.filter((x) => x.ns.length > 1),
    T = many.length > 7 ? many : tg,
    mx = Math.max(1, ...tg.map((x) => x.ns.length)),
    hub = (x, k, m, r0, r1) => put('t:' + x.t, { k, l: x.t, c: x.ns.length, h: hue(x.t), r: r0 + Math.sqrt(x.ns.length / m) * r1 });
  if (mode === 'notes') {
    T.slice(0, 160).forEach((x) => hub(x, 't', mx, 3.6, 6.4));
    const S = [...L].sort((a, b) => b.at - a.at).slice(0, 1500),
      has = new Set(S);
    S.forEach((n) => {
      const g = [...new Set(tagsOf(n).filter((t) => !yr(t) && !isKind(t)).map(rootOf))].filter((t) => V.has('t:' + t)),
        a = tagsOf(n).find((t) => !yr(t));
      put('n:' + n.id, { k: 'n', l: name(n), n, h: g[0] ? hue(g[0]) : a ? hue(a) : -1, r: 2 + Math.min(1.6, joined(n).length * 0.4) });
      g.forEach((t) => E.push({ a: 'n:' + n.id, b: 't:' + t, w: 0, k: 'nt' }));
    });
    S.forEach((n) => joined(n).forEach((o) => has.has(o) && n.id < o.id && E.push({ a: 'n:' + n.id, b: 'n:' + o.id, w: 1, k: 'nn' })));
  } else if (mode === 'tags') {
    const S = T.slice(0, 90),
      P = [];
    S.forEach((x) => hub(x, 't', mx, 3.6, 7.4));
    S.forEach((x, i) =>
      S.slice(i + 1).forEach((y) => {
        const c = together(x, y);
        if (c > (L.length > 60 ? 1 : 0)) P.push({ a: 't:' + x.t, b: 't:' + y.t, c, s: c / Math.sqrt(x.ns.length * y.ns.length) });
      }),
    );
    // Only the closest ties of each tag. All of them would be a knot.
    const deg = new Map(),
      d = (t) => deg.get(t) || 0;
    P.sort((p, q) => q.s - p.s || q.c - p.c).forEach((p) => {
      if (Math.min(d(p.a), d(p.b)) > 2 || Math.max(d(p.a), d(p.b)) > 7) return;
      deg.set(p.a, d(p.a) + 1);
      deg.set(p.b, d(p.b) + 1);
      E.push({ ...p, w: 0.35 + p.s, k: 'tt' });
    });
  } else {
    const km = Math.max(1, ...kd.map((x) => x.ns.length));
    kd.forEach((x) => hub(x, 'k', km, 8, 8));
    // Each kind with the tags it's most about, and each tag with the kind it leans to
    const Y = T.slice(0, 60),
      ln = new Map(),
      tie = (x, y) => {
        const c = together(x, y);
        if (c) ln.set(x.t + ' ' + y.t, { a: 't:' + x.t, b: 't:' + y.t, c, w: 0.25 + Math.min(0.75, (c / x.ns.length) * 1.6), k: 'kt', y });
      };
    kd.forEach((x) =>
      Y.map((y) => [y, together(x, y)])
        .filter((o) => o[1])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .forEach((o) => tie(x, o[0])),
    );
    Y.forEach((y) => {
      const b = kd.map((x) => [x, together(x, y)]).filter((o) => o[1] > 1);
      if (b.length) tie(b.sort((p, q) => q[1] / Math.sqrt(q[0].ns.length) - p[1] / Math.sqrt(p[0].ns.length))[0][0], y);
    });
    [...ln.values()].forEach((e) => {
      V.has(e.b) || hub(e.y, 't', mx, 3, 4.5);
      E.push(e);
    });
  }
  if (word) {
    // A word you keep mentioning joins the map while you look at it
    put('w:' + word.s, { k: 'w', l: word.w, c: word.ns.length, h: -1, r: 8 });
    if (mode === 'notes') word.ns.forEach((n) => V.has('n:' + n.id) && E.push({ a: 'w:' + word.s, b: 'n:' + n.id, w: 1, k: 'w' }));
    else
      any.forEach((x) => {
        const c = V.has('t:' + x.t) && x.ns.filter((n) => word.ns.includes(n)).length;
        if (c) E.push({ a: 'w:' + word.s, b: 't:' + x.t, c, w: 0.6, k: 'w' });
      });
  }
  return { V, E };
}
// One step of the movement. Far points are taken together in boxes, so thousands stay quick.
function graphStep(P, E, al) {
  const n = P.length;
  if (!n) return;
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of P) {
    if (p.x < x0) x0 = p.x;
    if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.y > y1) y1 = p.y;
  }
  const root = { x: x0, y: y0, s: Math.max(x1 - x0, y1 - y0, 1) + 1, q: 0, cx: 0, cy: 0, p: null, c: null };
  const ins = (b, p, d) => {
    for (;;) {
      const q = b.q + p.q;
      b.cx = (b.cx * b.q + p.x * p.q) / q;
      b.cy = (b.cy * b.q + p.y * p.q) / q;
      b.q = q;
      if (!b.c && !b.p) {
        b.p = [p];
        return;
      }
      if (!b.c) {
        if (d > 18) {
          b.p.push(p);
          return;
        }
        b.c = [null, null, null, null];
        const o = b.p;
        b.p = null;
        for (const z of o) ins(kid(b, z), z, d + 1);
      }
      b = kid(b, p);
      d++;
    }
  };
  const kid = (b, p) => {
    const h = b.s / 2,
      i = (p.x >= b.x + h ? 1 : 0) + (p.y >= b.y + h ? 2 : 0);
    return b.c[i] || (b.c[i] = { x: b.x + (i & 1 ? h : 0), y: b.y + (i & 2 ? h : 0), s: h, q: 0, cx: 0, cy: 0, p: null, c: null });
  };
  for (const p of P) ins(root, p, 0);
  const st = [];
  for (const p of P) {
    st.push(root);
    while (st.length) {
      const b = st.pop(),
        dx = p.x - b.cx,
        dy = p.y - b.cy,
        d2 = dx * dx + dy * dy;
      if (b.c && b.s * b.s > d2 * 0.8) {
        for (const c of b.c) c && st.push(c);
        continue;
      }
      if (b.p) {
        for (const o of b.p) {
          if (o === p) continue;
          let ex = p.x - o.x,
            ey = p.y - o.y,
            e2 = ex * ex + ey * ey;
          if (e2 < 1) {
            ex = p.j - 0.5;
            ey = o.j - 0.5;
            e2 = 1;
          }
          const f = (o.q * al) / Math.max(e2, 30);
          p.vx += ex * f;
          p.vy += ey * f;
          // No two points on top of each other
          const m = p.r + o.r + p.pad + o.pad;
          if (e2 < m * m) {
            const e = Math.sqrt(e2),
              g = ((m - e) / e) * 0.24;
            p.vx += ex * g;
            p.vy += ey * g;
          }
        }
      } else if (d2 > 0 && d2 < 1.4e6) {
        const f = (b.q * al) / Math.max(d2, 30);
        p.vx += dx * f;
        p.vy += dy * f;
      }
    }
    p.vx -= p.x * 0.024 * al * p.g * p.pl;
    p.vy -= p.y * 0.024 * al * p.fy8 * p.g * p.pl;
  }
  for (const e of E) {
    const a = e.A,
      b = e.B,
      dx = b.x + b.vx - a.x - a.vx,
      dy = b.y + b.vy - a.y - a.vy,
      d = Math.hypot(dx, dy) || 1,
      f = ((d - e.len) / d) * al * e.str,
      t = a.deg / (a.deg + b.deg);
    b.vx -= dx * f * t;
    b.vy -= dy * f * t;
    a.vx += dx * f * (1 - t);
    a.vy += dy * f * (1 - t);
  }
  for (const p of P) {
    if (p.fix) {
      p.vx = p.vy = 0;
      continue;
    }
    p.vx *= 0.62;
    p.vy *= 0.62;
    const v = Math.hypot(p.vx, p.vy),
      k = v > 60 ? 60 / v : 1;
    p.x += p.vx * k;
    p.y += p.vy * k;
  }
}
function map(L0) {
  const v = $('v');
  v.innerHTML = `<div class="mg"><section class="mapw"><div class="mbar"><div class="seg mms" role="group" aria-label="What the map shows">${MM.map(([k, l]) => `<button data-mm="${k}" aria-pressed="${k === mmode}">${l}</button>`).join('')}</div><div class="mks" id="mks" role="group" aria-label="Show only one kind"></div></div><div id="mapbox"><canvas id="gc" tabindex="0" role="img"></canvas><p id="mnone" hidden></p><div class="mlg" id="mlg" aria-hidden="true"></div><div class="mzb"><button data-mz="in" aria-label="Closer" title="Closer"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button data-mz="out" aria-label="Further away" title="Further away"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button data-mz="fit" aria-label="Show all of it and arrange it again" title="Show all of it">${ico('full')}</button></div><div id="mcard" hidden></div></div><div class="mys" id="mys" role="group" aria-label="Show only one year"></div></section><aside id="ms" aria-live="polite"></aside></div>`;
  if (mkf && !L0.some((n) => inTag(n, mkf))) mkf = '';
  if (myf && !L0.some((n) => yrOf(n) === myf)) myf = 0;
  const box = $('mapbox'),
    cv = $('gc'),
    c = cv.getContext('2d'),
    me = { raf: 0 };
  sim = me;
  let W = box.clientWidth,
    H = box.clientHeight,
    I,
    G = { V: new Map(), E: [] },
    P = [],
    al = 0,
    dim = 0,
    hot = null,
    live = 0,
    pre = 0,
    C = {},
    old = [];
  const sm = () => W < 620,
    cam = () => GCAM[mmode] || (GCAM[mmode] = { x: 0, y: 0, z: 1, auto: true, to: null }),
    bars = () => {
      const ky = L0.filter((n) => !myf || yrOf(n) === myf),
        yk = L0.filter((n) => !mkf || inTag(n, mkf)),
        kc = kinds()
          .map((k) => [k, ky.filter((n) => inTag(n, k)).length])
          .filter((x) => x[1] || x[0] === mkf),
        K = $('mks');
      K.hidden = kc.length < 2 || mmode === 'kinds';
      K.innerHTML =
        `<button data-mk="" aria-pressed="${!mkf}">Every kind</button>` +
        kc
          .map(([k, c]) => `<button data-mk="${esc(k)}" aria-pressed="${mkf === k}">${esc(kindName(k))}<small>${c}</small></button>`)
          .join('');
      const ys = L0.map(yrOf),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys),
        Y = $('mys');
      Y.hidden = !L0.length || y0 === y1;
      if (Y.hidden) return;
      const S = [];
      for (let y = Math.max(y0, y1 - 14); y <= y1; y++) S.push([y, yk.filter((n) => yrOf(n) === y).length]);
      const m = Math.max(1, ...S.map((c) => c[1]));
      Y.innerHTML = S.map(
        ([y, c]) =>
          `<button data-my="${y}" aria-pressed="${myf === y}" ${c || myf === y ? '' : 'disabled'} aria-label="${y}, ${plu(c, 'note')}"><i style="height:${c ? Math.round(4 + (c / m) * 20) : 2}px"></i><span>${sm() ? "'" + String(y).slice(2) : y}</span></button>`,
      ).join('');
    };
  // The theme's colours, worked out by the browser so that the canvas can use them
  const probe = document.createElement('i');
  probe.hidden = true;
  box.append(probe);
  const paint = () => {
    const g = (x) => {
      probe.style.color = x;
      return getComputedStyle(probe).color;
    };
    C = { card: g('var(--card)'), ink: g('var(--ink)'), soft: g('var(--soft)'), line: g('var(--line)'), go: g('var(--go)'), h: [0, 1, 2, 3, 4, 5, 6].map((i) => g(`var(--c${i})`)) };
    C.d = [0, 1, 2, 3, 4, 5, 6].map((i) => g(`color-mix(in srgb, var(--c${i}) 72%, var(--ink))`));
    C.t = [0, 1, 2, 3, 4, 5, 6].map((i) => g(`color-mix(in srgb, var(--c${i}) 20%, var(--card))`));
    C.grid = g('color-mix(in srgb, var(--ink) 9%, var(--card))');
    C.edge = g('color-mix(in srgb, var(--ink) 34%, var(--card))');
  };
  const fam = getComputedStyle(document.body).fontFamily,
    hc = (p) => (p.h < 0 ? C.soft : C.h[p.h]);
  const size = () => {
    W = box.clientWidth;
    H = box.clientHeight;
    const d = Math.min(3, devicePixelRatio || 1);
    cv.width = W * d;
    cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  };
  const fitTo = (Q, mxz, now) => {
    if (!Q.length) return;
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const p of Q) {
      x0 = Math.min(x0, p.x - p.r);
      x1 = Math.max(x1, p.x + p.r);
      y0 = Math.min(y0, p.y - p.r);
      y1 = Math.max(y1, p.y + p.r);
    }
    const px = sm() ? 34 : 70,
      z = Math.max(0.08, Math.min(mxz, (W - px * 2) / (x1 - x0 || 1), (H - (sm() ? 70 : 100)) / (y1 - y0 || 1))),
      t = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 6 / z, z },
      k = cam();
    if (now) Object.assign(k, t, { to: null });
    else k.to = t;
  };
  const near8 = (id) => {
    const s = new Set([id]);
    for (const e of G.E) {
      if (e.a === id) s.add(e.b);
      if (e.b === id) s.add(e.a);
    }
    return s;
  };
  // What is lit up: the point you chose, or the one under the mouse
  let lit = null,
    litId = '';
  const light = () => {
    const pr = msel && msel[0] === 'p' && I.good[+msel.slice(2)],
      id = pr ? '' : (hot && hot.id) || (msel && G.V.has(msel) ? msel : '');
    litId = id;
    lit = pr && mmode === 'notes' ? new Set(['n:' + pr.a.id, 'n:' + pr.b.id]) : id ? near8(id) : null;
  };
  const draw8 = () => {
    const k = cam(),
      sx = (p) => (p.x - k.x) * k.z + W / 2,
      sy = (p) => (p.y - k.y) * k.z + H / 2,
      // Points grow a little slower than the space between them
      rz = Math.max(sm() ? 0.6 : 0.8, Math.min(2.4, Math.pow(k.z, 0.7) * (sm() ? 0.86 : 1))),
      rr = (p) => p.r * rz * p.s;
    c.clearRect(0, 0, W, H);
    // A quiet grid of dots that moves along
    let gs = 34 * k.z;
    while (gs < 24) gs *= 2;
    while (gs > 52) gs /= 2;
    c.fillStyle = C.grid;
    const ox = (((W / 2 - k.x * k.z) % gs) + gs) % gs,
      oy = (((H / 2 - k.y * k.z) % gs) + gs) % gs;
    for (let x = ox; x < W; x += gs) for (let y = oy; y < H; y += gs) c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
    const low = 1 - dim * 0.86,
      is = (id) => !lit || lit.has(id);
    c.lineCap = 'round';
    // Lines, the lit ones last
    for (const e of G.E) {
      const on = lit && (litId ? e.a === litId || e.b === litId : lit.has(e.a) && lit.has(e.b)),
        s = Math.min(e.A.s, e.B.s);
      if (on && dim > 0.3) continue;
      const base = e.k === 'nt' ? 0.42 : e.k === 'nn' ? 0.5 : 0.42 + e.w * 0.5;
      c.globalAlpha = base * s * (lit ? low * 0.8 : 1);
      c.strokeStyle = e.k === 'nt' ? hc(e.B) : C.edge;
      c.lineWidth = e.k === 'nt' ? 0.8 : e.k === 'nn' ? 0.8 : 0.8 + e.w * 1.2;
      c.beginPath();
      c.moveTo(sx(e.A), sy(e.A));
      c.lineTo(sx(e.B), sy(e.B));
      c.stroke();
    }
    const tagsOn = [];
    if (lit && dim > 0.3)
      for (const e of G.E) {
        if (!(litId ? e.a === litId || e.b === litId : lit.has(e.a) && lit.has(e.b))) continue;
        const o = e.a === litId ? e.B : e.A;
        c.globalAlpha = Math.min(1, dim * 1.1) * 0.9;
        c.strokeStyle = o.h < 0 || o.k === 'n' ? hc(e.a === litId ? e.A : e.B) : C.h[o.h];
        c.lineWidth = e.k === 'nt' ? 1.3 : 1.4 + e.w * 1.6;
        if (e.k === 'w') c.setLineDash([5, 5]);
        c.beginPath();
        c.moveTo(sx(e.A), sy(e.A));
        c.lineTo(sx(e.B), sy(e.B));
        c.stroke();
        c.setLineDash([]);
        if (e.c) tagsOn.push([(sx(e.A) + sx(e.B)) / 2, (sy(e.A) + sy(e.B)) / 2, e.c, Math.hypot(sx(e.A) - sx(e.B), sy(e.A) - sy(e.B)) - rr(e.A) - rr(e.B)]);
      }
    // How many notes the two have together, written on the line
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `500 12px ${fam}`;
    for (const [x, y, t, d] of tagsOn) {
      if (d < 40) continue;
      const w = c.measureText(t).width + 10;
      c.globalAlpha = dim;
      c.fillStyle = C.card;
      c.beginPath();
      c.roundRect(x - w / 2, y - 9, w, 18, 5);
      c.fill();
      c.fillStyle = C.soft;
      c.fillText(t, x, y + 0.5);
    }
    // Points
    for (const p of [...old, ...P]) {
      const x = sx(p),
        y = sy(p),
        r = rr(p);
      if (x < -60 || y < -60 || x > W + 60 || y > H + 60 || r < 0.2) continue;
      c.globalAlpha = is(p.id) ? 1 : low;
      if (p.k === 'n') {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fillStyle = p.h < 0 ? C.edge : C.h[p.h];
        c.fill();
        if (r > 3) {
          c.lineWidth = 1;
          c.strokeStyle = C.card;
          c.stroke();
        }
      } else {
        // The lines stop at the edge of a point, not under a see-through one
        c.beginPath();
        c.arc(x, y, r + (p.k === 't' ? 4.4 : 2.5), 0, 7);
        c.globalAlpha = 1;
        c.fillStyle = C.card;
        c.fill();
        c.globalAlpha = is(p.id) ? 1 : low;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fillStyle = p.k === 't' ? C.h[p.h] : p.k === 'k' ? C.t[p.h] : C.card;
        c.fill();
        c.lineWidth = p.k === 'k' ? 2 : 1;
        c.strokeStyle = p.k === 'w' ? C.ink : p.k === 'k' ? C.h[p.h] : C.d[p.h];
        if (p.k === 'w') c.setLineDash([4, 3.5]);
        c.stroke();
        c.setLineDash([]);
        if (p.k === 't') {
          // A fine ring around each tag
          c.globalAlpha *= 0.55;
          c.beginPath();
          c.arc(x, y, r + 3.2, 0, 7);
          c.lineWidth = 1;
          c.strokeStyle = C.h[p.h];
          c.stroke();
        } else if (p.k === 'k') {
          c.beginPath();
          c.arc(x, y, r * 0.36, 0, 7);
          c.fillStyle = C.h[p.h];
          c.fill();
        }
      }
      if (p.id === msel || p === hot) {
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(x, y, r + 6.5, 0, 7);
        c.lineWidth = 2;
        c.strokeStyle = p.id === msel ? C.go : C.soft;
        c.stroke();
      }
    }
    // Names: the biggest first, and none on top of another
    const R = [],
      Q = P.filter((p) => p.k !== 'n' || (lit && lit.has(p.id)) || k.z > 1.55).sort(
        (a, b) => (b === hot || b.id === msel) - (a === hot || a.id === msel) || (lit ? lit.has(b.id) - lit.has(a.id) : 0) || (a.k === 'n') - (b.k === 'n') || b.r - a.r,
      );
    c.lineJoin = 'round';
    c.textBaseline = 'top';
    const over = (b, me8) =>
      ((b[0] < 2 || b[2] > W - 2) && sx(me8) > 8 && sx(me8) < W - 8) ||
      R.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      D8.some((o) => o[4] !== me8 && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    // A name goes below its point, or beside or above it when something is in the way
    const D8 = P.filter((p) => p.k !== 'n' && p.s > 0.5 && (!lit || dim < 0.5 || lit.has(p.id))).map((p) => {
      const x = sx(p),
        y = sy(p),
        r = rr(p) + 2;
      return [x - r, y - r, x + r, y + r, p];
    });
    let nn = 0;
    for (const p of Q) {
      const x = sx(p),
        y = sy(p),
        g = rr(p) + (p.k === 't' ? 7 : 6);
      if (x < -40 || y < -30 || x > W + 40 || y > H + 20 || p.s < 0.5) continue;
      const note = p.k === 'n',
        on = p === hot || p.id === msel;
      if (note && !on && ++nn > 70) continue;
      const f = note ? (on ? 13.5 : 12) : Math.min(16, (sm() ? 11 : 11.5) + p.r * (p.k === 'k' ? 0.22 : 0.3));
      c.font = `${note ? (on ? 600 : 400) : 600} ${f.toFixed(1)}px ${fam}`;
      let t = p.l;
      const cap = on ? 44 : note ? 24 : 26;
      if (t.length > cap) t = t.slice(0, cap - 1).trimEnd() + '…';
      const cn = note || !p.c ? '' : ' ' + p.c,
        w0 = c.measureText(t).width,
        w = w0 + (cn ? c.measureText(cn).width * 0.9 : 0),
        S = [
          [x - w / 2, y + g],
          [x + g, y - f / 2 - 1],
          [x - g - w, y - f / 2 - 1],
          [x - w / 2, y - g - f - 2],
        ],
        bx = ([a, b]) => [a - 2, b - 1, a + w + 2, b + f + 2];
      // The side it was on last time comes first, so names don't hop about
      let i = [p.sd || 0, 0, 1, 2, 3].find((i) => !over(bx(S[i]), p));
      if (i === undefined) {
        if (!on) continue;
        i = 0;
      }
      p.sd = i;
      const [lx, ly] = S[i];
      R.push(bx(S[i]));
      c.globalAlpha = (is(p.id) ? 1 : low) * p.s;
      c.lineWidth = 4;
      c.strokeStyle = C.card;
      c.textAlign = 'left';
      c.strokeText(t, lx, ly);
      c.fillStyle = note && !on ? C.soft : C.ink;
      c.fillText(t, lx, ly);
      if (cn) {
        c.font = `400 ${(f * 0.9).toFixed(1)}px ${fam}`;
        c.strokeText(cn, lx + w0, ly + f * 0.07);
        c.fillStyle = C.soft;
        c.fillText(cn, lx + w0, ly + f * 0.07);
      }
      c.textAlign = 'center';
    }
    c.globalAlpha = 1;
  };
  const tick = () => {
    me.raf = 0;
    if (!cv.isConnected || sim !== me) return;
    if (pre) {
      const t = performance.now(),
        end = calm.matches ? 0.013 : 0.34;
      do {
        graphStep(P, G.E, al);
        al *= 0.972;
      } while (al > end && performance.now() - t < 9);
      if (al > end && t - pre < 1400) return run();
      pre = 0;
      if (cam().auto) fitTo(P, 1.9, true);
      if (calm.matches) {
        P.forEach((p) => (p.s = 1));
        old = [];
        al = 0;
      }
    }
    let more = live > 0;
    if (live > 0) {
      live--;
      paint();
    }
    if (al > 0.012) {
      graphStep(P, G.E, al);
      al *= drag && drag.p ? 0.995 : 0.972;
      more = true;
    }
    for (const p of P)
      if (p.s < 1) {
        p.s = Math.min(1, p.s + 0.07);
        more = true;
      }
    if (old.length) {
      old.forEach((p) => (p.s -= 0.12));
      old = old.filter((p) => p.s > 0.05);
      more = true;
    }
    const k = cam(),
      want = lit ? 1 : 0;
    if (Math.abs(want - dim) > 0.01) {
      dim += (want - dim) * 0.22;
      more = true;
    } else dim = want;
    if (k.auto && !k.to && al > 0.012) fitTo(P, 1.9);
    if (k.to) {
      k.x += (k.to.x - k.x) * 0.16;
      k.y += (k.to.y - k.y) * 0.16;
      k.z *= Math.pow(k.to.z / k.z, 0.16);
      if (Math.abs(k.to.x - k.x) * k.z + Math.abs(k.to.y - k.y) * k.z < 0.4 && Math.abs(k.to.z / k.z - 1) < 0.004) k.to = null;
      else if (k.auto && al > 0.012) k.to = null;
      more = true;
    }
    draw8();
    if (more) run();
  };
  const run = () => {
    if (!me.raf) me.raf = requestAnimationFrame(tick);
  };
  const card = () => {
    // On a phone the panel is below the map, so what you chose also shows here
    const e = $('mcard'),
      p = msel && G.V.get(msel);
    e.hidden = !p || innerWidth > 820;
    if (e.hidden) return;
    e.innerHTML = `<span><b dir="auto">${esc(p.l)}</b><small>${p.k === 'n' ? `${dmy(made(p.n), 1)}, ${plu(words(p.n), 'word')}` : plu(p.c, 'note')}</small></span>${p.k === 'n' ? `<button class="nw" data-n="${esc(p.n.id)}">Open</button>` : p.k === 'w' ? '' : `<button class="nw" data-k="open:${esc(p.l)}">See all</button>`}<button class="b" data-mz="more">More</button><button class="ic" data-k="home" aria-label="Close">${ico('cross')}</button>`;
  };
  // Builds the points and lines for this view, and keeps everything that was there in its place
  const build = (fresh) => {
    const w = msel && msel[0] === 'w' && I.T.find((o) => o.s === msel.slice(2)),
      g = graphOf(Lf, I, mmode, w || null),
      was = new Map(P.map((p) => [p.id, p]));
    let nw = 0;
    G = g;
    P = [...g.V.values()];
    for (const e of g.E) {
      e.A = g.V.get(e.a);
      e.B = g.V.get(e.b);
      e.A.deg = (e.A.deg || 0) + 1;
      e.B.deg = (e.B.deg || 0) + 1;
    }
    P.forEach((p, i) => {
      const o = was.get(p.id),
        at = GP.get(mmode + p.id) || o || GP.get('any' + p.id);
      p.deg = p.deg || 1;
      p.j = h32(p.id);
      p.vx = p.vy = 0;
      p.pad = p.k === 'n' ? 1.8 : mmode === 'notes' ? 9 : 17;
      p.q = p.k === 'n' ? 30 : mmode === 'notes' ? 420 + p.c * 9 : p.k === 'k' ? 2600 : 1150 + p.r * 40;
      p.pl = mmode === 'notes' ? 1 : 1.7;
      // A note without tags stays near the rest
      p.g = p.k === 'n' && !g.E.some((e) => e.A === p || e.B === p) ? 2.6 : 1;
      p.fy8 = Math.max(0.7, Math.min(2.2, W / H));
      p.s = o ? o.s : GP.has(mmode + p.id) ? 1 : 0;
      if (at) {
        p.x = at.x;
        p.y = at.y;
        p.fix = GP.has(mmode + p.id) && at.fix;
      } else {
        nw++;
        // Round the middle, the biggest first, or beside something it belongs to
        const a = i * 2.39996,
          d = 26 * Math.sqrt(i + 1);
        p.x = Math.cos(a) * d + p.j * 8;
        p.y = Math.sin(a) * d + p.j * 5;
      }
    });
    P.forEach((p) => {
      if (p.k !== 'n' || GP.has(mmode + p.id) || was.has(p.id)) return;
      const M = g.E.filter((e) => e.k === 'nt' && e.A === p).map((e) => e.B);
      if (M.length) {
        p.x = M.reduce((s, m) => s + m.x, 0) / M.length + Math.cos(p.j * 40) * 30;
        p.y = M.reduce((s, m) => s + m.y, 0) / M.length + Math.sin(p.j * 40) * 30;
      }
    });
    for (const e of g.E) {
      e.len = e.A.r + e.B.r + { nt: 20 + e.A.j * 16, nn: 44, tt: 96 - Math.min(44, e.w * 44), kt: 74, w: mmode === 'notes' ? 60 : 90 }[e.k];
      e.str = (e.k === 'nn' ? 0.12 : e.k === 'tt' ? 0.5 + e.w * 0.5 : 0.9) / Math.min(e.A.deg, e.B.deg) + (e.k === 'nn' ? 0 : 0.02);
    }
    old = [...was.values()].filter((p) => !g.V.has(p.id) && p.s > 0.1).slice(0, 400);
    if (nw || fresh) {
      al = Math.max(al, nw > P.length * 0.3 ? 1 : 0.32);
      // The first rough arranging happens before anything shows, a little in each frame so the page never stands still
      pre = nw > P.length * 0.5 ? performance.now() : 0;
      if (cam().auto && !pre) fitTo(P, 1.9);
    } else pre = 0;
    if (calm.matches && !pre) {
      P.forEach((p) => (p.s = 1));
      old = [];
      const t = performance.now();
      while (al > 0.013 && performance.now() - t < 500) {
        graphStep(P, G.E, al);
        al *= 0.95;
      }
      al = 0;
      if (cam().auto) fitTo(P, 1.9, true);
    }
    const none = $('mnone');
    none.hidden = P.length > 0;
    none.textContent = mmode === 'kinds' ? 'No kinds here yet. Give a note a kind and it shows up on this map.' : mmode === 'tags' ? 'No tags here yet. Add tags to your notes and they show up on this map.' : 'No notes here yet.';
    $('mlg').innerHTML = (mmode === 'notes' ? '<span><i class="n"></i>Note</span><span><i class="t"></i>Tag</span>' : mmode === 'kinds' ? '<span><i class="k"></i>Kind</span><span><i class="t"></i>Tag</span>' : '') + (mmode === 'notes' && Lf.length > 1500 ? '<span>The 1,500 latest notes</span>' : '');
    cv.setAttribute('aria-label', `Map of ${plu(P.length, 'point')}. Arrow keys move it, plus and minus change the size. The panel beside it lists the same things.`);
    cv.graph = { P, E: G.E, cam };
  };
  const keep = () =>
    P.forEach((p) => {
      const o = { x: p.x, y: p.y, fix: p.fix };
      GP.set(mmode + p.id, o);
      if (p.k !== 'n') GP.set('any' + p.id, o);
    });
  let Lf = L0;
  const filt = (fresh, ready) => {
    Lf = L0.filter((n) => (!mkf || inTag(n, mkf)) && (!myf || yrOf(n) === myf));
    I = ready || insight(Lf);
    if (
      (msel && msel[0] === 't' && !I.any.has(msel.slice(2))) ||
      (msel && msel[0] === 'n' && !Lf.some((n) => 'n:' + n.id === msel)) ||
      (msel && msel[0] === 'w' && !I.T.some((o) => o.s === msel.slice(2)))
    ) {
      msel = null;
      mtrail = [];
    }
    bars();
    mp = { I, near: (x) => nearT(x, I.tags), wake, box };
    build(fresh);
    light();
    card();
    mside();
    run();
  };
  const nearT = (x, tags) =>
    tags
      .filter((y) => y.t !== x.t)
      .map((y) => ({ t: y.t, ns: y.ns, c: together(x, y) }))
      .filter((y) => y.c)
      .map((y) => ({ ...y, k: y.c / Math.sqrt(x.ns.length * y.ns.length) }))
      .sort((a, b) => b.c * b.k - a.c * a.k);
  // Something was chosen. From the panel, the map also goes there.
  const wake = (go8) => {
    if (sim !== me) return;
    if (msel && msel[0] === 'n' && mmode !== 'notes') return mode('notes');
    if ((msel && msel[0] === 'w') || P.some((p) => p.k === 'w')) {
      keep();
      build(true);
    }
    hot = null;
    light();
    card();
    if (go8 && lit) {
      cam().auto = false;
      fitTo(
        P.filter((p) => lit.has(p.id)),
        1.5,
        calm.matches,
      );
    } else if (go8 && !msel) {
      cam().auto = true;
      fitTo(P, 1.9, calm.matches);
    }
    run();
  };
  const mode = (m) => {
    keep();
    mmode = m;
    ls('leaves-mapmode', m);
    if (m === 'kinds') mkf = '';
    v.querySelectorAll('[data-mm]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mm === m));
    pill(v.querySelector('.mms'), v.querySelector('.mms [aria-pressed=true]'), 'mms');
    hot = null;
    al = 0;
    filt(true);
    if (msel && G.V.has(msel)) wake(true);
  };
  const pick8 = (id) => {
    msel = id;
    if (id) {
      const j = mtrail.indexOf(id);
      j < 0 ? mtrail.push(id) : (mtrail.length = j + 1);
    } else mtrail = [];
    mside();
    wake();
  };
  const zoom = (f, x = W / 2, y = H / 2) => {
    const k = cam(),
      z = Math.max(0.08, Math.min(6, k.z * f));
    k.auto = false;
    k.to = null;
    // What is under the finger stays under it
    k.x += (x - W / 2) * (1 / k.z - 1 / z);
    k.y += (y - H / 2) * (1 / k.z - 1 / z);
    k.z = z;
    run();
  };
  const glide = (f) => {
    const k = cam();
    k.auto = false;
    k.to = { x: k.x, y: k.y, z: Math.max(0.08, Math.min(6, (k.to ? k.to.z : k.z) * f)) };
    if (calm.matches) Object.assign(k, k.to, { to: null });
    run();
  };
  const hit = (x, y, touch) => {
    const k = cam(),
      rz = Math.max(sm() ? 0.6 : 0.8, Math.min(2.4, Math.pow(k.z, 0.7) * (sm() ? 0.86 : 1)));
    let b = null,
      bd = Infinity;
    for (const p of P) {
      const d = Math.hypot((p.x - k.x) * k.z + W / 2 - x, (p.y - k.y) * k.z + H / 2 - y) - p.r * rz;
      if (d < (touch ? 14 : 6) && d < bd) {
        bd = d;
        b = p;
      }
    }
    return b;
  };
  const F = new Map();
  let drag = null,
    last = { t: 0, id: '' };
  const at8 = (e) => {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  cv.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (x) {}
    const [x, y] = at8(e);
    F.set(e.pointerId, [x, y]);
    cam().to = null;
    if (F.size === 1) {
      const p = hit(x, y, e.pointerType !== 'mouse');
      drag = { p, x, y, mv: false, t: performance.now() };
    } else if (drag) {
      // A second finger: now it's a pinch
      if (drag.p) drag.p.fix = drag.was;
      drag = { pinch: true, mv: true };
    }
    cv.classList.add('gr');
  });
  cv.addEventListener('pointermove', (e) => {
    const [x, y] = at8(e),
      o = F.get(e.pointerId),
      k = cam();
    if (!o) {
      if (e.pointerType !== 'mouse') return;
      const p = hit(x, y);
      if (p !== hot) {
        hot = p;
        cv.style.cursor = p ? 'pointer' : '';
        light();
        run();
      }
      return;
    }
    if (F.size > 1) {
      const z = [...F].find((f) => f[0] !== e.pointerId)[1],
        d0 = Math.hypot(o[0] - z[0], o[1] - z[1]) || 1,
        d1 = Math.hypot(x - z[0], y - z[1]) || 1;
      k.auto = false;
      k.x -= (x - o[0]) / 2 / k.z;
      k.y -= (y - o[1]) / 2 / k.z;
      zoom(d1 / d0, (x + z[0]) / 2, (y + z[1]) / 2);
      F.set(e.pointerId, [x, y]);
      return;
    }
    if (drag && !drag.mv && Math.hypot(x - drag.x, y - drag.y) > 5) {
      drag.mv = true;
      if (drag.p) drag.was = drag.p.fix;
    }
    if (drag && drag.mv && !drag.pinch) {
      k.auto = false;
      if (drag.p) {
        // The point follows, and what hangs on it comes along
        drag.p.fix = true;
        drag.p.x = (x - W / 2) / k.z + k.x;
        drag.p.y = (y - H / 2) / k.z + k.y;
        al = Math.max(al, calm.matches ? 0 : 0.22);
      } else {
        k.x -= (x - o[0]) / k.z;
        k.y -= (y - o[1]) / k.z;
      }
      run();
    }
    F.set(e.pointerId, [x, y]);
  });
  const up8 = (e) => {
    if (!F.delete(e.pointerId)) return;
    cv.classList.remove('gr');
    if (F.size) return;
    const d = drag;
    drag = null;
    if (!d || e.type === 'pointercancel') return;
    if (d.mv) {
      keep();
      run();
      return;
    }
    if (d.pinch) return;
    const id = d.p ? d.p.id : '',
      now = performance.now(),
      two = now - last.t < 340 && last.id === id;
    last = { t: two ? 0 : now, id };
    if (two && d.p) {
      if (d.p.k === 'n') open(d.p.n, false);
      else if (d.p.k !== 'w') {
        tag = d.p.l;
        gf = null;
        go('index');
      }
      return;
    }
    if (two) return zoom(1.7, d.x, d.y);
    if (id !== (msel || '')) pick8(id || null);
  };
  cv.addEventListener('pointerup', up8);
  cv.addEventListener('pointercancel', up8);
  cv.addEventListener('pointerleave', () => {
    if (hot) {
      hot = null;
      light();
      run();
    }
  });
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const [x, y] = at8(e);
      zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaMode ? e.deltaY * 20 : e.deltaY)) * (e.ctrlKey ? 0.012 : 0.0045)), x, y);
    },
    { passive: false },
  );
  cv.addEventListener('keydown', (e) => {
    const k = cam(),
      s = 60 / k.z,
      m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (m) {
      k.auto = false;
      k.x += m[0];
      k.y += m[1];
      run();
    } else if (e.key === '+' || e.key === '=') glide(1.4);
    else if (e.key === '-') glide(1 / 1.4);
    else if (e.key === 'Escape' && msel) pick8(null);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mz]');
    if (!b) return;
    e.stopPropagation();
    const z = b.dataset.mz;
    if (z === 'more') $('ms').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    else if (z === 'fit') {
      P.forEach((p) => (p.fix = false));
      cam().auto = true;
      al = calm.matches ? 0 : 0.5;
      fitTo(P, 1.9, calm.matches);
      run();
      setTimeout(keep, 1500);
    } else glide(z === 'in' ? 1.5 : 1 / 1.5);
  });
  v.querySelector('.mbar').onclick = (e) => {
    const m = e.target.closest('[data-mm]'),
      b = e.target.closest('[data-mk]');
    if (m && m.dataset.mm !== mmode) mode(m.dataset.mm);
    if (b) {
      mkf = b.dataset.mk;
      const x = $('mks').scrollLeft;
      keep();
      filt(true);
      $('mks').scrollLeft = x;
    }
  };
  $('mys').onclick = (e) => {
    const b = e.target.closest('[data-my]');
    if (b) {
      myf = myf === +b.dataset.my ? 0 : +b.dataset.my;
      keep();
      filt(true);
    }
  };
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      if (!cv.isConnected || (box.clientWidth === W && box.clientHeight === H)) return;
      size();
      if (cam().auto) fitTo(P, 1.9, true);
      run();
    }).observe(box);
  // New theme, new colours
  const mo = new MutationObserver(() => {
    if (!cv.isConnected) return mo.disconnect();
    live = 45;
    run();
  });
  mo.observe(document.documentElement, { attributes: true });
  me.keep = keep;
  if (msel && msel[0] === 'p') msel = null;
  size();
  paint();
  const first = (ready) => {
    filt(false, ready);
    size();
    bars();
  };
  // The first time, the words of all notes have to be read. The page shows at once and the reading goes in small pieces.
  if (GP.size || L0.every((n) => n._sb === n.b && n._st === n.t)) first();
  else {
    bars();
    let i = 0;
    const read = () => {
      if (sim !== me || !cv.isConnected) return;
      const t = performance.now();
      while (i < L0.length && performance.now() - t < 9) said8(L0[i++]);
      if (i < L0.length) return requestAnimationFrame(read);
      const L = L0.filter((n) => (!mkf || inTag(n, mkf)) && (!myf || yrOf(n) === myf)),
        next = (f) => requestAnimationFrame(() => sim === me && cv.isConnected && f());
      next(() => {
        const T = terms(L);
        next(() => {
          const J = insight(L, T);
          next(() => first(J));
        });
      });
    };
    requestAnimationFrame(read);
  }
  pill(v.querySelector('.mms'), v.querySelector('.mms [aria-pressed=true]'), 'mms');
}
