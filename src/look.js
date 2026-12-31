'use strict';
// GitHub opens /Notes/ and /notes/ alike, Google does not: always use the lowercase address
if (
  /\.github\.io$/.test(location.hostname) &&
  location.pathname !== location.pathname.toLowerCase() &&
  navigator.onLine
)
  location.replace(location.pathname.toLowerCase() + location.search + location.hash);
{
  // Colours and font of the whole app. Kept per browser.
  if (window.top !== window) document.documentElement.hidden = true;
  const el = document.documentElement,
    mq = matchMedia('(prefers-color-scheme: dark)');
  // A line about each theme that has none of its own below
  const WHY = {
    clear: 'White cards on soft grey. Plain and tidy.',
    snow: 'All white with one blue. The quietest of them.',
    sea: 'Pale blue, like a clear morning by the water.',
    sage: 'Soft grey-green that stays in the background.',
    rose: 'Light pink with a deep red.',
    lilac: 'Light purple, soft at the edges.',
    butter: 'Warm yellow, bright without being loud.',
    ink: 'Only black and white.',
    tangerine: 'Bright orange, for a page with energy.',
    lagoon: 'Strong turquoise.',
    flamingo: 'Bright pink and very round.',
    lime: 'Fresh yellow-green.',
    violet: 'Strong purple.',
    sky: 'The blue of a clear afternoon.',
    confetti: 'A white page with cards in many light colours.',
    fruit: 'Cards in the colours of a fruit bowl.',
    reef: 'Sea greens and blues with a little coral.',
    festival: 'Bright party colours, best in dark.',
  };
  const BASE = [
    [
      'clear',
      'Clear',
      ['#f0f1f1', '#ffffff', '#1b1d20', '#0f6b5c'],
      ['#151718', '#1f2224', '#eceeee', '#5cc4ae'],
      12,
    ],
    [
      'snow',
      'Snow',
      ['#ffffff', '#f5f6f8', '#16181d', '#2459d6'],
      ['#0e1014', '#191c22', '#eef0f4', '#8fb0ff'],
      14,
    ],
    ['vine', 'Vine', ['#fdfefc', '#f3f6f0', '#1a211a', '#3d6b3a'], ['#10140f', '#1a2019', '#e9eee6', '#a2cc93'], 14, 'calm', null, 'A thin vine joins your notes and the timeline. Each leaf has the colour of its tag.'],
    [
      'sea',
      'Sea',
      ['#dfeaf2', '#ffffff', '#10283a', '#0b6796'],
      ['#0d1d29', '#152b3b', '#e2eef6', '#6cc3ef'],
      16,
    ],
    [
      'sage',
      'Sage',
      ['#dde6d9', '#fafcf8', '#20301f', '#3b6b33'],
      ['#141c14', '#1f2a1e', '#e7efe4', '#9acb8c'],
      12,
    ],
    [
      'rose',
      'Rose',
      ['#f6dfe4', '#fffafb', '#3b1621', '#ab2f55'],
      ['#22131a', '#321d26', '#f8e6eb', '#f38fae'],
      20,
    ],
    [
      'lilac',
      'Lilac',
      ['#e6e0f5', '#fdfcff', '#251c3d', '#6540bd'],
      ['#181327', '#251e39', '#ece7f9', '#b59cf5'],
      18,
    ],
    [
      'butter',
      'Butter',
      ['#fbe58c', '#fffdf2', '#2c2407', '#7a5600'],
      ['#1e1a0c', '#2d2714', '#f7f0d6', '#f0c84a'],
      14,
    ],
    [
      'ink',
      'Ink',
      ['#ffffff', '#ffffff', '#000000', '#000000'],
      ['#000000', '#0d0d0d', '#ffffff', '#ffffff'],
      4,
    ],
    ['paper', 'Paper', ['#f5e9d3', '#fffaf0', '#33291c', '#8a4f1d'], ['#1c1712', '#28211a', '#efe4d2', '#e0ac74'], 10, 'ease', null, 'Warm, soft paper for long reading.'],
    ['peach', 'Peach', ['#ffdfc8', '#fff5ec', '#3a2015', '#a8431a'], ['#24150e', '#352118', '#fbe6da', '#ffab84'], 18, 'ease', null, 'A peach page. The quickest colour to read on in one study.'],
    ['mist', 'Mist', ['#dfe3e3', '#eef0ef', '#272b2d', '#38606e'], ['#1b1e20', '#262a2c', '#d8dddd', '#8fbccb'], 14, 'ease', null, 'No bright white anywhere, so there is less glare.'],
    ['candle', 'Candle', ['#efdcb9', '#faeed6', '#35240f', '#8c4a08'], ['#15100a', '#211910', '#e6d2b3', '#e2a350'], 16, 'ease', null, 'Dim and warm for late evenings. Best in dark.'],
    ['fern', 'Fern', ['#c5e6c8', '#f5fcf4', '#10301b', '#1c6e3d'], ['#0b1d12', '#15301f', '#e0f3e4', '#7fd49a'], 16, 'write', null, 'Leafy green, for looking for new ideas.'],
    ['hour', 'Blue hour', ['#c3d2f7', '#f6f8ff', '#141f42', '#3148b8'], ['#0a1130', '#151e47', '#e3e8fb', '#9fb2ff'], 18, 'write', null, 'The sky just after sunset, for dreaming up stories.'],
    ['redpen', 'Red pen', ['#f7f1ee', '#fffefd', '#211817', '#c01f2e'], ['#181111', '#251b1a', '#f4e9e6', '#ff8f8f'], 6, 'write', null, 'A clean page and a red pen, for editing.'],
    ['tangerine', 'Tangerine', ['#ffb468', '#fff7ee', '#371500', '#ac3a00'], ['#2e1304', '#47200b', '#ffebdc', '#ff9d52'], 16, 'bold'],
    ['lagoon', 'Lagoon', ['#6adbd2', '#f1fffd', '#042f2e', '#00686a'], ['#022a2b', '#0a4142', '#dcfbf8', '#4be0d6'], 18, 'bold'],
    ['flamingo', 'Flamingo', ['#ffa9c4', '#fff4f8', '#430a20', '#b30f56'], ['#360a1d', '#53142f', '#ffe6ee', '#ff86ae'], 22, 'bold'],
    ['lime', 'Lime', ['#c9ec66', '#fbffef', '#1d2a00', '#476500'], ['#1a2503', '#2b3b0a', '#f0fbd3', '#bfe84a'], 14, 'bold'],
    ['violet', 'Violet', ['#bdacff', '#f9f6ff', '#1c0f52', '#5325d6'], ['#1b0f4a', '#2c1c6e', '#ede8ff', '#b9a5ff'], 18, 'bold'],
    ['sky', 'Bright sky', ['#86ceff', '#f2faff', '#04263f', '#07569f'], ['#04233d', '#0b3859', '#e2f3ff', '#6fc4ff'], 16, 'bold'],
    // Here each note gets one of six card colours
    ['confetti', 'Confetti', ['#ffffff', '#f7f6fa', '#1d1a26', '#6a2fd0'], ['#111216', '#1f2027', '#f1eff7', '#c0a2ff'], 16, 'many', { l: ['#ffccd9', '#ffd9b0', '#fdf0a0', '#c9f0ba', '#bfe1fc', '#dfd0ff'], d: ['#54202f', '#54330f', '#494008', '#1f4620', '#16405f', '#3b2a69'] }],
    ['fruit', 'Fruit bowl', ['#fff3df', '#fffaf0', '#35190a', '#b0351c'], ['#1f120b', '#33201a', '#ffeede', '#ff9d7c'], 20, 'many', { l: ['#ffb9a3', '#ffd777', '#f9b3cb', '#cfe57d', '#ffc68c', '#a9e3c6'], d: ['#672516', '#5a4205', '#621f3d', '#3c4a0c', '#663810', '#114a37'] }],
    ['reef', 'Reef', ['#dcf6f5', '#f6fffe', '#07303a', '#00667c'], ['#06212a', '#0f343f', '#dff7fa', '#5fdcec'], 18, 'many', { l: ['#97e6df', '#aad6ff', '#ffbdb2', '#cfc0ff', '#ffe395', '#aeeec8'], d: ['#0a4d4c', '#124370', '#692a24', '#3c2f77', '#574409', '#144e33'] }],
    ['festival', 'Festival', ['#efe8ff', '#fbf9ff', '#22103f', '#a3128a'], ['#0d0a1a', '#1f1933', '#f3edff', '#ff83df'], 14, 'many', { l: ['#ffa9d2', '#ffcb63', '#8edcff', '#c0abff', '#9cf0ae', '#ffad91'], d: ['#6b1649', '#654303', '#0b4a68', '#432a92', '#125130', '#6d2917'] }],
    // Here the card colour comes from the topic, in the order of the topic dots: --c0 to --c6
    ['cards', 'Index cards', ['#eee4d2', '#fffdf8', '#2b241a', '#7a4a12'], ['#1a1612', '#27211b', '#f3eadc', '#e6b877'], 8, 'topic', { l: ['#ffd9b0', '#cfe8c4', '#c6dcf5', '#f9cdd6', '#dccff5', '#bfe6df', '#f7ea9f'], d: ['#593712', '#264a26', '#1d4263', '#5a2534', '#3f2e69', '#124a45', '#4d440d'] }, 'Soft card colours, one for each topic.'],
    ['shelf', 'Bookshelf', ['#e5d9cf', '#fbf7f3', '#1f1712', '#7b2d26'], ['#14100e', '#241d19', '#f6ece4', '#f0a58f'], 5, 'topic', { l: ['#f5b880', '#aed39b', '#a3c6ec', '#f0a9b8', '#c4b0ee', '#93d3c8', '#ecd56c'], d: ['#6b3c0c', '#2b5428', '#1a4a73', '#6b2438', '#47307f', '#0f5650', '#554b09'] }, 'Deeper colours, like book spines. The easiest to tell apart.'],
    ['garden', 'Garden beds', ['#dcedd2', '#fbfef8', '#1a2b14', '#2d6b2f'], ['#0e170d', '#1a2618', '#eaf5e4', '#93d67f'], 20, 'topic', { l: ['#ffcf9c', '#bfe8a6', '#b5dcf7', '#ffc0d4', '#d9c7fa', '#a9ead3', '#fbee8a'], d: ['#5f3a0e', '#22501c', '#164766', '#622541', '#432f74', '#0d5040', '#50490b'] }, 'Fresh colours, with each topic in its own bed.'],
  ].map(([id, name, l, d, r, set = 'calm', m, why]) => ({
    id,
    name,
    l,
    d,
    r,
    set,
    m,
    why: why || WHY[id],
    by: set === 'topic' ? 'topic' : undefined,
    vine: id === 'vine' || undefined,
  }));
  const FONTS = [
    ['google', 'Google Sans', '"Google Sans L"', 0.86, 600],
    ['figtree', 'Figtree', 'Figtree L', 0.86, 600],
    ['nunito', 'Nunito', 'Nunito L', 0.87, 700],
    ['atkinson', 'Atkinson', 'Atkinson L', 0.88, 600],
    ['literata', 'Literata', 'Literata L', 0.86, 500],
    ['courier', 'Courier', 'Courier L', 0.84, 700],
    ['device', 'Device font', 'system-ui', 0.86, 600],
  ];
  const lum = (h) => {
    const c = [1, 3, 5].map((i) => {
      const v = parseInt(h.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const con = (a, b) => {
    const x = lum(a),
      y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const mix = (a, b, k) =>
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(a.substr(i, 2), 16) * k + parseInt(b.substr(i, 2), 16) * (1 - k))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const reach = (from, to, bg, min) => {
    let k = 1,
      c = from;
    while (k > 0 && con(c, bg) < min) {
      k -= 0.05;
      c = mix(from, to, Math.max(0, k));
    }
    return c;
  };
  const both = (p, min, k, C) => {
    let c = k;
    for (; c < 1; c += 0.04) {
      const s = mix(p[2], p[0], c);
      if ([p[0], ...C].every((b) => con(s, b) >= min)) return s;
    }
    return p[2];
  };
  const hsl = (h) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255),
      M = Math.max(r, g, b),
      m = Math.min(r, g, b),
      l = (M + m) / 2,
      d = M - m;
    if (!d) return [0, 0, l];
    const H = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [H * 60, d / (1 - Math.abs(2 * l - 1)), l];
  };
  const hex = (h, s, l) => {
    const a = s * Math.min(l, 1 - l),
      f = (n) => {
        const k = (n + h / 30) % 12;
        return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
          .toString(16)
          .padStart(2, '0');
      };
    return '#' + f(0) + f(8) + f(4);
  };
  // The other mode of a theme the person makes, worked out from its colours.
  const flip = (p, toDark) => {
    const [bh, bs] = hsl(p[0]),
      [ah, as] = hsl(p[3]),
      s = Math.min(bs, 0.28);
    return toDark
      ? [hex(bh, s, 0.09), hex(bh, s * 0.85, 0.145), hex(bh, s * 0.6, 0.93), hex(ah, Math.min(as, 0.75), 0.7)]
      : [
          hex(bh, Math.min(bs, 0.5), 0.92),
          '#ffffff',
          hex(bh, Math.min(bs, 0.4), 0.12),
          hex(ah, Math.min(as, 0.8), 0.32),
        ];
  };
  // Card colours for a theme the person makes: six around the colour wheel from its accent, or seven like the topic dots
  const spread = (p, dark, by) => {
    const h = hsl(p[3])[0];
    return (by ? [32, 115, 208, 345, 255, 172, 52] : [0, 60, 120, 180, 240, 300].map((i) => (h + i) % 360)).map((x) =>
      hex(x, dark ? 0.5 : 0.85, dark ? 0.2 : 0.86),
    );
  };
  let S = { mode: 'light', theme: 'snow', font: 'google', mine: [] };
  try {
    const v = JSON.parse(localStorage.getItem('leaves-look'));
    if (v && Array.isArray(v.mine)) S = { ...S, ...v };
  } catch (e) {}
  const L = (window.Look = {
    S,
    BASE,
    FONTS,
    con,
    flip,
    all: () => [...BASE, ...S.mine],
    dark: () => S.mode === 'dark' || (S.mode === 'device' && mq.matches),
    // Changes when the letters get another size or shape
    font8: () => S.font + ' ' + S.theme,
    now: () => L.all().find((t) => t.id === S.theme) || BASE[1],
    pal: (t) => (L.dark() ? t.d : t.l),
    // The card colours of a theme: six, seven if they go by topic, or none if all its cards look the same
    many: (t) => (!t.m ? null : t.m === true ? spread(L.pal(t), L.dark(), t.by) : L.dark() ? t.m.d : t.m.l),
    keep() {
      try {
        localStorage.setItem('leaves-look', JSON.stringify(S));
      } catch (e) {}
    },
    apply() {
      const t = L.now(),
        p = L.pal(t),
        [bg, card, ink, ac] = p,
        M = L.many(t),
        C = M ? [card, ...M] : [card],
        f = FONTS.find((x) => x[0] === S.font) || FONTS[0],
        v = (k, x) => el.style.setProperty('--' + k, x);
      el.dataset.theme = L.dark() ? 'dark' : 'light';
      const go = C.map((c) => reach(ac, ink, c, 3.2)).find((g) => C.every((c) => con(g, c) >= 3.2)) || ink,
        say = L.dark()
          ? reach(mix(ac, bg, 0.42), '#000000', '#ffffff', 5)
          : reach(ac, '#000000', '#ffffff', 4.6);
      el.toggleAttribute('data-vine', !!t.vine);
      const tc = document.querySelector('meta[name=theme-color]');
      if (tc) tc.content = bg;
      v('bg', bg);
      v('card', card);
      for (let i = 0; i < 7; i++) v('k' + i, (M && M[i]) || card);
      v('k7', card);
      el.dataset.by = (M && t.by) || 'note';
      v('ink', ink);
      v('go', go);
      v('on', con('#ffffff', go) >= con('#101214', go) ? '#ffffff' : '#101214');
      v('say', say);
      // Lime's buttons are darker than its page, so its grey has to be darker too
      v('soft', both(p, t.id === 'lime' ? 5 : 4.6, 0.62, C));
      v('body', both(p, 7, 0.84, C));
      v('line', mix(ink, card, 0.13));
      v('field', mix(ink, bg, 0.075));
      v('edge', mix(ink, bg, 0.1));
      v('ring', mix(ink, card, 0.5));
      v('r', t.r + 'px');
      const fam = `${f[2].includes(' ') && !f[2].includes('"') ? '"' + f[2] + '"' : f[2]},"Vazirmatn L",system-ui,sans-serif`;
      v('ui', fam);
      v('read', fam);
      v('ts', f[3]);
      v('tw', f[4]);
    },
    set(o) {
      Object.assign(S, o);
      L.apply();
      L.keep();
      clearTimeout(L.t);
      L.t = setTimeout(() => L.faded && L.faded(), 460);
    },
  });
  L.apply();
  // The chosen font starts loading right away, before anything asks for it
  if (document.fonts) document.fonts.load('16px ' + el.style.getPropertyValue('--ui')).catch(() => {});
  mq.addEventListener('change', () => {
    L.apply();
    L.redraw && L.redraw();
  });
}
