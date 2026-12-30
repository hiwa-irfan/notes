/* Export: Word files are made here on the device. Google Docs and PDF files are made by the person's own Drive from that same Word file. */
const XT = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })(),
  crc = (b) => {
    let c = ~0;
    for (let i = 0; i < b.length; i++) c = XT[(c ^ b[i]) & 255] ^ (c >>> 8);
    return ~c >>> 0;
  };
async function zipUp(F, type = 'application/zip') {
  const E = new TextEncoder(),
    out = [],
    dir = [];
  let at = 0;
  const d = new Date(),
    dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  for (const [name, v] of F) {
    const nm = E.encode(name),
      raw = typeof v === 'string' ? E.encode(v) : new Uint8Array(await v.arrayBuffer());
    let z = raw,
      how = 0;
    if (typeof v === 'string' && raw.length > 400 && window.CompressionStream)
      try {
        const c = new Uint8Array(
          await new Response(
            new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw')),
          ).arrayBuffer(),
        );
        if (c.length < raw.length) {
          z = c;
          how = 8;
        }
      } catch (e) {}
    const h = new DataView(new ArrayBuffer(30)),
      k = crc(raw);
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x800, true);
    h.setUint16(8, how, true);
    h.setUint16(10, tm, true);
    h.setUint16(12, dt, true);
    h.setUint32(14, k, true);
    h.setUint32(18, z.length, true);
    h.setUint32(22, raw.length, true);
    h.setUint16(26, nm.length, true);
    out.push(h.buffer, nm, z);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x800, true);
    c.setUint16(10, how, true);
    c.setUint16(12, tm, true);
    c.setUint16(14, dt, true);
    c.setUint32(16, k, true);
    c.setUint32(20, z.length, true);
    c.setUint32(24, raw.length, true);
    c.setUint16(28, nm.length, true);
    c.setUint32(42, at, true);
    dir.push(c.buffer, nm);
    at += 30 + nm.length + z.length;
  }
  const sz = dir.reduce((a, x) => a + x.byteLength, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, F.length, true);
  e.setUint16(10, F.length, true);
  e.setUint32(12, sz, true);
  e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e.buffer], { type });
}
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xm = (s) =>
    (s.toWellFormed ? s.toWellFormed() : s)
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
      .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  rtl = (s) => {
    const m = s.match(/\p{L}/u);
    return !!m && /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(m[0]);
  };
