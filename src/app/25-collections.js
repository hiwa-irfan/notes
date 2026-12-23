/* Collections: notes in an order you choose, kept in one small file in the notes folder */
// Ids from the shared file go into the page, so only plain ones are accepted
const okId = (x) => /^[\w-]{1,40}$/.test(x);
let COL = [],
  CI = '',
  CDY = false,
  BR = null,
  BRv = '';
const COLF = 'Leaves collections.json';
const byRef = () => {
    const k = LV + '|' + N.length;
    if (BRv !== k) {
      BRv = k;
      BR = new Map();
      for (const n of N) {
        BR.set(n.id, n);
        if (n.nf) BR.set(n.nf, n);
        if (n.f) BR.set(n.f, n);
      }
    }
    return BR;
  },
  refOf = (n) => n.f || n.nf || n.id,
  colNotes = (c) => {
    const m = byRef(),
      s = new Set();
    return c.items.map((i) => m.get(i.r)).filter((n) => n && !s.has(n) && s.add(n));
  },
  colLive = () => COL.filter((c) => !c.del).sort((a, b) => b.at - a.at),
  colGet = (id) => COL.find((c) => c.id === id && !c.del),
  colWords = (L) => L.reduce((s, n) => s + words(n), 0),
  num8 = (x) => x.toLocaleString('en-US');
const colSave = async (c) => {
    if (c) {
      c.at = Date.now();
    }
    CDY = true;
    await kvPut('cols', COL);
    chan && chan.postMessage({ cols: 1 });
    wantSync();
  },
  colSet = (c, L) => {
    const m = byRef(),
      keep = c.items.filter((i) => !m.has(i.r));
    c.items = [...L.map((n) => ({ r: refOf(n), t: n.lk ? 'Locked note' : name(n).slice(0, 60) })), ...keep];
  };
