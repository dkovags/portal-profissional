// 3 MODELO · PDF/A-2b (ISO 19005-2) gerado no navegador, sem dependências
// Converte o mesmo HTML dos documentos (o que vai para o DOCX) em PDF de arquivamento: fontes Liberation Sans
// incorporadas (subconjunto, com mapa para Unicode), perfil de cor sRGB como OutputIntent, metadados XMP com a
// identificação PDF/A, sumário com números de página reais e links, marcadores (outline), cabeçalho e rodapé
// "Página X de Y". Não conhece o domínio: recebe HTML e metadados. Usado pela camada de documentos.

const PDF_FONTES = {r: ['fontes/LiberationSans-Regular.ttf', 'LiberationSans'], b: ['fontes/LiberationSans-Bold.ttf', 'LiberationSans-Bold']};
const PDF_PG = {w: 595.28, h: 841.89, l: 85.04, r: 56.69, t: 85.04, b: 56.69};
// perfil sRGB IEC 61966-2.1 (3.268 bytes), carregado junto com as fontes
const PDF_ICC = 'fontes/sRGB.icc';
let PDF_REC = null;

// ---------- TrueType: leitura e subconjunto ----------
function ttfLer(u8, nome) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), u16 = o => dv.getUint16(o), i16 = o => dv.getInt16(o), u32 = o => dv.getUint32(o), T = {};
  for (let i = 0, n = u16(4); i < n; i++) { const o = 12 + 16 * i; T[String.fromCharCode(...u8.subarray(o, o + 4))] = {off: u32(o + 8), len: u32(o + 12)}; }
  const h = T.head.off, hh = T.hhea.off, nhm = u16(hh + 34), ng = u16(T.maxp.off + 4), adv = new Uint16Array(ng);
  for (let g = 0; g < ng; g++) adv[g] = u16(T.hmtx.off + 4 * Math.min(g, nhm - 1));
  const os2 = T['OS/2'] ? T['OS/2'].off : 0, cap = os2 && u16(os2) >= 2 ? i16(os2 + 88) : Math.round(i16(hh + 4) * 0.7);
  const cm = new Map(), c0 = T.cmap.off; let sub = 0;
  for (let i = 0, n = u16(c0 + 2); i < n; i++) if (u16(c0 + 4 + 8 * i) === 3 && u16(c0 + 6 + 8 * i) === 1) sub = c0 + u32(c0 + 8 + 8 * i);
  if (sub && u16(sub) === 4) {
    const sx2 = u16(sub + 6), ec = sub + 14, sc = ec + sx2 + 2, idd = sc + sx2, iro = idd + sx2;
    for (let s = 0; s < sx2 / 2; s++) {
      const fim = u16(ec + 2 * s), ini = u16(sc + 2 * s), del = i16(idd + 2 * s), ro = u16(iro + 2 * s); if (ini === 0xFFFF) continue;
      for (let c = ini; c <= fim; c++) { let g; if (!ro) g = (c + del) & 0xFFFF; else { g = u16(iro + 2 * s + ro + 2 * (c - ini)); if (g) g = (g + del) & 0xFFFF; } if (g) cm.set(c, g); }
    }
  }
  return {u8, dv, T, nome, upm: u16(h + 18), bbox: [i16(h + 36), i16(h + 38), i16(h + 40), i16(h + 42)], loc: i16(h + 50), asc: i16(hh + 4), desc: i16(hh + 6), cap, ng, adv, cm};
}
// mantém os números dos glifos (CIDToGIDMap Identity): os glifos não usados ficam vazios
function ttfSubset(F, usados) {
  const {dv, u8, T} = F, u16 = o => dv.getUint16(o), u32 = o => dv.getUint32(o), loc = g => F.loc ? u32(T.loca.off + 4 * g) : 2 * u16(T.loca.off + 2 * g);
  const gs = new Set([0, ...usados]), fila = [...gs];
  while (fila.length) {
    const g = fila.pop(), a = loc(g), b = loc(g + 1); if (b <= a) continue;
    const o = T.glyf.off + a; if (dv.getInt16(o) >= 0) continue;
    let p = o + 10, fl;
    do { fl = u16(p); const c = u16(p + 2); if (!gs.has(c)) { gs.add(c); fila.push(c); } p += 4 + (fl & 1 ? 4 : 2) + (fl & 8 ? 2 : fl & 0x40 ? 4 : fl & 0x80 ? 8 : 0); } while (fl & 0x20);
  }
  const partes = [], L = new Uint32Array(F.ng + 1); let pos = 0;
  for (let g = 0; g < F.ng; g++) {
    L[g] = pos; if (!gs.has(g)) continue;
    const a = loc(g), b = loc(g + 1); if (b <= a) continue;
    partes.push(u8.subarray(T.glyf.off + a, T.glyf.off + b)); pos += b - a;
    const pad = (4 - (b - a) % 4) % 4; if (pad) { partes.push(new Uint8Array(pad)); pos += pad; }
  }
  L[F.ng] = pos;
  const glyf = pdfJunta(partes), loca = new Uint8Array(4 * (F.ng + 1)), lv = new DataView(loca.buffer); L.forEach((v, i) => lv.setUint32(4 * i, v));
  const head = u8.slice(T.head.off, T.head.off + T.head.len), hv = new DataView(head.buffer); hv.setUint32(8, 0); hv.setInt16(50, 1);
  const tabs = {head, loca, glyf}; for (const k of ['cvt ', 'fpgm', 'prep', 'hhea', 'hmtx', 'maxp', 'OS/2', 'post', 'name', 'cmap']) if (T[k]) tabs[k] = u8.slice(T[k].off, T[k].off + T[k].len);
  const tags = Object.keys(tabs).sort(), n = tags.length, dir = []; let off = 12 + 16 * n;
  for (const t of tags) { dir.push([t, off, tabs[t].length]); off += Math.ceil(tabs[t].length / 4) * 4; }
  const out = new Uint8Array(off), ov = new DataView(out.buffer), es = Math.floor(Math.log2(n));
  ov.setUint32(0, 0x00010000); ov.setUint16(4, n); ov.setUint16(6, 16 * 2 ** es); ov.setUint16(8, es); ov.setUint16(10, 16 * n - 16 * 2 ** es);
  dir.forEach(([t, o, l], i) => { const p = 12 + 16 * i; for (let k = 0; k < 4; k++) out[p + k] = t.charCodeAt(k); out.set(tabs[t], o); let s = 0; for (let k = 0; k < Math.ceil(l / 4) * 4; k += 4) s = (s + ov.getUint32(o + k)) >>> 0; ov.setUint32(p + 4, s); ov.setUint32(p + 8, o); ov.setUint32(p + 12, l); });
  return out;
}

