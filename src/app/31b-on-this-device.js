/* Voice notes into text on this device, with a Whisper model file the person picks.
   The engine is whisper.cpp in the whisper folder. Nothing is sent anywhere. */
let WM = null, // what is known about the model: name, size, kind
  WBY = 'near', // who writes voice notes out when there is also a key: near or far
  WW = null,
  WP = '',
  WBUSY = '',
  wrest = 0,
  wfile = null;
const near = () => !!WM && (!GK || WBY !== 'far'),
  ears = () => !!GK || !!WM;
const WL = [
  ['auto', 'Find out by itself'],
  ['en', 'English'],
  ['ar', 'Arabic'],
  ['ja', 'Japanese'],
  ['fa', 'Persian'],
  ['tr', 'Turkish'],
  ['de', 'German'],
  ['fr', 'French'],
  ['es', 'Spanish'],
];
const wlang = () => ls('leaves-wlang') || 'auto';
const earSays = (n) =>
  near()
    ? TQ[0] && TQ[0].id === n.id && tbusy
      ? 'Writing it down on this device' + (WP ? ', ' + WP : '')
      : 'Next in line'
    : navigator.onLine
      ? 'Writing it down'
      : 'Waits for internet';
/* The model has a storage of its own, apart from the notes */
const wdb = (mode, f) =>
  new Promise((ok, no) => {
    const o = indexedDB.open('leaves-model', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('m');
    o.onerror = () => no(o.error);
    o.onsuccess = () => {
      const t = o.result.transaction('m', mode),
        r = f(t.objectStore('m'));
      t.oncomplete = () => {
        o.result.close();
        ok(r.result);
      };
      t.onerror = t.onabort = () => {
        o.result.close();
        no(t.error || Error('storage'));
      };
    };
  });
const KIND8 = { 4: 'Tiny', 6: 'Base', 12: 'Small', 24: 'Medium', 32: 'Large' };
// Reads the start of the file, so a wrong one is refused before it is copied
async function modelOf(f) {
  const b = await f.slice(0, 48).arrayBuffer();
  if (b.byteLength < 48 || f.size < 1e6) return null;
  const v = new DataView(b),
    g = (i) => v.getInt32(i * 4, true);
  if (g(0) !== 0x67676d6c || g(1) < 51000 || g(1) > 53000 || ![80, 128].includes(g(10))) return null;
  return { name: f.name, size: f.size, kind: KIND8[g(5)] || 'Whisper', many: g(1) >= 51865 };
}
const noNear = (s) => Object.assign(Error('near'), { near: s });
const wsleep = () => {
  if (WW) WW.terminate();
  WW = null;
};
function ask8(w, msg, move) {
  return new Promise((ok, no) => {
    w.onmessage = (e) => {
      const d = e.data;
      if (d.p !== undefined) {
        WP = d.p + '%';
        const x = $('twp');
        if (x && cur && TQ[0] && TQ[0].id === cur.id) x.textContent = earSays(cur);
      } else if (d.bad) no(Error(d.bad));
      else ok(d);
    };
    w.onerror = (e) => {
      e.preventDefault && e.preventDefault();
      no(Error(e.message || 'worker'));
    };
    w.postMessage(msg, move || []);
  });
}
async function wake8(blob) {
  if (WW) return WW;
  const go = async (threads) => {
    const w = new Worker('whisper/worker.js');
    try {
      const r = await Promise.race([
        ask8(w, { open: blob, threads }),
        new Promise((_, no) => setTimeout(() => no(Error('slow')), 120000)),
      ]);
      w.many = r.ready === 2;
      return w;
    } catch (e) {
      w.terminate();
      throw e;
    }
  };
  // Several cores need a page the browser keeps apart from others, which sw.js asks for
  const t = self.crossOriginIsolated ? Math.max(1, Math.min(4, navigator.hardwareConcurrency || 1)) : 1;
  try {
    WW = await go(t);
  } catch (e) {
    if (t === 1 || e.message === 'model') throw e;
    WW = await go(1);
  }
  return WW;
}
async function pcmOf(blob) {
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let a;
  try {
    a = await new C(1, 1, 16000).decodeAudioData(await blob.arrayBuffer());
  } catch (e) {
    throw noNear("This device can't open that recording. It is still saved.");
  }
  const x = new Float32Array(a.getChannelData(0));
  for (let c = 1; c < a.numberOfChannels; c++) {
    const y = a.getChannelData(c);
    for (let i = 0; i < x.length; i++) x[i] += y[i];
  }
  if (a.numberOfChannels > 1) for (let i = 0; i < x.length; i++) x[i] /= a.numberOfChannels;
  // Whisper leaves out sounds shorter than a second
  if (x.length >= 17600) return x;
  const y = new Float32Array(17600);
  y.set(x);
  return y;
}
// Whisper names sounds in brackets, such as [Music]. Those are not words.
const clean9 = (s) =>
  s
    .replace(/\[[^\]\n]{1,40}\]|\((?:music|silence|applause|laughter|laughs|sighs|inaudible)[^)\n]{0,30}\)|[♪♫]/gi, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
