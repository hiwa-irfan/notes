/* one note */
const TL = [
  ['#', 'Tag'],
  ['[[', 'Link note'],
  ['# ', 'Heading'],
  ['**', 'Bold'],
  ['*', 'Italic'],
  ['- ', 'Bullets'],
  ['- [ ] ', 'Tick list'],
  ['> ', 'Quote'],
];
$('tl').innerHTML =
  TL.map(([m, l]) => `<button data-m="${esc(m)}">${l}</button>`).join('') +
  '<button data-a="pic2">Photo</button><button data-a="ink2">Handwriting</button><button data-a="now">Date and time</button>';
function open(n, w) {
  if (n.lk) {
    lockOpen(n);
    return;
  }
  const p = cur;
  if (p && p !== n && !p.t && !p.b.trim() && !p.img && !p.audio) N = N.filter((x) => x !== p);
  cur = n;
  write = w ?? !n.b;
  const D2 = docked(),
    first = !$('ed').open;
  if (first) {
    origin();
    document.body.classList.toggle('dock', D2);
    D2 ? $('ed').show() : $('ed').showModal();
  }
  if (D2 && (first || view !== 'map')) draw();
  $('ed').querySelector('.eb').scrollTop = 0;
  $('et').value = n.t;
  $('ex').value = n.b;
  ed();
  if (write) $('ex').focus();
}
// A long title goes on below, so all of it can be read
const etFit = () => {
  if (window.CSS && CSS.supports('field-sizing', 'content')) return;
  $('et').style.height = 'auto';
  $('et').style.height = $('et').scrollHeight + 'px';
};
addEventListener('resize', etFit);
const toBody = () => {
  write = true;
  ed();
  $('ex').focus();
};
function ed() {
  const n = cur,
    g = tagsOf(n).filter((t) => !isKind(t));
  stamps();
  etFit();
  $('eh').style = ncol(n);
  $('ed').dataset.hue = khue(n);
  $('ed').dataset.top = n.lk ? '' : ktop(n);
  $('es').textContent = wst8(n);
  $('erd').hidden = RND !== n.id;
  $('ei').style.color = n.pin ? 'var(--go)' : '';
  $('ei').setAttribute('aria-pressed', !!n.pin);
  $('ep').hidden = write;
  $('ex').hidden = !write;
  if (!write) $('ep').innerHTML = mdl(n.b) || '<p class="smp">Tap to write</p>';
  $('em').innerHTML =
    shotsHtml(n) +
    (n.audio
      ? `<div class="au"><audio controls src="${esc(snd(n))}"></audio>${ears() ? (TQ.some((x) => x.id === n.id) ? '<p class="smp tw8" id="twp">' + esc(earSays(n)) + '</p>' : plainOld(n.b) ? '<button class="b tw8" data-a="totext">Turn into text</button>' : '<button class="b tw8" data-a="again">Write it out again</button>') : '<button class="b tw8" data-a="toai">Write it out with AI</button>'}</div>`
      : '');
  $('tg').innerHTML =
    (n.lk ? '' : kindSlot(n)) +
    g
      .map(
        (t) =>
          `<span class="chip tgc8" style="${col(t)}"><button data-gt="${esc(t)}" title="Show every note with this tag">${esc(t)}</button><button data-g="${esc(t)}" aria-label="Remove tag ${esc(t)}">×</button></span>`,
      )
      .join('') +
    '<input id="gi" placeholder="Add a tag" aria-label="Add a tag" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span id="tsg"></span>';
  hintSoon(180);
  const j = joined(n);
  $('el').innerHTML = j.length
    ? '<h4>Linked notes</h4><div class="chips">' +
      j
        .map(
          (o) =>
            `<button class="chip" style="${ncol(o)};min-height:40px" data-n="${esc(o.id)}">${esc(name(o))}</button>`,
        )
        .join('') +
      '</div>'
    : '';
  $('el').innerHTML += inCols(n) + '<div id="el8"></div>';
  similar(n);
  lamp8();
}
const touch = () => {
  cur.at = Date.now();
  save();
  stamps();
  later();
  hintSoon(1100);
};
const undock = () => {
  document.body.classList.remove('dock');
  $('ed').classList.remove('full');
};
function shut() {
  undock();
  if (!cur) return;
  const n = cur;
  cur = null;
  if (!n.t && !n.b.trim() && !n.img && !n.audio) N = N.filter((x) => x !== n);
  save();
  draw();
}
$('ed').addEventListener('close', shut);
$('et').oninput = (e) => {
  const x = $('et');
  // A title is one line of text, also when it is pasted or the keyboard sends Enter in its own way
  if (/[\r\n]/.test(x.value)) {
    const a = x.selectionStart;
    x.value = x.value.replace(/[\r\n]/g, ' ');
    x.setSelectionRange(a, a);
    if (e && /insert(LineBreak|Paragraph)/.test(e.inputType)) {
      x.value = x.value.trim();
      setTimeout(toBody, 0);
    }
  }
  etFit();
  const old = cur.t,
    t = x.value;
  if (old && t && N.filter((n) => n.t === old).length === 1)
    N.forEach((n) => {
      if (n !== cur) n.b = n.b.split('[[' + old + ']]').join('[[' + t + ']]');
    });
  cur.t = t;
  touch();
};
$('et').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    toBody();
  }
};
$('ex').oninput = () => {
  cur.b = $('ex').value;
  touch();
  $('es').textContent = wst8(cur);
};
$('ex').onblur = () =>
  setTimeout(() => {
    if (
      cur &&
      document.hasFocus() &&
      !$('kdm').open &&
      !$('ed').querySelector('.ft').contains(document.activeElement) &&
      document.activeElement !== $('ex') &&
      cur.b.trim()
    ) {
      write = false;
      ed();
    }
  }, 150);
