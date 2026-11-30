// PDTICreator · camada 1: NÚCLEO
// Utilitários genéricos, estado da aplicação (S), coleções e documentos de configuração,
// persistência (put/upd/del/putD/updD) sobre o adaptador de dados e acesso ao perfil institucional.
// Não depende de nenhuma outra camada do sistema.

// Porta de interface: o núcleo, o domínio e os documentos não chamam a tela diretamente.
// Avisam por aqui; a camada de controle registra as implementações (render, toast, schedule, carregar).
const UI = {render: () => {}, toast: () => {}, schedule: () => {}, carregar: {}};
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const cut = (s, n) => String(s ?? '').trim().slice(0, n);
const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const num = v => (+v || 0).toLocaleString('pt-BR');
const brl = v => (+v || 0).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL', maximumFractionDigits: 0});
const dt = s => s ? String(s).slice(0, 10).split('-').reverse().join('/') : '';
const opt = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('');
const optA = (L, v) => L.map(([k, t]) => `<option value="${esc(k)}"${k === (v || '') ? ' selected' : ''}>${esc(t)}</option>`).join('');
const lbl = (L, k) => (L.find(x => x[0] === k) || [])[1] || '';
const mid = (L, k) => (L.find(x => x[0] === k) || [0, 0, 0])[2];
const DEF = {frente: {tipo: ''}, ant: {status: '', execucao: '', decisao: ''}, obj: {origem: 'PEI'}, pes: {vinculo: 'servidor', qtd: 1, horas: 1600, proj: 30}, con: {}, ati: {tipo: 'sistema', situacao: 'uso'}, camp: {canal: 'oficio'}};
const FIRST = {frente: 'nome', ant: 'codigo', obj: 'codigo', pes: 'perfil', con: 'numero', ati: 'nome', camp: 'unidade'};

const COLS = ['coment', 'acpad', 'rpad', 'avl', 'aval', 'reun', 'comp', 'cap', 'ind', 'indmed', 'frente', 'inic', 'pnac', 'pnacv', 'obj', 'ant', 'pes', 'con', 'ati', 'swot', 'camp', 'nec', 'base', 'pri', 'meta', 'acao', 'pplan', 'risco', 'fcs', 'base3', 'equipe', 'docref', 'princ', 'crono', 'base1', 'exec', 'medicao', 'relat', 'revisao', 'quest', 'resp', 'arq'];
const DOCS = {transp: 'cfg/transparencia', pubmin: 'cfg/pubmin', capcfg: 'cfg/capacitacao', peti: 'cfg/peti', tec: 'gate/tec', ciclo: 'cfg/ciclo', tic: 'ref/tic', anterior: 'cfg/anterior', cap: 'cfg/capacidade', g2: 'gate/g2', prior: 'cfg/prior', minuta: 'cfg/minuta', g3: 'gate/g3', pub: 'gate/pub', pt: 'cfg/pt', g1: 'gate/g1', acomp: 'cfg/acomp', questionario: 'cfg/questionario', ato1: 'cfg/ato1', kickoff: 'cfg/kickoff', reprog: 'cfg/reprog'};
const S = {c: {}, d: {}, view: 'painel', f: {tipo: '', un: '', st: '', al: ''}, q: '', mode: 'conectando', canWrite: true, admin: true, uid: null, tab: nid(), ai: null, dl: null, m: null, p: {step: 1, d: {g: 3, u: 3, t: 3}}, pu: '', aiAl: {}, busy: {}, k: null, focus: null, undo: null, aiMeta: null, prev: false};
COLS.forEach(c => S.c[c] = new Map());
let db = null;

