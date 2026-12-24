/* App lock: asks for a fingerprint, a face or a code before the app opens on this device.
   It covers the screen. It does not encrypt anything, that is what locked notes are for. */
let AL = null, // { c: the code, checked by opening a small box with it, b: fingerprint id, g: minutes away before it locks, bad, till }
  ALK = false, // covered now
  alDone = [],
  alHash = false,
  alAsk = null;
const alNum = (s) =>
    s
      .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
      .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6f0)
      .replace(/\s/g, ''),
  alSay = (t) => {
    $('alm').textContent = t;
  },
  alHide = (on) => document.documentElement.classList.toggle('al8', on),
  alAway = () => {
    const t = Date.now() - +(ls('leaves-seen') || 0);
    return t < 0 || t > AL.g * 6e4;
  };
function alShow() {
  ALK = true;
  alHide(true);
  $('alc').value = '';
  $('alh').hidden = true;
  $('alf').hidden = !AL.b;
  alSay('');
  if (!$('al').open) $('al').showModal();
  if (AL.b) $('alf').focus();
  if (AL.b && !document.hidden) alFinger(true);
}
function alLock() {
  if (!AL || ALK) return;
  if (dirty) saveNow();
  if (DK.size) lockNow();
  alShow();
}
// Resolves when the right person has opened it
const alPass = () =>
  new Promise((r) => {
    alDone.push(r);
    alShow();
  });
