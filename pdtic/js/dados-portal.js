// PDTICreator · camada de DADOS (adaptador do portal)
// Login Google (Neon Auth) e acesso aos dados pela API PHP do portal (kovags.com/api/pdtic), que confere o login,
// aplica as regras de negócio (papéis, linhas de base dos gates) e grava no Neon com as regras de acesso do banco
// (RLS) e a trilha de auditoria. Entrega à aplicação a interface window.claude.use('db' | 'user' | 'downloads' | 'obs' | 'arquivos').
// Transição: enquanto a API PHP não estiver publicada, usa a Data API do Neon diretamente.
// Sem este adaptador, a aplicação roda em modo local.
const API_URL = window.PDTIC_API || 'https://kovags.com/api/pdtic/';
const AUTH_URL = 'https://ep-icy-art-b66fx9io.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth';
const DATA_URL = 'https://ep-icy-art-b66fx9io.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1';
const SDK = 'https://esm.sh/@neon/neon-js@0.10.2';
const H = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const gate = document.createElement('div'); gate.id = 'gate';
const show = html => { gate.innerHTML = `<div class="box">${window.PDTIC_MARCA || ''}<h1>PDTIC<b>reator</b></h1>${html}</div>`; if (!gate.isConnected) document.body.appendChild(gate); };
show('<p>Carregando…</p>');
let client;
try {
  const make = window.__PDTIC_TEST_CLIENT || (await import(SDK)).createClient;
  client = make({auth: {url: AUTH_URL}, dataApi: {url: DATA_URL}});
} catch (e) { console.error(e); show('<p class="err">Não foi possível carregar o sistema. Verifique a conexão e recarregue a página.</p>'); throw e; }
const back = location.origin + location.pathname;

