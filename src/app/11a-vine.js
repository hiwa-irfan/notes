/* The Vine theme: a thin stem between the notes, and each note hangs from it by a leaf in the colour of its tag.
   Only a drawing. It never takes a tap, and nothing depends on it. */
const vineOn = () => !!Look.now().vine,
  // The same small differences every time, so nothing moves when the page is drawn again
  vary8 = (k) => {
    const x = Math.sin(k * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
  },
  vcurve = (a, b, c, d, n = 8) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        u = 1 - t;
      return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
    }),
  // A line that gets thicker or thinner along the way
  vstem = (P, w) => {
    const L = [],
      R = [],
      n = P.length - 1;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(n, i + 1)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        k = w(i / (n || 1)) / 2 / (Math.hypot(dx, dy) || 1);
      L.push([p[0] - dy * k, p[1] + dx * k]);
      R.unshift([p[0] + dy * k, p[1] - dx * k]);
    });
    return `<path fill="var(--bark)" d="M${L.concat(R)
      .map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1))
      .join('L')}Z"/>`;
  },
  vleaf = (x, y, deg, s, c, o) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${Math.round(deg)})scale(${s})"${o ? ` opacity="${o}"` : ''}><path fill="${c}" d="M0 0C2.8-5 8.7-4.8 14 0C9.8 3.6 3.5 4 0 0Z"/><path class="rib" d="M1.4 0Q6.3-.5 11.2 0"/></g>`,
  leafCol = (n) => {
    const g = n && !n.lk ? tagsOf(n).filter((t) => !yr(t)) : [],
      t = g.find((t) => !isKind(t)) || g[0];
    return t ? `var(--c${hue(t)})` : 'var(--bark)';
  };