async function nearHear(blob, q) {
  // If the app was closed by the device in the middle of this twice, the model is too big for it
  if ((q.tries || 0) >= 2)
    throw noNear('This recording could not be written out here. Try a smaller model. The recording is still saved.');
  q.tries = (q.tries || 0) + 1;
  await tqSave();
  clearTimeout(wrest);
  WP = '';
  try {
    const x = await pcmOf(blob),
      m = await wdb('readonly', (s) => s.get('model'));
    if (!m) {
      WM = null;
      await kvPut('wmodel');
      throw noNear('The model file is gone from this device. Choose it again in the Google Drive panel.');
    }
    const w = await wake8(m),
      r = await ask8(w, { pcm: x, lang: w.many ? wlang() : 'en' }, [x.buffer]);
    return clean9(r.text);
  } catch (e) {
    wsleep();
    if (e.near) throw e;
    // The engine comes from the app's own address the first time
    if (!navigator.onLine && /importScripts|fetch|load|network/i.test(e.message)) {
      q.tries = 0;
      throw oops('net');
    }
    throw noNear(
      'This device could not write out the recording. A smaller model may work. The recording is still saved.',
    );
  } finally {
    WP = '';
    // The model takes a lot of memory, so it goes when nothing is waiting
    clearTimeout(wrest);
    wrest = setTimeout(() => !tbusy && wsleep(), 45000);
  }
}
const mb = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.round(n / 1e6) + ' MB');
function nearUI(B) {
  if (WBUSY) return `<h3>Write out voice notes on this device</h3><p role="status">${esc(WBUSY)}</p>`;
  if (!WM)
    return `<h3>Write out voice notes on this device</h3><p>Uses a Whisper model file, like the ones for whisper.cpp. Your recordings stay here and it works without internet. It's slower than Groq and makes more mistakes.</p><p>Get a file from <a href="https://huggingface.co/ggerganov/whisper.cpp/tree/main" target="_blank" rel="noopener">the whisper.cpp page</a>, then choose it here. For a phone or tablet, take <b>ggml-base-q5_1.bin</b> (about 60 MB). <b>ggml-small-q5_1.bin</b> (about 190 MB) is more accurate and slower.</p>${B('wpick', 'Choose a model file')}`;
  const u = untold().length;
  return `<h3>Write out voice notes on this device</h3><dl class="kv"><dt>Model</dt><dd dir="auto">${esc(WM.name)}</dd><dt>Size</dt><dd>${WM.kind}, ${mb(WM.size)}</dd></dl>${GK ? `<div class="seg wby" role="group" aria-label="Who writes voice notes out"><button data-y="wnear" aria-pressed="${near()}">This device</button><button data-y="wfar" aria-pressed="${!near()}">${ai().name}</button></div>` : ''}${WM.many ? `<label class="fl1" for="wlang">Language you speak</label><select id="wlang" class="fin">${WL.map(([k, l]) => `<option value="${k}" ${wlang() === k ? 'selected' : ''}>${l}</option>`).join('')}</select>` : '<p>This model only knows English.</p>'}${near() && TQ.length ? `<p>${TQ.length} waiting.</p>` : ''}<p>${hear === 'off' ? 'While you record, nothing listens but this device.' : `While you record, your browser's own speech service listens too. Choose Sound only there to keep the sound on this device.`}</p><div class="syr">${u && near() ? B('gall', `Write down ${u} older ${u === 1 ? 'recording' : 'recordings'}`) : ''}${B('wpick', 'Choose another file')}${B('wdel', 'Remove the model')}</div>`;
}
const wsay = (s) => {
  WBUSY = s;
  if ($('sy').open && !fd && !KY) syDraw();
};
async function nearTake(f) {
  const m = await modelOf(f).catch(() => null);
  if (!m) {
    toast("That isn't a Whisper model Leaves can use. Its name should start with ggml and end with .bin.");
    return;
  }
  if (m.size > 1.7e9) {
    toast('This model is too big for a browser. Choose one under 1.7 GB.');
    return;
  }
  if (tbusy && near()) {
    toast('Wait until the recording is written out, then choose again.');
    return;
  }
  const old = WM;
  try {
    wsay('Copying the model into Leaves.');
    try {
      const e = await navigator.storage.estimate();
      if (e.quota - e.usage < m.size * 1.1) throw noNear('There is not enough free space for this model.');
    } catch (e) {
      if (e.near) throw e;
    }
    wsay('Trying the model. This can take a minute.');
    wsleep();
    // Tried before it is kept, so a broken file never replaces a good one
    await wake8(f);
    await wdb('readwrite', (s) => s.put(f, 'model'));
    WM = m;
    if (!old) {
      // The point of this is to keep the sound here
      hear = 'off';
      ls('leaves-hear', hear);
      hearUI();
    }
    await kvPut('wmodel', m);
    wsay('');
    toast('Voice notes are now written out on this device');
    clearTimeout(wrest);
    wrest = setTimeout(() => !tbusy && wsleep(), 45000);
    textRun();
  } catch (e) {
    wsleep();
    wsay('');
    toast(
      e.near ||
        (!navigator.onLine
          ? 'You need internet once, to get the part that runs the model.'
          : e.name === 'QuotaExceededError'
            ? 'There is not enough free space for this model.'
            : "This model didn't start on this device. Try a smaller one."),
    );
  }
}
async function nearDo(y) {
  if (y === 'wpick') {
    // Not part of the panel, which may be drawn again while the person is still choosing
    const i = (wfile = document.createElement('input'));
    i.type = 'file';
    i.onchange = () => i.files[0] && nearTake(i.files[0]);
    i.click();
  } else if (y === 'wnear' || y === 'wfar') {
    WBY = y.slice(1);
    await kvPut('wby', WBY);
    syDraw();
    textRun();
  } else if (y === 'wdel') {
    wsleep();
    WM = null;
    if (!GK) {
      TQ = [];
      tqSave();
    }
    await kvPut('wmodel');
    await wdb('readwrite', (s) => s.delete('model')).catch(() => {});
    syDraw();
    toast('Model removed from this device');
  }
}
$('sy').addEventListener('change', (e) => {
  if (e.target.id === 'wlang') ls('leaves-wlang', e.target.value);
});