// Transportes: os dois respondem {data} ou {error: {code, status, message, amigavel}}.
async function jwt() { const s = await client.auth.getSession(); return s && s.data && s.data.session && s.data.session.token; }
const viaApi = {
  nome: 'api',
  async chamar(ep, corpo, params, ms = 30000) {
    let t; try { t = await jwt(); } catch (e) { return {error: {code: 'login', message: 'Sessão expirada. Entre de novo.', amigavel: true}}; }
    const q = params ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')).toString() : '';
    let r;
    const ctl = new AbortController(), relogio = setTimeout(() => ctl.abort(), ms);
    try { r = await fetch(API_URL + ep + '.php' + q, {signal: ctl.signal, method: corpo ? 'POST' : 'GET', headers: {Authorization: 'Bearer ' + (t || ''), ...(corpo ? {'Content-Type': 'application/json'} : {})}, body: corpo ? JSON.stringify(corpo) : undefined}); }
    catch (e) { return {error: {code: ctl.signal.aborted ? 'tempo' : 'rede', message: ctl.signal.aborted ? 'O servidor demorou demais para responder.' : 'Sem comunicação com o servidor.', rede: true}}; }
    finally { clearTimeout(relogio); }
    const d = await r.json().catch(() => null);
    if (!r.ok || !d || d.ok === false) return {error: {code: d && d.erro || 'http' + r.status, status: r.status, message: d && d.mensagem || 'Erro ' + r.status, amigavel: !!(d && d.mensagem)}};
    return {data: d};
  },
  // a primeira chamada decide o transporte: espera pouco, para não segurar a entrada quando a API está com problema
  async eu() { const r = await this.chamar('eu', null, null, 6000); return r.error ? r : {data: r.data.eu}; },
  async changes(desde) { const r = await this.chamar('mudancas', null, {desde}); return r.error ? r : {data: r.data.docs}; },
  async gravar(op, path, data) { const r = await this.chamar('gravar', {op, path, ...(data === undefined ? {} : {data})}); return r.error ? r : {data: r.data.doc}; },
  async seq(k, min) { const r = await this.chamar('sequencia', {k, min}); return r.error ? r : {data: r.data.base}; },
  async usuarios() { const r = await this.chamar('usuarios'); return r.error ? r : {data: r.data.usuarios}; },
  async salvarUsuario(u) { return this.chamar('usuarios', {acao: 'salvar', usuario: u}); },
  async removerUsuario(email) { return this.chamar('usuarios', {acao: 'remover', email}); },
  async eventosRegistrar(L) { return this.chamar('eventos', {acao: 'registrar', eventos: L}); },
  async eventos(f) { const r = await this.chamar('eventos', null, {desde: f.desde, tipo: f.tipo, limite: f.limite}); return r.error ? r : {data: r.data.eventos}; },
  async arqGravar(id, parte, conteudo) { return this.chamar('arquivos', {acao: 'gravar', id, parte, conteudo}, null, 120000); },
  async arqLer(id, parte) { const r = await this.chamar('arquivos', null, {id, parte}, 120000); return r.error ? r : {data: r.data.conteudo}; },
  async arqRemover(id) { return this.chamar('arquivos', {acao: 'remover', id}); },
  async eventosLimpar(dias) { const r = await this.chamar('eventos', {acao: 'limpar', dias}); return r.error ? r : {data: r.data.apagados}; },
  async auditoria(f) { const r = await this.chamar('auditoria', null, {desde: f.desde, ate: f.ate, email: f.email && f.email.trim(), col: f.col, acao: f.acao, path: f.path, antesDe: f.antesDe, limite: f.limite}); return r.error ? r : {data: r.data.registros}; }
};
const viaDataApi = {
  nome: 'data-api',
  eu: () => client.rpc('pdtic_eu'),
  changes: desde => client.rpc('pdtic_changes', {p_desde: desde}),
  gravar: (op, path, d) => op === 'set' ? client.rpc('pdtic_set', {p_path: path, p_data: d}) : op === 'update' ? client.rpc('pdtic_update', {p_path: path, p_patch: d}) : client.rpc('pdtic_delete', {p_path: path}),
  seq: (k, min) => client.rpc('pdtic_seq', {p_k: k, p_min: min}),
  usuarios: () => client.from('usuarios').select('email,nome,papel,unidade,ativo').order('email'),
  salvarUsuario: u => client.from('usuarios').upsert({...u, atualizado: new Date().toISOString()}, {onConflict: 'email'}),
  removerUsuario: email => client.from('usuarios').delete().eq('email', email),
  eventosRegistrar: L => client.from('eventos').insert(L.map(e => ({tipo: e.tipo, tela: e.tela, mensagem: e.mensagem, detalhe: e.detalhe, versao: e.versao, sessao: e.sessao}))),
  eventos(f) { let q = client.from('eventos').select('id,em,email,papel,tipo,tela,mensagem,detalhe,versao,sessao').order('id', {ascending: false}).limit(Math.min(+f.limite || 2000, 5000)); if (f.desde) q = q.gte('em', new Date(f.desde + 'T00:00:00').toISOString()); if (f.tipo) q = q.eq('tipo', f.tipo); return q; },
  eventosLimpar: dias => client.rpc('pdtic_eventos_limpar', {p_dias: dias}),
  arqGravar: (id, parte, conteudo) => client.from('arquivos').upsert({id, parte, conteudo}, {onConflict: 'id,parte'}),
  async arqLer(id, parte) { const r = await client.from('arquivos').select('conteudo').eq('id', id).eq('parte', parte).maybeSingle(); return r.error ? r : r.data ? {data: r.data.conteudo} : {error: {message: 'Parte do arquivo não encontrada'}}; },
  arqRemover: id => client.from('arquivos').delete().eq('id', id),
  auditoria(f) {
    let q = client.from('auditoria').select('id,em,email,papel,col,path,acao,versao,campos,antes,depois').order('id', {ascending: false}).limit(Math.min(+f.limite || 200, 1000));
    if (f.desde) q = q.gte('em', new Date(f.desde + 'T00:00:00').toISOString());
    if (f.ate) q = q.lte('em', new Date(f.ate + 'T23:59:59.999').toISOString());
    if (f.email) q = q.ilike('email', '%' + f.email.trim() + '%');
    if (f.col) q = q.eq('col', f.col);
    if (f.acao) q = q.eq('acao', f.acao);
    if (f.path) q = q.eq('path', f.path);
    if (f.antesDe) q = q.lt('id', f.antesDe);
    return q;
  }
};
let via = viaApi;
async function entrar(provider = 'google') { show(`<p>Abrindo o login ${provider === 'microsoft' ? 'da conta institucional (Microsoft)' : 'do Google'}…</p>`); try { await client.auth.signIn.social({provider, callbackURL: back}); } catch (e) { console.error(e); login('Não foi possível iniciar o login.'); } }
async function sair() { try { await client.auth.signOut(); } catch (e) { } location.replace(back); }
function login(msg) {
  show(`<p>Sistema de apoio à elaboração e ao acompanhamento do PDTIC, conforme o Guia de PDTIC do SISP.</p>${msg ? `<p class="err">${H(msg)}</p>` : ''}<button class="gbtn" id="g-in"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Entrar com Google</button>${window.PDTIC_LOGIN_MICROSOFT ? `<button class="gbtn" id="g-ms"><svg width="18" height="18" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#F25022"/><rect x="11" y="1" width="9" height="9" fill="#7FBA00"/><rect x="1" y="11" width="9" height="9" fill="#00A4EF"/><rect x="11" y="11" width="9" height="9" fill="#FFB900"/></svg>Entrar com a conta institucional (Microsoft)</button>` : ''}`);
  gate.querySelector('#g-in').onclick = () => entrar('google');
  const ms = gate.querySelector('#g-ms'); if (ms) ms.onclick = () => entrar('microsoft');
}
const sess = await client.auth.getSession().catch(e => ({error: e}));
if (!sess || !sess.data || !sess.data.session) { login(new URLSearchParams(location.search).get('error') ? 'O login não foi concluído. Tente de novo.' : ''); }
else {
  let r; try { r = await viaApi.eu(); } catch (e) { r = {error: e}; }
  // transição: API PHP ainda não publicada (sem resposta ou 404) ou com falha do servidor (5xx) → Data API
  if (r.error && (r.error.rede || r.error.status === 404 || r.error.code === 'http404' || r.error.status >= 500) && !window.PDTIC_SO_API) {
    console.warn('API PHP indisponível; usando a Data API', r.error);
    via = viaDataApi; try { r = await via.eu(); } catch (e) { r = {error: e}; }
  }
  // conta sem papel: no transporte direto, pede ao banco o acesso automático do ponto focal (a API PHP já faz isso)
  if (via === viaDataApi && r && r.data && !r.data.papel && r.data.email) { try { const a = await client.rpc('pdtic_autorizar_pela_unidade'); if (a && a.data) r = await via.eu(); } catch (e) { console.warn(e); } }
  const eu = r && r.data;
  if (r.error) {
    const det = [r.error.code, r.error.status, r.error.message].filter(Boolean).join(' · ');
    console.error('pdtic_eu', r.error);
    show(`<p>Você entrou como <b>${H((sess.data.user && sess.data.user.email) || '')}</b>, mas não foi possível consultar o seu acesso agora.</p><p class="err">${H(det || 'erro de comunicação')}</p><button class="gbtn" id="g-rt">Tentar de novo</button> <button class="gbtn" id="g-out">Sair</button>`);
    gate.querySelector('#g-rt').onclick = () => location.reload(); gate.querySelector('#g-out').onclick = sair;
  } else if (!eu || !eu.papel) {
    const email = (eu && eu.email) || (sess.data.user && sess.data.user.email) || '';
    show(`<p>${email ? `A conta <b>${H(email)}</b> ainda não tem acesso.` : 'Sua conta ainda não tem acesso.'} Peça ao administrador do sistema que autorize este e-mail.</p><button class="gbtn" id="g-out">Entrar com outra conta</button>`);
    gate.querySelector('#g-out').onclick = sair;
  } else {
    window.__pdticReady(buildCaps(eu));
    // registro de acessos do portal kovags: quem entrou (e-mail do login conferido pelo Neon Auth)
    try { if (window.registrar) window.registrar('entrou no PDTICreator', {usuario: eu.email || (sess.data.user && sess.data.user.email) || ''}); } catch (e) { /* o registro nunca atrapalha */ }
    gate.remove();
  }
}

function buildCaps(eu) {
  const store = new Map(), subs = new Set();
  let since = null, loaded = false, timer = 0, failing = 0;
  const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (a, b) => { if (!isObj(a) || !isObj(b)) return clone(b); const o = clone(a); for (const k of Object.keys(b)) o[k] = isObj(o[k]) && isObj(b[k]) ? merge(o[k], b[k]) : clone(b[k]); return o; };
  const colOf = p => p.split('/')[0];
  const err = e => { const c = e && (e.code || (e.error && e.error.code)); return {code: c === '42501' || c === 'PGRST301' || c === 'acesso' ? 'permission-denied' : (c || 'erro'), message: e && e.message, amigavel: !!(e && e.amigavel)}; };
  function emit(paths) {
    const cols = new Set([...paths].map(colOf));
    for (const s of subs) if (s.col ? cols.has(s.key) : paths.has(s.key)) fire(s);
  }
  function fire(s) {
    if (s.col) { const pre = s.key + '/'; s.cb({docs: [...store].filter(([p, v]) => p.startsWith(pre) && !v.apagado).map(([p, v]) => ({id: p.slice(pre.length), data: () => clone(v.data)})), metadata: {fromCache: false}}); }
    else { const v = store.get(s.key); s.cb({exists: !!v && !v.apagado, data: () => v && !v.apagado ? clone(v.data) : undefined, metadata: {fromCache: false}}); }
  }
  function apply(rows) {
    const ch = new Set();
    for (const r of rows || []) {
      const cur = store.get(r.path);
      if (!cur || r.versao > cur.versao) { store.set(r.path, {data: r.data || {}, versao: r.versao, apagado: !!r.apagado}); ch.add(r.path); }
      if (!since || r.atualizado > since) since = r.atualizado;
    }
    return ch;
  }
  async function poll() {
    clearTimeout(timer);
    const desde = since ? new Date(new Date(since).getTime() - 5000).toISOString() : null;
    const r = await via.changes(desde);
    if (r.error) { failing++; if (failing === 3) for (const s of subs) s.err && s.err(err(r.error)); }
    else { failing = 0; const ch = apply(r.data); if (!loaded) { loaded = true; for (const s of subs) fire(s); } else if (ch.size) emit(ch); }
    timer = setTimeout(poll, document.hidden ? 20000 : 3000);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  let soon = 0; const pollSoon = () => { clearTimeout(soon); soon = setTimeout(poll, 400); };
  async function write(path, local, call) {
    const prev = store.get(path), cur = prev || {data: {}, versao: 0, apagado: true};
    store.set(path, {...local(cur), versao: cur.versao + 0.5}); emit(new Set([path]));
    const r = await call();
    if (r.error) { if (prev) store.set(path, prev); else store.delete(path); emit(new Set([path])); throw err(r.error); }
    if (r.data && r.data.path) { const ch = apply([r.data]); if (ch.size) emit(ch); }
    pollSoon();
  }
  const ref = path => ({
    onSnapshot(cb, e) { const s = {col: false, key: path, cb, err: e}; subs.add(s); if (loaded) setTimeout(() => fire(s)); return () => subs.delete(s); },
    async get() { const v = store.get(path); return {exists: !!v && !v.apagado, data: () => v && clone(v.data)}; },
    set(d) { return write(path, () => ({data: clone(d), apagado: false}), () => via.gravar('set', path, d)); },
    update(d) { return write(path, c => ({data: c.apagado ? clone(d) : merge(c.data, d), apagado: false}), () => via.gravar('update', path, d)); },
    delete() { return write(path, c => ({data: {}, apagado: true}), () => via.gravar('delete', path)); },
    async acquire() { return {acquired: true}; }
  });
  const db = {
    collection: c => ({doc: id => ref(c + '/' + id), onSnapshot(cb, e) { const s = {col: true, key: c, cb, err: e}; subs.add(s); if (loaded) setTimeout(() => fire(s)); return () => subs.delete(s); }}),
    doc: ref,
    async seq(k, min) { const r = await via.seq(k, min); if (r.error) throw err(r.error); pollSoon(); return +r.data; }
  };
  poll();
  const papel = eu.papel;
  window.PDTIC_ADMIN = {
    eu, sair,
    async list() { const r = await via.usuarios(); if (r.error) throw err(r.error); return r.data; },
    async upsert(u) { const r = await via.salvarUsuario(u); if (r.error) throw err(r.error); },
    async remove(email) { const r = await via.removerUsuario(email); if (r.error) throw err(r.error); },
    async audit(f = {}) { const r = await via.auditoria(f); if (r.error) throw err(r.error); return r.data; },
    async eventos(f = {}) { const r = await via.eventos(f); if (r.error) throw err(r.error); return r.data; },
    async limparEventos(dias) { const r = await via.eventosLimpar(dias); if (r.error) throw err(r.error); return +r.data || 0; },
    via: () => via.nome
  };
  return {
    db,
    arquivos: {
      async gravar(id, partes) { for (let i = 0; i < partes.length; i++) { const r = await via.arqGravar(id, i, partes[i]); if (r && r.error) throw err(r.error); } },
      async ler(id, n) { const out = []; for (let i = 0; i < n; i++) { const r = await via.arqLer(id, i); if (r.error) throw err(r.error); out.push(r.data); } return out; },
      async remover(id) { const r = await via.arqRemover(id); if (r && r.error) throw err(r.error); }
    },
    obs: {async registrar(L) { const r = await via.eventosRegistrar(L); if (r && r.error) throw err(r.error); }},
    user: {id: async () => eu.email, can: async p => p === 'data.write' ? papel === 'admin' || papel === 'editor' || papel === 'demandante' : false, canEdit: async () => papel === 'admin'},
    downloads: {async save({filename, data}) { const t = /\.json$/.test(filename) ? 'application/json' : /\.csv$/.test(filename) ? 'text/csv' : /\.docx$/.test(filename) ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'text/html'; const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], {type: t + ';charset=utf-8'})); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }},
    sample: null
  };
}
