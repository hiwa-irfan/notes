/* Your own sections: a name and the tags you put under it. Kept in the collections file, so every device has them. */
const PIN8 = 'pinned',
  KIN8 = 'kinds';
let SEC = [],
  /** @type {any} */
  SED = null;
const secLive = () => SEC.filter((s) => !s.del && s.id !== PIN8 && s.id !== KIN8).sort((a, b) => a.n - b.n),
  secOf = (t) => secLive().find((s) => s.tags.includes(t)),
  secGet = (id) => SEC.find((s) => s.id === id && !s.del),
  secSave = async (...S) => {
    for (const s of S) s.at = Date.now();
    CDY = true;
    draw();
    await kvPut('secs', SEC);
    chan && chan.postMessage({ cols: 1 });
    wantSync();
  };
const secPut = (s, t) => {
  const o = secOf(t),
    C = [];
  if (o === s) return;
  if (o) {
    o.tags = o.tags.filter((x) => x !== t);
    C.push(o);
  }
  if (s) {
    s.tags = [...s.tags, t];
    C.push(s);
  }
  if (C.length) secSave(...C);
};
const secMerge = async (L) => {
  let ch = false;
  for (const c of L || []) {
    if (!c || !c.id || !okId(c.id) || !Array.isArray(c.tags)) continue;
    const m = SEC.find((x) => x.id === c.id);
    if (!m) {
      SEC.push(c);
      ch = true;
    } else if (c.at > m.at) {
      Object.assign(m, c);
      if (!c.del) delete m.del;
      ch = true;
    }
  }
  if (ch) {
    await kvPut('secs', SEC);
    draw();
  }
};
function secOpen(id) {
  SED = id ? secGet(id) : null;
  const N1 = !SED;
  if (N1) {
    SED = {
      id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      name: '',
      tags: [],
      n: Math.max(0, ...SEC.map((s) => s.n || 0)) + 1,
      at: 0,
    };
    SEC.push(SED);
  }
  $('sch').textContent = N1 ? 'New section' : 'Edit section';
  $('scn').value = SED.name;
  $('sci').value = '';
  secDraw();
  $('sc8').showModal();
  if (N1) $('scn').focus();
}
function secDraw() {
  const w = tagf($('sci').value),
    live = secLive(),
    i = live.indexOf(SED),
    at = treeTags().filter((x) => !yr(x[0]) || w),
    L = [...at.filter((x) => SED.tags.includes(x[0])), ...at.filter((x) => !SED.tags.includes(x[0]))].filter(
      (x) => !w || x[0].includes(w),
    );
  $('scc').innerHTML =
    L.slice(0, w ? 80 : 60)
      .map(([t, c]) => {
        const on = SED.tags.includes(t),
          o = !on && secOf(t);
        return `<button class="chip" data-st="${esc(t)}" aria-pressed="${on}" style="${col(t)}">${esc(t)}<small>${o ? 'in ' + esc(o.name || 'another section') : c}</small></button>`;
      })
      .join('') || '<p>No tag like that.</p>';
  $('scb').innerHTML =
    `${live.length > 1 && SED.at ? `<button class="b" data-sx="up" ${i < 1 ? 'disabled' : ''}>Move up</button><button class="b" data-sx="down" ${i > live.length - 2 ? 'disabled' : ''}>Move down</button>` : ''}${SED.at ? '<button class="b" data-sx="del">Delete section</button>' : ''}`;
}
$('sci').oninput = () => secDraw();
$('scn').oninput = () => {
  SED.name = $('scn').value.trim();
};
$('scn').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('sci').focus();
  }
};
$('sc8').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('sc8') || (b && b.dataset.sx === 'ok')) {
    $('sc8').close();
    return;
  }
  if (!b) return;
  const t = b.dataset.st,
    x = b.dataset.sx;
  if (t !== undefined) {
    const on = SED.tags.includes(t);
    if (on) SED.tags = SED.tags.filter((y) => y !== t);
    else {
      const o = secOf(t);
      if (o) {
        o.tags = o.tags.filter((y) => y !== t);
        o.at = Date.now();
      }
      SED.tags = [...SED.tags, t];
    }
    SED.ed = 1;
    const y = $('scc').scrollTop;
    b.setAttribute('aria-pressed', !on);
    b.querySelector('small').textContent = treeTags().find((z) => z[0] === t)[1];
    $('scc').scrollTop = y;
  } else if (x === 'up' || x === 'down') {
    const L = secLive(),
      i = L.indexOf(SED),
      o = L[i + (x === 'up' ? -1 : 1)];
    if (o) {
      [o.n, SED.n] = [SED.n, o.n];
      secSave(o, SED);
      secDraw();
    }
  } else if (x === 'del') {
    const s = SED;
    /** @type {any} */
  SED = null;
    s.del = 1;
    $('sc8').close();
    secSave(s);
    toast('Section deleted. The tags and notes stay.', () => {
      delete s.del;
      secSave(s);
    });
  }
});
$('sc8').addEventListener('close', () => {
  const s = SED;
  /** @type {any} */
  SED = null;
  if (!s) return;
  if (!s.name && !s.tags.length && !s.at) {
    SEC = SEC.filter((x) => x !== s);
    return;
  }
  s.name = s.name || 'Section';
  delete s.ed;
  secSave(s);
});
/* With a mouse: drag a tag onto a section */
let DT = '';
const nav8 = document.querySelector('nav'),
  dropOf = (e) => {
    const x = e.target.closest && e.target.closest('[data-in]');
    return x && x.dataset.in;
  },
  dropLit = (k) =>
    nav8
      .querySelectorAll('.fh[data-in]')
      .forEach((h) => h.classList.toggle('dov', h.dataset.in === k && !!k));