const all = c => [...S.c[c]].map(([id, d]) => ({...d, id}));
const byCode = (a, b) => String(a.codigo || '').localeCompare(String(b.codigo || ''), 'pt-BR', {numeric: true});
const cfg = () => S.d.ciclo || {};
// Perfil institucional: nomes do plano, das instâncias e do sistema de processo
const PERFIL_DEF = {sigla: 'PDTIC', nome: 'Plano Diretor de Tecnologia da Informação e Comunicação', comite: 'Comitê de Governança Digital', comiteSigla: '', tecnica: '', tecnicaSigla: '', autoridade: 'Autoridade máxima do órgão', ato: 'Portaria', proc: 'SEI', rf: 'Relatório de Avaliação Final', unidadeEmissora: '', cidade: '', autoridadeNome: '', autoridadeArt: 'O', comiteMembros: '', tecnicaMembros: ''};
const PERFIL_MPT = {sigla: 'PDTIC', nome: 'Plano Diretor de Tecnologia da Informação e Comunicação', comite: 'Comitê Estratégico de Tecnologia da Informação', comiteSigla: 'CETI', tecnica: 'Subcomitê de Governança Corporativa de Tecnologia da Informação', tecnicaSigla: 'SGCTI', autoridade: 'Procurador-Geral do Trabalho', ato: 'Portaria PGT', proc: 'PGEA', rf: 'Relatório de Avaliação Final', unidadeEmissora: 'Secretaria de Tecnologia da Informação e Comunicação', cidade: 'Brasília'};
const P = () => { const c = cfg().perfil || {}, o = {...PERFIL_DEF}; for (const k in o) if (String(c[k] ?? '').trim()) o[k] = String(c[k]).trim(); if (c.tecnica !== undefined) { o.tecnica = String(c.tecnica || '').trim(); o.tecnicaSigla = String(c.tecnicaSigla || '').trim(); } return o; };
function inst(h) {
  const p = P(), com = p.comiteSigla || '';
  h = String(h ?? '').replace(/Relat[óo]rio de [Rr]esultados( \(RR-PDTIC\))?/g, p.rf).replace(/RR-PDTIC/g, p.rf);
  if (com) h = h.replace(/(?<![A-Za-zÀ-ÿ])Comitê(?![A-Za-zÀ-ÿ])(?! (de |do |da |Estratégico|Gestor|Nacional))/g, com);
  if (p.proc !== 'SEI') h = h.replace(/ no SEI\b/g, ' no ' + p.proc).replace(/ · SEI /g, ' · ' + p.proc + ' ').replace(/<th>SEI<\/th>/g, `<th>${p.proc}</th>`).replace(/data-l="SEI"/g, `data-l="${p.proc}"`).replace(/\bSEI (\d)/g, p.proc + ' $1');
  if (p.sigla !== 'PDTIC') h = h.replace(/\bPDTIC\b/g, p.sigla);
  return h;
}
const unids = () => (cfg().unidades || []).filter(Boolean);
const unOpts = (first, cur) => { const o = {'': first}; unids().forEach(u => o[u] = u); if (cur && !(cur in o)) o[cur] = cur; return o; };
const anos = () => { const a = +String(cfg().inicio || '').slice(0, 4) || new Date().getFullYear() + 1; const b = +String(cfg().fim || '').slice(0, 4) || a + 2; const r = []; for (let y = a; y <= Math.min(b, a + 5); y++) r.push(String(y)); return r; };
const locked = () => ['aprovado', 'aprovado_ressalvas'].includes((S.d.g2 || {}).status);
const ro = () => !S.canWrite;
const dis = x => (ro() || x) ? ' disabled' : '';
// armazenamento: banco compartilhado ou memória local
const Q = new Map();
function enq(path, fn) { const p = (Q.get(path) || Promise.resolve()).then(fn, fn).catch(fail); Q.set(path, p); return p; }
function deepMerge(a, b) { const o = {...a}; for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === 'object' && !Array.isArray(v) && a && typeof a[k] === 'object' && !Array.isArray(a[k]) ? deepMerge(a[k], v) : v; return o; }
function put(col, id, data) { data = {...data, upd: now()}; if (!db) { S.c[col].set(id, data); locMarca(col + '/' + id); UI.schedule(); return Promise.resolve(); } return enq(col + '/' + id, () => db.collection(col).doc(id).set(data)); }
function upd(col, id, patch) { patch = {...patch, upd: now()}; if (!db) { S.c[col].set(id, {...(S.c[col].get(id) || {}), ...patch}); locMarca(col + '/' + id); UI.schedule(); return Promise.resolve(); } return enq(col + '/' + id, () => db.collection(col).doc(id).update(patch)); }
function del(col, id) { if (!db) { S.c[col].delete(id); locMarca(col + '/' + id); UI.schedule(); return Promise.resolve(); } return enq(col + '/' + id, () => db.collection(col).doc(id).delete()); }
function putD(k, data) { data = {...data, upd: now()}; if (!db) { S.d[k] = data; locMarca('@' + k); UI.schedule(); return Promise.resolve(); } return enq(DOCS[k], () => db.doc(DOCS[k]).set(data)); }
function updD(k, patch) { patch = {...patch, upd: now()}; if (!db) { S.d[k] = deepMerge(S.d[k] || {}, patch); locMarca('@' + k); UI.schedule(); return Promise.resolve(); } const ref = db.doc(DOCS[k]); return enq(DOCS[k], () => S.d[k] ? ref.update(patch) : ref.set(patch)); }
function fail(e) { console.error(e); const c = e && e.code; obs(['conflito', 'permission-denied', 'pedido'].includes(c) ? 'recusa' : 'erro', (e && e.message) || String(c || e), {codigo: c || ''}); if (c === 'quota_exceeded') UI.toast('Limite de armazenamento atingido: exclua registros antigos'); else if (c === 'resource_exhausted') UI.toast('Muitas gravações seguidas; aguarde um instante'); else if (c === 'revoked') { S.mode = 'erro'; UI.render(); } else if (e.amigavel && e.message) UI.toast(e.message); else UI.toast('Gravação recusada' + (c ? ` (${c})` : '') + ': sem permissão ou dado inválido'); }

