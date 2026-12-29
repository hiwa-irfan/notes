/* Typewriter extras: no going back, a ribbon that fades, light on one sentence, and replay */

/* No going back. Backspace crosses out: the letters stay in the note between ~~ and ~~, as in other markdown apps. */
const SPAN = /~~([^~\n]+)~~/g,
  hard = () => !!lp.hard && Z.mode === 'type' && !Z.play;
// Is there a crossed-out part that ends right here? Gives where it starts.
const spanEnds = (line) => {
  if (!line.endsWith('~~') || line.length < 5 || line.split('~~').length % 2 === 0) return -1;
  return line.lastIndexOf('~~', line.length - 4);
};
// One more letter before the cursor is crossed out. At the start of a line there is nothing to cross out.
function backOne(t, c) {
  const L = t.lastIndexOf('\n', c - 1) + 1;
  let before = c ? t.slice(L, c) : '',
    inner = '',
    got = false;
  const swallow = () => {
    const o = spanEnds(before);
    if (o < 0) return;
    inner = before.slice(o + 2, -2) + inner;
    before = before.slice(0, o);
  };
  swallow();
  while (!got) {
    // A letter with everything that belongs to it, such as vowel marks
    const ch = (before.match(/(?:\P{M}|^)\p{M}*$/u) || [''])[0];
    if (!ch) break;
    inner = ch + inner;
    before = before.slice(0, -ch.length);
    got = /\S/.test(ch);
    swallow();
  }
  if (!got) return null;
  const s = t.slice(0, L) + before + '~~' + inner + '~~';
  return [s + t.slice(c), s.length];
}
// Any part of the text, over several lines too
function crossOut(t, a, b) {
  let o = '',
    at = 0,
    end = b;
  for (const line of t.split('\n')) {
    const z = at + line.length;
    if (at) o += '\n';
    if (z < a || at > b) o += line;
    else {
      let s = Math.max(0, a - at),
        e = Math.min(line.length, b - at);
      for (const m of line.matchAll(SPAN))
        if (m.index <= e && m.index + m[0].length >= s) {
          s = Math.min(s, m.index);
          e = Math.max(e, m.index + m[0].length);
        }
      const w = line
        .slice(s, e)
        .replace(/~~/g, '')
        .match(/^(\s*)([^]*?)(\s*)$/);
      o += line.slice(0, s) + w[1] + (w[2] ? '~~' + w[2] + '~~' : '') + w[3];
      end = o.length;
      o += line.slice(e);
    }
    at = z + 1;
  }
  return [o, end];
}
// Compares the text before and after a change. Gives the text to keep instead, or nothing when the change is fine.
function kept(old, now, e) {
  const c = zt.selectionStart,
    tail = now.slice(c);
  if (!old.endsWith(tail)) return null;
  const b = old.length - tail.length;
  let a = 0;
  while (a < c && a < b && old[a] === now[a]) a++;
  const gone = old.slice(a, b),
    put = now.slice(a, c),
    type = e.inputType || '';
  if (!gone) return null;
  if (put) {
    // Typing over selected words crosses them out first. A word that the keyboard corrects may change.
    if (!Z.sel || !/^insert(Text|FromPaste|LineBreak|Paragraph)$/.test(type)) return null;
    const [t, p] = crossOut(old, a, b);
    return [t.slice(0, p) + put + t.slice(p), p + put.length];
  }
  if (Z.sel || /Forward/.test(type)) return crossOut(old, a, b);
  let r = [old, b];
  for (let n = Math.max(1, [...gone.replace(/~~|\s/g, '')].length); n > 0; n--) {
    const x = backOne(...r);
    if (!x) break;
    r = x;
  }
  return r;
}
addEventListener(
  'beforeinput',
  (e) => {
    if (e.target !== zt) return;
    Z.sel = zt.selectionEnd > zt.selectionStart;
    if (!hard()) return;
    if (/^history/.test(e.inputType)) e.preventDefault();
    // The helper that removes a pair of brackets has to stay out of it
    if (/^delete/.test(e.inputType)) e.stopPropagation();
  },
  true,
);

