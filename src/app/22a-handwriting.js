/* Handwriting with Apple Pencil, another pen, a finger or a mouse.
   A page is saved as an ordinary PNG picture in the note. The strokes are kept inside that same file,
   in a part other apps skip, so the page can be continued on any device. */
Object.assign(I, {
  nib: '<path d="M12 21l-4-7 3-10h2l3 10zM12 21v-7M12 12.500v1.5"/>',
  mark: '<path d="M8 13l7-9 5 4-7 9H8zM8 13v4l-3 3h5M4 21.500h16"/>',
  rub: '<path d="M9 19l-5-5 9-9 7 7-7 7zM9 19h11M8.5 9.500l7 7"/>',
  undo: '<path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9"/>',
  redo: '<path d="M16 5l4 4-4 4M20 9H10a5.5 5.5 0 0 0 0 11h5"/>',
});
const INKC = ['#16181d', '#1f4fd1', '#c2352b', '#1c7a45'],
  INKM = ['#ffd84d', '#7fc4ff', '#ff9f97', '#8fe0a8'],
  INKN = ['Black', 'Blue', 'Red', 'Green'],
  INKS = [2, 3.4, 6],
  INKH = 6000, // the longest page
  STRIP = 400,
  isInk = (d) => !!d && !(d instanceof Blob) && /^Handwriting .*\.png$/.test(d.n),
  ink = $('ink'),
  kc = $('kc'),
  kl = $('kl'),
  GC = kc.getContext('2d', { alpha: false }),
  GL = kl.getContext('2d');
const K = {
  S: [], // strokes: { c: colour, m: marker or not, s: size, p: [x, y, pressure, ...], b: box around it }
  from: [], // the strokes that were there when the page was opened
  H: [],
  F: [],
  w: 800,
  k: 1,
  top: 0,
  tool: 'pen',
  c: 0,
  z: 1,
  n: null,
  old: null,
  live: null,
  T: new Map(),
  L: new Map(),
  penAt: 0,
  raf: 0,
  busy: false,
  finger: ls('leaves-pen') !== '1',
  lines: ls('leaves-lines') !== 'off',
  auto: ls('leaves-inktext') !== 'off',
};
/* Drawing */
const boxOf = (s) => {
  const r = s.m ? s.s * 3 : s.s,
    b = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < s.p.length; i += 3) {
    b[0] = Math.min(b[0], s.p[i] - r);
    b[1] = Math.min(b[1], s.p[i + 1] - r);
    b[2] = Math.max(b[2], s.p[i] + r);
    b[3] = Math.max(b[3], s.p[i + 1] + r);
  }
  return b;
};
/* The line of a pen. Its place and its thickness are evened out, so a shaky hand or jumpy pressure leaves no steps.
   Corners stay sharp. t remembers how far a line has been drawn, so a long one only gets its new part added.
   Without "end" it stops where the line can no longer change. */