const colFresh = () => {
  const m = byRef();
  for (const c of COL)
    for (const i of c.items) {
      const n = m.get(i.r);
      if (n && n.f && i.r !== n.f) i.r = n.f;
    }
};
// One small shared file: take what is new from it, then write what is new here
async function shareFile(nm, key, get, merge, empty) {
  const f = (await query(`'${SY.folder.id}' in parents and trashed=false and name='${nm}'`))[0],
    s = (await kvGet(key)) || {};
  let h = s.h;
  if (f && f.md5Checksum !== s.md5) {
    const t = await (await api(`files/${f.id}?alt=media`)).text();
    h = hsh(t);
    try {
      await merge(JSON.parse(t));
    } catch (e) {
      if (e.code) throw e;
    }
  }
  const mine = get();
  if (empty() && !f) return;
  if (f && hsh(mine) === h) {
    await kvPut(key, { md5: f.md5Checksum, h });
    return;
  }
  const b = new Blob([mine]),
    r = f
      ? await (
          await api(`files/${f.id}?uploadType=multipart&fields=${FIE}`, {
            method: 'PATCH',
            ...multi({}, b, 'application/json'),
          })
        ).json()
      : await mkfile({ name: nm, parents: [SY.folder.id] }, b, 'application/json');
  await kvPut(key, { md5: r.md5Checksum, h: hsh(mine) });
}
const colSync = async () => {
  CDY = false;
  colFresh();
  await shareFile(
    COLF,
    'colsM',
    () =>
      JSON.stringify(
        {
          about: 'Collections of the Leaves notes app. Each one lists notes by their Drive file.',
          secs: [...SEC]
            .filter((s) => s.at)
            .map(({ id, name, tags, n, at, del }) => ({
              id,
              name,
              tags: del ? [] : tags,
              n,
              at,
              ...(del ? { del } : {}),
            }))
            .sort((a, b) => (a.id < b.id ? -1 : 1)),
          cols: COL.map(({ id, name, at, del, items }) => ({
            id,
            name,
            at,
            ...(del ? { del } : {}),
            items: del ? [] : items,
          })).sort((a, b) => (a.id < b.id ? -1 : 1)),
        },
        null,
        1,
      ),
    async (o) => {
      await secMerge(o.secs);
      let ch = false;
      for (const c of o.cols || []) {
        if (!c || !c.id || !okId(c.id) || !Array.isArray(c.items)) continue;
        const m = COL.find((x) => x.id === c.id);
        if (!m) {
          COL.push(c);
          ch = true;
        } else if (c.at > m.at) {
          Object.assign(m, c);
          if (!c.del) delete m.del;
          ch = true;
        }
      }
      if (ch) {
        await kvPut('cols', COL);
        if (view === 'cols') draw();
      }
    },
    () => !COL.length && !SEC.length,
  );
  await kvPut('cols', COL);
};
const colNew = (nm) => {
  const c = {
    id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: nm || 'New collection',
    items: [],
    at: Date.now(),
  };
  COL.push(c);
  return c;
};
const gripI =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.600"/></svg>';
function cols() {
  const v = $('v'),
    c = CI && colGet(CI);
  if (!c) {
    CI = '';
    const L = colLive().filter((c) => !q || norm8(c.name).includes(norm8(q)));
    v.innerHTML = `<div class="trh"><h2>Collections</h2><button class="nw" data-c8="new">New collection</button><p>Put notes in the order you want, read them as one piece, and export them together.</p></div>${
      L.length
        ? `<div class="cgr">${L.map((c) => {
            const T = colNotes(c);
            return `<button class="cc8" data-c8="open" data-id="${esc(c.id)}"><b dir="auto">${esc(c.name)}</b><small>${T.length} ${T.length === 1 ? 'note' : 'notes'}, ${num8(colWords(T))} words</small><span>${
              T.slice(0, 4)
                .map((n) => `<i dir="auto">${esc(name(n))}</i>`)
                .join('') || '<i>Nothing in it yet</i>'
            }</span></button>`;
          }).join('')}</div>`
        : '<div class="none">No collections yet. A set of poems or the pieces of a story is a good first one.</div>'
    }`;
    return;
  }
  const T = colNotes(c);
  v.innerHTML = `<div class="chd"><button class="ic" data-c8="back" aria-label="All collections">${ico('back')}</button><input id="cnm" value="${esc(c.name)}" aria-label="Name of the collection" dir="auto" maxlength="80" autocomplete="off"><button class="ic" data-c8="del" aria-label="Delete collection" title="Delete collection">${ico('bin')}</button></div><p class="cst">${T.length} ${T.length === 1 ? 'note' : 'notes'}, ${num8(colWords(T))} words</p><div class="syr cba"><button class="nw" data-c8="add">Add notes</button>${T.length ? '<button class="b" data-c8="read">Read</button><button class="b" data-c8="out">Export</button>' : ''}</div><ol class="cls" id="cls">${T.map((n, i) => `<li data-ci="${i}"><button class="grp" data-grip="${i}" aria-label="Move ${esc(name(n))}. Use the up and down arrow keys">${gripI}</button><button class="crw" data-c8="note" data-id="${esc(n.id)}"><b dir="auto">${n.lk ? ico('lock8') : ''}${esc(name(n))}</b><small dir="auto">${esc(n.lk ? 'Locked' : snip(n).slice(0, 90))}</small></button><small class="cwd">${words(n)}</small><button class="ic" data-c8="rm" data-id="${esc(n.id)}" aria-label="Take ${esc(name(n))} out">${ico('cross')}</button></li>`).join('')}</ol>${T.length ? '' : '<div class="none">Nothing in it yet. Press Add notes, or select notes anywhere and press Collect.</div>'}`;
}
const colMove = (c, a, b) => {
  const T = colNotes(c);
  if (b < 0 || b >= T.length || a === b) return false;
  const [x] = T.splice(a, 1);
  T.splice(b, 0, x);
  colSet(c, T);
  colSave(c);
  return true;
};
$('v').addEventListener('click', (e) => {
  const b = e.target.closest('[data-c8]');
  if (!b) return;
  e.stopPropagation();
  const k = b.dataset.c8,
    c = colGet(CI),
    n = b.dataset.id;
  if (k === 'new') {
    const x = colNew();
    colSave(x);
    CI = x.id;
    draw();
    $('cnm').focus();
    $('cnm').select();
  } else if (k === 'open') {
    CI = n;
    scrollTo(0, 0);
    draw();
  } else if (k === 'back') {
    CI = '';
    draw();
  } else if (!c) return;
  else if (k === 'del') {
    c.del = 1;
    const it = c.items;
    colSave(c);
    CI = '';
    draw();
    toast('Collection deleted. The notes stay.', () => {
      delete c.del;
      c.items = it;
      colSave(c);
      CI = c.id;
      draw();
    });
  } else if (k === 'add') pickOpen(c);
  else if (k === 'read') rdOpen(c.name, colNotes(c));
  else if (k === 'out') expOpen(colNotes(c), c.name);
  else if (k === 'note') {
    const o = N.find((x) => x.id === n);
    if (o) open(o, false);
  } else if (k === 'rm') {
    const was = c.items,
      o = N.find((x) => x.id === n);
    colSet(
      c,
      colNotes(c).filter((x) => x !== o),
    );
    colSave(c);
    draw();
    toast('Taken out. The note stays.', () => {
      c.items = was;
      colSave(c);
      draw();
    });
  }
});
$('v').addEventListener('input', (e) => {
  if (e.target.id !== 'cnm') return;
  const c = colGet(CI);
  if (c) {
    c.name = e.target.value.trim() || 'Collection';
    colSave(c);
  }
});
$('v').addEventListener('keydown', (e) => {
  if (e.target.id === 'cnm' && e.key === 'Enter') {
    e.preventDefault();
    e.target.blur();
    return;
  }
  const g = e.target.closest('[data-grip]');
  if (g && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    const a = +g.dataset.grip,
      b = a + (e.key === 'ArrowUp' ? -1 : 1);
    if (colMove(colGet(CI), a, b)) {
      draw();
      const x = $('cls').querySelector(`[data-grip="${b}"]`);
      x && x.focus();
    }
  }
});
// Drag by the dots
let DG = null;
$('v').addEventListener('pointerdown', (e) => {
  const g = e.target.closest('[data-grip]');
  if (!g || e.button) return;
  e.preventDefault();
  const li = g.closest('li'),
    L = [...$('cls').children],
    i = L.indexOf(li);
  DG = {
    li,
    L,
    i,
    to: i,
    y: e.clientY + scrollY,
    cy: e.clientY,
    h: li.offsetHeight + 8,
    mid: L.map((x) => x.offsetTop + x.offsetHeight / 2),
    raf: 0,
  };
  li.classList.add('drg');
  try {
    g.setPointerCapture(e.pointerId);
  } catch (x) {}
  const tick = () => {
    if (!DG) return;
    const m = 90,
      y = DG.cy;
    if (y < m) scrollBy(0, -(m - y) / 7);
    else if (y > innerHeight - m - 60) scrollBy(0, (y - (innerHeight - m - 60)) / 7);
    dgMove();
    DG.raf = requestAnimationFrame(tick);
  };
  DG.raf = requestAnimationFrame(tick);
});
function dgMove() {
  const d = DG,
    dy = d.cy + scrollY - d.y,
    c = d.mid[d.i] + dy;
  d.li.style.transform = `translateY(${dy}px) scale(1.015)`;
  let to = 0;
  d.mid.forEach((m, k) => {
    if (k !== d.i && c > m) to++;
  });
  if (to !== d.to) {
    d.to = to;
    d.L.forEach((x, k) => {
      if (k !== d.i)
        x.style.transform =
          k > d.i && k <= to ? `translateY(${-d.h}px)` : k < d.i && k >= to ? `translateY(${d.h}px)` : '';
    });
  }
}
addEventListener(
  'pointermove',
  (e) => {
    if (DG) DG.cy = e.clientY;
  },
  { passive: true },
);
const dgEnd = (ok) => {
  if (!DG) return;
  const { i, to, raf } = DG;
  cancelAnimationFrame(raf);
  DG = null;
  if (ok && to !== i) colMove(colGet(CI), i, to);
  draw();
};
addEventListener('pointerup', () => dgEnd(true));
addEventListener('pointercancel', () => dgEnd(false));
/* Pick notes for a collection */
let PK = null,
  PKS = new Set();
