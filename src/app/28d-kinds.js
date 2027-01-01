/* Kinds: what a note is, such as a poem or a journal. A kind is a tag from this list, so the files stay plain. The list is yours to change. */
// It travels with the sections, as one more record. Without one, these are the kinds.
const KIN0 = 'poem story story-idea thought journal letter dream-log essay speech quote lyrics reference list photo voice codes scrap'.split(' '),
  kindRec = () => SEC.find((s) => s.id === KIN8 && !s.del),
  kinds = () => (kindRec() || { tags: KIN0 }).tags,
  // poem/short is a poem too
  isKind = (t) => kinds().some((k) => holds(k, t)),
  kindsOf = (n) => tagsOf(n).filter(isKind),
  kindName = (k) => Cap(endOf(k).replace(/[-_]+/g, ' ')),
  // On cards and in notes the kind comes first
  kindFirst = (g) => [...g.filter(isKind), ...g.filter((t) => !isKind(t))];
const kindOwn = () => {
  let s = SEC.find((x) => x.id === KIN8);
  if (!s) {
    s = { id: KIN8, name: 'Kinds', tags: [...KIN0], n: 0, at: 0 };
    SEC.push(s);
  } else if (s.del) {
    delete s.del;
    s.tags = [...KIN0];
  }
  return s;
};
function kindsSet(L) {
  const s = kindOwn();
  s.tags = [...new Set(L)];
  secSave(s);
  if (cur && $('ed').open) ed();
  if ($('kd8').open) kdDraw();
  if ($('qk').open) qkTags();
}
function kindMark(t, on) {
  const was = kinds();
  kindsSet(on ? [...was, t] : was.filter((k) => k !== t));
  toast(on ? `${t} is a kind now` : `${t} is an ordinary tag now`, () => kindsSet(was));
}
/* The kind of the open note */
const kindSlot = (n) =>
  (kindsOf(n).length ? kindsOf(n) : [''])
    .map(
      (t) =>
        `<button class="kdc ${t ? '' : 'no'}" data-kd="${esc(t)}" aria-haspopup="dialog" ${t ? `style="${col(t)}" aria-label="Kind: ${esc(kindName(t))}. Press to change"` : 'aria-label="Choose what kind of note this is"'}>${t ? esc(kindName(t)) : 'Kind'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>`,
    )
    .join('');
let KDT = '',
  KDB = null,
  KDW = null,
  // In the quick note: how far the cursor is from the end, as the text before it can change
  KDE = null;