function inkLine(g, s, t, end) {
  const p = s.p,
    n = p.length / 3,
    wide = (q) => s.s * (0.45 + 1.1 * q),
    even = (i) => {
      const a = i * 3,
        x = p[a],
        y = p[a + 1];
      if (!i || i === n - 1) return [x, y];
      const ax = x - p[a - 3],
        ay = y - p[a - 2],
        bx = p[a + 3] - x,
        by = p[a + 4] - y,
        // Straight parts are evened out most, tight little loops hardly, and corners not at all
        k = (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1),
        f = Math.max(0, Math.min(1, (k - 0.6) / 0.35)) / 4;
      return [x + (bx - ax) * f, y + (by - ay) * f];
    };
  if (!t.i) Object.assign(t, { i: 1, x: p[0], y: p[1], q: p[2], w: wide(p[2]) });
  let on = 0;
  const go = (x, y, w) => {
    // A new piece only when the thickness really changes, and by too little to see
    if (on && Math.abs(on - w) < 0.05) return;
    if (on) g.stroke();
    g.lineWidth = on = w;
    g.beginPath();
    g.moveTo(x, y);
  };
  for (const to = end ? n - 1 : n - 3; t.i <= to; t.i++) {
    const i = t.i,
      a = i * 3,
      [cx, cy] = even(i),
      nx = i < n - 1 ? even(i + 1) : [cx, cy],
      X = (cx + nx[0]) / 2,
      Y = (cy + nx[1]) / 2;
    t.q += (p[a + 2] - t.q) * (1 - Math.exp(-Math.hypot(p[a] - p[a - 3], p[a + 1] - p[a - 2]) / 7));
    const w = wide(t.q),
      m = Math.min(16, Math.max(1, Math.ceil(Math.abs(w - t.w) / 0.1)));
    let { x, y } = t;
    for (let k = 0; k < m; k++) {
      const u = k / m,
        v = (k + 1) / m,
        e = 1 - v,
        x2 = e * e * t.x + 2 * e * v * cx + v * v * X,
        y2 = e * e * t.y + 2 * e * v * cy + v * v * Y;
      go(x, y, t.w + ((w - t.w) * (k + 0.5)) / m);
      g.quadraticCurveTo(
        x + ((1 - u) * (cx - t.x) + u * (X - cx)) / m,
        y + ((1 - u) * (cy - t.y) + u * (Y - cy)) / m,
        x2,
        y2,
      );
      x = x2;
      y = y2;
    }
    Object.assign(t, { x: X, y: Y, w });
  }
  if (on) g.stroke();
}
const inkColor = (g, s, flat) => {
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = flat || (s.m ? INKM : INKC)[s.c];
};
function inkStroke(g, s, flat) {
  const p = s.p,
    n = p.length / 3;
  inkColor(g, s, flat);
  if (s.m) {
    g.globalAlpha = 0.55;
    g.lineWidth = s.s * 6;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    if (n === 1) g.lineTo(p[0] + 0.1, p[1]);
    for (let i = 1; i < n; i++) {
      const a = i * 3;
      if (i < n - 1) g.quadraticCurveTo(p[a], p[a + 1], (p[a] + p[a + 3]) / 2, (p[a + 1] + p[a + 4]) / 2);
      else g.lineTo(p[a], p[a + 1]);
    }
    g.stroke();
    g.globalAlpha = 1;
  } else if (n === 1) {
    g.beginPath();
    g.arc(p[0], p[1], Math.max(1.1, s.s * (0.45 + 1.1 * p[2]) * 0.7), 0, 7);
    g.fill();
  } else inkLine(g, s, {}, true);
}
const inkAll = (g, S, flat) => {
  for (const s of S) if (s.m) inkStroke(g, s, flat);
  for (const s of S) if (!s.m) inkStroke(g, s, flat);
};
const dpr = () => Math.min(2, devicePixelRatio || 1),
  inkEnd = () => K.S.reduce((m, s) => Math.max(m, s.b[3]), 0),
  inkMax = () => Math.max(0, Math.min(INKH, inkEnd() + kc.clientHeight / K.k / 1.6) - kc.clientHeight / K.k);
