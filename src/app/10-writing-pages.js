// Quick note, focus page and typewriter
const ls = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  } catch (e) {
    return null;
  }
};
// While it is measured the box is short for a moment. What is around it keeps its height, or the page would jump.
const grow = (x) => {
  const p = x.parentElement.style;
  p.minHeight = x.parentElement.offsetHeight + 'px';
  x.style.height = 'auto';
  x.style.height = x.scrollHeight + 'px';
  p.minHeight = '';
};
// What the quick note will be: its text, and the kind and tags chosen for it
const QN = { b: '', g: [] };
function qkTags() {
  QN.b = $('qt').value;
  const h =
    kindSlot(QN) +
    QN.g
      .filter((t) => !isKind(t))
      .map(
        (t) =>
          `<span class="chip tgc8" style="${col(t)}"><span dir="auto">${esc(t)}</span><button data-qg="${esc(t)}" aria-label="Remove tag ${esc(t)}">×</button></span>`,
      )
      .join('');
  if ($('qgc').innerHTML !== h) $('qgc').innerHTML = h;
  ls('leaves-quick-tags', JSON.stringify(QN.g));
}
function qkTag(t) {
  QN.b = $('qt').value;
  if (t && !tagsOf(QN).includes(t)) QN.g = [...QN.g, t];
  $('qi').value = '';
  qkTags();
}
function quick() {
  if ($('zen').open || $('qk').open) return;
  $('qt').value = ls('leaves-quick') || '';
  $('qi').value = '';
  // With one tag open, a new note gets that tag, and here you can see it and take it off
  QN.g = tag ? [tag] : [];
  if ($('qt').value)
    try {
      const g = JSON.parse(ls('leaves-quick-tags'));
      if (Array.isArray(g)) QN.g = g.map(tagf).filter(Boolean);
    } catch (e) {}
  qkTags();
  $('qk').showModal();
  above();
  grow($('qt'));
  $('qt').focus();
}
const takeQuick = () => {
  // A tag that was typed and not yet added counts too
  qkTag(tagf($('qi').value));
  const q = { b: $('qt').value.trim(), g: QN.g };
  $('qt').value = '';
  QN.g = [];
  ls('leaves-quick', null);
  ls('leaves-quick-tags', null);
  return q;
};
function quickSave() {
  const q = takeQuick();
  if (q.b) {
    const n = add(q);
    draw();
    toast('Saved', () => {
      N = N.filter((x) => x !== n);
      save();
      draw();
    });
  }
}
$('qt').oninput = () => {
  grow($('qt'));
  ls('leaves-quick', $('qt').value);
  // A kind typed with # shows on the button too
  qkTags();
};
$('qi').onkeydown = (e) => {
  if (e.isComposing) return;
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    $('qk').close();
  } else if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const t = tagf($('qi').value);
    qkTag(t);
    // Enter in the empty box goes back to the text
    t ? acFor($('qi')) : $('qt').focus();
  }
};
// Pressing a button here leaves the cursor, and a phone's keyboard, where it is
$('qg').addEventListener('mousedown', (e) => e.target.closest('button') && e.preventDefault());
$('qg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  e.stopPropagation();
  if (b.dataset.kd !== undefined) return kindMenu(b);
  QN.g = QN.g.filter((t) => t !== b.dataset.qg);
  qkTags();
});
$('qt').onkeydown = (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    $('qk').close();
  } else if (!e.isComposing) carry(e);
};
$('qk').addEventListener('close', quickSave);
$('qk').addEventListener('click', (e) => {
  if (e.target === $('qk')) {
    const r = $('qk').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      $('qk').close();
  }
});
const Z = {
    mode: ls('leaves-write') === 'type' ? 'type' : 'focus',
    snd: ls('leaves-keys') !== 'off',
    own: false,
    w0: 0,
    x: 0,
    y: 0,
    s: 1,
    tx: 0,
    ty: 0,
    ts: 1,
    raf: 0,
    idle: 0,
    look: false,
    gx: 0,
    gy: 0,
    cw: 0,
    lt: 0,
    pf: 1,
    pt: 1,
    wide: 1,
    cx: null,
  },
  zen = $('zen'),
  zt = $('zt'),
  zs = $('zs'),
  mk = document.createElement('span'),
  calm = matchMedia('(prefers-reduced-motion:reduce)');