function pickOpen(c) {
  PK = c;
  PKS = new Set(colNotes(c).map((n) => n.id));
  $('cph').textContent = 'Add to ' + c.name;
  $('cpi').value = '';
  pickDraw();
  $('cp').showModal();
}
function pickDraw() {
  const v = $('cpi').value.trim(),
    sq0 = [TM, fixq],
    L = (v ? seek8(N.slice(), v) : N.slice().sort((a, b) => b.at - a.at)).slice(0, 80);
  [TM, fixq] = sq0;
  $('cpl').innerHTML =
    L.map(
      (n) =>
        `<button class="pkr" data-pk="${esc(n.id)}" aria-pressed="${PKS.has(n.id)}"><i>${tickIco}</i><span><b dir="auto">${esc(name(n))}</b><small dir="auto">${esc(n.lk ? 'Locked' : snip(n).slice(0, 80) || tagsOf(n).join(', '))}</small></span></button>`,
    ).join('') || '<p>Nothing found.</p>';
}
$('cpi').oninput = pickDraw;
$('cp').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (b && b.dataset.pk) {
    const i = b.dataset.pk;
    PKS.has(i) ? PKS.delete(i) : PKS.add(i);
    b.setAttribute('aria-pressed', PKS.has(i));
  } else if (e.target === $('cp') || b) $('cp').close();
});
$('cp').addEventListener('close', () => {
  const c = PK;
  PK = null;
  if (!c) return;
  const T = colNotes(c),
    keep = T.filter((n) => PKS.has(n.id)),
    m = new Set(T.map((n) => n.id)),
    ad = [...PKS]
      .filter((i) => !m.has(i))
      .map((i) => N.find((n) => n.id === i))
      .filter(Boolean);
  if (keep.length !== T.length || ad.length) {
    colSet(c, [...keep, ...ad]);
    colSave(c);
    draw();
  }
});
/* Put chosen notes in a collection */
let CTO = [];
const ctoDraw = () => {
  $('coc').innerHTML = colLive()
    .map((c) => {
      const m = new Set(colNotes(c)),
        k = CTO.filter((n) => m.has(n)).length;
      return `<button class="mr" data-co="${esc(c.id)}"><b dir="auto">${esc(c.name)}</b><small>${k === CTO.length ? 'already in it' : colNotes(c).length + ' notes'}</small></button>`;
    })
    .join('');
};
function collect(P) {
  if (!P.length) return;
  CTO = P;
  $('coh').textContent = P.length === 1 ? 'Add this note to' : `Add ${P.length} notes to`;
  $('coi').value = '';
  ctoDraw();
  $('co').showModal();
  if (!colLive().length) $('coi').focus();
}
function ctoDo(c) {
  const T = colNotes(c),
    s = new Set(T),
    ad = CTO.filter((n) => !s.has(n)),
    was = c.items;
  $('co').close();
  selEnd();
  if (ad.length) {
    colSet(c, [...T, ...ad]);
    colSave(c);
  }
  draw();
  if (cur) ed();
  toast(
    ad.length ? `Added to ${c.name}` : `Already in ${c.name}`,
    ad.length
      ? () => {
          c.items = was;
          colSave(c);
          draw();
        }
      : undefined,
  );
}
$('co').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('co') || (b && b.dataset.cox !== undefined)) $('co').close();
  else if (b && b.dataset.co) ctoDo(colGet(b.dataset.co));
  else if (b && b.id === 'con') {
    const v = $('coi').value.trim();
    if (!v) {
      $('coi').focus();
      return;
    }
    ctoDo(colNew(v));
  }
});
$('coi').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('con').click();
  }
};
/* Read them as one piece */
let RDL = [],
  RDT = '';