/* The hidden copy of the text shows the lines through what is crossed out */
function copyText(v, a, b) {
  const o = [];
  let i = a;
  if (Z.mode === 'type' && v.includes('~~'))
    for (const m of v.matchAll(SPAN)) {
      const s = Math.max(a, m.index),
        e = Math.min(b, m.index + m[0].length);
      if (e <= s) continue;
      o.push(v.slice(i, s));
      const x = document.createElement('s');
      x.textContent = v.slice(s, e);
      o.push(x);
      i = e;
    }
  o.push(v.slice(i, b));
  return o;
}
// Where a place in the text is, measured from the top of the page
function lineAt(a, b = a) {
  const w = document.createTreeWalker(zm, NodeFilter.SHOW_TEXT),
    r = document.createRange();
  let n,
    at = 0,
    on = false;
  while ((n = w.nextNode())) {
    const z = at + n.data.length;
    if (!on && a <= z) {
      r.setStart(n, a - at);
      on = true;
    }
    if (on && b <= z) {
      r.setEnd(n, b - at);
      break;
    }
    at = z;
  }
  return r;
}

/* A ribbon that fades: what you type gets paler, until you put in a fresh one. Only how it looks, never the note. */
const INK = 1500,
  pale = (u) => 1 - 0.55 * Math.min(1, u / INK);
let RB = { id: null, seg: [] };
function ribbon() {
  const len = zt.value.length;
  if (RB.id !== cur.id) RB = { id: cur.id, seg: [{ p: len, u: +ls('leaves-ribbon') || 0 }] };
  for (const s of RB.seg) s.p = Math.min(s.p, len);
  const s = RB.seg[RB.seg.length - 1],
    used = s.u + len - s.p;
  ls('leaves-ribbon', Math.round(used));
  $('zrb').classList.toggle('low', used > INK * 0.8);
  return used;
}
function freshRibbon() {
  if (!cur) return;
  ribbon();
  RB.seg.push({ p: zt.value.length, u: 0 });
  ls('leaves-ribbon', 0);
  if (Z.snd) clack('line');
  place();
}
function fadeStops(top) {
  const v = zt.value,
    len = v.length,
    o = ['#000 0'],
    y = (p, low) => {
      const r = lineAt(p).getBoundingClientRect();
      return ((low ? r.bottom + 6 : r.top - 6) - top).toFixed(0);
    },
    stop = (a, h) => o.push(`rgb(0 0 0/${a.toFixed(3)}) calc(var(--sy,0px) + ${h}px)`);
  RB.seg.forEach((s, i) => {
    const e = i + 1 < RB.seg.length ? RB.seg[i + 1].p : len;
    if (e < s.p || (e === s.p && (!i || i + 1 < RB.seg.length))) return;
    // A fresh ribbon shows at once, on the whole line. In a note from before, the old lines keep their ink.
    const h = y(s.p, !i && s.p > 0 && v[s.p - 1] !== '\n');
    stop(i ? pale(RB.seg[i - 1].u + s.p - RB.seg[i - 1].p) : 1, h);
    stop(pale(s.u), h);
    const full = s.p + INK - s.u;
    if (full > s.p && full < e) stop(pale(INK), y(full));
    // It ends where the next ribbon begins: above the line that got a fresh one
    stop(pale(s.u + e - s.p), y(e, i + 1 === RB.seg.length));
  });
  return `linear-gradient(${o.join(',')}${o.length < 2 ? ',#000' : ''})`;
}