function zenOpen(mode, text, g) {
  if (mode) Z.mode = mode;
  Z.own = false;
  if (text !== undefined || !cur) {
    const n = add({ b: text || '', ...(g && { g }) });
    if ($('ed').open) open(n, true);
    else {
      cur = n;
      Z.own = true;
    }
  }
  zt.value = cur.b;
  $('zn').value = cur.t;
  Z.w0 = words(cur);
  zenMode();
  if (!zen.open) {
    Z.from = document.activeElement;
    zen.showModal();
    // Safari goes on drawing all the notes behind this page, which makes everything slow
    document.body.classList.add('zenon');
  }
  zenMode();
  Z.o = Z.key = null;
  size();
  zt.focus();
  zt.setSelectionRange(zt.value.length, zt.value.length);
  warm();
}
const warm = () => {
  if (Z.mode === 'type' && !calm.matches) {
    Z.s = 0.82;
    Z.pf = 0.08;
  }
  an($('zs'), [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
  place(true);
};
function zenMode() {
  zen.classList.toggle('tw', Z.mode === 'type');
  ls('leaves-write', Z.mode);
  zen.querySelectorAll('.zq button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.z === Z.mode));
  $('zx').textContent = Z.mode === 'type' ? 'Options' : 'Appearance';
  zenTools();
  pan(false);
  count();
  if (zen.open) {
    sameWidth();
    paintLight();
  }
  pill(zen.querySelector('.zq'), zen.querySelector('.zq [aria-pressed=true]'), 'zq');
}
const zenTools = () => ($('zrb').hidden = !(Z.mode === 'type' && lp.fade));
const count = () => {
  const w = words(cur || { b: '' }),
    d = w - Z.w0;
  $('zc').textContent = w + (w === 1 ? ' word' : ' words') + (d > 0 && Z.w0 ? `, ${d} new` : '');
};
function size() {
  const v = window.visualViewport,
    h = v ? v.height : innerHeight;
  zen.style.setProperty('--zh', h + 'px');
  zen.style.setProperty('--zt', (v ? v.offsetTop : 0) + 'px');
  const w = innerWidth;
  Z.lw = (Math.min(620, Math.max(330, w * 0.62)) * lp.r) / 100;
  Z.lt = (Math.min(430, Math.max(300, h * 0.62)) * lp.r) / 100;
  Z.W = w;
  Z.H = h;
  if (zen.open) paintLight();
  if (zen.open) place(true);
}
// While the keyboard slides in, many of these come at once. One a frame is enough.
let sized = 0;
const resized = () => {
  if (!zen.open || sized) return;
  sized = requestAnimationFrame(() => {
    sized = 0;
    if (zen.open) size();
  });
};
addEventListener('resize', resized);
if (window.visualViewport) {
  visualViewport.addEventListener('resize', resized);
  // An iPad can also move the visible part without changing its size
  visualViewport.addEventListener(
    'scroll',
    () => zen.open && zen.style.setProperty('--zt', visualViewport.offsetTop + 'px'),
  );
}
function spot() {
  const T = document.activeElement === $('zn') && !Z.play;
  if (T) {
    const r = $('zn').getBoundingClientRect(),
      z = zs.getBoundingClientRect();
    return [
      r.left + Math.min(r.width / 2, 60 + $('zn').value.length * 8),
      r.bottom - z.top - 10 + zs.scrollTop,
      10,
    ];
  }
  const p = zt.selectionEnd,
    v = zt.value;
  Z.pv = v;
  Z.pe = p;
  zm.replaceChildren(...mirror(v, p), '\u200b');
  // The next letter goes to the left after Arabic or Kurdish, to the right after anything else
  const last = v.slice(0, p).match(/(?:([\u0590-\u08ff\ufb1d-\ufefc])|\p{L})[^\p{L}]*$/u);
  Z.rtl = !!(last && last[1]);
  const cw = parseFloat(getComputedStyle(zm).fontSize) * 0.6;
  if (cw !== Z.cw) $('zu').style.setProperty('--cw', (Z.cw = cw) + 'px');
  const m = mk.getBoundingClientRect(),
    z = zs.getBoundingClientRect();
  return [m.left, m.bottom - z.top + zs.scrollTop, 0];
}
const zm = $('zm');
function place(now) {
  // After a replay the page rests as it is
  if (!zen.open || (Z.play && Z.play.fin)) return;
  const [x, y] = spot(),
    h = zs.clientHeight;
  // The copy has the same lines as the text, so one measurement gives the height as well
  const tall = zm.offsetHeight + 'px';
  if (zt.style.height !== tall) zt.style.height = tall;
  Z.h = h;
  // The lamp comes back gently after a look at older lines
  if (Z.look && !calm.matches) Z.pf = Math.min(Z.pf, 0.2);
  Z.look = false;
  Z.ts = Z.play ? Z.wide || 1 : 1;
  zen.classList.remove('up');
  Z.px = x;
  Z.py = y;
  state();
  Z.sc = Math.max(0, y - h * (!$('zk').hidden && innerWidth <= 820 ? 0.26 : Z.mode === 'type' ? 0.6 : 0.48));
  if (now || calm.matches) {
    zs.scrollTop = Z.sc;
    Z.sc = zs.scrollTop;
    Z.x = x;
    Z.y = y - zs.scrollTop;
    Z.gx = x;
    Z.gy = y;
    if (calm.matches) Z.s = 1;
    light();
    if (!calm.matches) run();
    return;
  }
  run();
}
/* The light is painted once, small, and after that only moved. Safari can move a finished picture quickly,
   but takes far too long to paint a new one over the whole screen for every step. */
const shift8 = (e, x, y, k) => {
  e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${k ? ` scale(${k.toFixed(3)})` : ''}`;
};
const light = () => {
  if (Z.mode === 'type') {
    if (!Z.day) shift8($('zdk'), Z.x - Z.W * 1.25, Z.y - 26 - Z.H * 1.25, Math.max(0.8, Z.s));
    const o = beamNow().toFixed(3);
    if (o !== Z.o) zlc.style.opacity = Z.o = o;
  }
  guide();
};
// The cursor glides to its place in the text, and the lamp in it goes along
function guide() {
  if (Z.mode !== 'type') return;
  const x = Z.gx + (Z.rtl ? -Z.cw : Z.cw) / 2,
    y = Z.gy - zs.scrollTop;
  shift8($('zu'), x, y - 2);
  shift8(zlc, x - Z.lt, y + 14 - Z.lt);
}
// Whether the cursor shows, and whether there is text after it
function state() {
  const on =
    Z.mode === 'type' && (!!Z.play || (document.activeElement === zt && zt.selectionStart === zt.selectionEnd));
  zen.classList.toggle('on', on);
  if (on) zen.classList.toggle('mid', /\S/.test(zt.value.slice(zt.selectionEnd)));
}
const zlc = $('zlc'),
  beamNow = () => Math.min(1, (Z.day ? 0.86 : 0.76 * Z.gl) * Z.pf),
  // A value between points: [place, value, place, value, ...]
  ramp = (t, a) => {
    for (let i = 2; i < a.length; i += 2)
      if (t < a[i]) return a[i - 1] + ((a[i + 1] - a[i - 1]) * (t - a[i - 2])) / (a[i] - a[i - 2]);
    return a[a.length - 1];
  },
  rgb3 = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
function paintLight() {
  const key = [Z.lt, Z.lw, Z.W, Z.H, lp.lamp, lp.room, lp.b, Z.day].join();
  if (key === Z.key || !Z.lt) return;
  Z.key = key;
  const dot = (c, n, f) => {
    c.width = c.height = n;
    const g = c.getContext('2d'),
      m = g.createImageData(n, n);
    for (let j = 0, i = 0; j < n; j++)
      for (let k = 0; k < n; k++, i += 4) {
        const [r, a] = f(((k + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1);
        m.data[i] = r[0];
        m.data[i + 1] = r[1];
        m.data[i + 2] = r[2];
        // A little noise, so that the light has no visible steps
        m.data[i + 3] = a > 0 ? a * 255 + Math.random() : 0;
      }
    g.putImageData(m, 0, 0);
  };
  const la = rgb3(lp.lamp),
    l1 = rgb3(mx2(lp.lamp, '#ffffff', 0.2)),
    rm = rgb3(lp.room),
    T = Z.lt;
  // The beam, open upwards, and the small glow around the cursor
  dot(zlc, 460, (x, y) => {
    const q = Math.hypot(x, y);
    if (q >= 1) return [la, 0];
    const w = (Math.abs(Math.atan2(x, -y)) * 180) / Math.PI,
      far = ramp(q, [0, 1, 0.45, 0.6, 0.75, 0.2, 1, 0]);
    if (Z.day) {
      const a = ramp(w, [0, 1, 32, 1, 66, 0, 180, 0]) * far,
        b = ramp((q * T) / 150, [0, 0.68, 0.45, 0.24, 1, 0]);
      return [rm, 1 - (1 - a) * (1 - b)];
    }
    const a = ramp(w, [0, 0.84, 36, 0.64, 66, 0, 180, 0]) * far,
      b = ramp((q * T) / 190, [0, 0.28, 1, 0]),
      c = ramp((q * T) / 46, [0, 0.83, 0.4, 0.36, 1, 0]),
      u = 1 - (1 - a) * (1 - b),
      all = 1 - (1 - u) * (1 - c),
      k = all ? Math.max(0, (c - 0.36) / 0.47) : 0;
    return [la.map((v, i) => v + (l1[i] - v) * k), all];
  });
  zlc.style.width = zlc.style.height = 2 * T + 'px';
  // The dark around it, which lies over the words far from the lamp
  if (!Z.day) {
    const e = $('zdk');
    dot(e, 256, (x, y) => [
      rm,
      ramp(Math.hypot((x * Z.W * 1.25) / Z.lw, (y * Z.H * 1.25) / (T * 0.95)), [0, 0, 0.26, 0, 0.45, 0.13, 0.65, 0.4, 0.85, 0.6, 1, 0.73]),
    ]);
    e.style.width = Z.W * 2.5 + 'px';
    e.style.height = Z.H * 2.5 + 'px';
  }
  // Small gaps in the letters, as a worn ribbon leaves them
  const c = document.createElement('canvas');
  c.width = c.height = 440;
  const g = c.getContext('2d');
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = Z.day ? mx2(lp.room, '#2c1a14', 0.8) : lp.room;
  g.globalAlpha = Z.day ? 0.28 : 0.34;
  for (let i = 0; i < 330; i++) {
    g.beginPath();
    g.arc(rnd() * 440, rnd() * 440, [0.8, 1, 1.2, 1.6, 2][(rnd() * 5) | 0], 0, 7);
    g.fill();
  }
  zt.parentElement.style.setProperty('--wear', `url(${c.toDataURL()})`);
}
/* An iPad puts three hidden pixels beside the words in a text box. Without them in the copy, lines would break
   elsewhere and the cursor would stand in the wrong place. So this measures what the browser really does. */
function sameWidth() {
  const t = document.createElement('textarea'),
    s = document.createElement('span'),
    c = getComputedStyle(zt),
    css = 'position:absolute;visibility:hidden;left:0;top:0;border:0;margin:0;min-height:0;letter-spacing:0;overflow-wrap:normal;';
  t.style.cssText = css + 'height:1px;resize:none;overflow:hidden;white-space:pre-wrap;box-sizing:border-box;padding:' + c.padding;
  s.style.cssText = css + 'white-space:pre';
  t.style.font = s.style.font = c.font;
  t.tabIndex = -1;
  t.value = s.textContent = 'mm mm mm mm';
  zt.parentElement.append(t, s);
  const w = s.getBoundingClientRect().width,
    one = parseFloat(c.lineHeight) * 1.5;
  let p = 0;
  for (; p < 14; p++) {
    t.style.width = w + p + 0.4 + 'px';
    if (t.scrollHeight < one) break;
  }
  t.remove();
  s.remove();
  zm.style.padding = p && p < 14 ? `0 ${p / 2}px` : '';
}
zs.addEventListener('scroll', () => zen.open && guide(), { passive: true });
function run() {
  if (!Z.raf) {
    Z.was = 0;
    Z.raf = requestAnimationFrame(tick);
  }
}
function tick(now) {
  Z.raf = 0;
  // Some screens show 60 steps a second and an iPad Pro 120. The movement takes the same time on both.
  const f = Z.was ? Math.min(4, Math.max(0.2, (now - Z.was) / 16.7)) : 1,
    part = (k) => 1 - (1 - k) ** f;
  if (!zen.open) return;
  let more = false;
  if (!Z.look) {
    const d = Z.sc - zs.scrollTop,
      b = zs.scrollTop;
    if (Math.abs(d) > 1) {
      zs.scrollTop = b + (Math.abs(d) < 6 ? Math.sign(d) * Math.min(1, Math.abs(d)) : d * part(0.18));
      if (zs.scrollTop !== b) more = true;
    }
  }
  const gx = Z.look ? innerWidth / 2 : Z.px,
    gy = Z.look ? Z.h * 0.62 : Z.py - zs.scrollTop;
  Z.x += (gx - Z.x) * part(0.26);
  Z.y += (gy - Z.y) * part(0.26);
  // At the end of a replay the light opens slowly
  Z.s += (Z.ts - Z.s) * part(Z.play && Z.play.fin ? 0.022 : Z.play ? 0.05 : 0.12);
  Z.pf += ((Z.play ? Z.pt : 1) - Z.pf) * part(Z.play ? 0.055 : 0.11);
  if (Math.abs((Z.play ? Z.pt : 1) - Z.pf) > 0.006) more = true;
  Z.gx += (Z.px - Z.gx) * part(0.42);
  Z.gy += (Z.py - Z.gy) * part(0.42);
  if (Math.abs(Z.px - Z.gx) + Math.abs(Z.py - Z.gy) > 0.3) more = true;
  else {
    Z.gx = Z.px;
    Z.gy = Z.py;
  }
  if (Math.abs(gx - Z.x) + Math.abs(gy - Z.y) > 0.4 || Math.abs(Z.ts - Z.s) > 0.004) more = true;
  light();
  if (more) {
    Z.was = now;
    Z.raf = requestAnimationFrame(tick);
  }
}
// Scrolling back lifts the lamp, so older lines can be read
const lift = () => {
  if (Z.mode !== 'type') return;
  if (Z.play) {
    Z.play.held = true;
    if (Z.play.fin) return;
    if (Z.play.on || Z.play.last) replayPause(false);
  }
  Z.look = true;
  Z.ts = 2.3;
  zen.classList.add('up');
  run();
};
zs.addEventListener('wheel', lift, { passive: true });
zs.addEventListener('touchmove', lift, { passive: true });
const wake = () => {
  zen.classList.remove('busy');
  clearTimeout(Z.idle);
};
zen.addEventListener('mousemove', (e) => {
  if (e.movementX || e.movementY) wake();
});
zen.addEventListener('pointerdown', wake);
function strike(kind) {
  zen.classList.add('busy');
  clearTimeout(Z.idle);
  Z.idle = setTimeout(wake, 3500);
  if (Z.mode !== 'type') return;
  if (!calm.matches && kind !== 'space')
    zen
      .querySelector('.zub')
      .animate(
        kind === 'key'
          ? [
              { transform: 'translateY(12px)' },
              { transform: 'translateY(-16px)', offset: 0.35 },
              { transform: 'translateY(12px)' },
            ]
          : [{ transform: 'translateY(20px)' }, { transform: 'translateY(12px)' }],
        { duration: 130, easing: 'ease-out' },
      );
  if (!calm.matches)
    // More light, not brighter colours: those would turn an amber lamp green
    zlc.animate([{ opacity: Math.min(1, beamNow() * 1.32) }, { opacity: beamNow() }], {
      duration: kind === 'line' ? 420 : 190,
      easing: 'ease-out',
    });
  if (Z.snd) clack(kind);
}
function clack(k) {
  try {
    const c = Z.cx || (Z.cx = new (window.AudioContext || webkitAudioContext)());
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime,
      hit = (at, f, len, v) => {
        const n = Math.floor(c.sampleRate * len),
          b = c.createBuffer(1, n, c.sampleRate),
          d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 5;
        const s = c.createBufferSource(),
          q = c.createBiquadFilter(),
          g = c.createGain();
        s.buffer = b;
        q.type = 'bandpass';
        q.frequency.value = f * (0.92 + Math.random() * 0.16);
        q.Q.value = 1.1;
        g.gain.value = v;
        s.connect(q).connect(g).connect(c.destination);
        s.start(at);
      };
    if (k === 'line') {
      for (let i = 0; i < 7; i++) hit(t + i * 0.022, 1500, 0.02, 0.12);
      const o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = 2093;
      g.gain.setValueAtTime(0.09, t + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g).connect(c.destination);
      o.start(t + 0.16);
      o.stop(t + 1.15);
    } else if (k === 'space') hit(t, 420, 0.06, 0.5);
    else {
      hit(t, 2600, 0.035, 0.42);
      hit(t + 0.004, 300, 0.05, 0.55);
      if (k === 'back') hit(t + 0.03, 900, 0.03, 0.2);
    }
  } catch (e) {}
}
zt.oninput = (e) => {
  // While a note replays, the page shows only a part of it. That part must never be saved.
  if (Z.play) return;
  if (e && e.isTrusted && !putting && hard()) {
    const k = kept(cur.b, zt.value, e);
    if (k) {
      zt.value = k[0];
      zt.setSelectionRange(k[1], k[1]);
    }
  }
  cur.b = zt.value;
  touch();
  count();
  place();
  const d = e && e.data,
    k = (e && e.inputType) || '';
  strike(
    !e || /Line|Paragraph/.test(k) || d === '\n'
      ? 'line'
      : /^delete/.test(k)
        ? 'back'
        : d === ' '
          ? 'space'
          : 'key',
  );
};
zt.onkeydown = (e) => {
  if (!e.isComposing) carry(e);
};
$('zn').oninput = () => {
  if (Z.play) return;
  $('et').value = $('zn').value;
  $('et').oninput();
  strike('key');
  place();
};
$('zn').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === 'ArrowDown') {
    e.preventDefault();
    zt.focus();
    if (e.key === 'Enter') strike('line');
    place();
  }
};
$('zn').onfocus = () => place();
zt.addEventListener('blur', () => zen.open && state());
// Letters change width when their font arrives
document.fonts && document.fonts.addEventListener('loadingdone', () => zen.open && place(true));
document.addEventListener('selectionchange', () => {
  // Typing has already placed the cursor by the time this comes
  if (zen.open && document.activeElement === zt && !Z.look) {
    if (zt.selectionStart !== zt.selectionEnd || Z.pe !== zt.selectionEnd || Z.pv !== zt.value) place();
    else state();
  }
});
zt.addEventListener('pointerup', () => setTimeout(() => place(), 0));
zen.addEventListener('close', () => {
  document.body.classList.remove('zenon');
  if (Z.from && Z.from.isConnected && document.activeElement === document.body) Z.from.focus({ preventScroll: true });
  Z.from = null;
  wake();
  if (Z.play) replayStop();
  if (!cur) return;
  const n = cur;
  if (Z.own) {
    cur = null;
    Z.own = false;
    if (!n.t && !n.b.trim()) N = N.filter((x) => x !== n);
    else toast('Saved');
    save();
    draw();
  } else {
    $('et').value = n.t;
    $('ex').value = n.b;
    write = !n.b.trim();
    ed();
    draw();
  }
});
for (const D0 of [zen, $('qk')])
  D0.addEventListener('click', (e) => {
    const b = e.target.closest('[data-z]');
    if (!b) return;
    e.stopPropagation();
    const z = b.dataset.z;
    if (z === 'qsave') $('qk').close();
    else if (z === 'qfocus' || z === 'qtype') {
      const q = takeQuick();
      $('qk').close();
      zenOpen(z === 'qtype' ? 'type' : 'focus', q.b, q.g);
    } else if (z === 'done') zen.close();
    else if (z === 'ribbon') {
      freshRibbon();
      zt.focus();
    }
    else if (z === 'pan') {
      if (Z.mode === 'type') {
        pan($('zk').hidden);
        if ($('zk').hidden) zt.focus();
      } else lookOpen();
    } else if (z !== Z.mode) {
      Z.mode = z;
      zenMode();
      zt.focus();
      warm();
    } else zt.focus();
  });
Object.assign(A, {
  quick,
  write: () => menu(),
  zen: () => zenOpen(),
  newfocus: () => zenOpen('focus', ''),
  newtype: () => zenOpen('type', ''),
});
document.addEventListener('keydown', (e) => {
  if (
    e.key.toLowerCase() === 'q' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
    !document.querySelector('dialog:modal')
  ) {
    e.preventDefault();
    quick();
  }
});
// The lamp: colours of the typewriter
const LP = [
  ['candle', 'Candle', '#f0a848', '#ffffff', '#000000'],
  ['moon', 'Moonlight', '#7fb0ff', '#ffffff', '#02050d'],
  ['green', 'Terminal', '#46f58a', '#eafff1', '#010803'],
  ['ember', 'Ember', '#ff5b38', '#ffffff', '#090201'],
  ['violet', 'Violet', '#b78bff', '#ffffff', '#06030d'],
  ['paper', 'Paper', '#ffc978', '#23150a', '#f3e6cb'],
  ['rose', 'Rose', '#ff9db8', '#33141f', '#f6dbe3'],
  ['sage', 'Sage', '#a9d68c', '#17260f', '#dfe9d8'],
  ['sky', 'Sky', '#8cc4f2', '#10202e', '#d9e6f1'],
];
let lp = { p: 'candle', lamp: '#f0a848', word: '#ffffff', room: '#000000', b: 45, r: 100 };
try {
  lp = { ...lp, ...JSON.parse(ls('leaves-lamp') || '{}') };
} catch (e) {}
const mx2 = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.substr(i, 2), 16) * k + parseInt(b.substr(i, 2), 16) * (1 - k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
function lamp() {
  const s = (k, v) => zen.style.setProperty('--' + k, v),
    L = lp.lamp,
    b = lp.b / 100,
    K = '#000000',
    W = '#ffffff',
    up = Math.min(1, 0.72 + b * 0.62);
  s('la', L);
  s('wd', lp.word);
  s('rm', lp.room);
  s('l1', mx2(L, W, 0.2));
  s('l2', mx2(L, W, 0.52));
  s('l3', mx2(L, K, Math.min(1, up)));
  s('l4', mx2(L, K, 0.42 + b * 0.55));
  s('l5', mx2(L, K, 0.22 + b * 0.5));
  s('l6', mx2(L, K, 0.1 + b * 0.42));
  const light = Look.con(lp.room, '#000000') > 6;
  Z.day = light;
  zen.classList.toggle('day', light);
  // On paper the sheet is dim, and the beam shows its real colour
  s('dim', mx2(lp.room, '#2c1a14', 0.6 + b * 0.12));
  s('g1', light ? lp.word : mx2(L, W, 0.2));
  s('g2', light ? mx2(lp.word, L, 0.6) : mx2(L, K, Math.min(1, up)));
  Z.gl = 0.45 + b * 1.22;
  s('gl', (light ? 0.22 : 1) * Z.gl);
  s('b1', mx2(L, W, 0.45));
  s('b2', mx2(L, '#0a0a0a', 0.24));
  s('b3', light ? '#120d08' : mx2(lp.room, K, 0.9));
  s('b4', mx2(L, '#121212', 0.09));
  if (zen.open) {
    paintLight();
    run();
  }
}
function pan(o) {
  const k = $('zk'),
    was = !k.hidden;
  k.hidden = !o;
  $('zx').setAttribute('aria-expanded', !!o);
  $('zk').scrollTop = 0;
  if (o) {
    if (innerWidth <= 820) document.activeElement.blur();
    panDraw();
  }
  if (was !== !!o && zen.open) place();
}
function panDraw() {
  $('zk').innerHTML =
    `<div class="lps">${LP.map(([id, l, a, w, r]) => `<button data-p2="${id}" aria-pressed="${lp.p === id}"><span style="background:radial-gradient(ellipse 60% 70% at 50% 100%,${a}${Look.con(r, '#000000') > 6 ? '99' : '66'},transparent),${r};color:${Look.con(r, '#000000') > 6 ? w : mx2(a, '#ffffff', 0.55)}">Aa</span>${l}</button>`).join('')}</div><div class="lpc">${[
      ['lamp', 'Lamp'],
      ['word', 'Words'],
      ['room', 'Room'],
    ]
      .map(([k, l]) => `<label><input type="color" data-lc="${k}" value="${lp[k]}">${l}</label>`)
      .join(
        '',
      )}</div><label class="lpr">Brightness<input type="range" data-lr="b" min="10" max="90" value="${lp.b}"></label><label class="lpr">Spread<input type="range" data-lr="r" min="60" max="200" value="${lp.r}"></label><div class="lpx">${[
      ['hard', 'No going back', 'Backspace crosses out instead of deleting'],
      ['fade', 'Fading ribbon', 'The ink gets paler until you put in a fresh ribbon'],
      ['sent', 'Light one sentence', 'The rest of the page goes dim'],
    ]
      .map(
        ([k, l, d]) =>
          `<button role="switch" data-p6="${k}" aria-checked="${!!lp[k]}"><span>${l}<small>${d}</small></span><i></i></button>`,
      )
      .join('')}</div><div class="lpb"><button data-p3="replay">Replay</button><button data-p3="snd" aria-pressed="${Z.snd}">${Z.snd ? 'Sound on' : 'Sound off'}</button><button data-p3="reset">Reset</button></div>`;
}
$('zk').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  e.stopPropagation();
  const p = LP.find((x) => x[0] === b.dataset.p2);
  if (b.dataset.p3 === 'replay') {
    pan(false);
    return replay(false);
  }
  if (b.dataset.p6) lp[b.dataset.p6] = !lp[b.dataset.p6];
  else if (p) lp = { ...lp, p: p[0], lamp: p[2], word: p[3], room: p[4] };
  else if (b.dataset.p3 === 'snd') {
    Z.snd = !Z.snd;
    ls('leaves-keys', Z.snd ? 'on' : 'off');
    if (Z.snd) clack('key');
  } else lp = { ...lp, p: 'candle', lamp: LP[0][2], word: LP[0][3], room: LP[0][4], b: 45, r: 100 };
  const f = b.dataset.p6 ? `[data-p6=${b.dataset.p6}]` : b.dataset.p2 ? `[data-p2=${b.dataset.p2}]` : `[data-p3=${b.dataset.p3}]`;
  ls('leaves-lamp', JSON.stringify(lp));
  lamp();
  if (zen.open) light();
  size();
  zenTools();
  const y = $('zk').scrollTop;
  panDraw();
  $('zk').querySelector(f).focus({ preventScroll: true });
  $('zk').scrollTop = y;
});
$('zk').addEventListener('input', (e) => {
  const d = e.target.dataset;
  if (d.lc) {
    lp[d.lc] = e.target.value;
    lp.p = 'own';
    $('zk')
      .querySelectorAll('[data-p2]')
      .forEach((b) => b.setAttribute('aria-pressed', 'false'));
  } else if (d.lr) lp[d.lr] = +e.target.value;
  ls('leaves-lamp', JSON.stringify(lp));
  lamp();
  if (zen.open) light();
  size();
});
zen.addEventListener('cancel', (e) => {
  if (!$('zk').hidden) {
    e.preventDefault();
    pan(false);
    zt.focus();
  }
});
zt.addEventListener('focus', () => {
  if (innerWidth <= 820 && !$('zk').hidden) pan(false);
});
lamp();
// One Write button: tap to choose, hold for a quick note straight away
const WR = [
  ['quick', 'bolt', 'Quick note'],
  ['new', 'pen', 'Full note'],
  ['newfocus', 'full', 'Focus page'],
  ['newtype', 'type', 'Typewriter'],
  ['list', 'list', 'List'],
  ['newink', 'nib', 'Handwriting'],
  ['pic', 'pic', 'Photo'],
];
function menu() {
  const w = $('wm'),
    b = [...document.querySelectorAll('[data-a=write]')].find(
      (x) => x.offsetParent || x.getClientRects().length,
    ),
    r = b.getBoundingClientRect(),
    low = innerWidth <= 820;
  w.innerHTML = WR.map(([a, i, l]) => `<button data-w="${a}">${ico(i)}${l}</button>`).join('');
  Object.assign(
    w.style,
    low
      ? { inset: `auto ${Math.max(12, innerWidth - r.right)}px ${innerHeight - r.top + 12}px auto` }
      : { inset: `${r.bottom + 8}px ${innerWidth - r.right}px auto auto` },
  );
  w.showModal();
}
$('wm').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-w]');
  if (b || e.target === $('wm')) $('wm').close();
  if (b) A[b.dataset.w]();
});
let hold = 0,
  held = false;
document.addEventListener('pointerdown', (e) => {
  held = false;
  if (!e.target.closest('[data-a=write]')) return;
  clearTimeout(hold);
  hold = setTimeout(() => {
    held = true;
    quick();
  }, 420);
});
['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, () => clearTimeout(hold)));
document.addEventListener(
  'click',
  (e) => {
    if (held) {
      held = false;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('[data-a=write]')) e.preventDefault();
});
const above = () => {
  const v = window.visualViewport;
  $('qk').style.setProperty('--qb', (v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0) + 'px');
};
if (window.visualViewport) {
  visualViewport.addEventListener('resize', above);
  visualViewport.addEventListener('scroll', above);
}

let keepY = 0;
