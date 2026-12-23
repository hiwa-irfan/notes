/* The small menu in an open note */
$('mo8b').addEventListener('click', (e) => {
  e.stopPropagation();
  const m = $('mo8');
  m.hidden = !m.hidden;
  $('mo8b').setAttribute('aria-expanded', !m.hidden);
  if (!m.hidden) m.querySelector('button').focus();
});
const moShut = () => {
  if (!$('mo8').hidden) {
    $('mo8').hidden = true;
    $('mo8b').setAttribute('aria-expanded', 'false');
  }
};
document.addEventListener('click', moShut);
$('ed').addEventListener('close', moShut);
$('ed').addEventListener('cancel', (e) => {
  if (!$('mo8').hidden) {
    e.preventDefault();
    moShut();
    $('mo8b').focus();
  }
});
$('mo8').addEventListener('keydown', (e) => {
  const L = [...$('mo8').children],
    i = L.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    moShut();
    $('mo8b').focus();
  }
});