// ---------- utilitários de bytes ----------
function pdfJunta(L) { const n = L.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let p = 0; for (const x of L) { o.set(x, p); p += x.length; } return o; }
const pdfLat = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
async function pdfDeflate(u8) { const r = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate')); return new Uint8Array(await new Response(r).arrayBuffer()); }
const pdfH4 = n => n.toString(16).padStart(4, '0').toUpperCase();
// texto fora de ASCII em dicionários: UTF-16BE com marca de ordem
const pdfTxt = s => '<FEFF' + [...String(s)].map(ch => { const c = ch.codePointAt(0); if (c < 0x10000) return pdfH4(c); const v = c - 0x10000; return pdfH4(0xD800 + (v >> 10)) + pdfH4(0xDC00 + (v & 0x3FF)); }).join('') + '>';
const pdfN = v => (Math.round(v * 100) / 100).toString();

async function pdfRecursos() {
  if (PDF_REC) return PDF_REC;
  const ld = async u => { const r = await fetch(u); if (!r.ok) throw new Error('Não foi possível carregar ' + u); return new Uint8Array(await r.arrayBuffer()); };
  const [r, b, icc] = await Promise.all([ld(PDF_FONTES.r[0]), ld(PDF_FONTES.b[0]), ld(PDF_ICC)]);
  PDF_REC = {f: {r: ttfLer(r, PDF_FONTES.r[1]), b: ttfLer(b, PDF_FONTES.b[1])}, icc};
  return PDF_REC;
}

// ---------- composição ----------
// estilos dos blocos (pontos); cor em RGB 0..1
const PDF_AZ = [0.118, 0.227, 0.541], PDF_CZ = [0.33, 0.36, 0.40], PDF_TX = [0.1, 0.1, 0.12];
const PDF_EST = {
  p: {sz: 11, ld: 1.32, ap: 6, al: 'j'},
  h1: {sz: 18, b: 1, cor: PDF_AZ, an: 6, ap: 12, ld: 1.2, kn: 1},
  h2: {sz: 14, b: 1, cor: PDF_AZ, an: 16, ap: 6, ld: 1.2, kn: 1, toc: 1},
  h3: {sz: 12, b: 1, cor: PDF_AZ, an: 10, ap: 4, ld: 1.2, kn: 1, toc: 2},
  li: {sz: 11, ld: 1.32, ap: 3, ind: 18, al: 'l'},
  'capa-org': {sz: 14, b: 1, al: 'c', ap: 4}, 'capa-un': {sz: 12, al: 'c', ap: 4}, 'capa-t': {sz: 26, b: 1, cor: PDF_AZ, al: 'c', an: 170, ap: 10, ld: 1.2},
  'capa-s': {sz: 16, al: 'c', ap: 8}, 'capa-st': {sz: 12, i: 1, cor: PDF_CZ, al: 'c', ap: 8}, 'capa-loc': {sz: 12, al: 'c', an: 200},
  'exp-t': {sz: 11, b: 1, an: 12, ap: 3, al: 'l'}, exp: {sz: 10, ap: 2, al: 'l'},
  c: {sz: 11, al: 'c', ap: 6}, ementa: {sz: 11, al: 'j', ap: 12, ind: 226}, art: {sz: 11, al: 'j', ap: 6}, ass: {sz: 11, al: 'c', ap: 2}, assn: {sz: 11, al: 'c', an: 30, ap: 0},
  vz: {sz: 11, ap: 20}, note: {sz: 9, cor: PDF_CZ, al: 'l', ap: 4}, msg: {sz: 8, al: 'l', ap: 4},
  bq: {sz: 10, cor: PDF_CZ, ind: 18, al: 'l', ap: 6}, td: {sz: 9, ld: 1.25}
};

// trechos de texto (runs) de um nó: [{t, b, i}] e quebras {br}
function pdfRuns(no, fm = {}, out = []) {
  for (const n of no.childNodes) {
    if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, ' '); if (t) out.push({t, b: fm.b, i: fm.i}); }
    else if (n.nodeType === 1) {
      const tg = n.tagName; if (tg === 'BR') { out.push({br: 1}); continue; } if (['STYLE', 'SCRIPT', 'SVG'].includes(tg)) continue;
      pdfRuns(n, {b: fm.b || ['B', 'STRONG', 'TH'].includes(tg), i: fm.i || ['I', 'EM'].includes(tg)}, out);
    }
  }
  return out;
}

