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

/* Replay: the note types itself again. The note is only read, never changed. */
function replayOps(b) {
  const O = [];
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
    L.forEach((ch, j) =>
      O.push({ i: at, s: L.slice(0, L.length - j - 1).join('') + '~~' + L.slice(L.length - j - 1).join('') + '~~', ch: '', x: !j }),
    );
    at += m[0].length;
    O.push({ i: at, ch: ' ', quiet: true });
  }
  plain(b.length);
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
  $('zpl').hidden = false;
  zt.value = '';
  zt.focus();
  place(true);
  replayDraw();
  Z.play.t = setTimeout(replayStep, 900);
}
function replayDraw() {
  const p = Z.play,
    q = (k) => $('zpl').querySelector(`[data-zp=${k}]`),
    end = p.n >= p.O.length;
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
function replayStep() {
  const p = Z.play;
  if (!p || !p.on) return;
  let wait = 0,
    kind = '';
  // At high speed several letters go into one step
  while (wait < 26 && p.n < p.O.length) {
    const o = p.O[p.n++],
      next = p.O[p.n];
    if (!o.quiet) kind = o.ch === '\n' ? 'line' : kind || (o.ch === ' ' ? 'space' : 'key');
    wait +=
      (o.quiet
        ? 0
        : o.ch === '\n'
          ? 520
          : /[.!?؟…]/.test(o.ch) && next && /\s/.test(next.ch)
            ? 430
            : /[,;:،؛]/.test(o.ch)
              ? 210
              : 50 + Math.random() * 62) / p.rate;
    if (next && next.x) wait += 450 / p.rate;
  }
  replayShow();
  if (kind) strike(kind);
  if (p.n >= p.O.length) {
    p.on = false;
    replayDraw();
  } else p.t = setTimeout(replayStep, wait);
}
function replayPause(on) {
  const p = Z.play;
  if (!p) return;
  if (on && p.n >= p.O.length) p.n = 0;
  p.on = on;
  clearTimeout(p.t);
  if (on) {
    replayShow();
    p.t = setTimeout(replayStep, 250);
  }
  replayDraw();
}
// Back to how it was. The text on the page comes from the note itself.
function replayStop() {
  const p = Z.play;
  if (!p) return;
  clearTimeout(p.t);
  Z.play = null;
  zt.readOnly = $('zn').readOnly = false;
  zen.classList.remove('play');
  $('zpl').hidden = true;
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
    replayDraw();
  } else replayStop();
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
