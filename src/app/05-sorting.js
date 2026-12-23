// Sorting: one note at a time
let sq = [],
  sn = 0;
function sorter() {
  sq = N.filter(isLoose)
    .sort((a, b) => b.at - a.at)
    .map((n) => n.id);
  sn = 0;
  $('so').showModal();
  soDraw();
}
function soDraw(dir) {
  const n = N.find((x) => x.id === sq[sn]),
    left = sq.length - sn;
  if (!n && sn < sq.length) {
    sn++;
    return soDraw(dir);
  }
  if (!n) {
    $('sb0').innerHTML =
      `<div class="sod">${ico('done')}<h2>All sorted</h2><p>New notes without a topic will wait here.</p><button class="nw" data-o="x">Done</button></div>`;
    $('sb0').querySelector('button').focus();
    return;
  }
  const g = guess(n),
    rest = allTags()
      .map((t) => t[0])
      .filter((t) => !g.includes(t));
  $('sb0').innerHTML =
    `<div class="soh"><small>${sn + 1} of ${sq.length}</small><button class="ic" data-o="x" aria-label="Close">${ico('cross')}</button></div><div class="sow">${left > 2 ? '<div class="sh s3"></div>' : ''}${left > 1 ? '<div class="sh s2"></div>' : ''}<div class="sh s1" id="soc">${n.img ? `<img src="${esc(pic(n))}" alt="">` : ''}${n.t ? `<h3 dir="auto">${esc(n.t)}</h3>` : ''}${n.audio ? wave(n) : ''}<div class="md" dir="auto">${md(n.b)}</div></div></div><div class="sot">${g.map((t) => `<button class="chip gu" style="${col(t)}" data-o="t" data-q1="${esc(t)}">${esc(t)}</button>`).join('')}${rest.map((t) => `<button class="chip" style="${col(t)}" data-o="t" data-q1="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="sof"><input id="son" placeholder="New topic" aria-label="New topic" autocomplete="off"><button class="b" data-o="open">Open</button><button class="b" data-o="skip">Skip</button></div>`;
  if (dir)
    an(
      $('soc'),
      [
        { transform: 'translateY(9px) scale(.955)', opacity: 0.5 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 280 },
    );
}
function soGo(t) {
  const n = N.find((x) => x.id === sq[sn]),
    c = $('soc'),
    next = () => {
      sn++;
      soDraw(1);
    };
  if (t) {
    n.g.push(t);
    save();
    draw();
    toast('Filed under ' + t, () => {
      n.g = n.g.filter((x) => x !== t);
      sn = Math.max(0, sq.indexOf(n.id));
      save();
      draw();
      if ($('so').open) soDraw(1);
    });
  }
  const a = an(
    c,
    [
      { transform: 'none', opacity: 1 },
      { transform: t ? 'translateY(-70px) scale(.9)' : 'translateX(110%) rotate(4deg)', opacity: 0 },
    ],
    { duration: 190, easing: 'ease-in' },
  );
  if (a) {
    $('sb0').inert = true;
    a.onfinish = () => {
      $('sb0').inert = false;
      next();
    };
  } else next();
}
$('so').addEventListener('click', (e) => {
  e.stopPropagation();
  if (e.target === $('so')) {
    $('so').close();
    return;
  }
  const b = e.target.closest('[data-o]');
  if (!b) return;
  const o = b.dataset.o;
  if (o === 'x') $('so').close();
  else if (o === 't') soGo(b.dataset.q1);
  else if (o === 'skip') soGo('');
  else {
    const n = N.find((x) => x.id === sq[sn]);
    $('so').close();
    open(n, false);
  }
});
$('so').addEventListener('keydown', (e) => {
  if (e.target.id === 'son' && e.key === 'Enter') {
    e.preventDefault();
    const v = e.target.value
      .trim()
      .replace(/^#/, '')
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\p{L}\p{N}_-]/gu, '');
    if (v) soGo(v);
  }
});