function kindMenu(b) {
  // Whoever was writing goes on writing, at the same place
  KDW = document.activeElement === $('ex') ? [$('ex').selectionStart, $('ex').selectionEnd] : null;
  const q = $('qt');
  KDE = document.activeElement === q ? [q.value.length - q.selectionStart, q.value.length - q.selectionEnd] : null;
  const m = $('kdm'),
    t = (KDT = b.dataset.kd),
    k0 = kinds().find((k) => t && holds(k, t));
  KDB = b;
  m.innerHTML =
    `<div class="kdl">${kinds()
      .map(
        (k) =>
          `<button data-kp="${esc(k)}" style="${col(k)}" aria-pressed="${k === k0}"><i></i><span dir="auto">${esc(kindName(k))}</span>${k === k0 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>' : ''}</button>`,
      )
      .join('')}</div><div class="kde">` +
    (t && !b.closest('#qg') ? `<button data-ks>${ico('notes')}See all of this kind</button>` : '') +
    (t ? `<button data-kp="">${ico('cross')}No kind</button>` : '') +
    `<button data-ke>${ico('pen')}Edit kinds</button></div>`;
  m.showModal();
  kindPlace();
  const on = m.querySelector('[aria-pressed=true]');
  on && on.scrollIntoView({ block: 'center' });
}
function kindPlace() {
  const m = $('kdm');
  if (!m.open || !KDB || !KDB.isConnected) return;
  const r = KDB.getBoundingClientRect(),
    up = r.top - 12,
    down = innerHeight - r.bottom - 12;
  m.style.maxHeight = Math.min(430, Math.max(up, down)) + 'px';
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = (up >= down ? Math.max(8, r.top - 6 - m.offsetHeight) : r.bottom + 6) + 'px';
}
// A phone's keyboard goes away when the menu opens, and the quick note moves down with it
window.visualViewport && visualViewport.addEventListener('resize', () => requestAnimationFrame(kindPlace));
function kindPut(n, old, k) {
  // Where the kind stands in the text it changes there. Otherwise it is one of the note's tags.
  if (old) {
    n.g = [...new Set(n.g.map((t) => (t === old ? k : t)))].filter(Boolean);
    n.b = n.b.replace(HTAG, (m, a, t) => (t.toLowerCase() === old ? a + (k ? '#' + k : t) : m));
  }
  if (k && !tagsOf(n).includes(k)) n.g = [k, ...n.g];
}
$('tg').addEventListener('mousedown', (e) => e.target.closest('[data-kd]') && e.preventDefault());
$('tg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-kd]');
  if (!b || !cur) return;
  e.stopPropagation();
  kindMenu(b);
});
function kindBack() {
  const q = $('qt');
  if (!KDE || !$('qk').open || $('kd8').open || $('kdm').open) return;
  const [a, b] = KDE.map((x) => Math.max(0, q.value.length - x));
  KDE = null;
  q.focus({ preventScroll: true });
  q.setSelectionRange(a, b);
}
$('kd8').addEventListener('close', kindBack);
$('kdm').addEventListener('close', () => {
  kindBack();
  if (!KDW || !cur || $('kd8').open || !$('ed').open) return;
  const [a, b] = KDW;
  KDW = null;
  write = true;
  $('ep').hidden = true;
  $('ex').hidden = false;
  $('ex').focus({ preventScroll: true });
  $('ex').setSelectionRange(a, b);
});
$('kdm').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button'),
    t = KDT;
  if (b || e.target === $('kdm')) $('kdm').close();
  if (!b) return;
  const d = b.dataset;
  if (d.ke !== undefined) kdOpen();
  else if (d.ks !== undefined) tagGo(kinds().find((k) => holds(k, t)) || t);
  else if (KDB && KDB.closest('#qg')) {
    if (t && d.kp && holds(d.kp, t)) return;
    QN.b = $('qt').value;
    kindPut(QN, t, d.kp);
    if (QN.b !== $('qt').value) {
      $('qt').value = QN.b;
      ls('leaves-quick', QN.b);
    }
    qkTags();
  } else if (cur && !(t && d.kp && holds(d.kp, t))) {
    kindPut(cur, t, d.kp);
    $('ex').value = cur.b;
    touch();
    ed();
  }
});
/* The list of kinds */
function kdDraw() {
  const at = new Map(treeTags()),
    L = kinds(),
    w = tagf($('kda').value);
  $('kdb').innerHTML = L.length
    ? L.map(
        (k) =>
          `<li style="${col(k)}"><button class="grp" data-kg="${esc(k)}" aria-label="Move ${esc(k)}. Use the up and down arrow keys" title="Drag to change the order">${gripI}</button><i></i><input data-kn="${esc(k)}" value="${esc(k)}" aria-label="Name of the kind ${esc(k)}" dir="auto" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><small>${at.get(k) || 0}</small><button class="ic" data-kx="${esc(k)}" aria-label="Take ${esc(k)} off the list" title="Take off the list">${ico('cross')}</button></li>`,
      ).join('')
    : '<li class="smp">No kinds. Add one below.</li>';
  $('kds').innerHTML = w
    ? [...at.keys()]
        .filter((t) => !yr(t) && !isKind(t) && t !== w && t.includes(w))
        .slice(0, 8)
        .map((t) => `<button class="chip" style="${col(t)}" data-kq="${esc(t)}">${esc(t)}<small>${at.get(t)}</small></button>`)
        .join('')
    : '';
  $('kdg').disabled = !w || L.includes(w) || yr(w);
}
function kdOpen() {
  $('kda').value = '';
  kdDraw();
  $('kd8').showModal();
}
A.kinds = kdOpen;
function kdName(x) {
  const k = x.dataset.kn,
    to = tagf(x.value);
  if (!to || to === k || yr(to) || holds(k, to)) {
    x.value = k;
    return;
  }
  // The new name goes into every note that has the old one
  mvTags([[k, to]], (n) => (n ? `${k} is now ${to}, in ${plu(n, 'note')}` : `${k} is now ${to}`));
}
function kdAdd(t) {
  if (!t || kinds().includes(t) || yr(t)) return;
  $('kda').value = '';
  kindsSet([...kinds(), t]);
  $('kdb').lastElementChild.scrollIntoView({ block: 'nearest' });
}
$('kda').oninput = kdDraw;
$('kd8').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing) return;
  if (e.target.id === 'kda') {
    e.preventDefault();
    kdAdd(tagf(e.target.value));
  } else if (e.target.dataset.kn) {
    e.preventDefault();
    e.target.blur();
  }
});
$('kdb').addEventListener('change', (e) => e.target.dataset.kn && kdName(e.target));
$('kd8').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('kd8') || (b && b.dataset.kc !== undefined)) return $('kd8').close();
  if (!b) return;
  const d = b.dataset;
  if (b.id === 'kdg') {
    kdAdd(tagf($('kda').value));
    $('kda').focus();
  } else if (d.kq) kdAdd(d.kq);
  else if (d.kx) kindMark(d.kx, false);
});
/* The order: drag a kind by its dots, or use the arrow keys on them */
const kdMove = (k, to) => {
  const L = kinds().filter((x) => x !== k);
  L.splice(to, 0, k);
  kindsSet(L);
};
$('kdb').addEventListener('keydown', (e) => {
  const k = e.target.dataset.kg,
    i = kinds().indexOf(k),
    to = i + (e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0);
  if (i < 0 || to === i) return;
  e.preventDefault();
  if (to < 0 || to >= kinds().length) return;
  kdMove(k, to);
  const g = $('kdb').children[to].querySelector('[data-kg]');
  g.focus();
  g.scrollIntoView({ block: 'nearest' });
});
let KG = null;
$('kdb').addEventListener('pointerdown', (e) => {
  let g = e.target.closest('[data-kg]');
  if (!g || e.button || KG) return;
  e.preventDefault();
  const at = [...$('kdb').children].indexOf(g.closest('li')),
    a = document.activeElement;
  // A new name that is still being typed is kept first. That draws the list again.
  if (a && a.dataset.kn) a.blur();
  const L = [...$('kdb').children],
    li = L[at],
    box = $('kdb').parentElement;
  if (!li) return;
  g = li.querySelector('[data-kg]');
  KG = {
    li,
    L,
    box,
    id: e.pointerId,
    k: g.dataset.kg,
    i: at,
    to: at,
    y: e.clientY + box.scrollTop,
    cy: e.clientY,
    max: box.scrollHeight - box.clientHeight,
    h: li.offsetHeight,
    mid: L.map((x) => x.offsetTop + x.offsetHeight / 2),
    raf: 0,
  };
  li.classList.add('drg');
  try {
    g.setPointerCapture(e.pointerId);
  } catch (x) {}
  const tick = () => {
    if (!KG) return;
    // Near the top or bottom the list moves along
    const r = box.getBoundingClientRect(),
      m = 56,
      y = KG.cy,
      by = y < r.top + m ? y - r.top - m : y > r.bottom - m ? y - r.bottom + m : 0;
    if (by) box.scrollTop = Math.max(0, Math.min(KG.max, box.scrollTop + by / 6));
    kgMove();
    KG.raf = requestAnimationFrame(tick);
  };
  KG.raf = requestAnimationFrame(tick);
});
function kgMove() {
  const d = KG,
    n = d.L.length - 1,
    dy = Math.max(d.mid[0] - d.mid[d.i] - 8, Math.min(d.mid[n] - d.mid[d.i] + 8, d.cy + d.box.scrollTop - d.y)),
    c = d.mid[d.i] + dy;
  d.li.style.transform = `translateY(${dy}px)`;
  let to = 0;
  // A row gives way when half of it is covered
  d.mid.forEach((m, j) => {
    if (j < d.i ? c > m + d.h / 2 : j > d.i && c > m - d.h / 2) to++;
  });
  if (to === d.to) return;
  d.to = to;
  d.L.forEach((x, j) => {
    if (j !== d.i)
      x.style.transform = j > d.i && j <= to ? `translateY(${-d.h}px)` : j < d.i && j >= to ? `translateY(${d.h}px)` : '';
  });
}
addEventListener('pointermove', (e) => KG && e.pointerId === KG.id && (KG.cy = e.clientY), { passive: true });
const kgEnd = (ok) => {
  if (!KG) return;
  if (ok) kgMove();
  const { k, i, to, raf } = KG;
  cancelAnimationFrame(raf);
  KG = null;
  if (ok && to !== i) kdMove(k, to);
  else kdDraw();
};
addEventListener('pointerup', (e) => KG && e.pointerId === KG.id && kgEnd(true));
addEventListener('pointercancel', (e) => KG && e.pointerId === KG.id && kgEnd(false));
$('kd8').addEventListener('close', () => kgEnd(false));
