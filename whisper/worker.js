/* Runs Whisper away from the page, so typing stays smooth. The model and the sound never leave the device. */
'use strict';
let M = null,
  many = 1;
const say = (o) => postMessage(o);
async function start(blob, threads) {
  many = threads;
  const name = threads > 1 ? 'engine-threads.js' : 'engine-single.js',
    r = new FileReaderSync();
  importScripts(name);
  M = await LeavesWhisper({
    leavesThreads: threads,
    mainScriptUrlOrBlob: new URL(name, location.href).href,
    locateFile: (f) => new URL(f, location.href).href,
    leavesRead: (at, to, len) => {
      const b = new Uint8Array(r.readAsArrayBuffer(blob.slice(at, at + len)));
      M8().set(b, to);
      return b.length;
    },
    leavesProgress: (p) => say({ p }),
    print: () => {},
    printErr: () => {},
  });
  const k = M._lv_open(blob.size);
  if (!k) throw Error('model');
  say({ ready: k });
}
const M8 = () => M.HEAPU8;
function hear(pcm, lang) {
  const at = M._lv_room(pcm.length);
  if (!at) throw Error('memory');
  M.HEAPF32.set(pcm, at >> 2);
  const l = M.stringToNewUTF8(lang),
    e = M._lv_hear(at, pcm.length, l, many);
  M._free(l);
  if (e) throw Error('hear');
  say({ text: M.UTF8ToString(M._lv_text()), lang: M.UTF8ToString(M._lv_lang()) });
}
onmessage = async (e) => {
  const d = e.data;
  try {
    if (d.open) await start(d.open, d.threads);
    else if (d.pcm) hear(d.pcm, d.lang);
  } catch (x) {
    say({ bad: String((x && x.message) || x).slice(0, 200) });
  }
};