nav8.addEventListener('dragstart', (e) => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  DT = b.dataset.t;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', DT);
  setTimeout(() => DT && nav8.classList.add('dgn'), 0);
});
nav8.addEventListener('dragover', (e) => {
  const k = DT && dropOf(e);
  if (k && !(k === 'x' && !secOf(DT))) {
    e.preventDefault();
    dropLit(k);
  } else dropLit('');
});
nav8.addEventListener('drop', (e) => {
  const k = DT && dropOf(e);
  if (!k) return;
  e.preventDefault();
  const t = DT;
  dragOff();
  secPut(k === 'x' ? null : secGet(k), t);
});
const dragOff = () => {
  DT = '';
  nav8.classList.remove('dgn');
  dropLit('');
};
nav8.addEventListener('dragend', dragOff);
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest && e.target.closest('[data-sec]');
    if (b) {
      e.stopPropagation();
      e.preventDefault();
      secOpen(b.dataset.sec);
    }
  },
  true,
);
/* The same sections on the Index page */
function pockets(G) {
  const S = secLive(),
    P = (L, big) =>
      `<div class="pkg">${L.map(([t, ns], i) => pocket(t, ns, big && i === 0 && ns.length > 2)).join('')}</div>`,
    add = `<button class="tb8 sadd" data-sec="">${XI.plus}New section</button>`;
  // Kinds that are in none of your sections come last, under their own heading
  const KP = G.filter((g) => isKind(g[0]) && !secOf(g[0])),
    kh = KP.length
      ? `<div class="ish"><h3>Kinds</h3><button class="tb8" data-a="kinds" aria-label="Edit kinds">Edit</button></div>${P(KP)}`
      : '';
  G = G.filter((g) => !KP.includes(g));
  if (!S.length) return P(G, true) + (G.length > 3 ? add : '') + kh;
  const m = new Map(G),
    used = new Set();
  let h = '';
  for (const s of S) {
    const L = s.tags
      .filter((t) => m.has(t))
      .map((t) => [t, m.get(t)])
      .sort((a, b) => b[1].length - a[1].length);
    s.tags.forEach((t) => used.add(t));
    h += `<div class="ish"><h3 dir="auto">${esc(s.name)}</h3><button class="tb8" data-sec="${esc(s.id)}" aria-label="Edit ${esc(s.name)}">Edit</button></div>${L.length ? P(L) : '<p class="smp">No notes match in this section.</p>'}`;
  }
  const R = G.filter((g) => !used.has(g[0]));
  return h + (R.length ? `<div class="ish"><h3>Everything else</h3></div>${P(R)}` : '') + add + kh;
}
