/* Older versions. Drive keeps every save for about 30 days. Before each new round of writing the app asks it to keep the last one for good. */
async function pinOld(n, f) {
  if (SY.many || !f.headRevisionId || Date.now() - Date.parse(n.rv || 0) < 36e5) return;
  await api(
    `files/${n.f}/revisions/${f.headRevisionId}`,
    { method: 'PATCH', body: '{"keepForever":true}', headers: { 'Content-Type': 'application/json' } },
    [400, 403, 404],
  ).catch(() => {});
}
let VN = null,
  VL = [],
  VC = null;
const VT = new Map();
function lineDiff(a, b) {
  const A = a.split('\n'),
    B = b.split('\n');
  if (A.length * B.length > 4e5) return B.map((x) => [' ', x]);
  const L = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--)
    for (let j = B.length - 1; j >= 0; j--)
      L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const o = [];
  let i = 0,
    j = 0;
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && A[i] === B[j]) {
      o.push([' ', A[i]]);
      i++;
      j++;
    } else if (i < A.length && (j >= B.length || L[i + 1][j] >= L[i][j + 1])) o.push(['-', A[i++]]);
    else o.push(['+', B[j++]]);
  }
  return o;
}
async function verOpen(n) {
  if (!n) return;
  VN = n;
  VL = [];
  VC = null;
  $('vrb').innerHTML =
    '<div class="sys go" style="--dot:var(--busy)"><span role="status">Looking for older versions</span></div>';
  $('vr').showModal();
  const say = (t) => {
    $('vrb').innerHTML = `<p>${t}</p>`;
  };
  if (!canGo())
    return say('Older versions are kept in your Google Drive. Connect it, or go online, to see them.');
  if (!n.f || n.x)
    return say(
      'This note has no older versions yet. They appear once it has been saved to Drive and changed.',
    );
  try {
    const R = (
        (
          await (
            await api(`files/${n.f}/revisions?pageSize=1000&fields=revisions(id,md5Checksum,modifiedTime)`)
          ).json()
        ).revisions || []
      )
        .map((r) => ({ ...r, t: Date.parse(r.modifiedTime) }))
        .reverse(),
      seen = new Set([n.md5]);
    let last = Infinity;
    for (const r of R) {
      if (seen.has(r.md5Checksum)) continue;
      if (last - r.t < 5 * 6e4 && r !== R[R.length - 1]) continue;
      seen.add(r.md5Checksum);
      last = r.t;
      VL.push(r);
    }
    if (VN !== n) return;
    if (!VL.length) return say('This note has no older versions yet.');
    verDraw();
  } catch (e) {
    say('Google Drive did not answer. Try again in a moment.');
  }
}
const verText = async (r) => {
  const k = VN.f + r.id;
  if (!VT.has(k)) VT.set(k, await (await api(`files/${VN.f}/revisions/${r.id}?alt=media`)).text());
  return fromText(VT.get(k), VN.fn || '');
};
function verDraw() {
  const n = VN;
  if (!VC) {
    $('vrb').innerHTML = `<p>Pick one to see what is different from now.</p><div class="vl8">${VL.slice(0, 80)
      .map(
        (r, i) => `<button class="mr" data-vi="${i}"><b>${full8(r.t)}</b><small>${ago(r.t)}</small></button>`,
      )
      .join('')}</div>`;
    return;
  }
  const o = VC.o,
    df = lineDiff((o.t ? o.t + '\n\n' : '') + o.b, (n.t ? n.t + '\n\n' : '') + n.b);
  $('vrb').innerHTML =
    `<p>From ${full8(VC.r.t)}. Lines you have since <span class="vm">taken out</span> and <span class="vp8">added</span> are marked.</p><div class="vd" dir="auto">${df.map(([k, l]) => (k === ' ' ? `<div>${esc(l) || '&nbsp;'}</div>` : k === '-' ? `<div class="vm">${esc(l) || '&nbsp;'}</div>` : `<div class="vp8">${esc(l) || '&nbsp;'}</div>`)).join('')}</div><div class="syr"><button class="nw" data-vb="use">Bring this one back</button><button class="b" data-vb="copy">Keep it as a new note</button><button class="b" data-vb="list">Other versions</button></div>`;
  $('vrb').scrollTop = 0;
}
$('vr').addEventListener('click', async (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (e.target === $('vr') || (b && b.dataset.vx !== undefined)) {
    $('vr').close();
    return;
  }
  if (!b) return;
  const d = b.dataset,
    n = VN;
  if (d.vi) {
    b.disabled = true;
    try {
      const r = VL[+d.vi];
      VC = { r, o: await verText(r) };
      verDraw();
    } catch (x) {
      b.disabled = false;
      toast('That version could not be opened.');
    }
  } else if (d.vb === 'list') {
    VC = null;
    verDraw();
  } else if (d.vb === 'copy') {
    const o = VC.o;
    $('vr').close();
    N.push({
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      t: (o.t || name(n)) + ' (older)',
      b: o.b,
      g: [...o.g],
      at: Date.now(),
      made: o.made || made(n),
    });
    save();
    draw();
    toast('Saved as a new note');
  } else if (d.vb === 'use') {
    const o = VC.o,
      was = { t: n.t, b: n.b, g: n.g };
    n.t = o.t;
    n.b = o.b;
    n.g = o.g;
    n.at = Date.now();
    $('vr').close();
    const show = () => {
      save();
      if (cur === n) {
        $('et').value = n.t;
        $('ex').value = n.b;
        ed();
      }
      later();
      draw();
    };
    show();
    toast('The older version is back', () => {
      Object.assign(n, was);
      n.at = Date.now();
      show();
    });
  }
});
A.versions = () => verOpen(cur);
