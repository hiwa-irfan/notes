/* Opens any note, to see what is there. Goes through all of them before one comes back. */
let RND = '',
  RBAG = [],
  RKEY = '';
A.random = () => {
  // With a tag or a search on, it picks from those notes
  const P = (view === 'notes' || view === 'index' ? hits() : N).filter((n) => !n.lk && real(n)),
    k = [tag, q, fk, fy].join('|'),
    ok = new Map(P.map((n) => [n.id, n]));
  if (k !== RKEY) RBAG = [];
  RKEY = k;
  RBAG = RBAG.filter((id) => ok.has(id));
  if (!RBAG.length) RBAG = [...ok.keys()];
  if (cur && RBAG.length > 1) RBAG = RBAG.filter((id) => id !== cur.id);
  if (!RBAG.length) {
    toast(N.length ? 'No notes to pick from here.' : 'No notes yet.');
    return;
  }
  const [id] = RBAG.splice(Math.floor(Math.random() * RBAG.length), 1);
  if (cur && cur.id === id) {
    toast('This is the only note here.');
    return;
  }
  RND = id;
  const was = $('ed').open;
  open(ok.get(id), false);
  if (was)
    an(
      $('ed').querySelector('.eb'),
      [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260 },
    );
};
$('ed').addEventListener('close', () => (RND = ''));
