// PDTICreator · camada 5: CONTROLE
// Ações da interface (ACT/PACT e CH/PCH), renderização, roteamento, eventos do navegador e inicialização.
// É a única camada que liga tela, regras, documentos e persistência.

// Ações do Planejamento
const PACT = {}, PCH = {};
const setPri = (id, patch) => S.c.pri.has(id) ? upd('pri', id, patch) : put('pri', id, patch);
PCH.pri = (el, v) => { const k = el.dataset.k; if (k === 'aj') v = el.value === '' ? '' : Math.max(-20, Math.min(20, Math.round(+el.value) || 0)); if (k === 'just') v = cut(v, 400); return setPri(el.dataset.id, {[k]: v}); };
PCH.sec = (el, v) => updD('minuta', {['s_' + el.dataset.s]: cut(v, 8000), ['ia_' + el.dataset.s]: false});
PCH.metaNec = (el, v) => { const m = S.c.meta.get(el.dataset.id); if (v && m && !(m.necs || []).includes(v)) return upd('meta', el.dataset.id, {necs: [...(m.necs || []), v]}); };
PACT.priSug = async () => { const {L} = ranking(); let n = 0; for (const x of L) if (!x.p.dec) { await setPri(x.n.id, {dec: x.sug}); if (++n % 15 === 0) await sleep(300); } toast(n ? `${n} decisões sugeridas aplicadas; justifique as adiadas` : 'Todas as necessidades já têm decisão'); };
PACT.addMeta = b => { const n = b.dataset.nec && S.c.nec.get(b.dataset.nec); return criarMeta(n ? {necs: [b.dataset.nec], descricao: n.titulo} : {}); };
PACT.addAcao = async b => { const id = await criarAcao(b.dataset.meta, {}); S.focus = {id: `f-acao-${id}-descricao`, t: Date.now()}; schedule(); };
PACT.metaNecDel = b => { const m = S.c.meta.get(b.dataset.id); if (m) return upd('meta', b.dataset.id, {necs: (m.necs || []).filter(x => x !== b.dataset.n)}); };
PACT.delMeta = async b => {
  const id = b.dataset.id, m = S.c.meta.get(id); if (!m) return;
  const A = all('acao').filter(a => a.meta === id);
  for (const a of A) await del('acao', a.id);
  await del('meta', id);
  toast(`${m.codigo} excluída com ${A.length} ${A.length === 1 ? 'ação' : 'ações'}`, async () => { await put('meta', id, {...m}); for (const a of A) { const {id: aid, ...ad} = a; await put('acao', aid, ad); } });
};
PACT.aiMeta = async () => {
  const c = cfg(), L = atender().filter(n => !metasDe(n.id).length).slice(0, 8); if (!L.length) return;
  S.busy.meta = true; render();
  try {
    const v = await perguntarIA('meta', P_META, JSON.stringify({vigencia: {inicio: c.inicio || '', fim: c.fim || ''}, necessidades: L.map(n => ({id: n.id, codigo: n.codigo, titulo: n.titulo, descricao: n.descricao || '', tipo: n.tipo || ''}))}), {ids: new Set(L.map(n => n.id)), inicio: c.inicio || '', fim: c.fim || ''}, {titulo: 'Sugerir metas e ações'});
    const ok = new Set(L.map(n => n.id)), dOk = x => /^\d{4}-\d{2}-\d{2}$/.test(String(x || '')) ? x : '';
    S.aiMeta = (v.propostas || []).filter(p => p && ok.has(p.id) && p.meta).slice(0, 8).map(p => ({id: p.id, meta: {descricao: cut(p.meta.descricao, 300), indicador: cut(p.meta.indicador, 200), alvo: cut(p.meta.alvo, 100), prazo: dOk(p.meta.prazo)}, acoes: (p.acoes || []).filter(a => a && a.descricao).slice(0, 3).map(a => ({descricao: cut(a.descricao, 300), tipo: TIPO_ACAO[a.tipo] ? a.tipo : 'outra', horas: Math.max(0, Math.round(+a.horas || 0)) || ''}))}));
  } catch (e) { aiErr(e); } finally { S.busy.meta = false; render(); }
};
PACT.aiMetaOk = async b => { const p = S.aiMeta && S.aiMeta[+b.dataset.i]; if (!p || p.ok) return; p.ok = true; const [id, cod] = await criarMeta({...p.meta, necs: [p.id]}); for (const [i, a] of p.acoes.entries()) await criarAcao(id, {...a}, i + 1, cod); toast(`${cod} criada; complete responsável e prazos das ações`); };
PACT.aiMetaX = () => { S.aiMeta = null; render(); };
PACT.fcsAdd = b => put('fcs', nid(), {fator: b.dataset.t, garantia: '', resp: ''});
PACT.riscoSwot = b => { const s = S.c.swot.get(b.dataset.id); if (s) return put('risco', nid(), {descricao: (s.q === 'ameaca' ? 'Ameaça: ' : 'Fraqueza: ') + s.texto, swot: b.dataset.id, acao: '', prob: '3', imp: '3', resposta: '', plano: '', resp: ''}); };
PACT.secModelo = b => updD('minuta', {['s_' + b.dataset.s]: defTxt(b.dataset.s), ['ia_' + b.dataset.s]: false});
PACT.secRev = b => updD('minuta', {['ia_' + b.dataset.s]: false});
PACT.secIA = async b => {
  const s = b.dataset.s, sec = SECS.find(x => x[0] === s); if (!sec) return;
  S.busy['s_' + s] = true; render();
  try {
    const c = cfg(), r = await perguntarIA('sec', P_SEC, JSON.stringify({secao: sec[1], orgao: c.orgao || '', ciclo: c.ciclo || '', vigencia: [c.inicio || '', c.fim || ''], unidades: unids(), missaoTIC: (S.d.tic || {}).missao || '', necessidadesAtendidas: atender().slice(0, 30).map(n => n.titulo), metas: metas().slice(0, 20).map(m => m.descricao), totalNecessidades: ativas().length, textoAtual: minuta()['s_' + s] || ''}), {}, {titulo: 'Redigir a seção ' + sec[1]});
    const t = cut(String(r || '').replace(/[#*_`>]/g, '').replace(/\u2014/g, '–'), 6000);
    if (!t) throw {code: 'vazio'};
    await updD('minuta', {['s_' + s]: t, ['ia_' + s]: true});
    toast('Rascunho da IA inserido; revise e marque como revisado');
  } catch (e) { aiErr(e); } finally { S.busy['s_' + s] = false; render(); }
};
PACT.minPrev = () => { S.prev = !S.prev; render(); };
PACT.minDl = () => save(lockP() ? 'pdtic.html' : 'pdtic-minuta.html', minutaHTML());
PACT.minCp = () => copyText(minutaHTML());
PACT.deliberar3 = async b => {
  const dec = $('#d3-dec').value, data = $('#d3-data').value || today(), sei = $('#d3-sei').value.trim(), res = $('#d3-res').value.trim(), g3 = S.d.g3 || {};
  const hist = [...(g3.hist || []), {em: now(), acao: DEC[dec], motivo: res}];
  if (dec === 'devolvido') { await putD('g3', {...g3, status: 'devolvido', data, sei, ressalvas: res, hist}); toast('Devolução registrada'); return; }
  if (checks3().some(c => c.sev === 'b' && c.n)) { toast('Resolva os bloqueios do verificador antes de aprovar'); return; }
  b.disabled = true;
  const {L} = ranking(), mn = minuta(), w = prior(), ys = anos();
  const snap = {orgao: cfg().orgao || '', ciclo: cfg().ciclo || '', g2: (S.d.g2 || {}).hash || '', criterios: {wg: +w.wg || 0, wa: +w.wa || 0, wc: +w.wc || 0, we: +w.we || 0},
    priorizacao: L.map(x => ({codigo: x.n.codigo, pontos: x.s, decisao: x.p.dec || '', justificativa: x.p.just || '', obrigatoria: !!x.p.obrig})),
    metas: metas().map(m => ({codigo: m.codigo, descricao: m.descricao || '', indicador: m.indicador || '', alvo: m.alvo || '', prazo: m.prazo || '', necessidades: (m.necs || []).map(id => (S.c.nec.get(id) || {}).codigo).filter(Boolean)})),
    acoes: acoes().map(a => { const o = {codigo: a.codigo, meta: (S.c.meta.get(a.meta) || {}).codigo || '', descricao: a.descricao || '', tipo: a.tipo || '', resp: a.resp || '', inicio: a.inicio || '', fim: a.fim || '', horas: +a.horas || 0, pca: a.pca || ''}; ys.forEach(y => { o['c_' + y] = +a['c_' + y] || 0; o['i_' + y] = +a['i_' + y] || 0; }); return o; }),
    pessoal: all('pplan').map(p => ({perfil: p.perfil || '', qtd: +p.qtd || 0, forma: p.forma || '', ano: p.ano || '', custo: +p.custo || 0})),
    riscos: all('risco').map(r => ({descricao: r.descricao || '', prob: +r.prob || 0, imp: +r.imp || 0, resposta: r.resposta || '', plano: r.plano || '', resp: r.resp || ''})),
    fatores: all('fcs').map(f => ({fator: f.fator || '', garantia: f.garantia || '', resp: f.resp || ''})),
    iniciativas: modoI() ? inics().map(i => ({codigo: i.codigo, titulo: i.titulo || '', responsavel: i.resp || '', gerente: i.gerente || '', rgt: i.rgt || '', necessidades: inicNecs(i).map(n => n.codigo)})) : [],
    contratacoes: all('pnac').sort(byCode).map(p => ({codigo: p.codigo || '', contrato: p.contrato || '', descricao: p.descricao || '', rgt: p.rgt || '', segmento: p.segmento || '', ano: p.ano || '', custeio: +p.custeio || 0, investimento: +p.invest || 0, vinculo: ((S.c.inic.get(p.inic) || S.c.acao.get(p.acao) || {}).codigo) || ''})),
    textos: Object.fromEntries(SECS.filter(s => s[3] === 'txt').map(s => [s[0], mn['s_' + s[0]] || '']))};
  const json = canon(JSON.parse(JSON.stringify(snap))), hash = await sha(json), versao = Math.max(0, ...all('base3').map(x => +x.versao || 0)) + 1;
  const bid = nid(); await put('base3', bid, {versao, data, decisao: dec, sei, ressalvas: res, metas: snap.metas.length, acoes: snap.acoes.length, hash, snapshot: json.length > 200000 ? null : snap});
  // o servidor pode recusar (bloqueio do verificador, linha de base): a mensagem dele já apareceu
  if (db && !S.c.base3.has(bid)) { b.disabled = false; return; }
  await putD('g3', {status: dec, data, sei, ressalvas: res, versao, hash, hist});
  if (db && !['aprovado', 'aprovado_ressalvas'].includes((S.d.g3 || {}).status)) { b.disabled = false; return; }
  toast(`Linha de base do planejamento v${versao} registrada`);
};
PACT.reabrir3 = async () => { const m = $('#reab3').value.trim(); if (!m) { toast('Informe o motivo da reabertura'); return; } const g3 = S.d.g3 || {}; await putD('g3', {...g3, status: 'reaberto', hist: [...(g3.hist || []), {em: now(), acao: 'Reaberta para alteração', motivo: m}]}); };
PACT.publicar = async () => {
  const v = id => (($('#' + id) || {}).value || '').trim(), link = v('pb-link');
  if (!v('pb-num')) { toast('Informe o número do ato'); return; }
  if (link && !/^https:\/\//i.test(link)) { toast('O endereço precisa começar com https://'); return; }
  const g3 = S.d.g3 || {}, old = S.d.pub || {}, hist = old.data ? [...(old.hist || []), {ato: old.ato || '', numero: old.numero || '', data: old.data, revisao: old.revisao || 0, hash: old.hash || ''}] : (old.hist || []);
  await putD('pub', {revisao: old.data ? (+old.revisao || 0) + 1 : 0, hist, emRevisao: false, ato: cut(v('pb-ato'), 60) || 'Portaria', numero: cut(v('pb-num'), 40), data: v('pb-data') || today(), autoridade: cut(v('pb-aut'), 120), sei: cut(v('pb-sei'), 40), link: cut(link, 500), versao: g3.versao || '', hash: g3.hash || '', em: now()});
  toast('Publicação registrada');
};
PACT.docAdd = b => put('docref', nid(), {titulo: b.dataset.t, tipo: b.dataset.k, uso: '', link: ''});
PACT.princEfgd = async () => { const P = all('princ'); for (const t of EFGD_P) if (!P.some(p => norm(p.texto) === norm(t))) await put('princ', nid(), {texto: t, tipo: 'principio', fonte: 'EFGD 2024 a 2027'}); };
PACT.cronoPad = async () => {
  const c = cfg(), pt = S.d.pt || {}, D = s => new Date(s + 'T12:00:00'), F = d => d.toISOString().slice(0, 10), add = (d, n) => new Date(d.getTime() + n * 864e5);
  const fim = pt.fimEl ? D(pt.fimEl) : c.inicio ? add(D(c.inicio), -7) : add(new Date(), 120), ini = pt.inicioEl ? D(pt.inicioEl) : add(fim, -120);
  if (fim <= ini) { toast('O fim da elaboração precisa ser depois do início'); return; }
  const T = Math.round((fim - ini) / 864e5), p = x => add(ini, Math.round(T * x));
  const R = [['Preparação (1.1 a 1.7)', '', ini, p(0.17)], ['Aprovação do plano de trabalho', 'G1', p(0.19), p(0.19)], ['Diagnóstico (2.1 a 2.13)', '', p(0.2), p(0.6)], ['Aprovação do inventário de necessidades', 'G2', p(0.62), p(0.62)], ['Planejamento (3.1 a 3.8)', '', p(0.63), p(0.9)], ['Aprovação da minuta', 'G3', p(0.93), p(0.93)], ['Publicação do PDTIC', 'pub', fim, fim]];
  for (const [etapa, marco, a, b] of R) await put('crono', nid(), {etapa, marco, inicio: F(a), fim: F(b), resp: ''});
  if (!pt.inicioEl || !pt.fimEl) await updD('pt', {inicioEl: F(ini), fimEl: F(fim)});
  toast('Cronograma padrão criado; ajuste datas e responsáveis');
};
PACT.ptDl = () => save('pt-pdtic.html', ptHTML());
PACT.ptCp = () => copyText(ptHTML());
PACT.deliberar1 = async b => {
  const dec = $('#d1-dec').value, data = $('#d1-data').value || today(), sei = $('#d1-sei').value.trim(), res = $('#d1-res').value.trim(), g1 = S.d.g1 || {};
  const hist = [...(g1.hist || []), {em: now(), acao: DEC[dec], motivo: res}];
  if (dec === 'devolvido') { await putD('g1', {...g1, status: 'devolvido', data, sei, ressalvas: res, hist}); toast('Devolução registrada'); return; }
  if (checks1().some(c => c.sev === 'b' && c.n)) { toast('Resolva os bloqueios do verificador antes de aprovar'); return; }
  b.disabled = true;
  const c = cfg(), pt = S.d.pt || {};
  const snap = {orgao: c.orgao || '', ciclo: c.ciclo || '', inicio: c.inicio || '', fim: c.fim || '', unidades: unids(), escopo: c.escopo || '', plano: {objetivo: pt.objetivo || '', premissas: pt.premissas || '', restricoes: pt.restricoes || '', comunicacao: pt.comunicacao || '', atoEquipe: pt.atoEquipe || '', inicioEl: pt.inicioEl || '', fimEl: pt.fimEl || ''},
    equipe: all('equipe').map(e => ({nome: e.nome || '', papel: e.papel || '', unidade: e.unidade || ''})), metodologia: minuta().s_metod || '', documentos: all('docref').map(x => ({titulo: x.titulo || '', tipo: x.tipo || ''})),
    estrategias: objs().filter(o => o.origem !== 'TIC').map(o => ({codigo: o.codigo || '', descricao: o.descricao || '', origem: o.origem || ''})), principios: all('princ').map(p => ({texto: p.texto || '', tipo: p.tipo || ''})),
    cronograma: all('crono').map(x => ({etapa: x.etapa || '', marco: x.marco || '', inicio: x.inicio || '', fim: x.fim || ''}))};
  const json = canon(JSON.parse(JSON.stringify(snap))), hash = await sha(json), versao = Math.max(0, ...all('base1').map(x => +x.versao || 0)) + 1;
  const bid = nid(); await put('base1', bid, {versao, data, decisao: dec, sei, ressalvas: res, hash, snapshot: json.length > 200000 ? null : snap});
  // o servidor pode recusar (bloqueio do verificador, linha de base): a mensagem dele já apareceu
  if (db && !S.c.base1.has(bid)) { b.disabled = false; return; }
  await putD('g1', {status: dec, data, sei, ressalvas: res, versao, hash, hist});
  if (db && !['aprovado', 'aprovado_ressalvas'].includes((S.d.g1 || {}).status)) { b.disabled = false; return; }
  toast(`Linha de base da Preparação v${versao} registrada`);
};
PACT.reabrir1 = async () => { const m = $('#reab1').value.trim(); if (!m) { toast('Informe o motivo da reabertura'); return; } const g1 = S.d.g1 || {}; await putD('g1', {...g1, status: 'reaberto', hist: [...(g1.hist || []), {em: now(), acao: 'Reaberto para alteração', motivo: m}]}); };
const setExec = (id, patch) => S.c.exec.has(id) ? upd('exec', id, patch) : put('exec', id, patch);
PCH.exec = (el, v) => { const k = el.dataset.k; if (k === 'pct') v = el.value === '' ? '' : Math.max(0, Math.min(100, Math.round(+el.value) || 0)); if (k === 'obs') v = cut(v, 400); const patch = {[k]: v}; if (k === 'status' && v === 'concluida') { patch.pct = 100; if (!exOf(el.dataset.id).fimReal) patch.fimReal = today(); } if (k === 'status' && v === 'andamento' && !exOf(el.dataset.id).iniReal) patch.iniReal = today(); return setExec(el.dataset.id, patch); };
PCH.per = (el, v) => { S.per = v; render(); };
PCH.antIn = async el => {
  const f = el.files && el.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch (e) { toast('Arquivo JSON inválido'); return; } finally { el.value = ''; }
  if (!j || j.formato !== 'pdticreator-rr' || !Array.isArray(j.itens)) { toast('O arquivo não é um relatório de resultados do PDTICreator'); return; }
  const L = j.itens.slice(0, 300);
  const arr = (v, M) => (Array.isArray(v) ? v : []).filter(k => M[k]);
  for (const [i, x] of L.entries()) { const st = x.status === 'parcial' ? 'execucao' : ANT_ST[x.status] !== undefined ? x.status : impStatus(x.status, x.execucao); await put('ant', nid(), {codigo: cut(x.codigo, 30), descricao: cut(x.descricao, 600), status: st, execucao: x.execucao === '' || x.execucao == null ? '' : Math.max(0, Math.min(100, +x.execucao || 0)), justificativa: cut(x.justificativa, 2000), pendencias: cut(x.pendencias, 4000), motivos: arr(x.motivos, ANT_MOT), resultados: arr(x.resultados, ANT_RES), decisao: ANT_DEC[x.decisao] !== undefined ? x.decisao : impRec(x.decisao), responsavel: cut(x.responsavel, 120)}); if (i % 15 === 14) await sleep(300); }
  if (j.licoes && !(S.d.anterior || {}).licoes) await updD('anterior', {licoes: cut(j.licoes, 4000)});
  toast(`${L.length} itens importados do ciclo ${j.ciclo || 'anterior'}`);
};
PACT.medir = async b => {
  const id = b.dataset.id, v = ($('#mv-' + id) || {}).value || '';
  if (!v.trim()) { toast('Informe o valor medido'); return; }
  await put('medicao', nid(), {meta: id, valor: cut(v.trim(), 120), sit: ($('#ms-' + id) || {}).value || 'no_rumo', data: ($('#md-' + id) || {}).value || today(), obs: cut((($('#mo-' + id) || {}).value || '').trim(), 400), por: S.uid || ''});
  toast('Medição registrada');
};
PACT.acPrev = () => { S.prev = !S.prev; render(); };
PACT.acDl = () => { const p = perSel(); if (p) return save(`ac-pdtic-${p.id}.html`, wrapDoc('AC-PDTIC ' + p.label, acBody(p))); };
PACT.acCp = () => { const p = perSel(); if (p) return copyText(wrapDoc('AC-PDTIC ' + p.label, acBody(p))); };
PACT.relatSalvar = async () => { const p = perSel(); if (!p) return; await put('relat', p.id, {periodo: p.id, data: $('#rl-data').value || today(), sei: cut($('#rl-sei').value.trim(), 40), encaminhamentos: cut($('#rl-enc').value.trim(), 4000), por: S.uid || ''}); toast(`Relatório ${p.label} registrado`); };
PACT.revAplicar = async b => {
  const r = S.c.revisao.get(b.dataset.id); if (!r) return; const g3 = S.d.g3 || {}, p = S.d.pub || {};
  await upd('revisao', b.dataset.id, {status: 'aplicada'});
  await putD('g3', {...g3, status: 'reaberto', hist: [...(g3.hist || []), {em: now(), acao: 'Reaberta para revisão do PDTIC', motivo: cut(r.descricao, 300)}]});
  if (p.data) await putD('pub', {...p, emRevisao: true});
  toast('Planejamento reaberto para a revisão');
};
PACT.rrPrev = () => { S.prev = !S.prev; render(); };
PACT.rrDl = () => save('rr-pdtic.html', wrapDoc('RR-PDTIC', rrBody()));
PACT.rrCp = () => copyText(wrapDoc('RR-PDTIC', rrBody()));
PACT.rrJson = () => save('pendencias-proximo-ciclo.json', rrJSON());
// gravação das respostas: o documento leva sempre a unidade (a regra do banco confere a unidade do demandante)
function salvaResp(u, patch) { const id = rid(u), base = {unidade: u, ...patch, por: S.uid || ''}; return S.c.resp.has(id) ? upd('resp', id, base) : put('resp', id, {status: 'rascunho', origem: 'formulario', respostas: {}, conv: {}, ...base}); }
const uResp = () => DEM() ? DEMU() : S.ru;
PCH.ru = (el, v) => { S.ru = v; render(); };
PCH.qa = (el, v) => { const u = uResp(); if (!u) return; const q = S.c.quest.get(el.dataset.q) || {}; if (q.tipo === 'numero' && v !== '') v = +el.value; return salvaResp(u, {respostas: {[el.dataset.q]: typeof v === 'string' ? cut(v, 6000) : v}}); };
PCH.qam = el => { const u = uResp(); if (!u) return; const cur = ((respOf(u) || {}).respostas || {})[el.dataset.q], s = new Set(Array.isArray(cur) ? cur : []); el.checked ? s.add(el.dataset.v) : s.delete(el.dataset.v); return salvaResp(u, {respostas: {[el.dataset.q]: [...s]}}); };
PCH.qr = (el, v) => { const u = uResp(); if (u) return salvaResp(u, {respondente: cut(v, 120)}); };
PACT.qEnviar = async () => {
  const u = uResp(), R = ((respOf(u) || {}).respostas) || {}, falta = qAtivas().filter(q => q.obrig && vazio(R[q.id]));
  if (falta.length) { toast('Responda as obrigatórias: ' + falta.map(q => q.codigo).join(', ')); $('#qa-' + falta[0].id)?.focus(); return; }
  await salvaResp(u, {status: 'enviada', data: today()}); toast('Respostas enviadas à equipe de elaboração');
};
PACT.qAdd = async () => { const Q = all('quest'), n = Math.max(0, ...Q.map(q => parseInt(String(q.codigo).replace(/\D/g, '')) || 0)) + 1, id = nid(); S.focus = {id: `f-quest-${id}-texto`, t: Date.now()}; await put('quest', id, {...DEF.quest, codigo: 'Q' + String(n).padStart(2, '0'), ordem: Math.max(0, ...Q.map(q => +q.ordem || 0)) + 1}); };
PACT.qPadrao = async () => { for (const [i, [codigo, bloco, texto, ajuda, tipo, opcoes, obrig, gera]] of QPAD.entries()) { await put('quest', nid(), {codigo, bloco, texto, ajuda, tipo, opcoes, obrig: obrig ? '1' : '', gera, ordem: i + 1}); if (i % 10 === 9) await sleep(300); } if (!S.d.questionario) await updD('questionario', {titulo: 'Levantamento de necessidades de TIC', intro: 'Este questionário apoia a elaboração do PDTIC. Descreva as dificuldades e oportunidades da sua unidade; a equipe de elaboração consolida as respostas e devolve a redação para a sua confirmação.', aberto: false}); toast('Roteiro padrão carregado; ajuste à vontade'); };
PACT.qLimpar = async () => { let n = 0; for (const q of all('quest')) { await del('quest', q.id); if (++n % 15 === 0) await sleep(300); } toast(`${n} perguntas excluídas`); };
PACT.qDocx = () => save(`${fnm('questionario ' + (cfg().ciclo || P().sigla))}.docx`, htmlDocx(inst(questionarioHTML()), docCab('Questionário de levantamento de necessidades de TIC'), false));
PACT.qExp = () => S.dl ? save('questionario-perguntas.xlsx', xlsx(qRows(), 'Perguntas')) : copyText(csv(qRows()));
PACT.rModelo = () => { const R = [rHead(), ...unids().map(u => [u])]; return S.dl ? save('questionario-modelo-respostas.xlsx', xlsx(R, 'Respostas')) : copyText(csv(R)); };
PACT.rExp = () => { const Q = qAtivas(), R = [rHead(), ...all('resp').map(r => [r.unidade, r.respondente || '', r.email || '', dt(r.data), ...Q.map(q => fmtResp(q, (r.respostas || {})[q.id]))])]; return S.dl ? save('questionario-respostas.xlsx', xlsx(R, 'Respostas')) : copyText(csv(R)); };

PCH.qIn = async el => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  const rows = await lerPlanilha(f); if (!rows) return; if (rows.length < 2) { toast('A planilha não tem linhas de perguntas'); return; }
  const h = rows[0].map(norm), col = ks => h.findIndex(x => ks.some(k => x.startsWith(k)));
  const iC = col(['codigo', 'cod']), iB = col(['bloco', 'secao', 'grupo']), iP = col(['pergunta', 'texto', 'questao']), iA = col(['orienta', 'ajuda', 'dica']), iT = col(['tipo']), iO = col(['opc', 'alternativ']), iR = col(['obrig']), iG = col(['gera']), iN = col(['ordem']);
  if (iP < 0) { toast('A planilha precisa de uma coluna Pergunta'); return; }
  const porCod = new Map(all('quest').map(q => [norm(q.codigo), q.id])), g = (r, i) => i >= 0 ? String(r[i] || '').trim() : '';
  let n = 0, prox = Math.max(0, ...all('quest').map(q => parseInt(String(q.codigo).replace(/\D/g, '')) || 0)), ord = Math.max(0, ...all('quest').map(q => +q.ordem || 0));
  for (const r of rows.slice(1, 301)) {
    const texto = cut(g(r, iP), 500); if (!texto) continue;
    const codigo = g(r, iC) || 'Q' + String(++prox).padStart(2, '0'), d = {codigo: cut(codigo, 20), bloco: cut(g(r, iB), 120), texto, ajuda: cut(g(r, iA), 300), tipo: tipoQ(g(r, iT)), opcoes: cut(g(r, iO), 500), obrig: simQ(g(r, iR)), gera: geraQ(g(r, iG))};
    const ex = porCod.get(norm(codigo)); d.ordem = +g(r, iN) || (ex ? +(S.c.quest.get(ex) || {}).ordem || ++ord : ++ord); ex ? await upd('quest', ex, d) : await put('quest', nid(), d);
    if (++n % 15 === 0) await sleep(300);
  }
  toast(`${n} perguntas importadas ou atualizadas`);
};
PCH.rIn = async el => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  const rows = await lerPlanilha(f); if (!rows) return; if (rows.length < 2) { toast('A planilha não tem linhas de respostas'); return; }
  const H = rows[0], h = H.map(norm), Q = qAtivas(), find = ks => h.findIndex(x => ks.some(k => x === k || x.startsWith(k + ' ')));
  const iU = h.findIndex(x => x.startsWith('unidade') || x.startsWith('area') || x.startsWith('setor')), iR = find(['respondente', 'nome', 'responsavel']), iE = h.findIndex(x => x.includes('mail')), iD = h.findIndex(x => x.startsWith('data') || x.startsWith('carimbo') || x.startsWith('timestamp'));
  if (iU < 0) { toast('A planilha precisa de uma coluna Unidade'); return; }
  const mapa = new Map(), sobra = [];
  h.forEach((x, i) => { if ([iU, iR, iE, iD].includes(i) || !x) return; const q = Q.find(q => { const c = norm(q.codigo), t = norm(q.texto); return x === c || x.startsWith(c + ' ') || x.startsWith(c + '-') || x === t || (t.length > 12 && x.includes(t)); }); q ? mapa.set(i, q) : sobra.push(H[i]); });
  if (!mapa.size) { toast('Nenhuma coluna corresponde às perguntas: use o código (Q03) ou o texto da pergunta no cabeçalho'); return; }
  const dataISO = s => { s = String(s || '').trim(); const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : today(); };
  let n = 0, fora = 0;
  for (const r of rows.slice(1, 301)) {
    const uRaw = String(r[iU] || '').trim(); if (!uRaw) continue;
    const u = unMatch(uRaw); if (!unids().includes(u)) fora++;
    const respostas = {};
    for (const [i, q] of mapa) { let v = String(r[i] ?? '').trim(); if (!v) continue; respostas[q.id] = q.tipo === 'multipla' ? v.split(/\s*[;,]\s*/).filter(Boolean) : q.tipo === 'escala' ? String(Math.max(1, Math.min(5, parseInt(v) || 3))) : q.tipo === 'numero' ? +v.replace(',', '.') || 0 : q.tipo === 'data' ? dataISO(v) : cut(v, 6000); }
    const id = rid(u), old = S.c.resp.get(id) || {};
    await put('resp', id, {unidade: u, respondente: cut(iR >= 0 ? r[iR] : '', 120), email: cut(iE >= 0 ? r[iE] : '', 120), data: iD >= 0 ? dataISO(r[iD]) : today(), status: 'enviada', origem: 'planilha', respostas, conv: old.conv || {}, por: S.uid || ''});
    if (++n % 15 === 0) await sleep(300);
  }
  toast(`${n} respostas importadas${fora ? `; ${fora} de unidades fora da lista de 1.1` : ''}${sobra.length ? `; colunas ignoradas: ${sobra.slice(0, 4).join(', ')}${sobra.length > 4 ? '…' : ''}` : ''}`);
};
PACT.rGera = async b => { S.ropen = (S.c.resp.get(b.dataset.r) || {}).unidade; const c = await geraDe(b.dataset.r, b.dataset.q, +b.dataset.i); if (c) toast(`${c} criada a partir da resposta`); };
PACT.rGeraTodas = async b => {
  const r = S.c.resp.get(b.dataset.r); if (!r) return; S.ropen = r.unidade; let n = 0;
  for (const q of qAtivas().filter(q => q.gera)) for (const [i] of itensDe((r.respostas || {})[q.id]).entries()) { if (await geraDe(b.dataset.r, q.id, i)) n++; }
  toast(`${n} necessidades criadas para ${r.unidade}; consolide em 2.12`);
};
PACT.impAbrir = () => { S.imp = {etapa: 'colar'}; render(); setTimeout(() => $('#imp')?.scrollIntoView({block: 'start'})); };
PACT.impFechar = () => { S.imp = null; render(); };
PACT.impLer = () => { const t = ($('#imp-txt') || {}).value || ''; if (!t.trim()) { toast('Cole a tabela no campo'); return; } const I = impRows(parseCSV(t)); if (!I) { toast('Não encontrei uma tabela: confira se há cabeçalho e colunas'); return; } S.imp = I; render(); };
PCH.impArq = async el => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; if (/\.(pdf|docx)$/i.test(f.name)) return impPub(f); const rows = await lerPlanilha(f); if (!rows) return; const I = impRows(rows); if (!I) { toast('A planilha não tem uma tabela reconhecível'); return; } S.imp = I; render(); };
PCH.impMap = (el, v) => { S.imp.map[el.dataset.k] = v === '' ? '' : +v; render(); };
PCH.impSt = (el, v) => { S.imp.st[el.dataset.v] = v; render(); };
PCH.impRc = (el, v) => { S.imp.rc[el.dataset.v] = v; render(); };
PCH.impModo = (el, v) => { S.imp.modo = v; render(); };
// planilhas de trabalho em XLSX (abrem igual no Excel e no Google Planilhas); sem download, copia como CSV
const baixarPlanilha = (nome, rows, aba) => S.dl ? save(nome + '.xlsx', xlsx(rows, aba || 'Planilha')) : copyText(csv(rows));
PACT.impModelo = () => { const R = ([['Código', 'Iniciativa, meta ou ação', 'Escopo', 'Responsável', 'Priorização', 'Situação final', '% executado', 'Há demanda pendente?', 'Comentário', 'Motivos de não conclusão', 'Resultados e benefícios', 'Recomendação para o próximo ciclo'], ['TI-01', 'Migrar 60% dos servidores para nuvem', 'Migração dos servidores do datacenter', 'Infraestrutura', 'Prioritário', 'Em execução', '40%', 'Sim. 1) Migrar o file server; 2) Desativar o datacenter secundário', 'A contratação de nuvem atrasou um ano', 'contratação pendente', '', 'continuar no próximo ciclo'], ['TI-02', 'Implantar MFA para todos os usuários', '', 'Segurança', 'Prioritário', 'Concluída', '100%', 'Não', '', '', 'redução de risco de cibersegurança', 'encerrar formalmente']]); return baixarPlanilha('modelo-pdtic-anterior', R, 'PDTIC anterior'); };
PACT.impGravar = async () => {
  const L = impItens(); if (!L.length) return;
  let n = 0;
  if (S.imp.modo === 'substituir') for (const a of all('ant')) { await del('ant', a.id); if (++n % 15 === 0) await sleep(300); }
  const seq = Math.max(0, ...all('ant').map(a => parseInt(String(a.codigo).replace(/\D/g, '')) || 0));
  n = 0;
  for (const [i, x] of L.entries()) { await put('ant', nid(), {codigo: x.codigo || 'A-' + String(seq + i + 1).padStart(2, '0'), descricao: x.descricao, escopo: x.escopo, responsavel: x.responsavel, prioridade: x.prioridade, status: x.status, execucao: x.execucao, justificativa: x.justificativa, andamento: x.andamento, pendencias: x.pendencias, motivos: x.motivos, resultados: x.resultados, decisao: x.decisao, importado: true}); if (++n % 15 === 0) await sleep(300); }
  if (S.imp.pub) await updD('anterior', {doc: cut(S.imp.pub.nome, 160), plano: cut(S.imp.pub.plano || '', 60), importado: today()});
  S.imp = null; toast(`${n} itens importados; confira a situação final e a recomendação de cada um`);
};
PACT.impIA = async () => {
  const t = (($('#imp-txt') || {}).value || '').trim(); if (t.length < 40) { toast('Cole o texto do PDTIC anterior no campo'); return; }
  S.busy.imp = true; render();
  try {
    const partes = partesIA(cut(t, 120000)), it = [];
    for (const [i, parte] of partes.entries()) { const v = await perguntarIA('imp', P_IMP, parte, {}, {titulo: partes.length > 1 ? `Ler o PDTIC anterior (parte ${i + 1} de ${partes.length})` : 'Ler o PDTIC anterior'}); it.push(...(v.itens || []).filter(x => x && x.descricao)); }
    it.splice(500);
    if (!it.length) { toast('A IA não encontrou metas ou ações no texto'); return; }
    const head = ['Código', 'Meta ou ação', 'Tipo', 'Meta a que pertence', 'Situação', 'Execução (%)', 'Justificativa'];
    S.imp = {head, body: it.map(x => [x.codigo, x.descricao, x.tipo, x.meta, x.situacao, x.execucao, x.justificativa].map(y => cut(String(y ?? ''), 600))), map: {codigo: 0, descricao: 1, tipo: 2, meta: 3, status: 4, execucao: 5, justificativa: 6}, st: {}, modo: 'acrescentar'};
    toast('Extração pronta: confira antes de importar');
  } catch (e) { aiErr(e); } finally { S.busy.imp = false; render(); }
};
PACT.audLoad = async (mais) => {
  const A = S.aud; S.busy.aud = true; render();
  try { const L = await window.PDTIC_ADMIN.audit({...A.f, limite: 200, antesDe: mais && A.rows && A.rows.length ? A.rows[A.rows.length - 1].id : undefined}); A.rows = mais ? [...(A.rows || []), ...L] : L; A.fim = L.length < 200; }
  catch (e) { fail(e); A.rows = A.rows || []; } finally { S.busy.aud = false; render(); }
};
PACT.audFiltrar = () => { const v = id => ($('#' + id) || {}).value || ''; S.aud.f = {desde: v('au-desde'), ate: v('au-ate'), email: v('au-email'), col: v('au-col'), acao: v('au-acao'), path: S.aud.f.path || ''}; S.aud.rows = null; return PACT.audLoad(); };
PACT.audMais = () => PACT.audLoad(true);
PACT.audSemPath = () => { S.aud.f.path = ''; S.aud.rows = null; return PACT.audLoad(); };
PACT.audVer = b => { S.aud = {f: {path: b.dataset.p}, rows: null}; if (S.m) { S.m = null; renderModal(); } if (location.hash !== '#auditoria') location.hash = '#auditoria'; else PACT.audLoad(); };
PACT.audCsv = () => { const R = ([['Quando', 'E-mail', 'Papel', 'Ação', 'Etapa', 'Registro', 'Campos', 'Antes', 'Depois'], ...(S.aud.rows || []).map(r => [new Date(r.em).toLocaleString('pt-BR'), r.email || '', r.papel || '', AUD_AC[r.acao] || r.acao, COL_L[r.col] || r.col, r.path, (r.campos || []).join(', '), r.antes ? JSON.stringify(r.antes) : '', r.depois ? JSON.stringify(r.depois) : ''])]); return baixarPlanilha('trilha-de-auditoria', R, 'Trilha'); };
PACT.usrLoad = async () => { S.busy.usr = true; try { S.usr = await window.PDTIC_ADMIN.list(); } catch (e) { fail(e); S.usr = []; } finally { S.busy.usr = false; render(); } };
PACT.usrDel = async b => { try { await window.PDTIC_ADMIN.remove(b.dataset.e); toast('Acesso removido'); } catch (e) { fail(e); } S.usr = null; render(); };
PACT.sair = () => window.PDTIC_ADMIN && window.PDTIC_ADMIN.sair();
PCH.usr = async (el, v) => { const k = el.dataset.k; if (k === 'nome') v = cut(v, 120); try { await window.PDTIC_ADMIN.upsert({email: el.dataset.e, [k]: v}); const u = (S.usr || []).find(x => x.email === el.dataset.e); if (u) u[k] = v; } catch (e) { fail(e); S.usr = null; render(); } };
document.addEventListener('submit', async e => {
  const f = e.target; if (f.dataset.f !== 'usrAdd') return;
  const E = f.elements, email = E.email.value.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('E-mail inválido'); return; }
  if (E.papel.value === 'demandante' && !E.unidade.value) { toast('Escolha a unidade do demandante'); return; }
  try { await window.PDTIC_ADMIN.upsert({email, nome: cut(E.nome.value.trim(), 120), papel: E.papel.value, unidade: E.unidade.value, ativo: true}); toast(`${email} autorizado`); f.reset(); } catch (err) { fail(err); }
  S.usr = null; render();
});
function render() { const t0 = performance.now(); try { renderTela(); } finally { const ms = Math.round(performance.now() - t0); if (ms > 800) obs('desempenho', 'Tela lenta', {tela: S.view, ms}); } }
function renderTela() {
  if (S.view === 'reuniao') { koRender(); return; }
  document.body.classList.remove('ko-on');
  S.k = null;
  const c = cfg();
  $('#hd').innerHTML = `${window.PDTIC_MARCA || ''}<a class="brand" href="#painel">PDTIC<b>reator</b></a><span class="ctx">Ciclo do PDTIC${c.orgao ? ' · ' + esc(c.orgao) : ''}${c.ciclo ? ' · ' + esc(c.ciclo) : ''}</span><span class="live ${S.mode}">${esc(modeTxt())}${ro() ? ' · somente leitura' : ''}</span>${typeof portalHd === 'function' ? portalHd() : ''}`;
  $('#route').innerHTML = routeHTML();
  let h; try { h = (VIEWS[S.view] || vPainel)() + navEtapas(S.view); } catch (e) { console.error(e); h = `<p class="banner er">Erro ao montar a tela: ${esc(e.message)}</p>`; }
  $('#view').innerHTML = inst(h); pdfBotoes($('#view')); $('#route').innerHTML = inst($('#route').innerHTML); reArm();
  if (S.focus) { const el = document.getElementById(S.focus.id); if (el) { el.focus(); S.focus = null; } else if (Date.now() - S.focus.t > 4000) S.focus = null; }
}
let rq = 0, pend = false;
const editing = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('#view') && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !['checkbox', 'radio', 'button', 'submit', 'file'].includes(a.type)); };
function schedule() { if (rq) return; const run = () => { if (!rq) return; rq = 0; if (editing()) { pend = true; return; } render(); }; rq = requestAnimationFrame(run) || 1; setTimeout(run, 150); }
function route() { S.prev = false; const h = location.hash.slice(1); S.view = VIEWS[h] ? h : 'painel'; if (DEM() && !['responder', 'portal'].includes(S.view)) S.view = 'responder'; obs('uso', 'Tela aberta', {tela: S.view}); render(); window.scrollTo(0, 0); }
function toast(msg, undo) { const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button class="btn s" data-a="undo">Desfazer</button>' : ''}`; t.style.display = 'flex'; S.undo = undo || null; clearTimeout(S.tt); S.tt = setTimeout(() => { t.style.display = 'none'; S.undo = null; }, 6500); }
const armKey = b => [b.dataset.a, b.dataset.id || '', b.dataset.col || '', b.dataset.u || '', b.dataset.c || ''].join('|');
function arm(b) { const k = armKey(b); if (S.armed && S.armed.k === k && Date.now() - S.armed.t < 4000) { S.armed = null; return true; } S.armed = {k, t: Date.now()}; b.textContent = b.dataset.c || 'Confirmar?'; setTimeout(() => { if (S.armed && S.armed.k === k) { S.armed = null; render(); } }, 4000); return false; }
function reArm() { if (!S.armed || Date.now() - S.armed.t >= 4000) return; for (const b of document.querySelectorAll('[data-a][data-c]')) if (armKey(b) === S.armed.k) b.textContent = b.dataset.c || 'Confirmar?'; }

function aiErr(e) { const c = e && e.code; if (c === 'cancelado') return; if (e && e.erros && e.erros.length) { toast('A resposta da IA continuou fora do formato: ' + e.erros[0]); return; } if (c === 'not_granted') { S.ai = null; toast('IA não autorizada'); } else if (c === 'rate_limited') toast('A IA está ocupada; tente de novo em instantes'); else toast('A IA não respondeu como esperado' + (c ? ` (${c})` : '')); }

const ACT = {}, CH = {};
async function inicSet(nec, iid) {
  for (const i of all('inic')) if (i.id !== iid && (i.necs || []).includes(nec)) await upd('inic', i.id, {necs: i.necs.filter(x => x !== nec)});
  const i = S.c.inic.get(iid); if (i && !(i.necs || []).includes(nec)) await upd('inic', iid, {necs: [...(i.necs || []), nec]});
}
PACT.inicNova = () => inicAdd({});
PACT.inicNecDel = b => { const i = S.c.inic.get(b.dataset.id); if (i) return upd('inic', b.dataset.id, {necs: (i.necs || []).filter(x => x !== b.dataset.n)}); };
PCH.inicNec = (el, v) => v ? inicSet(v, el.dataset.id) : null;
PCH.necInic = async (el, v) => { if (!v) return; const n = S.c.nec.get(el.dataset.n); if (v === '+') { await inicAdd({titulo: n ? cut(n.titulo, 200) : '', necs: [el.dataset.n]}); return; } return inicSet(el.dataset.n, v); };
PCH.soltaJ = (el, v) => setPri(el.dataset.id, {dec: String(v).trim() ? 'nao' : '', just: cut(v, 400)});
PACT.addMetaI = b => { const i = S.c.inic.get(b.dataset.i); if (i) return criarMeta({inic: b.dataset.i, necs: inicNecs(i).map(n => n.id), descricao: i.titulo || ''}); };
PACT.inicModelo = () => { const R = ([['Código', 'Título', 'Escopo', 'Área responsável', 'Gerente', 'RGT', 'Necessidades'], ['TI-PTM.Nuvem', 'Descontinuar salas técnicas de TIC das unidades', 'Migrar file servers e controladores de domínio para a nuvem', 'Infraestrutura', '', 'Transform', 'N-012, N-031']]); return baixarPlanilha('modelo-iniciativas', R, 'Iniciativas'); };
PCH.inicArq = async el => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return; const T = tabela(await lerPlanilha(f)); if (!T) { toast('A planilha não tem uma tabela reconhecível'); return; }
  const m = guessCols(T.head, [['escopo', ['escopo', 'descricao']], ['resp', ['area responsavel', 'responsavel']], ['gerente', ['gerente']], ['rgt', ['rgt']], ['necs', ['necessidades', 'necessidade']], ['titulo', ['titulo', 'iniciativa', 'nome']], ['codigo', ['codigo', 'id', 'cod']]]);
  if (m.titulo === undefined) { toast('Não encontrei a coluna com o título da iniciativa'); return; }
  const g = (r, k) => m[k] !== undefined ? String(r[m[k]] ?? '').trim() : '', byCod = new Map(all('nec').map(n => [norm(n.codigo), n.id])), ex = new Map(all('inic').map(i => [norm(i.codigo), i]));
  let n = 0, v = 0;
  for (const r of T.body) {
    const t = g(r, 'titulo'); if (!t) continue;
    const cod = cut(g(r, 'codigo'), 40), data = {titulo: cut(t, 200), escopo: cut(g(r, 'escopo'), 2000), resp: cut(g(r, 'resp'), 120), gerente: cut(g(r, 'gerente'), 120), rgt: rgtDe(g(r, 'rgt'))}, old = cod && ex.get(norm(cod));
    let id; if (old) { id = old.id; await upd('inic', id, data); } else id = await inicAdd(cod ? {...data, codigo: cod} : data);
    for (const nc of g(r, 'necs').split(/[\s,;]+/).map(x => byCod.get(norm(x))).filter(Boolean)) { await inicSet(nc, id); v++; }
    if (++n % 15 === 0) await sleep(300);
  }
  S.focus = null; toast(`${n} iniciativas importadas${v ? `, ${v} necessidades agrupadas` : ''}`);
};
PACT.pnacModelo = () => { const R = ([['Código', 'Contrato', 'Descrição', 'RGT', 'Segmento beneficiado', 'Exercício', 'Investimento', 'Custeio', modoI() ? 'Iniciativa' : 'Ação'], ['PC.83', 'CT 74/2023', 'Datacenter primário', 'Run', 'Toda a organização', anos()[0], '', '2.018.583,00', ''], ['DP.120', '', 'Gerenciador de API', 'Transform', 'TIC', anos()[0], '', '198.000,00', '']]); return baixarPlanilha('modelo-plano-contratacoes', R, 'Contratações'); };
PCH.pnacArq = async el => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return; const T = tabela(await lerPlanilha(f)); if (!T) { toast('A planilha não tem uma tabela reconhecível'); return; }
  const m = guessCols(T.head, [['contrato', ['contrato', 'instrumento']], ['rgt', ['rgt', 'run grow']], ['segmento', ['segmento', 'beneficiad', 'demandante']], ['invest', ['investimento', 'invest', 'capital']], ['custeio', ['custeio', 'corrente']], ['ano', ['exercicio', 'ano']], ['vinc', ['iniciativa', 'acao', 'vinculo']], ['descricao', ['descricao', 'objeto', 'solucao', 'titulo']], ['codigo', ['codigo', 'cod', 'item', 'id']]]);
  if (m.descricao === undefined && m.codigo === undefined) { toast('Não encontrei as colunas de código ou descrição'); return; }
  const g = (r, k) => m[k] !== undefined ? String(r[m[k]] ?? '').trim() : '', ys = anos(), vin = new Map((modoI() ? all('inic') : all('acao')).map(x => [norm(x.codigo), x.id]));
  let n = 0;
  for (const r of T.body) {
    const cod = g(r, 'codigo'), ds = g(r, 'descricao'); if (!cod && !ds) continue;
    const y = (g(r, 'ano').match(/\d{4}/) || [])[0] || ys[0], vi = vin.get(norm(g(r, 'vinc'))) || '';
    await put('pnac', nid(), {codigo: cut(cod, 40), contrato: cut(g(r, 'contrato'), 60), descricao: cut(ds, 400), rgt: rgtDe(g(r, 'rgt')), segmento: cut(g(r, 'segmento'), 120), ano: y, invest: brNum(g(r, 'invest')), custeio: brNum(g(r, 'custeio')), [modoI() ? 'inic' : 'acao']: vi});
    if (++n % 15 === 0) await sleep(300);
  }
  toast(`${n} itens importados no plano de contratações`);
};
PACT.pnacVersao = async () => { const PN = all('pnac').sort(byCode), versao = Math.max(0, ...all('pnacv').map(x => +x.versao || 0)) + 1; await put('pnacv', nid(), {versao, data: today(), itens: PN.length, total: PN.reduce((s, p) => s + (+p.custeio || 0) + (+p.invest || 0), 0), snapshot: PN.map(({id, ...x}) => x)}); toast(`Versão ${versao} do plano de contratações registrada`); };
PACT.pnacLimpar = async () => { const old = all('pnac'); let n = 0; for (const r of old) { await del('pnac', r.id); if (++n % 15 === 0) await sleep(300); } toast(`${n} itens excluídos`, async () => { let k = 0; for (const {id, ...x} of old) { await put('pnac', id, x); if (++k % 15 === 0) await sleep(300); } }); };
// --- perfil institucional e instância técnica
PCH.perfil = (el, v) => updD('ciclo', {perfil: {...(cfg().perfil || {}), [el.dataset.k]: cut(String(v).trim(), /Membros$/.test(el.dataset.k) ? 2000 : 160)}});
PACT.perfilMPT = () => updD('ciclo', {perfil: {...(cfg().perfil || {}), ...PERFIL_MPT}}).then(() => toast('Perfil do MPT aplicado; ajuste o que precisar'));
PACT.tecSalvar = async () => { const v = id => ($('#' + id) || {}).value || ''; if (!v('tc-data')) { toast('Informe a data'); return; } await putD('tec', {data: v('tc-data'), resultado: v('tc-res'), doc: cut(v('tc-doc'), 80), obs: cut(v('tc-obs'), 2000), por: S.uid || ''}); toast('Manifestação técnica registrada'); };
// minuta ou PDTIC final: o mesmo conteúdo para DOCX e PDF/A
function minutaDoc() { const p = P(), c = cfg(), t = `${p.sigla} ${String(c.ciclo || '').replace(new RegExp('^' + p.sigla + '\\s*'), '')}`.trim(), pub = S.d.pub || {}, g3 = S.d.g3 || {}; const hist = [...all('base3').sort((a, b) => (a.versao || 0) - (b.versao || 0)).map(b => [`${b.versao}.0`, dt(b.data), `Aprovada pelo ${p.comiteSigla || p.comite}${b.sei ? ' · ' + p.proc + ' ' + b.sei : ''}`]), ...(lockP() ? [] : [[`${all('base3').length + 1}.0 (minuta)`, dt(today()), `Minuta para apreciação do ${p.comiteSigla || p.comite}`]])]; const sit = pub.data ? `Aprovado pela ${pub.ato || p.ato} nº ${pub.numero || ''}, de ${dt(pub.data)}` : lockP() ? `Versão aprovada pelo ${p.comiteSigla || p.comite} em ${dt(g3.data)}` : `Minuta para apreciação do ${p.comiteSigla || p.comite}`; return {nome: fnm(lockP() ? t : t + ' minuta'), html: inst(capaHTML(p.nome, c.ciclo ? `${p.sigla} ${String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '')}` : p.sigla, sit, hist, true) + minutaBody().replace(/<header>[\s\S]*?<\/header>/, '')), cab: docCab(lockP() ? t : t + ' · minuta'), titulo: lockP() ? `${p.nome} ${c.ciclo || ''}`.trim() : `${p.nome} ${c.ciclo || ''} (minuta)`.trim()}; }
PACT.minDocx = () => { const m = minutaDoc(); return save(`${m.nome}.docx`, htmlDocx(m.html, m.cab, true)); };
// PDF/A-2b gerado no navegador (fontes e perfil de cor carregados sob demanda)
async function pdfaSalvar(nome, html, cab, titulo) { S.busy.pdf = true; render(); try { const b = await htmlPdfA(html, {cab, titulo, autor: P().unidadeEmissora || cfg().orgao || '', sumario: true}); await save(`${nome}.pdf`, b); } catch (e) { fail(e); } finally { S.busy.pdf = false; render(); } }
PACT.minPdfa = () => { const m = minutaDoc(); return pdfaSalvar(m.nome, m.html, m.cab, m.titulo); };
PACT.rrPdfa = () => pdfaSalvar(fnm(P().rf + ' ' + (cfg().ciclo || '')), inst(capaHTML(P().rf, `${P().sigla} ${cfg().ciclo || ''}`, '', null) + rrBody().replace(/<h1>[^<]*<\/h1><p>[\s\S]*?<\/p>/, '')), docCab(P().rf), `${P().rf} ${cicloS()}`);
PACT.ptDocx = () => { const p = P(), c = cfg(), g1 = S.d.g1 || {}, hist = [...all('base1').sort((a, b) => (a.versao || 0) - (b.versao || 0)).map(b => [`${b.versao}.0`, dt(b.data), `Aprovado pelo ${p.comiteSigla || p.comite}`]), ...(lockPrep() ? [] : [['Proposta', dt(today()), `Para apreciação do ${p.comiteSigla || p.comite}`]])]; return save(`${fnm('plano de trabalho ' + (c.ciclo || p.sigla))}.docx`, htmlDocx(inst(capaHTML(`Plano de Trabalho para elaboração do ${p.sigla}`, c.ciclo || '', lockPrep() ? `Aprovado em ${dt(g1.data)}` : 'Proposta', hist) + ptHTML().replace(/<h1>[^<]*<\/h1>/, '')), docCab(`Plano de Trabalho · ${p.sigla} ${c.ciclo || ''}`), true)); };
PACT.acDocx = () => { const pr = perSel(); if (pr) return save(`${fnm('relatorio de acompanhamento ' + pr.label)}.docx`, htmlDocx(inst(acBody(pr)), docCab(`Relatório de acompanhamento · ${pr.label}`), false)); };
PACT.rrDocx = () => save(`${fnm(P().rf + ' ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(capaHTML(P().rf, `${P().sigla} ${cfg().ciclo || ''}`, '', null) + rrBody().replace(/<h1>[^<]*<\/h1><p>[\s\S]*?<\/p>/, '')), docCab(P().rf), true));
PACT.portDocx = () => save(`${fnm('minuta portaria designacao equipe ' + (cfg().ciclo || P().sigla))}.docx`, htmlDocx(inst(portariaHTML()), docCab('Minuta de portaria · designação da Equipe de Elaboração'), false));
PACT.levRelCons = () => save(`${fnm('relatorio de levantamento ' + (cfg().ciclo || P().sigla))}.docx`, htmlDocx(inst(capaHTML('Relatório de levantamento de necessidades', `${P().sigla} ${cfg().ciclo || ''}`, '', null) + levRelCons().replace(/<h1>[^<]*<\/h1>/, '')), docCab('Relatório de levantamento de necessidades'), true));
PACT.levRelU = b => { const c = all('camp').find(x => x.unidade === b.dataset.u); if (!c) return; const p = P(); return save(`${fnm('levantamento ' + c.unidade)}.docx`, htmlDocx(inst(`<h1>Levantamento de necessidades de TIC</h1><p><b>${esc(cfg().orgao || '')}</b> · ${esc(p.sigla)} ${esc(cfg().ciclo || '')} · emitido em ${esc(dt(today()))}</p>${levRelUnid(c)}`), docCab(`Levantamento de necessidades · ${c.unidade}`), false)); };
PACT.levRelUnids = () => { const p = P(), cs = levKpi().cs.slice().sort((a, b) => String(a.unidade).localeCompare(String(b.unidade), 'pt-BR', {numeric: true})); return save(`${fnm('levantamento por unidade ' + (cfg().ciclo || p.sigla))}.docx`, htmlDocx(inst(`<h1>Levantamento de necessidades de TIC por unidade</h1><p><b>${esc(cfg().orgao || '')}</b> · ${esc(p.sigla)} ${esc(cfg().ciclo || '')} · emitido em ${esc(dt(today()))} · ${cs.length} unidades</p>` + cs.map(levRelUnid).join('<hr>')), docCab('Levantamento de necessidades por unidade'), false)); };
// --- levantamento por unidade
PCH.levCfg = (el, v) => { const kk = el.dataset.k; if (['prazo', 'meta', 'cob1', 'cob2', 'prazoVal'].includes(kk)) v = v === '' ? '' : Math.max(0, Math.round(+v) || 0); return updD('ciclo', {lev: {...(cfg().lev || {}), [kk]: typeof v === 'string' ? cut(v, kk === 'assin' ? 400 : 160) : v}}); };
PACT.levEnvio = b => upd('camp', b.dataset.id, {enviado: today(), oficio: (S.c.camp.get(b.dataset.id) || {}).oficio || levCfg().oficio || ''});
PACT.levEnvioTodos = async () => { const lc = levCfg(); let n = 0; for (const c of all('camp')) if (c.unidade && campSt(c)[2] === 'nc') { await upd('camp', c.id, {enviado: lc.data || today(), oficio: c.oficio || lc.oficio || ''}); if (++n % 15 === 0) await sleep(300); } toast(`Envio registrado para ${n} unidades`); };
PACT.levProrrogar = b => upd('camp', b.dataset.id, {prorrogado: true});
PACT.levVer = b => { S.f.un = b.dataset.u; S.f.tipo = ''; S.f.st = ''; location.hash = '#necessidades'; };
PACT.levAbrir = b => { S.lev = {u: b.dataset.u, fonte: 'oficio', txt: ''}; render(); setTimeout(() => $('#lev-in')?.scrollIntoView({block: 'start'})); };
PACT.levFechar = () => { S.lev = null; render(); };
PCH.levFonte = (el, v) => { S.lev.fonte = v; S.lev.ref = undefined; render(); };
PCH.levRef = (el, v) => { S.lev.ref = v; };
PCH.levTxt = (el, v) => { S.lev.txt = v; render(); };
PACT.levCriar = async () => {
  const L = S.lev; if (!L) return; const T = levLer(L.txt || ''); if (!T.itens.length) return;
  const ref = String(L.ref ?? (($('#lv-ref') || {}).value || '')).trim(), c = all('camp').find(x => x.unidade === L.u);
  let n = 0; for (const x of T.itens) { await criarNec({titulo: cut(x.titulo, 160), descricao: cut(x.descricao, 2000), unidade: L.u, origem: 'levantamento', origemRef: cut(ref || (L.fonte === 'entrevista' ? 'Entrevista' : 'Ofício'), 120)}); if (++n % 10 === 0) await sleep(300); }
  if (c) await upd('camp', c.id, L.fonte === 'entrevista' ? (c.entrevista ? {} : {entrevista: today()}) : (c.resposta ? {} : {resposta: today(), respDoc: c.respDoc || ref.replace(/^Ofício\s*/i, '')}));
  S.lev = null; toast(`${n} necessidades criadas para ${L.u}; classifique o tipo e consolide em 2.12`);
};
PACT.levPlan = b => { const R = ([rHead(), [b.dataset.u]]); return baixarPlanilha(`levantamento-${fnm(b.dataset.u)}`, R, 'Respostas'); };
PACT.levPRTs = async () => { const U = unids(), add = Array.from({length: 24}, (_, i) => `PRT ${i + 1}ª Região`).filter(u => !U.includes(u)); await updD('ciclo', {unidades: [...U, ...add]}); toast(`${add.length} PRTs adicionadas às unidades abrangidas`); };
PACT.levOficio = () => {
  const p = P(), c = cfg(), lc = levCfg(), pl = `${p.nome} (${p.sigla})${c.ciclo ? ' ' + c.ciclo : ''}`;
  const h = `<p><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><h1>OFÍCIO-CIRCULAR nº ${esc(lc.oficio || '[número]')}</h1><p>${esc(lc.data ? dt(lc.data) : '[data]')}</p><p>Aos(Às) titulares das unidades relacionadas em anexo</p><p><b>Assunto:</b> Levantamento das necessidades de tecnologia da informação e comunicação para o ${esc(p.sigla)}${c.ciclo ? ' ' + esc(c.ciclo) : ''}.</p>
<p>1. Comunico que ${lc.ato ? `foi publicada a ${esc(lc.ato)}, que aprovou` : 'foi aprovado'} o Plano de Trabalho para elaboração do ${esc(pl)}, que abrange ${esc(unids().length ? 'as unidades ' + (unids().length > 6 ? `do ${c.orgao || 'órgão'}` : unids().join(', ')) : 'todas as unidades')}.</p>
<p>2. Tem início a fase de diagnóstico, que compreende o levantamento das necessidades de tecnologia da informação e comunicação das unidades. Essa unidade será contatada pela Equipe de Elaboração do ${esc(p.sigla)} para o levantamento de suas necessidades, por meio de entrevistas, questionário ou solicitação de dados e subsídios.</p>
<p>3. Solicito que as necessidades da unidade sejam encaminhadas no prazo de ${esc(lc.prazo)} (${esc(lc.prazo)}) dias, preferencialmente na planilha anexa, prorrogável uma vez por igual período, mediante justificativa dirigida ao Coordenador da Equipe. Para cada necessidade, pede-se descrever o problema ou a oportunidade, o efeito de não atendê-la, o prazo desejado e se o problema tende a se agravar.</p>
<p>4. Solicito, ainda, a indicação de um ponto focal da unidade para o contato com a Equipe de Elaboração.</p>
<p>5. As necessidades levantadas comporão o inventário a ser consolidado e priorizado no ${esc(p.sigla)}, com deliberação do ${esc(p.comiteSigla ? `${p.comite} (${p.comiteSigla})` : p.comite)}.</p>
<p>Cordialmente,</p><p>[assinatura]</p><p>${esc(lc.coord || '[Coordenador da Equipe de Elaboração]')}</p><h3>Anexo · Unidades consultadas</h3><ul>${all('camp').filter(x => x.unidade).sort((a, b) => String(a.unidade).localeCompare(String(b.unidade), 'pt-BR', {numeric: true})).map(x => `<li>${esc(x.unidade)}</li>`).join('')}</ul>`;
  return save(`${fnm('oficio circular levantamento ' + (c.ciclo || p.sigla))}.docx`, htmlDocx(h, docCab(`Ofício-circular · levantamento de necessidades`), false));
};
// --- gerador de cronograma
PACT.gcAbrir = () => { S.gc = gcPadrao(); render(); setTimeout(() => $('#gc')?.scrollIntoView({block: 'start'})); };
PACT.gcFechar = () => { S.gc = null; render(); };
PCH.gc = (el, v) => { const k = el.dataset.k; S.gc[k] = k === 'prazo' ? Math.max(1, Math.round(+v) || 120) : v; render(); };
// ===== Arquivos anexados =====
function baixarBlob(blob, nome) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); }
PCH.arqEnviar = async el => {
  const fs = [...(el.files || [])], alvo = el.dataset.alvo, k = 'arq:' + alvo; el.value = ''; if (!fs.length || !alvo) return;
  S.busy[k] = true; render(); let n = 0;
  try { for (const f of fs) { await arquivoGuardar(f, alvo); n++; } toast(n === 1 ? 'Arquivo anexado' : `${n} arquivos anexados`); }
  catch (e) { console.error(e); toast(e.aviso ? e.message : 'Não foi possível anexar o arquivo: ' + (e.message || 'erro')); }
  finally { S.busy[k] = false; render(); }
};
PACT.arqAbrir = async b => { try { toast('Baixando o arquivo…'); const {blob, nome} = await arquivoBlob(b.dataset.id); baixarBlob(blob, nome); } catch (e) { console.error(e); toast(e.message || 'Não foi possível abrir o arquivo'); } };
PACT.arqExcluir = async b => { try { await arquivoExcluir(b.dataset.id); toast('Arquivo excluído'); } catch (e) { console.error(e); toast(e.message || 'Não foi possível excluir o arquivo'); } };
// ===== 1.8: ato de aprovação do Plano de Trabalho =====
PCH.ato1Pub = async (el, v) => { const pt = S.d.pt || {}; await updD('ato1', {publicacao: v}); if (v && !pt.marco0) { await updD('pt', {marco0: v}); const n = await cronoCalc(); toast(`Dia 0 do cronograma: ${dt(v)}${n ? ` · ${n} etapas recalculadas` : ''}`); } };
PACT.ato1Dia0 = async () => { const v = (S.d.ato1 || {}).publicacao; if (!v) return; await updD('pt', {marco0: v}); const n = await cronoCalc(); toast(`Dia 0 do cronograma: ${dt(v)}${n ? ` · ${n} etapas recalculadas` : ''}`); };
PACT.ato1Docx = () => save(`${fnm('minuta portaria aprovacao plano de trabalho ' + (cfg().ciclo || P().sigla))}.docx`, htmlDocx(inst(portariaAprovPTHTML()), docCab('Minuta de portaria · aprovação do Plano de Trabalho'), false));
// reprogramação do cronograma (depois do G1): edita numa cópia (S.rep) e grava só as etapas que mudaram
PACT.repAbrir = () => { S.rep = {motivo: '', rows: Object.fromEntries(all('crono').map(x => [x.id, {inicio: x.inicio || '', fim: x.fim || ''}]))}; render(); };
PACT.repCancelar = () => { S.rep = null; render(); };
PCH.repData = (el, v) => { const r = S.rep && S.rep.rows[el.dataset.id]; if (!r) return; r[el.dataset.k] = v; if (el.dataset.k === 'inicio' && v && r.fim && r.fim < v) r.fim = v; render(); };
PCH.repMotivo = (el, v) => { if (S.rep) { S.rep.motivo = cut(v, 600); render(); } };
PACT.repAprov = b => { const x = S.c.crono.get(b.dataset.id); if (S.rep && x) { S.rep.rows[b.dataset.id] = cronoAprov({...x, id: b.dataset.id}); render(); } };
PACT.repTudoAprov = () => { if (!S.rep) return; for (const x of all('crono')) S.rep.rows[x.id] = cronoAprov(x); render(); };
PACT.repUtil = () => { if (!S.rep) return; let n = 0; for (const r of Object.values(S.rep.rows)) if (r.fim && semExpediente(r.fim)) { r.fim = proxUtil(r.fim); n++; } toast(n ? `${n} ${n === 1 ? 'término passou' : 'términos passaram'} para o próximo dia útil` : 'Nenhum término em dia sem expediente'); render(); };
PACT.repGravar = async () => {
  const E = S.rep, C = all('crono').sort(cronoOrd); if (!E) return; const V = repValidar(C, E.rows);
  if (V.erros.length) { toast(V.erros[0]); return; } if (!String(E.motivo || '').trim()) { toast('Informe o motivo da reprogramação'); return; }
  const M = C.filter(x => repMudou(x, E.rows[x.id] || x)); if (!M.length && !Object.keys(E.exec || {}).length) { toast('Nenhuma data mudou'); return; }
  for (const x of M) { const r = E.rows[x.id], a = cronoAprov(x); await upd('crono', x.id, {inicio: r.inicio || '', fim: r.fim || '', reprog: (r.inicio || '') !== (a.inicio || '') || (r.fim || '') !== (a.fim || '')}); }
  const ent = {em: new Date().toISOString(), motivo: E.motivo.trim(), mudancas: M.map(x => ({etapa: x.etapa || '', de: [x.inicio || '', x.fim || ''], para: [E.rows[x.id].inicio || '', E.rows[x.id].fim || '']}))};
  for (const [id, e] of Object.entries(E.exec || {})) if (S.c.crono.has(id)) await upd('crono', id, e);
  await updD('reprog', {hist: [...((S.d.reprog || {}).hist || []), ent]});
  S.rep = null; toast(`Cronograma reprogramado: ${M.length} ${M.length === 1 ? 'etapa' : 'etapas'}`); render();
};
PACT.cronoUtil = async () => {
  let n = 0;
  for (const {x, k} of cronoForaDoExpediente(all('crono'))) { const cur = S.c.crono.get(x.id) || x, p = {[k]: proxUtil(cur[k])}; if (k === 'inicio' && cur.fim && cur.fim < p.inicio) p.fim = proxUtil(p.inicio); await upd('crono', x.id, p); n++; }
  toast(n ? `${n} ${n === 1 ? 'data passou' : 'datas passaram'} para o próximo dia útil` : 'Nada a ajustar');
};
PACT.gcGravar = async () => {
  const g = S.gc, r = gcGerar(g); if (!r.rows.length) return; let n = 0;
  for (const x of all('crono')) { await del('crono', x.id); if (++n % 15 === 0) await sleep(300); }
  const pt = S.d.pt || {};
  await updD('pt', {marco0: r.dia0, prazoGlobal: r.prazo, susp: g.recesso ? (String(pt.susp || '').trim() || RECESSO) : '', marcoDesc: pt.marcoDesc || 'publicação do ato que aprova o Plano de Trabalho', inicioEl: r.dia0, fimEl: diaDataX(r.dia0, r.envio, r.S2)});
  for (const x of r.rows) { await put('crono', nid(), {etapa: x.etapa, marco: x.marco, diaIni: x.diaIni, diaFim: x.diaFim, inicio: x.inicio, fim: x.fim, resp: x.resp, ord: x.ord}); if (++n % 15 === 0) await sleep(300); }
  S.gc = null; toast(`Cronograma com ${r.rows.length} etapas gravado; ajuste o que precisar`);
};
// --- importação do plano de trabalho e contagem em dias
PCH.ptMarco = async (el, v) => { await updD('pt', {[el.dataset.k]: el.dataset.k === 'susp' ? cut(v, 400) : el.dataset.k === 'naoUteis' ? cut(v, 3000) : v}); const n = await cronoCalc(); if (n) toast(`${n} etapas recalculadas`); };
PACT.ptImpAbrir = () => { S.ptImp = {sel: {}, sub: false}; render(); setTimeout(() => $('#pti')?.scrollIntoView({block: 'start'})); };
PACT.ptImpFechar = () => { S.ptImp = null; render(); };
PACT.ptiLer = () => { const t = ($('#pti-txt') || {}).value || ''; if (t.trim().length < 40) { toast('Cole o texto do documento'); return; } S.ptImp = {sel: {}, sub: !S.c.crono.size, r: ptParse(t), nome: 'Texto colado'}; render(); };
PCH.ptiArq = async el => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return; S.busy.pti = true; render();
  try { const buf = await f.arrayBuffer(), t = /\.docx$/i.test(f.name) ? docxTexto(await unzipTxt(buf, 'word/document.xml') || '') : /\.pdf$/i.test(f.name) ? await pdfTexto(buf) : new TextDecoder().decode(buf); S.ptImp = {sel: {}, sub: !S.c.crono.size, r: ptParse(t), nome: f.name, arq: f, guardar: true}; }
  catch (e) { console.error(e); toast(/\.pdf$/i.test(f.name) ? 'Não foi possível ler o PDF; copie o texto e cole no campo' : 'Não foi possível ler o arquivo'); }
  finally { S.busy.pti = false; render(); }
};
PCH.ptiSel = (el, v) => { S.ptImp.sel[el.dataset.k] = !!v; };
PCH.ptiSub = (el, v) => { S.ptImp.sub = !!v; };
PCH.ptiGuardar = (el, v) => { S.ptImp.guardar = !!v; };
PACT.ptiGravar = async () => {
  const I = S.ptImp, r = I.r, on = k => I.sel[k] !== false; let n = 0;
  if (on('ciclo') && r.ciclo) await updD('ciclo', {ciclo: r.ciclo, inicio: r.inicio, fim: r.fim});
  if (on('escopo') && r.escopo) await updD('ciclo', {escopo: cut(r.escopo, 2000)});
  const pt = {};
  for (const k of ['objetivo', 'premissas', 'restricoes', 'comunicacao', 'produtos', 'riscosEl', 'sucesso']) if (on(k) && r[k]) pt[k] = cut(r[k], 4000);
  if (on('ato') && r.ato) pt.atoEquipe = r.ato;
  if (on('contagem')) { if (r.marcoDesc) pt.marcoDesc = r.marcoDesc; if (r.prazoGlobal) pt.prazoGlobal = r.prazoGlobal; if (r.susp) pt.susp = r.susp; }
  if (Object.keys(pt).length) await updD('pt', pt);
  if (on('equipe')) { const ex = new Set(all('equipe').map(e => norm(e.nome))); for (const e of r.equipe) if (!ex.has(norm(e.nome))) { await put('equipe', nid(), {nome: e.nome, papel: e.papel, unidade: '', contato: ''}); if (++n % 15 === 0) await sleep(300); } }
  if (on('docs')) { const ex = new Set(all('docref').map(x => norm(x.titulo))); for (const t of r.docs) if (!ex.has(norm(t))) { await put('docref', nid(), {titulo: t, tipo: /^lei/i.test(t) ? 'lei' : /^decreto/i.test(t) ? 'decreto' : /^(portaria|resolu)/i.test(t) ? 'portaria' : 'plano', uso: ''}); if (++n % 15 === 0) await sleep(300); } }
  if (on('crono') && r.crono.length) {
    if (I.sub) for (const x of all('crono')) { await del('crono', x.id); if (++n % 15 === 0) await sleep(300); }
    for (const x of r.crono) { await put('crono', nid(), {etapa: cut(x.etapa, 200), resp: cut(x.resp, 80), marco: x.marco, diaIni: x.diaIni, diaFim: x.diaFim, inicio: x.inicio, fim: x.fim, ord: x.ord}); if (++n % 15 === 0) await sleep(300); }
    await cronoCalc();
  }
  let ag = '';
  if (I.arq && I.guardar) { try { await arquivoGuardar(I.arq, /portaria/i.test(I.arq.name) && !r.objetivo ? 'ato1' : 'pt'); ag = ' e arquivo guardado'; } catch (e) { console.error(e); ag = '; o arquivo não foi guardado: ' + (e.message || 'erro'); } }
  S.ptImp = null; toast('Importação gravada' + ag + '; confira 1.1, 1.2, 1.4 e o cronograma');
};
async function impPub(f) {
  try {
    toast('Lendo o documento…'); const buf = await f.arrayBuffer(), t = /\.docx$/i.test(f.name) ? docxTexto(await unzipTxt(buf, 'word/document.xml') || '') : await pdfTexto(buf);
    if (!t.trim()) { toast('Não consegui extrair texto do arquivo (PDF digitalizado?). Cole a tabela no campo.'); return; }
    const r = pubParse(t);
    if (r.itens.length < 2) { toast('Não encontrei iniciativas, metas ou ações com código no documento. Copie a tabela do plano e cole no campo.'); return; }
    const I = impRows(r.rows), nao = r.itens.filter(x => /n[aã]o\s+prioriz/i.test(x.st)).length;
    I.pub = {nome: f.name, plano: r.plano, nao, ign: r.ign}; I.soPrio = nao > 0; S.imp = I; render(); setTimeout(() => $('#imp')?.scrollIntoView({block: 'start'}));
  } catch (e) { fail(e); }
}
PCH.impSoPrio = el => { S.imp.soPrio = el.checked; render(); };
PACT.antRelPrint = () => imprimir(inst(antRelCapa() + antRelHTML().replace(/<h1>[^<]*<\/h1>/, '')), `Relatório de avaliação do ${antNome()}`);
PACT.antRelDocx = () => save(`${fnm('relatorio de avaliacao ' + antNome())}.docx`, htmlDocx(inst(antRelCapa() + antRelHTML().replace(/<h1>[^<]*<\/h1>/, '')), docCab(`Relatório de avaliação do ${antNome()}`), true));
PACT.cadDocx = () => { if (!frentes().length) { toast('Cadastre as frentes antes de gerar o caderno'); return; } save(`${fnm('caderno de trabalho do diagnostico ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(cadHTML()), docCab('Caderno de Trabalho do Diagnóstico'), true)); };
PCH.cadArq = async el => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; try { const xml = await unzipTxt(await f.arrayBuffer(), 'word/document.xml'); if (!xml) { toast('O arquivo não parece um DOCX'); return; } const Q = cadLer(docxTabelas(xml)); if (!Q.length) { toast('Nenhum quadro do caderno foi reconhecido no arquivo'); return; } S.cad = {nome: f.name, Q, on: Object.fromEntries(Q.map(x => [x.k, true]))}; render(); } catch (e) { fail(e); } };
PCH.cadOn = el => { S.cad.on[el.dataset.k] = el.checked; };
PACT.cadCancelar = () => { S.cad = null; render(); };
PACT.cadGravar = async () => {
  const C = S.cad; if (!C || ro()) return; let novos = 0, atu = 0, ign = 0;
  const up = async (col, cur, o) => { if (cur) { if (Object.keys(o).length) { await upd(col, cur.id, o); atu++; } } else { await put(col, nid(), {...(DEF[col] || {}), ...o}); novos++; } };
  for (const {k, itens} of C.Q) { if (!C.on[k]) continue;
    for (const r of itens) { const o = {};
      if (k === 'ant') { if (!r['Código'] && !r['Iniciativa']) { ign++; continue; } const cur = all('ant').find(i => r['Código'] && norm(i.codigo) === norm(r['Código'])); cadSet(o, 'codigo', r['Código']); cadSet(o, 'descricao', r['Iniciativa']); const st = keyDe(ANT_ST, r['Situação final']); if (st !== null) cadSet(o, 'status', st); cadSet(o, 'execucao', numDe(r['Execução (%)'], 0, 100)); cadSet(o, 'motivos', multiDe(ANT_MOT, r['Motivos'])); cadSet(o, 'resultados', multiDe(ANT_RES, r['Resultados'])); cadSet(o, 'pendencias', String(r['Demandas pendentes'] || '').split(/[;\n]+/).map(x => x.trim()).filter(Boolean).join('\n')); const dc = keyDe(ANT_DEC, r['Recomendação']); if (dc) o.decisao = dc; cadSet(o, 'justificativa', r['Justificativa']); await up('ant', cur, o); }
      else if (k === 'obj') { if (!r['Objetivo']) { ign++; continue; } const cur = all('obj').find(x => r['Código'] && norm(x.codigo) === norm(r['Código'])); cadSet(o, 'codigo', r['Código']); cadSet(o, 'descricao', r['Objetivo']); cadSet(o, 'origem', keyDe(OBJ_ORIG, r['Origem']) || (r['Origem'] ? 'OUTRO' : '')); await up('obj', cur, o); }
      else if (k === 'swot') { const q = keyDe(QN, r['Quadrante']); if (!q || !r['Fator']) { ign++; continue; } const cur = all('swot').find(x => x.q === q && norm(x.texto) === norm(r['Fator'])); o.q = q; o.texto = r['Fator']; cadSet(o, 'rel', numDe(r['Relevância (1 a 3)'], 1, 3)); await up('swot', cur, o); }
      else if (k === 'pes') { if (!r['Perfil']) { ign++; continue; } const vi = keyDe(SEL(F_PES, 'vinculo'), r['Vínculo']); const cur = all('pes').find(x => norm(x.perfil) === norm(r['Perfil']) && (!vi || x.vinculo === vi)); o.perfil = r['Perfil']; cadSet(o, 'vinculo', vi); cadSet(o, 'qtd', brNum(r['Pessoas'])); cadSet(o, 'horas', brNum(r['Horas úteis/ano'])); cadSet(o, 'proj', brNum(r['% em projetos'])); await up('pes', cur, o); }
      else if (k === 'con') { if (!r['Contrato'] && !r['Objeto']) { ign++; continue; } const cur = all('con').find(x => r['Contrato'] && norm(x.numero) === norm(r['Contrato'])); cadSet(o, 'numero', r['Contrato']); cadSet(o, 'objeto', r['Objeto']); cadSet(o, 'fornecedor', r['Fornecedor']); cadSet(o, 'termino', dataDe(r['Término'])); cadSet(o, 'valor', brNum(r['Valor anual (R$)'])); await up('con', cur, o); }
      else if (k === 'ati') { if (!r['Sistema ou ativo']) { ign++; continue; } const cur = all('ati').find(x => norm(x.nome) === norm(r['Sistema ou ativo'])); o.nome = r['Sistema ou ativo']; cadSet(o, 'tipo', keyDe(SEL(F_ATI, 'tipo'), r['Tipo'])); cadSet(o, 'situacao', keyDe(SEL(F_ATI, 'situacao'), r['Situação'])); await up('ati', cur, o); }
      else if (k === 'comp') { if (!r['Competência']) { ign++; continue; } const cur = all('comp').find(x => norm(x.competencia) === norm(r['Competência']) && norm(x.area) === norm(r['Área ou perfil'])); o.competencia = r['Competência']; cadSet(o, 'area', r['Área ou perfil']); cadSet(o, 'atual', numDe(r['Nível atual (1 a 5)'], 1, 5)); cadSet(o, 'req', numDe(r['Nível requerido (1 a 5)'], 1, 5)); cadSet(o, 'pessoas', brNum(r['Pessoas a capacitar'])); cadSet(o, 'origem', keyDe(COMP_ORIG, r['Origem da lacuna'])); cadSet(o, 'prio', keyDe(PRIO, r['Prioridade'])); await up('comp', cur, o); }
      else if (k === 'camp') { if (!r['Unidade']) { ign++; continue; } const u = unMatch(r['Unidade']), cur = all('camp').find(x => norm(x.unidade) === norm(u)); o.unidade = u; cadSet(o, 'tecnica', keyDe(SEL(F_CAMP, 'tecnica'), r['Canal'])); cadSet(o, 'responsavel', r['Responsável na Equipe']); cadSet(o, 'focal', r['Ponto focal']); cadSet(o, 'enviado', dataDe(r['Envio'])); cadSet(o, 'prazo', dataDe(r['Prazo'])); cadSet(o, 'resposta', dataDe(r['Resposta'])); cadSet(o, 'obs', r['Observação']); if (!cur && !Object.keys(o).some(x => x !== 'unidade')) { ign++; continue; } await up('camp', cur, o); }
      else if (k === 'nec') { if (!r['Necessidade']) { ign++; continue; } if (locked()) { ign++; continue; } const u = r['Unidade'] ? unMatch(r['Unidade']) : '', cur = necs().find(n => r['Código'] && norm(n.codigo) === norm(r['Código'])) || necs().find(n => norm(n.titulo) === norm(r['Necessidade']) && (!u || n.unidade === u));
        cadSet(o, 'titulo', cut(r['Necessidade'], 200)); cadSet(o, 'descricao', r['Problema ou oportunidade']); cadSet(o, 'unidade', u); cadSet(o, 'tipo', tipoDe(r['Tipo'])); for (const [c2, f2] of [['Gravidade (1 a 5)', 'g'], ['Urgência (1 a 5)', 'u'], ['Tendência (1 a 5)', 't']]) cadSet(o, f2, numDe(r[c2], 1, 5));
        const al = objs().filter(x => x.codigo && new RegExp('(^|[^\\w-])' + x.codigo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\w-])', 'i').test(r['Objetivo (código)'] || '')).map(x => ({o: x.id, j: 'Indicado no levantamento'}));
        if (cur) { if (al.length) o.alin = [...(cur.alin || []), ...al.filter(a => !(cur.alin || []).some(b => b.o === a.o))]; await upd('nec', cur.id, o); atu++; }
        else { const [codigo] = await nextCode(1); await put('nec', nid(), {status: 'registrada', g: 3, u: 3, t: 3, alin: al, deps: [], criado: now(), por: S.uid || '', tipo: '', unidade: '', origem: 'levantamento', ...o, codigo}); novos++; } }
    }
  }
  S.cad = null; toast(`Caderno importado: ${novos} novos, ${atu} atualizados${ign ? `, ${ign} linhas ignoradas` : ''}`); render();
};
PACT.indAdd = async b => { const id = nid(); (S.avOpen = S.avOpen || new Set()).add('ind:' + id); await put('ind', id, {codigo: nextInd(), nome: '', obj: b.dataset.o || '', tipo: 'percentual', pol: 'maior', per: 'anual', mst: ''}); };
PACT.indMed = async b => { (S.avOpen = S.avOpen || new Set()).add('ind:' + b.dataset.id); await put('indmed', nid(), {ind: b.dataset.id, periodo: String(new Date().getFullYear()), valor: '', obs: ''}); };
PCH.petiArq = async el => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; try { toast('Lendo o documento…'); const buf = await f.arrayBuffer(), t = /\.docx$/i.test(f.name) ? docxTexto(await unzipTxt(buf, 'word/document.xml') || '') : /\.pdf$/i.test(f.name) ? await pdfTexto(buf) : new TextDecoder().decode(buf); const r = petiParse(t); if (!r.ind.length && !r.obj.length) { toast('Não encontrei objetivos (OETI) nem indicadores (ITI) no documento'); return; } S.petiImp = {...r, arq: f.name}; render(); } catch (e) { fail(e); } };
PACT.petiCancelar = () => { S.petiImp = null; render(); };
PACT.petiGravar = async () => {
  const R = S.petiImp; if (!R || ro()) return; const ids = {}; let no = 0, ni = 0;
  for (const o of R.obj) { const cur = all('obj').find(x => norm(x.codigo) === norm(o.codigo)), v = {codigo: o.codigo, descricao: o.titulo, origem: 'TIC', persp: o.persp || '', pei: cut(o.pei, 300), detalhe: cut(o.objetivo, 1000)}; if (cur) { await upd('obj', cur.id, v); ids[o.codigo] = cur.id; } else { const id = nid(); await put('obj', id, v); ids[o.codigo] = id; } no++; }
  for (const x of R.ind) { const cur = inds().find(y => norm(y.codigo) === norm(x.codigo)), v = {codigo: x.codigo, nome: x.nome, obj: ids[x.obj] || (all('obj').find(o => norm(o.codigo) === norm(x.obj)) || {}).id || '', descricao: cut(x.descricao, 1500), formula: cut(x.formula, 1500), obs: cut(x.observacao, 600), escala: cut(x.escala, 1500), metaPeti: cut(x.meta, 300)};
    const fx = {tipo: x.tipo, pol: x.pol, per: x.per}; if (x.fonte) fx.fonte = cut(x.fonte, 200); if (x.resp) fx.resp = cut(x.resp, 200); if (x.base) fx.base = cut(x.base, 100);
    if (cur) await upd('ind', cur.id, {...v, ...Object.fromEntries(Object.entries(fx).filter(([k]) => !cur[k]))}); else await put('ind', nid(), {...v, ...fx, mst: ''}); ni++; }
  await updD('peti', {doc: cut(R.arq, 160), importado: today(), ...(R.nome && !(S.d.peti || {}).nome ? {nome: R.nome} : {})});
  S.petiImp = null; toast(`${no} objetivos e ${ni} indicadores gravados`); render();
};
PACT.indDocx = () => save(`${fnm('indicadores de ti ' + petiNome())}.docx`, htmlDocx(inst(indDocHTML()), docCab(`Indicadores de TI do ${petiNome()}`), true));
PACT.indPrint = () => imprimir(inst(indDocHTML()), `Indicadores de TI do ${petiNome()}`);
PACT.compSug = b => put('comp', nid(), {...DEF.comp, competencia: b.dataset.t, origem: b.dataset.o});
PACT.capAdd = () => { const id = nid(); S.focus = {id: `f-cap-${id}-titulo`, t: Date.now()}; return put('cap', id, {...DEF.cap, codigo: nextCap(), titulo: '', ano: anos()[0] || ''}); };
PACT.capDeComp = b => { const c = S.c.comp.get(b.dataset.id); if (!c) return; const id = nid(); S.focus = {id: `f-cap-${id}-titulo`, t: Date.now()}; return put('cap', id, {...DEF.cap, codigo: nextCap(), titulo: `Capacitação em ${c.competencia || ''}`.trim(), comp: c.id, vagas: +c.pessoas || 1, ano: anos()[0] || ''}); };
PACT.capMigrar = async () => { if (ro()) return; const L = all('pplan').filter(p => p.forma === 'capacitacao'); let n = 0; for (const p of L) { const q = +p.qtd || 1; await put('cap', nid(), {...DEF.cap, codigo: nextCap(), titulo: p.perfil || 'Capacitação', vagas: q, ano: p.ano || '', custoUn: p.custo ? Math.round(100 * (+p.custo) / q) / 100 : '', acao: p.acao || ''}); await del('pplan', p.id); n++; } toast(`${n} capacitações trazidas do plano de pessoal`); };
PACT.capDocx = () => save(`${fnm('plano de capacitacao de tic ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(capDocHTML()), docCab('Plano de Capacitação de TIC'), true));
PACT.capPrint = () => imprimir(inst(capDocHTML()), 'Plano de Capacitação de TIC');
PACT.reuAdd = async b => { const tp = b.dataset.t || 'outra', inst = REU_TEC.has(tp) ? 'tecnica' : 'comite', id = nid(), i = reuInst({inst}); (S.avOpen = S.avOpen || new Set()).add('reun:' + id); await put('reun', id, {tipo: tp, inst, data: '', hora: '', local: '', numero: '', sit: 'agendada', pauta: pautaPadrao(tp).join('\n'), part: i.membros || '', conv: reuEquipe(), dec: '', ress: '', enc: '', doc: '', relator: '', numDelib: ''}); };
PACT.reuPauta = b => { const r = S.c.reun.get(b.dataset.id); if (r) return upd('reun', r.id, {pauta: pautaPadrao(r.tipo).join('\n')}); };
PACT.reuPart = b => { const r = S.c.reun.get(b.dataset.id); if (r) return upd('reun', r.id, {part: reuInst(r).membros || ''}); };
PACT.reuDocx = b => { const r = all('reun').find(x => x.id === b.dataset.id); if (!r) return; const [l, fn] = REU_DOC[b.dataset.k], i = reuInst(r), lb = b.dataset.k === 'delib' && i.t ? 'Minuta de manifestação técnica' : l; return save(`${fnm(`${lb} ${i.sig} ${r.data || ''} ${REU_T[r.tipo] || ''}`)}.docx`, htmlDocx(inst(fn(r)), docCab(`${lb} · ${i.sig}`), b.dataset.k === 'dossie')); };
PACT.reuPrint = b => { const r = all('reun').find(x => x.id === b.dataset.id); if (r) imprimir(inst(reuDossieHTML(r)), `Dossiê · ${reuInst(r).sig}`); };
PACT.cobCopiar = b => { const c = all('camp').find(x => x.id === b.dataset.id); if (!c) return; const m = cobTexto(c, b.dataset.e); return copyText(`Assunto: ${m.a}\n\n${m.b}`); };
PACT.cobReg = async b => { const c = all('camp').find(x => x.id === b.dataset.id); if (!c || ro()) return; await upd('camp', c.id, {lembretes: [...(c.lembretes || []), {e: b.dataset.e, em: today()}]}); toast(`${COB_ET[b.dataset.e]} registrado para ${c.unidade}`); };
PACT.cobLote = b => { const e = b.dataset.e, A = all('camp').filter(c => c.unidade && (c.enviado || campSt(c)[2] === 'resp')).filter(c => { const x = cobProx(c); return x && x.hoje && x.e === e; }), cf = cobCfg(), l = levCfg(), cs = cicloS();
  const bcc = A.map(c => cobDest(c, e)).filter(Boolean), sem = A.filter(c => !cobDest(c, e)).map(c => c.unidade);
  const a = `${cs} – ${e === 'val' ? 'validação das necessidades levantadas' : 'levantamento de necessidades de TIC'}`;
  const corpo = e === 'val' ? `Prezados(as),\n\nAgradecemos a participação no levantamento de necessidades de TIC para o ${cs}. Cada unidade receberá em seguida a lista consolidada das suas necessidades, para conferência em ${cf.prazoVal} dias.\n\nAtenciosamente,\n${cf.assin}` : `Prezados(as),\n\nLembramos que as respostas ao levantamento de necessidades de tecnologia da informação e comunicação para o ${cs}${l.oficio ? `, solicitado pelo Ofício-Circular nº ${l.oficio}` : ''}, devem ser enviadas no prazo fixado${l.ato ? ` no art. 8º da ${l.ato}` : ''}. Se a resposta da sua unidade já foi enviada, por favor desconsidere esta mensagem.\n\nSe for mais prático, podemos registrar as necessidades numa conversa rápida de 30 minutos.\n\nAtenciosamente,\n${cf.assin}`;
  if (sem.length) toast(`Sem e-mail: ${sem.join(', ')}`);
  window.open(`mailto:?bcc=${encodeURIComponent(bcc.join(';'))}&subject=${encodeURIComponent(a)}${cf.cc ? '&cc=' + encodeURIComponent(cf.cc) : ''}&body=${encodeURIComponent(corpo)}`, '_blank');
};
PACT.cobQuadro = () => copyText([COB_H, ...cobLinhas()].map(r => r.join('\t')).join('\n'));
PACT.cobDocx = () => { const k = levKpi(), cs = cicloS(), L = cobLinhas(); const h = `<h1>Situação do levantamento de necessidades</h1><p>${esc(cs)} · posição em ${esc(dt(today()))}.</p><p>Responderam ${k.resp} de ${k.alvo} unidades (${k.part}%), frente à meta de ${k.meta}%. ${k.venc} ${k.venc === 1 ? 'unidade está' : 'unidades estão'} com prazo vencido e ${k.nc} ainda não ${k.nc === 1 ? 'foi contatada' : 'foram contatadas'}.</p>` + tbl(COB_H, L).replace('<table', '<table data-w="18,13,9,9,10,24,17"'); return save(`${fnm('cobranca do levantamento ' + today())}.docx`, htmlDocx(inst(h), docCab('Situação do levantamento'), false)); };
PACT.pmConsPad = () => updD('pubmin', {consid: pmConsPad().join('\n')});
PACT.pmDocx = () => save(`${fnm('minuta portaria aprovacao ' + cicloS())}.docx`, htmlDocx(inst(pmHTML(true)), docCab(`Minuta de portaria · aprovação do ${cicloS()}`), false));
PACT.pmDocxSo = () => save(`${fnm('minuta portaria aprovacao ' + cicloS() + ' sem anexos')}.docx`, htmlDocx(inst(pmHTML(false)), docCab(`Minuta de portaria · aprovação do ${cicloS()}`), false));
PACT.pmPrint = () => imprimir(inst(pmHTML(false)), `Minuta de portaria · aprovação do ${cicloS()}`);
PACT.apresPptx = b => { const kind = b.dataset.k || 'plano', reu = b.dataset.id ? all('reun').find(x => x.id === b.dataset.id) : null; return save(`${fnm(apresTit(kind) + (reu && reu.data ? ' ' + reu.data : ''))}.pptx`, pptxBlob(apresSlides(kind, reu), apresTit(kind))); };
PACT.apresPdf = b => { const kind = b.dataset.k || 'plano', f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f); const d = f.contentDocument; d.open(); d.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(apresTit(kind))}</title><style>@page{size:13.333in 7.5in;margin:0}body{margin:0}${SL_CSS}.sl{page-break-after:always;break-after:page}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>${apresSlides(kind).map(slideHTML).join('')}</body></html>`); d.close(); setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('O navegador bloqueou a impressão; baixe o PPTX'); } setTimeout(() => f.remove(), 120000); }, 400); };
PACT.apresVer = b => { S.apresVer = S.apresVer === b.dataset.k ? null : b.dataset.k; render(); };
PCH.andFase = el => { const cur = S.andF || AND_FASES, f = el.value; S.andF = AND_FASES.filter(x => x === f ? el.checked : cur.includes(x)); render(); };
const andSel = () => S.andF || AND_FASES;
PACT.andPrint = () => imprimir(inst(andamentoHTML(andamentoDados(andSel()))), 'Relatório de andamento do PDTIC');
PACT.andDocx = () => save(`${fnm('relatorio de andamento ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(andamentoHTML(andamentoDados(andSel()))), docCab('Relatório de andamento do PDTIC'), false));
PACT.cobPrint = () => imprimir(inst(cobDocHTML()), 'Mapa de cobertura do Diagnóstico');
PACT.cobDocx = () => save(`${fnm('mapa de cobertura do diagnostico ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(cobDocHTML()), docCab('Mapa de cobertura do Diagnóstico'), false));
PACT.avlEquipe = async () => { const tem = new Set(avls().map(v => norm(v.nome))); let n = 0; for (const e of equipeOrd()) if (String(e.nome || '').trim() && !tem.has(norm(e.nome))) { await put('avl', nid(), {nome: e.nome, funcao: funcaoEq(e) || PAPEL[e.papel] || ''}); n++; } toast(n ? `${n} ${n > 1 ? 'integrantes incluídos' : 'integrante incluído'} como avaliadores` : 'A equipe já está entre os avaliadores'); };
PCH.avSel = el => { S.f.av = el.value; render(); };
const avAtual = () => S.f.av && S.c.avl.has(S.f.av) ? S.f.av : (avls()[0] || {}).id;
PCH.avNota = el => { const av = avAtual(), n = el.dataset.n; if (!av || !n) return; return upd('aval', avKey(av, n), {av, nec: n, [el.dataset.k]: el.value ? +el.value : ''}); };
PCH.avObs = el => { const av = avAtual(), n = el.dataset.n; if (!av || !n) return; return upd('aval', avKey(av, n), {av, nec: n, obs: el.value}); };
const avFormBlob = v => htmlDocx(inst(avFormHTML(v)), docCab('Formulário de avaliação das necessidades'), false);
PACT.avForm = b => { const v = S.c.avl.get(b.dataset.av); if (!v) return; return save(`${fnm('formulario de avaliacao ' + (v.nome || v.id))}.docx`, avFormBlob({...v, id: b.dataset.av})); };
PACT.avFormTodos = async () => { const V = avls(); if (!V.length) return; const files = []; for (const v of V) files.push({name: `${fnm('formulario de avaliacao ' + (v.nome || v.id))}.docx`, data: new Uint8Array(await avFormBlob(v).arrayBuffer())}); return save(`${fnm('formularios de avaliacao ' + (cfg().ciclo || ''))}.zip`, zipStore(files, 'application/zip')); };
PCH.avArq = async el => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; try {
  const xml = await unzipTxt(await f.arrayBuffer(), 'word/document.xml'); if (!xml) { toast('O arquivo não parece um DOCX'); return; }
  const r = avLer(docxTabelas(xml), docxTexto(xml)), av = r.av && S.c.avl.has(r.av) ? r.av : avAtual(), v = S.c.avl.get(av);
  if (!v) { toast('Cadastre o avaliador antes de importar'); return; }
  if (!r.itens.length) { toast('Nenhuma nota reconhecida no formulário'); return; }
  for (const o of r.itens) await upd('aval', avKey(av, o.nec), {av, nec: o.nec, g: o.g, u: o.u, t: o.t, obs: o.obs});
  S.f.av = av; toast(`${r.itens.length} ${r.itens.length > 1 ? 'necessidades avaliadas' : 'necessidade avaliada'} por ${v.nome || 'avaliador'} importadas${r.av && r.av !== av ? ' (código do formulário não encontrado: usado o avaliador escolhido)' : ''}`); render();
} catch (e) { fail(e); } };
PACT.avRelDocx = () => save(`${fnm('consolidacao das notas dos avaliadores ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(avRelHTML()), docCab('Consolidação das notas dos avaliadores'), false));
PACT.avRelPrint = () => imprimir(inst(avRelHTML()), 'Consolidação das notas dos avaliadores');
PACT.bibPad = async () => {
  let n = 0; const tem = new Set(all('acpad').map(a => norm(a.modelo) + '|' + norm(a.descricao)));
  for (const [mod, L] of Object.entries(ACPAD_PAD)) for (const [i, [descricao, tipo, dias, horas]] of L.entries()) if (!tem.has(norm(mod) + '|' + norm(descricao))) { await put('acpad', nid(), {modelo: mod, ordem: i + 1, descricao, tipo, dias, horas}); n++; }
  const temR = new Set(all('rpad').map(r => norm(r.descricao)));
  for (const [descricao, categoria, prob, imp, resposta, plano] of RPAD_PAD) if (!temR.has(norm(descricao))) { await put('rpad', nid(), {descricao, categoria, prob: String(prob), imp: String(imp), resposta, plano}); n++; }
  toast(n ? `${n} itens incluídos na biblioteca` : 'A biblioteca padrão já está completa');
};
PCH.metaModelo = async el => {
  const mod = el.value, m = S.c.meta.get(el.dataset.id); el.value = ''; if (!mod || !m) return;
  const L = modelosAcao().get(mod) || [], A = all('acao').filter(a => a.meta === el.dataset.id), ult = A.map(a => a.fim).filter(Boolean).sort().pop();
  const ini = ult ? addDias(ult, 1) : [cfg().inicio, today()].filter(Boolean).sort().pop();
  let n = A.length;
  // as etapas do modelo ficam encadeadas: cada uma depende da anterior (a primeira, da última ação da meta)
  let ant = (A.find(a => a.fim === ult) || {}).id || '';
  for (const x of seqModelo(L, ini)) ant = await criarAcao(el.dataset.id, {descricao: x.a.descricao, tipo: x.a.tipo || 'projeto', horas: x.a.horas || '', inicio: x.inicio, fim: x.fim, resp: unTIC(), dep: ant ? [ant] : []}, ++n, m.codigo);
  toast(`${L.length} ações do modelo incluídas em ${m.codigo}; ajuste datas e responsáveis`);
};
const riscoDeBib = r => ({descricao: r.descricao, acao: '', prob: String(r.prob || '3'), imp: String(r.imp || '3'), resposta: r.resposta || '', plano: r.plano || '', resp: '', bib: r.id});
PACT.riscoBib = b => { const r = S.c.rpad.get(b.dataset.id); if (r) return put('risco', nid(), riscoDeBib(r)); };
PACT.riscoBibTodos = async () => { const tem = new Set(all('risco').map(r => norm(r.descricao))); let n = 0; for (const r of rpads()) if (String(r.descricao || '').trim() && !tem.has(norm(r.descricao))) { await put('risco', nid(), riscoDeBib(r)); n++; } toast(`${n} riscos incluídos`); };
PACT.cronoPrint = () => imprimir(inst(cronoDocHTML()), 'Cronograma das ações e carga da TIC');
PACT.cronoDocx = () => save(`${fnm('cronograma das acoes ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(cronoDocHTML()), docCab('Cronograma das ações e carga da TIC'), false));
PCH.comF = el => { S.f[el.dataset.k] = el.value; render(); };
PCH.comRod = el => { S.f.crod = el.value; render(); };
PACT.comSec = b => { S.f.csec = b.dataset.s; S.f.cst = ''; };
PACT.comAdd = async () => { const t = $('#cn-texto').value.trim(); if (!t) { toast('Escreva a contribuição'); return; } await put('coment', nid(), {secao: $('#cn-sec').value || 'geral', autor: $('#cn-autor').value.trim(), texto: t, tipo: 'comentario', status: 'aberta', rodada: S.f.crod || rodadas()[0], data: today(), origem: 'manual'}); toast('Contribuição registrada'); };
PCH.comArq = async el => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; try {
  const buf = await f.arrayBuffer(), xml = await unzipTxt(buf, 'word/document.xml'); if (!xml) { toast('O arquivo não parece um DOCX'); return; }
  const L = docxContribuicoes(xml, await unzipTxt(buf, 'word/comments.xml')), tem = new Set(all('coment').map(comKey)), rod = S.f.crod || rodadas()[0];
  if (!L.length) { toast('Nenhum comentário ou alteração controlada encontrado no arquivo'); return; }
  let n = 0, k = all('coment').length; const porChave = new Map(all('coment').map(c => [comKey(c), c])); let comp = 0;
  for (const x of L) { const ant = porChave.get(comKey(x)); if (ant && x.de != null && ant.de == null && !ant.aplicada) { await upd('coment', ant.id, {de: x.de, para: x.para}); comp++; } }
  if (comp) toast(`${comp} ${comp > 1 ? 'alterações já registradas ficaram prontas' : 'alteração já registrada ficou pronta'} para aplicar com um clique`);
  for (const x of L) { if (tem.has(comKey(x))) continue; tem.add(comKey(x)); await put('coment', nid(), {...x, status: 'aberta', rodada: rod, arquivo: f.name, origem: 'docx', ord: ++k}); n++; }
  toast(n ? `${n} ${n > 1 ? 'contribuições importadas' : 'contribuição importada'}${L.length > n ? ` (${L.length - n} já registradas)` : ''}` : 'Todas as contribuições do arquivo já estavam registradas');
} catch (e) { fail(e); } };
PACT.comDocx = () => save(`${fnm('matriz de contribuicoes ' + (cfg().ciclo || ''))}.docx`, htmlDocx(inst(comMatrizHTML()), docCab('Matriz de tratamento das contribuições'), false));
PACT.comPrint = () => imprimir(inst(comMatrizHTML()), 'Matriz de tratamento das contribuições');
PACT.pagPrev = () => { S.pagPrev = !S.pagPrev; render(); };
PACT.pacoteZip = () => { if (!(S.d.pub || {}).data) toast('Atenção: o ato de publicação ainda não foi registrado; a página sai como documento em elaboração'); return save(`${fnm('publicacao ' + cicloS())}.zip`, pacotePublicacao()); };
PACT.dadosCsv = () => { const D = dadosAbertos(); if (!D.length) return; return save(`${fnm('dados abertos ' + cicloS())}.zip`, zipStore(D.map(d => ({name: `${d.id}.csv`, data: csvDe(d)})), 'application/zip')); };
PACT.audRestNao = () => { S.aud.conf = null; render(); };
PACT.audRest = async b => {
  const A = S.aud, id = +b.dataset.id, r = (A.rows || []).find(x => x.id === id); if (!r || !restauravel(r.path)) return;
  if (A.conf !== id) { A.conf = id; render(); return; }
  A.conf = null; const v = A.f.path ? versaoApos(r.path, A.rows, id) : {...(r.antes || {})}, k = docDeCaminho(r.path), [c, rid] = r.path.split('/');
  if (k) await putD(k, v || {}); else if (v) await put(c, rid, v); else await del(c, rid);
  toast(v ? 'Registro restaurado; a restauração também fica na trilha' : 'Registro excluído novamente'); A.rows = null; render();
};
PCH.indAuto = el => { const m = {...((S.d.acomp || {}).indAuto || {}), [el.dataset.id]: el.value}; return updD('acomp', {indAuto: m}); };
PCH.indPer = el => { S.f.iper = {...(S.f.iper || {}), [el.dataset.id]: el.value.trim()}; render(); };
PACT.indCalc = async b => {
  const x = S.c.ind.get(b.dataset.id); if (!x) return; const xi = {...x, id: b.dataset.id}, per = (S.f.iper || {})[xi.id] || perPadrao(), r = indCalc(xi, per); if (!r) return;
  const ex = indMeds(xi.id).find(m => String(m.periodo || '') === per), obs = `Apuração automática em ${dt(today())}: ${r.memoria}`;
  if (ex) await upd('indmed', ex.id, {valor: r.valor, obs, auto: true}); else await put('indmed', nid(), {ind: xi.id, periodo: per, valor: r.valor, obs, auto: true});
  (S.avOpen = S.avOpen || new Set()).add('ind:' + xi.id); toast(`${xi.codigo || 'Indicador'} em ${per}: ${r.valor}`);
};
PACT.obsLoad = async () => {
  const O = S.obsV; S.busy.obs = true; render();
  try { O.rows = await window.PDTIC_ADMIN.eventos({desde: addDias(today(), -O.dias), limite: 5000}); } catch (e) { fail(e); O.rows = O.rows || []; } finally { S.busy.obs = false; render(); }
};
PCH.obsDias = el => { S.obsV.dias = +el.value || 30; S.obsV.rows = null; render(); };
PACT.obsRecarregar = () => { S.obsV.rows = null; render(); };
PACT.obsLimpar = async () => { try { const n = await window.PDTIC_ADMIN.limparEventos(90); toast(`${n} eventos antigos apagados`); S.obsV.rows = null; render(); } catch (e) { fail(e); } };
PACT.obsCsv = () => { const E = window.PDTIC_ADMIN ? S.obsV.rows || [] : OBS.local; return baixarPlanilha(`saude-do-sistema-${today()}`, ([['Quando', 'E-mail', 'Tipo', 'Tela', 'Mensagem', 'Versão', 'Sessão', 'Detalhe'], ...E.map(e => [e.em ? new Date(e.em).toLocaleString('pt-BR') : '', e.email || '', e.tipo, e.tela || '', e.mensagem || '', e.versao || '', e.sessao || '', JSON.stringify(e.detalhe || {})])])); };
async function altGravar(L) {
  if (lockP()) { toast('A minuta aprovada no G3 não muda: reabra o gate para aplicar alterações'); return; }
  const r = altAplicar(L);
  if (r.feitas.length) { await updD('minuta', Object.fromEntries(Object.entries(r.textos).flatMap(([k, t]) => [['s_' + k, cut(t, 8000)], ['ia_' + k, false]]))); for (const f of r.feitas) await upd('coment', f.x.id, {aplicada: f.reg}); }
  toast(r.feitas.length ? `${r.feitas.length} ${r.feitas.length > 1 ? 'alterações aplicadas' : 'alteração aplicada'} à minuta${r.falhas.length ? `; ${r.falhas.length} a aplicar à mão` : ''}` : 'Nenhuma alteração pôde ser aplicada: veja a orientação em cada contribuição');
}
PACT.altAplicar = b => { const x = all('coment').find(c => c.id === b.dataset.id); if (x) return altGravar([x]); };
PACT.altAplicarTodas = () => altGravar(coments().filter(x => altCandidata(x) && x.status === 'acatada'));
PACT.altDesfazer = async b => { const x = all('coment').find(c => c.id === b.dataset.id); if (!x) return; if (lockP()) { toast('A minuta aprovada no G3 não muda: reabra o gate para desfazer'); return; } const t = altDesfazer(x); if (t == null) { toast('O parágrafo aplicado foi alterado depois: ajuste o texto da seção à mão'); return; } await updD('minuta', {['s_' + x.secao]: cut(t, 8000), ['ia_' + x.secao]: false}); await upd('coment', x.id, {aplicada: null}); toast('Alteração desfeita'); };
PCH.depAdd = (el, v) => { const a = all('acao').find(x => x.id === el.dataset.id); if (!a || !v) return; if (depCiclo(a.id, v)) { toast('Essa dependência criaria um ciclo'); render(); return; } return upd('acao', a.id, {dep: [...depIds(a), v]}); };
PACT.depDel = b => { const a = all('acao').find(x => x.id === b.dataset.id); if (a) return upd('acao', a.id, {dep: depIds(a).filter(p => p !== b.dataset.p)}); };
async function depGravar(mud) { if (lockP()) { toast('O plano aprovado no G3 não muda'); return; } for (const [id, v] of mud) await upd('acao', id, v); toast(mud.size ? `Datas de ${mud.size} ${mud.size > 1 ? 'ações ajustadas' : 'ação ajustada'} pelas dependências` : 'Nada a ajustar'); }
PACT.depAjustarTodas = () => depGravar(depAjuste());
// ajusta a ação e, em cadeia, só as que dependem dela
PACT.depAjustar = b => { const M = depMapa(), mud = depAjuste(), alvo = b.dataset.id; return depGravar(new Map([...mud].filter(([id]) => depAlcanca(id, alvo, M)))); };
PACT.execPrev = () => { S.execPrev = !S.execPrev; render(); };
PACT.execZip = async () => { await save(`${fnm('execucao ' + cicloS() + ' ' + today())}.zip`, pacoteExecucao()); if (!ro()) await updD('transp', {exUltimo: today()}); };
PACT.execCsv = () => save(`${fnm('dados execucao ' + cicloS() + ' ' + today())}.zip`, zipStore(execAberta().map(d => ({name: `${d.id}.csv`, data: csvDe(d)})), 'application/zip'));
PACT.painelPrint = () => imprimir(`<h1>Painel de acompanhamento · ${esc(cicloS())}</h1><p>${esc(cfg().orgao || '')} · situação em ${esc(dt(today()))}</p>` + painelHTML(true), `Painel de acompanhamento ${cicloS()}`);
PACT.rrPrint = () => imprimir(inst(rrBody()), `${P().rf} ${cicloS()}`);
// --- cópia de segurança e restauração
const bkMarca = () => { try { localStorage.setItem('pdtic.ultimoBackup', new Date().toISOString()); } catch (e) { /* navegador sem armazenamento */ } };
PACT.bkBaixar = async () => { await save(`${fnm('copia de seguranca ' + (cfg().ciclo || P().sigla) + ' ' + today())}.json`, await backupCompleto()); bkMarca(); render(); };
PCH.bkArq = async el => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; try { const r = await backupLer(await f.text()); S.bk = {...r, nome: f.name, modo: 'mesclar', conf: false}; render(); } catch (e) { fail(e); } };
PCH.bkModo = el => { if (S.bk) { S.bk.modo = el.value === 'substituir' ? 'substituir' : 'mesclar'; S.bk.conf = false; render(); } };
PACT.bkCancelar = () => { S.bk = null; render(); };
PACT.bkRestaurar = async () => {
  const R = S.bk; if (!R) return; if (window.PDTIC_ADMIN && !S.admin) { toast('Só o administrador restaura uma cópia'); return; }
  if (!R.conf) { R.conf = true; render(); return; }
  const P0 = bkPlano(R.B, R.modo); S.busy.bk = true; render();
  let ok = 0, rec = 0;
  const tenta = async f => { try { await f(); ok++; } catch (e) { rec++; obs('recusa', 'Restauração: ' + ((e && e.message) || 'recusada'), {codigo: (e && e.code) || ''}); } };
  try {
    await save(`${fnm('antes da restauracao ' + (cfg().ciclo || P().sigla) + ' ' + today())}.json`, await backupCompleto());
    const D0 = P0.L[0], bd = R.B.docs || {};
    for (const k of [...D0.novos, ...D0.alt]) await tenta(() => putD(k, bkLimpo(bd[k])));
    for (const x of P0.L.slice(1)) { const bk = new Map(R.B.colecoes[x.c].map(r => [String(r.id), r])); for (const id of [...x.novos, ...x.alt]) await tenta(() => put(x.c, id, bkLimpo(bk.get(id)))); }
    for (const x of P0.L.slice(1)) for (const id of x.rem) await tenta(() => del(x.c, id));
    for (const k of D0.rem) await tenta(() => putD(k, {}));
    toast(`Restauração concluída: ${ok} ${ok === 1 ? 'mudança aplicada' : 'mudanças aplicadas'}${rec ? `; ${rec} ${rec === 1 ? 'recusada' : 'recusadas'} pelas travas (veja Saúde do sistema)` : ''}`);
    S.bk = null;
  } catch (e) { fail(e); } finally { S.busy.bk = false; render(); }
};
// --- PDF/A dos demais documentos: o botão (posto pelas telas) chama o mesmo gerador do DOCX
PACT.pdfa = b => { const a = b.dataset.alvo; if (!DOC_PDF_ALVOS.has(a) || !ACT[a]) return; return emPdfA(() => ACT[a](b)); };
Object.assign(ACT, PACT); Object.assign(CH, PCH);
ACT.undo = () => { const u = S.undo; S.undo = null; $('#toast').style.display = 'none'; if (u) u(); };
ACT.tipo = b => { S.f.tipo = b.dataset.t || ''; if (location.hash !== '#necessidades') location.hash = 'necessidades'; else render(); };
ACT.add = async b => { const col = b.dataset.col, id = nid(), base = {...DEF[col]}; if (col === 'obj') base.codigo = 'OBJ-' + (S.c.obj.size + 1); if (col === 'ant') base.codigo = 'A-' + String(S.c.ant.size + 1).padStart(2, '0'); S.focus = {id: `f-${col}-${id}-${FIRST[col]}`, t: Date.now()}; await put(col, id, base); };
ACT.del = async b => { const {col, id} = b.dataset, old = S.c[col].get(id); if (!old) return; await del(col, id); toast('Registro excluído', () => put(col, id, {...old})); };
ACT.antLimpar = async () => {
  const old = all('ant').map(r => ({...r})); if (!old.length) return;
  let n = 0; for (const r of old) { await del('ant', r.id); if (++n % 15 === 0) await sleep(300); }
  toast(`${n} ${n === 1 ? 'registro excluído' : 'registros excluídos'}`, async () => { let k = 0; for (const {id, ...d} of old) { await put('ant', id, d); if (++k % 15 === 0) await sleep(300); } });
};
ACT.antNec = async b => { const n = await antGerar(b.dataset.id); if (n > 1) toast(`${n} necessidades criadas no inventário; consolide em 2.12`); };
ACT.antNecTodas = async () => { let n = 0; for (const i of all('ant').sort(byCode)) if (antFalta(i)) n += await antGerar(i.id); toast(`${n} necessidades criadas a partir do PDTIC anterior; consolide em 2.12`); };
CH.avalM = (el) => {
  const {kind, id, k} = el.dataset, cur = kind === 'ant' ? (S.c.ant.get(id) || {})[k] : exOf(id)[{motivos: 'rrMot', resultados: 'rrRes'}[k]];
  const set = new Set(Array.isArray(cur) ? cur : []); el.checked ? set.add(el.value) : set.delete(el.value);
  const v = [...set];
  return kind === 'ant' ? upd('ant', id, {[k]: v}) : setExec(id, {[{motivos: 'rrMot', resultados: 'rrRes'}[k]]: v});
};
CH.rrF = (el, v) => { const key = {status: 'rrSit', decisao: 'rrRec', pendencias: 'rrPend', justificativa: 'obs'}[el.dataset.k]; if (key) return setExec(el.dataset.id, {[key]: cut(v, key === 'rrPend' ? 4000 : 600)}); };
document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.tg) { const st = S.avOpen || (S.avOpen = new Set()), key = d.dataset.tg + ':' + d.dataset.id; d.open ? st.add(key) : st.delete(key); } }, true);
ACT.conNec = b => { const c = S.c.con.get(b.dataset.id), al = c && conAlerta(c); if (c) return criarNec({titulo: cut((al && al.acao === 'Nova contratação' ? 'Nova contratação para ' : 'Renovar ou substituir o contrato de ') + (c.objeto || 'TIC'), 160), tipo: 'contratacao', origem: 'organizacao', origemRef: c.numero || '', x1: [c.numero, c.termino && 'término em ' + dt(c.termino), c.prorroga === 'sim' && c.limite && 'prorrogável até ' + dt(c.limite), al && al.ate && 'iniciar o processo até ' + dt(al.ate)].filter(Boolean).join(', '), x2: c.valor ? brl(c.valor) : '', unidade: unTIC()}, ['con', b.dataset.id]); };
ACT.atiNec = b => { const a = S.c.ati.get(b.dataset.id); if (!a) return; const t = {suporte: 'Atualizar ou substituir ', responsavel: 'Designar responsável técnico para ', obsoleto: 'Modernizar '}[a.situacao] || (a.fimSuporte ? 'Renovar o suporte ou substituir ' : 'Regularizar '); return criarNec({titulo: cut(t + (a.nome || 'ativo'), 160), tipo: a.tipo === 'sistema' ? 'servico' : 'infraestrutura', origem: 'organizacao', x1: [a.nome, a.fimSuporte && 'suporte até ' + dt(a.fimSuporte)].filter(Boolean).join(', '), unidade: unTIC()}, ['ati', b.dataset.id]); };
ACT.swotNec = b => { const s = S.c.swot.get(b.dataset.id); if (s) return criarNec({titulo: cut(s.texto, 160), descricao: `Fator da análise SWOT (${QN[s.q]}).`, origem: 'swot'}, ['swot', b.dataset.id]); };
ACT.campAll = async () => { const cs = all('camp'); for (const u of unids()) if (!cs.some(c => c.unidade === u)) await put('camp', nid(), {unidade: u, ...DEF.camp, responsavel: '', prazo: ''}); };
ACT.abrir = b => openNec(b.dataset.id);
ACT.novaNec = () => openNec(null);
ACT.fechar = () => { S.m = null; renderModal(); };
ACT.salvar = async () => {
  const d = S.m.d;
  if (!String(d.titulo || '').trim()) { toast('Informe o título'); $('#m-titulo')?.focus(); return; }
  const clean = {...d, titulo: d.titulo.trim(), g: +d.g || 3, u: +d.u || 3, t: +d.t || 3, alin: d.alin || []}; delete clean.id;
  if (S.m.id) { const patch = {}; for (const k of Object.keys(clean)) if (JSON.stringify(clean[k]) !== JSON.stringify(S.m.o[k])) patch[k] = clean[k]; if (Object.keys(patch).length) await upd('nec', S.m.id, patch); toast(`${clean.codigo} salva`); }
  else { const [codigo] = await nextCode(1); await put('nec', nid(), {...clean, codigo, deps: [], criado: now(), por: S.uid || ''}); toast(`${codigo} criada`); }
  S.m = null; renderModal();
};
ACT.desdobrar = async () => { const pai = S.m.id, un = S.m.d.unidade, or = S.m.d.origem; await ACT.salvar(); openNec(null, {pai, unidade: un || '', origem: or || 'levantamento', tipo: ''}); };
ACT.excluirNec = async () => { const id = S.m.id, old = S.c.nec.get(id); S.m = null; renderModal(); if (!old) return; await del('nec', id); toast(`${old.codigo} excluída`, () => put('nec', id, {...old})); };
ACT.aiNec = async () => {
  const d = S.m.d; if (!(d.titulo || d.descricao || d.problema)) { toast('Escreva o título ou a descrição antes'); return; }
  S.busy.ai = true; renderModal();
  try {
    const v = await perguntarIA('nec', P_NEC, JSON.stringify({necessidade: {titulo: d.titulo || '', descricao: d.descricao || '', problema: d.problema || '', unidade: d.unidade || ''}, objetivos: objList()}), {objs: new Set(objList().map(o => o.id))}, {titulo: 'Analisar a necessidade'}), om = objMap();
    if (S.m) S.m.sug = {tipo: TIPOS[v.tipo] ? v.tipo : '', motivoTipo: cut(v.motivoTipo, 200), titulo: cut(v.titulo, 160), objetivos: (v.objetivos || []).filter(x => x && om.has(x.id)).slice(0, 3).map(x => ({o: x.id, j: cut(x.justificativa, 240)})), derivadas: (v.derivadas || []).slice(0, 3).map(x => ({titulo: cut(x && x.titulo, 160), tipo: x && TIPOS[x.tipo] ? x.tipo : '', motivo: cut(x && x.motivo, 200)})).filter(x => x.titulo), used: {}};
  } catch (e) { aiErr(e); } finally { S.busy.ai = false; if (S.m) renderModal(); }
};
ACT.aiTipo = () => { S.m.d.tipo = S.m.sug.tipo; renderModal(); };
ACT.aiTit = () => { S.m.d.titulo = S.m.sug.titulo; renderModal(); };
ACT.aiObj = b => { const o = b.dataset.o, x = S.m.sug.objetivos.find(y => y.o === o), al = S.m.d.alin || []; if (x && !al.some(a => a.o === o)) S.m.d.alin = [...al, {o, j: x.j, ia: true}]; renderModal(); };
ACT.aiDer = async b => { const i = +b.dataset.i, x = S.m.sug.derivadas[i]; if (!x || !S.m.id) return; S.m.sug.used['d' + i] = 1; await criarNec({titulo: x.titulo, tipo: x.tipo, descricao: x.motivo, origem: S.m.d.origem || 'levantamento', unidade: S.m.d.unidade || '', pai: S.m.id}); if (S.m) renderModal(); };
ACT.pSegue = () => { const p = S.p, d = p.d, need = {1: ['unidade', 'Escolha a unidade'], 2: ['problema', 'Descreva o problema ou a oportunidade'], 3: ['titulo', 'Diga em poucas palavras o que precisam']}[p.step]; if (need && !String(d[need[0]] || '').trim()) { toast(need[1]); return; } p.step = Math.min(5, p.step + 1); render(); };
ACT.pVolta = () => { S.p.step = Math.max(1, S.p.step - 1); render(); };
ACT.pEnvia = async b => { if (locked() || ro()) return; const d = S.p.d; b.disabled = true; const [codigo] = await nextCode(1); await put('nec', nid(), {codigo, titulo: cut(d.titulo, 160), descricao: d.descricao || '', problema: d.problema || '', x1: d.processo || '', tipo: d.tipo || '', unidade: d.unidade, origem: 'levantamento', status: 'registrada', g: +d.g || 3, u: +d.u || 3, t: +d.t || 3, alin: [], deps: [], criado: now(), por: S.uid || ''}); S.pu = d.unidade; S.p = {step: 1, done: codigo, d: {unidade: d.unidade, g: 3, u: 3, t: 3}}; render(); };
ACT.pNova = () => { S.p.done = ''; S.p.step = 1; render(); };
ACT.pConf = b => upd('nec', b.dataset.id, {status: 'validada', validacao: 'area', obs: ''});
ACT.pAjuste = b => { const t = ($('#aj-' + b.dataset.id) || {}).value || ''; if (!t.trim()) { toast('Diga o que precisa mudar'); return; } return upd('nec', b.dataset.id, {status: 'registrada', validacao: 'ajuste', obs: cut(t, 500)}); };
ACT.fundir = async b => { const k = S.c.nec.get(b.dataset.k), x = S.c.nec.get(b.dataset.x); if (!k || !x) return; const alin = [...(k.alin || [])]; (x.alin || []).forEach(a => { if (!alin.some(y => y.o === a.o)) alin.push(a); }); await upd('nec', b.dataset.k, {alin, fusao: [k.fusao, `${x.codigo} (${x.unidade || 'sem unidade'}): ${x.titulo}`].filter(Boolean).join(' | '), fundidas: [...(k.fundidas || []), b.dataset.x]}); await upd('nec', b.dataset.x, {status: 'fundida', fundidaEm: b.dataset.k}); toast(`${x.codigo} fundida em ${k.codigo}`, async () => { await upd('nec', b.dataset.x, {status: x.status, fundidaEm: ''}); await upd('nec', b.dataset.k, {alin: k.alin || [], fusao: k.fusao || '', fundidas: k.fundidas || []}); }); };
ACT.naoDup = b => { const a = S.c.nec.get(b.dataset.k); if (a) return upd('nec', b.dataset.k, {naoDup: [...(a.naoDup || []), b.dataset.x]}); };
ACT.enviarTodas = async () => { const L = ativas().filter(n => n.status === 'registrada'); for (const [i, n] of L.entries()) { await upd('nec', n.id, {status: 'em_validacao'}); if (i % 15 === 14) await sleep(300); } toast(`${L.length} enviadas para validação da área`); };
ACT.validarEq = b => upd('nec', b.dataset.id, {status: 'validada', validacao: 'equipe', obs: ''});
ACT.depAdd = async () => { const a = $('#depA').value, x = $('#depB').value; if (!a || !x || a === x) { toast('Escolha duas necessidades diferentes'); return; } const n = S.c.nec.get(a); if (n && !(n.deps || []).includes(x)) await upd('nec', a, {deps: [...(n.deps || []), x]}); };
ACT.depDel = b => { const n = S.c.nec.get(b.dataset.id); if (n) return upd('nec', b.dataset.id, {deps: (n.deps || []).filter(x => x !== b.dataset.d)}); };
ACT.alAdd = b => { const n = S.c.nec.get(b.dataset.id), o = b.dataset.o; if (n && !(n.alin || []).some(a => a.o === o)) return upd('nec', b.dataset.id, {alin: [...(n.alin || []), {o, j: b.dataset.j || '', ia: !!b.dataset.ia}]}); };
ACT.alDel = b => { const n = S.c.nec.get(b.dataset.id); if (n) return upd('nec', b.dataset.id, {alin: (n.alin || []).filter(a => a.o !== b.dataset.o)}); };
ACT.alF = b => { S.f.al = b.dataset.v; render(); };
ACT.aiAl = async () => {
  const pendL = ativas().filter(n => !(n.alin || []).length).slice(0, 12); if (!pendL.length) return;
  S.busy.al = true; render();
  try { const v = await perguntarIA('al', P_AL, JSON.stringify({necessidades: pendL.map(n => ({id: n.id, codigo: n.codigo, titulo: n.titulo, descricao: n.descricao || '', problema: n.problema || ''})), objetivos: objList()}), {ids: new Set(pendL.map(n => n.id)), objs: new Set(objList().map(o => o.id))}, {titulo: 'Sugerir alinhamentos'}), om = objMap(); (v.sugestoes || []).forEach(s => { if (s && S.c.nec.has(s.id)) S.aiAl[s.id] = (s.objetivos || []).filter(x => x && om.has(x.id)).slice(0, 3).map(x => ({o: x.id, j: cut(x.justificativa, 240)})); }); toast('Sugestões prontas: aceite as que fizerem sentido'); }
  catch (e) { aiErr(e); } finally { S.busy.al = false; render(); }
};
ACT.deliberar = async b => {
  const dec = $('#dl-dec').value, data = $('#dl-data').value || today(), sei = $('#dl-sei').value.trim(), res = $('#dl-res').value.trim(), g2 = S.d.g2 || {}, A = ativas();
  const hist = [...(g2.hist || []), {em: now(), acao: DEC[dec], motivo: res}];
  if (dec === 'devolvido') { await putD('g2', {...g2, status: 'devolvido', data, sei, ressalvas: res, hist}); toast('Devolução registrada'); return; }
  if (checks().some(c => c.sev === 'b' && c.n)) { toast('Resolva os bloqueios do verificador antes de aprovar'); return; }
  b.disabled = true;
  const om = objMap(), snap = {orgao: cfg().orgao || '', ciclo: cfg().ciclo || '', necessidades: A.map(n => ({codigo: n.codigo, titulo: n.titulo, descricao: n.descricao || '', problema: n.problema || '', tipo: n.tipo, unidade: n.unidade, origem: n.origem, g: +n.g || 0, u: +n.u || 0, t: +n.t || 0, custo: n.custo || '', esforco: n.esforco || '', objetivos: (n.alin || []).map(a => ({codigo: (om.get(a.o) || {}).codigo || '', justificativa: a.j || ''})), dependencias: (n.deps || []).map(x => (S.c.nec.get(x) || {}).codigo).filter(Boolean)})), objetivos: objs().map(o => ({codigo: o.codigo, descricao: o.descricao, origem: o.origem}))};
  const json = canon(JSON.parse(JSON.stringify(snap))), hash = await sha(json), versao = Math.max(0, ...all('base').map(x => +x.versao || 0)) + 1;
  const bid = nid(); await put('base', bid, {versao, data, decisao: dec, sei, ressalvas: res, total: A.length, hash, snapshot: json.length > 200000 ? null : snap});
  // o servidor pode recusar (bloqueio do verificador, linha de base): a mensagem dele já apareceu
  if (db && !S.c.base.has(bid)) { b.disabled = false; return; }
  await putD('g2', {status: dec, data, sei, ressalvas: res, versao, hash, hist});
  if (db && !['aprovado', 'aprovado_ressalvas'].includes((S.d.g2 || {}).status)) { b.disabled = false; return; }
  toast(`Linha de base v${versao} registrada`);
};
ACT.reabrir = async () => { const m = $('#reab').value.trim(); if (!m) { toast('Informe o motivo da reabertura'); return; } const g2 = S.d.g2 || {}; await putD('g2', {...g2, status: 'reaberto', hist: [...(g2.hist || []), {em: now(), acao: 'Reaberto para alteração', motivo: m}]}); };
ACT.expCSV = () => baixarPlanilha('inventario-necessidades', invRows(), 'Necessidades');
ACT.cpCSV = () => copyText(invCSV());
ACT.expDossie = () => save('dossie-diagnostico.html', dossieHTML());
ACT.expJSON = () => save('backup-diagnostico.json', backup());
ACT.cpJSON = () => copyText(backup());
ACT.limparEx = async () => {
  let n = 0;
  for (const c of COLS) for (const [id, d] of [...S.c[c]]) if (isEx(d)) { await del(c, id); if (++n % 15 === 0) await sleep(300); }
  for (const k of ['tic', 'anterior', 'cap', 'prior', 'minuta', 'pt', 'acomp']) if (isEx(S.d[k])) { await putD(k, {}); n++; }
  if (isEx(S.d.ciclo)) { await putD('ciclo', {orgao: '', ciclo: '', inicio: '', fim: '', unidades: []}); n++; }
  if (db) { const max = Math.max(0, ...all('nec').filter(x => !isEx(x)).map(x => parseInt(String(x.codigo).replace(/\D/g, '')) || 0)); try { await db.doc('cfg/seq').set({nec: max}); } catch (e) { } }
  toast(`${n} registros de exemplo removidos`);
};
CH.fun = (el, v) => { S.f.un = v; render(); };
CH.fst = (el, v) => { S.f.st = v; render(); };
CH.pu = (el, v) => { S.pu = v; render(); };
CH.cap = (el, v) => updD('cap', {anos: {[el.dataset.y]: {[el.dataset.k]: v}}});
CH.fator = (el, v) => updD('cap', {fator: v});
CH.alJ = (el, v) => { const n = S.c.nec.get(el.dataset.id); if (n) upd('nec', el.dataset.id, {alin: (n.alin || []).map(a => a.o === el.dataset.o ? {...a, j: cut(v, 300)} : a)}); };
CH.alSel = (el, v) => { const n = S.c.nec.get(el.dataset.id); if (v && n && !(n.alin || []).some(a => a.o === v)) upd('nec', el.dataset.id, {alin: [...(n.alin || []), {o: v, j: ''}]}); };
CH.csvIn = async el => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  const rows = await lerPlanilha(f); if (!rows) return; if (rows.length < 2) { toast('A planilha não tem linhas de dados'); return; }
  const h = rows[0].map(norm), ix = ks => h.findIndex(x => ks.some(y => x.startsWith(y)));
  const iT = ix(['titulo', 'necessidade', 'nome']), iD = ix(['descri']), iTp = ix(['tipo']), iU = ix(['unidade', 'area']), iO = ix(['origem']), iP = ix(['problema', 'impacto']);
  if (iT < 0) { toast('A planilha precisa de uma coluna Título'); return; }
  const data = rows.slice(1).filter(r => (r[iT] || '').trim()).slice(0, 300), codes = await nextCode(data.length);
  for (let i = 0; i < data.length; i++) { const r = data[i], g = j => j >= 0 ? (r[j] || '').trim() : ''; await put('nec', nid(), {codigo: codes[i], titulo: cut(r[iT], 160), descricao: g(iD), tipo: tipoDe(g(iTp)), unidade: iU >= 0 ? unMatch(g(iU)) : '', origem: origemDe(g(iO)), problema: g(iP), status: 'registrada', g: 3, u: 3, t: 3, alin: [], deps: [], criado: now(), por: S.uid || ''}); if (i % 15 === 14) await sleep(300); }
  toast(`${data.length} necessidades importadas`);
};

