/* Suggestions while writing: # lists your tags, [[ lists your notes. The same list helps in the tag box of a note and in search. */
const AC = document.createElement('div'),
  WRT = new Set(['ex', 'qt', 'zt']);
AC.id = 'ac';
AC.hidden = true;
AC.setAttribute('role', 'listbox');
AC.setAttribute('aria-label', 'Suggestions');
// The top layer keeps the list from being cut off by a small window. Older browsers get a plain one.
if (AC.showPopover) AC.setAttribute('popover', 'manual');
let ac = null,
  putting = false;
// Changes the text like typing does, so Ctrl+Z still works
function put8(x, a, b, s, at) {
  x.focus({ preventScroll: true });
  x.setSelectionRange(a, b);
  putting = true;
  let ok = a === b && !s;
  try {
    ok = ok || document.execCommand(s ? 'insertText' : 'delete', false, s);
  } catch (e) {}
  if (!ok) {
    x.setRangeText(s, a, b, 'end');
    x.dispatchEvent(new Event('input', { bubbles: true }));
  }
  putting = false;
  if (at !== undefined) x.setSelectionRange(at, at);
}
function acHide() {
  if (!ac) return;
  const x = ac.x;
  ac = null;
  AC.hidden = true;
  if (AC.hidePopover)
    try {
      AC.hidePopover();
    } catch (e) {}
  x.removeAttribute('aria-activedescendant');
}
// 0: starts with it. 1: a part inside starts with it. 2: it is somewhere in the middle.
const rank8 = (s, w) =>
    s.startsWith(w) ? 0 : s.split(/[\s/_-]+/).some((p) => p.startsWith(w)) ? 1 : s.includes(w) ? 2 : 9,
  best8 = (L, w, key) =>
    L.map((v, i) => [w ? rank8(norm8(key(v)), w) : 0, i, v])
      .filter((r) => r[0] < 9)
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
// What is being typed at the cursor, if it asks for suggestions
function acAsk(x) {
  if (x.id === 'gi' || x.id === 'qi') return { k: 'g', w: x.value, a: 0, b: x.value.length };
  if (x.selectionStart !== x.selectionEnd) return null;
  const p = x.selectionStart,
    pre = x.value.slice(0, p),
    post = x.value.slice(p);
  let m;
  if (WRT.has(x.id) && (m = pre.match(/\[\[([^\[\]\n]*)$/)))
    return { k: 'n', w: m[1], a: m.index, b: p + (post.match(/^[^\[\]\n]*\]\]/) || post.match(/^\]?/))[0].length };
  if ((WRT.has(x.id) || x.id === 'q') && (m = pre.match(/(?:^|\s|\btag:)#([\p{L}\p{N}_/-]*)$/u)))
    return { k: 't', w: m[1], a: p - m[1].length, b: p + post.match(/^[\p{L}\p{N}_/-]*/u)[0].length };
  return null;
}
function acFor(x) {
  const c = acAsk(x);
  // The note can have closed in the meantime
  if (!c || (c.k === 'g' && x.id === 'gi' && !cur)) return acHide();
  let L,
    on = 0;
  if (c.k === 'n') {
    const R = best8(
      N.filter((n) => n !== cur && n.t && !n.lk).sort((a, b) => b.at - a.at),
      norm8(c.w.trim()),
      (n) => n.t,
    ).slice(0, 30);
    L = R.map((r) => ({ v: r[2].t }));
    if (R.length && R[0][0] > 1) on = -1;
  } else {
    const typed = tagf(c.w),
      whole = x.value.slice(c.a, c.b).toLowerCase(),
      mine = c.k === 'g' ? tagsOf(x.id === 'qi' ? QN : cur) : [],
      // The word being typed is already in this note, but isn't a tag of yours yet
      half = (t, n) => c.k === 't' && x.id !== 'q' && cur && whole && n === 1 && holds(t, whole) && inTag(cur, t),
      PN = pinned(),
      at = (typed ? treeTags() : [...treeTags()].sort((a, b) => PN.includes(b[0]) - PN.includes(a[0]))).filter(([t, n]) => !mine.includes(t) && !half(t, n)),
      // A year only comes up when you type from its start
      R = best8(at, norm8(typed), (r) => r[0]).filter((r) => !/^\d+$/.test(typed) || r[0] === 0);
    L = R.slice(0, 40).map((r) => ({ v: r[2][0], c: r[2][1] }));
    if (R.length && R[0][0] > 1) on = -1;
    if (c.k === 'g') {
      if (typed && !mine.includes(typed) && !L.some((o) => o.v === typed)) L.push({ v: typed, nu: 1 });
      if (!typed) on = -1;
      else if (on < 0 || !R.length) on = L.findIndex((o) => o.nu);
    }
    // Finished already: Enter should start a new line
    if (c.k === 't' && L.length === 1 && L[0].v === typed) return acHide();
    const same = L.findIndex((o) => o.v === typed && !o.nu);
    if (same > 0) L.unshift(...L.splice(same, 1));
    if (same >= 0) on = c.k === 't' && x.id !== 'q' ? -1 : 0;
  }
  if (!L.length) return acHide();
  const host = x.closest('dialog') || document.body;
  if (AC.parentNode !== host) {
    acHide();
    host.append(AC);
  }
  ac = { x, c, L, on };
  AC.innerHTML = L.map((o, i) => {
    if (c.k === 'n') return `<div role="option" id="ac${i}" data-ac="${i}" dir="auto">${esc(o.v)}</div>`;
    const u = upOf(o.v);
    return `<div role="option" id="ac${i}" data-ac="${i}" style="${col(o.v)}"><i></i><span dir="auto">${o.nu ? 'New tag: ' : ''}${u ? `<small>${esc(u)}/</small>` : ''}${esc(endOf(o.v))}</span>${o.c ? `<em>${o.c}</em>` : ''}</div>`;
  }).join('');
  AC.hidden = false;
  if (AC.showPopover && !AC.matches(':popover-open')) AC.showPopover();
  acOn(on);
  acPlace();
}
function acOn(i) {
  ac.on = i;
  [...AC.children].forEach((e, j) => e.setAttribute('aria-selected', j === i));
  if (i >= 0) {
    ac.x.setAttribute('aria-activedescendant', 'ac' + i);
    AC.children[i].scrollIntoView({ block: 'nearest' });
  } else {
    ac.x.removeAttribute('aria-activedescendant');
    AC.scrollTop = 0;
  }
}
// Where a letter of a text box is on the screen, found with an invisible copy of the box
function spot8(x, p) {
  const r = x.getBoundingClientRect();
  if (x.tagName !== 'TEXTAREA') return { x: r.left, t: r.top, b: r.bottom };
  const s = getComputedStyle(x),
    d = document.createElement('div'),
    m = document.createElement('span');
  for (const k of 'fontFamily fontSize fontWeight fontStyle lineHeight letterSpacing wordSpacing textAlign textIndent direction unicodeBidi paddingTop paddingRight paddingBottom paddingLeft'.split(' '))
    d.style[k] = s[k];
  Object.assign(d.style, {
    position: 'fixed',
    left: r.left + 'px',
    top: r.top - x.scrollTop + 'px',
    width: x.clientWidth + 'px',
    boxSizing: 'border-box',
    visibility: 'hidden',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'break-word',
  });
  m.textContent = x.value.slice(p, p + 1).trim() || '\u200b';
  d.append(x.value.slice(0, p), m);
  // On the page itself, away from windows that are still moving in
  document.body.append(d);
  const q8 = m.getBoundingClientRect();
  d.remove();
  return { x: q8.left, t: q8.top, b: q8.bottom };
}
function acPlace() {
  if (!ac) return;
  const v = window.visualViewport,
    top = v ? v.offsetTop : 0,
    H8 = v ? v.height : innerHeight,
    W = innerWidth,
    s = spot8(ac.x, ac.c.a),
    below = top + H8 - s.b - 12,
    above = s.t - top - 12,
    want = Math.min(268, AC.scrollHeight + 2),
    // In the quick note it opens upwards, so that Save stays free
    up = above > below ? below < Math.min(want, 170) || ac.x.id === 'qi' : ac.x.id === 'qi' && above > 170;
  // Scrolled away with the text
  if (s.b < top - 4 || s.t > top + H8) return acHide();
  AC.style.maxHeight = Math.max(90, Math.min(268, up ? above : below)) + 'px';
  AC.style.left = Math.max(8, Math.min(s.x - 12, W - AC.offsetWidth - 8)) + 'px';
  AC.style.top = (up ? s.t - 6 - AC.offsetHeight : s.b + 6) + 'px';
}
function acPick(i) {
  const { x, c, L } = ac,
    o = L[i];
  acHide();
  if (x.id === 'qi') {
    qkTag(o.v);
    acFor(x);
    return;
  }
  if (c.k === 'g') {
    if (!tagsOf(cur).includes(o.v)) {
      cur.g.push(o.v);
      touch();
    }
    ed();
    $('gi').focus();
    return;
  }
  if (c.k === 'n') put8(x, c.a, c.b, '[[' + o.v + ']]');
  else {
    const sp = /^\s/.test(x.value.slice(c.b));
    put8(x, c.a, c.b, o.v + (sp ? '' : ' '));
    if (sp) x.setSelectionRange(x.selectionEnd + 1, x.selectionEnd + 1);
  }
  acHide();
}
document.addEventListener('input', (e) => {
  const x = e.target;
  if (WRT.has(x.id) || x.id === 'q' || x.id === 'gi' || x.id === 'qi') acFor(x);
});
document.addEventListener('focusin', (e) => {
  if (e.target.id === 'gi' || e.target.id === 'qi') acFor(e.target);
  else if (ac && e.target !== ac.x) acHide();
});
document.addEventListener('focusout', (e) => ac && e.target === ac.x && acHide());
// Moving the cursor away from the word closes the list
document.addEventListener('selectionchange', () => {
  if (!ac || ac.c.k === 'g') return;
  const c = acAsk(ac.x);
  if (!c || c.k !== ac.c.k || c.a !== ac.c.a) acHide();
});
document.addEventListener('scroll', (e) => ac && e.target !== AC && acPlace(), true);
addEventListener('resize', acPlace);
window.visualViewport && visualViewport.addEventListener('resize', acPlace);
AC.addEventListener('mousedown', (e) => e.preventDefault());
AC.addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-ac]');
  if (b && ac) acPick(+b.dataset.ac);
});
document.addEventListener(
  'keydown',
  (e) => {
    if (!ac || e.target !== ac.x || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = ac.L.length;
    if (e.key === 'ArrowDown') acOn((ac.on + 1) % n);
    else if (e.key === 'ArrowUp') acOn(ac.on < 1 ? n - 1 : ac.on - 1);
    else if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && ac.on >= 0) acPick(ac.on);
    else if (e.key === 'Escape') acHide();
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);
/* Brackets close themselves */
const PAIR = { '(': ')', '[': ']', '{': '}' },
  SHUT = new Set(Object.values(PAIR)),
  // Not in front of a word, and not in a sad face
  mayPair = (v, p) => /^($|[\s)\]}.,:;!?،؛؟])/.test(v.slice(p, p + 1)) && !/(^|\s)[:;]-?$/.test(v.slice(Math.max(0, p - 3), p));
