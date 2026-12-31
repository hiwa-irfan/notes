/* What the person sees of the sync */
const waiting = () =>
  SY.folder
    ? N.reduce((c, n) => c + (n !== cur && (due(n) || n.back) ? 1 : 0), 0) +
      DEL.size +
      BIN.filter((b) => !b.bs || b.kill).length
    : 0;
// How far a long sync is. Small ones are over too soon to count.
function syPart() {
  if (!SY.run) return null;
  const u = SY.up,
    [did, of, t, w] = u ? [u.n, u.n + waiting() + [...u.now].filter((n) => !due(n)).length, u.t, u.now.size || N.some((n) => n !== cur && due(n)) ? 'Sending' : 'Updating Trash:'] : [SY.got, SY.total, SY.t0, 'Reading'];
  if (!(of > (u ? 5 : 20))) return null;
  const s = (Date.now() - t) / 1000,
    m = did > 9 && s > 5 ? ((s / did) * (of - did)) / 60 : 0,
    left = !m
      ? ''
      : m < 1
        ? 'Less than a minute left.'
        : m < 90
          ? `About ${plu(Math.round(m), 'minute')} left.`
          : `About ${plu(Math.round(m / 60), 'hour')} left.`;
  return {
    p: did / of,
    a: `${w} ${did.toLocaleString('en')} of ${of.toLocaleString('en')}`,
    b: (left + ' Keep Leaves open.').trim(),
  };
}
function syState() {
  const w = waiting();
  if (SY.err === 'secret' && canHelp()) SY.err = 'auth';
  if (!cid() && !canHelp())
    return ['Not set up yet', 'var(--wait)', 'This copy of the app has no Google Client ID yet.'];
  if (!SY.auth || (!SY.auth.rt && !SY.at))
    return [
      'Connect Google Drive',
      'var(--wait)',
      N.length ? 'Your notes are only on this device for now.' : '',
    ];
  if (!SY.folder) return ['Choose a folder', 'var(--wait)', 'Pick where your notes should live.'];
  const E1 = {
    auth: [
      'Sign in again',
      'var(--bad)',
      'Google asked you to sign in again. Nothing is lost, your notes are waiting here.',
    ],
    help: [
      'Sign-in helper needs fixing',
      'var(--bad)',
      'Your notes are safe on this device. The person who set up this app needs to check the helper.',
    ],
    secret: ['One more key needed', 'var(--bad)', 'Google wants the client secret too.'],
    other: ['Wrong Google account', 'var(--bad)', 'This folder belongs to another account.'],
    nofold: [
      'Folder not found',
      'var(--bad)',
      'Your notes folder was moved to the trash or deleted. Nothing here was changed. Restore it in Drive, or choose another folder.',
    ],
    full: ['Your Drive is full', 'var(--bad)', 'New notes stay safe on this device until there is room.'],
    off: [
      'Drive is not switched on',
      'var(--bad)',
      'Turn on the Google Drive API in your Google project, then try again.',
    ],
    scope: ['Drive access was not ticked', 'var(--bad)', 'Sign in again and tick the box for Google Drive.'],
  }[SY.err];
  if (E1) return E1;
  if (!navigator.onLine)
    return [
      w ? `Offline, ${w} waiting` : 'Offline',
      'var(--wait)',
      w ? 'They go to Drive when you are back online.' : 'Everything so far is in Drive.',
    ];
  if (SY.run) {
    const x = syPart();
    return x ? [x.a, 'var(--busy)', x.b, 1, x.p] : ['Syncing', 'var(--busy)', '', 1];
  }
  if (SY.err)
    return [w ? `${w} waiting` : 'Trying again', 'var(--wait)', "Drive didn't answer. The app keeps trying."];
  if (SY.bad)
    return [
      `${SY.bad} couldn't sync`,
      'var(--bad)',
      'Drive refused these notes. They are safe on this device.',
    ];
  if (w) return [`${w} waiting`, 'var(--wait)', 'They go to Drive in a moment.'];
  return [
    'In Drive',
    'var(--ok)',
    SY.last ? 'Checked ' + (ago(SY.last) === 'now' ? 'just now' : ago(SY.last) + ' ago') + '.' : '',
  ];
}
// "Waiting" goes from a note as soon as it's in Drive. The page isn't always drawn again after sending.
const unwait = () =>
  document.querySelectorAll('#v .wt').forEach((e) => {
    const c = e.closest('[data-n]'),
      n = c && N.find((x) => x.id === c.dataset.n);
    if (n && !due(n)) e.remove();
  });
