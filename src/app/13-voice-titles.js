// Voice notes say what they are about
const auto = /^Voice note, /,
  SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let hear = ls('leaves-hear') || 'en-US',
  HR = null;
function hearUI() {
  $('vl').hidden = !SR;
  $('vl')
    .querySelectorAll('button')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.h === hear));
  $('rn').textContent = SR && hear !== 'off' ? "Your browser's speech service writes down what you say." : '';
}
$('vl').onclick = (e) => {
  const b = e.target.closest('[data-h]');
  if (!b) return;
  hear = b.dataset.h;
  ls('leaves-hear', hear);
  hearUI();
  if (R) listen();
};
function listen() {
  if (HR) {
    HR.dead = true;
    try {
      HR.r.stop();
    } catch (e) {}
  }
  const keep = HR ? HR.done : '';
  const me = (HR = { done: keep, live: '', dead: false }),
    idle = "Talk as long as you like. It's saved as a note when you stop.",
    show = (t) => {
      $('rp').textContent = t.length > 130 ? '…' + t.slice(-130) : t || idle;
    };
  show(keep);
  if (!SR || hear === 'off') return;
  const go = () => {
    if (me.dead || HR !== me) return;
    let r;
    try {
      r = me.r = new SR();
    } catch (e) {
      return;
    }
    r.lang = hear;
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const x = e.results[i][0].transcript;
        if (e.results[i].isFinal) me.done = (me.done + ' ' + x).trim();
        else live += x;
      }
      me.live = live;
      if (HR === me) show((me.done + ' ' + live).trim());
    };
    r.onerror = (e) => {
      if (/not-allowed|service|language|audio-capture|network/.test(e.error)) {
        me.dead = true;
        if (HR === me)
          $('rn').textContent = "Writing down words isn't available here, but your voice is being recorded.";
      }
    };
    r.onend = () => {
      me.ended && me.ended();
      if (!me.dead && R) setTimeout(go, 250);
    };
    try {
      r.start();
    } catch (e) {}
  };
  go();
}
const heard = () =>
  new Promise((ok) => {
    const m = HR;
    HR = null;
    if (!m || !m.r || m.dead) return ok(m ? m.done : '');
    let t = 0;
    const fin = () => {
      clearTimeout(t);
      ok((m.done + ' ' + (m.done ? '' : m.live)).trim());
    };
    t = setTimeout(fin, 900);
    m.ended = fin;
    m.dead = true;
    try {
      m.r.stop();
    } catch (e) {
      fin();
    }
  });
const brief = (t) => {
  const s = t
      .split(/(?<=[.!?؟])\s/)[0]
      .trim()
      .split(/\s+/),
    x = s
      .slice(0, 8)
      .join(' ')
      .replace(/[.,!?؟]+$/, '');
  return x ? x[0].toUpperCase() + x.slice(1) + (s.length > 8 ? '…' : '') : '';
};
let vn = null,
  vtags = new Set();
function about(n) {
  vn = n;
  vtags = new Set(tagsOf(n));
  $('vw').innerHTML = wave(n);
  $('vt').textContent = mmss(n.sec || 0);
  $('vp').innerHTML = ico('play');
  $('vn').value = auto.test(n.t) || !n.t ? brief(n.b) : n.t;
  $('vx').textContent = n.b;
  vgDraw();
  $('vs').showModal();
  $('vn').focus();
  $('vn').select();
}
const vgDraw = () => {
  const g = vn.b ? guess(vn) : [],
    o = [...new Set([...vtags, ...g, ...allTags().map((t) => t[0])])].slice(0, 8);
  $('vg').innerHTML = o
    .map(
      (t) =>
        `<button class="chip" style="${col(t)}" aria-pressed="${vtags.has(t)}" data-vt="${esc(t)}">${esc(t)}</button>`,
    )
    .join('');
};
let va = null;
const vstop = () => {
  if (va) {
    va.pause();
    va = null;
  }
  $('vp').innerHTML = ico('play');
  $('vp').setAttribute('aria-label', 'Play');
};
$('vp').onclick = (e) => {
  e.stopPropagation();
  if (va) return vstop();
  va = new Audio(snd(vn));
  va.onended = vstop;
  va.play().catch(vstop);
  $('vp').innerHTML = ico('stop');
  $('vp').setAttribute('aria-label', 'Stop');
};
$('vs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  e.stopPropagation();
  if (!b) return;
  if (b.dataset.vt) {
    const t = b.dataset.vt;
    vtags.has(t) ? vtags.delete(t) : vtags.add(t);
    b.setAttribute('aria-pressed', vtags.has(t));
  } else if (b.dataset.vs === 'ok') vsave();
  else if (b.dataset.vs === 'no') $('vs').close();
});
$('vn').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    vsave();
  }
};
function vsave() {
  const n = vn,
    t = $('vn').value.trim(),
    inl = inline(n.b);
  if (t) n.t = t;
  n.g = [...vtags].filter((x) => !inl.includes(x));
  n.at = Date.now();
  save();
  $('vs').close();
  draw();
  if (cur === n) ed();
  toast('Saved');
}
$('vs').addEventListener('close', () => {
  vstop();
  vn = null;
});
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest('[data-ab]');
    if (!b) return;
    e.stopPropagation();
    const n = N.find((x) => x.id === b.dataset.ab);
    if (n) about(n);
  },
  true,
);
hearUI();
let rw = innerWidth;
addEventListener('resize', () => {
  if (innerWidth !== rw) {
    const was = rw >= 1180;
    rw = innerWidth;
    if ($('ed').open && was !== docked()) $('ed').close();
    draw();
  }
});