document.addEventListener('beforeinput', (e) => {
  const x = e.target;
  if (!WRT.has(x.id) || !e.cancelable || e.isComposing) return;
  const v = x.value,
    a = x.selectionStart,
    b = x.selectionEnd,
    d = e.data;
  if (e.inputType === 'insertText' && PAIR[d]) {
    if (a !== b) {
      // Selected words go inside the brackets
      e.preventDefault();
      put8(x, a, b, d + v.slice(a, b) + PAIR[d]);
      x.setSelectionRange(a + 1, b + 1);
    } else if (mayPair(v, a)) {
      e.preventDefault();
      put8(x, a, a, d + PAIR[d], a + 1);
    } else return;
    acFor(x);
  } else if (e.inputType === 'insertText' && SHUT.has(d) && a === b && v[a] === d) {
    // Typing the closing one steps over it, unless one more is needed
    const l = v.slice(v.lastIndexOf('\n', a - 1) + 1, (v.indexOf('\n', a) + 1 || v.length + 1) - 1),
      o = Object.keys(PAIR).find((k) => PAIR[k] === d);
    if (l.split(o).length > l.split(d).length) return;
    e.preventDefault();
    x.setSelectionRange(a + 1, a + 1);
  } else if (e.inputType === 'deleteContentBackward' && a === b && a && PAIR[v[a - 1]] && PAIR[v[a - 1]] === v[a]) {
    e.preventDefault();
    put8(x, a - 1, a + 1, '');
    acFor(x);
  }
});
// Some phone keyboards don't let a letter be stopped. There the closing bracket is added right after.
document.addEventListener('input', (e) => {
  const x = e.target,
    d = (e.data || '').slice(-1);
  if (!WRT.has(x.id) || e.inputType !== 'insertCompositionText' || !PAIR[d]) return;
  setTimeout(() => {
    const p = x.selectionStart;
    if (p === x.selectionEnd && x.value[p - 1] === d && mayPair(x.value, p) && !/(^|\s)[:;]-?\($/.test(x.value.slice(Math.max(0, p - 4), p)))
      put8(x, p, p, PAIR[d], p);
    acFor(x);
  }, 0);
});