let pst = 0;
function paintSync() {
  // One already on its way shows the newest state too. Starting over each time would mean never, in a fast sync.
  if (pst) return;
  pst = setTimeout(() => {
    pst = 0;
    const [a, c, b, go, p] = syState();
    for (const id of ['dr1', 'dr2']) {
      const e = $(id);
      e.style.setProperty('--dot', c);
      e.classList.toggle('go', !!go);
      e.classList.toggle('part', p !== undefined);
      e.style.setProperty('--p', p || 0);
      if (id === 'dr1') e.textContent = a;
      else e.setAttribute('aria-label', 'Google Drive: ' + a);
    }
    if ($('sy').open && !fd && !KY) {
      // While it runs only the top line changes, so buttons stay put under the finger
      const s = $('syb').querySelector('.sys.go');
      if (go && s) s.outerHTML = syHead();
      else if (!typing()) syDraw();
    }
    if ($('ed').open && cur) $('es').textContent = wst8(cur);
    unwait();
  }, 60);
}
const wst8 = (n) =>
  words(n) +
  (words(n) === 1 ? ' word' : ' words') +
  ', ' +
  (SY.folder && !due(n) ? 'in Drive' : 'saved here');
let fd = null,
  ip = null,
  KY = false,
  IM = '';
const typing = () => {
  const a = document.activeElement;
  if (a && a.id === 'wlang') return true;
  return a && a.tagName === 'INPUT' && $('syb').contains(a) && a.value;
};
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  ip = e;
  if ($('sy').open && !fd && !KY && !typing()) syDraw();
});
const folderIco =
    '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  homed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function syHead() {
  const [a, c, b, go, p] = syState();
  return `<div class="sys ${go ? 'go' : ''}" style="--dot:${c}"><span>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}${p === undefined ? '' : `<i class="pbar" role="progressbar" aria-label="Sync" aria-valuenow="${Math.floor(p * 100)}" aria-valuemin="0" aria-valuemax="100" style="--p:${p}"></i>`}</span></div>`;
}
function syDraw() {
  const B = (k, l, p) => `<button class="${p ? 'nw' : 'b'}" data-y="${k}">${l}</button>`,
    au = SY.auth || {};
  let h = syHead();
  const own = au.cid ? `<p class="own">Using your own Client ID.</p>` : '',
    kb =
      B('key', au.cid ? 'Change Client ID' : 'Use my own Client ID') +
      (au.cid && BID ? B('keyb', 'Go back to the built-in one') : '');
  if (!cid() && !canHelp())
    h += `<p>You can already write here. The notes stay on this device until Drive is connected.</p><div class="syr">${kb}</div>`;
  else if (SY.err === 'secret' || SY.need)
    h += `<label for="ysec"><h3>Client secret</h3></label><p>Paste it from the Google page where you made the key. It stays on this device only.</p><input id="ysec" class="fin dots" type="text" autocapitalize="off" autocomplete="off" spellcheck="false"><div class="syr">${B('sec', 'Save and sign in', 1)}${kb}</div>`;
  else if ((!au.rt && !SY.at) || ['auth', 'other', 'scope', 'help'].includes(SY.err))
    h += `<p>You sign in on Google's own page. The app never sees your password, and your notes go straight from this device to your Drive. You stay signed in on this device.</p>${canHelp() ? '<p>Google may say it has not checked this app. Press Advanced, then the link to continue.</p>' : ''}${own}<div class="syr">${B('in', SY.folder ? 'Sign in again' : 'Sign in with Google', 1)}${canHelp() ? '' : B('sec1', 'Add a client secret')}${kb}</div>`;
  else if (!SY.folder) h += `<div class="syr">${B('pick', 'Choose a folder', 1)}</div>`;
  else
    h += `<dl class="kv"><dt>Folder</dt><dd>${esc(SY.folder.name)}</dd><dt>Account</dt><dd>${esc(au.email || '')}</dd>${au.cid ? '<dt>Client ID</dt><dd>Your own</dd>' : ''}<dt>Notes</dt><dd>${N.filter(real).length}</dd></dl><div class="syr">${SY.err === 'nofold' ? '' : B('now', 'Sync now', 1)}${B('pick', 'Change folder')}${B('out', 'Sign out')}</div>`;
  h += `<h3>Bring in notes</h3><p>Choose a zip of Markdown notes, or text files from your device. Notes you already have are skipped.</p><input id="yin" type="file" accept=".zip,.md,.markdown,.txt,.json" multiple hidden>${B('bring', IM || 'Choose files')}${TWAS ? `<h3>Tags changed from a list</h3><p>${plu(TWAS.notes.length, 'note')} got new tags on ${dmy(TWAS.at, 1)}. Notes you changed again since then keep what you gave them.</p>${B('tback', 'Put the old tags back')}` : ''}`;
  h += groqUI(B) + nearUI(B) + alUI(B);
  if (ip)
    h += `<h3>Install the app</h3><p>It gets its own icon and opens without internet.</p>${B('inst', 'Install')}`;
  else if (!homed && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    h +=
      '<h3>Put it on your Home Screen</h3><p>In Safari, tap Share, then Add to Home Screen. Always open it from that icon.</p>';
  $('syb').innerHTML = h;
}
function keyDraw(msg) {
  KY = true;
  const o = (SY.auth && SY.auth.cid) || '';
  $('syb').innerHTML =
    `<p>For someone with a different Google account. It is free, and it is only used on this device.</p><ol class="kst"><li>On <a href="https://console.cloud.google.com/auth/overview/personal" target="_blank" rel="noopener">Google's setup page</a>, make a client of the type Web application.</li><li>Add this under Authorized JavaScript origins:<span class="cpy"><code>${esc(location.origin)}</code><button class="b" data-cp="${esc(location.origin)}">Copy</button></span></li><li>Add this under Authorized redirect URIs:<span class="cpy"><code>${esc(HOME)}</code><button class="b" data-cp="${esc(HOME)}">Copy</button></span></li><li>Turn on the <a href="https://console.cloud.google.com/apis/library/drive.googleapis.com" target="_blank" rel="noopener">Google Drive API</a> in the same project.</li></ol><label for="ycid"><h3>Client ID</h3></label><input id="ycid" class="fin" value="${esc(o)}" placeholder="Ends in .apps.googleusercontent.com" autocomplete="off" autocapitalize="off" spellcheck="false"><label for="yks"><h3>Client secret</h3></label><input id="yks" class="fin dots" type="text" autocapitalize="off" autocomplete="off" spellcheck="false"${o ? ' placeholder="Leave empty to keep the saved one"' : ''}><p id="kmsg" role="alert">${esc(msg || '')}</p><div class="syr"><button class="nw" data-y="keys">Save and sign in</button><button class="b" data-y="keyx">Cancel</button></div>`;
}
async function fdDraw() {
  const at = fd.path[fd.path.length - 1];
  $('syb').innerHTML =
    `<p>Choose one folder. The app only looks inside this one, and everything you add there shows up as notes.</p><div class="crumb">${fd.path.map((p, i) => `<button data-c="${i}">${esc(p.name)}</button>`).join('<span>/</span>')}</div><div class="fdl" id="fdl"><p>Looking</p></div><h3>Or make a new one here</h3><input id="fnew" class="fin" value="Leaves" aria-label="New folder name" maxlength="60"><div class="syr">${fd.path.length > 1 ? `<button class="nw" data-y="use">Use ${esc(at.name)}</button>` : ''}<button class="${fd.path.length > 1 ? 'b' : 'nw'}" data-y="mk">Create and use</button><button class="b" data-y="bk">Cancel</button></div>`;
  try {
    const l = (
      await query(`'${at.id}' in parents and trashed=false and mimeType='${FOLD}'`, '&orderBy=name_natural')
    ).filter((f) => f.name[0] !== '.');
    if (fd && fd.path[fd.path.length - 1] === at)
      $('fdl').innerHTML = l.length
        ? l
            .map(
              (f) =>
                `<button data-fo="${esc(f.id)}">${folderIco}<span dir="auto">${esc(f.name)}</span></button>`,
            )
            .join('')
        : '<p>No folders in here.</p>';
  } catch (e) {
    SY.err = e.code;
    fd = null;
    syDraw();
  }
}
async function useFolder(f, how) {
  const lost = SY.err === 'nofold';
  if (SY.folder && SY.folder.id !== f.id && lost && N.some(real) && !how) {
    const w = N.filter(due).length;
    $('syb').innerHTML =
      `<h3>The folder “${esc(SY.folder.name)}” is no longer in Drive</h3><p>${plu(N.filter(real).length, 'note')} from it ${N.filter(real).length === 1 ? 'is' : 'are'} still on this device.${w ? ` ${plu(w, 'note')} ${w === 1 ? 'has' : 'have'} changes that never reached Drive.` : ''}</p><div class="syr"><button class="${w ? 'b' : 'nw'}" data-how="leave">Take them off this device</button><button class="${w ? 'nw' : 'b'}" data-how="copy">Put them in ${esc(f.name)}</button><button class="b" data-y="bk">Cancel</button></div>`;
    fd.to = f;
    return;
  }
  if (SY.folder && SY.folder.id !== f.id && N.some((n) => n.f || n.sf) && !how) {
    $('syb').innerHTML =
      `<h3>What about the ${N.filter(real).length} notes you have now?</h3><p>They stay in ${esc(SY.folder.name)} on Drive either way.</p><div class="syr"><button class="nw" data-how="leave">Leave them there</button><button class="b" data-how="copy">Copy them to ${esc(f.name)}</button><button class="b" data-y="bk">Cancel</button></div>`;
    fd.to = f;
    return;
  }
  const from = SY.folder,
    other = from && from.id !== f.id;
  if (SY.busy) return;
  SY.busy = true;
  // Something to look at right away, and a way out
  let quit = false;
  const left = () => (how === 'leave' && !lost ? waiting() : 0),
    say = () => {
      const e = $('fwt'),
        w = left();
      if (e && w) e.textContent = `Finishing your last changes in ${from.name} first. ${w.toLocaleString('en')} left.`;
    },
    tick = setInterval(say, 300);
  if (other) {
    $('syb').innerHTML =
      `<h3>Changing to ${esc(f.name)}</h3><p id="fwt" role="status">One moment.</p><div class="syr"><button class="b" id="fwx">Cancel</button></div>`;
    $('fwx').onclick = (e) => {
      e.stopPropagation();
      e.target.disabled = true;
      quit = true;
      halt();
    };
  }
  await pause();
  // Until the folder has changed no other sync may start
  SY.run = true;
  try {
    if (quit || !(await toFolder(f, how, lost, () => quit))) return;
  } finally {
    clearInterval(tick);
    SY.busy = SY.run = SY.stop = false;
    SY.up = null;
    fd = null;
    syDraw();
    paintSync();
  }
  draw();
  sync();
}
// False when it stays with the folder it had
async function toFolder(f, how, lost, quit) {
  if (how === 'leave') {
    const no = () => {
      if (!quit()) toast('Some notes have not reached Drive yet. Sync them first.');
      return false;
    };
    if (!lost && N.some(due) && (SY.err || !navigator.onLine)) return no();
    if (!lost && (N.some((n) => due(n) || n.back) || BIN.some((b) => !b.bs || b.kill)))
      try {
        await push();
        // Changed in Drive at the same time: bring that in, then send again
        if (N.some(due)) {
          await pull();
          await push();
        }
      } catch (e) {
        return no();
      }
    if (quit() || (!lost && N.some(due))) return no();
    if (lost)
      // A copy stays on this device for 30 days, as with every note that is gone from Drive
      await tx('kv', 'readwrite', (s) => {
        for (const n of N) s.put({ ...lite(n), gone: Date.now() }, 'gone:' + n.id);
      });
    // Deleted ones that exist only here have no other place to wait
    BIN = lost ? [] : BIN.filter((b) => !b.kill && !binIds(b).length);
    await saveBin();
    COL = [];
    await kvPut('cols');
    for (const n of N) if (n.f || n.sf) QUIET.add(n.f || n.sf);
    N = N.filter((n) => !lost && !(n.f || n.sf));
    if (cur && !N.includes(cur)) {
      cur = null;
      undock();
      $('ed').close();
    }
    await saveNow();
    QUIET.clear();
  } else if (SY.folder && SY.folder.id !== f.id) {
    for (const n of N) for (const d of meds(n)) if (d.id && !quit()) await blobIt(d);
    if (quit()) return false;
    BIN = BIN.filter((b) => !b.bs && !b.kill);
    for (const n of N.concat(BIN)) {
      delete n.back;
      for (const k of ['f', 'nf', 'ns', 'ck', 'fn', 'ft', 'md5', 'rv', 'od', 'sf']) n[k] = null;
      n.x = 0;
      n.sx = '';
      for (const k of ['img', 'audio']) if (n[k]) n[k] = { n: n[k].n };
      if (n.im) n.im = n.im.map((d) => ({ n: d.n }));
    }
    await saveBin();
  }
  DEL.clear();
  DONE.clear();
  SY.folder = { id: f.id, name: f.name };
  SY.media = SY.orig = SY.trash = SY.exps = null;
  SY.mid = null;
  SY.err = '';
  SY.first = true;
  await kvPut('folder', SY.folder);
  await kvPut('set');
  await kvPut('colsM');
  await kvPut('lockM');
  await kvPut('del');
  return true;
}
$('sy').addEventListener('click', async (e) => {
  e.stopPropagation();
  if (e.target === $('sy')) {
    $('sy').close();
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  const y = b.dataset.y;
  if (b.dataset.cp) {
    try {
      await navigator.clipboard.writeText(b.dataset.cp);
      b.textContent = 'Copied';
    } catch (x) {
      getSelection().selectAllChildren(b.previousElementSibling);
    }
    return;
  }
  if (b.dataset.how) {
    b.disabled = true;
    useFolder(fd.to, b.dataset.how);
  } else if (b.dataset.fo) {
    fd.path.push({ id: b.dataset.fo, name: b.textContent.trim() });
    fdDraw();
  } else if (b.dataset.c) {
    fd.path.length = +b.dataset.c + 1;
    fdDraw();
  } else if (y === 'x') $('sy').close();
  else if (y === 'in') signIn();
  else if (y === 'sec1') {
    SY.need = 1;
    syDraw();
    $('ysec').focus();
  } else if (y === 'sec') {
    const v = $('ysec').value.trim();
    if (!v) return;
    SY.auth = { ...SY.auth, secret: v };
    SY.need = 0;
    SY.err = '';
    await kvPut('auth', SY.auth);
    signIn();
  } else if (y === 'key') keyDraw();
  else if (y === 'keyx') {
    KY = false;
    syDraw();
  } else if (y === 'keys') {
    const id = $('ycid').value.trim(),
      sec = $('yks').value.trim();
    if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)) {
      $('kmsg').textContent = /^GOCSPX/.test(id)
        ? 'That is the Client secret. It goes in the second box.'
        : 'That is not a Client ID. It ends in .apps.googleusercontent.com.';
      $('ycid').focus();
      return;
    }
    b.disabled = true;
    await useKey(id, sec);
    KY = false;
    if (SY.auth.rt) {
      syDraw();
      paintSync();
      sync();
    } else signIn();
  } else if (y === 'keyb') {
    b.disabled = true;
    await useKey('');
    syDraw();
    paintSync();
    sync();
  } else if (['gon', 'goff', 'gall'].includes(y)) groqDo(y, b);
  else if (/^w[a-z]+$/.test(y || '')) nearDo(y, b);
  else if (/^al/.test(y || '')) alDo(y);
  else if (y === 'bring') {
    if (!IM) $('yin').click();
  } else if (y === 'tback') {
    b.disabled = true;
    await planBack();
    syDraw();
  } else if (y === 'pick') {
    if (!navigator.onLine) {
      toast('You need internet to choose a folder.');
      return;
    }
    fd = { path: [{ id: 'root', name: 'My Drive' }] };
    fdDraw();
  } else if (y === 'bk') {
    fd = null;
    syDraw();
  } else if (y === 'use') {
    b.disabled = true;
    useFolder(fd.path[fd.path.length - 1]);
  } else if (y === 'mk') {
    const nm = $('fnew').value.trim();
    if (!nm) return;
    b.disabled = true;
    try {
      useFolder(await mkdir(nm, fd.path[fd.path.length - 1].id));
    } catch (x) {
      SY.err = x.code;
      fd = null;
      syDraw();
    }
  } else if (y === 'now') sync();
  else if (y === 'out') {
    SY.auth = { ...SY.auth, rt: null };
    SY.at = '';
    SY.err = 'auth';
    await kvPut('auth', SY.auth);
    // Only here. Telling Google would sign out every other device too.
    syDraw();
    paintSync();
  } else if (y === 'inst') {
    const p = ip;
    ip = null;
    p.prompt();
    await p.userChoice.catch(() => {});
    syDraw();
  }
});
$('sy').addEventListener('change', async (e) => {
  if (e.target.id !== 'yin' || !e.target.files.length) return;
  const F = [...e.target.files];
  if (F.length === 1 && isPlan(F[0])) {
    await planAsk(F[0]);
    e.target.value = '';
    return;
  }
  IM = 'Reading them';
  syDraw();
  try {
    const r = await bringIn(F);
    toast(
      r.n
        ? `${r.n} ${r.n === 1 ? 'note' : 'notes'} added` + (r.same ? `, ${r.same} you already had` : '')
        : r.same
          ? 'You already have all of these.'
          : 'No notes found in there.',
    );
  } catch (x) {
    toast(
      x.message === 'zip'
        ? 'That zip could not be opened. Nothing was changed.'
        : 'Something went wrong. Notes that were read are kept.',
    );
  }
  IM = '';
  if (!fd && !KY) syDraw();
});
$('sy').addEventListener('close', () => {
  fd = null;
  KY = false;
});
A.totext = () => wantText(cur, { ask: 1 });
A.again = () => wantText(cur, { ask: 1, again: 1 });
A.toai = () => {
  A.drive();
  setTimeout(() => {
    const k = $('gkey');
    if (k) {
      k.scrollIntoView({ block: 'center' });
      k.focus();
    }
  }, 350);
};
A.drive = () => {
  fd = null;
  KY = false;
  syDraw();
  $('sy').showModal();
};
