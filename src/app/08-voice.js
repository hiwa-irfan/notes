/* voice */
let R = null;
$('lv').innerHTML = '<i></i>'.repeat(24);
async function talk() {
  let s;
  try {
    s = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    toast("The microphone isn't available. Allow it for this app in your browser or device settings.");
    return;
  }
  const mr = new MediaRecorder(s),
    ch = [],
    t = Date.now();
  R = { mr, s, ok: false };
  const watch = recWatch(mr, s.getAudioTracks()[0]);
  let cut = false;
  let rc = 0;
  const me0 = { off: false };
  mr.ondataavailable = (e) => {
    if (!e.data.size) return;
    ch.push(e.data);
    const i = rc++;
    pack(e.data)
      .then((v) =>
        tx(['media', 'kv'], 'readwrite', (m, k) => {
          if (me0.off) return;
          m.put(v, 'rec:' + t + ':' + i);
          k.put({ t, c: i + 1, type: mr.mimeType, last: Date.now() }, 'rec');
        }),
      )
      .catch(() => {});
  };
  s.getTracks().forEach(
    (x) =>
      (x.onended = () => {
        if (R && R.mr === mr && mr.state !== 'inactive') {
          cut = true;
          mr.stop();
        }
      }),
  );
  let ac, an, da;
  try {
    ac = new AudioContext();
    an = ac.createAnalyser();
    an.fftSize = 64;
    ac.createMediaStreamSource(s).connect(an);
    da = new Uint8Array(32);
  } catch {}
  const pk = [];
  let lp = 0;
  const bars = [...$('lv').children],
    me = R,
    tick = () => {
      if (R !== me) return;
      const k = Math.floor((Date.now() - t) / 1000);
      $('rt').textContent = Math.floor(k / 60) + ':' + String(k % 60).padStart(2, '0');
      if (an) {
        an.getByteFrequencyData(da);
        if (Date.now() - lp > 90) {
          lp = Date.now();
          pk.push(Math.max(...da) / 255);
        }
        bars.forEach((b, i) => (b.style.height = 6 + (da[Math.abs(i - 12)] / 255) * 74 + 'px'));
      }
      requestAnimationFrame(tick);
    };
  mr.onstop = async () => {
    const len = Math.max(1, Math.round((Date.now() - t) / 1000));
    s.getTracks().forEach((x) => x.stop());
    ac && ac.close();
    const warn = watch.end(cut);
    const ok = !me.no;
    R = null;
    if ($('rec').open) $('rec').close();
    const wipe = () => {
      me0.off = true;
      return tx(['kv', 'media'], 'readwrite', (k, m) => {
        k.delete('rec');
        for (let i = 0; i <= rc; i++) m.delete('rec:' + t + ':' + i);
      }).catch(() => {});
    };
    if (!ok || !ch.length) {
      heard();
      wipe();
      return;
    }
    const d = new Date(),
      n = add({
        t:
          'Voice note, ' +
          d.toLocaleDateString('en-GB', { weekday: 'short' }) +
          ' ' +
          d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        audio: new Blob(ch, { type: mr.mimeType }),
        pk: pk.length
          ? Array.from(
              { length: 26 },
              (_, i) =>
                +Math.max(
                  ...pk.slice(
                    Math.floor((i * pk.length) / 26),
                    Math.floor((i * pk.length) / 26) + Math.max(1, Math.ceil(pk.length / 26)),
                  ),
                ).toFixed(2),
            )
          : null,
        sec: len,
      });
    saveNow().then(() => {
      if (!dirty) wipe();
    });
    const said = await heard();
    if (said) {
      n.b = said;
      n.at = Date.now();
      save();
    }
    draw();
    about(n);
    if (warn) tellSeen(warn);
    wantText(n, { draft: said });
  };
  mr.start(1000);
  HR = null;
  hearUI();
  $('rec').showModal();
  tick();
  listen();
}
$('rs').onclick = () => {
  if (R) {
    R.ok = true;
    R.mr.stop();
  }
};
$('rx').onclick = () => {
  if (R) {
    R.no = true;
    R.mr.stop();
  }
};
$('rec').addEventListener('cancel', (e) => {
  e.preventDefault();
  R && R.mr.stop();
});
const go = (v) => {
  if (location.hash !== '#' + v) location.hash = v;
  else {
    view = v;
    draw();
  }
  scrollTo(0, 0);
};
addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  view = v === 'trash' || v === 'cols' || VS.some((x) => x[0] === v) ? v : 'notes';
  draw();
});
const A = {
  now: () => {
    write = true;
    ed();
    const x = $('ex');
    x.focus();
    x.setRangeText(
      (/\S$/.test(x.value.slice(0, x.selectionStart)) ? ' ' : '') + full8(Date.now()) + ' ',
      x.selectionStart,
      x.selectionEnd,
      'end',
    );
    x.oninput();
  },
  look: () => lookOpen(),
  new: () => open(add({}), true),
  list: () => {
    open(add({ b: '- [ ] ' }), true);
    const x = $('ex');
    x.setSelectionRange(6, 6);
  },
  pic: () => {
    forNote = null;
    $('file').click();
  },
  pic2: () => {
    forNote = cur;
    $('file').click();
  },
  talk,
  close: () => $('ed').close(),
  pin: () => {
    cur.pin = !cur.pin;
    save();
    ed();
    later();
  },
  full: () => $('ed').classList.toggle('full'),
  noimg: () => {
    const n = cur,
      o = n.img;
    n.img = null;
    n.url = null;
    touch();
    ed();
    toast('Photo removed', () => {
      n.img = o;
      save();
      cur ? ed() : draw();
    });
  },
  copy: () => {
    const n = cur,
      g = tagsOf(n);
    navigator.clipboard
      .writeText(
        '---\ntitle: ' +
          JSON.stringify(name(n)) +
          '\ntags: [' +
          g.join(', ') +
          ']\ncreated: ' +
          iso(made(n)) +
          '\nedited: ' +
          iso(n.at) +
          '\n---\n\n' +
          n.b,
      )
      .then(
        () => toast('Copied as Markdown'),
        () => toast("Couldn't copy here"),
      );
  },
  up: () => {
    loose = false;
    gf = null;
    // From an inner tag, back goes to the one around it
    tag = upOf(tag);
    draw();
  },
  all: () => {
    fk = '';
    fy = 0;
    tag = '';
    loose = false;
    gf = null;
    draw();
  },
  tidy: () => {
    sorter();
    return;
    loose = true;
    tag = '';
    gf = null;
    if (view === 'index') draw();
    else go('index');
  },
};
function press(e) {
  if (e.target.closest('.md a[href]')) return false;
  const c = e.target.closest('[data-ck]');
  if (c && cur && c.closest('#ep')) {
    const L = cur.b.split('\n'),
      i = +c.dataset.ck;
    L[i] = L[i].replace(/\[([ xX])\]/, (_, k) => (k === ' ' ? '[x]' : '[ ]'));
    cur.b = L.join('\n');
    $('ex').value = cur.b;
    touch();
    ed();
    pop(i);
    return true;
  }
  const pb = e.target.closest('[data-play]');
  if (pb) {
    play(pb.dataset.play);
    return true;
  }
  const gt = e.target.closest('[data-gt]');
  if (gt && gt.closest('#ep,#tg')) {
    tagGo(gt.dataset.gt);
    return true;
  }
  const l = e.target.closest('[data-l]');
  if (l && l.closest('#ep')) {
    const t = l.dataset.l;
    open(find(t) || add({ t }));
    return true;
  }
  const b = e.target.closest(
    '[data-a],[data-v],[data-t],[data-n],[data-s],[data-gb],[data-gf],[data-q],[data-nt],[data-m],[data-g]',
  );
  if (!b) {
    if (e.type === 'click' && e.target.closest('#ep')) {
      write = true;
      ed();
      $('ex').focus();
    }
    return false;
  }
  const d = b.dataset;
  if (d.a) A[d.a]();
  else if (d.v) {
    if (d.v === 'index') {
      loose = false;
      gf = null;
      tag = '';
    }
    view === d.v ? draw() : go(d.v);
  } else if (d.t && (e.ctrlKey || e.metaKey) && tag && tag !== d.t) {
    // Ctrl adds a second tag to the search, or takes it out again
    const w = '#' + d.t,
      L = q.split(/\s+/).filter(Boolean);
    q = (L.includes(w) ? L.filter((x) => x !== w) : [...L, w]).join(' ');
    $('q').value = q;
    draw();
  } else if (d.t) {
    tag = tag === d.t ? '' : d.t;
    if (view === 'index') {
      loose = false;
      gf = null;
      scrollTo(0, 0);
    }
    draw();
  } else if (d.n) {
    const n = N.find((x) => x.id === d.n);
    if (n) open(n, false);
  } else if (d.s) {
    so = d.s;
    draw();
  } else if (d.gb) {
    grp = d.gb;
    try {
      localStorage.setItem('leaves-group', grp);
    } catch (e) {}
    draw();
  } else if (d.gf) {
    gf = d.gf;
    draw();
    scrollTo(0, 0);
  } else if (d.nt) {
    const n = N.find((x) => x.id === d.nt);
    if (n) {
      open(n, false);
      $('gi').focus();
    }
  } else if (d.q) {
    const n = N.find((x) => x.id === d.id);
    if (n) {
      n.g.push(d.q);
      save();
      draw();
      if (cur === n) ed();
      toast('Filed under ' + d.q, () => {
        n.g = n.g.filter((t) => t !== d.q);
        save();
        draw();
        if (cur === n) ed();
      });
    }
  } else if (d.m) mark(d.m);
  else if (d.g) {
    cur.g = cur.g.filter((t) => t !== d.g);
    cur.b = cur.b.replace(HTAG, (m, a, t) => (t.toLowerCase() === d.g ? a + t : m));
    $('ex').value = cur.b;
    touch();
    ed();
  }
  return true;
}
document.addEventListener('click', press);
document.addEventListener('mousedown', (e) => {
  if (e.target.closest('.tl')) e.preventDefault();
});
document.addEventListener('keydown', (e) => {
  const t = e.target;
  if (
    $('so').open ||
    $('vs').open ||
    $('sy').open ||
    $('look').open ||
    $('zen').open ||
    $('qk').open ||
    document.querySelector('.sh8[open],#rd[open],#pv[open],#kdm[open],#tgm[open]')
  )
    return;
  if (e.key === 'Escape' && $('ed').open && docked() && !$('rec').open) {
    if ($('ed').classList.contains('full')) $('ed').classList.remove('full');
    else $('ed').close();
    return;
  }
  if (t.id === 'gi' && (e.key === 'Enter' || e.key === ',')) {
    e.preventDefault();
    const v = tagf(t.value);
    if (v && !cur.g.includes(v)) {
      cur.g.push(v);
      touch();
    }
    ed();
    $('gi').focus();
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('.card,.ck,.lk,.hs')) {
    e.preventDefault();
    press(e);
  }
  if (!$('ed').open && !/INPUT|TEXTAREA/.test(t.tagName) && !e.ctrlKey && !e.metaKey) {
    if (e.key === 'n') {
      e.preventDefault();
      A.new();
    }
    if (e.key === '/') {
      e.preventDefault();
      $('q').focus();
    }
    if (e.key === 'r' && !e.altKey) {
      e.preventDefault();
      A.random();
    }
  }
});