function pdfMotor(R) {
  const F = R.f, usados = {r: new Map(), b: new Map()};
  const glifo = (f, ch) => { const c = ch.codePointAt(0); let g = F[f].cm.get(c); if (!g) { const d = ch.normalize('NFKD')[0]; g = F[f].cm.get(d.codePointAt(0)) || F[f].cm.get(63); ch = d; } if (!usados[f].has(g)) usados[f].set(g, ch); return g; };
  const larg = (s, f, sz) => { let w = 0; for (const ch of s) w += F[f].adv[glifo(f, ch)]; return w * sz / F[f].upm; };
  const hexDe = (s, f) => { let h = ''; for (const ch of s) h += pdfH4(glifo(f, ch)); return h; };

  // quebra de linhas: palavras com o espaço seguinte; devolve [{segs:[{t,f,i,w}], w, esp, fim}]
  function linhas(runs, maxW, sz, base = {}) {
    const L = []; let cur = {segs: [], w: 0, esp: 0};
    const fecha = fim => { const s = cur.segs; while (s.length && /^ +$/.test(s[s.length - 1].t)) { cur.w -= s.pop().w; } if (s.length) { const u = s[s.length - 1]; const t2 = u.t.replace(/ +$/, ''); if (t2 !== u.t) { cur.w -= u.w - larg(t2, u.f, sz); u.w = larg(t2, u.f, sz); u.t = t2; } } cur.fim = fim; L.push(cur); cur = {segs: [], w: 0, esp: 0}; };
    for (const r of runs) {
      if (r.br) { fecha(true); continue; }
      const f = r.b || base.b ? 'b' : 'r', it = r.i || base.i;
      for (const tok of r.t.split(/(?<= )/)) {
        if (!tok) continue; if (!cur.segs.length && /^ +$/.test(tok)) continue;
        let w = larg(tok, f, sz), semEsp = larg(tok.replace(/ +$/, ''), f, sz);
        if (cur.segs.length && cur.w + semEsp > maxW + 0.01) fecha(false);
        if (!cur.segs.length && /^ +$/.test(tok)) continue;
        if (semEsp > maxW) { let pedaco = ''; for (const ch of tok) { if (larg(pedaco + ch, f, sz) > maxW && pedaco) { cur.segs.push({t: pedaco, f, i: it, w: larg(pedaco, f, sz)}); cur.w += larg(pedaco, f, sz); fecha(false); pedaco = ''; } pedaco += ch; } if (pedaco) { w = larg(pedaco, f, sz); cur.segs.push({t: pedaco, f, i: it, w}); cur.w += w; if (/ $/.test(pedaco)) cur.esp++; } continue; }
        cur.segs.push({t: tok, f, i: it, w}); cur.w += w; if (/ $/.test(tok)) cur.esp++;
      }
    }
    if (cur.segs.length || !L.length) fecha(true);
    return L;
  }
  // desenha uma linha; al: l, c, r, j (justificada, menos a última)
  function textoLinha(ops, ln, x, y, maxW, sz, al, cor) {
    let dx = 0, extra = 0;
    if (al === 'c') dx = (maxW - ln.w) / 2; else if (al === 'r') dx = maxW - ln.w; else if (al === 'j' && !ln.fim && ln.esp > 1) extra = (maxW - ln.w) / Math.max(1, ln.segs.filter((s, k) => k < ln.segs.length - 1 && / $/.test(s.t)).length);
    if (extra > sz * 1.2) extra = 0;
    let xx = x + dx; ops.push(`${cor.map(pdfN).join(' ')} rg`);
    for (const s of ln.segs) {
      if (s.t) ops.push(`BT /${s.f === 'b' ? 'F2' : 'F1'} ${pdfN(sz)} Tf ${s.i ? `1 0 0.2 1 ${pdfN(xx)} ${pdfN(y)} Tm` : `1 0 0 1 ${pdfN(xx)} ${pdfN(y)} Tm`} <${hexDe(s.t, s.f)}> Tj ET`);
      xx += s.w + (/ $/.test(s.t) ? extra : 0);
    }
  }
  return {F, usados, larg, linhas, textoLinha};
}

