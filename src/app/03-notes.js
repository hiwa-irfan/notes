// Every note has two times: when it was made and when it was last changed
const made = (n) => n.made || n.at,
  edited = (n) => n.at - made(n) > 6e4,
  clock = (t) => dtext(t, 'en-US', { hour: 'numeric', minute: '2-digit' }),
  dmy = (t, y) => {
    const d = new Date(t);
    return dtext(d, 'en-GB', {
      day: 'numeric',
      month: 'short',
      ...(y || d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
    });
  },
  full8 = (t) =>
    dtext(t, 'en-GB', { weekday: 'short' }) + ' ' + dmy(t, 1) + ', ' + clock(t);
const iso = (t) => {
  const d = new Date(t),
    o = -d.getTimezoneOffset(),
    p = (x) => String(Math.floor(Math.abs(x))).padStart(2, '0');
  return new Date(t + o * 6e4).toISOString().slice(0, 19) + (o < 0 ? '-' : '+') + p(o / 60) + ':' + p(o % 60);
};
const when = (n) =>
  n.bin
    ? `<span class="wh"><span>${esc(gone(n))}</span></span>`
    : `<span class="wh"><time datetime="${iso(made(n))}" title="Created ${full8(made(n))}">${dmy(made(n))}, ${clock(made(n))}</time>${SY.folder && (!navigator.onLine || SY.err) && n !== cur && due(n) ? '<span class="wt">Waiting</span>' : ''}${edited(n) ? `<time datetime="${iso(n.at)}" title="Edited ${full8(n.at)}">Edited ${ago(n.at)}${/^\d+ (min|h|day)/.test(ago(n.at)) ? ' ago' : ''}</time>` : ''}</span>`;
const stamps = () => {
  if (!cur) return;
  const e = $('e8'),
    b = e.closest('.eb'),
    h = e.offsetHeight,
    y = b.scrollTop;
  part8(
    'e8',
    `<span>Created <time datetime="${iso(made(cur))}">${full8(made(cur))}</time></span><span>${edited(cur) ? `Edited <time datetime="${iso(cur.at)}">${full8(cur.at)}</time>` : 'Not edited since'}</span>`,
    true,
  );
  // "Edited" can need a line of its own. Safari doesn't make up for that above what you see, so the text would move.
  const d = e.offsetHeight - h;
  if (d && y > 0 && b.scrollTop === y && !(window.CSS && CSS.supports('overflow-anchor', 'auto'))) b.scrollTop = y + d;
};
// Web addresses can be pressed in an open note. On a card they are plain text, because the card itself is the button.
let LNK = null;
const mdl = (b) => {
  LNK = [];
  try {
    return md(b).replace(/\u0001(\d+)\u0001/g, (_, i) => LNK[i]);
  } finally {
    LNK = null;
  }
};
const web = (u, t) =>
  `\u0001${LNK.push(`<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`) - 1}\u0001`;
const linked = (s) =>
  LNK
    ? s
        .replace(/\u0001/g, '')
        .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s()<>]+)\)/g, (_, t, u) => web(u, t))
        .replace(/https?:\/\/[\p{L}\p{N}](?:(?!&quot;|&#39;|&lt;|&gt;)[^\s\u0001])*/gu, (u) => {
          // A full stop or closing bracket after an address belongs to the sentence
          let a = u;
          for (;;) {
            const c = a.replace(/[.,;:!?\]*']+$/, ''),
              n = (x) => c.split(x).length;
            a = c.endsWith(')') && n(')') > n('(') ? c.slice(0, -1) : c;
            if (a === c) break;
          }
          return web(a, a) + u.slice(a.length);
        })
    : s.replace(/\[([^\]\n]+)\]\(https?:\/\/[^\s()<>]+\)/g, '$1');
const il = (s) =>
  linked(esc(s))
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>')
    .replace(/~~([^~]+)~~/g, '<s>$1</s>')
    .replace(/\[\[([^\]]+)\]\]/g, '<span class="lk" role="link" tabindex="0" data-l="$1">$1</span>')
    .replace(HTAG, (m, a, t) =>
      // In an open note a tag can be pressed. On a card the card itself is the button.
      LNK
        ? `${a}<span class="hs" role="link" tabindex="0" data-gt="${t.toLowerCase()}">#${t}</span>`
        : `${a}<span class="hs">#${t}</span>`,
    );