/* Light on one sentence */
function sentence(v, p) {
  // Right after a full stop the last sentence keeps its light, until the next one begins
  while (p > 0 && /\s/.test(v[p - 1])) p--;
  const cut = /[.!?؟…][)\]"'”’»]*(?=\s)|\n/g;
  let a = 0,
    b = v.length;
  for (let m; (m = cut.exec(v)); ) {
    const e = m[0] === '\n' ? m.index : m.index + m[0].length;
    if (e >= p) {
      b = e;
      break;
    }
    a = m.index + m[0].length;
  }
  while (a < b && /\s/.test(v[a])) a++;
  return a < b ? [a, b] : null;
}
function sentenceLight(top) {
  const S = sentence(zt.value, zt.selectionEnd);
  if (!S) return false;
  const L = [];
  for (const r of lineAt(...S).getClientRects()) {
    if (!r.width) continue;
    const l = L.find((x) => Math.abs(x.t + x.b - r.top - r.bottom) < 12);
    if (l) {
      l.l = Math.min(l.l, r.left);
      l.r = Math.max(l.r, r.right);
    } else L.push({ l: r.left, r: r.right, t: r.top, b: r.bottom });
  }
  if (!L.length) return false;
  L.sort((a, b) => a.t - b.t);
  // First line, last line, and everything between them as one block
  const box = [L[0], L[L.length - 1]];
  if (L.length > 2) {
    const M = L.slice(1, -1);
    box.push({
      l: Math.min(...M.map((x) => x.l)),
      r: Math.max(...M.map((x) => x.r)),
      t: M[0].t,
      b: M[M.length - 1].b,
    });
  } else box.push(box[0]);
  const left = zs.getBoundingClientRect().left;
  box.forEach((x, i) => {
    zen.style.setProperty(
      `--p${i}`,
      `${(x.l - left - 3).toFixed(1)}px calc(var(--sy,0px) + ${(x.t - top - 5).toFixed(1)}px)`,
    );
    zen.style.setProperty(`--q${i}`, `${(x.r - x.l + 8).toFixed(1)}px ${(x.b - x.t + 10).toFixed(1)}px`);
  });
  return true;
}
// Runs each time the cursor finds its place
function extras(title) {
  const type = Z.mode === 'type',
    top = zs.getBoundingClientRect().top - zs.scrollTop;
  zen.classList.toggle('sent', !!(type && lp.sent && !title && sentenceLight(top)));
  let f = '';
  if (type && lp.fade && !Z.play && cur) {
    ribbon();
    f = fadeStops(top);
  }
  f ? zen.style.setProperty('--fd', f) : zen.style.removeProperty('--fd');
}

/* Replay: the note types itself again, as a small performance. The note is only read, never changed. */
// Every step knows how long it rests afterwards. The rhythm comes from the words.
function replayOps(b) {
  const O = [],
    lines = b.split('\n'),
    full = lines.filter((l) => l.trim()),
    mid = full.map((l) => l.length).sort((x, y) => x - y)[full.length >> 1] || 0,
    poem = full.length > 2 && mid < 46,
    any = (a, z) => a + Math.random() * (z - a);
  let at = 0;
  const plain = (to) => {
    for (const ch of b.slice(at, to)) {
      at += ch.length;
      O.push({ i: at, ch });
    }
  };
  for (const m of b.matchAll(SPAN)) {
    plain(m.index);
    // Crossed-out words are typed first, and then crossed out
    const L = [...m[1]];
    L.forEach((ch, j) => O.push({ i: at, s: L.slice(0, j + 1).join(''), ch }));
    O[O.length - 1].stop = any(520, 760);
    L.forEach((ch, j) =>
      O.push({
        i: at,
        s: L.slice(0, L.length - j - 1).join('') + '~~' + L.slice(L.length - j - 1).join('') + '~~',
        ch: '',
        x: j + 1,
        w: any(70, 105),
      }),
    );
    O[O.length - 1].stop = any(260, 420);
    at += m[0].length;
    O.push({ i: at, ch: '', quiet: true, w: 0 });
  }
  plain(b.length);
  // How far into its sentence each letter is, and how long that sentence is
  let from = 0;
  // The space before the last word
  let last = O.length - 1;
  while (last >= 0 && !/\S/.test(O[last].ch)) last--;
  while (last >= 0 && !/\s/.test(O[last].ch)) last--;
  let word = 1;
  for (let k = 0; k < O.length; k++) {
    const o = O[k],
      nx = O[k + 1];
    if (o.w !== undefined) continue;
    const ends = o.ch === '\n' || (/[.!?؟…]/.test(o.ch) && (!nx || /\s/.test(nx.ch)));
    if (k === from || O[k - 1].len === undefined) {
      let z = k;
      while (z < O.length - 1 && !(O[z].ch === '\n' || (/[.!?؟…]/.test(O[z].ch) && /\s/.test(O[z + 1].ch)))) z++;
      o.len = z - k + 1;
      o.from = k;
    } else {
      o.len = O[k - 1].len;
      o.from = O[k - 1].from;
    }
    // A long sentence gathers speed and slows down again before its end. Short lines and poems take their time.
    const rush = 1 - 0.5 * Math.min(1, o.len / 150) * Math.sin((Math.PI * (k - o.from)) / Math.max(1, o.len)),
      slow = poem || o.len < 28 ? 112 : 88;
    if (/\s/.test(o.ch)) {
      word = any(0.82, 1.2);
      let n = 0;
      while (O[k + 1 + n] && /[\p{L}\p{M}]/u.test(O[k + 1 + n].ch)) n++;
      // A moment to look for a big word
      if (n > 8 && Math.random() < 0.65) o.stop = any(190, 400);
    }
    o.w = slow * rush * word * any(0.72, 1.28);
    if (k > last && last >= 0) o.w *= 1.55;
    if (k === last) o.stop = Math.max(o.stop || 0, 420);
    if (o.ch === '\n') o.stop = nx && nx.ch === '\n' ? any(700, 900) : k && O[k - 1].ch === '\n' ? any(420, 620) : poem ? any(430, 620) : any(300, 430);
    else if (ends) o.stop = /[?؟…]/.test(o.ch) ? any(680, 900) : any(440, 620);
    else if (/[,;:،؛—–]/.test(o.ch)) o.stop = any(190, 290);
    if (ends) from = k + 1;
  }
  return O;
}
const RATES = [0.25, 0.5, 0.75, 1, 2, 5, 12],
  rateNow = () => {
    const r = +ls('leaves-rate');
    return RATES.includes(r) ? r : 0;
  };
