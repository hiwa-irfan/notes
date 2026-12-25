/* Statistics: what is in the notes, in numbers. Counted here on the device, each time the page opens.
   Words count on the day the note was made, because that is the only day every note has. */
let SPR = ls('leaves-stats') || 'y';
const wc = (n) => {
    if (n._wb !== n.b) {
      n._wb = n.b;
      n._wc = words(n);
    }
    return n._wc;
  },
  num = (x) => Math.round(x).toLocaleString('en-US'),
  short8 = (x) => (x >= 1e6 ? +(x / 1e6).toFixed(1) + 'M' : x >= 1e4 ? Math.round(x / 1e3) + 'k' : num(x)),
  long8 = (s) => {
    const m = Math.round(s / 60);
    return m < 1 ? s + ' sec' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  },
  day0 = (t) => new Date(t).setHours(0, 0, 0, 0),
  // Notes from another app often have a date without a time, which would all count as midnight
  timed = (n) => {
    const t = made(n);
    return t % D !== 0 && t !== day0(t);
  };
// Columns with one line of words above them, which says what you point at, tap or reach with the arrow keys
const cols8 = (title, rest, C, cls = '') => {
  const m = Math.max(1, ...C.map((c) => c.v));
  return `<section class="sx ${cls}"><h3>${title}</h3><p class="sro" data-rest="${esc(rest)}">${esc(rest)}</p><div class="sco" tabindex="0" role="group" aria-label="${title}. Use the arrow keys to go through them.">${C.map(
    (c) =>
      `<span data-say="${esc(c.say)}"><i style="height:${c.v ? Math.max(3, (c.v / m) * 100).toFixed(1) : 0}%"></i></span>`,
  ).join('')}</div><div class="sla" aria-hidden="true">${C.map((c) => `<span>${c.l || ''}</span>`).join('')}</div></section>`;
};
const rows8 = (title, R, cls = '') => {
  const m = Math.max(1, ...R.map((r) => r[1]));
  return R.length
    ? `<section class="sx ${cls}"><h3>${title}</h3>${R.map(([t, c]) => `<button class="sr8" data-st8="${esc(t)}"><b dir="auto">${esc(t)}</b><i><u style="width:${Math.max(1.5, (c / m) * 100).toFixed(1)}%"></u></i><small>${num(c)}</small></button>`).join('')}</section>`
    : '';
};
const best = (C, f) => {
  const b = C.reduce((a, c) => (c.v > a.v ? c : a), C[0]);
  return b && b.v ? f(b) : '';
};
function stats(L0) {
  const v = $('v'),
    ALL = L0.filter((n) => !n.lk && real(n)),
    locked = L0.filter((n) => n.lk).length,
    now = new Date(),
    Y = now.getFullYear(),
    today = day0(now),
    // 29 days back by the calendar, since a day with a clock change is not 24 hours
    d30 = +new Date(Y, now.getMonth(), now.getDate() - 29),
    L = ALL.filter((n) =>
      SPR === '30' ? made(n) >= d30 : SPR === 'y' ? new Date(made(n)).getFullYear() === Y : true,
    ),
    head = `<div class="sb" role="group" aria-label="Which notes to count">${[
      ['30', '30 days'],
      ['y', 'This year'],
      ['all', 'All time'],
    ]
      .map(([k, l]) => `<button data-sp="${k}" aria-pressed="${SPR === k}">${l}</button>`)
      .join('')}</div>`,
    only =
      L0.length < N.length
        ? `<p class="smp son">Counting only ${tag ? `notes in ${esc(tag)}` : 'the notes you searched for'}${tag && (q || fk || fy) ? ' that match your search' : ''}. <button data-a="scount">Count all</button></p>`
        : '';
  if (!L.length) {
    v.innerHTML = `<div class="stv">${head}${only}<div class="none">${ALL.length ? 'No notes from this time.' : 'Statistics show up here once you have written something.'}</div></div>`;
    return;
  }
  const W = L.reduce((s, n) => s + wc(n), 0),
    days = new Map();
  L.forEach((n) => {
    const d = day0(made(n));
    days.has(d) ? days.get(d).push(n) : days.set(d, [n]);
  });
  const V = L.filter((n) => n.audio),
    sec = V.reduce((s, n) => s + (n.sec || 0), 0),
    tile = (b, l) => `<div><b>${b}</b><span>${l}</span></div>`,
    tiles = `<div class="sti">${tile(num(L.length), L.length === 1 ? 'note' : 'notes')}${tile(num(W), W === 1 ? 'word' : 'words')}${tile(num(days.size), days.size === 1 ? 'day with a new note' : 'days with a new note')}${sec ? tile(long8(sec), `in ${plu(V.length, 'recording')}`) : tile(num(W / L.length), 'words per note on average')}</div>`;
  // Words over time: days, months or years, whichever leaves columns wide enough to touch
  const first = new Date(Math.min(...L.map(made))),
    B = [];
  const mon = (d, o) => d.toLocaleDateString('en-GB', o);
  if (SPR === '30')
    for (let i = 0; i < 30; i++) {
      const d = new Date(Y, now.getMonth(), now.getDate() - 29 + i);
      B.push({ a: +d, l: i % 7 === 1 ? dmy(+d) : '', nm: mon(d, { weekday: 'long', day: 'numeric', month: 'long' }) });
    }
  else {
    const y0 = first.getFullYear(),
      m0 = SPR === 'y' ? 0 : first.getMonth(),
      last = Math.max(Y * 12 + now.getMonth(), ...L.map((n) => new Date(made(n)).getFullYear() * 12 + new Date(made(n)).getMonth())),
      k = last - (y0 * 12 + m0) + 1;
    if (SPR === 'all' && k > 30)
      for (let y = y0; y <= Math.floor(last / 12); y++) {
        const span = Math.floor(last / 12) - y0 + 1,
          every = Math.ceil(span / 10);
        B.push({ a: +new Date(y, 0, 1), l: (y - y0) % every ? '' : span > 6 ? "'" + String(y).slice(2) : y, nm: String(y) });
      }
    else
      for (let i = 0; i < (SPR === 'y' ? 12 : k); i++) {
        const d = new Date(y0, m0 + i, 1),
          every = Math.ceil((SPR === 'y' ? 12 : k) / 12);
        B.push({ a: +d, l: i % every ? '' : mon(d, { month: 'narrow' }), nm: mon(d, { month: 'long', year: 'numeric' }) });
      }
  }
  B.forEach((b) => {
    b.v = 0;
    b.c = 0;
  });
  L.forEach((n) => {
    let i = B.length - 1;
    while (i > 0 && B[i].a > made(n)) i--;
    B[i].v += wc(n);
    B[i].c++;
  });
  B.forEach((b) => (b.say = `${b.nm}: ${plu2(b.v, 'word')} in ${plu2(b.c, 'note')}`));
  // The last year as a calendar, one square for a day
  const from = new Date(Y, now.getMonth(), now.getDate() - 364);
  from.setDate(from.getDate() - from.getDay());
  const cal = new Map();
  ALL.forEach((n) => {
    const d = day0(made(n));
    cal.set(d, (cal.get(d) || 0) + 1);
  });
  let cells = '',
    mths = '',
    x = 0,
    pm = -1,
    lx = -9,
    in12 = 0,
    d12 = 0;
  for (let i = 0; ; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i),
      t = +d,
      r = d.getDay();
    if (t > today) break;
    x = Math.floor(i / 7);
    const c = cal.get(t) || 0;
    in12 += c;
    d12 += c ? 1 : 0;
    if (r === 0 && d.getMonth() !== pm) {
      if (x - lx > 2) {
        mths += `<text x="${x * 14}" y="9">${mon(d, { month: 'short' })}</text>`;
        lx = x;
      }
      pm = d.getMonth();
    }
    cells += `<rect x="${x * 14}" y="${16 + r * 14}" width="11" height="11" rx="3" class="q${c > 5 ? 4 : c > 2 ? 3 : c > 1 ? 2 : c}" data-say="${mon(d, { weekday: 'short' })} ${dmy(t, 1)}: ${c ? plu(c, 'note') : 'nothing'}"/>`;
  }
  const cr = `${plu2(in12, 'note')} on ${plu2(d12, 'day')}`,
    cala = in12
      ? `<section class="sx wide"><h3>The last 12 months</h3><p class="sro" data-rest="${cr}">${cr}</p><div class="scal"><svg viewBox="0 0 ${x * 14 + 12} 114" style="width:${x * 14 + 12}px;height:114px" role="img" aria-label="Calendar of days with new notes. ${cr}.">${mths}${cells}</svg></div></section>`
      : '';
  // When: only notes that know their time
  const T = L.filter(timed),
    hr = (h) => new Date(2026, 0, 1, h).toLocaleTimeString('en-US', { hour: 'numeric' }),
    HR8 = Array.from({ length: 24 }, (_, h) => ({ h, v: 0, l: h % 6 ? '' : hr(h).replace(' ', ' ') })),
    WD = Array.from({ length: 7 }, (_, i) => ({ v: 0, nm: mon(new Date(2026, 0, 4 + i), { weekday: 'long' }), l: mon(new Date(2026, 0, 4 + i), { weekday: 'short' }) }));
  T.forEach((n) => HR8[new Date(made(n)).getHours()].v++);
  L.forEach((n) => WD[new Date(made(n)).getDay()].v++);
  HR8.forEach((c) => (c.say = `${hr(c.h)} to ${hr((c.h + 1) % 24)}: ${plu2(c.v, 'note')}`));
  WD.forEach((c) => (c.say = `${c.nm}: ${plu2(c.v, 'note')}`));
  // Topics and kinds, with everything inside them
  const tg = new Map();
  L.forEach((n) =>
    new Set(
      tagsOf(n).flatMap((t) => (tag ? (under(t, tag) ? [tag + '/' + t.slice(tag.length + 1).split('/')[0]] : holds(t, tag) ? [] : [rootOf(t)]) : [rootOf(t)])),
    ).forEach((t) => yr(t) || t === rootOf(tag) || tg.set(t, (tg.get(t) || 0) + 1)),
  );
  const S = [...tg].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)),
    top = (f) => S.filter((s) => f(KND.has(rootOf(s[0])))).slice(0, 8);
  // Single notes and days that stand out
  const lng = L.reduce((a, n) => (wc(n) > wc(a) ? n : a)),
    lnk = L.reduce((a, n) => (joined(n).length > joined(a).length ? n : a)),
    old = L.reduce((a, n) => (made(n) < made(a) ? n : a)),
    big = [...days].reduce((a, d) => (d[1].length > a[1].length ? d : a)),
    vo = V.length ? V.reduce((a, n) => ((n.sec || 0) > (a.sec || 0) ? n : a)) : null,
    it = (l, n, s) =>
      `<button class="mr" data-n="${esc(n.id)}"><small>${l}</small><b dir="auto">${esc(name(n))}</b><small>${s}</small></button>`;
  const out =
    (wc(lng) > 1 ? it('Longest note', lng, plu2(wc(lng), 'word')) : '') +
    (joined(lnk).length ? it('Most linked note', lnk, plu(joined(lnk).length, 'link')) : '') +
    (vo && vo.sec ? it('Longest recording', vo, long8(vo.sec)) : '') +
    (L.length > 1 ? it(SPR === 'all' ? 'Oldest note' : 'First one', old, dmy(made(old), 1)) : '') +
    (big[1].length > 1 ? `<p class="mr sbd"><small>Most notes in a day</small><b>${dmy(big[0], 1)}</b><small>${plu(big[1].length, 'note')}</small></p>` : '');
  v.innerHTML = `<div class="stv">${head}${only}${tiles}<div class="sgr">${cols8(
    'Words',
    best(B, (b) => `Most in ${b.nm}: ${plu2(b.v, 'word')}`).replace(/^Most in (\w+day)/, 'Most on $1') || 'No words yet',
    B,
    'wide',
  )}${cala}${
    T.length > 4
      ? cols8('Time of day', best(HR8, (b) => `Mostly from ${hr(b.h)} to ${hr((b.h + 1) % 24)}`) + (T.length < L.length ? `. ${plu2(L.length - T.length, 'note')} without a time left out` : ''), HR8)
      : ''
  }${L.length > 4 ? cols8('Day of the week', best(WD, (b) => `Mostly on ${b.nm}s`), WD, 'few') : ''}${rows8(tag ? 'Topics with it' : 'Topics', top((k) => !k), 'tall')}${rows8('Kinds', top((k) => k))}${out ? `<section class="sx"><h3>Stands out</h3>${out}</section>` : ''}</div><p class="smp">Words count on the day a note was created.${locked ? ` ${plu2(locked, 'locked note')} left out.` : ''}</p></div>`;
  const cl = v.querySelector('.scal');
  if (cl) cl.scrollLeft = cl.scrollWidth;
}
const plu2 = (n, a) => num(n) + ' ' + a + (n === 1 ? '' : 's');
const stSay = (e) => {
  const s = e && e.closest('.sx');
  $('v')
    .querySelectorAll('.sx .on')
    .forEach((x) => x !== e && x.classList.remove('on'));
  $('v')
    .querySelectorAll('.sro')
    .forEach((p) => {
      const t = s && s.contains(p) ? e.dataset.say : p.dataset.rest;
      if (p.textContent !== t) p.textContent = t;
    });
  if (e) e.classList.add('on');
};
$('v').addEventListener('pointerover', (e) => {
  if (view !== 'stats' || e.pointerType !== 'mouse') return;
  stSay(e.target.closest('[data-say]'));
});
$('v').addEventListener('pointerleave', () => view === 'stats' && stSay(null));
$('v').addEventListener('keydown', (e) => {
  const c = e.target.closest && e.target.closest('.sco');
  if (!c || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
  e.preventDefault();
  const L = [...c.children],
    i = L.findIndex((x) => x.classList.contains('on')),
    n = e.key === 'ArrowRight' ? i + 1 : i < 0 ? L.length - 1 : i - 1;
  c.previousElementSibling.setAttribute('aria-live', 'polite');
  stSay(L[(n + L.length) % L.length]);
});
$('v').addEventListener('click', (e) => {
  if (view !== 'stats') return;
  const p = e.target.closest('[data-sp]'),
    t = e.target.closest('[data-st8]');
  if (p) {
    SPR = p.dataset.sp;
    ls('leaves-stats', SPR);
    draw();
  } else if (t) {
    tag = t.dataset.st8;
    gf = null;
    loose = false;
    go('index');
  } else stSay(e.target.closest('[data-say]'));
});
A.scount = () => {
  tag = q = fk = '';
  fy = 0;
  $('q').value = '';
  draw();
};