let vineNew = true;
// Long pages are drawn in pieces, so the browser only paints the ones you can see.
// A piece that stays the same is left alone: putting it there again would make it blink.
function vineIn(el, bits) {
  const B = 2400,
    w = el.clientWidth,
    h = el.offsetHeight,
    m = new Map(),
    old = new Map([...el.querySelectorAll(':scope>.vine')].map((x) => [+x.dataset.k, x]));
  for (const [y, s, top] of bits) {
    const k = Math.max(0, Math.floor(y / B));
    m.has(k) || m.set(k, ['', '']);
    m.get(k)[top ? 1 : 0] += s;
  }
  for (const [k, s] of m) {
    // The last piece ends with the page
    const H = Math.max(1, Math.min(B, h - k * B)),
      z = s.join(''),
      o = old.get(k);
    old.delete(k);
    if (o && o.vz === z && o.vw === w && o.vh === H) continue;
    el.insertAdjacentHTML(
      'beforeend',
      `<svg class="vine" data-k="${k}" aria-hidden="true" viewBox="0 ${k * B} ${w} ${H}" style="top:${k * B}px;width:${w}px;height:${H}px">${z}</svg>`,
    );
    const x = el.lastElementChild;
    Object.assign(x, { vz: z, vw: w, vh: H });
    if (o) o.remove();
    // It only fades in once, when the app opens
    if (vineNew) an(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
  }
  old.forEach((x) => x.remove());
  vineNew = false;
}
// When a note slides to another place, its leaf goes along
function vineMove(id, k, o) {
  return [...document.querySelectorAll(`.vine [data-l="${CSS.escape(id)}"]`)].map((x) => an(x, k, o));
}
// The stem in pieces of the same length as the drawings
const stemBits = (X, y0, y1, w) => {
  const R = [];
  for (let a = y0; a < y1; ) {
    const b = Math.min(y1, (Math.floor(Math.max(0, a) / 2400) + 1) * 2400),
      P = [],
      f = (y) => w((y - y0) / (y1 - y0 || 1), y1 - y);
    for (let y = a; y < b; y += 10) P.push([X(y), y]);
    P.push([X(b), b]);
    R.push([a, vstem(P, (t) => f(a + (b - a) * t))]);
    a = b;
  }
  return R;
};
function vineWall(el) {
  const by = new Map(N.map((n) => [n.id, n])),
    C = [...el.children].filter((x) => x.tagName === 'DIV'),
    G = [],
    bits = [];
  for (let i = 0; i + 1 < C.length; i += 2) G.push([i, i + 1]);
  if (C.length % 2 && C.length > 1) G.push([C.length - 2, C.length - 1]);
  // It hangs from the card above, if there is one
  const p = el.previousElementSibling,
    y0 = p && p.offsetHeight > 60 && p.offsetWidth > el.offsetWidth * 0.7 ? -14 : 0;
  G.forEach(([a, b], gi) => {
    const own = C.length % 2 && gi === G.length - 1 ? [b] : [a, b],
      L = C[a].offsetLeft + C[a].offsetWidth,
      R = C[b].offsetLeft,
      X = (y) => (L + R) / 2 + Math.sin(y / 74 + gi * 2.1) * 3.8 + Math.sin(y / 31 + gi) * 1.2;
    let end = 0;
    own.forEach((k) =>
      [...C[k].children].forEach((e, j) => {
        const right = k === b,
          s = right ? 1 : -1,
          top = e.offsetTop,
          y = top + Math.min(27 + vary8(j + k * 9) * 14, e.offsetHeight / 2),
          f = Math.max(y0, y - 17),
          ex = right ? R : L,
          n = by.get(e.dataset.n),
          c = leafCol(n),
          q = (right ? 0 : 180) - s * (34 + vary8(j * 3 + k) * 16),
          l = e.querySelector('footer>b');
        end = Math.max(end, y);
        const g = `<g data-l="${esc(e.dataset.n)}">`;
        bits.push([y, g + vstem(vcurve([X(f), f], [X(f) + s, f + 9], [ex - s * 7, y + 1], [ex, y]), (t) => 1.6 - t * 0.6) + '</g>']);
        // One more leaf if the note is linked to others
        bits.push([y, g + vleaf(ex - s, y, q, 1, c) + (l ? vleaf(ex - s * 2, y + 1, (right ? 0 : 180) + s * 38, 0.75, c, 0.75) : '') + '</g>', 1]);
      }),
    );
    if (end) bits.push(...stemBits(X, y0, end + 16, (t, d) => Math.min(2.1 - t * 0.6, 0.5 + d / 18)));
  });
  vineIn(el, bits);
}
// In the timeline today is the growing tip, and the stem gets thicker the further back you go
function vineTime(el) {
  const A = [...el.querySelectorAll('.tl2')],
    by = new Map(N.map((n) => [n.id, n])),
    bits = [];
  if (!A.length) return;
  const ex = A[0].offsetParent.offsetLeft + A[0].offsetLeft,
    x0 = ex - (innerWidth > 820 ? 16 : 13),
    k = innerWidth > 820 ? 3 : 1.8,
    X = (y) => x0 + Math.sin(y / 74) * k + Math.sin(y / 31) * 0.8,
    at = (e) => e.offsetParent.offsetTop + e.offsetTop,
    y0 = at(A[0]) - 12;
  A.forEach((e, j) => {
    const y = at(e) + 23,
      f = y - 13,
      n = by.get(e.dataset.n),
      c = leafCol(n);
    const g = `<g data-l="${esc(e.dataset.n)}">`;
    bits.push([y, g + vstem(vcurve([X(f), f], [X(f) + 1, f + 8], [ex - 6, y + 1], [ex, y]), (t) => 1.6 - t * 0.6) + '</g>']);
    bits.push([y, g + vleaf(ex - 1, y, -30 - vary8(j) * 14, 1, c) + '</g>', 1]);
  });
  bits.push(...stemBits(X, y0, at(A[A.length - 1]) + A[A.length - 1].offsetHeight - 6, (t) => 1.7 + t * 2.8));
  bits.push([y0, vleaf(X(y0), y0 + 1, -58, 1, 'var(--c0)') + vleaf(X(y0), y0 + 2, -124, 0.8, 'var(--c0)', 0.8), 1]);
  vineIn(el, bits);
}
const vineLen = (el) => (el.classList.contains('tm') ? 1 : [...el.children].reduce((s, c) => s + c.childElementCount, 0)),
  vine = (el) => {
    if (!el || !el.isConnected) return;
    el.vn = vineLen(el);
    el.vh = el.offsetHeight;
    if (!vineOn()) el.querySelectorAll(':scope>.vine').forEach((x) => x.remove());
    else if (el.classList.contains('tm')) vineTime(el);
    else if (el.id !== 'w4') vineWall(el);
  },
  vineEye = new ResizeObserver((E) => {
    for (const e of E) {
      const t = e.target,
        s = t.offsetWidth + ' ' + t.offsetHeight;
      if (!t.isConnected) vineEye.unobserve(t);
      else if (t.vsz !== s) {
        // The first time only notes the size: it is drawn already
        const el = t.closest('.wall,.tm');
        // While a long page is still filling up, the vine grows with it
        if (t.vsz && vineLen(el) > el.vn * 1.5) vine(el);
        else if (t.vsz) vineSoon(el);
        t.vsz = s;
      }
    }
  });
// Called while a long page fills up: if you are near the end of the vine, it goes on at once
function vineNear(el) {
  if (!vineOn() || !el.vh || el.offsetHeight <= el.vh + 40 || el.getBoundingClientRect().top + el.vh >= innerHeight * 2.5) return;
  // On a very long page it takes some time, so it waits a little longer before it goes on
  const t = performance.now();
  if (t - (el.vt || 0) < (el.vms || 0) * 3) return;
  vine(el);
  el.vt = performance.now();
  el.vms = el.vt - t;
}
let vineT = 0;
const vineQ = new Set();
function vineSoon(el) {
  vineQ.add(el);
  clearTimeout(vineT);
  vineT = setTimeout(() => {
    vineQ.forEach(vine);
    vineQ.clear();
  }, 90);
}
// Draws it now, and again when a note grows, a photo arrives or the page gets wider
function vineOnto(el) {
  if (!vineOn()) return;
  vine(el);
  for (const c of el.classList.contains('wall') ? el.children : [el]) if (c.tagName === 'DIV') {
    c.vsz = c.offsetWidth + ' ' + c.offsetHeight;
    vineEye.observe(c);
  }
}