function rdOpen(t, L) {
  RDT = t;
  RDL = L;
  rdDraw();
  $('rd').showModal();
  $('rdb').scrollTop = 0;
  rdBar();
}
function rdDraw() {
  $('rdt').textContent = RDT;
  $('rdb').innerHTML = RDL.map((n) =>
    n.lk
      ? `<article><p class="smp">A locked note is here.</p></article>`
      : `<article data-rn="${esc(n.id)}">${n.t ? `<h2 dir="auto">${esc(n.t)}</h2>` : ''}${shots(n)
          .map((d) => `<img src="${esc(d instanceof Blob ? pic(n) : picOf(n, d))}" alt="">`)
          .join('')}<div class="md" dir="auto">${mdl(n.b)}</div></article>`,
  ).join('');
}
const rdBar = () => {
  const e = $('rdb'),
    m = e.scrollHeight - e.clientHeight,
    p = m > 0 ? e.scrollTop / m : 1;
  $('rdp').style.transform = `scaleX(${p})`;
  const w = colWords(RDL);
  $('rdw').textContent = `${num8(w)} words, about ${Math.max(1, Math.round(w / 220))} min`;
};
$('rdb').addEventListener('scroll', rdBar, { passive: true });
$('rd').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (b && b.dataset.rd === 'x') $('rd').close();
  else if (b && b.dataset.rd === 'out') {
    $('rd').close();
    expOpen(RDL, RDT);
  }
});
const inCols = (n) => {
  const L = colLive().filter((c) => colNotes(c).includes(n));
  return L.length
    ? '<h4>In collections</h4><div class="chips">' +
        L.map(
          (c) =>
            `<button class="chip" data-ic="${esc(c.id)}" style="min-height:40px">${esc(c.name)}</button>`,
        ).join('') +
        '</div>'
    : '';
};
$('el').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ic]');
  if (b) {
    e.stopPropagation();
    const id = b.dataset.ic;
    $('ed').close();
    CI = id;
    view === 'cols' ? draw() : go('cols');
  }
});
Object.assign(A, {
  cols: () => {
    selEnd();
    CI = '';
    view === 'cols' ? draw() : go('cols');
  },
  collect: () => collect([cur]),
});
