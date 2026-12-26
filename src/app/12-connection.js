// Connection and saving
let nt = 0,
  failed = false;
function net(kind) {
  const e = $('net'),
    T = {
      off: [
        "You're offline. Keep writing, it's all saved on this device and goes to Drive later.",
        'var(--wait)',
      ],
      on: ['Back online.', 'var(--ok)'],
      fail: [
        "This device didn't save your last change. Keep this page open.",
        'var(--bad)',
        '<button id="nr">Try again</button>',
      ],
    }[kind];
  clearTimeout(nt);
  if (!T) {
    e.classList.remove('on');
    return;
  }
  $('nx').innerHTML = `<p style="--dot:${T[1]}"><span>${T[0]}</span>${T[2] || ''}</p>`;
  e.classList.add('on');
  if (T[2]) $('nr').onclick = () => saveNow();
  if (kind === 'on') nt = setTimeout(() => net(''), 2600);
}
const online = () => {
  if (!failed) net(navigator.onLine ? 'on' : 'off');
};
addEventListener('online', online);
addEventListener('offline', online);
if (!navigator.onLine) net('off');
function saved(ok) {
  if (ok === !failed) return;
  failed = !ok;
  if (failed) net('fail');
  else net(navigator.onLine ? '' : 'off');
}
addEventListener('pagehide', () => dirty && saveNow());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && dirty) saveNow();
});
const sk = setTimeout(() => {
  const w = $('v').clientWidth,
    k = Math.max(w < 300 ? 1 : 2, Math.floor((w + 14) / 246)),
    H1 = [210, 130, 170, 120, 240, 150];
  $('v').innerHTML =
    `<div class="wall" aria-label="Opening your notes" role="status">${Array.from({ length: k }, (_, i) => `<div>${[0, 1, 2].map((j) => `<div class="sk" style="--h:${H1[(i * 2 + j * 3) % 6]}px"></div>`).join('')}</div>`).join('')}</div>`;
}, 160);
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('lively')));
Look.faded = () => {
  if (view === 'map') draw0();
};