// The page is drawn in strips that are kept, so scrolling a full page stays smooth
function strip(i) {
  let c = K.L.get(i);
  if (c) {
    K.L.delete(i);
    K.L.set(i, c);
    return c;
  }
  const z = K.k * dpr();
  c = K.L.size > 8 ? K.L.get(K.L.keys().next().value) : document.createElement('canvas');
  if (K.L.size > 8) K.L.delete(K.L.keys().next().value);
  c.width = Math.ceil(K.w * z);
  c.height = Math.ceil(STRIP * z);
  const g = c.getContext('2d'),
    y = i * STRIP;
  g.setTransform(z, 0, 0, z, 0, -y * z);
  inkAll(
    g,
    K.S.filter((s) => s.b[3] >= y && s.b[1] <= y + STRIP),
  );
  K.L.set(i, c);
  return c;
}
const wipe = (b) => {
  for (let i = Math.floor(b[1] / STRIP); i <= Math.floor(b[3] / STRIP); i++) K.L.delete(i);
};
function inkView() {
  const z = K.k * dpr(),
    g = GC,
    W = kc.width,
    H = kc.height;
  K.top = Math.max(0, Math.min(K.top, inkMax()));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, H);
  if (K.lines) {
    g.fillStyle = '#d9e0ea';
    for (let y = Math.ceil(K.top / 44) * 44; (y - K.top) * z < H; y += 44)
      if (y) g.fillRect(0, Math.round((y - K.top) * z), W, Math.max(1, dpr() * 0.75));
  }
  for (let i = Math.floor(K.top / STRIP); (i * STRIP - K.top) * z < H; i++)
    g.drawImage(strip(i), 0, Math.round((i * STRIP - K.top) * z));
  if (K.live) K.live.t = {};
  inkLive();
}
// The line being written. The part that is settled goes on the page at once. Only its last bit is drawn again each time.
function inkLive() {
  const z = K.k * dpr(),
    l = K.live,
    d = K.wet;
  if (d) {
    GL.setTransform(1, 0, 0, 1, 0, 0);
    GL.clearRect(d[0], d[1], d[2], d[3]);
    K.wet = null;
  }
  if (!l || l.rub || !l.p.length) return;
  let e = l;
  if (!l.m) {
    if (l.p.length > 6) {
      GC.setTransform(z, 0, 0, z, 0, -K.top * z);
      inkColor(GC, l);
      inkLine(GC, l, l.t);
    }
    // Up to where the pen is now, and a touch further when the browser can tell where it goes
    e = { ...l, p: l.p.slice(Math.max(0, ((l.t.i || 1) - 1) * 3)) };
  } else e = { ...l, p: [...l.p] };
  const n = e.p.length;
  for (const q of [l.now, ...(l.next || [])])
    if (q && Math.hypot(q[0] - e.p[e.p.length - 3], q[1] - e.p[e.p.length - 2]) > 0.1) e.p.push(...q);
  GL.setTransform(z, 0, 0, z, 0, -K.top * z);
  if (l.t.i > 1 && n > 3) {
    inkColor(GL, l);
    inkLine(GL, e, { ...l.t, i: 1 }, true);
  } else inkStroke(GL, e);
  const b = boxOf(e);
  K.wet = [
    Math.floor(b[0] * z) - 3,
    Math.floor((b[1] - K.top) * z) - 3,
    Math.ceil((b[2] - b[0]) * z) + 7,
    Math.ceil((b[3] - b[1]) * z) + 7,
  ];
}
const inkPaint = (all) => {
  K.all = K.all || all;
  if (!K.raf)
    K.raf = requestAnimationFrame(() => {
      K.raf = 0;
      const a = K.all;
      K.all = false;
      a ? inkView() : inkLive();
    });
};
function inkSize() {
  if (!ink.open) return;
  const b = $('kp').getBoundingClientRect();
  K.k = Math.min(1.25, b.width / K.w);
  const w = Math.round(K.w * K.k),
    h = Math.round(b.height),
    x = Math.round((b.width - w) / 2);
  for (const c of [kc, kl]) {
    // On whole pixels, or every line would be a little blurred
    c.style.left = x + 'px';
    c.style.width = w + 'px';
    c.style.height = h + 'px';
    c.width = w * dpr();
    c.height = h * dpr();
  }
  K.r = kl.getBoundingClientRect();
  K.wet = null;
  K.L.clear();
  inkView();
}
addEventListener('resize', inkSize);
/* Pen, finger and mouse */
const at = (e) => {
  const r = K.r;
  return [(e.clientX - r.left) / K.k, (e.clientY - r.top) / K.k + K.top];
};
function rub(x, y) {
  const r = 9 / K.k,
    hit = (s) => {
      if (x < s.b[0] - r || x > s.b[2] + r || y < s.b[1] - r || y > s.b[3] + r) return false;
      const d = r + (s.m ? s.s * 3 : s.s / 2),
        p = s.p;
      for (let i = 0; i < p.length; i += 3) {
        const j = i + 3 < p.length ? i + 3 : i,
          dx = p[j] - p[i],
          dy = p[j + 1] - p[i + 1],
          t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / (dx * dx + dy * dy || 1)));
        if (Math.hypot(x - p[i] - t * dx, y - p[i + 1] - t * dy) < d) return true;
      }
      return false;
    };
  const G = K.S.filter(hit);
  if (!G.length) return;
  for (const s of G) {
    K.live.rub.push([K.S.indexOf(s), s]);
    K.S.splice(K.S.indexOf(s), 1);
    wipe(s.b);
  }
  inkPaint(true);
}
const put = (e) => {
  const [x, y] = at(e),
    s = K.live,
    p = s.p,
    n = p.length;
  if (s.rub) {
    // Every place in between counts too, so a quick swipe does not jump over a line
    const [a, b] = s.at || [x, y],
      m = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 6));
    for (let i = 1; i <= m; i++) rub(a + ((x - a) * i) / m, b + ((y - b) * i) / m);
    s.at = [x, y];
    return;
  }
  const X = Math.max(0, Math.min(K.w, x)),
    Y = Math.max(0, Math.min(INKH, y));
  // Only a pen feels how hard it is pressed
  s.now = [X, Y, e.pointerType === 'pen' && e.pressure ? Math.min(1, e.pressure) : 0.5];
  if (!n || Math.hypot(X - p[n - 3], Y - p[n - 2]) >= 0.8) p.push(...s.now);
};
kl.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button) return;
  e.preventDefault();
  $('kmo').hidden = true;
  if (document.activeElement !== $('kp')) $('kp').focus({ preventScroll: true });
  K.r = kl.getBoundingClientRect();
  const pen = e.pointerType === 'pen',
    touch = e.pointerType === 'touch';
  if (pen && K.finger && ls('leaves-pen') !== '1') {
    // From now on the hand can rest on the page, and a finger scrolls
    ls('leaves-pen', '1');
    K.finger = false;
    inkBar();
    inkSay('Double-tap with a finger for the eraser');
    clearTimeout(K.say);
    K.say = setTimeout(() => $('ksay').classList.remove('on'), 4000);
  }
  if (touch) {
    // The side of a hand, or anything just after the pen, is not a finger that wants to scroll
    if ((K.live && K.live.pen) || Date.now() - K.penAt < 300 || Math.max(e.width, e.height) > 70) return;
    K.T.set(e.pointerId, e.clientY);
    if (K.T.size === 1) {
      K.far = 0;
      K.go8 = false;
      K.tap = { at: Date.now(), n: 0, x: e.clientX, y: e.clientY, far: 0 };
      K.tp = new Map();
    }
    K.tp.set(e.pointerId, [e.clientX, e.clientY]);
    K.tap.n = Math.max(K.tap.n, K.T.size);
    if (!K.finger || K.T.size > 1) {
      if (K.live) inkDrop();
      K.v = 0;
      return;
    }
  }
  if (pen) {
    K.T.clear();
    K.tap1 = null;
  }
  inkHover();
  if (K.live) inkUp();
  try {
    kl.setPointerCapture(e.pointerId);
  } catch (x) {}
  const er = K.tool === 'rub' || (pen && e.buttons & 32);
  K.live = {
    id: e.pointerId,
    pen,
    c: K.c,
    m: K.tool === 'mark' ? 1 : 0,
    s: INKS[K.z],
    p: [],
    t: {},
    rub: er ? [] : null,
  };
  put(e);
  inkPaint();
});
kl.addEventListener('pointermove', (e) => {
  const o = K.T.has(e.pointerId) && K.tp.get(e.pointerId);
  if (o) K.tap.far = Math.max(K.tap.far, Math.hypot(e.clientX - o[0], e.clientY - o[1]));
  if (!K.live && e.pointerType === 'pen') return inkHover(e);
  if (K.live && e.pointerId === K.live.id) {
    const E = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const x of E.length ? E : [e]) put(x);
    if (K.live.rub) return;
    K.live.next =
      K.live.pen && e.getPredictedEvents
        ? e
            .getPredictedEvents()
            .slice(0, 2)
            .map((x) => [...at(x), K.live.now[2]])
        : null;
    inkPaint();
  } else if (K.T.has(e.pointerId)) {
    const d = (K.T.get(e.pointerId) - e.clientY) / K.T.size;
    K.T.set(e.pointerId, e.clientY);
    // A resting hand moves a little. That is not scrolling yet.
    K.far += d;
    if (!K.go8 && Math.abs(K.far) < 7) return;
    K.go8 = true;
    K.top += d / K.k;
    K.v = K.v * 0.5 + d * 0.5;
    inkPaint(true);
  }
});
/* Safari keeps the double tap and squeeze of the Pencil itself for apps from the App Store.
   So the other hand does it: two fingers undo, three redo, and a double tap with one finger is the eraser and back. */
