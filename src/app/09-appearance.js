// Appearance panel
let edt = null;
const lookBtn = (k, v, l, x = '') =>
  `<button data-${k}="${v}" aria-pressed="${Look.S[k === 'lm' ? 'mode' : k === 'lf' ? 'font' : 'theme'] === v}" ${x}>${l}</button>`;
const swat = (t) => {
  const p = Look.pal(t),
    M = Look.many(t);
  if (M)
    return `<button class="sw" data-lt="${esc(t.id)}" aria-pressed="${Look.now().id === t.id}"><span class="pv" style="background:${p[0]}"><span class="pvm">${M.slice(0, 6).map((c) => `<u style="background:${c};border-radius:${Math.min(t.r, 14) / 2.4}px"></u>`).join('')}</span></span><em dir="auto">${esc(t.name)}</em></button>`;
  return `<button class="sw" data-lt="${esc(t.id)}" aria-pressed="${Look.now().id === t.id}"><span class="pv" style="background:${p[0]}"><span style="background:${p[1]};border-radius:${Math.min(t.r, 14) / 1.6}px;box-shadow:0 0 0 1px ${p[2]}1f"><i style="background:${p[2]}"></i><i style="background:${p[2]};opacity:.45;width:62%"></i><b style="background:${p[3]}"></b></span>${t.vine ? `<svg class="pvv" viewBox="0 0 20 46" aria-hidden="true"><path d="M9 0C12 15 6 30 10 46" stroke="${Look.dark() ? '#8a7f6d' : '#a5967e'}"/><path d="M10 12c0 4 3 4 6 2c-1-4-4-4-6-2zM9 30c-1-4-4-4-7-2c2 4 5 4 7 2z" fill="${p[3]}"/></svg>` : ''}</span><em dir="auto">${esc(t.name)}</em></button>`;
};
const hardToRead = (t) => {
  const p = Look.pal(t);
  return [p[0], p[1], ...(Look.many(t) || [])].some((c) => Look.con(p[2], c) < 4.5);
};
function lookDraw0() {
  const all = Look.all(),
    t = Look.now(),
    mine = Look.S.mine.includes(t),
    i = all.indexOf(t),
    D = Look.dark();
  if (edt && edt === t.id) {
    const p = Look.pal(t),
      bad = hardToRead(t);
    $('lb').innerHTML =
      `<label class="fl1">Name<input id="ln" maxlength="24" value="${esc(t.name)}"></label><h4>${D ? 'Dark' : 'Light'} colours</h4><div class="cols">${['Background', 'Cards', 'Text', 'Accent'].map((l, k) => `<label><input type="color" data-col="${k}" value="${p[k]}"><span>${l}</span></label>`).join('')}</div><p class="smp" id="lw" ${bad ? '' : 'hidden'}>The text is hard to read on these colours. Try a ${D ? 'lighter' : 'darker'} text.</p><h4>Card colours</h4><div class="seg">${[
        ['one', 'One'],
        ['note', 'Each note'],
        ['topic', 'Each tag'],
      ]
        .map(([k, l]) => `<button data-lb="${k}" aria-pressed="${(t.m ? t.by || 'note' : 'one') === k}">${l}</button>`)
        .join('')}</div><h4>Corners</h4><input type="range" id="lc" min="0" max="26" value="${t.r}" aria-label="Corner roundness"><p class="smp">${t.own ? '' : `The ${D ? 'light' : 'dark'} version is made for you. `}Switch to ${D ? 'light' : 'dark'} to change it yourself.</p><div class="seg">${lookBtn('lm', 'light', 'Light')}${lookBtn('lm', 'dark', 'Dark')}</div><div class="lbs"><button class="b" data-la="done" aria-pressed="true">Done</button><button class="b" data-la="del">Delete theme</button></div>`;
    return;
  }
  $('lb').innerHTML =
    `<div class="seg">${lookBtn('lm', 'light', 'Light')}${lookBtn('lm', 'dark', 'Dark')}${lookBtn('lm', 'device', 'Same as device')}</div>
 <h4>Theme</h4><div class="stp"><button class="ic" data-la="prev" aria-label="Previous theme">${ico('back')}</button><strong aria-live="polite" dir="auto">${esc(t.name)}</strong><button class="ic nx" data-la="next" aria-label="Next theme">${ico('back')}</button></div><p class="smp why">${esc(t.why || '')}</p>
 ${[
   ['calm', 'Calm'],
   ['ease', 'Easy on the eyes'],
   ['write', 'For writing'],
   ['bold', 'Colourful'],
   ['many', 'A colour for each note'],
   ['topic', 'A colour for each tag'],
 ]
   .map(([k, l]) => `<h5>${l}</h5><div class="sws">${Look.BASE.filter((x) => x.set === k).map(swat).join('')}</div>`)
   .join('')}<h5>Yours</h5><div class="sws">${Look.S.mine.map(swat).join('')}<button class="sw" data-la="new"><span class="pv add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><em>New theme</em></button></div>${mine ? '<div class="lbs"><button class="b" data-la="edit">Edit this theme</button></div>' : ''}
 <h4>Front page</h4><label class="xc"><input type="checkbox" id="ldy" ${ls('leaves-day') === 'off' ? '' : 'checked'}><span>Show an old note from this day</span></label>
 <h4>Tags</h4><label class="xc"><input type="checkbox" id="lhn" ${ls('leaves-hints') === 'off' ? '' : 'checked'}><span>Suggest tags under a note</span></label>
 <h4>Font</h4><div class="fts">${Look.FONTS.map((f) => lookBtn('lf', f[0], `<span style='font-family:${f[2].includes('"') ? f[2] : f[2].includes(' ') ? `"${f[2]}"` : f[2]}'>${f[1]}</span>`)).join('')}</div>`;
}
const lookOpen = () => {
  edt = null;
  lookDraw();
  $('look').showModal();
};
Look.redraw = () => {
  draw();
  if ($('look').open) lookDraw();
};
$('look').addEventListener('click', (e) => {
  if (e.target === $('look')) {
    $('look').close();
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  e.stopPropagation();
  const d = b.dataset,
    all = Look.all(),
    i = all.indexOf(Look.now());
  let foc = null;
  if (d.lm) {
    Look.set({ mode: d.lm });
    foc = `[data-lm=${d.lm}]`;
  } else if (d.lf) {
    Look.set({ font: d.lf });
    foc = `[data-lf=${d.lf}]`;
  } else if (d.lb) {
    const t = Look.now();
    t.m = d.lb === 'one' ? undefined : true;
    t.by = d.lb === 'topic' ? 'topic' : undefined;
    Look.set({});
    foc = `[data-lb=${d.lb}]`;
  } else if (d.lt) {
    Look.set({ theme: d.lt });
    foc = `[data-lt="${d.lt}"]`;
  } else if (d.la === 'next' || d.la === 'prev') {
    Look.set({ theme: all[(i + (d.la === 'next' ? 1 : -1) + all.length) % all.length].id });
    foc = `[data-la=${d.la}]`;
  } else if (d.la === 'new') {
    const t = Look.now(),
      id = 'my' + Date.now(),
      n = Look.S.mine.length + 1;
    Look.S.mine.push({
      id,
      name: 'My theme' + (n > 1 ? ' ' + n : ''),
      l: [...t.l],
      d: [...t.d],
      m: t.m ? true : undefined,
      by: t.by,
      r: t.r,
      vine: t.vine,
      own: false,
    });
    edt = id;
    Look.set({ theme: id });
    foc = '#ln';
  } else if (d.la === 'edit') {
    edt = Look.S.theme;
    foc = '#ln';
  } else if (d.la === 'done') edt = null;
  else if (d.la === 'del') {
    const t = Look.now(),
      k = Look.S.mine.indexOf(t);
    Look.S.mine.splice(k, 1);
    edt = null;
    Look.set({ theme: 'clear' });
    toast('Theme deleted', () => {
      Look.S.mine.splice(k, 0, t);
      Look.set({ theme: t.id });
      Look.redraw();
    });
  } else if (d.la === 'x') {
    $('look').close();
    return;
  }
  const y = $('lb').scrollTop;
  lookDraw();
  $('lb').scrollTop = y;
  draw();
  if (foc) {
    const f = $('look').querySelector(foc);
    if (f) {
      f.focus({ preventScroll: true });
      if (d.la === 'new') f.select();
    }
  }
});
$('look').addEventListener('input', (e) => {
  const t = Look.now(),
    x = e.target;
  if (x.id === 'ln') t.name = x.value.trim() || 'My theme';
  else if (x.id === 'lc') t.r = +x.value;

  else if (x.dataset.col) {
    const D = Look.dark(),
      p = D ? t.d : t.l;
    p[x.dataset.col] = x.value;
    if (t.side === undefined) t.side = D;
    if (t.side !== D) t.own = true;
    if (!t.own) {
      const o = Look.flip(p, !D);
      if (D) t.l = o;
      else t.d = o;
    }
    $('lw').hidden = !hardToRead(t);
  }
  Look.apply();
  Look.keep();
});
$('look').addEventListener('close', () => draw());