document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-a]'); if (!b || b.disabled) return; const fn = ACT[b.dataset.a]; if (!fn) return; e.preventDefault(); if (b.dataset.c !== undefined && !arm(b)) return; Promise.resolve(fn(b, e)).catch(fail); });
document.addEventListener('change', e => {
  const el = e.target;
  if (el.closest('#modal')) { if (el.dataset.m) { S.m.d[el.dataset.m] = el.value; if (['tipo', 'status', 'g', 'u', 't'].includes(el.dataset.m)) { const id = el.id; renderModal(); $('#' + id)?.focus(); } } else if (el.dataset.mo) { const o = el.dataset.mo, al = S.m.d.alin || []; S.m.d.alin = el.checked ? (al.some(a => a.o === o) ? al : [...al, {o, j: ''}]) : al.filter(a => a.o !== o); } return; }
  if (el.dataset.p) { S.p.d[el.dataset.p] = el.value; return; }
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.type === 'number' && v !== '') v = Math.max(0, +v);
  const {col, id, k, dk, ch} = el.dataset;
  if (col && id && k) { if (S.c[col].has(id)) { upd(col, id, {[k]: v}); if (col === 'crono' && /^dia/.test(k)) setTimeout(() => cronoCalc(id), 60); } return; }
  if (dk && k) { updD(dk, {[k]: v}); return; }
  if (ch && CH[ch]) Promise.resolve(CH[ch](el, v)).catch(fail);
});
document.addEventListener('input', e => { const el = e.target; if (el.id === 'q') { S.q = el.value; $('#nlist').innerHTML = listHTML(); } else if (el.closest('#modal') && el.dataset.m) S.m.d[el.dataset.m] = el.value; else if (el.dataset.p) S.p.d[el.dataset.p] = el.value; });
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault(); if (ro()) return;
  if (f.dataset.f === 'swotAdd') { const t = f.elements.t.value.trim(); if (t) put('swot', nid(), {q: f.dataset.q, texto: cut(t, 300), rel: '2'}); f.reset(); }
  if (f.dataset.f === 'cfg') { const E = f.elements, U = [...new Set(E.unidades.value.split('\n').map(x => x.trim()).filter(Boolean))]; updD('ciclo', {orgao: E.orgao.value.trim(), ciclo: E.ciclo.value.trim(), inicio: E.inicio.value, fim: E.fim.value, unidades: U, exemplo: false}).then(() => toast('Configuração salva')); }
});
document.addEventListener('focusout', () => { if (pend) setTimeout(() => { if (pend && !editing()) { pend = false; render(); } }, 0); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.m) { S.m = null; renderModal(); } });