function inkSay(t) {
  const e = $('ksay');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(K.say);
  K.say = setTimeout(() => e.classList.remove('on'), 900);
}
function inkTap(t) {
  const now = Date.now();
  if (now - t.at > 300 || t.far > 12) return false;
  if (t.n === 2 || t.n === 3) {
    const back = t.n === 2;
    if ((back ? K.H : K.F).length) {
      inkStep(back);
      inkSay(back ? 'Undo' : 'Redo');
    }
    return true;
  }
  if (t.n !== 1 || K.finger) return false;
  const l = K.tap1;
  if (l && now - l.at < 400 && Math.hypot(t.x - l.x, t.y - l.y) < 40) {
    K.tap1 = null;
    if (K.tool === 'rub') K.tool = K.was || 'pen';
    else {
      K.was = K.tool;
      K.tool = 'rub';
    }
    inkBar();
    inkSay({ pen: 'Pen', mark: 'Marker', rub: 'Eraser' }[K.tool]);
  } else K.tap1 = { at: now, x: t.x, y: t.y };
  return true;
}
// A pen held just above the page shows where it will write, how thick, or what the eraser covers
function inkHover(e) {
  const h = $('kh'),
    on = e && e.pointerType === 'pen' && !e.buttons && !K.live;
  if (h.hidden === !on && !on) return;
  h.hidden = !on;
  if (!on) return;
  const r = $('kp').getBoundingClientRect(),
    b = K.tool === 'rub',
    w = b ? 18 : Math.max(4, INKS[K.z] * K.k * (K.tool === 'mark' ? 6 : 1));
  h.className = b ? 'rub' : '';
  h.style.setProperty('--w', w + 'px');
  h.style.setProperty('--hc', b ? 'transparent' : (K.tool === 'mark' ? INKM : INKC)[K.c]);
  h.style.transform = `translate(${e.clientX - r.left - w / 2}px, ${e.clientY - r.top - w / 2}px)`;
}
for (const t of ['pointerleave', 'pointerout']) kl.addEventListener(t, () => inkHover());
const inkDrop = () => {
  // A second finger came down: this was a scroll, not a line
  const l = K.live;
  K.live = null;
  if (l.rub) {
    for (const [i, s] of l.rub.reverse()) K.S.splice(i, 0, s);
    K.L.clear();
  }
  inkPaint(true);
};
function inkUp() {
  const l = K.live;
  K.live = null;
  if (l.pen) K.penAt = Date.now();
  if (l.rub) {
    if (l.rub.length) inkDid({ del: l.rub });
    return;
  }
  if (!l.p.length) return;
  const q = l.now,
    n = l.p.length;
  // Where the pen really left the page
  if (q && Math.hypot(q[0] - l.p[n - 3], q[1] - l.p[n - 2]) > 0.2) l.p.push(...q);
  const s = { c: l.c, m: l.m, s: l.s, p: l.p };
  s.b = boxOf(s);
  K.S.push(s);
  if (s.m) wipe(s.b);
  else
    for (let i = Math.floor(s.b[1] / STRIP); i <= Math.floor(s.b[3] / STRIP); i++)
      if (K.L.has(i)) inkStroke(K.L.get(i).getContext('2d'), s);
  inkDid({ add: s });
  if (s.m || K.all) return inkPaint(true);
  // The page has all of it but the end, so there is no need to draw the whole page again
  const z = K.k * dpr();
  GC.setTransform(z, 0, 0, z, 0, -K.top * z);
  if (l.t.i) {
    inkColor(GC, s);
    inkLine(GC, s, l.t, true);
  } else inkStroke(GC, s);
  inkPaint();
}
for (const t of ['pointerup', 'pointercancel'])
  kl.addEventListener(t, (e) => {
    const had = K.T.delete(e.pointerId);
    if (K.live && e.pointerId === K.live.id) t === 'pointercancel' && !K.live.pen ? inkDrop() : inkUp();
    else if (had && !K.T.size && t === 'pointerup' && inkTap(K.tap)) return;
    else if (had && !K.T.size && Math.abs(K.v) > 2 && !calm.matches) {
      const glide = () => {
        if (K.T.size || K.live || !ink.open || Math.abs(K.v) < 0.4) return;
        K.top += K.v / K.k;
        K.v *= 0.94;
        inkPaint(true);
        requestAnimationFrame(glide);
      };
      glide();
    }
  });