function md(b) {
  const o = [];
  let L = null,
    P = [];
  const fp = () => {
      if (P.length) o.push('<p>' + P.join('<br>') + '</p>');
      P = [];
    },
    fl = () => {
      if (L) o.push(`<${L[0]}${L[2] > 1 ? ` start="${L[2]}"` : ''}>${L[1].join('')}</${L[0]}>`);
      L = null;
    },
    // How far a list item is moved in
    li = (l, t) => {
      const n = Math.min(4, l.match(/^\s*/)[0].replace(/\t/g, '  ').length >> 1);
      return `<li${n ? ` class="in${n}"` : ''}>${il(t)}</li>`;
    },
    cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|'),
    A = b.split('\n');
  let to = 0;
  A.forEach((l, i) => {
    let m;
    if (i < to) return;
    if (/^```/.test(l) && (m = A.findIndex((x, j) => j > i && /^```\s*$/.test(x))) > 0) {
      fp();
      fl();
      o.push(`<pre dir="ltr"><code>${esc(A.slice(i + 1, m).join('\n'))}</code></pre>`);
      to = m + 1;
    } else if (/^\s*\|.*\|\s*$/.test(l) && /^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(A[i + 1] || '')) {
      fp();
      fl();
      for (to = i + 2; /^\s*\|.*\|\s*$/.test(A[to] || ''); ) to++;
      o.push(
        `<div class="tb"><table><thead><tr>${cells(l)
          .map((c) => `<th>${il(c.trim())}</th>`)
          .join('')}</tr></thead><tbody>${A.slice(i + 2, to)
          .map((r) => `<tr>${cells(r).map((c) => `<td>${il(c.trim())}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>`,
      );
    } else if ((m = l.match(/^\s*[-*] \[([ xX])\] ?(.*)/))) {
      fp();
      fl();
      const on = m[1] !== ' ';
      o.push(
        `<div class="ck ${on ? 'on' : ''}" data-ck="${i}" role="checkbox" tabindex="0" aria-checked="${on}"><b>${on ? '✓' : ''}</b><span>${il(m[2])}</span></div>`,
      );
    } else if ((m = l.match(/^\s*[-*] (.*)/))) {
      fp();
      if (!L || L[0] !== 'ul') {
        fl();
        L = ['ul', []];
      }
      L[1].push(li(l, m[1]));
    } else if ((m = l.match(/^\s*\d+[.)] (.*)/))) {
      fp();
      if (!L || L[0] !== 'ol') {
        fl();
        L = ['ol', [], parseInt(l, 10)];
      }
      L[1].push(li(l, m[1]));
    } else {
      fl();
      if ((m = l.match(/^(#{1,4}) (.*)/))) {
        fp();
        o.push(`<h${m[1].length > 1 ? 4 : 3}>${il(m[2])}</h${m[1].length > 1 ? 4 : 3}>`);
      } else if (/^(---+|\*\*\*+)$/.test(l.trim())) {
        fp();
        o.push('<hr>');
      } else if ((m = l.match(/^> ?(.*)/))) {
        fp();
        o.push('<blockquote>' + il(m[1]) + '</blockquote>');
      } else if (!l.trim()) fp();
      else P.push(il(l));
    }
  });
  fp();
  fl();
  return o.join('');
}
const BLANK =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><path fill="#8883" d="M0 0h4v3H0z"/></svg>',
  );
let mdt = 0;
async function fetchMedia(n, k) {
  const u = k === 'img' ? 'url' : 'aurl',
    d = n[k];
  if (!d || d instanceof Blob || n[u] || (n['_l' + k] && Date.now() - n['_l' + k] < 8000)) return;
  n['_l' + k] = Date.now();
  try {
    let b = await mGet(d.n);
    if (!b && d.id && navigator.onLine && SY.folder) {
      b = await (await api('files/' + d.id + '?alt=media')).blob();
      await mPut(d.n, b);
    }
    if (b && n[k] === d) {
      n[u] = URL.createObjectURL(b);
      if (k === 'img') shown8(d.n, n[u]);
      clearTimeout(mdt);
      mdt = setTimeout(() => {
        if (cur && (cur.img || cur.audio) && $('ed').open && !write) ed(true);
      }, 140);
    }
  } catch (e) {}
}
const pic = (n) =>
    !n.img
      ? ''
      : n.img instanceof Blob
        ? n.url || (n.url = URL.createObjectURL(n.img))
        : n.url || (fetchMedia(n, 'img'), SMALL.get(n.img.n) || BLANK),
  snd = (n) =>
    !n.audio
      ? ''
      : n.audio instanceof Blob
        ? n.aurl || (n.aurl = URL.createObjectURL(n.audio))
        : n.aurl || (fetchMedia(n, 'audio'), '');
/* Cards show a small copy of a photo, made once and kept on this device. The photo itself is only opened with its note. */
const SMALL = new Map(),
  SMT = new Map(),
  SMQ = [];
let smr = false;
async function smallOf(b) {
  if (b.type === 'image/gif') return b;
  const m = await createImageBitmap(b),
    k = 640 / m.width;
  if (k >= 1 || b.size < 6e4) {
    m.close && m.close();
    return b;
  }
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = Math.max(1, Math.round(m.height * k));
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(m, 0, 0, c.width, c.height);
  m.close && m.close();
  return (await new Promise((r) => c.toBlob(r, b.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.82))) || b;
}
// One photo at a time, the ones that were asked for last first: those are on the screen now
async function smallRun() {
  if (smr) return;
  smr = true;
  while (SMQ.length) {
    const d = SMQ.pop();
    if (SMALL.has(d.n)) continue;
    try {
      let s = await mGet('small:' + d.n);
      if (!s) {
        const b = await blobIt(d);
        if (!b) continue;
        s = await smallOf(b).catch(() => b);
        if (s !== b) await mPut('small:' + d.n, s).catch(() => {});
      }
      const u = URL.createObjectURL(s);
      SMALL.set(d.n, u);
      shown8(d.n, u);
    } catch (e) {}
  }
  smr = false;
}
const small = (n) => {
  const d = n.img;
  if (!d || d instanceof Blob || isInk(d)) return pic(n);
  if (SMALL.has(d.n)) return SMALL.get(d.n);
  if (!(Date.now() - SMT.get(d.n) < 8000)) {
    SMT.set(d.n, Date.now());
    SMQ.push(d);
    smallRun();
  }
  return n.url || BLANK;
};
const phn = (n) => (n.img && n.img.n ? ` data-ph="${esc(n.img.n)}"` : '');
// A photo has arrived: only its own pictures change, the page isn't drawn again
function shown8(name, u) {
  const v = $('v'),
    was = esc(BLANK);
  for (const i of v.querySelectorAll(`[data-ph="${CSS.escape(name)}"]`)) {
    if (i.getAttribute('src') !== BLANK) continue;
    i.src = u;
    const c = i.closest('.card');
    if (c && c.h8) c.h8 = c.h8.replace(was, u);
    else if (v.h8) v.h8 = v.h8.replace(was, u);
  }
}
const isLoose = (n) => !n.lk && !tagsOf(n).some((t) => !yr(t));
const listDone = (b) => {
  const m = b.match(/^\s*[-*] \[[ xX]\]/gm);
  return m ? m.filter((x) => /x/i.test(x)).length + ' of ' + m.length + ' done' : '';
};
const wave = (n) =>
    `<div class="wv" aria-hidden="true">${(n.pk || Array(26).fill(0.15)).map((p) => `<i style="height:${Math.round(4 + p * 32)}px"></i>`).join('')}</div>`,
  mmss = (x) => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
// Which of the six card colours a note has. It comes from the date it was made, so it's the same on every device.
const khue = (n) => (Math.imul(Math.floor(made(n) / 6e4), 2654435761) >>> 16) % 6;
// The colour of its first tag, the same as the dot. Nothing for a note without one, so those stand out as not sorted.
const ktop = (n) => {
  const t = tagsOf(n)[0];
  return t ? hue(t) : '';
};
function card(n) {
  if (n.lk && !n.bin)
    return `<div data-f="${esc(n.id)}" data-hue="${khue(n)}" class="card lkd${slc(n)}" role="button" tabindex="0" data-n="${esc(n.id)}"><span class="tk" aria-hidden="true">${tickIco}</span><div class="lkc">${ico('lock8')}<span dir="auto">${esc(name(n))}</span></div><footer>${when(n)}</footer></div>`;
  const g = kindFirst(tagsOf(n)),
    j = joined(n).length,
    w = words(n),
    k = n.img
      ? 'photo'
      : n.audio
        ? 'voice'
        : q
          ? ''
          : !n.t && w > 7 && w < 30 && !/^\s*([-*]|\d+\.) /m.test(n.b)
            ? 'idea'
            : w > 28 && !/^\s*([-*]|\d+[.)]) /m.test(n.b)
              ? 'long'
              : '',
    o = `<div data-f="${esc(n.id)}" data-hue="${khue(n)}" data-top="${ktop(n)}" class="card ${k} ${cur === n && docked() ? 'sel' : ''}${slc(n)}" role="button" tabindex="0" ${SEL.size ? `aria-pressed="${SEL.has(n.id)}" ` : ''}data-n="${esc(n.id)}"><span class="tk" aria-hidden="true">${tickIco}</span>`,
    f = `<footer>${g.map((t) => `<span class="tl1" style="${col(t)}">${esc(t)}</span>`).join('')}${j ? `<b>${j} ${j > 1 ? 'links' : 'link'}</b>` : ''}${when(n)}</footer>`;
  // A page of handwriting stays light, with its words below it
  if (isInk(n.img))
    return (
      o.replace('card photo', 'card inkc') +
      `<img${phn(n)} src="${esc(pic(n))}" alt="Handwriting">${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${n.b.trim() ? `<div class="t md" dir="auto">${q && !n.bin ? hitline(n) : md(n.b)}</div>` : ''}${f}</div>`
    );
  if (k === 'photo') {
    const d =
      listDone(n.b) ||
      n.b
        .replace(/[#*>\[\]]/g, '')
        .split('\n')[0]
        .slice(0, 60);
    return (
      o +
      `<img${phn(n)} src="${esc(small(n))}" alt="" decoding="async">${n.im && n.im.length ? `<span class="mor">+${n.im.length}</span>` : ''}<div class="cp">${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${d ? `<p dir="auto">${esc(d)}</p>` : ''}${when(n)}</div></div>`
    );
  }
  if (k === 'voice')
    return (
      o +
      `<div class="vp"><button data-play="${esc(n.id)}" aria-label="Play ${esc(name(n))}">${ico(playing && playing.id === n.id ? 'stop' : 'play')}</button>${wave(n)}</div>${auto.test(n.t) && !n.b ? `<button class="ask" data-ab="${esc(n.id)}">What is it about?</button>` : `<h3 dir="auto">${esc(auto.test(n.t) ? brief(n.b) : name(n))}</h3>`}${n.b ? `<div class="t md" dir="auto">${q && !n.bin ? hitline(n) : md(n.b)}</div>` : ''}<footer><span>${mmss(n.sec || 0)}</span>${g.map((t) => `<span>${esc(t)}</span>`).join('')}${when(n)}</footer></div>`
    );
  return (
    o +
    `${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}<div class="t md" dir="auto">${q && !n.bin ? hitline(n) : md(n.b)}</div>${f}</div>`
  );
}
let playing = null;
function play(id) {
  const n = N.find((x) => x.id === id),
    was = playing;
  if (was) {
    was.a.pause();
    playing = null;
  }
  if (!was || was.id !== id) {
    if (!snd(n)) {
      draw();
      setTimeout(() => (n.aurl ? play(id) : toast("This recording isn't on this device yet.")), 1200);
      return;
    }
    const a = new Audio(snd(n));
    playing = { id, a };
    a.onended = () => {
      playing = null;
      draw();
    };
    a.play().catch(() => {
      playing = null;
      draw();
    });
  }
  draw();
}
/* The wall. Only the notes near the screen are on the page, and the rest join while you scroll.
   When it's drawn again, a card that looks the same is used again, so nothing blinks and little has to be worked out. */
let POOL = new Map(),
  FTN = 0,
  WALLS = [];
// Before the page is drawn again: which cards are there
const wallKeep = () => {
  POOL = new Map();
  WALLS.forEach((w) => w.end());
  for (const w of WALLS)
    if (w.el.isConnected)
      for (const c of w.cols)
        for (const e of c.children) POOL.set(e.dataset.n, e);
  WALLS = [];
};
// A font that arrives late changes how high the notes are
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => FTN++);
const bare8 = document.createElement('template');
function wall(el, ns) {
  const w = el.clientWidth,
    k = Math.max(w < 300 ? 1 : 2, Math.floor((w + 14) / 246));
  let cols = [...el.children].filter((x) => x.tagName === 'DIV');
  if (cols.length !== k) {
    el.innerHTML = '<div></div>'.repeat(k);
    cols = [...el.children];
  }
  if (!vineOn()) el.querySelectorAll(':scope>.vine').forEach((x) => x.remove());
  const gap = parseFloat(getComputedStyle(cols[0]).rowGap) || 0,
    top = el.getBoundingClientRect().top + scrollY,
    H = Array(k).fill(0),
    at = Array(k).fill(0),
    old = POOL,
    // A card keeps the height it was placed with, so the notes stay in their columns. A new width or font makes them measure again,
    // and so does a wall that became uneven because of its photos.
    f = Look.font8() + FTN,
    even = cols.map((c) => c.offsetHeight),
    look = Math.max(...even) - Math.min(...even) > 700 ? {} : w + f;
  let i = 0;
  // Each note goes in the shortest column. A card that's still the same keeps its element and its known height.
  const put = (n) => {
    let c = 0;
    for (let j = 1; j < k; j++) if (H[j] < H[c] - 4) c = j;
    const html = card(n),
      o = old.get(n.id),
      here = cols[c].children[at[c]] || null;
    let e;
    if (o && o.h8 === html) {
      e = o;
      old.delete(n.id);
    } else {
      bare8.innerHTML = html;
      e = bare8.content.firstElementChild;
      e.h8 = html;
    }
    if (e !== here) cols[c].insertBefore(e, here);
    if (e.look8 !== look) {
      e.high8 = e.offsetHeight;
      e.look8 = look;
    }
    H[c] += e.high8 + gap;
    at[c]++;
  };
  const low = (y) => top + Math.min(...H) < y,
    // The page is as long as it will be with every note on it, so the scroll bar tells the truth
    tail = () => {
      const left = ns.length - i;
      el.style.marginBottom = left ? Math.round((left / k) * (Math.max(...H) / Math.max(1, i / k)) + 24) + 'px' : '';
    };
  // What you can see comes first. Cards that are here already cost little, so those come along.
  const y = Math.max(scrollY, keepY);
  while (i < ns.length && (i < k * 3 || i % k || low(y + innerHeight * 1.6) || (old.has(ns[i].id) && low(y + innerHeight * 3.5)))) put(ns[i++]);
  cols.forEach((c, j) => {
    while (c.children.length > at[j]) c.lastElementChild.remove();
  });
  tail();
  const W8 = {
    el,
    cols,
    t: 0,
    more() {
      W8.t = 0;
      if (!el.isConnected || i >= ns.length) return;
      // Photos can have changed where the columns really end
      const off = Math.min(...cols.map((c) => c.getBoundingClientRect().bottom)) + scrollY - top - Math.min(...H),
        want = scrollY + innerHeight * 3.5 - off;
      if (!low(want)) return;
      const t = performance.now(),
        // If the end of the notes is already in sight there's no time to lose
        ms = low(scrollY + innerHeight * 1.2 - off) ? 24 : 7;
      while (i < ns.length && low(want) && performance.now() - t < ms) put(ns[i++]);
      tail();
      vineNear(el);
      W8.soon(ms > 9 ? 0 : 12);
    },
    end() {
      clearTimeout(W8.t);
      W8.t = -1;
    },
    soon(d) {
      if (!W8.t && i < ns.length) W8.t = setTimeout(W8.more, d);
    },
  };
  WALLS.push(W8);
  W8.soon(420);
  vineOnto(el);
}
// The same for a long page that goes straight down, such as the timeline. Each part says how many notes it has and how it's drawn.
function strand8(el, D) {
  const all = D.reduce((s, d) => s + d[0], 0);
  let i = 0,
    done = 0;
  const end = () => el.getBoundingClientRect().bottom + scrollY,
    put = () => {
      let h = '',
        c = 0;
      while (i < D.length && c < 16) {
        c += D[i][0];
        h += D[i++][1]();
      }
      done += c;
      el.insertAdjacentHTML('beforeend', h);
    },
    tail = () => (el.style.marginBottom = i < D.length ? Math.round(((all - done) * el.offsetHeight) / done) + 'px' : ''),
    far = Math.max(scrollY, keepY) + innerHeight * 1.6;
  while (i < D.length && (!i || end() < far)) put();
  tail();
  const W8 = {
    el,
    cols: [],
    t: 0,
    more() {
      W8.t = 0;
      if (!el.isConnected || i >= D.length) return;
      const t = performance.now();
      let n = 0;
      while (i < D.length && end() < scrollY + innerHeight * 3.5 && performance.now() - t < 12) {
        put();
        n++;
      }
      if (!n) return;
      tail();
      vineNear(el);
      W8.soon(0);
    },
    end() {
      clearTimeout(W8.t);
      W8.t = -1;
    },
    soon(d) {
      if (!W8.t && i < D.length) W8.t = setTimeout(W8.more, d);
    },
  };
  WALLS.push(W8);
  W8.soon(420);
  vineOnto(el);
}
for (const k of ['scroll', 'resize']) addEventListener(k, () => WALLS.forEach((w) => w.soon(0)), { passive: true });
// Puts a page there, unless exactly the same one is there already. Its walls then only change where they have to.
function page8(v, html) {
  if (v.h8 === html && v.f8 && v.f8 === v.firstChild) return;
  v.innerHTML = html;
  v.h8 = html;
  v.f8 = v.firstChild;
}
const docked = () => innerWidth >= 1180;
let od = 0;
const later = () => {
  clearTimeout(od);
  od = setTimeout(() => {
    if (cur && docked() && view !== 'map' && !$('zen').open) draw();
  }, 350);
};
const VS = [
  ['notes', 'Notes'],
  ['index', 'Index'],
  ['map', 'Map'],
  ['stats', 'Stats'],
];
function chrome() {
  const at = treeTags();
  $('navs').innerHTML =
    VS.map(
      ([v, l]) =>
        `<button data-v="${v}" ${view === v && !(v === 'index' && loose) ? 'aria-current="page"' : ''}>${l}${v === 'notes' ? `<span>${N.length}</span>` : ''}</button>`,
    ).join('') + sideNav();
  tagPane(at);
  $('mt').innerHTML =
    (at.length ? `<button class="mtg" data-a="tags" aria-haspopup="dialog">${ico('tags')}Tags</button>` : '') +
    `<button data-a="all" aria-pressed="${!tag && !(view === 'index' && loose)}">Everything</button>` +
    barTags(at)
      .map((t) => `<button data-t="${esc(t)}" aria-pressed="${tag === t}">${esc(barName(t))}</button>`)
      .join('');
  $('bot').innerHTML =
    `<button data-v="notes" aria-label="Notes" ${view === 'notes' ? 'aria-current="page"' : ''}>${ico('notes')}Notes</button><button data-v="index" aria-label="Index" ${view === 'index' ? 'aria-current="page"' : ''}>${ico('index')}Index</button><button data-v="map" aria-label="Map" ${view === 'map' ? 'aria-current="page"' : ''}>${ico('map')}Map</button><button data-v="stats" aria-label="Statistics" ${view === 'stats' ? 'aria-current="page"' : ''}>${ico('stats')}Stats</button><button class="talk" data-a="talk" aria-label="Talk to make a note">${ico('mic')}</button><button class="pn" data-a="write" aria-haspopup="menu" aria-label="Write. Hold for a quick note">${ico('pen')}</button>`;
}
function draw0() {
  LV++;
  chrome();
  wallKeep();
  const v = $('v'),
    L = hits();
  if (sim) {
    cancelAnimationFrame(sim.raf);
    sim.keep && sim.keep();
    sim = null;
  }
  if (view === 'notes') {
    const p = L.filter((n) => n.pin),
      r = L.filter((n) => !n.pin);
    page8(
      v,
      oldDay() +
      (L.length
        ? (p.length ? '<h2 class="s">Pinned</h2><div class="wall" id="w1"></div>' : '') +
          (r.length
            ? (p.length ? '<h2 class="s">Everything else</h2>' : '') + '<div class="wall" id="w2"></div>'
            : '')
        : N.length
          ? '<div class="none">Nothing here. Try another word or tag.</div>'
          : SY.folder
            ? `<div class="none">${SY.run ? 'Reading your folder' : 'No notes yet. Press the pen to write your first one.'}</div>`
            : '<div class="hero"><h2>Notes that live in your own Google Drive</h2><p>Every note is a plain Markdown file in a folder you choose. Write here or there, and both stay the same.</p><button class="nw" data-a="drive">Connect Google Drive</button><button class="b" data-a="quick">Write first</button></div>'),
    );
    if (p.length) wall($('w1'), p);
    if (r.length) wall($('w2'), r);
  } else if (view === 'index') index(L);
  else if (view === 'trash') trash();
  else if (view === 'cols') cols();
  else if (view === 'stats') stats(L);
  else map(L);
  POOL = new Map();
  fltDraw(L);
  if (SEL.size) selPaint();
}
const kind = (n) =>
  n.audio ? 'Voice' : n.img ? 'Photo' : /^\s*[-*] \[/m.test(n.b) ? 'List' : words(n) > 45 ? 'Long' : 'Quick';