const use = n => { try { const c = window.claude; return c && typeof c.use === 'function' ? Promise.resolve(c.use(n)).catch(() => null) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } };
function subscribe(tmo) {
  let live = false;
  const ok = s => { if (!live && s.metadata && !s.metadata.fromCache) { live = true; clearTimeout(tmo); if (S.mode !== 'erro') S.mode = 'live'; obs('desempenho', 'Carga inicial', {ms: Date.now() - OBS.t0}); } };
  const bad = e => { console.error(e); S.mode = 'erro'; schedule(); };
  COLS.forEach(c => db.collection(c).onSnapshot(s => { S.c[c] = new Map(s.docs.map(d => [d.id, d.data()])); ok(s); schedule(); }, bad));
  Object.entries(DOCS).forEach(([k, p]) => db.doc(p).onSnapshot(s => { S.d[k] = s.exists ? s.data() : null; ok(s); schedule(); }, bad));
}
// IA por copiar e colar: o pedido vai para uma ferramenta de IA autorizada pelo órgão, fora do sistema, e a resposta
// volta colada. É outro provedor da mesma porta S.ai: telas e regras não sabem qual está ligado.
function iaManual(pedido, o = {}) {
  return new Promise((res, rej) => { S.iam = {pedido, curto: o.curto || '', erros: o.erros || [], tentativa: o.tentativa || 1, titulo: o.titulo || '', res, rej}; renderIAM(); });
}
iaManual.manual = true;
function renderIAM() {
  let el = $('#iam'); if (!S.iam) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'iam'; document.body.appendChild(el); }
  el.innerHTML = iamHTML(S.iam); const t = el.querySelector('#iam-ped'); if (t) t.scrollTop = 0;
}
ACT.iamCopiar = async () => {
  const m = S.iam; if (!m) return;
  try { await navigator.clipboard.writeText(m.tentativa > 1 ? m.curto : m.pedido); toast('Pedido copiado: cole na ferramenta de IA'); }
  catch (e) { const t = $('#iam-ped'); if (t) { t.focus(); t.select(); toast('Pedido selecionado: use Ctrl+C para copiar'); } }
};
ACT.iamUsar = () => { const m = S.iam, t = (($('#iam-resp') || {}).value || '').trim(); if (!m) return; if (!t) { toast('Cole a resposta da ferramenta de IA no campo'); return; } S.iam = null; renderIAM(); m.res({text: t}); };
ACT.iamCancelar = () => { const m = S.iam; if (!m) return; S.iam = null; renderIAM(); m.rej({code: 'cancelado'}); };
// porta da IA: o provedor da plataforma, se houver; senão, o modo copiar e colar, quando ligado na Configuração
let aiProv = null;
Object.defineProperty(S, 'ai', {configurable: true, enumerable: true, get: () => aiProv || (cfg().ia === 'manual' ? iaManual : null), set: v => { aiProv = v || null; }});
// --- Reunião de kickoff (modo apresentação): monta o deck uma vez e redesenha os slides a cada mudança;
// grava ao sair de cada campo (change) em cfg/kickoff, cfg/questionario e na coleção quest.
let koCur = 0, koFoco = null;
const koHist = [];
const koFit = el => el.querySelectorAll('textarea').forEach(t => { t.style.height = 'auto'; t.style.height = Math.max(40, t.scrollHeight + 2) + 'px'; });
function koDraw(i) {
  const el = $('#ko-sl-' + i); if (!el) return;
  const a = document.activeElement; if (a && el.contains(a) && editing()) return;
  const top = el.scrollTop; el.innerHTML = inst(koSlideHTML(i)); el.scrollTop = top; koFit(el);
}
function koSync() { const c = $('#ko-cnt'); if (!c) return; c.textContent = `${koCur + 1} / ${KO_SLIDES.length}`; $('#ko-nav').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === koCur)); $('#ko-nav').children[koCur]?.scrollIntoView({block: 'nearest', inline: 'nearest'}); $('#ko-undo').disabled = !koHist.length; }
function koGo(i, ja) { const d = $('#ko-deck'); if (!d) return; const de = koCur; koCur = Math.max(0, Math.min(KO_SLIDES.length - 1, i)); d.scrollTo({left: koCur * d.clientWidth, behavior: ja || Math.abs(koCur - de) > 1 ? 'instant' : 'smooth'}); koSync(); }
function koRender() {
  document.body.classList.add('ko-on'); document.title = 'Kickoff do Diagnóstico';
  if (!$('#ko')) {
    $('#view').innerHTML = koShellHTML();
    const d = $('#ko-deck');
    d.addEventListener('scroll', () => { const i = Math.round(d.scrollLeft / Math.max(1, d.clientWidth)); if (i !== koCur) { koCur = i; koSync(); } }, {passive: true});
    KO_SLIDES.forEach((x, i) => koDraw(i)); requestAnimationFrame(() => koGo(koCur, true));
  } else KO_SLIDES.forEach((x, i) => koDraw(i));
  koSync(); const bc = $('#ko-cheia'); if (bc) bc.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
  if (koFoco) { const el = $('#ko-t-' + koFoco); if (el) { el.scrollIntoView({block: 'center'}); el.focus(); koFoco = null; } }
}
const koSnap = () => JSON.stringify({k: S.d.kickoff || {}, q: all('quest'), p: (S.d.questionario || {}).prazo || ''});
const koMark = () => { koHist.push(koSnap()); if (koHist.length > 60) koHist.shift(); const u = $('#ko-undo'); if (u) u.disabled = false; };
async function koUndo() {
  const s = koHist.pop(); if (!s) return; const {k, q, p} = JSON.parse(s), sem = o => { const c = {...o}; delete c.upd; delete c.id; return canon(c); };
  const {upd: _u, ...kk} = k; await putD('kickoff', kk);
  if (p !== ((S.d.questionario || {}).prazo || '')) await updD('questionario', {prazo: p});
  const ids = new Set(q.map(x => x.id));
  for (const x of q) { const cur = S.c.quest.get(x.id); if (!cur || sem(cur) !== sem(x)) { const {id, upd: _v, ...d} = x; await put('quest', id, d); } }
  for (const x of all('quest')) if (!ids.has(x.id)) await del('quest', x.id);
  toast('Alteração desfeita');
}
async function koSemear() { let n = 0; for (const q of all('quest')) { await del('quest', q.id); if (++n % 15 === 0) await sleep(300); } for (const q of koQBase()) await put('quest', nid(), q); }
const koLer = path => path.split('.').reduce((o, k) => o?.[k], ko());
const koQ = id => S.c.quest.get(id) ? {...S.c.quest.get(id), id} : null;
async function koCampoQ(id, f, v) { const q = koQ(id); if (!q) return; koMark(); await upd('quest', id, f === 'texto' ? {texto: v, sit: koSitTexto(q, v)} : {[f]: v}); }
async function koQuadro(cols, tipos) { const q = koQs().find(x => x.orig === KO_QUADRO); if (q) await upd('quest', q.id, {ajuda: koAjudaQuadro(cols, tipos)}); }
const koTexto = h => { const d = document.createElement('div'); d.innerHTML = inst(h).replace(/<\/(p|h3|h4|li|tr)>/g, '$&\n').replace(/<\/t[dh]>/g, ' | '); return d.textContent.replace(/\n{3,}/g, '\n\n').trim(); };
async function koCopiar(h, soTexto) {
  const txt = koTexto(h), html = `<div style="font-family:Calibri,Arial,sans-serif;font-size:12pt">${inst(h)}</div>`;
  if (!soTexto && window.ClipboardItem) { try { await navigator.clipboard.write([new ClipboardItem({'text/html': new Blob([html], {type: 'text/html'}), 'text/plain': new Blob([txt], {type: 'text/plain'})})]); toast('Copiado'); return; } catch (e) { /* cai para texto */ } }
  return copyText(txt);
}
const KOA = {
  cheia: () => koCheia(), undo: () => koUndo(), prev: () => koGo(koCur - 1), next: () => koGo(koCur + 1), sair: () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); location.hash = '#painel'; },
  qAdd: async b => { koMark(); const Q = koQs(), B = Q.filter(q => koBloco(q) === b.dataset.b), last = B[B.length - 1], n = Math.max(0, ...Q.map(q => parseInt(String(q.codigo).replace(/\D/g, '')) || 0)) + 1, id = nid();
    koFoco = id; await put('quest', id, {codigo: 'Q' + String(n).padStart(2, '0'), bloco: koBlocoNome(b.dataset.b), texto: '', orig: '', sit: 'nova', nota: '', aplica: b.dataset.b === 'D' ? 'prt' : 'todas', tipo: 'longo', opcoes: '', obrig: '', gera: '', ajuda: '', ordem: last ? +last.ordem + 0.01 : Math.max(0, ...Q.map(q => +q.ordem || 0)) + 1}); },
  up: b => koMover(b, -1), down: b => koMover(b, 1),
  restore: async b => { const q = koQ(b.closest('[data-kqid]').dataset.kqid); koMark(); await upd('quest', q.id, {texto: q.orig, sit: q.sit === 'alt' ? '' : q.sit}); },
  qDel: async b => { koMark(); await del('quest', b.closest('[data-kqid]').dataset.kqid); toast('Pergunta excluída. Use Desfazer para recuperar.'); },
  pesRm: async b => { koMark(); const L = koNomes(koLer(b.dataset.p)); L.splice(+b.dataset.j, 1); await updD('kickoff', koPatch(b.dataset.p, L)); },
  rowAdd: async b => { koMark(); const t = b.dataset.t; await updD('kickoff', {[t]: [...ko()[t], KO_ROW[t]()]}); },
  rowDel: async b => { koMark(); const t = b.dataset.t, A = [...ko()[t]]; A.splice(+b.dataset.i, 1); await updD('kickoff', {[t]: A}); toast('Linha excluída. Use Desfazer para recuperar.'); },
  colRm: async b => { koMark(); const K = ko(), A = K.cols.filter((x, i) => i !== +b.dataset.i); await updD('kickoff', {cols: A}); await koQuadro(A, K.tipos); },
  tipoRm: async b => { koMark(); const K = ko(), A = K.tipos.filter((x, i) => i !== +b.dataset.i); await updD('kickoff', {tipos: A}); await koQuadro(K.cols, A); },
  seed: async () => { koMark(); await koSemear(); toast('Perguntas da pauta carregadas'); },
  ataDocx: () => save('ata-kickoff-diagnostico-pdtic-2027-2028.docx', htmlDocx(inst(koAtaHTML() + '<h3>Anexo: questionário de levantamento de necessidades de TIC</h3>' + koQFinalHTML()), docCab('Ata da reunião de kickoff do Diagnóstico'), false)),
  limpar: async b => {
    if (!b.dataset.ok) { b.dataset.ok = '1'; const t0 = b.textContent; b.textContent = 'Confirmar: limpar'; b.classList.add('ko-p'); setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = t0; b.classList.remove('ko-p'); } }, 4000); return; }
    const k = b.dataset.s; koMark();
    const D = {...(S.d.kickoff || {})}; delete D.upd; Object.assign(D, koLimpo(k.startsWith('bl') ? (k === 'blC' ? 'blC' : '') : k)); await putD('kickoff', D);
    if (k === 'pzq' || k === 'tudo') await updD('questionario', {prazo: ''});
    const Q = k === 'lev' || k === 'tudo' ? all('quest') : k.startsWith('bl') ? koQs().filter(q => koBloco(q) === k.slice(2)) : [];
    for (const q of Q) await del('quest', q.id);
    toast('Registros limpos. Use Desfazer para recuperar.');
  },
  levarCrono: () => {
    if (!lockPrep()) { toast('A reprogramação vale depois do G1; antes dele, ajuste os prazos na 1.7'); return; }
    S.rep = koSugestaoCrono(); const i = KO_SLIDES.findIndex(x => x.k === 'cr'); render(); koGo(i); setTimeout(() => $('#ko-sl-' + i)?.scrollTo({top: 0}), 50);
  },
  colsPauta: async () => { koMark(); const K = ko(); await updD('kickoff', {cols: [...KO_COLS]}); await koQuadro(KO_COLS, K.tipos.length ? K.tipos : KO_TIPOSN); },
  tiposPauta: async () => { koMark(); const K = ko(); await updD('kickoff', {tipos: [...KO_TIPOSN]}); await koQuadro(K.cols.length ? K.cols : KO_COLS, KO_TIPOSN); },
  cpAta: () => koCopiar(koAtaHTML()), cpTxt: () => koCopiar(koAtaHTML(), true),
  cpQ: () => koCopiar('<h3>Questionário de levantamento de necessidades de TIC – PDTIC 2027-2028</h3>' + koQFinalHTML()),
  reset: () => { $('#ko-rsbox').hidden = false; }, rsNo: () => { $('#ko-rsbox').hidden = true; },
  rsOk: async () => { koMark(); await putD('kickoff', {}); await updD('questionario', {prazo: ''}); await koSemear(); toast('Reunião recomeçada'); }
};
// tela cheia esconde a barra de endereço do navegador; sair da apresentação também sai da tela cheia
function koCheia() { const d = document; if (d.fullscreenElement) return d.exitFullscreen().catch(() => {}); const el = d.documentElement; return (el.requestFullscreen ? el.requestFullscreen() : Promise.reject()).catch(() => toast('O navegador não permitiu a tela cheia: use F11')); }
document.addEventListener('fullscreenchange', () => { const b = $('#ko-cheia'); if (b) b.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });
async function koMover(b, dir) {
  const id = b.closest('[data-kqid]').dataset.kqid, q = koQ(id), B = koQs().filter(x => koBloco(x) === koBloco(q)), i = B.findIndex(x => x.id === id), j = i + dir;
  if (j < 0 || j >= B.length) return; koMark(); const oi = +B[i].ordem || i, oj = +B[j].ordem || j;
  await upd('quest', B[i].id, {ordem: oj === oi ? oi + dir * 0.001 : oj}); await upd('quest', B[j].id, {ordem: oi});
}
document.addEventListener('click', e => {
  if (S.view !== 'reuniao') return; const b = e.target.closest('#ko [data-koa], #ko [data-kogo]'); if (!b || b.disabled) return;
  if (b.dataset.kogo !== undefined) { koGo(+b.dataset.kogo); return; }
  const f = KOA[b.dataset.koa]; if (f) Promise.resolve(f(b)).catch(fail);
});
document.addEventListener('input', e => {
  const t = e.target; if (!t.closest || !t.closest('#ko')) return;
  if (t.tagName === 'TEXTAREA') { t.style.height = 'auto'; t.style.height = Math.max(40, t.scrollHeight + 2) + 'px'; }
  const c = t.closest('[data-kqid]');
  if (c && t.dataset.kq === 'texto') { const q = koQ(c.dataset.kqid); if (!q) return; const st = koSitTexto(q, t.value); c.dataset.st = st || ''; const s = c.querySelector('[data-kq=sit]'); if (s) s.value = st || ''; }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t.closest || !t.closest('#ko')) return;
  const c = t.closest('[data-kqid]');
  if (c && t.dataset.kq) { koCampoQ(c.dataset.kqid, t.dataset.kq, t.value).catch(fail); return; }
  if (t.dataset.kdia) { koMark(); const D = new Set(koDiasSem(ko().semanal)); t.checked ? D.add(t.dataset.kdia) : D.delete(t.dataset.kdia); updD('kickoff', {semanal: {dias: KO_DIAS.filter(d => D.has(d)), dia: ''}}).catch(fail); return; }
  if (t.dataset.kpl) { const L = koNomes(koLer(t.dataset.kpl)); if (!t.value) return; koMark(); if (t.dataset.j === 'novo') L.push(t.value); else L[+t.dataset.j] = t.value; updD('kickoff', koPatch(t.dataset.kpl, [...new Set(L)])).catch(fail); return; }
  if (t.dataset.kop && /^frentes\.\d+\.resp$/.test(t.dataset.kop)) { koMark(); const i = +t.dataset.kop.split('.')[1], F = ko().frentes.map(x => ({...x})); F[i].resp = t.value; F[i].apoio = koNomes(F[i].apoio).filter(n => n !== t.value); updD('kickoff', {frentes: F}).catch(fail); return; }
  if (t.dataset.kop) { koMark(); updD('kickoff', koPatch(t.dataset.kop, t.type === 'checkbox' ? t.checked : t.value)).catch(fail); return; }
  if (t.dataset.kpz) { koMark(); (t.dataset.kpz === 'quest' ? updD('questionario', {prazo: t.value}) : updD('kickoff', {prazos: {[t.dataset.kpz]: t.value}})).catch(fail); }
});
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset || !f.dataset.kof) return; e.preventDefault(); e.stopImmediatePropagation();
  const v = f.elements.v.value.trim(); if (!v) return; koMark(); const K = ko(), k = f.dataset.kof, A = [...K[k], v];
  updD('kickoff', {[k]: A}).then(() => koQuadro(k === 'cols' ? A : K.cols, k === 'tipos' ? A : K.tipos)).catch(fail);
}, true);
document.addEventListener('focusin', e => { const sl = e.target.closest && e.target.closest('.ko-slide'), d = $('#ko-deck'); if (!sl || !d) return; const i = +sl.id.slice(6); if (i !== koCur || d.scrollLeft !== i * d.clientWidth) { koCur = i; d.scrollTo({left: i * d.clientWidth, behavior: 'instant'}); koSync(); } });
document.addEventListener('keydown', e => {
  if (S.view !== 'reuniao') return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.target.closest('input,textarea')) { e.preventDefault(); koUndo().catch(fail); return; }
  if (e.target.closest('input,textarea,select')) return;
  if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); koGo(koCur + 1); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); koGo(koCur - 1); }
  if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); koCheia(); }
});
window.addEventListener('resize', () => { const d = $('#ko-deck'); if (d) d.scrollTo({left: koCur * d.clientWidth, behavior: 'instant'}); });