// Without these, iPadOS shows its magnifier and drops parts of quick strokes
for (const t of ['touchstart', 'touchmove'])
  kl.addEventListener(t, (e) => e.preventDefault(), { passive: false });
kl.addEventListener('contextmenu', (e) => e.preventDefault());
kl.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    K.top += e.deltaY / K.k;
    inkPaint(true);
  },
  { passive: false },
);
/* Undo */
function inkUndo() {
  const [u, r] = $('ku').children;
  if (!K.H.length === u.disabled && !K.F.length === r.disabled) return;
  if ([u, r].includes(document.activeElement)) $('kp').focus({ preventScroll: true });
  u.disabled = !K.H.length;
  r.disabled = !K.F.length;
}
function inkDid(a) {
  K.H.push(a);
  K.F = [];
  inkUndo();
  inkKeep();
}
function inkStep(back) {
  if (K.live) return;
  const a = (back ? K.H : K.F).pop();
  if (!a) return;
  (back ? K.F : K.H).push(a);
  if (!!a.add === back) {
    const L = a.add ? [a.add] : a.del.map((x) => x[1]);
    K.S = K.S.filter((s) => !L.includes(s));
  }
  if (a.add && !back) K.S.push(a.add);
  if (a.del) {
    if (back) for (const [i, s] of [...a.del].reverse()) K.S.splice(i, 0, s);
    else K.S = K.S.filter((s) => !a.del.some((x) => x[1] === s));
  }
  K.L.clear();
  inkPaint(true);
  inkUndo();
  inkKeep();
}
/* The strokes as text, and back */
// A finished stroke never changes, so its text is made once
const INKT = new WeakMap(),
  inkPack = (S, w) =>
    `{"v":1,"w":${JSON.stringify(w)},"s":[${S.map((s) => {
        if (INKT.has(s)) return INKT.get(s);
        const o = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < s.p.length; i += 3) {
          const X = Math.round(s.p[i] * 10),
            Y = Math.round(s.p[i + 1] * 10);
          o.push(X - x, Y - y, Math.round(s.p[i + 2] * 100));
          x = X;
          y = Y;
        }
        const t = JSON.stringify([s.c, s.m, s.s, o]);
        INKT.set(s, t);
        return t;
      }).join(',')}]}`,
  inkUnpack = (t) => {
    const j = JSON.parse(t),
      num = (v, a, b) => Math.max(a, Math.min(b, +v || 0)),
      S = [];
    for (const [c, m, z, o] of j.s.slice(0, 30000)) {
      const p = [];
      let x = 0,
        y = 0;
      for (let i = 0; i + 2 < o.length && i < 60000; i += 3) {
        x += +o[i] || 0;
        y += +o[i + 1] || 0;
        p.push(num(x / 10, 0, 4000), num(y / 10, 0, INKH), num(o[i + 2] / 100, 0, 1));
      }
      if (!p.length) continue;
      const s = { c: num(c, 0, 3) | 0, m: m ? 1 : 0, s: num(z, 0.5, 20), p };
      s.b = boxOf(s);
      S.push(s);
    }
    return { S, w: num(j.w, 200, 4000) };
  },
  through = async (b, S) =>
    new Uint8Array(
      await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer(),
    );
