/* Pasting keeps the formatting: what other apps and web pages put on the clipboard becomes markdown.
   Nothing from the page itself gets into Leaves, only text. */
const SKIP = /^(SCRIPT|STYLE|HEAD|TITLE|META|LINK|NOSCRIPT|TEMPLATE|SVG|BUTTON|SELECT|TEXTAREA|IFRAME|OBJECT|CANVAS|AUDIO|VIDEO|IMG|PICTURE)$/,
  // These stand apart from what is around them. The number is how many line breaks come between.
  BLOCK = {
    P: 2, H1: 2, H2: 2, H3: 2, H4: 2, H5: 2, H6: 2, UL: 2, OL: 2, BLOCKQUOTE: 2, PRE: 2, TABLE: 2, HR: 2, FIGURE: 2, DL: 2,
    DIV: 1, SECTION: 1, ARTICLE: 1, HEADER: 1, FOOTER: 1, MAIN: 1, ASIDE: 1, NAV: 1, LI: 1, TR: 1, DT: 1, DD: 1, FIGCAPTION: 1, ADDRESS: 1, DETAILS: 1, SUMMARY: 1,
  },
  MARKER = /^\s*(?:[-*]|\d+[.)]) /;
function htmlMd(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let marks = 0;
  // Bold, italic and crossed out, for the pieces of one line
  const wrap = (t, k, off) => {
    const m = t.match(/^(\s*)([^]*?)(\s*)$/);
    let x = m[2];
    if (!x) return t;
    const put = (c, on, no) => {
      if (on && !off && !no.test(m[2])) {
        x = c + x + c;
        marks++;
      }
    };
    put('*', k & 2, /[*`]/);
    put('**', k & 1, /[*`]/);
    put('~~', k & 4, /[~`]/);
    return m[1] + x + m[3];
  };
  // Gives the text of everything inside el
  const render = (el, st, plain) => {
    let out = '',
      gap = 0,
      brs = 0,
      runs = [];
    const flush = () => {
        const L = [];
        for (const r of runs) {
          const l = L[L.length - 1];
          l && l.k === r.k && !l.raw && !r.raw ? (l.t += r.t) : L.push({ ...r });
        }
        runs = [];
        out += L.map((r) => wrap(r.t, r.k, plain))
          .join('')
          .replace(/[ \t]+/g, ' ')
          .replace(/ $/, '');
      },
      sep = () => {
        if (out) out += '\n'.repeat(Math.min(2, gap + brs));
        gap = brs = 0;
      },
      // Text that belongs to the current line
      text = (t, k, raw) => {
        if (!t.trim() && !runs.length) return;
        if (gap || brs) sep();
        runs.push({ t: runs.length ? t : t.replace(/^\s+/, ''), k, raw });
      },
      line = () => {
        if (runs.length) flush();
        brs++;
      },
      block = (t, n) => {
        flush();
        if (t) {
          gap = Math.max(gap, n);
          sep();
          out += t;
        }
        gap = Math.max(gap, n);
      };
    const walk = (nodes, s) => {
      for (const n of nodes) {
        if (n.nodeType === 3) {
          let t = n.data.replace(/\u00a0/g, ' ').replace(/[\u200b\ufeff\r]/g, '');
          if (s.pre && t.trim())
            t.split('\n').forEach((l, i) => {
              if (i) line();
              if (l) text(l, s.k);
            });
          else text(t.replace(/\s+/g, ' '), s.k);
          continue;
        }
        if (n.nodeType !== 1) continue;
        const g = n.nodeName.toUpperCase(),
          css = n.style || {},
          raw = n.getAttribute('style') || '';
        if (SKIP.test(g) || css.display === 'none' || /mso-list:\s*ignore/i.test(raw)) continue;
        if (g === 'BR') {
          line();
          continue;
        }
        let k = s.k;
        const on = (bit, yes) => (k = yes ? k | bit : k & ~bit),
          w = css.fontWeight,
          deco = css.textDecorationLine || css.textDecoration || '';
        if (/^(B|STRONG|TH)$/.test(g)) on(1, true);
        if (/^(I|EM|CITE)$/.test(g)) on(2, true);
        if (/^(S|DEL|STRIKE)$/.test(g)) on(4, true);
        if (w) on(1, /^bold/.test(w) || +w >= 600);
        if (css.fontStyle) on(2, /italic|oblique/.test(css.fontStyle));
        if (deco.includes('line-through')) on(4, true);
        if (s.done) on(4, false);
        const ns = { k, done: s.done, pre: css.whiteSpace ? /^(pre|break-spaces)/.test(css.whiteSpace) : s.pre };
        if (g === 'A') {
          const u = address(n.getAttribute('href')),
            t = render(n, { k: 0 }, true).replace(/\s+/g, ' ').trim();
          if (!t) continue;
          if (!u || plain || /[`]/.test(t)) walk(n.childNodes, ns);
          else {
            marks++;
            text(t === u || t === u.replace(/\/$/, '') ? u : `[${t.replace(/\[/g, '(').replace(/\]/g, ')')}](${u})`, k, true);
          }
        } else if (/^(CODE|KBD|SAMP|TT)$/.test(g)) {
          const t = n.textContent.replace(/\s+/g, ' ').trim();
          if (t && !t.includes('`') && !plain) {
            marks++;
            text('`' + t + '`', 0, true);
          } else text(t, 0);
        } else if (/^H[1-6]$/.test(g)) {
          const t = render(n, { k: 0 }, true).replace(/\s*\n\s*/g, ' ').trim();
          if (t && !plain) marks++;
          block(t && (plain ? t : '#'.repeat(Math.min(4, +g[1])) + ' ' + t), 2);
        } else if (g === 'HR') {
          marks++;
          block('---', 2);
        } else if (g === 'PRE') {
          // Lines of code are often one element each
          for (const b of n.querySelectorAll('br')) b.replaceWith('\n');
          for (const b of n.querySelectorAll('button,style,script')) b.remove();
          const t = n.textContent.replace(/\r/g, '').replace(/^\n+|\s+$/g, '');
          if (t) marks++;
          block(t && (/^```/m.test(t) ? t : '```\n' + t + '\n```'), 2);
        } else if (g === 'BLOCKQUOTE') {
          const t = render(n, ns, plain);
          if (t) marks++;
          block(t && t.split('\n').map((l) => ('> ' + l).trim()).join('\n'), 2);
        } else if (g === 'UL' || g === 'OL') block(list(n, ns), 2);
        else if (g === 'TABLE') {
          const t = table(n);
          t === null ? (block('', 1), walk(n.childNodes, ns), block('', 1)) : block(t, 2);
        } else if (g === 'P' && /mso-list:\s*l\d/i.test(raw)) {
          // Word has no real lists here, only paragraphs with a bullet drawn in front
          const lv = +(raw.match(/level(\d)/i) || [0, 1])[1],
            ig = [...n.querySelectorAll('[style]')].find((x) => /mso-list:\s*ignore/i.test(x.getAttribute('style'))),
            no = ig && ig.textContent.match(/^\s*\(?(\d+)[.)]/);
          marks++;
          block('  '.repeat(Math.min(4, lv - 1)) + (no ? no[1] + '. ' : '- ') + render(n, ns, plain).replace(/\s*\n\s*/g, ' '), 1);
        } else if (BLOCK[g] || /^(block|flex|grid|list-item)$/.test(css.display)) {
          // Google Docs writes every line as a paragraph without space around it
          const zero = (v) => /^0(pt|px|cm|in)?$/.test(v || ''),
            tight = g === 'P' && ((zero(css.marginTop) && zero(css.marginBottom)) || /MsoNoSpacing/.test(n.className)),
            q = tight ? 1 : BLOCK[g] || 1;
          block('', q);
          const had = out.length;
          walk(n.childNodes, ns);
          flush();
          // A line break at the very end of a block shows nothing
          if (brs && out.length > had) brs--;
          gap = Math.max(gap, q);
        } else walk(n.childNodes, ns);
      }
    };
    walk(el.childNodes, st);
    flush();
    return out;
  };
  const list = (el, st) => {
    const o = [];
    let i = parseInt(el.getAttribute('start'), 10);
    if (!(i >= 0)) i = 1;
    for (const c of el.children) {
      const g = c.nodeName.toUpperCase();
      if (g === 'UL' || g === 'OL') {
        const t = list(c, st);
        if (t) o.push(t.replace(/^(?=.)/gm, '  '));
        continue;
      }
      if (g !== 'LI') continue;
      const v = parseInt(c.getAttribute('value'), 10);
      if (v >= 0) i = v;
      const box = c.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox], :scope > label input[type=checkbox]'),
        tick = box
          ? box.hasAttribute('checked')
          : c.getAttribute('role') === 'checkbox'
            ? c.getAttribute('aria-checked') === 'true'
            : null,
        // In a finished item the line through it comes from the tick
        s = tick ? { ...st, k: st.k & ~4, done: true } : st,
        L = [];
      let fence = false;
      for (const l of render(c, s).split('\n')) {
        if (/^```/.test(l)) {
          fence = !fence;
          L.push(l);
        } else if (fence || /^\|/.test(l)) L.push(l);
        else if (!l.trim()) continue;
        else if (L.length && MARKER.test(l)) L.push('  ' + l);
        else if (L.length && !MARKER.test(L[L.length - 1]) && !/^(```|\|)/.test(L[L.length - 1])) L[L.length - 1] += ' ' + l;
        else L.push(l);
      }
      if (!L.length) continue;
      marks++;
      const m = tick !== null ? `- [${tick ? 'x' : ' '}] ` : g && el.nodeName.toUpperCase() === 'OL' ? i + '. ' : '- ';
      i++;
      // An item that holds nothing but another list
      o.push((MARKER.test(L[0]) ? '  ' + L[0] : m + L[0]) + (L.length > 1 ? '\n' + L.slice(1).join('\n') : ''));
    }
    return o.join('\n');
  };
  // Many pages and mails use tables only to place things. Those give null, and count as ordinary text.
  const table = (el) => {
    if (el.querySelector('table') || el.getAttribute('role') === 'presentation') return null;
    const R = [...el.rows].map((r) =>
        [...r.cells].map((c) =>
          render(c, { k: 0 }, false)
            .replace(/\s*\n\s*/g, ' ')
            .replace(/\|/g, '/')
            .trim(),
        ),
      ),
      n = Math.max(0, ...R.map((r) => r.length));
    if (n < 2 || R.length < 2) return null;
    if ([...el.querySelectorAll('td,th')].some((c) => c.querySelector('ul,ol,pre,blockquote,h1,h2,h3'))) return null;
    marks++;
    const row = (r) => '| ' + Array.from({ length: n }, (_, i) => r[i] || ' ').join(' | ') + ' |',
      F = R.filter((r) => r.some(Boolean));
    return [row(F[0] || []), '|' + ' --- |'.repeat(n), ...F.slice(1).map(row)].join('\n');
  };
  const t = render(doc.body, { k: 0 })
    .replace(/[ \t]+$/gm, '')
    .replace(/^\n+|\s+$/g, '');
  return { t, marks };
}
// Only web addresses, in a form that the note can show as a link
function address(h) {
  if (!/^https?:\/\//i.test(h || '')) return '';
  try {
    let u = new URL(h);
    // Google Docs sends its links through a page of Google
    if (/(^|\.)google\.com$/.test(u.hostname) && u.pathname === '/url' && /^https?:/.test(u.searchParams.get('q') || ''))
      u = new URL(u.searchParams.get('q'));
    return u.href.replace(/[()<>\s*~]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  } catch (e) {
    return '';
  }
}
document.addEventListener('paste', (e) => {
  const x = e.target,
    d = e.clipboardData;
  if (!d || !['ex', 'zt', 'qt'].includes(x.id) || x.readOnly || e.defaultPrevented) return;
  const html = d.getData('text/html'),
    plain = d.getData('text/plain').replace(/\r\n?/g, '\n');
  // Code editors send their colours along, and the plain text is the better copy
  if (!html || html.length > 3e6 || [...d.types].some((t) => /vscode/.test(t))) return;
  let r;
  try {
    r = htmlMd(html);
  } catch (err) {
    return;
  }
  if (!r.marks || !r.t) return;
  let a = x.selectionStart,
    b = x.selectionEnd;
  const v = x.value;
  // Inside a block of code everything stays as it is
  if ((v.slice(0, a).match(/^```/gm) || []).length % 2) return;
  if (x === zt && hard()) a = b;
  const L = v.lastIndexOf('\n', a - 1) + 1,
    before = a ? v.slice(L, a) : '',
    after = v.slice(b).split('\n')[0],
    own = /^(\s*(?:[-*]|\d+[.)]) |#{1,4} |> |\||```|---$)/m,
    first = own.test(r.t.split('\n')[0]),
    last = own.test(r.t.slice(r.t.lastIndexOf('\n') + 1));
  let s = r.t;
  // An empty bullet that waits for text makes room for the pasted list
  if (first && /^\s*(?:[-*]( \[[ xX]\])?|\d+[.)]|#{1,4}|>) ?$/.test(before)) a = L;
  else if (first && before.trim()) s = '\n' + s;
  if (last && after.trim()) s += '\n';
  e.preventDefault();
  put8(x, a, b, s);
  const z = a + s.length;
  if (plain.trim())
    toast(
      'Pasted with its formatting.',
      () => {
        if (!x.isConnected || x.value.slice(a, z) !== s) return toast('The text has changed since. Use Undo on your keyboard.');
        put8(x, a, z, plain);
      },
      'Plain text',
    );
});