const blobOf = async (n, k) => {
  const d = n[k];
  if (!d) return null;
  if (d instanceof Blob) return d;
  let b = await mGet(d.n).catch(() => null);
  if (!b && d.id && navigator.onLine && SY.folder)
    try {
      b = await (await api('files/' + d.id + '?alt=media')).blob();
      await mPut(d.n, b);
    } catch (e) {}
  return b || null;
};
async function photo(d) {
  const b = d instanceof Blob ? d : await blobIt(d);
  if (!b) return null;
  try {
    const m = await createImageBitmap(b),
      jp = b.type === 'image/jpeg' || b.type === 'image/png',
      k = Math.min(1, 2000 / Math.max(m.width, m.height));
    if (jp && k === 1) return { b, w: m.width, h: m.height, x: b.type === 'image/png' ? 'png' : 'jpg' };
    const c = document.createElement('canvas');
    c.width = Math.round(m.width * k);
    c.height = Math.round(m.height * k);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(m, 0, 0, c.width, c.height);
    return {
      b: await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88)),
      w: c.width,
      h: c.height,
      x: 'jpg',
    };
  } catch (e) {
    return null;
  }
}
function runs(s, extra = '') {
  const R = rtl(s) ? '<w:rtl/>' : '',
    one = (t, p = '') =>
      t
        ? `<w:r>${p || extra || R ? `<w:rPr>${extra}${p}${R}</w:rPr>` : ''}<w:t xml:space="preserve">${xm(t)}</w:t></w:r>`
        : '';
  let o = '',
    i = 0;
  for (const m of s.matchAll(/\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|`([^`]+)`|\[\[([^\]]+)\]\]|~~([^~]+)~~/g)) {
    o += one(s.slice(i, m.index));
    o += m[1]
      ? one(m[1], '<w:b/><w:bCs/>')
      : m[2]
        ? one(m[2], '<w:i/><w:iCs/>')
        : m[3]
          ? one(m[3], '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>')
          : m[4]
            ? one(m[4])
            : one(m[5], '<w:strike/>');
    i = m.index + m[0].length;
  }
  return o + one(s.slice(i));
}
const para = (s, style = '', pp = '', extra = '') =>
  `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${pp}${rtl(s) ? '<w:bidi/>' : ''}</w:pPr>${runs(s, extra)}</w:p>`;
// Lines that follow each other stay together, as in a poem
function bodyX(b, num) {
  const o = [];
  let P = [],
    ol = 0;
  const fp = () => {
    if (!P.length) return;
    const s = P.join('\n');
    o.push(
      `<w:p>${rtl(s) ? '<w:pPr><w:bidi/></w:pPr>' : ''}${P.map((l, i) => (i ? '<w:r><w:br/></w:r>' : '') + runs(l)).join('')}</w:p>`,
    );
    P = [];
  };
  const A = b.replace(/\s+$/, '').split('\n'),
    isRow = (l) => /^\s*\|.*\|\s*$/.test(l || '');
  let to = 0;
  for (const [i, l] of A.entries()) {
    let m;
    if (i < to) continue;
    // The marks around a block of code
    if (/^```/.test(l)) {
      fp();
      continue;
    }
    if (isRow(l) && /^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(A[i + 1] || '')) {
      fp();
      for (to = i + 2; isRow(A[to]); ) to++;
      const R = [l, ...A.slice(i + 2, to)].map((r) => r.trim().replace(/^\||\|$/g, '').split('|')),
        n = Math.max(...R.map((r) => r.length)),
        w = Math.floor(9000 / n);
      o.push(
        `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((k) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="BBBBBB"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(n)}</w:tblGrid>${R.map((r, j) => `<w:tr>${Array.from({ length: n }, (_, k) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr><w:p>${runs(j || !(r[k] || '').trim() || /\*/.test(r[k]) ? (r[k] || '').trim() : `**${r[k].trim()}**`)}</w:p></w:tc>`).join('')}</w:tr>`).join('')}</w:tbl><w:p/>`,
      );
      continue;
    }
    const isO = /^\s*\d+[.)] /.test(l);
    if (!isO && l.trim()) ol = 0;
    if ((m = l.match(/^\s*[-*] \[([ xX])\] ?(.*)/))) {
      fp();
      o.push(para((m[1] === ' ' ? '\u2610 ' : '\u2611 ') + m[2], 'Tick'));
    } else if ((m = l.match(/^\s*[-*] (.*)/))) {
      fp();
      o.push(para(m[1], 'Bul', '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'));
    } else if (isO) {
      fp();
      if (!ol) ol = num();
      o.push(
        para(
          l.replace(/^\s*\d+[.)] /, ''),
          'Bul',
          `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${ol}"/></w:numPr>`,
        ),
      );
    } else if ((m = l.match(/^(#{1,4}) (.*)/))) {
      fp();
      o.push(para(m[2], m[1].length > 1 ? 'Heading3' : 'Heading2'));
    } else if (/^(---+|\*\*\*+)$/.test(l.trim())) {
      fp();
      o.push(
        '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="BBBBBB"/></w:pBdr></w:pPr></w:p>',
      );
    } else if ((m = l.match(/^> ?(.*)/))) {
      fp();
      o.push(para(m[1], 'Quote'));
    } else if (!l.trim()) fp();
    else P.push(l);
  }
  fp();
  return o.join('');
}
const metaOf = (n) =>
  [
    new Date(made(n)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    ...tagsOf(n).filter((t) => !yr(t)),
  ].join(', ');
async function docx(L, { br = true, meta = true } = {}) {
  let nums = 1,
    pics = 0;
  const media = [],
    rel = [],
    num = () => ++nums,
    out = [];
  for (const [i, n] of L.entries()) {
    const first = n.b.split('\n')[0].trim(),
      pb = i && br ? '<w:pageBreakBefore/>' : '';
    if (n.t) out.push(para(n.t, 'Heading1', pb));
    else if (pb)
      out.push(`<w:p><w:pPr>${pb}<w:spacing w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>`);
    else if (i) out.push('<w:p><w:pPr><w:pStyle w:val="Gap"/></w:pPr></w:p>');
    if (meta) out.push(para(metaOf(n), 'Meta'));
    for (const d of shots(n)) {
      const p = await photo(d);
      if (!p) continue;
      const id = ++pics,
        k = Math.min(1, 468 / (p.w * 0.75), 560 / (p.h * 0.75)),
        W = Math.round(p.w * 0.75 * k * 12700),
        H2 = Math.round(p.h * 0.75 * k * 12700),
        f = `image${id}.${p.x}`;
      media.push(['word/media/' + f, p.b]);
      rel.push(
        `<Relationship Id="rP${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${f}"/>`,
      );
      out.push(
        `<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${W}" cy="${H2}"/><wp:docPr id="${id}" name="Photo ${id}" descr="${xm(name(n)).slice(0, 120)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="Photo ${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rP${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${H2}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`,
      );
    }
    if (n.audio) out.push(para(`Voice recording, ${mmss(n.sec || 0)}`, 'Meta'));
    out.push(bodyX(n.b, num));
  }
  const NS =
      'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"',
    X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',
    st = (id, nm, pp, rp, based = 'Normal') =>
      `<w:style w:type="paragraph"${id === 'Normal' ? ' w:default="1"' : ''} w:styleId="${id}"><w:name w:val="${nm}"/>${id === 'Normal' ? '' : `<w:basedOn w:val="${based}"/><w:next w:val="Normal"/>`}<w:qFormat/><w:pPr>${pp}</w:pPr><w:rPr>${rp}</w:rPr></w:style>`,
    sz = (n, b) => `${b ? '<w:b/><w:bCs/>' : ''}<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`,
    ab = (id, f, t, fn = '') =>
      `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${f}"/><w:lvlText w:val="${t}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="500" w:hanging="300"/></w:pPr>${fn}</w:lvl></w:abstractNum>`;
  return zipUp(
    [
      [
        '[Content_Types].xml',
        X +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>',
      ],
      [
        '_rels/.rels',
        X +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      ],
      [
        'word/_rels/document.xml.rels',
        X +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rN" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>${rel.join('')}</Relationships>`,
      ],
      [
        'word/styles.xml',
        X +
          `<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/>${sz(23)}</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>${st('Normal', 'Normal', '', '')}${st('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="0" w:after="60"/><w:outlineLvl w:val="0"/>', sz(36, 1))}${st('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/>', sz(28, 1))}${st('Heading3', 'heading 3', '<w:keepNext/><w:spacing w:before="200" w:after="60"/><w:outlineLvl w:val="2"/>', sz(24, 1))}${st('Meta', 'Note details', '<w:spacing w:after="240"/>', '<w:color w:val="666666"/>' + sz(19))}${st('Gap', 'Space between notes', '<w:spacing w:before="360" w:after="0"/>', '')}${st('Quote', 'Quote', '<w:ind w:left="400"/>', '<w:color w:val="444444"/>')}${st('Bul', 'List item', '<w:spacing w:after="60"/>', '')}${st('Tick', 'Tick item', '<w:spacing w:after="60"/>', '')}</w:styles>`,
      ],
      [
        'word/numbering.xml',
        X +
          `<w:numbering ${NS}>${ab(0, 'bullet', '\u2022')}${ab(1, 'decimal', '%1.')}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${Array.from({ length: nums - 1 }, (_, i) => `<w:num w:numId="${i + 2}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`).join('')}</w:numbering>`,
      ],
      [
        'word/document.xml',
        X +
          `<w:document ${NS}><w:body>${out.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1270" w:bottom="1440" w:left="1270" w:header="700" w:footer="700" w:gutter="0"/></w:sectPr></w:body></w:document>`,
      ],
      ...media,
    ],
    DOCX,
  );
}
// Google gives Docs their own ids, so this one asks for none
async function mkdoc(nm, blob) {
  const meta = { name: nm, mimeType: GDOC, parents: [await sub('Exports')] };
  if (blob.size > 4e6) {
    const u = await api('files?uploadType=resumable&fields=id,webViewLink', {
        method: 'POST',
        up: true,
        body: JSON.stringify(meta),
        headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': DOCX },
      }),
      at = u.headers.get('Location'),
      x = await fetch(at, { method: 'PUT', body: blob, headers: { 'Content-Type': DOCX } });
    if (!x.ok) throw oops('http' + x.status);
    return x.json();
  }
  return (
    await api('files?uploadType=multipart&fields=id,webViewLink', {
      method: 'POST',
      ...multi(meta, blob, DOCX),
    })
  ).json();
}
async function pdfOf(nm, blob) {
  const d = await mkdoc(nm, blob);
  try {
    return new Blob([await (await api(`files/${d.id}/export?mimeType=application/pdf`)).blob()], {
      type: 'application/pdf',
    });
  } finally {
    await api(
      'files/' + d.id,
      { method: 'PATCH', body: '{"trashed":true}', headers: { 'Content-Type': 'application/json' } },
      [404, 403],
    ).catch(() => {});
  }
}
/* The sheet */
let XNM = '',
  XP = [],
  XO = { one: 1, br: 1, meta: 1, ...JSON.parse(ls('leaves-export') || '{}') },
  XB = 0,
  XR = null;
const titleOf = (n) => san(n.t || name(n).slice(0, 60)) || 'Note',
  xname = () =>
    XNM ? san(XNM) || 'Collection' : XP.length === 1 ? titleOf(XP[0]) : `Leaves, ${XP.length} notes`,
  canGo = () =>
    !!SY.folder &&
    navigator.onLine &&
    !!SY.auth &&
    !!(SY.auth.rt || SY.at) &&
    !['auth', 'other', 'scope', 'help', 'secret'].includes(SY.err);
function expDraw(msg) {
  const m = XP.length > 1,
    on = canGo(),
    row = (k, l, s, dis) =>
      `<button class="xr" data-x="${k}" ${dis ? 'disabled' : ''}>${XI[k]}<span><b>${l}</b><small>${s}</small></span></button>`,
    ck = (k, l) =>
      `<label class="xc"><input type="checkbox" data-xo="${k}" ${XO[k] ? 'checked' : ''}><span>${l}</span></label>`,
    no = 'Needs internet and your Google Drive';
  $('xh').textContent = m ? `Export ${XP.length} notes` : 'Export this note';
  $('xb').innerHTML = XB
    ? `<div class="sys go" style="--dot:var(--busy)"><span role="status">${esc(msg || 'Making it')}</span></div>`
    : XR
      ? `<div class="sys" style="--dot:var(--ok)"><span role="status">${esc(XR.say)}</span></div><div class="syr">${XR.url ? `<a class="nw" href="${esc(XR.url)}" target="_blank" rel="noopener">${esc(XR.go)}</a>` : ''}${XR.file ? `<button class="nw" data-x="save">Save again</button>${XR.can ? '<button class="b" data-x="share">Share</button>' : ''}` : ''}<button class="b" data-x="more">Export another way</button></div>`
      : `${msg ? `<p role="alert" class="xe">${esc(msg)}</p>` : ''}${m ? `<div class="seg" role="group" aria-label="How many files"><button data-x="one" aria-pressed="${!!XO.one}">All in one file</button><button data-x="each" aria-pressed="${!XO.one}">A file for each</button></div>` : ''}<div class="xl">${row('gdoc', m && !XO.one ? 'Google Docs' : 'Google Doc', on ? 'Goes in the Exports folder in your notes folder' : no, !on)}${row('word', 'Word', 'A .docx file')}${row('pdf', 'PDF', on ? 'Your Google Drive makes the file' : 'Opens printing, where you choose Save as PDF')}${row('print', 'Print', 'On paper, or save as PDF')}${row('zip', 'Markdown', 'A zip with photos and recordings, for backup or another app')}</div>${ck('meta', 'Show date and tags')}${m && XO.one ? ck('br', 'Start each note on a new page') : ''}`;
}
function expOpen(P, nm = '') {
  const k0 = P.length;
  P = P.filter((n) => !n.lk);
  if (!P.length) {
    if (k0) toast('Locked notes are not exported. Take the lock off first.');
    return;
  }
  XNM = P.length > 1 ? nm : '';
  XP = P;
  XR = null;
  XB = 0;
  expDraw();
  $('xp').showModal();
}
const give = (b, nm) => {
    const u = URL.createObjectURL(b),
      a = document.createElement('a');
    a.href = u;
    a.download = nm;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 6e4);
  },
  uniq = () => {
    const s = new Set();
    return (x) => {
      let y = x,
        i = 2;
      while (s.has(y.toLowerCase())) y = x + ' ' + i++;
      s.add(y.toLowerCase());
      return y;
    };
  };
async function printOut() {
  const m = XP.length > 1,
    U = [];
  let h = '';
  for (const [i, n] of XP.entries()) {
    let im = '';
    for (const d of shots(n)) {
      const b = d instanceof Blob ? d : await blobIt(d);
      if (b) {
        const u = URL.createObjectURL(b);
        U.push(u);
        im += `<img src="${u}" alt="">`;
      }
    }
    h += `<article class="${i && (!XO.one || XO.br) ? 'pb' : ''}">${n.t ? `<h1 dir="auto">${esc(n.t)}</h1>` : ''}${XO.meta ? `<p class="pm">${esc(metaOf(n))}</p>` : ''}${im}<div class="md" dir="auto">${md(n.b)}</div></article>`;
  }
  $('prn').innerHTML = h;
  await Promise.all([...$('prn').querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  $('xp').close();
  const t = document.title;
  document.title = xname();
  const done = () => {
    document.title = t;
    $('prn').innerHTML = '';
    U.forEach((u) => URL.revokeObjectURL(u));
    removeEventListener('afterprint', done);
  };
  addEventListener('afterprint', done);
  await nap(80);
  print();
}
async function expDo(k) {
  if (k === 'print' || (k === 'pdf' && !canGo())) return printOut();
  const P = XP,
    m = P.length > 1,
    o = { br: !!XO.br, meta: !!XO.meta },
    each = m && !XO.one,
    step = (i) => {
      const e = $('xb').querySelector('[role=status]');
      if (e && XB) e.textContent = `Making ${i} of ${P.length}`;
    };
  XB = 1;
  expDraw();
  try {
    let R;
    if (k === 'zip') {
      const F = [],
        u = uniq(),
        um = uniq();
      for (const [i, n] of P.entries()) {
        if (i % 20 === 0) step(i + 1);
        const c = { ...n };
        for (const q of ['img', 'audio']) {
          const b = n[q] && (await blobOf(n, q));
          if (b) {
            const nm = n[q].n || `${titleOf(n)}.${EXT[b.type.split(';')[0]] || 'bin'}`,
              x = nm.lastIndexOf('.'),
              z = um(nm.slice(0, x)) + nm.slice(x);
            F.push(['Media/' + z, b]);
            c[q] = { n: z };
          } else if (n[q] && n[q].n) c[q] = { n: n[q].n };
        }
        if (n.im) {
          c.im = [];
          for (const d of n.im) {
            const b = await blobIt(d),
              x = d.n.lastIndexOf('.'),
              z = um(d.n.slice(0, x)) + d.n.slice(x);
            if (b) F.push(['Media/' + z, b]);
            c.im.push({ n: z });
          }
        }
        const fn = u(titleOf(n)) + '.md';
        F.push([fn, toText(c, fn)]);
      }
      R = { file: await zipUp(F), nm: xname() + '.zip' };
    } else if (!each) {
      const w = await docx(P, o);
      if (k === 'word') R = { file: w, nm: xname() + '.docx' };
      else if (k === 'pdf') R = { file: await pdfOf(xname(), w), nm: xname() + '.pdf' };
      else {
        const d = await mkdoc(xname(), w);
        R = {
          url: d.webViewLink || 'https://docs.google.com/document/d/' + d.id + '/edit',
          go: 'Open the Google Doc',
          say: 'Your Google Doc is ready.',
        };
      }
    } else {
      const u = uniq(),
        F = [];
      let i = 0;
      if (k !== 'word') await sub('Exports');
      await pool(
        P.map((n) => [n, u(titleOf(n))]),
        k === 'word' ? 1 : 3,
        async ([n, t]) => {
          step(++i);
          const w = await docx([n], o);
          if (k === 'word') F.push([t + '.docx', w]);
          else if (k === 'pdf') F.push([t + '.pdf', await pdfOf(t, w)]);
          else await mkdoc(t, w);
        },
      );
      R =
        k === 'gdoc'
          ? {
              url: 'https://drive.google.com/drive/folders/' + (await sub('Exports')),
              go: 'Open the folder',
              say: `${P.length} Google Docs are ready.`,
            }
          : { file: await zipUp(F), nm: xname() + '.zip' };
    }
    if (R.file) {
      R.say = `${R.nm} is saved.`;
      const f = new File([R.file], R.nm, { type: R.file.type });
      R.f = f;
      try {
        R.can = !!navigator.canShare && navigator.canShare({ files: [f] });
      } catch (e) {}
      give(R.file, R.nm);
    }
    XB = 0;
    XR = R;
    if ($('xp').open) expDraw();
    else toast(R.say);
  } catch (e) {
    XB = 0;
    const s =
      k === 'pdf' && /^http4/.test(e.code || '')
        ? 'Google could not make this PDF, it may be too long. Use Print and choose Save as PDF, or export fewer notes.'
        : STOPS.includes(e.code)
          ? 'Google Drive did not answer. Check the Google Drive panel, or use Word or Print.'
          : 'That did not work. Your notes are fine. Try another way.';
    if ($('xp').open) expDraw(s);
    else toast(s);
  }
}
$('xp').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-x]');
  if (e.target === $('xp')) {
    $('xp').close();
    return;
  }
  if (!b) return;
  const k = b.dataset.x;
  if (k === 'x') $('xp').close();
  else if (k === 'one' || k === 'each') {
    XO.one = k === 'one' ? 1 : 0;
    ls('leaves-export', JSON.stringify(XO));
    expDraw();
  } else if (k === 'more') {
    XR = null;
    expDraw();
  } else if (k === 'save') give(XR.file, XR.nm);
  else if (k === 'share') navigator.share({ files: [XR.f] }).catch(() => {});
  else if (!XB) expDo(k);
});
$('xp').addEventListener('change', (e) => {
  const k = e.target.dataset.xo;
  if (k) {
    XO[k] = e.target.checked ? 1 : 0;
    ls('leaves-export', JSON.stringify(XO));
  }
});
A.export = () => cur && expOpen([cur]);
