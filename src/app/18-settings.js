/* Themes follow the person too */
const SETF = 'Leaves settings.json',
  setNow = () => JSON.stringify({ look: Look.S, lamp: lp, quiet: MI });
async function settings() {
  const f = (await query(`'${SY.folder.id}' in parents and trashed=false and name='${SETF}'`))[0],
    s = (await kvGet('set')) || {},
    mine = setNow();
  if (f && f.md5Checksum !== s.md5 && (!s.md5 || hsh(mine) === s.h)) {
    try {
      const o = await (await api(`files/${f.id}?alt=media`)).json();
      if (o.look && Array.isArray(o.look.mine)) {
        for (const k of ['mode', 'theme', 'font', 'mine']) if (o.look[k] !== undefined) Look.S[k] = o.look[k];
        Look.set({});
      }
      if (o.lamp) {
        lp = { ...lp, ...o.lamp };
        ls('leaves-lamp', JSON.stringify(lp));
        lamp();
      }
      if (Array.isArray(o.quiet)) {
        MI = o.quiet;
        ls('leaves-mapoff', JSON.stringify(MI));
      }
    } catch (e) {
      if (e.code) throw e;
    }
    await kvPut('set', { md5: f.md5Checksum, h: hsh(setNow()) });
    return;
  }
  if (f && hsh(mine) === s.h) return;
  const r = f
    ? await (
        await api(`files/${f.id}?uploadType=multipart&fields=${FIE}`, {
          method: 'PATCH',
          ...multi({}, new Blob([mine]), 'application/json'),
        })
      ).json()
    : await mkfile({ name: SETF, parents: [SY.folder.id] }, new Blob([mine]), 'application/json');
  await kvPut('set', { md5: r.md5Checksum, h: hsh(mine) });
}
let wst = 0;
const wantSync = (t = 2500) => {
  if (!SY.folder) return;
  clearTimeout(wst);
  wst = setTimeout(() => sync(false), t);
  paintSync();
};
async function sync(all = true) {
  if (!SY.folder) return paintSync();
  if (SY.run) {
    SY.again = true;
    return;
  }
  if (!navigator.onLine) return paintSync();
  const go = async () => {
    if (SY.run) return;
    SY.run = true;
    SY.again = false;
    SY.two = 0;
    paintSync();
    try {
      if (dirty) await saveNow();
      if (!SY.met) {
        SY.met = 1;
        await nap(120);
      }
      await catchUp();
      await token();
      if (SY.auth.ask) await whoAmI();
      if (all || !SY.mid) await pull();
      if (KEYS.length && !(await kvGet('lockM'))) await lockSync();
      await push();
      if (all || CDY) await colSync();
      if (all) {
        await lockSync();
        await settings();
      }
      SY.err = '';
      SY.last = Date.now();
      SY.first = false;
      kvPut('last', SY.last);
      if (SY.two)
        toast(
          SY.two === 1
            ? 'A note was changed in two places. Both versions are kept.'
            : 'Some notes were changed in two places. Both versions are kept.',
        );
    } catch (e) {
      SY.err = e.code === 'stop' ? '' : e.code || 'bug';
      SY.msg = e.message;
    } finally {
      SY.run = false;
      SY.total = 0;
      SY.up = null;
      paintSync();
      if ($('ed').open && cur && !write) ed(true);
      if (SY.again && !SY.err) {
        clearTimeout(wst);
        wst = setTimeout(() => sync(true), 3000);
      }
    }
  };
  if (navigator.locks) await navigator.locks.request('leaves-sync', { ifAvailable: true }, (l) => l && go());
  else await go();
}
// End a running sync at the next safe point. What it didn't get to stays marked, so nothing is lost.
// A request that hangs is cut off after three seconds, which is the same as losing the connection for a moment.
function halt() {
  SY.stop = true;
  setTimeout(() => SY.stop && LIVE.forEach((a) => a.abort()), 3000);
}
async function pause() {
  halt();
  while (SY.run) await nap(40);
  SY.stop = false;
  clearTimeout(wst);
}
setInterval(() => {
  if (!document.hidden && SY.folder && !SY.run && !['auth', 'secret', 'other'].includes(SY.err)) sync();
}, 30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sync();
});
addEventListener('online', () => sync());