const addDias = (d, n) => { if (!d) return ''; const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const MESES = {janeiro: 1, fevereiro: 2, marco: 3, abril: 4, maio: 5, junho: 6, julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12};
const COL_L = {coment: 'Contribuições à minuta', acpad: 'Biblioteca de ações-padrão', rpad: 'Biblioteca de riscos', avl: 'Avaliadores das necessidades', aval: 'Notas dos avaliadores', reun: 'Reuniões de governança', comp: 'Competências e lacunas', cap: 'Ações de capacitação', ind: 'Indicadores de TI', indmed: 'Apurações de indicadores', frente: 'Frentes do Diagnóstico', inic: 'Iniciativas', pnac: 'Plano de contratações', pnacv: 'Versões do plano de contratações', obj: 'Objetivos estratégicos', ant: 'PDTIC anterior', pes: 'Pessoal de TIC', con: 'Contratos', ati: 'Sistemas e ativos', swot: 'SWOT', camp: 'Plano de levantamento', nec: 'Necessidades', base: 'Linhas de base do G2', pri: 'Priorização', meta: 'Metas', acao: 'Ações', pplan: 'Plano de pessoal', risco: 'Riscos', fcs: 'Fatores críticos', base3: 'Linhas de base do G3', equipe: 'Equipe de elaboração', docref: 'Documentos de referência', princ: 'Princípios e diretrizes', crono: 'Cronograma', base1: 'Linhas de base do G1', exec: 'Execução', medicao: 'Medições de metas', relat: 'Relatórios de acompanhamento', revisao: 'Revisões', quest: 'Questionário', resp: 'Respostas das unidades', cfg: 'Configuração e documentos do ciclo', gate: 'Gates e publicação', ref: 'Referencial de TIC', usuarios: 'Usuários e acesso'};
function parseCSV(text) { const first = text.split('\n')[0], nT = (first.match(/\t/g) || []).length, nS = (first.match(/;/g) || []).length, nC = (first.match(/,/g) || []).length, sep = nT > nS && nT > nC ? '\t' : nS >= nC ? ';' : ','; const rows = []; let row = [], f = '', q = false; for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === sep) { row.push(f); f = ''; } else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (c !== '\r' && c !== '﻿') f += c; } if (f || row.length) { row.push(f); rows.push(row); } return rows.filter(r => r.some(x => x.trim())); }
// --- iniciativas e plano de contratações
function guessCols(head, spec) { const h = head.map(norm), used = new Set(), m = {}; for (const [k, syn] of spec) { const i = h.findIndex((x, j) => !used.has(j) && x && syn.some(s2 => x === s2 || (s2.length > 2 && x.includes(s2)))); if (i >= 0) { m[k] = i; used.add(i); } } return m; }
function tabela(rows) { rows = (rows || []).map(r => r.map(x => String(x ?? '').trim())).filter(r => r.some(Boolean)); const hi = rows.findIndex(r => r.filter(Boolean).length >= 2); return hi < 0 ? null : {head: rows[hi], body: rows.slice(hi + 1, hi + 1001)}; }
const brNum = v => { let t = String(v ?? '').replace(/[R$\s]/g, ''); if (!t || /^-+$/.test(t)) return ''; if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (t.split('.').length > 2) t = t.replace(/\./g, ''); const n = +t; return isNaN(n) ? '' : Math.round(n * 100) / 100; };
const MESES_N = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// --- minuta da portaria de designação
const ROM = n => [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]].reduce((a, [r, v]) => { while (n >= v) { a += r; n -= v; } return a; }, '');
function extenso(n) { n = Math.round(+n); if (!(n >= 0 && n < 1000)) return String(n); const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'], D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'], C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos']; if (n === 100) return 'cem'; const c = Math.floor(n / 100), r = n % 100, p = []; if (c) p.push(C[c]); if (r) p.push(r < 20 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? ' e ' + U[r % 10] : '')); return p.join(' e ') || U[0]; }
const artN = i => i < 10 ? `Art. ${i}º` : `Art. ${i}.`;
const eList = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1];
const cicloS = () => { const p = P(), c = cfg(); return c.ciclo ? `${p.sigla} ${String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '')}` : p.sigla; };
const dataExt = d => { const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${+m[3] === 1 ? '1º' : +m[3]} de ${MESES_N[+m[2] - 1]} de ${m[1]}` : '[data]'; };
const dDif = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5);

// ===== Observabilidade =====
// A aplicação registra, sem atrapalhar o uso: erros (do navegador e gravações que falharam), recusas do servidor,
// uso das telas (uma vez por tela em cada sessão) e desempenho (carga inicial, telas e arquivos lentos). Os eventos
// vão em lotes para o adaptador de dados ('obs'); sem ele (modo local), ficam só nesta sessão. Erros repetidos na
// mesma sessão são registrados uma vez, e há um teto por sessão.
const OBS = {local: [], fila: [], vistos: new Set(), n: 0, sink: null, timer: 0, t0: Date.now(), sessao: Math.random().toString(36).slice(2, 12)};
const OBS_MAX = 300;
const obsVersao = () => { const s2 = document.querySelector('script[src*="5-controle"]'); const m = s2 && s2.getAttribute('src').match(/v=(\w+)/); return m ? m[1] : ''; };
function obs(tipo, mensagem, detalhe = {}) {
  try {
    const msg = String(mensagem || '').slice(0, 300), chave = tipo + '|' + (tipo === 'uso' ? detalhe.tela || S.view : msg);
    if (OBS.n >= OBS_MAX || (tipo !== 'desempenho' && OBS.vistos.has(chave))) return;
    OBS.vistos.add(chave); OBS.n++;
    const e = {tipo, tela: String(detalhe.tela || S.view || '').slice(0, 60), mensagem: msg, detalhe: {...detalhe, nav: navigator.userAgent.slice(0, 120)}, versao: obsVersao(), sessao: OBS.sessao, em: new Date().toISOString()};
    delete e.detalhe.tela; OBS.local.push(e); if (OBS.local.length > OBS_MAX) OBS.local.shift();
    if (OBS.sink) { OBS.fila.push(e); clearTimeout(OBS.timer); OBS.timer = setTimeout(obsEnviar, tipo === 'erro' || tipo === 'recusa' ? 1500 : 15000); }
  } catch (x) { /* a observabilidade nunca quebra a aplicação */ }
}
async function obsEnviar() {
  if (!OBS.sink || !OBS.fila.length) return;
  const L = OBS.fila.splice(0, 50).map(({em, ...e}) => ({...e, detalhe: {...e.detalhe, cliente: em}}));
  try { await OBS.sink.registrar(L); } catch (x) { /* falha ao registrar não vira outro evento */ }
  if (OBS.fila.length) OBS.timer = setTimeout(obsEnviar, 3000);
}

// ===== Modo local persistente (IndexedDB) =====
// Sem banco compartilhado, os registros ficam guardados no próprio navegador (IndexedDB, base "pdticreator"):
// sobrevivem a fechar a aba e a reiniciar o computador. Gravação em lote (250 ms depois da última alteração e ao
// sair da página); as outras abas abertas recebem as mudanças pelo BroadcastChannel. Chaves: "coleção/id" para
// registros e "@chave" para documentos (cfg, gates, referenciais). Sem IndexedDB, volta ao modo só em memória.
const LOC = {db: null, pend: new Set(), t: 0, canal: null, persist: null, ultima: ''};
function locMarca(ch) { if (!LOC.db) return; LOC.pend.add(ch); clearTimeout(LOC.t); LOC.t = setTimeout(locGrava, 250); }
function locValor(ch) { if (ch[0] === '@') return S.d[ch.slice(1)] ?? null; const i = ch.indexOf('/'), c = ch.slice(0, i), id = ch.slice(i + 1); return S.c[c] && S.c[c].has(id) ? S.c[c].get(id) : null; }
function locGrava() {
  clearTimeout(LOC.t); if (!LOC.db || !LOC.pend.size) return Promise.resolve();
  const vals = [...LOC.pend].map(ch => [ch, locValor(ch)]); LOC.pend.clear();
  return new Promise(ok => {
    const tx = LOC.db.transaction('reg', 'readwrite'), st = tx.objectStore('reg');
    for (const [ch, v] of vals) if (v == null) st.delete(ch); else st.put(JSON.parse(JSON.stringify(v)), ch);
    tx.oncomplete = () => { LOC.ultima = new Date().toISOString(); try { if (LOC.canal) LOC.canal.postMessage({tab: S.tab, vals}); } catch (e) { /* outra aba fechada */ } ok(true); };
    tx.onerror = tx.onabort = () => { const e = tx.error; for (const [ch] of vals) LOC.pend.add(ch); fail(Object.assign(new Error(e && e.name === 'QuotaExceededError' ? 'O espaço do navegador para o sistema acabou: baixe uma cópia de segurança e exclua registros antigos' : 'Não foi possível guardar no navegador: ' + ((e && e.message) || 'erro desconhecido')), {code: e && e.name === 'QuotaExceededError' ? 'quota_exceeded' : 'local', amigavel: 1})); ok(false); };
  });
}
function locAplica(vals) {
  for (const [ch, v] of vals) {
    if (ch[0] === '@') { if (ch.slice(1) in DOCS) S.d[ch.slice(1)] = v; continue; }
    const i = ch.indexOf('/'), c = ch.slice(0, i), id = ch.slice(i + 1); if (!S.c[c]) continue;
    if (v == null) S.c[c].delete(id); else S.c[c].set(id, v);
  }
}
async function locAbrir() {
  if (!window.indexedDB) return false;
  try {
    LOC.db = await new Promise((ok, er) => { const r = indexedDB.open('pdticreator', 2); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('reg')) d.createObjectStore('reg'); if (!d.objectStoreNames.contains('arq')) d.createObjectStore('arq'); }; r.onsuccess = () => ok(r.result); r.onerror = () => er(r.error); r.onblocked = () => er(new Error('base local bloqueada por outra aba')); });
    const regs = await new Promise((ok, er) => { const out = [], cur = LOC.db.transaction('reg', 'readonly').objectStore('reg').openCursor(); cur.onsuccess = () => { const c = cur.result; if (c) { out.push([c.key, c.value]); c.continue(); } else ok(out); }; cur.onerror = () => er(cur.error); });
    locAplica(regs);
    if (window.BroadcastChannel) { LOC.canal = new BroadcastChannel('pdticreator'); LOC.canal.onmessage = ev => { const m = ev.data || {}; if (m.tab === S.tab || !Array.isArray(m.vals)) return; locAplica(m.vals); UI.schedule(); }; }
    addEventListener('pagehide', () => { locGrava(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) locGrava(); });
    try { if (navigator.storage && navigator.storage.persist) LOC.persist = (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) { LOC.persist = null; }
    return true;
  } catch (e) { console.error(e); LOC.db = null; return false; }
}
// ===== Arquivos: conteúdo em partes, fora dos registros (e da trilha de auditoria) =====
// Porta: no servidor, o adaptador de dados entrega 'arquivos' (gravar, ler, remover); sem servidor, o conteúdo
// fica no armazenamento local do navegador (ou só na memória da aba).
const ARQ = {porta: null, mem: new Map()};
const ARQ_MAX = 10 * 1024 * 1024, ARQ_PARTE = 700 * 1024;
function b64DeBytes(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function bytesDeB64(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function locArq(modo, f) { return new Promise((ok, er) => { const tx = LOC.db.transaction('arq', modo), st = tx.objectStore('arq'); let out; const r = f(st); if (r) r.onsuccess = () => { out = r.result; }; tx.oncomplete = () => ok(out); tx.onerror = tx.onabort = () => { const e = tx.error; er(new Error(e && e.name === 'QuotaExceededError' ? 'O espaço do navegador para o sistema acabou' : 'Não foi possível guardar o arquivo neste navegador')); }; }); }
async function arqPartesGravar(id, partes) {
  if (ARQ.porta) return ARQ.porta.gravar(id, partes);
  if (LOC.db) return locArq('readwrite', st => { st.put(partes, id); });
  ARQ.mem.set(id, partes);
}
async function arqPartesLer(id, n) {
  if (ARQ.porta) return ARQ.porta.ler(id, n);
  const v = LOC.db ? await locArq('readonly', st => st.get(id)) : ARQ.mem.get(id);
  if (!v) throw new Error('O conteúdo do arquivo não está disponível aqui (foi enviado em outro navegador ou em outra base)');
  return v;
}
async function arqPartesRemover(id) {
  if (ARQ.porta) return ARQ.porta.remover(id);
  if (LOC.db) return locArq('readwrite', st => { st.delete(id); });
  ARQ.mem.delete(id);
}
async function shaBytes(u8) { const b = await crypto.subtle.digest('SHA-256', u8); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function locUso() { try { const e = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; return e ? {usado: e.usage || 0, cota: e.quota || 0} : null; } catch (e) { return null; } }
// forma canônica (chaves ordenadas) e SHA-256, para hashes de linhas de base e de cópias de segurança
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v ?? null);
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