const PART = [108, 118, 83, 116]; // "lvSt", the name of the part of the PNG that holds the strokes
async function inkPng(S, w) {
  const h = Math.min(INKH, Math.max(160, Math.ceil(S.reduce((m, s) => Math.max(m, s.b[3]), 0) + 30))),
    z = Math.min(2, 1600 / w, Math.sqrt(15e6 / (w * h))),
    c = document.createElement('canvas');
  c.width = w * z;
  c.height = h * z;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.scale(z, z);
  inkAll(g, S);
  const b = new Uint8Array(await (await new Promise((r) => c.toBlob(r, 'image/png'))).arrayBuffer()),
    d = await through(new TextEncoder().encode(inkPack(S, w)), CompressionStream),
    k = new Uint8Array(d.length + 12),
    v = new DataView(k.buffer);
  v.setUint32(0, d.length);
  k.set(PART, 4);
  k.set(d, 8);
  v.setUint32(d.length + 8, crc(k.subarray(4, d.length + 8)));
  return new Blob([b.subarray(0, -12), k, b.subarray(-12)], { type: 'image/png' });
}
async function inkRead(blob) {
  const b = new Uint8Array(await blob.arrayBuffer()),
    v = new DataView(b.buffer);
  for (let i = 8; i + 12 <= b.length;) {
    const n = v.getUint32(i);
    if (PART.every((x, j) => b[i + 4 + j] === x))
      return inkUnpack(
        new TextDecoder().decode(await through(b.subarray(i + 8, i + 8 + n), DecompressionStream)),
      );
    i += n + 12;
  }
  throw oops('noink');
}
/* Opening and finishing a page */
const inkMenu = [
  ['lines', 'Lines on the page'],
  ['auto', 'Turn into text when done'],
  ['finger', 'Draw with a finger'],
];
function inkBar() {
  const had = document.activeElement && document.activeElement.closest('#kt,#ku');
  const t = (k, i, l) =>
    `<button class="kb" data-kt="${k}" aria-pressed="${K.tool === k}" aria-label="${l}" title="${l}">${ico(i)}</button>`;
  $('kt').innerHTML =
    `<div class="kg">${t('pen', 'nib', 'Pen')}${t('mark', 'mark', 'Marker')}${t('rub', 'rub', 'Eraser')}</div>` +
    `<div class="kg">${INKN.map((l, i) => `<button class="kb kd" data-kc="${i}" aria-pressed="${K.c === i}" aria-label="${l}" title="${l}"><i style="background:${(K.tool === 'mark' ? INKM : INKC)[i]}"></i></button>`).join('')}</div>` +
    `<div class="kg">${['Thin', 'Medium', 'Thick'].map((l, i) => `<button class="kb kz" data-kz="${i}" aria-pressed="${K.z === i}" aria-label="${l}" title="${l}"><i style="--z:${5 + i * 5}px"></i></button>`).join('')}</div>`;
  $('ku').innerHTML =
    `<button class="kb" data-kx="undo" aria-label="Undo" title="Undo" ${K.H.length ? '' : 'disabled'}>${ico('undo')}</button><button class="kb" data-kx="redo" aria-label="Redo" title="Redo" ${K.F.length ? '' : 'disabled'}>${ico('redo')}</button>`;
  $('kmo').innerHTML = inkMenu
    .map(
      ([k, l]) =>
        `<button role="menuitemcheckbox" data-km="${k}" aria-checked="${K[k]}"><span>${K[k] ? ico('check8') : ''}</span>${l}</button>`,
    )
    .join('') + '<p>Tap with two fingers to undo, with three to redo.<br />When you write with a pen, double-tap with a finger for the eraser and back.</p>';
  // The pressed button was just redrawn, so the keyboard needs a new place to be
  if (had) $('kp').focus({ preventScroll: true });
}
I.check8 = '<path d="M5 12.500l4.5 4.500L19 7.5"/>';
function inkShow(n, old, S, w) {
  Object.assign(K, { n, old, S, w, from: [...S], H: [], F: [], top: 0, live: null, busy: false });
  K.T.clear();
  K.tool = 'pen';
  inkBar();
  $('kmo').hidden = true;
  if (!ink.open) {
    ink.showModal();
    if (navigator.locks) navigator.locks.request('leaves-ink', () => new Promise((r) => (K.free = r)));
  }
  inkSize();
  // Continue below what is there
  K.top = Math.max(0, inkEnd() - kc.clientHeight / K.k / 2);
  inkPaint(true);
}
const inkNew = (n) =>
  inkShow(n, null, [], Math.round(Math.max(340, Math.min(1000, innerWidth - (innerWidth > 820 ? 40 : 0)))));
