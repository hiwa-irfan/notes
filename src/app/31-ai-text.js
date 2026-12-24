/* Voice notes and handwriting into text, with the person's own Groq or Gemini key. The key stays on this device.
   Its first letters say whose it is. */
let GK = '',
  TQ = [],
  tbusy = false,
  tnote = '';
const AIS = {
  groq: { name: 'Groq', url: 'https://api.groq.com/openai/v1/', big: 25e6 },
  // Sound and pictures go inside the request, which may be 20 MB in all
  gemini: { name: 'Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/', big: 14e6 },
};
// Tried in this order, because Google retires its models often
const GEMS = ['gemini-3.8-flash', 'gemini-flash-latest'];
const whose = (k) => (/^gsk_\w{20,}$/.test(k) ? 'groq' : /^(AIza|AQ\.)[\w.-]{20,}$/.test(k) ? 'gemini' : ''),
  ai = () => AIS[whose(GK)] || AIS.groq,
  keyHead = (k) => (whose(k) === 'gemini' ? { 'x-goog-api-key': k } : { Authorization: 'Bearer ' + k });
async function aiCall(path, body, type) {
  let r;
  try {
    r = await fetch(ai().url + path, {
      method: 'POST',
      headers: { ...keyHead(GK), ...(type ? { 'Content-Type': type } : {}) },
      body,
    });
  } catch (e) {
    throw oops('net');
  }
  if (r.ok) return r.json();
  const x = await r.text().catch(() => '');
  throw oops(
    r.status === 401 || r.status === 403 || /API_KEY_INVALID|API key not valid/.test(x)
      ? 'key'
      : r.status === 429
        ? 'busy'
        : r.status === 404
          ? 'model'
          : r.status >= 500
            ? 'net'
            : 'bad',
    x.slice(0, 200),
  );
}
async function gemini(say, blob, type) {
  const body = JSON.stringify({
    contents: [
      {
        role: 'user',
        parts: [{ inline_data: { mime_type: type, data: b64e(await blob.arrayBuffer()) } }, { text: say }],
      },
    ],
  });
  for (const m of GEMS)
    try {
      const j = await aiCall(`models/${m}:generateContent`, body, 'application/json');
      return clean8(
        (((j.candidates || [])[0] || {}).content || { parts: [] }).parts
          .filter((p) => p.text && !p.thought)
          .map((p) => p.text)
          .join(''),
      );
    } catch (e) {
      if (e.code !== 'model' || m === GEMS[GEMS.length - 1]) throw e;
    }
}
const clean8 = (t) => {
  const s = t.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  return /^NONE\.?$/.test(s) ? '' : s;
};
/* Handwriting: the model gets a black and white picture of the strokes, and nothing else from the note */
const SEE =
    'Write out the handwriting in this picture exactly as it is written, in its own language and script. Do not translate, correct or explain. Join lines that only wrap, keep a blank line between paragraphs, and start list items with "- ". Reply with the text only. If there are no words, reply with NONE.',
  HEAR =
    'Write down what is said in this recording, word for word, in the language it is spoken in. Do not translate, summarise or explain. Reply with the text only. If nobody speaks, reply with NONE.';
async function aiRead(blob) {
  if (whose(GK) === 'gemini') return gemini(SEE, blob, 'image/png');
  const j = await aiCall(
    'chat/completions',
    JSON.stringify({
      model: 'qwen/qwen3.8-27b',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: SEE },
            {
              type: 'image_url',
              image_url: { url: 'data:image/png;base64,' + b64e(await blob.arrayBuffer()) },
            },
          ],
        },
      ],
    }),
    'application/json',
  );
  return clean8(((j.choices || [])[0] || { message: {} }).message.content || '');
}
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
async function aiHear(blob) {
  const ty = blob.type.split(';')[0];
  if (whose(GK) === 'gemini')
    return gemini(
      HEAR,
      blob,
      { 'audio/mp4': 'audio/m4a', 'audio/x-m4a': 'audio/m4a' }[ty] || ty || 'audio/webm',
    );
  const ex =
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
  return ((await aiCall('audio/transcriptions', f)).text || '').trim();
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
        if (b.size > ai().big) throw oops('big');
        const s = await aiHear(b);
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
          tnote = ai().name + ' did not accept the key. Check it and paste it again.';
          toast(tnote);
          break;
        }
        if (e.code === 'busy' || e.code === 'net' || e.code === 'auth') {
          tnote = e.code === 'busy' ? ai().name + "'s limit is reached for now. The rest follow later." : '';
          clearTimeout(textRun.t);
          textRun.t = setTimeout(textRun, e.code === 'busy' ? 3e5 : 6e4);
          break;
        }
        TQ.shift();
        tqSave();
        toast(
          e.code === 'big'
            ? 'This recording is too long to send.'
            : ai().name + ' could not read this recording. It is still saved.',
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
    '<h3>Write it out with AI</h3>' +
    (GK
      ? `<p>On, with ${ai().name}. It turns voice notes and handwriting into text.${TQ.length ? ` ${TQ.length} waiting.` : ''}${tnote ? ' ' + esc(tnote) : ''}</p><div class="syr">${u ? B('gall', `Write down ${u} older ${u === 1 ? 'recording' : 'recordings'}`) : ''}${B('goff', 'Remove the key')}</div>`
      : `<p>Turns voice notes into text, and usually reads handwriting better than Google Drive does. Paste your own key from <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq</a> or <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Gemini</a>. Both are free up to a limit.</p><p>Your recordings and handwriting are sent to that company. With a free Gemini key, Google can use them to improve its products, so don't use it for private notes. The key stays on this device.</p><input id="gkey" class="fin dots" type="text" autocapitalize="off" placeholder="Paste the key" aria-label="Groq or Gemini key" autocomplete="off" spellcheck="false"><div class="syr">${B('gon', 'Turn on')}</div>`)
  );
}
async function groqDo(y, b) {
  if (y === 'gon') {
    const k = $('gkey').value.trim();
    const w = whose(k);
    if (!w) {
      toast('That does not look like a Groq or Gemini key. Copy the whole key and paste it again.');
      return;
    }
    b.disabled = true;
    let ok = true;
    try {
      const r = await fetch(AIS[w].url + 'models', { headers: keyHead(k) });
      ok = ![400, 401, 403].includes(r.status);
    } catch (e) {}
    if (!ok) {
      toast(AIS[w].name + ' did not accept that key.');
      b.disabled = false;
      return;
    }
    GK = k;
    tnote = '';
    await kvPut('groq', k);
    document.activeElement.blur();
    syDraw();
    toast('Voice notes and handwriting are now written out');
    textRun();
    inkText();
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
