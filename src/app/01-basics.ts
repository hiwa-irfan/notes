// Every part has its own type of element, so this one says nothing about it
const $ = (i: string): any => document.getElementById(i),
  E = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' },
  esc = (s: any) => String(s).replace(/[&<>"']/g, (c) => E[c as keyof typeof E]);
const I = {
    dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
    col: '<path d="M4 5h9M4 10h9M4 15h5M17 11v8M13 15h8"/>',
    past: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500M12 8v4.500l3 2"/>',
    lock8: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    out: '<path d="M12 15V4M7.500 8 12 3.500 16.500 8M5 13v5.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V13"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.800 8.800h.01M15.200 8.800h.01M12 12h.01M8.800 15.200h.01M15.200 15.200h.01" stroke-width="2.600"/>',
    notes:
      '<rect x="3" y="3" width="8" height="11" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="12" width="8" height="9" rx="2"/><rect x="3" y="17" width="8" height="4" rx="1.5"/>',
    index: '<path d="M3 6h18M3 12h18M3 18h18M9 6v12"/>',
    map: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="9" r="3"/><circle cx="9" cy="18" r="3"/><path d="m9 7 6 1.4M7 9l1.4 6M16 11.4 11 16"/>',
    stats: '<path d="M5 20v-7M12 20V4M19 20v-11"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    list: '<path d="m3 6 1.5 1.5L7 5M3 13l1.5 1.5L7 12M11 6h10M11 13h10M11 19h10M4 19h2"/>',
    pic: '<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.6"/><path d="M8 5l1.5-2h5L16 5"/>',
    pen: '<path d="M4 20h4L20 8l-4-4L4 16zM14 6l4 4"/>',
    look: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.6-2.1-.5-1.50 .4-2.900 2-2.900H18a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><path d="M7.500 11h.01M11 7.500h.01M16 9h.01" stroke-width="2.600"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
    type: '<path d="M7 9V4h10v5M5 17v3h14v-3M7 12h.01M12 12h.01M17 12h.01M9 14.5h6"/><rect x="3" y="9" width="18" height="8" rx="2"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    done: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.700 2.700L16 9.500"/>',
    cross: '<path d="M6 6l12 12M18 6 6 18"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    pin: '<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    sort: '<path d="M7 4v16M3.500 16.500 7 20l3.500-3.500M13 6h8M13 12h6M13 18h4"/>',
    fold: '<path d="m7 4 5 5 5-5M7 20l5-5 5 5"/>',
    unfold: '<path d="m7 9 5-5 5 5M7 15l5 5 5-5"/>',
    tags: '<path d="M9.500 4 7.500 20M16.500 4l-2 16M4.500 9h16M3.500 15h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 5v9.500A1.500 1.500 0 0 0 5.500 16H8"/>',
    bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  },
  ico = (n: any) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n as keyof typeof I]}</svg>`;
document.querySelectorAll<HTMLElement>('[data-i]').forEach((b) => (b.innerHTML = ico(b.dataset.i)));
// A tag in the text: #topic, or #topic/inner
const HTAG = /(^|\s)#([\p{L}\p{N}_-]+(?:\/[\p{L}\p{N}_-]+)*)/gu;
// Making a date into words is slow the first time and quick after that, so each way of writing it is kept
const DTF = new Map<string, Intl.DateTimeFormat>(),
  dtext = (t: number | Date, l: string, o: Intl.DateTimeFormatOptions) => {
    const k = l + JSON.stringify(o);
    let f = DTF.get(k);
    if (!f) DTF.set(k, (f = new Intl.DateTimeFormat(l, o)));
    return f.format(t);
  };
// The device can have come to another time zone
document.addEventListener('visibilitychange', () => DTF.clear());
const H = 36e5,
  D = 24 * H;
let N: Note8[] = [],
  view = 'notes',
  tag = '',
  q = '',
  cur: Note8 | null = null,
  write = false,
  loose = false,
  sim: any = null;