addEventListener('hashchange', route);
route();
const tmo = setTimeout(() => { if (S.mode === 'conectando') { S.mode = 'lento'; render(); } }, 10000);
use('db').then(async api => { if (api) { db = api; subscribe(tmo); } else { clearTimeout(tmo); S.mode = (await locAbrir()) ? 'local' : 'memoria'; if (S.mode === 'local') locUso().then(u => { S.locUso = u; render(); }); } render(); });
use('user').then(async u => { if (!u) return; try { S.uid = await u.id(); } catch (e) { } try { if (await u.can('data.write') === false) S.canWrite = false; } catch (e) { } try { S.admin = !!(await u.canEdit()); } catch (e) { } render(); });
use('sample').then(a => { S.ai = a || null; if (a) render(); });
use('downloads').then(d => { S.dl = d || null; if (d) render(); });
use('arquivos').then(a => { ARQ.porta = a || null; });
use('obs').then(o => { if (!o) return; OBS.sink = o; OBS.fila.push(...OBS.local.filter(e => !e.enviado)); if (OBS.fila.length) OBS.timer = setTimeout(obsEnviar, 3000); });
addEventListener('error', e => obs('erro', e.message || 'Erro no navegador', {fonte: String(e.filename || '').split('/').pop().split('?')[0], linha: e.lineno || '', pilha: String((e.error && e.error.stack) || '').slice(0, 1500)}));
addEventListener('unhandledrejection', e => { const r = e.reason || {}; obs('erro', r.message || String(r).slice(0, 300) || 'Promessa rejeitada', {pilha: String(r.stack || '').slice(0, 1500)}); });
addEventListener('visibilitychange', () => { if (document.hidden) obsEnviar(); });
// registra na porta de interface as implementações desta camada
Object.assign(UI, {render, toast, schedule}); Object.assign(UI.carregar, {usuarios: () => PACT.usrLoad(), auditoria: () => PACT.audLoad(), eventos: () => PACT.obsLoad()});
