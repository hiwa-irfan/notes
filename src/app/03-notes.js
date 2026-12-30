// Every note has two times: when it was made and when it was last changed
const made = (n) => n.made || n.at,
  edited = (n) => n.at - made(n) > 6e4,
  clock = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  dmy = (t, y) => {
    const d = new Date(t);
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      ...(y || d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
    });
  },
  full8 = (t) =>
    new Date(t).toLocaleDateString('en-GB', { weekday: 'short' }) + ' ' + dmy(t, 1) + ', ' + clock(t);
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
      clearTimeout(mdt);
      mdt = setTimeout(() => {
        if (cur && (cur.img || cur.audio) && $('ed').open && !write) ed(true);
        if (!cur || docked()) draw();
      }, 140);
    }
  } catch (e) {}
}
const pic = (n) =>
    !n.img
      ? ''
      : n.img instanceof Blob
        ? n.url || (n.url = URL.createObjectURL(n.img))
        : n.url || (fetchMedia(n, 'img'), BLANK),
  snd = (n) =>
    !n.audio
      ? ''
      : n.audio instanceof Blob
        ? n.aurl || (n.aurl = URL.createObjectURL(n.audio))
        : n.aurl || (fetchMedia(n, 'audio'), '');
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
      `<img src="${esc(pic(n))}" alt="Handwriting">${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${n.b.trim() ? `<div class="t md" dir="auto">${q && !n.bin ? hitline(n) : md(n.b)}</div>` : ''}${f}</div>`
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
      `<img src="${esc(pic(n))}" alt="">${n.im && n.im.length ? `<span class="mor">+${n.im.length}</span>` : ''}<div class="cp">${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${d ? `<p dir="auto">${esc(d)}</p>` : ''}${when(n)}</div></div>`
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
let wt = 0;
function wall(el, ns) {
  const w = el.clientWidth,
    k = Math.max(w < 300 ? 1 : 2, Math.floor((w + 14) / 246));
  el.innerHTML = '<div></div>'.repeat(k);
  const c = [...el.children];
  const put = (n) => {
      const m = c.reduce((a, b) => (b.offsetHeight < a.offsetHeight - 4 ? b : a));
      m.insertAdjacentHTML('beforeend', card(n));
    },
    me = wt;
  let i = 0;
  // What you can see comes first, the rest follows in small batches
  const far = Math.max(scrollY, keepY) + innerHeight * 1.6;
  while (
    i < ns.length &&
    (i < k * 3 || i % k || Math.min(...c.map((x) => x.getBoundingClientRect().bottom + scrollY)) < far)
  )
    put(ns[i++]);
  const more = () => {
    if (me !== wt) return;
    const t = performance.now();
    while (i < ns.length && performance.now() - t < 7) put(ns[i++]);
    vineNear(el);
    if (i < ns.length) setTimeout(more, 12);
  };
  if (i < ns.length) setTimeout(more, 420);
  vineOnto(el);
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
  wt++;
  LV++;
  chrome();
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
    v.innerHTML =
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
            : '<div class="hero"><h2>Notes that live in your own Google Drive</h2><p>Every note is a plain Markdown file in a folder you choose. Write here or there, and both stay the same.</p><button class="nw" data-a="drive">Connect Google Drive</button><button class="b" data-a="quick">Write first</button></div>');
    if (p.length) wall($('w1'), p);
    if (r.length) wall($('w2'), r);
  } else if (view === 'index') index(L);
  else if (view === 'trash') trash();
  else if (view === 'cols') cols();
  else if (view === 'stats') stats(L);
  else map(L);
  fltDraw(L);
  if (SEL.size) selPaint();
}
const kind = (n) =>
  n.audio ? 'Voice' : n.img ? 'Photo' : /^\s*[-*] \[/m.test(n.b) ? 'List' : words(n) > 45 ? 'Long' : 'Quick';