async function inkMore(n, d) {
  const b = await blobIt(d);
  if (!b) return toast("This page isn't on this device yet. Connect to the internet and try again.");
  try {
    const { S, w } = await inkRead(b);
    inkShow(n, d.n, S, w);
  } catch (e) {
    toast('Another app changed this picture, so it can no longer be continued. You can add a new page.');
  }
}
const inkName = () => {
  const d = new Date(),
    p = (x) => String(x).padStart(2, '0');
  return `Handwriting ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())} ${Math.random().toString(36).slice(2, 6)}.png`;
};
// How many strokes at the start are the ones that were read before. 0 when one of them was erased.
const inkSame = () => (K.from.length && K.from.every((s, i) => K.S[i] === s) ? K.from.length : 0);
async function inkSave(o) {
  const nm = inkName(),
    b = await inkPng(o.S, o.w);
  await mPut(nm, b);
  let n = o.n;
  if (!n || !N.includes(n)) {
    n = {
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      t: '',
      b: '',
      g: tag ? [tag] : [],
      at: Date.now(),
      made: Date.now(),
    };
    N.push(n);
  }
  const url = URL.createObjectURL(b);
  if (o.old && n.img && n.img.n === o.old) {
    n.img = { n: nm };
    n.url = url;
  } else if (o.old && (n.im || []).some((d) => d.n === o.old)) {
    n.im = n.im.map((d) => (d.n === o.old ? { n: nm } : d));
    PU.set(nm, url);
  } else if (!n.img) {
    n.img = { n: nm };
    n.url = url;
  } else {
    n.im = [...(n.im || []), { n: nm }];
    PU.set(nm, url);
  }
  n.at = Date.now();
  await saveNow();
  await kvPut('inkd');
  if (o.auto && o.S.slice(o.same).some((s) => !s.m)) {
    IQ.push({ id: n.id, n: nm, k: o.same, old: o.old || '' });
    await kvPut('inkq', IQ);
  }
  return n;
}
async function inkDone() {
  if (K.busy) return;
  if (K.live) inkUp();
  clearTimeout(K.w8);
  const n = K.n,
    moved = K.S.length !== K.from.length || K.S.some((s, i) => s !== K.from[i]);
  if (!moved || (!K.S.length && !K.old)) {
    await kvPut('inkd');
    ink.close();
    return;
  }
  K.busy = true;
  try {
    if (!K.S.length) {
      // Everything on the page was erased
      const i = shots(n).findIndex((d) => d.n === K.old);
      await kvPut('inkd');
      ink.close();
      if (i >= 0) dropShot(n, i);
      return;
    }
    const m = await inkSave({ S: K.S, w: K.w, n, old: K.old, same: inkSame(), auto: K.auto });
    ink.close();
    if (cur === m && $('ed').open) {
      later();
      ed();
    } else {
      draw();
      open(m, false);
    }
    inkText();
  } catch (e) {
    toast('This page could not be saved. It is still here, so try again.');
  } finally {
    K.busy = false;
  }
}
// Every stroke is kept on the device at once, in case the app is closed before Done
function inkKeep(now) {
  clearTimeout(K.w8);
  const go = () =>
    K.S.length &&
    kvPut('inkd', {
      id: K.n && K.n.id,
      old: K.old,
      same: inkSame(),
      auto: K.auto,
      j: inkPack(K.S, K.w),
      at: Date.now(),
    });
  // Not in the middle of a line, that would make the pen hesitate
  const wait = () => (K.live && ink.open ? (K.w8 = setTimeout(wait, 250)) : go());
  now ? go() : (K.w8 = setTimeout(wait, 700));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ink.open && K.H.length && !K.busy) inkKeep(true);
});
async function inkRescue() {
  try {
    const d = await kvGet('inkd');
    if (!d || !d.j || ink.open) return;
    // Another window may be writing on it right now
    if (navigator.locks && (await navigator.locks.query()).held.some((l) => l.name === 'leaves-ink')) return;
    const { S, w } = inkUnpack(d.j);
    if (!S.length) return kvPut('inkd');
    await inkSave({ S, w, n: N.find((x) => x.id === d.id), old: d.old, same: d.same || 0, auto: d.auto });
    draw();
    toast('Handwriting that was cut off is saved.');
  } catch (e) {}
}
/* Handwriting into text. Google Drive reads the page, like text in a photo. Without internet it waits. */
let IQ = [],
  IR = false;