// HTML → páginas. opts: {titulo, autor, cab, sumario}
async function htmlPdfA(html, opts = {}) {
  const R = await pdfRecursos(), M = pdfMotor(R), G = PDF_PG, CW = G.w - G.l - G.r, topo = G.h - G.t, base = G.b;
  const dom = new DOMParser().parseFromString(/<body/i.test(html) ? html : `<body>${html}</body>`, 'text/html');
  const pags = []; let pg = null, y = 0;
  const nova = () => { pg = {ops: [], links: []}; pags.push(pg); y = topo; };
  const resta = () => y - base;
  const marc = [], tocPos = {i: -1, n: 0};
  nova();

  // sumário: estima as páginas reservadas a partir dos títulos (h2 e h3)
  const tocItens = opts.sumario ? [...dom.body.querySelectorAll('h2, h3')].map(h => ({t: h.textContent.replace(/\s+/g, ' ').trim(), n: h.tagName === 'H2' ? 1 : 2})) : [];
  const tocAlt = () => { let a = 34; for (const e of tocItens) a += M.linhas([{t: e.t}], CW - 50 - (e.n - 1) * 14, 11).length * 15 + 3; return a; };

  function bloco(runs, e, opt = {}) {
    if (!runs.some(r => r.br || (r.t && r.t.trim()))) { if (e === PDF_EST.vz) y -= e.ap; return; }
    const sz = e.sz, ld = sz * (e.ld || 1.32), ind = (e.ind || 0) + (opt.ind || 0), w = CW - ind, L = M.linhas(runs, w, sz, {b: e.b, i: e.i});
    if (e.an && y < topo - 0.5) y -= e.an; else if (e.an && pags.length === 1 && e === PDF_EST['capa-t']) y -= e.an;
    if (e === PDF_EST['capa-loc']) y = Math.min(y, base + 120);
    const prec = e.kn ? L.length * ld + 3 * 15 : Math.min(L.length, 2) * ld;
    if (resta() < prec && y < topo - 0.5) nova();
    if (opt.marca) { marc.push({...opt.marca, p: pags.length - 1, y: y + 4}); }
    L.forEach((ln, k) => {
      if (resta() < ld) nova();
      y -= ld; const yb = y + (ld - sz) / 2 + sz * 0.22;
      if (opt.bullet && k === 0) M.textoLinha(pg.ops, {segs: [{t: opt.bullet, f: 'r', w: M.larg(opt.bullet, 'r', sz)}], w: 0, esp: 0, fim: 1}, G.l + ind - 13, yb, 12, sz, 'l', e.cor || PDF_TX);
      M.textoLinha(pg.ops, ln, G.l + ind, yb, w, sz, e.al || 'j', e.cor || PDF_TX);
    });
    y -= e.ap || 0;
  }

  function tabela(t) {
    const linhasTr = [...t.querySelectorAll('tr')]; if (!linhasTr.length) return;
    const nc = Math.max(1, ...linhasTr.map(r => r.children.length)), txt = i => linhasTr.map(r => r.children[i]).filter(Boolean).map(c => c.textContent.trim());
    const esc = CW / 9070, mins = Array.from({length: nc}, (_, i) => Math.min(2600, 180 + 95 * Math.max(3, ...txt(i).flatMap(s => s.split(/\s+/).map(x => x.length))))), wts = Array.from({length: nc}, (_, i) => Math.max(1, ...txt(i).map(s => Math.sqrt(s.length))));
    const sm = mins.reduce((a, b) => a + b, 0), sw = wts.reduce((a, b) => a + b, 0);
    let cw = sm >= 9070 ? mins.map(x => x * 9070 / sm) : mins.map((x, i) => x + (9070 - sm) * wts[i] / sw);
    const dw = String(t.getAttribute('data-w') || '').split(',').map(Number).filter(x => x > 0); if (dw.length === nc) { const tw = dw.reduce((a, b) => a + b, 0); cw = dw.map(x => 9070 * x / tw); }
    cw = cw.map(x => x * esc);
    const sz = PDF_EST.td.sz, ld = sz * PDF_EST.td.ld, pad = 3.5;
    const prep = r => { const cs = [...r.children], hd = cs.length && cs.every(c => c.tagName === 'TH'); return {hd, cel: cs.map((c, i) => { const w = (i === cs.length - 1 ? cw.slice(i).reduce((a, b) => a + b, 0) : cw[i]) - 2 * pad; return {L: M.linhas(pdfRuns(c, {b: hd}), w, sz), w: w + 2 * pad, c: c.classList.contains('c') ? 'c' : 'l'}; })}; };
    const rows = linhasTr.map(prep), cab = rows[0] && rows[0].hd ? rows[0] : null;
    const desenha = (row, de, ate) => {
      const n = Math.max(1, ...row.cel.map(c => Math.min(c.L.length, ate) - de)), h = n * ld + 2 * pad; let x = G.l;
      if (row.hd) pg.ops.push(`0.863 0.902 0.961 rg ${pdfN(G.l)} ${pdfN(y - h)} ${pdfN(CW)} ${pdfN(h)} re f`);
      row.cel.forEach(c => {
        c.L.slice(de, ate).forEach((ln, k) => M.textoLinha(pg.ops, ln, x + pad, y - pad - (k + 1) * ld + (ld - sz) / 2 + sz * 0.22, c.w - 2 * pad, sz, c.c, PDF_TX));
        pg.ops.push(`0.612 0.639 0.686 RG 0.5 w ${pdfN(x)} ${pdfN(y - h)} ${pdfN(c.w)} ${pdfN(h)} re S`); x += c.w;
      });
      y -= h;
    };
    if (resta() < (cab ? 2 : 1) * (ld + 2 * pad) + ld) nova();
    rows.forEach(row => {
      const tot = Math.max(1, ...row.cel.map(c => c.L.length)); let de = 0;
      while (de < tot) {
        const cabeH = cab && row !== cab ? Math.max(1, ...cab.cel.map(c => c.L.length)) * ld + 2 * pad : 0;
        let cabem = Math.floor((resta() - 2 * pad) / ld);
        if (cabem < Math.min(tot - de, 2)) { nova(); if (cab && row !== cab) desenha(cab, 0, 999); cabem = Math.floor((resta() - 2 * pad) / ld); }
        const ate = Math.min(tot, de + Math.max(1, cabem)); desenha(row, de, ate); de = ate;
        void cabeH;
      }
    });
    y -= 8;
  }

  function percorre(raiz) {
    for (const n of raiz.children) {
      const tg = n.tagName, cl = n.className || '';
      if (tg === 'H1') bloco(pdfRuns(n), PDF_EST.h1);
      else if (tg === 'H2' || tg === 'H3' || tg === 'H4') {
        const nivel = tg === 'H2' ? 1 : 2, t = n.textContent.replace(/\s+/g, ' ').trim();
        if (nivel === 1 && opts.sumario && tocPos.i < 0 && tocItens.length) { if (y < topo - 0.5) nova(); tocPos.i = pags.length - 1; const avail = topo - base; tocPos.n = Math.max(1, Math.ceil(tocAlt() / avail)); for (let k = 1; k < tocPos.n; k++) nova(); nova(); }
        bloco(pdfRuns(n), nivel === 1 ? PDF_EST.h2 : PDF_EST.h3, {marca: {t, n: nivel}});
      }
      else if (tg === 'P' || tg === 'DIV' && !n.children.length) bloco(pdfRuns(n), PDF_EST[cl] || PDF_EST.p);
      else if (tg === 'UL' || tg === 'OL') [...n.children].forEach((li, i) => bloco(pdfRuns(li), PDF_EST.li, {bullet: tg === 'OL' ? `${i + 1}.` : '•'}));
      else if (tg === 'TABLE') tabela(n);
      else if (tg === 'BLOCKQUOTE') bloco(pdfRuns(n), PDF_EST.bq);
      else if (tg === 'PRE') bloco(pdfRuns(n), PDF_EST.msg);
      else if (tg === 'HR') { if (y < topo - 0.5) nova(); }
      else if (['STYLE', 'SCRIPT', 'SVG', 'HEADER'].includes(tg)) continue;
      else if (n.children.length) percorre(n);
      else if (n.textContent.trim()) bloco(pdfRuns(n), PDF_EST.p);
    }
  }
  percorre(dom.body);
  while (pags.length > 1 && !pags[pags.length - 1].ops.length) pags.pop();

  // sumário nas páginas reservadas, com números reais e links
  if (tocPos.i >= 0) {
    let pi = tocPos.i, yy = topo; const P0 = () => pags[pi];
    M.textoLinha(P0().ops, M.linhas([{t: 'Sumário'}], CW, 16, {b: 1})[0], G.l, yy - 18, CW, 16, 'l', PDF_AZ); yy -= 34;
    marc.forEach(m => {
      const ind = (m.n - 1) * 14, num = String(m.p + 1), nw = M.larg(num, 'r', 11), L = M.linhas([{t: m.t, b: m.n === 1}], CW - ind - nw - 30, 11);
      if (yy - L.length * 15 < base) { pi++; yy = topo; }
      const y0 = yy;
      L.forEach((ln, k) => { yy -= 15; M.textoLinha(P0().ops, ln, G.l + ind, yy + 3.5, CW - ind - nw - 30, 11, 'l', PDF_TX); if (k === L.length - 1) { const x1 = G.l + ind + ln.w + 4, x2 = G.l + CW - nw - 4, pontos = '.'.repeat(Math.max(0, Math.floor((x2 - x1) / M.larg('.', 'r', 11)))); if (pontos) M.textoLinha(P0().ops, {segs: [{t: pontos, f: 'r', w: 0}], w: 0, esp: 0, fim: 1}, x1, yy + 3.5, x2 - x1, 11, 'l', PDF_CZ); M.textoLinha(P0().ops, {segs: [{t: num, f: 'r', w: nw}], w: nw, esp: 0, fim: 1}, G.l + CW - nw, yy + 3.5, nw, 11, 'l', PDF_TX); } });
      P0().links.push({r: [G.l + ind, yy, G.l + CW, y0], p: m.p, y: m.y}); yy -= 3;
    });
  }
  // cabeçalho e rodapé (não na capa)
  const tot = pags.length;
  pags.forEach((p, i) => {
    if (i === 0) return;
    if (opts.cab) { const L = M.linhas([{t: opts.cab}], CW, 8)[0]; M.textoLinha(p.ops, L, G.l, G.h - 50, CW, 8, 'c', PDF_CZ); }
    const L = M.linhas([{t: `Página ${i + 1} de ${tot}`}], CW, 8)[0]; M.textoLinha(p.ops, L, G.l, 30, CW, 8, 'c', PDF_CZ);
  });
  return pdfSerializa(R, M, pags, marc, opts);
}

