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
  KDW = null;
function kindMenu(b) {
  // Whoever was writing goes on writing, at the same place
  KDW = document.activeElement === $('ex') ? [$('ex').selectionStart, $('ex').selectionEnd] : null;
  const m = $('kdm'),
    t = (KDT = b.dataset.kd),
    k0 = kinds().find((k) => t && holds(k, t)),
    r = b.getBoundingClientRect();
  m.innerHTML =
    `<div class="kdl">${kinds()
      .map(
        (k) =>
          `<button data-kp="${esc(k)}" style="${col(k)}" aria-pressed="${k === k0}"><i></i><span dir="auto">${esc(kindName(k))}</span>${k === k0 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>' : ''}</button>`,
      )
      .join('')}</div><div class="kde">` +
    (t ? `<button data-ks>${ico('notes')}See all of this kind</button><button data-kp="">${ico('cross')}No kind</button>` : '') +
    `<button data-ke>${ico('pen')}Edit kinds</button></div>`;
  m.showModal();
  const up = r.top - 12,
    down = innerHeight - r.bottom - 12;
  m.style.maxHeight = Math.min(430, Math.max(up, down)) + 'px';
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = (up >= down ? Math.max(8, r.top - 6 - m.offsetHeight) : r.bottom + 6) + 'px';
  const on = m.querySelector('[aria-pressed=true]');
  on && on.scrollIntoView({ block: 'center' });
}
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
$('kdm').addEventListener('close', () => {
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
  else if (cur && !(t && d.kp && holds(d.kp, t))) {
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
        (k, i) =>
          `<li style="${col(k)}"><i></i><input data-kn="${esc(k)}" value="${esc(k)}" aria-label="Name of the kind ${esc(k)}" dir="auto" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><small>${at.get(k) || 0}</small><button class="ic" data-ku="${esc(k)}" aria-label="Move ${esc(k)} up" ${i ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M12 19V6M6 11.500 12 5.500l6 6"/></svg></button><button class="ic" data-kx="${esc(k)}" aria-label="Take ${esc(k)} off the list" title="Take off the list">${ico('cross')}</button></li>`,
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
  else if (d.ku) {
    const L = [...kinds()],
      i = L.indexOf(d.ku);
    if (i < 1) return;
    [L[i - 1], L[i]] = [L[i], L[i - 1]];
    kindsSet(L);
    const y = [...$('kdb').querySelectorAll('[data-ku]')].find((x) => x.dataset.ku === d.ku);
    y && !y.disabled && y.focus();
  }
});