const inkCan = () => canGo() || (!!GK && navigator.onLine);
// With a key the AI reads it. If that does not work now, Google Drive does.
async function inkReads(b) {
  if (GK)
    try {
      return await aiRead(b);
    } catch (e) {
      if (!canGo()) throw e;
    }
  return driveRead(b, 'image/png');
}
const inkWait = (nm) => IQ.some((x) => x.n === nm);
async function inkFlat(S) {
  const b = S.reduce(
      (m, s) => [
        Math.min(m[0], s.b[0]),
        Math.min(m[1], s.b[1]),
        Math.max(m[2], s.b[2]),
        Math.max(m[3], s.b[3]),
      ],
      [1e9, 1e9, 0, 0],
    ),
    w = b[2] - b[0] + 80,
    h = b[3] - b[1] + 80,
    z = Math.min(2.5, 2400 / w, Math.sqrt(12e6 / (w * h))),
    c = document.createElement('canvas');
  c.width = w * z;
  c.height = h * z;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.setTransform(z, 0, 0, z, (40 - b[0]) * z, (40 - b[1]) * z);
  inkAll(g, S, '#000');
  return new Promise((r) => c.toBlob(r, 'image/png'));
}
function inkAdd(n, q, t, all) {
  const was = n.b,
    m = all[q.old] || '',
    set = (b) => {
      n.b = b;
      n.at = Date.now();
      save();
      if (cur === n && $('ed').open) {
        const x = $('ex'),
          p = x.selectionStart;
        x.value = b;
        if (document.activeElement === x) x.setSelectionRange(p, p);
        ed();
        if (docked()) draw();
      } else draw();
    },
    end = (b) => (b.trim() ? b.replace(/\s+$/, '') + '\n\n' : '') + t;
  delete all[q.old];
  // The whole page was read again: its new text takes the place of the old one, unless that was edited by hand
  if (q.old && !q.k && m && was.includes(m)) {
    all[q.n] = t;
    set(was.replace(m, () => t));
  } else if (q.old && !q.k && was.trim()) {
    toast('Your handwriting changed. The text below it was left as it is.', () => {
      all[q.n] = t;
      kvPut('inkx', all);
      set(end(n.b));
    });
    $('toast').querySelector('button').textContent = 'Add the new text';
    return;
  } else {
    all[q.n] = m && was.includes(m) && was.trimEnd().endsWith(m) ? m + '\n\n' + t : q.k ? '' : t;
    set(end(was));
  }
  toast('Your handwriting is written out below', () => set(was));
}
async function inkText() {
  if (IR || !IQ.length || !inkCan()) return;
  IR = true;
  try {
    while (IQ.length && inkCan()) {
      const q = IQ[0],
        n = N.find((x) => x.id === q.id),
        d = n && shots(n).find((x) => x.n === q.n);
      let done = true;
      if (d)
        try {
          const { S } = await inkRead(await blobIt(d)),
            t = await inkReads(await inkFlat(S.slice(q.k).filter((s) => !s.m)));
          if (N.includes(n) && shots(n).some((x) => x.n === q.n)) {
            if (t) {
              const all = (await kvGet('inkx')) || {};
              inkAdd(n, q, t, all);
              await kvPut('inkx', all);
            } else toast('No words found in this handwriting.');
          }
        } catch (e) {
          q.bad = (q.bad || 0) + 1;
          done = q.bad > 2 && e.code !== 'net';
          if (done) toast('Your handwriting could not be read. Press "Turn into text" to try again.');
        }
      if (done) IQ.shift();
      await kvPut('inkq', IQ);
      if (cur && n === cur && $('ed').open && !write) ed(true);
      if (!done) break;
    }
  } finally {
    IR = false;
  }
}
const inkAgain = async (n, d) => {
  if (inkWait(d.n)) return inkText();
  IQ.push({ id: n.id, n: d.n, k: 0, old: d.n });
  await kvPut('inkq', IQ);
  ed();
  if (!inkCan()) toast('This needs internet, and Google Drive or an AI key.');
  inkText();
};
addEventListener('online', () => setTimeout(inkText, 2000));
/* Buttons */
Object.assign(A, { newink: () => inkNew(null), ink2: () => inkNew(cur) });
ink.addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.km) {
    K[d.km] = !K[d.km];
    if (d.km === 'finger') ls('leaves-pen', K.finger ? '2' : '1');
    else ls(d.km === 'lines' ? 'leaves-lines' : 'leaves-inktext', K[d.km] ? 'on' : 'off');
    inkView();
  } else if (d.kx !== 'more') $('kmo').hidden = true;
  if (d.kt) K.tool = d.kt;
  else if (d.kc) {
    K.c = +d.kc;
    if (K.tool === 'rub') K.tool = 'pen';
  } else if (d.kz) K.z = +d.kz;
  else if (d.kx === 'more') {
    $('kmo').hidden = !$('kmo').hidden;
    return;
  } else if (d.kx === 'done') return void inkDone();
  else if (d.kx) return inkStep(d.kx === 'undo');
  inkBar();
});
ink.addEventListener('cancel', (e) => {
  e.preventDefault();
  inkDone();
});
ink.addEventListener('close', () => {
  if (K.free) K.free();
  K.L.clear();
  for (const c of [kc, kl]) c.width = c.height = 0;
});
ink.addEventListener('keydown', (e) => {
  e.stopPropagation();
  const c = e.ctrlKey || e.metaKey,
    k = e.key.toLowerCase();
  if (e.key === 'Escape') {
    e.preventDefault();
    inkDone();
  } else if (c && (k === 'z' || k === 'y')) {
    e.preventDefault();
    inkStep(k === 'z' && !e.shiftKey);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    K.top += (e.key === 'ArrowDown' ? 90 : -90) / K.k;
    inkPaint(true);
  }
});