// ---------- montagem do arquivo ----------
async function pdfSerializa(R, M, pags, marc, opts) {
  const O = [], add = x => { O.push(x); return O.length; }, res = () => { O.push(null); return O.length; }, set = (i, x) => { O[i - 1] = x; };
  const agora = new Date(), tz = -agora.getTimezoneOffset(), sg = tz >= 0 ? '+' : '-', hh = String(Math.floor(Math.abs(tz) / 60)).padStart(2, '0'), mm = String(Math.abs(tz) % 60).padStart(2, '0');
  const p2 = n => String(n).padStart(2, '0'), Y = agora.getFullYear(), Mo = p2(agora.getMonth() + 1), D = p2(agora.getDate()), H = p2(agora.getHours()), Mi = p2(agora.getMinutes()), Se = p2(agora.getSeconds());
  const dPdf = `D:${Y}${Mo}${D}${H}${Mi}${Se}${sg}${hh}'${mm}'`, dXmp = `${Y}-${Mo}-${D}T${H}:${Mi}:${Se}${sg}${hh}:${mm}`;
  const titulo = opts.titulo || 'Documento', autor = opts.autor || '';
  // fontes
  const fontes = {};
  for (const [k, nomeRes] of [['r', 'F1'], ['b', 'F2']]) {
    const F = M.F[k], U = M.usados[k]; if (!U.size && k === 'b') continue;
    const sub = ttfSubset(F, [...U.keys()]), tag = Array.from({length: 6}, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join(''), nome = `${tag}+${F.nome}`, esc = v => Math.round(v * 1000 / F.upm);
    const ff = add({dict: `/Filter/FlateDecode/Length1 ${sub.length}`, data: await pdfDeflate(sub)});
    const fd = add(`<</Type/FontDescriptor/FontName/${nome}/Flags 32/FontBBox[${F.bbox.map(esc).join(' ')}]/ItalicAngle 0/Ascent ${esc(F.asc)}/Descent ${esc(F.desc)}/CapHeight ${esc(F.cap)}/StemV ${k === 'b' ? 120 : 80}/FontFile2 ${ff} 0 R>>`);
    const gs = [...U.keys()].sort((a, b) => a - b), W = gs.map(g => `${g}[${esc(F.adv[g])}]`).join(' ');
    const cid = add(`<</Type/Font/Subtype/CIDFontType2/BaseFont/${nome}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${fd} 0 R/DW 1000/W[${W}]/CIDToGIDMap/Identity>>`);
    let cm = '/CIDInit/ProcSet findresource begin 12 dict begin begincmap/CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>>def/CMapName/Adobe-Identity-UCS def/CMapType 2 def\n1 begincodespacerange <0000><FFFF> endcodespacerange\n';
    for (let i = 0; i < gs.length; i += 100) { const B = gs.slice(i, i + 100); cm += `${B.length} beginbfchar\n${B.map(g => `<${pdfH4(g)}><${[...U.get(g)].map(ch => { const c = ch.codePointAt(0); return c < 0x10000 ? pdfH4(c) : pdfH4(0xD800 + ((c - 0x10000) >> 10)) + pdfH4(0xDC00 + ((c - 0x10000) & 0x3FF)); }).join('')}>`).join('\n')}\nendbfchar\n`; }
    cm += 'endcmap CMapName currentdict/CMap defineresource pop end end';
    const tu = add({dict: '/Filter/FlateDecode', data: await pdfDeflate(pdfLat(cm))});
    fontes[nomeRes] = add(`<</Type/Font/Subtype/Type0/BaseFont/${nome}/Encoding/Identity-H/DescendantFonts[${cid} 0 R]/ToUnicode ${tu} 0 R>>`);
  }
  const recursos = add(`<</Font<<${Object.entries(fontes).map(([n, i]) => `/${n} ${i} 0 R`).join('')}>>>>`);
  const raizPags = res(), ids = pags.map(() => res());
  for (let i = 0; i < pags.length; i++) {
    const p = pags[i], cont = add({dict: '/Filter/FlateDecode', data: await pdfDeflate(pdfLat(p.ops.join('\n')))});
    const an = p.links.map(l => add(`<</Type/Annot/Subtype/Link/Rect[${l.r.map(pdfN).join(' ')}]/Border[0 0 0]/F 4/Dest[${ids[l.p]} 0 R/XYZ 0 ${pdfN(l.y)} 0]>>`));
    set(ids[i], `<</Type/Page/Parent ${raizPags} 0 R/MediaBox[0 0 ${PDF_PG.w} ${PDF_PG.h}]/Resources ${recursos} 0 R/Contents ${cont} 0 R${an.length ? `/Annots[${an.map(a => a + ' 0 R').join(' ')}]` : ''}>>`);
  }
  set(raizPags, `<</Type/Pages/Kids[${ids.map(i => i + ' 0 R').join(' ')}]/Count ${ids.length}>>`);
  // marcadores: h2 no primeiro nível, h3 dentro do h2 anterior
  let outl = 0;
  if (marc.length) {
    outl = res(); const top = [], filhos = new Map();
    marc.forEach(m => { if (m.n === 1 || !top.length) { top.push(m); filhos.set(m, []); } else filhos.get(top[top.length - 1]).push(m); });
    const nivel = (L, pai) => { const I = L.map(() => res()); L.forEach((m, k) => { const F2 = filhos.get(m) || [], sub = F2.length ? nivel(F2, I[k]) : null; set(I[k], `<</Title ${pdfTxt(m.t)}/Parent ${pai} 0 R${k ? `/Prev ${I[k - 1]} 0 R` : ''}${k < L.length - 1 ? `/Next ${I[k + 1]} 0 R` : ''}${sub ? `/First ${sub[0]} 0 R/Last ${sub[sub.length - 1]} 0 R/Count -${F2.length}` : ''}/Dest[${ids[m.p]} 0 R/XYZ 0 ${pdfN(m.y)} 0]>>`); }); return I; };
    const T = nivel(top, outl); set(outl, `<</Type/Outlines/First ${T[0]} 0 R/Last ${T[T.length - 1]} 0 R/Count ${T.length}>>`);
  }
  // metadados XMP (sem filtro) e perfil de cor
  const xe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const xmp = `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>\n<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"><dc:format>application/pdf</dc:format><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xe(titulo)}</rdf:li></rdf:Alt></dc:title>${autor ? `<dc:creator><rdf:Seq><rdf:li>${xe(autor)}</rdf:li></rdf:Seq></dc:creator>` : ''}<dc:language><rdf:Bag><rdf:li>pt-BR</rdf:li></rdf:Bag></dc:language><xmp:CreateDate>${dXmp}</xmp:CreateDate><xmp:ModifyDate>${dXmp}</xmp:ModifyDate><pdfaid:part>2</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance></rdf:Description></rdf:RDF></x:xmpmeta>\n<?xpacket end="w"?>`;
  const meta = add({dict: '/Type/Metadata/Subtype/XML', data: new TextEncoder().encode(xmp)});
  const icc = add({dict: '/N 3/Filter/FlateDecode', data: await pdfDeflate(R.icc)});
  const raiz = add(`<</Type/Catalog/Pages ${raizPags} 0 R/Metadata ${meta} 0 R/Lang(pt-BR)/OutputIntents[<</Type/OutputIntent/S/GTS_PDFA1/OutputConditionIdentifier(sRGB IEC61966-2.1)/Info(sRGB IEC61966-2.1)/DestOutputProfile ${icc} 0 R>>]/ViewerPreferences<</DisplayDocTitle true>>${outl ? `/Outlines ${outl} 0 R/PageMode/UseOutlines` : ''}>>`);
  const info = add(`<</Title ${pdfTxt(titulo)}${autor ? `/Author ${pdfTxt(autor)}` : ''}/CreationDate(${dPdf})/ModDate(${dPdf})>>`);
  // arquivo
  const partes = [], xref = []; let pos = 0; const push = b => { partes.push(b); pos += b.length; };
  push(pdfLat('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n'));
  O.forEach((o, i) => { xref.push(pos); if (o && o.data) { push(pdfLat(`${i + 1} 0 obj\n<<${o.dict}/Length ${o.data.length}>>\nstream\n`)); push(o.data); push(pdfLat('\nendstream\nendobj\n')); } else push(pdfLat(`${i + 1} 0 obj\n${o}\nendobj\n`)); });
  const xs = pos, id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  push(pdfLat(`xref\n0 ${O.length + 1}\n0000000000 65535 f \n${xref.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${O.length + 1}/Root ${raiz} 0 R/Info ${info} 0 R/ID[<${id}><${id}>]>>\nstartxref\n${xs}\n%%EOF\n`));
  return new Blob(partes, {type: 'application/pdf'});
}
