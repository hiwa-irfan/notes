/* A list of new tags for many notes, made outside the app. It names each note by its Drive file and holds no text.
   Only tags change. The old ones are kept on this device, so all of it can be put back. */
const isPlan = (f) => /\.json$/i.test(f.name);
async function planRead(f) {
  const o = JSON.parse(await f.text());
  if (o.leaves !== 'tags' || !Array.isArray(o.notes)) throw Error('plan');
  const at = new Map(N.filter((n) => n.f).map((n) => [n.f, n])),
    ok = (g) => Array.isArray(g) && g.every((t) => typeof t === 'string'),
    same = (a, b) => [...a].sort().join() === [...b].sort().join(),
    L = [];
  let own = 0;
  for (const x of o.notes) {
    const [id, was, now] = Array.isArray(x) ? x : [],
      n = at.get(id);
    if (!n || n.lk || !ok(was) || !ok(now)) continue;
    const g = [...new Set(now.map(tagf).filter(Boolean))];
    if (same(n.g, g)) continue;
    // Tags you changed yourself since the list was made stay as they are
    if (!same(n.g, was)) own++;
    else L.push([n, g]);
  }
  return { L, own };
}
async function planGo(L) {
  await kvPut('tagsWas', { at: Date.now(), notes: L.map(([n, g]) => [n.id, n.g, g]) });
  L.forEach(([n, g]) => (n.g = g));
  await saveNow();
  if (cur && $('ed').open) ed();
  draw();
  wantSync(300);
  TWAS = await kvGet('tagsWas');
}
async function planBack() {
  const w = await kvGet('tagsWas');
  if (!w) return;
  const at = new Map(N.map((n) => [n.id, n]));
  let c = 0;
  for (const [id, was, now] of w.notes) {
    const n = at.get(id);
    if (n && !n.lk && n.g.join() === now.join()) {
      n.g = was;
      c++;
    }
  }
  TWAS = null;
  await kvPut('tagsWas', null);
  await saveNow();
  if (cur && $('ed').open) ed();
  draw();
  wantSync(300);
  toast(`${plu(c, 'note')} have their old tags again`);
}
let TWAS = null;
async function planAsk(f) {
  let p;
  try {
    p = await planRead(f);
  } catch (e) {
    toast('That file could not be read. Nothing was changed.');
    return;
  }
  if (!p.L.length) {
    toast('There is nothing to change.');
    return;
  }
  sure(
    `New tags for ${plu(p.L.length, 'note')}?`,
    `Only tags change, never the text.${p.own ? ` ${plu(p.own, 'note')} you changed yourself since then ${p.own === 1 ? 'stays' : 'stay'} as ${p.own === 1 ? 'it is' : 'they are'}.` : ''} You can put the old tags back from this page.`,
    'Change the tags',
    async () => {
      await planGo(p.L);
      if ($('sy').open) syDraw();
      toast(`${plu(p.L.length, 'note')} changed. Keep Leaves open until everything is in Drive.`);
    },
  );
}
