// Movement. Everything here is skipped when the device asks for less motion.
const EO = 'cubic-bezier(.22,.8,.24,1)',
  an = (e, k, o) => (calm.matches || !e.animate ? null : e.animate(k, { easing: EO, duration: 260, ...o })),
  PP = {};
function pill(c, btn, key) {
  if (!c) return;
  let p = c.querySelector(':scope>.pill');
  if (!btn || !btn.offsetWidth) {
    p && p.remove();
    c.classList.remove('hp');
    delete PP[key];
    return;
  }
  if (!p) {
    p = document.createElement('b');
    p.className = 'pill';
    p.setAttribute('aria-hidden', 'true');
    c.prepend(p);
  }
  c.classList.add('hp');
  const cut = c.id === 'bot' ? 7 : 0,
    n = {
      left: btn.offsetLeft,
      top: btn.offsetTop + cut,
      width: btn.offsetWidth,
      height: btn.offsetHeight - cut * 2,
    },
    px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + 'px'])),
    o = PP[key];
  Object.assign(p.style, px(n));
  PP[key] = n;
  if (!o) an(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
  else if (Object.keys(n).some((k) => Math.abs(n[k] - o[k]) > 1)) an(p, [px(o), px(n)], { duration: 300 });
}
const CUR = ':scope>[aria-current=page],:scope>[aria-pressed=true]',
  marks = () => {
    for (const id of ['navs', 'tags', 'bot']) pill($(id), $(id).querySelector(CUR), id);
    const s = $('v').querySelector('.sb');
    if (s) {
      const k = 'sb' + (s.querySelector('[data-gb]') ? 'g' : s.querySelector('[data-sp]') ? 'p' : 's');
      if (k !== PP.sb) delete PP[k];
      PP.sb = k;
      pill(s, s.querySelector(CUR), k);
    } else PP.sb = '';
  };
const inView = (r) => r.bottom > -120 && r.top < innerHeight + 120;
const snap = () => {
  const m = new Map();
  document.querySelectorAll('#v [data-f]').forEach((e) => {
    const r = e.getBoundingClientRect();
    if (inView(r)) m.set(e.dataset.f, { r, e });
  });
  return m;
};
let FLY = [];
function flip(old) {
  const ids = new Set(N.map((n) => n.id)),
    now = new Map();
  document.querySelectorAll('#v [data-f]').forEach((e) => now.set(e.dataset.f, e));
  let c = 0;
  // What was still on its way starts again from where it is now
  FLY.forEach((a) => a && a.cancel());
  FLY = [];
  const mv = (id, e, k, o) => {
    FLY.push(an(e, k, o));
    if (vineOn()) FLY.push(...vineMove(id, k, o));
  };
  // Every place is read before anything moves, so the browser works out the page once
  const at = [...now].map(([id, e]) => [id, e, e.getBoundingClientRect()]);
  for (const [id, e, r] of at) {
    const o = old.get(id);
    if (!inView(r) || c > 60) continue;
    c++;
    if (!o)
{
      an(
        e,
        [
          { opacity: 0, transform: 'scale(.96)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240 },
      );
      if (vineOn()) vineMove(id, [{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
    }
    else {
      const x = o.r.left - r.left,
        y = o.r.top - r.top;
      if (Math.abs(x) > 1 || Math.abs(y) > 1)
        mv(id, e, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 340 });
    }
  }
  if (calm.matches) return;
  let g = 0;
  for (const [id, { r, e }] of old)
    if (!now.has(id) && g++ < 14 && r.top < innerHeight) {
      const k = e.cloneNode(true);
      k.classList.add('ghost');
      k.removeAttribute('data-f');
      k.setAttribute('aria-hidden', 'true');
      k.inert = true;
      Object.assign(k.style, {
        left: r.left + 'px',
        top: r.top + 'px',
        width: r.width + 'px',
        height: r.height + 'px',
      });
      document.body.append(k);
      const a = k.animate(
        [{ opacity: 1 }, { opacity: 0, transform: ids.has(id) ? 'scale(.97)' : 'scale(.9)' }],
        { duration: 190, easing: 'ease-out', fill: 'forwards' },
      );
      a.onfinish = a.oncancel = () => k.remove();
    }
}
function rise() {
  [...document.querySelectorAll('#v [data-f],#v .srt')]
    .map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter((x) => x.r.top < innerHeight)
    .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left)
    .forEach(({ e }, i) =>
      an(
        e,
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, delay: Math.min(i * 28, 330), fill: 'backwards' },
      ),
    );
}
let was = null;
const place0 = () => ({
  v: VS.findIndex((x) => x[0] === view),
  d: view === 'index' && (loose || tag || gf) ? 1 : 0,
  g: view === 'index' ? grp + '|' + so + '|' + (loose ? '~' : tag || gf || '') : '',
});
function draw() {
  const w = place0(),
    o = was,
    same = o && o.v === w.v && o.g === w.g,
    s = same && view !== 'map' ? snap() : null;
  keepY = same ? scrollY : 0;
  const y0 = keepY;
  draw0();
  if (same && Math.abs(scrollY - y0) > 1) scrollTo(0, y0);
  keepY = 0;
  was = w;
  marks();
  const v = $('v');
  if (!o) rise();
  else if (s) flip(s);
  else if (!same) {
    const x = w.v !== o.v ? Math.sign(w.v - o.v) : w.d - o.d;
    for (const k of v.children)
      an(
        k,
        [
          { opacity: 0, transform: x ? `translateX(${x * 22}px)` : 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: x ? 300 : 240 },
      );
  }
}
function lookDraw() {
  const y = $('lb').scrollTop;
  lookDraw0();
  const s = $('lb').querySelector('.seg');
  if (s) pill(s, s.querySelector(CUR), 'seg' + s.children.length);
  $('lb').scrollTop = y;
}
// Where a note grows from
let src = null;
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest && e.target.closest('#v [data-n]');
    src = b ? b.getBoundingClientRect() : null;
  },
  true,
);
function origin() {
  const e = $('ed'),
    r = src;
  src = null;
  e.classList.toggle('dk', docked());
  const m = !!r && innerWidth <= 820 && view !== 'map';
  e.classList.toggle('grow', m);
  if (m) {
    const p = (x) => Math.max(0, Math.round(x)) + 'px';
    e.style.setProperty(
      '--mo',
      `${p(r.top)} ${p(innerWidth - r.right)} ${p(innerHeight - r.bottom)} ${p(r.left)}`,
    );
  }
}
const pop = (i) => {
  const b = $('ep').querySelector(`[data-ck="${i}"] b`);
  b &&
    an(b, [{ transform: 'scale(.6)' }, { transform: 'scale(1.22)' }, { transform: 'none' }], {
      duration: 280,
    });
};
const bye = () => {
  const t = $('toast'),
    a = an(t, [{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,10px)' }], {
      duration: 180,
      easing: 'ease-in',
    });
  if (!a) {
    t.hidden = true;
    return;
  }
  a.onfinish = () => (t.hidden = true);
};
// Photos appear softly the first time they load
const seen = new Set();
document.addEventListener(
  'load',
  (e) => {
    const i = e.target;
    if (i.tagName === 'IMG' && !seen.has(i.src)) {
      seen.add(i.src);
      an(i, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
    }
  },
  true,
);