function replay(note) {
  if (!cur) return;
  if (!cur.b.trim()) return toast('There are no words to replay yet.');
  const was = Z.mode;
  if (!zen.open) zenOpen('type');
  else if (Z.mode !== 'type') {
    Z.mode = 'type';
    zenMode();
  }
  ls('leaves-write', was);
  pan(false);
  const b = cur.b;
  Z.play = { note, was, b, O: replayOps(b), n: 0, rate: rateNow() || (b.length > 6000 ? 12 : b.length > 2500 ? 5 : 1), on: true, t: 0 };
  zt.readOnly = $('zn').readOnly = true;
  zen.classList.add('play');
  $('zpl').hidden = $('zps').hidden = false;
  zt.value = '';
  zt.focus();
  place(true);
  // The lamp comes up from almost nothing
  if (!calm.matches) Z.pf = 0.05;
  mood(0.8, 1);
  ambience();
  replayDraw();
  Z.play.t = setTimeout(replayStep, 1200);
}
function replayDraw() {
  const p = Z.play,
    q = (k) => $('zpl').querySelector(`[data-zp=${k}]`),
    end = p.n >= p.O.length,
    a = AMB.find((x) => x[0] === (lp.amb || '')) || AMB[0];
  $('zps').textContent = a[1];
  $('zps').setAttribute('aria-label', 'Background sound: ' + (a[0] ? a[1] : 'none'));
  q('pause').textContent = end ? 'Again' : p.on ? 'Pause' : 'Go on';
  q('rate').textContent = p.rate + '×';
  q('slow').disabled = p.rate === RATES[0];
  q('fast').disabled = p.rate === RATES[RATES.length - 1];
  q('end').hidden = end;
}
function replayShow() {
  const p = Z.play,
    o = p.O[p.n - 1];
  zt.value = p.n >= p.O.length ? p.b : o ? p.b.slice(0, o.i) + (o.s || '') : '';
  zt.setSelectionRange(zt.value.length, zt.value.length);
  place();
}
// The light plays along: low while the writing rests, higher when it runs
function mood(beam, wide) {
  if (calm.matches) beam = wide = 1;
  Z.pt = beam;
  Z.ts = Z.wide = wide;
  run();
}
function replayStep() {
  const p = Z.play;
  if (!p || !p.on) return;
  let wait = 0,
    kind = '',
    heat = 0;
  // At high speed several letters go into one step
  while (wait < 26 && p.n < p.O.length) {
    const o = p.O[p.n++];
    if (!o.quiet) kind = o.ch === '\n' ? 'line' : kind || (o.ch === ' ' ? 'space' : 'key');
    wait += (o.w + (o.stop || 0)) / p.rate;
    heat = o.stop ? 0 : Math.max(0, Math.min(1, (115 - o.w) / 75));
    // The light trembles once at a crossed-out word. Never often enough to disturb.
    if (o.x === 1 && !calm.matches && performance.now() - (p.shook || 0) > 900) {
      p.shook = performance.now();
      Z.pf = 0.3;
    }
  }
  if (wait > 330) mood(0.42, 0.86);
  else mood(0.74 + 0.26 * heat, 1 + 0.16 * heat);
  replayShow();
  if (kind) strike(kind);
  if (p.n >= p.O.length) {
    p.on = false;
    p.last = true;
    mood(0.5, 0.95);
    hush(5);
    replayDraw();
    p.t = setTimeout(replayEnd, 1300);
  } else p.t = setTimeout(replayStep, wait);
}
// The end: the lamp opens slowly until the whole page is there, with the day it was written above it
function replayEnd(fast) {
  const p = Z.play;
  if (!p || p.fin) return;
  p.fin = true;
  p.last = false;
  clearTimeout(p.t);
  hush(fast === true ? 1 : 5);
  replayDraw();
  zen.classList.add('fin');
  $('zdt').textContent = cur ? full8(made(cur)) : '';
  $('zdt').style.top = (cur && cur.t ? $('zn').offsetTop : zt.parentElement.offsetTop) - 36 + 'px';
  Z.look = true;
  Z.ts = 4;
  Z.pt = 1;
  zen.classList.add('up');
  const a = zs.scrollTop,
    top = cur && cur.t ? $('zn').offsetTop : zt.parentElement.offsetTop,
    tall = zt.parentElement.offsetTop + zt.offsetHeight - top,
    // A short piece ends up in the middle, a longer one at its beginning
    b = Math.max(0, top - Math.max(innerWidth <= 820 ? 92 : 104, (zs.clientHeight - tall) / 2)),
    far = Math.abs(a - b) > zs.clientHeight * 4;
  run();
  if (calm.matches || fast === true) zs.scrollTop = b;
  else if (far) {
    an(zs, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease', fill: 'forwards' });
    p.t = setTimeout(() => {
      zs.scrollTop = b;
      zs.getAnimations().forEach((x) => x.cancel());
      an(zs, [{ opacity: 0 }, { opacity: 1 }], { duration: 1500, easing: 'ease' });
    }, 620);
  } else {
    const t0 = performance.now(),
      T = 2600,
      go = (t) => {
        if (Z.play !== p || !p.fin || p.held) return;
        const k = Math.min(1, (t - t0) / T);
        zs.scrollTop = a + (b - a) * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
        if (k < 1) requestAnimationFrame(go);
      };
    requestAnimationFrame(go);
  }
}
const finOff = () => {
  zen.classList.remove('fin', 'up');
  zs.getAnimations().forEach((x) => x.cancel());
  Z.look = false;
  Z.pt = 1;
  Z.wide = 1;
};

/* Quiet sound behind a replay, made on the device from plain noise */
const AMB = [
  ['', 'No background sound'],
  ['rain', 'Rain'],
  ['fire', 'Fireplace'],
];
let amb = null;
function hush(sec) {
  const a = amb;
  amb = null;
  if (!a) return;
  clearTimeout(a.t);
  try {
    const t = a.c.currentTime;
    a.g.gain.cancelScheduledValues(t);
    a.g.gain.setValueAtTime(a.g.gain.value, t);
    a.g.gain.linearRampToValueAtTime(0, t + sec);
    a.s.stop(t + sec + 0.1);
  } catch (e) {}
}
function ambience() {
  const kind = lp.amb;
  if (!kind || amb) return;
  try {
    const c = Z.cx || (Z.cx = new (window.AudioContext || webkitAudioContext)());
    if (c.state === 'suspended') c.resume();
    const g = c.createGain(),
      n = c.sampleRate * 5,
      b = c.createBuffer(1, n, c.sampleRate),
      d = b.getChannelData(0),
      s = c.createBufferSource(),
      f = (type, hz) => {
        const q = c.createBiquadFilter();
        q.type = type;
        q.frequency.value = hz;
        return q;
      };
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    s.buffer = b;
    s.loop = true;
    const bed = c.createGain();
    if (kind === 'rain') {
      bed.gain.value = 0.05;
      s.connect(f('highpass', 700)).connect(f('lowpass', 5200)).connect(bed).connect(g);
    } else {
      bed.gain.value = 0.55;
      s.connect(f('lowpass', 150)).connect(f('lowpass', 260)).connect(bed).connect(g);
    }
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(1, c.currentTime + 2);
    g.connect(c.destination);
    s.start();
    const a = (amb = { c, g, s, kind, t: 0 }),
      // Single drops, or the crackle of the wood
      bit = () => {
        if (amb !== a) return;
        const q = c.createBufferSource(),
          v = c.createGain(),
          t = c.currentTime,
          len = kind === 'rain' ? 0.02 + Math.random() * 0.03 : 0.008 + Math.random() * 0.03,
          p = f('bandpass', kind === 'rain' ? 1800 + Math.random() * 3200 : 900 + Math.random() * 2600);
        p.Q.value = kind === 'rain' ? 6 : 1.6;
        q.buffer = b;
        v.gain.setValueAtTime((kind === 'rain' ? 0.1 : 0.22) * Math.random() ** 2, t);
        v.gain.exponentialRampToValueAtTime(0.0001, t + len);
        q.connect(p).connect(v).connect(g);
        q.start(t, Math.random() * 4, len + 0.02);
        a.t = setTimeout(bit, kind === 'rain' ? 30 + Math.random() * 150 : Math.random() < 0.3 ? 40 : 160 + Math.random() * 900);
      };
    bit();
  } catch (e) {
    amb = null;
  }
}
function replayPause(on) {
  const p = Z.play;
  if (!p) return;
  clearTimeout(p.t);
  if (on && p.n >= p.O.length) {
    p.n = 0;
    p.fin = p.last = p.held = false;
    finOff();
  }
  p.on = on;
  if (on) {
    replayShow();
    ambience();
    p.t = setTimeout(replayStep, p.n ? 250 : 900);
  } else {
    hush(1.2);
    mood(0.7, 1);
  }
  replayDraw();
}
// Back to how it was. The text on the page comes from the note itself.
function replayStop() {
  const p = Z.play;
  if (!p) return;
  clearTimeout(p.t);
  hush(0.8);
  finOff();
  Z.play = null;
  zt.readOnly = $('zn').readOnly = false;
  zen.classList.remove('play');
  $('zpl').hidden = $('zps').hidden = true;
  zt.value = cur ? cur.b : '';
  $('zn').value = cur ? cur.t : '';
  Z.mode = p.was;
  ls('leaves-write', p.was);
  if (!zen.open) return;
  if (p.note) return zen.close();
  zenMode();
  zt.setSelectionRange(zt.value.length, zt.value.length);
  zt.focus();
  place(true);
}
A.replay = () => replay(true);
$('zpl').addEventListener('click', (e) => {
  const b = e.target.closest('[data-zp]'),
    p = Z.play;
  if (!b || !p) return;
  e.stopPropagation();
  const k = b.dataset.zp;
  if (k === 'pause') replayPause(!p.on);
  else if (k === 'slow' || k === 'fast') {
    p.rate = RATES[RATES.indexOf(p.rate) + (k === 'slow' ? -1 : 1)] || p.rate;
    ls('leaves-rate', p.rate);
    replayDraw();
  } else if (k === 'end') {
    replayPause(false);
    p.n = p.O.length;
    replayShow();
    replayEnd(true);
  } else replayStop();
});
$('zps').addEventListener('click', (e) => {
  e.stopPropagation();
  lp.amb = AMB[(AMB.findIndex((x) => x[0] === (lp.amb || '')) + 1) % AMB.length][0];
  ls('leaves-lamp', JSON.stringify(lp));
  hush(0.5);
  if (Z.play && Z.play.on) ambience();
  if (Z.play) replayDraw();
});
zs.addEventListener('click', () => {
  if (Z.play && Z.play.n < Z.play.O.length) replayPause(!Z.play.on);
});
zen.addEventListener('cancel', (e) => {
  if (!Z.play) return;
  e.preventDefault();
  replayStop();
});
zen.addEventListener(
  'keydown',
  (e) => {
    if (!Z.play || e.key !== ' ' || e.target.closest('#zpl')) return;
    e.preventDefault();
    replayPause(!Z.play.on);
  },
  true,
);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && Z.play && Z.play.on) replayPause(false);
});