function alOpen() {
  ALK = false;
  if (alAsk) alAsk.abort();
  ls('leaves-seen', Date.now());
  if (AL.bad) {
    AL.bad = 0;
    AL.till = 0;
    kvPut('applock', AL);
  }
  $('al').close();
  alHide(false);
  alDone.splice(0).forEach((f) => f());
  if (alHash) {
    alHash = false;
    dispatchEvent(new HashChangeEvent('hashchange'));
  }
}
async function alTry() {
  const wait = () => Math.ceil(((AL.till || 0) - Date.now()) / 1000),
    v = alNum($('alc').value);
  if (!ALK || !v || $('alg').disabled) return;
  if (wait() > 0) return alSay(`Too many tries. Wait ${wait()} seconds.`);
  $('alg').disabled = true;
  let ok = false;
  try {
    await dec8(await passKey(v, b64d(AL.c.salt), AL.c.it), AL.c.w);
    ok = true;
  } catch (e) {}
  $('alg').disabled = false;
  if (!ALK) return;
  if (ok) return alOpen();
  AL.bad = (AL.bad || 0) + 1;
  if (AL.bad >= 5) AL.till = Date.now() + Math.min(300, 30 * 2 ** (AL.bad - 5)) * 1000;
  await kvPut('applock', AL);
  $('alc').value = '';
  alSay(wait() > 0 ? `Too many tries. Wait ${wait()} seconds.` : 'That is not the code. Try again.');
}
async function alFinger(quiet) {
  if (alAsk) alAsk.abort();
  const me = (alAsk = new AbortController());
  try {
    const c = await navigator.credentials.get({
      signal: me.signal,
      publicKey: {
        challenge: rb(32),
        allowCredentials: [{ type: 'public-key', id: b64d(AL.b) }],
        userVerification: 'required',
      },
    });
    // The device says whether it really checked the person
    if (new Uint8Array(c.response.authenticatorData)[32] & 4) {
      if (ALK && alAsk === me) alOpen();
    } else throw 0;
  } catch (e) {
    if (ALK && alAsk === me && !quiet) alSay('That did not work. Try again, or type your code.');
  }
}
async function alStart() {
  AL = (await kvGet('applock').catch(() => null)) || null;
  if (AL && alAway()) await alPass();
}
$('al').addEventListener('click', (e) => {
  e.stopPropagation();
  const k = (e.target.closest('button') || {}).id;
  if (k === 'alf') alFinger();
  else if (k === 'alg') alTry();
  else if (k === 'alq') $('alh').hidden = !$('alh').hidden;
});
$('al').addEventListener('cancel', (e) => e.preventDefault());
$('al').addEventListener('close', () => ALK && $('al').showModal());
// While it is locked, keys and links from outside reach nothing behind the cover
addEventListener(
  'keydown',
  (e) => {
    if (!ALK) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape' || !$('al').contains(e.target)) e.preventDefault();
    else if (e.key === 'Enter' && e.target.id === 'alc') {
      e.preventDefault();
      alTry();
    }
  },
  true,
);
addEventListener(
  'hashchange',
  (e) => {
    if (!ALK) return;
    e.stopImmediatePropagation();
    alHash = true;
  },
  true,
);
// The cover goes on as soon as the app is left, so the list of open apps does not show notes
const alSeen = () => {
  if (AL && !ALK) ls('leaves-seen', Date.now());
};
addEventListener('pagehide', alSeen);
addEventListener('pageshow', (e) => e.persisted && AL && !ALK && alAway() && alLock());
document.addEventListener('visibilitychange', () => {
  if (!AL) return;
  if (document.hidden) {
    alSeen();
    alHide(true);
  } else if (ALK) {
    if (AL.b && !alDone.length) alFinger(true);
  } else if (alAway()) alLock();
  else alHide(false);
});
/* Its part of the Google Drive panel */
function alUI(B) {
  return (
    '<h3>Lock the app</h3>' +
    (AL
      ? `<p>On. This device asks for ${AL.b ? 'your fingerprint, face or code' : 'your code'} before Leaves opens.</p><label class="alw">Lock after leaving the app<select id="alg8" class="fin">${[
          [0, 'Right away'],
          [1, '1 minute'],
          [5, '5 minutes'],
          [30, '30 minutes'],
        ]
          .map(([v, l]) => `<option value="${v}" ${AL.g === v ? 'selected' : ''}>${l}</option>`)
          .join(
            '',
          )}</select></label><div class="syr">${B('alnow', 'Lock now')}${B('alcode', 'Change')}${B('aloff', 'Turn off')}</div>`
      : `<p>Asks for your fingerprint, face or a code before Leaves opens on this device. It keeps out someone who has your phone in their hand. It does not encrypt your notes.</p><div class="syr">${B('alon', 'Turn on')}</div>`)
  );
}
async function alDo(y) {
  if (y === 'alnow') {
    $('sy').close();
    alLock();
  } else if (y === 'aloff') {
    await alPass();
    AL = null;
    await kvPut('applock');
    syDraw();
    toast('The app lock is off');
  } else {
    if (AL) await alPass();
    alSet();
  }
}
$('syb').addEventListener('change', (e) => {
  if (e.target.id !== 'alg8') return;
  AL.g = +e.target.value;
  kvPut('applock', AL);
});
function alSet() {
  $('asb').innerHTML =
    '<p>Choose a code of 6 digits or more. You need it when the fingerprint does not work.</p><label for="as1"><h3>Code</h3></label><input id="as1" class="fin dots" type="text" autocapitalize="off" inputmode="numeric" autocomplete="off" maxlength="20"><label for="as2"><h3>Type it once more</h3></label><input id="as2" class="fin dots" type="text" autocapitalize="off" inputmode="numeric" autocomplete="off" maxlength="20"><p id="asm" role="alert" class="xe"></p><div class="syr"><button class="nw" data-as="code">Continue</button></div>';
  if (!$('as').open) $('as').showModal();
  $('as1').focus();
}
async function alCode(b) {
  const p = alNum($('as1').value),
    no = (t) => {
      $('asm').textContent = t;
    };
  if (!/^\d{6,20}$/.test(p)) return no('Use at least 6 digits.');
  if (/^(\d)\1+$/.test(p) || '01234567890123456789'.includes(p) || '98765432109876543210'.includes(p))
    return no('That is easy to guess. Choose another one.');
  if (p !== alNum($('as2').value)) return no('The two do not match.');
  b.disabled = true;
  AL = { c: await wrap8(p, rb(16)), g: AL ? AL.g : 1, b: '' };
  await kvPut('applock', AL);
  if (!(await bioCan())) return alSetDone();
  $('asb').innerHTML =
    '<p>The code is saved and the lock is on. Open Leaves with your fingerprint or face as well?</p><p id="asm" role="alert" class="xe"></p><div class="syr"><button class="nw" data-as="bio">Use fingerprint or face</button><button class="b" data-as="x">Only the code</button></div>';
}
async function alBio() {
  try {
    const c = await navigator.credentials.create({
      publicKey: {
        challenge: rb(32),
        rp: { name: 'Leaves' },
        user: { id: rb(16), name: 'Leaves app lock', displayName: 'Leaves app lock' },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'discouraged',
        },
      },
    });
    AL.b = b64e(c.rawId);
    await kvPut('applock', AL);
    alSetDone();
  } catch (e) {
    $('asm').textContent = 'That was not set up. You can try again, or use only the code.';
  }
}
function alSetDone() {
  $('as').close();
  toast(AL.b ? 'Leaves opens with your fingerprint or face now' : 'Leaves opens with your code now');
}
$('as').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('as') || (b && b.dataset.as === 'x')) $('as').close();
  else if (b && b.dataset.as === 'code') alCode(b);
  else if (b && b.dataset.as === 'bio') alBio();
});
$('as').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  e.target.id === 'as1' ? $('as2').focus() : $('asb').querySelector('[data-as=code]').click();
});
$('as').addEventListener('close', () => $('sy').open && syDraw());
