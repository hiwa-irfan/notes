/* Looks after a recording: keeps the screen on, and notices when the device stopped listening.
   A web app can't record reliably behind a locked screen, so the least it can do is say so. */
function recWatch(mr, track) {
  let wl = null,
    over = false,
    lost = 0,
    pieces = 0,
    muted = 0,
    away = null,
    timer = 0;
  const say = (s) => {
    $('rw').textContent = s;
    $('rw').hidden = !s;
  };
  const long = (ms) => {
    const s = Math.round(ms / 1000);
    return s < 90 ? s + ' seconds' : Math.round(s / 60) + ' minutes';
  };
  const gap = () => 'About ' + long(lost) + ' may be missing. The device stopped listening for a while.';
  const awake = async () => {
    if (over || document.hidden || (wl && !wl.released)) return;
    try {
      const w = await navigator.wakeLock.request('screen');
      if (over) w.release().catch(() => {});
      else wl = w;
    } catch (e) {
      if (!over && !lost && !document.hidden) say('Your screen may turn off by itself. Keep it on while you record.');
    }
  };
  const unmute = () => {
    if (!muted) return;
    const d = Date.now() - muted;
    muted = 0;
    if (d > 2000) lost += d;
  };
  // Pieces come about once a second, a little slower on some devices. Far too few means a gap.
  const back = () => {
    clearTimeout(timer);
    if (muted) {
      const d = Date.now() - muted;
      if (d > 2000) {
        lost += d;
        muted = Date.now();
      }
    }
    if (away) {
      const miss = Date.now() - away.at - (pieces - away.pieces) * 1150;
      if (miss > 3000) lost = Math.max(lost, away.lost + miss);
      away = null;
    }
    if (lost && !over) say(gap());
  };
  const seen = () => {
    clearTimeout(timer);
    if (document.hidden) {
      if (!away) away = { at: Date.now(), pieces, lost };
    } else {
      awake();
      // Give pieces that were waiting a moment to arrive
      timer = setTimeout(back, 1500);
    }
  };
  mr.addEventListener('dataavailable', (e) => e.data.size && pieces++);
  track.addEventListener('mute', () => (muted = muted || Date.now()));
  track.addEventListener('unmute', () => {
    unmute();
    if (lost && !document.hidden && !away) say(gap());
  });
  document.addEventListener('visibilitychange', seen);
  say('');
  awake();
  return {
    // Ends the watch. Gives back what to tell the person, or nothing if all went well.
    end(cut) {
      back();
      over = true;
      document.removeEventListener('visibilitychange', seen);
      if (wl) wl.release().catch(() => {});
      return cut ? 'The device stopped this recording early. What it heard until then is saved.' : lost ? gap() : '';
    },
  };
}
// Says it once the person is looking at the app again
function tellSeen(s) {
  if (document.hidden || ALK) setTimeout(tellSeen, 700, s);
  else toast(s);
}