$('ex').onkeydown = (e) => carry(e);
function carry(e) {
  if (e.key !== 'Enter' || e.shiftKey) return;
  const x = e.target,
    p = x.selectionStart,
    l = x.value.slice(0, p).split('\n').pop(),
    m = l.match(/^(\s*[-*] \[[ xX]\] |\s*[-*] |\s*(\d+)\. )(.*)/);
  if (!m) return;
  e.preventDefault();
  if (!m[3]) {
    x.setRangeText('', p - l.length, p, 'end');
  } else
    x.setRangeText('\n' + (m[2] ? +m[2] + 1 + '. ' : m[1].replace(/[xX]/, ' ')), p, x.selectionEnd, 'end');
  x.oninput();
}
function mark(m) {
  write = true;
  ed();
  const x = $('ex');
  x.focus();
  let a = x.selectionStart,
    b = x.selectionEnd,
    s = x.value.slice(a, b);
  if (m === '[[') {
    put8(x, a, b, '[[' + s + ']]', s ? undefined : a + 2);
    acFor(x);
    return;
  } else if (m === '#') {
    // Selected words become the tag
    const g = tagf(s);
    put8(x, a, b, (/(^|\s)$/.test(x.value.slice(0, a)) ? '' : ' ') + '#' + g);
    acFor(x);
    return;
  } else if (m[0] === '*') {
    x.setRangeText(m + (s || 'text') + m, a, b, 'end');
    if (!s) x.setSelectionRange(a + m.length, a + m.length + 4);
  } else {
    a = x.value.lastIndexOf('\n', a - 1) + 1;
    x.setRangeText(
      x.value
        .slice(a, b)
        .split('\n')
        .map((l) => m + l)
        .join('\n'),
      a,
      b,
      'end',
    );
  }
  x.oninput();
}
const add = (o) => {
    const n = {
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      t: '',
      b: '',
      g: tag ? [tag] : [],
      at: Date.now(),
      made: Date.now(),
      ...o,
    };
    N.push(n);
    save();
    if (n.audio || n.img) saveNow();
    if (navigator.storage && navigator.storage.persist && !asked) {
      asked = true;
      navigator.storage.persist().catch(() => {});
    }
    return n;
  },
  localStorageOk = () => {
    try {
      return !!localStorage;
    } catch (e) {
      return false;
    }
  };
let asked = false;
let tt = 0;
function toast(s, u) {
  $('toast').textContent = s;
  if (u) {
    const b = document.createElement('button');
    b.textContent = 'Undo';
    b.onclick = () => {
      $('toast').hidden = true;
      u();
    };
    $('toast').append(b);
  } else $('toast').style.paddingRight = '18px';
  const h =
    [...document.querySelectorAll('dialog:modal')].pop() ||
    ($('zen').open
      ? $('zen')
      : $('so').open
        ? $('so')
        : $('vs').open
          ? $('vs')
          : $('sy').open
            ? $('sy')
            : $('xp').open
              ? $('xp')
              : $('look').open
                ? $('look')
                : $('ed').open
                  ? $('ed')
                  : document.body);
  h.append($('toast'));
  $('toast').hidden = false;
  clearTimeout(tt);
  tt = setTimeout(bye, 5000);
}
let forNote = null;
$('file').onchange = async () => {
  const f = $('file').files[0];
  $('file').value = '';
  if (!f) return;
  let blob = f;
  try {
    const b = await createImageBitmap(f),
      k = Math.min(1, 1600 / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = b.width * k;
    c.height = b.height * k;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    blob = (await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85))) || f;
  } catch {}
  if (forNote) {
    forNote.img = blob;
    forNote.url = null;
    touch();
    ed();
  } else {
    const n = add({ img: blob });
    await saveNow();
    open(n, false);
  }
};
