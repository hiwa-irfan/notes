/* Voice notes into text with Groq (Whisper). The key stays on this device. */
let GK = '',
  TQ = [],
  tbusy = false,
  tnote = '';
const GURL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const plainOld = (b) => !b.trim() || /^\W*Transcription failed\W*$/i.test(b.trim());
async function soundOf(n) {
  const a = n.audio;
  if (a instanceof Blob) return a;
  let b = await mGet(a.n);
  if (!b && a.id && navigator.onLine && SY.folder) {
    b = await (await api('files/' + a.id + '?alt=media')).blob();
    await mPut(a.n, b);
  }
  return b;
}
async function groq(blob) {
  const ty = blob.type.split(';')[0],
    ex =
      {
        'audio/mp4': 'm4a',
        'video/mp4': 'mp4',
        'audio/mpeg': 'mp3',
        'audio/ogg': 'ogg',
        'audio/wav': 'wav',
        'audio/x-m4a': 'm4a',
        'audio/aac': 'm4a',
      }[ty] || 'webm',
    f = new FormData();
  f.append('file', new File([blob], 'voice.' + ex, { type: ty || 'audio/webm' }));
  f.append('model', 'whisper-large-v3');
  f.append('response_format', 'json');
  f.append('temperature', '0');
  let r;
  try {
    r = await fetch(GURL, { method: 'POST', headers: { Authorization: 'Bearer ' + GK }, body: f });
  } catch (e) {
    throw oops('net');
  }
  if (r.ok) return ((await r.json()).text || '').trim();
  const j = await r.json().catch(() => ({}));
  throw oops(
    r.status === 401 || r.status === 403
      ? 'key'
      : r.status === 429
        ? 'busy'
        : r.status >= 500
          ? 'net'
          : 'bad',
    (j.error || {}).message,
  );
}
const tqSave = () => kvPut('trq', TQ.length ? TQ : undefined).catch(() => {});
/* o.draft: words the browser guessed while you talked, replaced if you have not touched them */
function wantText(n, o = {}) {
  if (!GK || !n.audio || TQ.some((x) => x.id === n.id)) return;
  TQ.push({ id: n.id, draft: o.draft || '', ask: !!o.ask });
  tqSave();
  if (cur === n && $('ed').open && !write) ed();
  textRun();
}
async function textRun() {
  if (tbusy || !GK || !TQ.length) return;
  if (!navigator.onLine) {
    return;
  }
  tbusy = true;
  try {
    while (TQ.length && GK) {
      const q = TQ[0],
        n = N.find((x) => x.id === q.id);
      if (!n || !n.audio) {
        TQ.shift();
        tqSave();
        continue;
      }
      try {
        const b = await soundOf(n);
        if (!b) {
          TQ.shift();
          tqSave();
          if (q.ask) toast("This recording isn't on this device yet.");
          continue;
        }
        if (b.size > 25e6) throw oops('big');
        const s = await groq(b);
        TQ.shift();
        tqSave();
        if (!s) {
          if (q.ask) toast('No words were heard in this recording.');
        } else {
          const old = n.b;
          if (!old.includes(s)) {
            n.b =
              plainOld(old) || (q.draft && old.trim() === q.draft.trim())
                ? s
                : old.replace(/\s+$/, '') + '\n\n' + s;
            n.at = Date.now();
            save();
          }
          if (vn === n) {
            const was = brief(old);
            $('vx').textContent = n.b;
            if (!$('vn').value.trim() || $('vn').value === was) $('vn').value = brief(n.b);
            vgDraw();
          }
          if (cur === n && $('ed').open) {
            refresh();
            if (!write) ed();
          }
          draw();
          if (q.ask) toast('Turned into text');
        }
      } catch (e) {
        if (e.code === 'key') {
          tnote = 'Groq did not accept the key. Check it and paste it again.';
          toast(tnote);
          break;
        }
        if (e.code === 'busy' || e.code === 'net' || e.code === 'auth') {
          tnote = e.code === 'busy' ? "Groq's free limit is reached for now. The rest follow later." : '';
          clearTimeout(textRun.t);
          textRun.t = setTimeout(textRun, e.code === 'busy' ? 3e5 : 6e4);
          break;
        }
        TQ.shift();
        tqSave();
        toast(
          e.code === 'big'
            ? 'This recording is too long for the free plan.'
            : 'Groq could not read this recording. It is still saved.',
        );
      }
    }
  } finally {
    tbusy = false;
    if (vn && !TQ.some((x) => x.id === vn.id)) $('vs').removeAttribute('data-wait');
    if (cur && $('ed').open && !write) ed();
    if ($('sy').open && !fd && !KY && !typing()) syDraw();
  }
}
addEventListener('online', () => setTimeout(textRun, 1500));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) textRun();
});
const untold = () => N.filter((n) => n.audio && plainOld(n.b) && !TQ.some((x) => x.id === n.id));
function groqUI(B) {
  const u = untold().length;
  return (
    '<h3>Voice notes into text</h3>' +
    (GK
      ? `<p>On. New recordings are written down by Groq.${TQ.length ? ` ${TQ.length} waiting.` : ''}${tnote ? ' ' + esc(tnote) : ''}</p><div class="syr">${u ? B('gall', `Write down ${u} older ${u === 1 ? 'recording' : 'recordings'}`) : ''}${B('goff', 'Remove the key')}</div>`
      : `<p>Groq writes down what you say, free up to its daily limit. Make a key on <a href="https://console.groq.com/keys" target="_blank" rel="noopener">its keys page</a> and paste it here. The key stays on this device. Your recordings are sent to Groq.</p><input id="gkey" class="fin" type="password" placeholder="Starts with gsk_" aria-label="Groq key" autocomplete="off" spellcheck="false"><div class="syr">${B('gon', 'Turn on')}</div>`)
  );
}
async function groqDo(y, b) {
  if (y === 'gon') {
    const k = $('gkey').value.trim();
    if (!/^gsk_\w{20,}$/.test(k)) {
      toast('That is not a Groq key. It starts with gsk_.');
      return;
    }
    b.disabled = true;
    let ok = true;
    try {
      const r = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: 'Bearer ' + k },
      });
      ok = r.status !== 401 && r.status !== 403;
    } catch (e) {}
    if (!ok) {
      toast('Groq did not accept that key.');
      b.disabled = false;
      return;
    }
    GK = k;
    tnote = '';
    await kvPut('groq', k);
    document.activeElement.blur();
    syDraw();
    toast('Voice notes are now written down');
    textRun();
  } else if (y === 'goff') {
    GK = '';
    TQ = [];
    tnote = '';
    await kvPut('groq');
    tqSave();
    syDraw();
  } else if (y === 'gall') {
    untold().forEach((n) => wantText(n));
    syDraw();
    toast('Writing them down');
  }
}
