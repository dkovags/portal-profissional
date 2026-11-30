// PDTICreator · camada 3: DOCUMENTOS E INTEGRAÇÕES (entrada e saída de arquivos)
// Geração de DOCX, PPTX, HTML e impressão (minuta, portarias, relatórios, dossiês, apresentação) e leitura
// de PDF, DOCX, planilhas e CSV (PDNTI, PETI, Plano de Trabalho, Caderno de Trabalho).
// Depende do núcleo e do domínio; não acessa a tela.

const para = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');
const tbl = (h, rows) => rows.length ? `<table><thead><tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p><i>Sem registros.</i></p>';
const GLOS = [['EFGD', 'Estratégia Federal de Governo Digital'], ['GUT', 'Gravidade, urgência e tendência'], ['PCA', 'Plano de Contratações Anual'], ['PDTIC', 'Plano Diretor de Tecnologia da Informação e Comunicação'], ['PEI', 'Planejamento Estratégico Institucional'], ['SEI', 'Sistema Eletrônico de Informações'], ['SISP', 'Sistema de Administração dos Recursos de Tecnologia da Informação'], ['SWOT', 'Forças, fraquezas, oportunidades e ameaças'], ['TIC', 'Tecnologia da Informação e Comunicação']];
function govElab() {
  const p = P(), pt = S.d.pt || {}, C = comiteL(), E = equipeOrd(), cs = p.comiteSigla ? `${p.comite} (${p.comiteSigla})` : p.comite;
  let o = `<h3>Governança da elaboração</h3><p>A proposta do ${esc(p.sigla)} é elaborada pela Equipe de Elaboração${pt.atoEquipe ? ' designada pela ' + esc(pt.atoEquipe.replace(/^(a|pela)\s+/i, '')) : ''},${p.tecnica ? ` submetida à manifestação técnica prévia do ${esc(p.tecnicaSigla ? p.tecnica + ' (' + p.tecnicaSigla + ')' : p.tecnica)} e` : ''} apreciada pelo ${esc(cs)}, cabendo ${p.autoridadeArt === 'A' ? 'à' : 'ao'} ${esc(p.autoridade)}${p.autoridadeNome ? ', ' + esc(p.autoridadeNome) + ',' : ''} a aprovação e a publicação do plano.</p>`;
  o += `<p><b>Composição do ${esc(p.comiteSigla || p.comite)}</b></p>` + (C.length ? tbl(['Nome', 'Cargo ou representação'], C) : '<p><i>[Informar a composição do comitê em Configuração › Perfil institucional]</i></p>');
  o += '<p><b>Equipe de Elaboração</b></p>' + (E.length ? tbl(['Nome', 'Função', 'Unidade'], E.map(e => [e.nome, funcaoEq(e) || PAPEL[e.papel] || '', e.unidade || ''])) : '<p><i>[Informar a equipe na etapa 1.2]</i></p>');
  return o;
}
function minutaBody() {
  const c = cfg(), t = S.d.tic || {}, om = objMap(), {L} = ranking(), k = capCalc(), M = metas(), AC = acoes(), B = planBud(), g3 = S.d.g3 || {}, pub = S.d.pub || {}, w = prior(), nm = new Map(all('nec').map(n => [n.id, n])), ys = anos(), mn = minuta();
  const sx = (k2, def) => secTxt(k2) ? para(mn['s_' + k2]) : def ? para(defTxt(k2)) : '<p><i>[Seção a redigir pela equipe]</i></p>';
  const h = n => `<h2>${esc(n)}</h2>`, ac = id => (AC.find(a => a.id === id) || {}).codigo || '';
  const fora = L.filter(x => x.p.dec && x.p.dec !== 'atender');
  const st = pub.data ? `Publicado por ${esc(pub.ato || 'Portaria')} nº ${esc(pub.numero || '')}, de ${esc(dt(pub.data))}${pub.autoridade ? ', ' + esc(pub.autoridade) : ''}.` : lockP() ? `Versão aprovada pelo Comitê em ${esc(dt(g3.data))}, linha de base v${esc(g3.versao)}.` : 'Minuta para apreciação do Comitê.';
  let s = `<header><h1>${esc(P().nome)}</h1><p><b>${esc(c.orgao || '')}</b> · ${esc(c.ciclo || '')} · vigência ${esc(dt(c.inicio))} a ${esc(dt(c.fim))}</p><p>${st} Gerado em ${esc(new Date().toLocaleDateString('pt-BR'))}.</p></header>`;
  s += h('Apresentação') + sx('apres');
  s += h('1. Introdução') + sx('intro') + para(c.escopo) + `<p>Unidades abrangidas: ${esc(unids().join(', ') || 'a definir')}.</p>`;
  s += h('2. Termos e abreviações') + tbl(['Sigla', 'Significado'], [...GLOS.filter(g => g[0] !== 'SEI' || P().proc === 'SEI'), ...(P().comiteSigla ? [[P().comiteSigla, P().comite]] : []), ...(P().tecnicaSigla ? [[P().tecnicaSigla, P().tecnica]] : [])].sort((a, b) => a[0].localeCompare(b[0])));
  s += h('3. Metodologia aplicada') + sx('metod', 1) + govElab();
  s += h('4. Documentos de referência') + (S.c.docref.size ? tbl(['Documento', 'Tipo', 'Como orienta o PDTIC'], all('docref').map(x => [x.titulo, TIPO_DOC[x.tipo] || '', x.uso || ''])) : secTxt('docs') ? `<ul>${String(mn.s_docs).split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : sx('docs'));
  s += h('5. Princípios e diretrizes') + (S.c.princ.size ? tbl(['Tipo', 'Texto', 'Fonte'], all('princ').sort((a, b) => (a.tipo || '').localeCompare(b.tipo || '')).map(p => [p.tipo === 'diretriz' ? 'Diretriz' : 'Princípio', p.texto, p.fonte || ''])) : sx('princ'));
  s += h('6. Organização da TIC') + tbl(['Perfil', 'Vínculo', 'Pessoas'], all('pes').map(p => [p.perfil, p.vinculo, p.qtd])) + tbl(['Contrato', 'Objeto', 'Fornecedor', 'Término', 'Valor anual'], all('con').map(x => [x.numero, x.objeto, x.fornecedor, dt(x.termino), x.valor ? brl(x.valor) : ''])) + tbl(['Sistema ou ativo', 'Situação'], all('ati').map(x => [x.nome, F_ATI[2][3][x.situacao] || '']));
  s += h('7. Resultado do PDTIC anterior') + tbl(['Código', 'Iniciativa, meta ou ação', 'Situação final', 'Motivos', 'Recomendação'], all('ant').sort(byCode).map(i => [i.codigo, i.descricao, ANT_ST[antSt(i)] || '', lbls(ANT_MOT, i.motivos), ANT_DEC[antDec(i)] || ''])) + ((S.d.anterior || {}).licoes ? `<p><b>Lições aprendidas:</b> ${esc(S.d.anterior.licoes)}</p>` : '');
  s += h('8. Referencial estratégico de TIC') + `<p><b>Missão:</b> ${esc(t.missao || '')}</p><p><b>Visão:</b> ${esc(t.visao || '')}</p><p><b>Valores:</b> ${esc(t.valores || '')}</p>` + tbl(['Código', 'Objetivo', 'Origem'], objs().map(o => [o.codigo, o.descricao, OBJ_ORIG[o.origem] || o.origem])) + '<h3>Análise SWOT</h3>' + tbl(['Quadrante', 'Fator'], all('swot').map(x => [QN[x.q], x.texto]));
  s += h('9. Alinhamento com a estratégia') + tbl(['Necessidade', 'Objetivos', 'Justificativa'], ativas().map(n => [`${n.codigo} ${n.titulo}`, (n.alin || []).map(a => (om.get(a.o) || {}).codigo).filter(Boolean).join(', '), (n.alin || []).map(a => a.j).filter(Boolean).join('; ')]));
  s += h('10. Inventário de necessidades') + `<p>Critérios de priorização: GUT (peso ${esc(w.wg)}), alinhamento estratégico (${esc(w.wa)}), menor custo (${esc(w.wc)}) e menor esforço (${esc(w.we)})${w.aprovado ? `, aprovados pelo Comitê${w.apData ? ' em ' + esc(dt(w.apData)) : ''}` : ''}.${w.obs ? ' ' + esc(w.obs) : ''}</p>` + (modoI() ? `<p>As ${ativas().length} necessidades foram agrupadas em ${S.c.inic.size} iniciativas, priorizadas pelo Comitê.</p>` + tbl(['Posição', 'Código', 'Iniciativa', 'Necessidades', 'Responsável', 'RGT', 'Pontos', 'Decisão'], L.map((x, i) => [(i + 1) + 'º', x.n.codigo, x.n.titulo, x.N.map(n => n.codigo).join(', '), x.i.resp || '', RGT_S[x.i.rgt || ''], x.s, DECP[x.p.dec] || 'Sem decisão'])) + '<h3>Necessidades e iniciativas</h3>' + tbl(['Código', 'Necessidade', 'Tipo', 'Unidade', 'Iniciativa'], ativas().map(n => [n.codigo, n.titulo, TIPOS[n.tipo] || '', n.unidade || '', (inicDe(n.id) || {}).codigo || 'Fora de iniciativa']))
    : tbl(['Posição', 'Código', 'Necessidade', 'Tipo', 'Unidade', 'Pontos', 'Decisão'], L.map((x, i) => [(i + 1) + 'º', x.n.codigo, x.n.titulo, TIPOS[x.n.tipo] || '', x.n.unidade || '', x.s, DECP[x.p.dec] || 'Sem decisão'])));
  s += h('11. Capacidade estimada de execução') + `<p>${esc(num(k.hEf))} horas efetivas na vigência (fator histórico de ${esc(k.fh)}%) e ${esc(brl(k.tot.r))} de orçamento previsto.</p>` + tbl(['Exercício', 'Custeio', 'Investimento'], ys.map(y => { const r = k.row(y); return [y, brl(r.c), brl(r.i)]; }));
  s += h(modoI() ? '12. Plano de iniciativas, metas e ações' : '12. Plano de metas e ações') + (modoI() ? '<h3>Iniciativas priorizadas</h3>' + tbl(['Código', 'Iniciativa', 'Escopo', 'Responsável', 'Gerente', 'RGT'], inicAt().sort(byCode).map(i => [i.codigo, i.titulo || '', i.escopo || '', i.resp || '', i.gerente || '', RGT_S[i.rgt || '']])) + (M.length ? '<h3>Metas e ações</h3>' : '') : '') + (M.map(m => `<h3>${esc(m.codigo)} · ${esc(m.descricao || '')}</h3><p>Indicador: ${esc([m.ind && S.c.ind.has(m.ind) ? S.c.ind.get(m.ind).codigo + ' ' + S.c.ind.get(m.ind).nome : '', m.indicador || ''].filter(Boolean).join(' · '))} · valor-alvo: ${esc(m.alvo || '')} · prazo: ${esc(dt(m.prazo))} · necessidades: ${esc((m.necs || []).map(id => (nm.get(id) || {}).codigo).filter(Boolean).join(', '))}.</p>` + tbl(['Código', 'Ação', 'Tipo', 'Responsável', 'Início', 'Término', 'Horas'], AC.filter(a => a.meta === m.id).map(a => [a.codigo, a.descricao, TIPO_ACAO[a.tipo] || '', a.resp || '', dt(a.inicio), dt(a.fim), a.horas || '']))).join('') || (modoI() ? '' : '<p><i>Sem metas.</i></p>'));
  s += cronoMinuta();
  s += indMinuta();
  s += h('13. Plano de gestão de pessoas') + ((S.d.prior || {}).semPessoal && !S.c.pplan.size ? '<p>Não há ações de pessoal previstas neste ciclo.</p>' : tbl(['Perfil ou competência', 'Pessoas', 'Forma', 'Ação apoiada', 'Exercício', 'Custo'], all('pplan').map(p => [p.perfil, p.qtd, FORMA[p.forma] || '', ac(p.acao), p.ano || '', p.custo ? brl(p.custo) : ''])));
  s += capMinuta();
  s += h('14. Plano orçamentário') + (modoI() ? '' : tbl(['Ação', ...ys.flatMap(y => ['Custeio ' + y, 'Invest. ' + y]), 'Item do PCA'], AC.map(a => [`${a.codigo} ${a.descricao || ''}`, ...ys.flatMap(y => [brl(a['c_' + y]), brl(a['i_' + y])]), a.pca || ''])) ) + (S.c.pnac.size ? '<h3>Plano de contratações de TIC</h3>' + pnacTbl() : '') + '<h3>Totais por exercício</h3>' + tbl(['Exercício', 'Custeio planejado', 'Investimento planejado', 'Teto de custeio', 'Teto de investimento'], B.map(b => [b.y, brl(b.c), brl(b.i), brl(b.cc), brl(b.ci)]));
  s += h('15. Plano de gestão de riscos') + tbl(['Risco', 'Ação', 'Nível', 'Resposta', 'Plano', 'Responsável'], all('risco').sort((a, b) => nivel(b) - nivel(a)).map(r => [r.descricao, ac(r.acao), `${nivTag(nivel(r))[1]} (${nivel(r)})`, RESP[r.resposta] || '', r.plano || '', r.resp || '']));
  s += h('16. Processo de revisão do PDTIC') + sx('rev', 1);
  s += h('17. Fatores críticos de sucesso') + tbl(['Fator', 'Como garantir', 'Responsável'], all('fcs').map(f => [f.fator, f.garantia || '', f.resp || '']));
  s += h('18. Conclusão') + sx('conc');
  s += h('19. Anexos') + '<h3>Anexo I · Inventário completo de necessidades</h3>' + tbl(['Código', 'Necessidade', 'Descrição', 'Unidade', 'Origem'], ativas().map(n => [n.codigo, n.titulo, n.descricao || '', n.unidade || '', ORIGENS[n.origem] || ''])) + '<h3>Anexo II · Necessidades não atendidas no ciclo</h3>' + tbl(['Código', modoI() ? 'Iniciativa ou necessidade' : 'Necessidade', 'Decisão', 'Justificativa'], [...fora.map(x => [x.n.codigo, x.n.titulo, DECP[x.p.dec], x.p.just || '']), ...(modoI() ? soltas().map(n => [n.codigo, n.titulo, 'Fora de iniciativa', priOf(n.id).just || '']) : [])]);
  return s;
}
function minutaHTML() { const c = cfg(); return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>PDTIC ${esc(c.ciclo || '')}</title><style>body{font:15px/1.55 Arial,sans-serif;max-width:920px;margin:32px auto;padding:0 16px;color:#1b1b1b}h1{color:#0c326f}h2{color:#1351b4;border-bottom:2px solid #1351b4;padding-bottom:4px;margin-top:32px}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0}th,td{border:1px solid #ccc;padding:6px;text-align:left;vertical-align:top}th{background:#eef3fb}</style></head><body>${minutaBody()}<\/body><\/html>`; }
function pnacTbl() {
  const PN = all('pnac').sort(byCode), tot = PN.reduce((s, p) => s + (+p.custeio || 0) + (+p.invest || 0), 0);
  const vin = p => ((S.c.inic.get(p.inic) || S.c.acao.get(p.acao) || {}).codigo) || '';
  return tbl(['Código', 'Contrato', 'Descrição', 'RGT', 'Segmento', 'Exercício', 'Investimento', 'Custeio', 'Vínculo'], PN.map(p => [p.codigo || '', p.contrato || '', p.descricao || '', RGT_S[p.rgt || ''], p.segmento || '', p.ano || '', brl(p.invest), brl(p.custeio), vin(p)])) + tbl(['Classificação RGT', 'Valor', 'Participação'], ['run', 'grow', 'transform', ''].map(k => { const v = PN.filter(p => (p.rgt || '') === k).reduce((s, p) => s + (+p.custeio || 0) + (+p.invest || 0), 0); return [k ? RGT_S[k] : 'Sem classificação', brl(v), pct(v, tot) + '%']; }).filter(r => r[1] !== brl(0)));
}
function ptHTML() {
  const c = cfg(), pt = S.d.pt || {}, g1 = S.d.g1 || {}, cr = all('crono').sort(cronoOrd), rel = cr.some(x => x.diaIni !== undefined && x.diaIni !== '');
  const s = `<h1>Plano de Trabalho para elaboração do PDTIC</h1><p><b>${esc(c.orgao || '')}</b> · ${esc(c.ciclo || '')} · vigência ${esc(dt(c.inicio))} a ${esc(dt(c.fim))}</p><p>${lockPrep() ? `Aprovado pelo Comitê em ${esc(dt(g1.data))}, linha de base v${esc(g1.versao)}.` : 'Versão para apreciação do Comitê.'}</p>
<h2>1. Abrangência e período</h2><p>Unidades abrangidas: ${esc(unids().join(', '))}.</p>${para(c.escopo)}
<h2>2. Objetivo</h2>${para(pt.objetivo)}
<h2>3. Equipe de elaboração</h2>${pt.atoEquipe ? `<p>Designação: ${esc(pt.atoEquipe)}.</p>` : ''}${tbl(['Nome', 'Função', 'Unidade'], equipeOrd().map(e => [e.nome, funcaoEq(e) || PAPEL[e.papel] || '', e.unidade || '']))}
<h2>4. Metodologia</h2>${para(secTxt('metod') ? minuta().s_metod : defTxt('metod'))}
<h2>5. Documentos de referência</h2>${tbl(['Documento', 'Tipo', 'Como orienta o PDTIC'], all('docref').map(x => [x.titulo, TIPO_DOC[x.tipo] || '', x.uso || '']))}
<h2>6. Estratégias da organização</h2>${tbl(['Código', 'Objetivo', 'Origem'], objs().filter(o => o.origem !== 'TIC').map(o => [o.codigo, o.descricao, OBJ_ORIG[o.origem] || o.origem]))}
<h2>7. Princípios e diretrizes</h2>${tbl(['Tipo', 'Texto', 'Fonte'], all('princ').map(p => [p.tipo === 'diretriz' ? 'Diretriz' : 'Princípio', p.texto, p.fonte || '']))}
<h2>8. Premissas e restrições</h2><p><b>Premissas:</b></p>${para(pt.premissas)}<p><b>Restrições:</b></p>${para(pt.restricoes)}${pt.comunicacao ? '<p><b>Comunicação:</b></p>' + para(pt.comunicacao) : ''}
<h2>9. Cronograma</h2>${rel ? `<p>Prazos em dias corridos, contados a partir ${pt.marcoDesc ? 'da ' + esc(pt.marcoDesc.replace(/^(a|da)\s+/i, '')) : 'do marco inicial'} (dia 0${pt.marco0 ? ', ' + esc(dt(pt.marco0)) : ''})${pt.prazoGlobal ? `, com prazo global de ${esc(pt.prazoGlobal)} dias` : ''}.${pt.susp ? ` A contagem fica suspensa de ${esc(String(pt.susp).split(/\n+/).filter(Boolean).join('; '))}.` : ''}</p>` : ''}${tbl(['Etapa ou marco', ...(rel ? ['Dia início', 'Dia fim'] : []), 'Início', 'Término', 'Responsável'], cr.map(x => [x.etapa, ...(rel ? [x.diaIni ?? '', x.diaFim === '' || x.diaFim == null ? 'A definir' : x.diaFim] : []), dt(x.inicio), dt(x.fim), x.resp || '']))}${pt.produtos ? '<h2>10. Produtos esperados</h2>' + para(pt.produtos) : ''}${pt.riscosEl ? '<h2>11. Riscos da elaboração</h2>' + para(pt.riscosEl) : ''}${pt.sucesso ? '<h2>12. Critérios de sucesso</h2>' + para(pt.sucesso) : ''}`;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>PT-PDTIC ${esc(c.ciclo || '')}</title><style>body{font:15px/1.55 Arial,sans-serif;max-width:920px;margin:32px auto;padding:0 16px;color:#1b1b1b}h1{color:#0c326f}h2{color:#1351b4;border-bottom:2px solid #1351b4;padding-bottom:4px;margin-top:28px}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0}th,td{border:1px solid #ccc;padding:6px;text-align:left;vertical-align:top}th{background:#eef3fb}</style></head><body>${s}<\/body><\/html>`;
}
// ===== Importação do Plano de Trabalho e da portaria =====
async function unzipTxt(buf, name) {
  const dv = new DataView(buf); let e = buf.byteLength - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('arquivo DOCX inválido');
  const n = dv.getUint16(e + 10, true); let q = dv.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) {
    const met = dv.getUint16(q + 10, true), csz = dv.getUint32(q + 20, true), nl = dv.getUint16(q + 28, true), xl = dv.getUint16(q + 30, true), cl = dv.getUint16(q + 32, true), lo = dv.getUint32(q + 42, true), nm = new TextDecoder().decode(new Uint8Array(buf, q + 46, nl));
    if (nm === name) { const st = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = new Uint8Array(buf, st, csz); if (met === 0) return new TextDecoder().decode(data); const out = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); return new TextDecoder().decode(out); }
    q += 46 + nl + xl + cl;
  }
  return null;
}
function docxTexto(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml'), body = doc.getElementsByTagName('w:body')[0]; if (!body) return '';
  const pTxt = p => { let t = ''; for (const n of p.getElementsByTagName('*')) { if (n.tagName === 'w:t') t += n.textContent; else if (n.tagName === 'w:tab') t += '\t'; else if (n.tagName === 'w:br' || n.tagName === 'w:cr') t += ' '; } return (p.getElementsByTagName('w:numPr').length ? '• ' : '') + t; };
  const out = [];
  for (const n of body.children) {
    if (n.tagName === 'w:p') out.push(pTxt(n));
    else if (n.tagName === 'w:tbl') for (const tr of n.getElementsByTagName('w:tr')) out.push([...tr.children].filter(c => c.tagName === 'w:tc').map(tc => [...tc.getElementsByTagName('w:p')].map(pTxt).join(' ').replace(/\s+/g, ' ').trim()).join('\t'));
  }
  return out.join('\n');
}
async function pdfTexto(buf) {
  const pdfjs = await import(window.PDTIC_PDFJS), base = window.PDTIC_PDFJS.replace(/pdf\.min\.mjs$/, ''); pdfjs.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
  const doc = await pdfjs.getDocument({data: new Uint8Array(buf), cMapUrl: base + 'cmaps/', cMapPacked: true, standardFontDataUrl: base + 'standard_fonts/'}).promise, out = [];
  for (let i = 1; i <= Math.min(doc.numPages, 300); i++) {
    const tc = await (await doc.getPage(i)).getTextContent(), L = new Map();
    for (const it of tc.items) { if (!it.str) continue; const y = Math.round(it.transform[5] / 3) * 3; if (!L.has(y)) L.set(y, []); L.get(y).push({x: it.transform[4], w: it.width || 0, s: it.str}); }
    for (const y of [...L.keys()].sort((a, b) => b - a)) { const it = L.get(y).sort((a, b) => a.x - b.x); let t = '', end = null; for (const k of it) { t += end === null ? k.s : (k.x - end > 14 ? '\t' : (k.x - end > 1 ? ' ' : '')) + k.s; end = k.x + k.w; } out.push(t); }
  }
  return out.join('\n');
}
function ptParse(texto) {
  let L = String(texto || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\u00a0/g, ' ').replace(/ {3,}/g, '\t').replace(/ +/g, ' ').replace(/ ?\t ?/g, '\t').replace(/^\t+|\t+$/g, '').trim()).filter(l => l && !/Endereço para verificação|Documento assinado eletronicamente|^Página \d+ de \d+$|— Página \d+ de \d+/.test(l));
  const freq = new Map(); L.forEach(l => freq.set(l, (freq.get(l) || 0) + 1)); L = L.filter(l => (freq.get(l) || 0) < 4 || l.length < 4);
  const T = L.join('\n'), r = {};
  const atos = [...T.matchAll(/^(PORTARIA|RESOLUÇÃO)\s+((?:[A-ZÇ]+\/)?[A-ZÇ]+\s+)?n[º°o]\.?\s*([\d.\/]*\d)/gm)];
  if (atos.length) r.ato = atos[0][0].replace(/\s+/g, ' ');
  const cic = {}; for (const m of T.matchAll(/\b(?:PDTIC|PDNTI|PDTI)\s*(?:para o (?:biênio|triênio)\s*)?(\d{4})\s*[–-]\s*(\d{4})/gi)) { const k = m[1] + '-' + m[2]; cic[k] = (cic[k] || 0) + 1; }
  const ck = Object.entries(cic).sort((a, b) => b[1] - a[1])[0]; if (ck) { const [a, b] = ck[0].split('-'); r.ciclo = `${a}-${b}`; r.inicio = `${a}-01-01`; r.fim = `${b}-12-31`; }
  const pz = T.match(/prazo(?: global)? de (?:até )?(\d{1,3})\s*\(/i); if (pz) r.prazoGlobal = +pz[1];
  const su = T.match(/suspensa no período de (\d{1,2})º? de (\w+) a (\d{1,2})º? de (\w+)/i); if (su && MESES[norm(su[2])] && MESES[norm(su[4])]) r.susp = `${su[1].padStart(2, '0')}/${String(MESES[norm(su[2])]).padStart(2, '0')} a ${su[3].padStart(2, '0')}/${String(MESES[norm(su[4])]).padStart(2, '0')}`;
  const m0 = T.match(/dia 0 a data de\s+(publicação\s+d[ao]\s[^,.;]+)/i) || T.match(/(publicação d[ao] Portaria[^,.;(]*)\s*\(marco inicial\)/i); if (m0) r.marcoDesc = m0[1].replace(/\s+/g, ' ');
  const ab = T.match(/(?:O PDTIC|O PETI e o PDTIC)[^.]*abranger[^.]*\./i); if (ab) r.escopo = ab[0].replace(/\s+/g, ' ');
  // equipe
  const eq = new Map(), papelDe = t => /substitut/i.test(t) ? 'subst' : /coordenador/i.test(t) ? 'coord' : 'tic';
  const nomeOk = t => /^[A-ZÀ-Ý][A-Za-zÀ-ÿ'´ ]{5,79}$/.test(t) && t.trim().split(/\s+/).length >= 2 && !/^(nome|equipe|comit|fase)/i.test(t);
  const tit = t => t === t.toUpperCase() ? t.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m0_, s1, c) => s1 + c.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase()) : t;
  for (const l of L) { const m = l.match(/^[IVXLC]+\s*[–-]\s*([^–\-;]+?)(?:\s*[–-]\s*([^;.]+))?[;.]?$/); if (m && nomeOk(m[1].trim())) { const n = tit(m[1].trim()); eq.set(norm(n), {nome: n, papel: papelDe(m[2] || '')}); } }
  if (!eq.size) for (const l of L) { const c = l.split(/\t| {3,}/).map(x => x.trim()); if (c.length >= 2 && nomeOk(c[0]) && /coordenador|integrante|membro|servidor/i.test(c[1])) eq.set(norm(c[0]), {nome: tit(c[0]), papel: papelDe(c[1])}); }
  r.equipe = [...eq.values()];
  // seções do plano
  const KEY = [['objetivo', /^objetivos?\b/], ['alinhamento', /^alinhamento/], ['equipe', /^equipe/], ['metodo', /^metod/], ['cronograma', /^cronograma/], ['produtos', /^produtos/], ['riscos', /^riscos/], ['sucesso', /^criterios de sucesso/], ['comunicacao', /^(plano de )?comunicacao/], ['premissas', /^premissas/], ['restricoes', /^restricoes/], ['intro', /^(introducao|visao geral|justificativa|recursos|fatores)/]];
  const sec = {}; let cur = null;
  for (const l of L) {
    const h = l.length < 70 && !l.includes('\t') ? norm(l).replace(/^\d+(\.\d+)*\.?\s*/, '').replace(/:$/, '') : null, hit = h !== null && (/^\d+(\.\d+)*\.?\s+\S/.test(l) || h.length < 30) ? KEY.find(([, rx]) => rx.test(h)) : null;
    if (hit && !(hit[0] === 'objetivo' && /especificos/.test(h))) { cur = hit[0]; if (!sec[cur]) sec[cur] = []; continue; }
    if (/^(MINISTÉRIO PÚBLICO|PORTARIA|RESOLUÇÃO|O PROCURADOR|O PRESIDENTE)/.test(l)) cur = null;
    if (cur) sec[cur].push(l);
  }
  const txt = k => (sec[k] || []).join('\n').trim();
  if (sec.objetivo) r.objetivo = txt('objetivo');
  if (sec.premissas) { const a = sec.premissas, i = a.findIndex(l => /^restri/i.test(norm(l))); r.premissas = (i >= 0 ? a.slice(0, i) : a).filter(l => !/^premissas:?$/i.test(l)).join('\n'); if (i >= 0) r.restricoes = a.slice(i + 1).join('\n'); }
  if (sec.restricoes) r.restricoes = txt('restricoes');
  if (sec.comunicacao) r.comunicacao = txt('comunicacao');
  if (sec.produtos) r.produtos = txt('produtos');
  if (sec.sucesso) r.sucesso = txt('sucesso');
  if (sec.riscos) r.riscosEl = sec.riscos.filter(l => !/^risco\b/i.test(norm(l))).map(l => l.split('\t').join(' · ')).join('\n');
  // documentos de referência citados no alinhamento
  const ds = new Map(); for (const m of txt('alinhamento').matchAll(/(Resolução [^,;\n]*?n?º?\s*[\d.]+\/\d{4}|Portaria [^,;\n]*?n?º?\s*[\d.]+\/\d{4}|Lei (?:Complementar )?nº?\s*[\d.]+\/\d{4}|Decreto nº?\s*[\d.]+\/\d{4}|(?:PEI|PETI|PEN-MP) \d{4}[–-]\d{4}|Plano Estratégico [^,;\n(]{3,60}\d{4}[–-]\d{4})(\s*\([^)]{3,90}\))?/g)) { const t = (m[1] + (m[2] || '')).replace(/\s+/g, ' ').trim(); ds.set(norm(m[1]), t); }
  r.docs = [...ds.values()];
  // cronograma
  const cr = [], rows = (sec.cronograma || []).map(l => l.split(/\t| {3,}/).map(x => x.trim()).filter(Boolean));
  let hd = rows.find(c => c.some(x => /^atividade/i.test(norm(x))) && c.some(x => /^inicio/i.test(norm(x)))), ix = {};
  if (hd) { hd.forEach((x, i) => { const n = norm(x); if (/^fase/.test(n)) ix.fase = i; else if (/^atividade|^etapa/.test(n)) ix.ativ = i; else if (/^resp/.test(n)) ix.resp = i; else if (/^inicio/.test(n)) ix.ini = i; else if (/^fim|^termino/.test(n)) ix.fim = i; }); }
  const val = v => { v = String(v || '').trim(); if (/^\d{1,3}$/.test(v)) return {d: +v}; const m = v.match(/^(\d{2})\/(\d{2})\/(\d{2,4})$/); if (m) return {dt: `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2]}-${m[1]}`}; return {}; };
  const FASES = /^(Preparação|Diagnóstico|Planejamento|Acompanhamento)$/i;
  for (const c of rows) {
    if (c === hd || c.some(x => /^atividade/i.test(norm(x)))) continue;
    const cc = c[0] && FASES.test(c[0]) ? c.slice(1) : c, tail = cc.slice(-2), nums = tail.map(val);
    if (cc.length >= 3 && nums.every(v => v.d !== undefined || v.dt || /a definir/i.test(String(tail[nums.indexOf(v)] || '')))) {
      const resp = cc.length >= 4 ? cc[cc.length - 3] : '', at = cc.slice(0, cc.length >= 4 ? -3 : -2).join(' ');
      cr.push({etapa: at, resp, diaIni: nums[0].d ?? '', diaFim: nums[1].d ?? '', inicio: nums[0].dt || '', fim: nums[1].dt || ''});
    } else if (cr.length && cc.length && cc.join(' ').length < 80 && !/^(os prazos|a contagem)/i.test(norm(cc[0]))) cr[cr.length - 1].etapa += ' ' + cc.join(' ');
    else if (/^os prazos/i.test(norm(cc[0] || ''))) break;
  }
  cr.forEach((x, i) => { x.ord = i; const n = norm(x.etapa); x.marco = /aprovar e publicar|publicar o pdtic/.test(n) ? 'pub' : /apreciacao do|aprovar a proposta/.test(n) ? 'G3' : /aprovar o plano|aprovar plano de trabalho/.test(n) ? 'G1' : ''; });
  r.crono = cr;
  return r;
}
const PTI_L = [['ciclo', 'Ciclo e vigência'], ['escopo', 'Abrangência (escopo)'], ['objetivo', 'Objetivo'], ['premissas', 'Premissas'], ['restricoes', 'Restrições'], ['comunicacao', 'Plano de comunicação'], ['produtos', 'Produtos esperados'], ['riscosEl', 'Riscos da elaboração'], ['sucesso', 'Critérios de sucesso'], ['ato', 'Ato de designação da equipe'], ['equipe', 'Equipe'], ['docs', 'Documentos de referência'], ['contagem', 'Contagem em dias (marco, prazo, suspensão)'], ['crono', 'Cronograma']];
const wrapDoc = (title, body) => `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:15px/1.55 Arial,sans-serif;max-width:920px;margin:32px auto;padding:0 16px;color:#1b1b1b}h1{color:#0c326f}h2{color:#1351b4;border-bottom:2px solid #1351b4;padding-bottom:4px;margin-top:28px}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0}th,td{border:1px solid #ccc;padding:6px;text-align:left;vertical-align:top}th{background:#eef3fb}</style></head><body>${body}<\/body><\/html>`;
function acBody(p) {
  const c = cfg(), k = acompKpi(), mm = new Map(metas().map(m => [m.id, m])), r = S.c.relat.get(p.id) || {};
  const R = all('risco').filter(x => nivel(x) >= 15);
  return `<h1>Relatório de acompanhamento do PDTIC</h1><p><b>${esc(c.orgao || '')}</b> · ${esc(c.ciclo || '')} · período ${esc(p.label)} (${esc(dt(p.ini))} a ${esc(dt(p.fim))})</p>
<h2>1. Visão geral</h2><p>Execução média das ações: ${k.pctM}%. Ações concluídas: ${k.conc} de ${k.AC.length}. Ações atrasadas: ${k.atr}. Valor executado: ${esc(brl(k.exe))} de ${esc(brl(k.pla))} planejados. Metas atingidas: ${k.ating} de ${k.M.length}.</p>
${modoI() ? '<h3>Iniciativas priorizadas</h3>' + tbl(['Iniciativa', 'Responsável', 'Situação', '%', 'Observação'], inicAt().sort(byCode).map(i => { const e = exOf(i.id); return [`${i.codigo} ${i.titulo || ''}`, i.resp || '', EXST[e.status || 'nao_iniciada'], (+e.pct || 0) + '%', e.obs || '']; })) : ''}<h2>2. Metas</h2>${tbl(['Meta', 'Indicador', 'Alvo', 'Medição até o período', 'Situação'], metas().map(m => { const u = ultMed(m.id, p.fim) || {}; return [`${m.codigo} ${m.descricao || ''}`, m.indicador || '', m.alvo || '', u.valor ? `${u.valor} (${dt(u.data)})` : 'Sem medição', MSIT[u.sit] || '']; }))}
<h2>3. Ações</h2>${tbl(['Ação', 'Meta', 'Prazo', 'Situação', '%', 'Executado', 'Observação'], acoes().map(a => { const e = exOf(a.id); return [`${a.codigo} ${a.descricao || ''}`, (mm.get(a.meta) || {}).codigo || '', dt(a.fim), sitAcao(a)[1], (+e.pct || 0) + '%', brl(e.executado), e.obs || '']; }))}
<h2>4. Riscos altos</h2>${tbl(['Risco', 'Nível', 'Resposta', 'Plano'], R.map(x => [x.descricao, nivel(x), RESP[x.resposta] || '', x.plano || '']))}
<h2>5. Encaminhamentos</h2>${para(r.encaminhamentos) || '<p><i>A registrar após a reunião do Comitê.</i></p>'}`;
}
function rrBody() {
  const c = cfg(), p = P(), a = S.d.acomp || {}, D = rrDados(), k = D.k, nm = new Map(all('nec').map(n => [n.id, n])), mm = new Map(metas().map(m => [m.id, m]));
  const pend = D.AV.filter(r => r.status !== 'concluida' || ANT_GERA.has(r.decisao)), cnt = (Mp, key) => Object.entries(Mp).map(([v, t]) => [t, D.AV.filter(r => (r[key] || []).includes(v)).length]).filter(x => x[1]);
  const pc = (n, d) => d ? Math.round(100 * n / d) + '%' : '–', cs = cicloS();
  let n = 0; const h2 = t => `<h2>${++n}. ${esc(t)}</h2>`;
  let h = `<h1>${esc(p.rf)} · ${esc(cs)}</h1><p><b>${esc(c.orgao || '')}</b> · vigência de ${esc(dt(c.inicio))} a ${esc(dt(c.fim))}${a.rrData ? ' · emitido em ' + esc(dt(a.rrData)) : ''}</p>`;
  h += h2('Apresentação') + `<p>Este relatório apresenta os resultados do ${esc(p.nome)} ${esc(String(c.ciclo || ''))} do ${esc(c.orgao || 'órgão')}, conforme a fase de Acompanhamento do Guia de PDTIC do SISP. Consolida a execução das ações, o alcance das metas e dos objetivos, a execução orçamentária, os indicadores de TI e as revisões do plano, e encaminha as pendências ao próximo ciclo.</p>` + (D.aberta ? `<p><i>Prévia: a vigência termina em ${esc(dt(c.fim))}; os números refletem a situação em ${esc(dt(today()))}.</i></p>` : '');
  h += h2('Síntese') + `<p>${modoI() ? `Foram concluídas ${k.iConc} das ${k.IN.length} iniciativas priorizadas. ` : ''}Das ${k.M.length} metas, ${k.ating} ${k.ating === 1 ? 'foi atingida' : 'foram atingidas'} (${pc(k.ating, k.M.length)}). Das ${k.AC.length} ações, ${k.conc} ${k.conc === 1 ? 'foi concluída' : 'foram concluídas'} (${pc(k.conc, k.AC.length)}), com execução média de ${k.pctM}%${D.comReal.length ? `; das concluídas com data de término registrada, ${D.comReal.length - D.atras.length} ${D.comReal.length - D.atras.length === 1 ? 'terminou' : 'terminaram'} no prazo e ${D.atras.length} com atraso médio de ${D.atrMed} dias` : ''}. Foram executados ${esc(brl(k.exe))} de ${esc(brl(k.pla || D.plan))} planejados (${pc(k.exe, k.pla || D.plan)}).${D.R.length ? ` O plano teve ${D.R.length} ${D.R.length > 1 ? 'revisões aprovadas' : 'revisão aprovada'} pelo ${esc(p.comiteSigla || p.comite)} durante a vigência.` : ''}</p>`
    + tbl(['Indicador do ciclo', 'Resultado'], [['Metas atingidas', `${k.ating} de ${k.M.length} (${pc(k.ating, k.M.length)})`], ['Ações concluídas', `${k.conc} de ${k.AC.length} (${pc(k.conc, k.AC.length)})`], ['Execução média das ações', k.pctM + '%'], ...(D.comReal.length ? [['Ações concluídas no prazo', `${D.comReal.length - D.atras.length} de ${D.comReal.length}`]] : []), ['Execução orçamentária', `${brl(k.exe)} de ${brl(k.pla || D.plan)} (${pc(k.exe, k.pla || D.plan)})`], ...(D.R.length ? [['Revisões aprovadas', String(D.R.length)]] : []), ...(D.K.length ? [['Capacitações concluídas', `${D.Kc.length} de ${D.K.length}`]] : [])]);
  if (D.objsL.length) h += h2('Alcance dos objetivos estratégicos') + `<p>Para cada objetivo, as necessidades tratadas pelo plano e as metas que as atenderam.</p>` + tbl(['Objetivo', 'Necessidades', 'Metas', 'Metas atingidas'], D.objsL.map(x => [`${x.o.codigo || ''} ${x.o.descricao || x.o.titulo || ''}`.trim(), String(x.n), x.M.map(m => m.codigo).join(', '), `${x.ating} de ${x.M.length}`]));
  h += h2('Resultado das metas') + (D.msit.length ? `<p>${D.msit.map(([l, v]) => `${l}: ${v}`).join('; ')}.</p>` : '') + tbl(['Meta', 'Necessidades', 'Valor-alvo', 'Prazo', 'Resultado final', 'Situação'], metas().map(m => { const u = ultMed(m.id) || {}; return [`${m.codigo} ${m.descricao || ''}`, (m.necs || []).map(i => (nm.get(i) || {}).codigo).filter(Boolean).join(', '), m.alvo || '', m.prazo ? dt(m.prazo) : '', u.valor ? `${u.valor}${u.data ? ' (' + dt(u.data) + ')' : ''}` : '', MSIT[u.sit] || 'Sem medição']; }));
  h += h2('Execução das ações') + tbl(['Ação', 'Meta', 'Situação', '%', 'Término previsto', 'Término real', 'Desvio (dias)', 'Executado'], D.prazo.map(x => [`${x.a.codigo} ${x.a.descricao || ''}`, (mm.get(x.a.meta) || {}).codigo || '', EXST[x.e.status || 'nao_iniciada'], (x.e.status === 'concluida' ? 100 : +x.e.pct || 0) + '%', x.a.fim ? dt(x.a.fim) : '', x.real ? dt(x.real) : '', x.desvio === null ? '' : x.desvio > 0 ? '+' + x.desvio : String(x.desvio), brl(x.e.executado)]));
  if (D.B.length) h += h2('Execução orçamentária') + `<p>Valores planejados por exercício (ações, pessoal e capacitação) e valor executado informado nas ações. O executado não é registrado por exercício.</p>` + tbl(['Exercício', 'Custeio planejado', 'Investimento planejado', 'Total planejado'], [...D.B.map(b => [b.y, brl(b.c), brl(b.i), brl(b.c + b.i)]), ['Total da vigência', brl(D.B.reduce((s2, b) => s2 + b.c, 0)), brl(D.B.reduce((s2, b) => s2 + b.i, 0)), brl(D.plan)], ['Executado informado', '', '', brl(k.exe)]]);
  if (D.I.length) h += h2(`Indicadores de TI do ${petiNome()}`) + tbl(['Indicador', ...D.I[0].anos.flatMap(y => [`Meta ${y.y}`, `Apurado ${y.y}`])], D.I.map(t => [`${t.x.codigo || ''} ${t.x.nome || ''}`, ...t.anos.flatMap(y => [y.meta || '–', y.valor ? `${y.valor}${y.sit ? ' (' + y.sit + ')' : ''}` : '–'])]));
  if (D.K.length) h += h2('Capacitação') + `<p>${D.Kc.length} de ${D.K.length} ações de capacitação concluídas.</p>` + tbl(['Exercício', 'Planejadas', 'Concluídas', 'Vagas', 'Custo planejado'], anos().map(y => { const L = D.K.filter(c2 => String(c2.ano) === y); return [y, String(L.length), String(L.filter(c2 => c2.sit === 'concluida').length), String(L.reduce((s2, c2) => s2 + (+c2.vagas || 0), 0)), brl(capCusto(y))]; }).filter(r => r[1] !== '0'));
  if (D.R.length) h += h2('Revisões do plano') + tbl(['Data', 'Tipo', 'Descrição', 'Situação'], D.R.map(r => [dt(String(r.data || r.criado || '').slice(0, 10)), REVT[r.tipo] || '', r.descricao || '', REVS[r.status] || '']));
  h += h2('Avaliação final e pendências') + `<p>Avaliação de cada ${modoI() ? 'iniciativa' : 'ação'} com a mesma classificação da atividade 2.1, para que o próximo ciclo a importe sem retrabalho. ${pend.length ? `${pend.length} ${pend.length > 1 ? 'itens seguem' : 'item segue'} como pendência.` : 'Não há pendências.'}</p>` + (pend.length ? tbl([modoI() ? 'Iniciativa' : 'Ação', 'Situação final', 'Motivos', 'Recomendação', 'Demandas pendentes'], pend.map(r => [`${r.codigo} ${r.descricao || ''}`, ANT_ST[r.status] || '', lbls(ANT_MOT, r.motivos), ANT_DEC[r.decisao] || '', itensDe(r.pendencias).join('; ')])) : '') + (cnt(ANT_RES, 'resultados').length ? '<h3>Resultados e benefícios</h3>' + tbl(['Resultado', 'Itens'], cnt(ANT_RES, 'resultados')) : '') + (cnt(ANT_MOT, 'motivos').length ? '<h3>Motivos de não conclusão</h3>' + tbl(['Motivo', 'Itens'], cnt(ANT_MOT, 'motivos')) : '');
  h += h2('Lições aprendidas') + (para(a.licoes) || '<p><i>A registrar.</i></p>');
  h += h2('Recomendações para o próximo ciclo') + (D.dec.length ? `<p>Encaminhamento dos itens avaliados:</p>` + tbl(['Recomendação', 'Itens'], D.dec.map(([l, v]) => [l, String(v)])) : '') + (para(a.rrRecom) || (D.dec.length ? '' : '<p><i>A registrar.</i></p>'));
  h += h2('Encaminhamento') + `<p>Este relatório é submetido ao ${esc(p.comite)}${p.comiteSigla ? ' (' + esc(p.comiteSigla) + ')' : ''}. As pendências e recomendações seguem para a atividade 2.1 (Resultados do ${esc(p.sigla)} anterior) do próximo ciclo, por meio do arquivo de pendências gerado pelo sistema.</p>`;
  return h;
}
// apresentação do Relatório de Resultados ao Comitê
function rrSlides() {
  const D = rrDados(), k = D.k, p = P(), out = [], pcN = (x, y) => y ? Math.round(100 * x / y) : 0;
  out.push([...slBase('Resultados do ciclo', `Vigência de ${dt(cfg().inicio)} a ${dt(cfg().fim)}${D.aberta ? ' · prévia' : ''}`), ...kpisP(Y0, [{v: `${k.ating}/${k.M.length}`, l: 'metas atingidas'}, {v: `${k.conc}/${k.AC.length}`, l: 'ações concluídas'}, {v: k.pctM + '%', l: 'execução média'}, {v: pcN(k.exe, k.pla || D.plan) + '%', l: 'execução orçamentária'}]), ...(D.msit.length ? barsP(0.6, Y0 + 1.8, 12.1, D.msit.map(([l, v]) => ({l, v, cor: /Atingida/.test(l) ? '2E7D32' : /Crítica|Não/.test(l) ? 'C0392B' : /Atenção/.test(l) ? 'C58B00' : AZ2}))) : [])]);
  if (D.objsL.length) out.push([...slBase('Alcance dos objetivos estratégicos'), ...tblP(0.6, Y0, 12.1, ['Objetivo', 'Necessidades', 'Metas', 'Atingidas'], D.objsL.map(x => [cut(`${x.o.codigo || ''} ${x.o.descricao || x.o.titulo || ''}`, 70), String(x.n), x.M.map(m => m.codigo).join(', '), `${x.ating}/${x.M.length}`]), [6, 1.4, 3, 1.3])]);
  if (D.comReal.length) out.push([...slBase('Prazos das ações', `${D.comReal.length} ações concluídas com término registrado`), ...kpisP(Y0, [{v: String(D.comReal.length - D.atras.length), l: 'concluídas no prazo'}, {v: String(D.atras.length), l: 'concluídas com atraso'}, {v: D.atrMed + ' dias', l: 'atraso médio'}]), ...tblP(0.6, Y0 + 1.6, 12.1, ['Ação', 'Previsto', 'Real', 'Desvio'], D.atras.sort((a, b) => b.desvio - a.desvio).map(x => [cut(`${x.a.codigo} ${x.a.descricao || ''}`, 70), dt(x.a.fim), dt(x.real), '+' + x.desvio + ' dias']), [7, 1.6, 1.6, 1.6], 8)]);
  if (D.I.length) out.push([...slBase('Indicadores de TI', petiNome()), ...tblP(0.6, Y0, 12.1, ['Indicador', ...D.I[0].anos.map(y => `Meta / apurado ${y.y}`)], D.I.map(t => [cut(`${t.x.codigo || ''} ${t.x.nome || ''}`, 55), ...t.anos.map(y => `${y.meta || '–'} / ${y.valor || '–'}`)]), [5, ...D.I[0].anos.map(() => 2.5)])]);
  if (D.dec.length) out.push([...slBase('Encaminhamento dos itens avaliados', `${D.AV.length} ${D.AV.length === 1 ? 'item avaliado' : 'itens avaliados'}`), ...barsP(0.6, Y0 + 0.1, 12.1, D.dec.map(([l, v]) => ({l, v})))]);
  const lic = itensDe((S.d.acomp || {}).licoes).slice(0, 7);
  if (lic.length) out.push([...slBase('Lições aprendidas'), bulletsP(0.6, Y0, 12.1, lic.map(l => cut(l, 150)), 17)]);
  out.push([...slBase(`Para deliberação do ${p.comiteSigla || p.comite}`), bulletsP(0.6, Y0, 12.1, [`Apreciar o ${p.rf} do ${cicloS()}`, 'Aprovar as recomendações e o encaminhamento das pendências ao próximo ciclo', 'Registrar as lições aprendidas para a elaboração do próximo plano'], 18)]);
  return out;
}
function rrJSON() {
  return JSON.stringify({formato: 'pdticreator-rr', versao: 2, orgao: cfg().orgao || '', ciclo: cfg().ciclo || '', gerado: now(), licoes: (S.d.acomp || {}).licoes || '', itens: rrItems().map(a => { const r = avalRec('rr', a), e = exOf(a.id); return {codigo: a.codigo, descricao: a.descricao || '', responsavel: a.resp || '', status: r.status, execucao: Math.max(0, Math.min(100, +e.pct || 0)), justificativa: r.justificativa, pendencias: r.pendencias, motivos: r.motivos, resultados: r.resultados, decisao: r.decisao}; })}, null, 1);
}

const qRows = () => [['Código', 'Bloco', 'Pergunta', 'Orientação', 'Tipo', 'Opções', 'Obrigatória', 'Gera necessidade', 'Ordem'], ...quests().filter(q => q.sit !== 'ret').map(q => [q.codigo, q.bloco, q.texto, q.ajuda, QTIPO[q.tipo] || q.tipo, q.opcoes, q.obrig ? 'Sim' : 'Não', q.gera ? (TIPOS[q.gera] || 'Sim') : 'Não', q.ordem])];
// questionário formatado para enviar às unidades (DOCX): perguntas ativas por bloco, com orientação, prazo e formato de envio
function questionarioHTML() {
  const c = S.d.questionario || {}, Q = qAtivas(), B = [...new Set(Q.map(q => q.bloco || ''))], envio = (S.d.kickoff || {}).envio;
  let h = `<h1>${esc(c.titulo || 'Questionário de levantamento de necessidades de TIC')}</h1>${c.intro ? `<p>${esc(c.intro)}</p>` : ''}${c.prazo ? `<p><b>Responder até ${esc(dt(c.prazo))}.</b></p>` : ''}`, n = 0;
  for (const b of B) {
    h += b ? `<h2>${esc(b)}</h2>` : '';
    h += Q.filter(q => (q.bloco || '') === b).map(q => `<p><b>${++n}. ${esc(q.texto)}</b>${q.obrig ? ' (obrigatória)' : ''}${q.aplica === 'prt' ? ' <i>(somente PRTs)</i>' : q.aplica === 'pgt' ? ' <i>(somente PGT)</i>' : ''}</p>${q.ajuda ? `<p><i>${esc(q.ajuda)}</i></p>` : ''}${q.opcoes ? `<p>Opções: ${esc(String(q.opcoes).split(/\n|;/).map(x => x.trim()).filter(Boolean).join(' · '))}</p>` : ''}<p>Resposta:</p><p>&nbsp;</p>`).join('');
  }
  return h + (envio ? `<p><b>Formato de envio:</b> ${esc(envio)}</p>` : '');
}
const rHead = () => ['Unidade', 'Respondente', 'E-mail', 'Data', ...qAtivas().map(q => `${q.codigo} - ${q.texto}`)];
// --- XLSX lido no navegador, sem dependências: primeira planilha, com textos, números, datas (dd/mm/aaaa),
// percentuais e valores lógicos; devolve linhas de texto, como o CSV
const xlsxCol = ref => { let n = 0; for (const ch of ref.replace(/\d+$/, '').toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
async function lerXlsx(buf) {
  const ler = async n => { const t = await unzipTxt(buf, n); return t ? new DOMParser().parseFromString(t, 'application/xml') : null; };
  const wb = await ler('xl/workbook.xml'); if (!wb) throw new Error('XLSX sem workbook');
  const sh = wb.getElementsByTagName('sheet')[0], rid = sh && (sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'));
  let alvo = 'xl/worksheets/sheet1.xml'; const rel = await ler('xl/_rels/workbook.xml.rels');
  if (rel && rid) for (const r of rel.getElementsByTagName('Relationship')) if (r.getAttribute('Id') === rid) { const t = r.getAttribute('Target') || ''; alvo = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
  const ss = await ler('xl/sharedStrings.xml'), SS = ss ? [...ss.getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].filter(t => !t.closest('rPh')).map(t => t.textContent).join('')) : [];
  const st = await ler('xl/styles.xml'), fmt = new Map(); if (st) for (const f of st.getElementsByTagName('numFmt')) fmt.set(+f.getAttribute('numFmtId'), f.getAttribute('formatCode') || '');
  const cx = st && st.getElementsByTagName('cellXfs')[0], xfs = cx ? [...cx.getElementsByTagName('xf')].map(x => +x.getAttribute('numFmtId') || 0) : [];
  const tipoFmt = id => { if ((id >= 14 && id <= 22) || (id >= 45 && id <= 47)) return 'd'; if (id === 9 || id === 10) return '%'; const c = (fmt.get(id) || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''); if (c.includes('%')) return '%'; if (/[dmyhs]/i.test(c)) return 'd'; return ''; };
  const pr = wb.getElementsByTagName('workbookPr')[0], d1904 = pr && /^(1|true)$/.test(pr.getAttribute('date1904') || '');
  const dataDeSerial = n => { const d = new Date(Date.UTC(1899, 11, 30) + (Math.floor(n) + (d1904 ? 1462 : 0)) * 864e5); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; };
  const fino = n => String(Math.round(n * 1e10) / 1e10);
  const ws = await ler(alvo); if (!ws) throw new Error('XLSX sem planilha');
  const linhas = [];
  for (const r of ws.getElementsByTagName('row')) {
    const ri = (+r.getAttribute('r') || linhas.length + 1) - 1, L = [];
    for (const c of r.getElementsByTagName('c')) {
      const ref = c.getAttribute('r'), col = ref ? xlsxCol(ref) : L.length, t = c.getAttribute('t'), vn = c.getElementsByTagName('v')[0], v = vn ? vn.textContent : '';
      let s = '';
      if (t === 's') s = SS[+v] ?? ''; else if (t === 'inlineStr') s = [...c.getElementsByTagName('t')].map(z => z.textContent).join(''); else if (t === 'str' || t === 'e') s = v; else if (t === 'b') s = v === '1' ? 'VERDADEIRO' : 'FALSO';
      else if (v !== '' && !isNaN(+v)) { const n = +v, tf = tipoFmt(xfs[+c.getAttribute('s') || 0] || 0); s = tf === 'd' ? dataDeSerial(n) : tf === '%' ? fino(n * 100) + '%' : fino(n); }
      L[col] = s;
    }
    linhas[ri] = L;
  }
  const larg = Math.max(0, ...linhas.filter(Boolean).map(l => l.length));
  return Array.from(linhas, l => Array.from({length: larg}, (_, i) => String((l || [])[i] ?? ''))).filter(r => r.some(x => x.trim()));
}
async function lerPlanilha(f) {
  if (/\.xls$/i.test(f.name)) { UI.toast('Planilha no formato antigo (.xls): salve como .xlsx ou CSV e importe de novo'); return null; }
  if (/\.xlsx$/i.test(f.name)) {
    try { return await lerXlsx(await f.arrayBuffer()); }
    catch (e) { console.error(e); UI.toast('Não foi possível ler esta planilha: salve como CSV e importe de novo'); return null; }
  }
  return parseCSV(await f.text());
}
const tipoQ = s => { const x = norm(s); return !x ? 'longo' : QTIPO[x] ? x : x.startsWith('texto c') || x === 'curto' ? 'texto' : x.includes('longo') || x.startsWith('paragr') ? 'longo' : x.includes('unica') ? 'unica' : x.includes('multipla') || x.includes('caixa') ? 'multipla' : x.startsWith('escala') ? 'escala' : x.startsWith('num') ? 'numero' : x.startsWith('data') ? 'data' : 'longo'; };
const geraQ = s => { const x = norm(s); if (!x || x.startsWith('nao') || x === 'n') return ''; return tipoDe(x.replace(/^gera:?\s*/, '')) || 'qualquer'; };
const simQ = s => /^(s|sim|x|1|true|verdadeiro|obrig)/.test(norm(s)) ? '1' : '';
const CONVc = {};
async function geraDe(rId, qId, i) {
  const r = S.c.resp.get(rId), q = S.c.quest.get(qId); if (!r || !q) return;
  const t = itensDe((r.respostas || {})[qId])[i]; if (!t || {...(r.conv || {}), ...(CONVc[rId] || {})}[qId + '_' + i]) return;
  const [codigo] = await nextCode(1), id = nid();
  await put('nec', id, {codigo, titulo: cut(t.replace(/[.;:]+$/, ''), 160), descricao: t, problema: '', tipo: TIPOS[q.gera] ? q.gera : '', unidade: r.unidade, origem: 'levantamento', origemRef: `Questionário ${q.codigo}`, status: 'registrada', g: 3, u: 3, t: 3, alin: [], deps: [], criado: now(), por: S.uid || ''});
  const cv = CONVc[rId] = {...(r.conv || {}), ...(CONVc[rId] || {}), [qId + '_' + i]: id};
  await upd('resp', rId, {unidade: r.unidade, conv: cv});
  return codigo;
}
// ===== Importação flexível do PDTIC anterior (2.1) =====
const IMP_F = [['codigo', 'Código'], ['descricao', 'Iniciativa, meta ou ação (obrigatório)'], ['tipo', 'Tipo (meta ou ação)'], ['meta', 'Meta a que a ação pertence'], ['escopo', 'Escopo'], ['responsavel', 'Responsável'], ['prioridade', 'Priorização no ciclo'], ['status', 'Situação final'], ['execucao', 'Execução (%)'], ['pendente', 'Há demanda pendente? (com a lista)'], ['andamento', 'Está em execução? (andamento)'], ['justificativa', 'Comentário ou justificativa'], ['motivos', 'Motivos de não conclusão'], ['resultados', 'Resultados e benefícios'], ['decisao', 'Recomendação para o próximo ciclo']];
// sinônimos de cabeçalho, do mais específico ao mais geral; a ordem de IMP_ORD evita que um campo "roube" a coluna de outro
const IMP_SIN = {
  meta: ['meta vinculada', 'meta relacionada', 'meta associada', 'meta de origem', 'meta pai', 'meta (codigo)', 'cod meta', 'codigo da meta'],
  codigo: ['codigo', 'cod', 'id', 'item', 'n', 'no', 'numero', 'ref', 'sigla'],
  tipo: ['tipo', 'nivel', 'categoria do item'],
  escopo: ['escopo', 'detalhamento'],
  responsavel: ['responsavel', 'area responsavel', 'unidade responsavel', 'gerente', 'lider'],
  prioridade: ['priorizacao', 'prioridade', 'priorizada'],
  pendente: ['ha demanda pendente', 'demanda pendente', 'demandas pendentes', 'pendencias'],
  andamento: ['esta em execucao', 'em execucao?', 'andamento atual'],
  motivos: ['motivos de nao conclusao', 'motivo de nao conclusao', 'motivos', 'causa'],
  resultados: ['resultados e beneficios', 'beneficios', 'resultados alcancados'],
  decisao: ['recomendacoes', 'recomendacao', 'destino', 'encaminhamento', 'proximo ciclo'],
  status: ['situacao final', 'situacao', 'status', 'estado', 'andamento', 'resultado', 'avaliacao'],
  execucao: ['% exec', 'percentual', '% realiz', 'execucao', 'realizado', 'progresso', 'andamento (%)', '%', 'percent', 'grau de execucao', 'avanco'],
  justificativa: ['justificativa', 'comentario', 'observacao', 'observacoes', 'obs', 'motivo', 'analise', 'consideracoes'],
  descricao: ['titulo', 'descricao', 'meta ou acao', 'acao', 'meta', 'iniciativa', 'entrega', 'projeto', 'objetivo', 'atividade', 'nome']
};
const IMP_ORD = ['meta', 'codigo', 'tipo', 'escopo', 'responsavel', 'prioridade', 'pendente', 'andamento', 'motivos', 'resultados', 'decisao', 'status', 'execucao', 'justificativa', 'descricao'];
function impGuess(head) {
  const h = head.map(norm), used = new Set(), map = {};
  for (const k of IMP_ORD) {
    let best = -1;
    for (const s of IMP_SIN[k]) { best = h.findIndex((x, i) => !used.has(i) && x && (x === s || (s.length > 2 && x.startsWith(s)) || (s.length > 4 && x.includes(s)))); if (best >= 0) break; }
    if (best >= 0) { map[k] = best; used.add(best); }
  }
  if (map.descricao === undefined) { const i = h.findIndex((x, j) => !used.has(j) && x); if (i >= 0) map.descricao = i; }
  return map;
}
function impStatus(v, ex) {
  const x = norm(v);
  if (x) {
    if (/absorvid|operacao continua|sustentac/.test(x)) return 'absorvida';
    if (/fora de escopo|nao reconhec/.test(x)) return 'fora';
    if (/sem informac|sem dados|nao informad/.test(x)) return 'seminfo';
    if (/cancel|descart|substituid|suprim|exclu/.test(x)) return 'cancelada';
    if (/suspens|paralis|interromp/.test(x)) return 'suspensa';
    if (/conclu.*(pendenc|residua|ressalva)/.test(x)) return 'concluida_pend';
    if (/nao inic|backlog|a inic|pendente|nao realiz|nao execut|nao atend|planejad/.test(x)) return 'nao_iniciada';
    if (/parcial|andamento|em exec|atras|iniciad|em curso/.test(x)) return 'execucao';
    if (/conclu|finaliz|realizad|atingid|entregue|cumprid|executad|implantad|ok/.test(x)) return 'concluida';
  }
  const n = impPct(ex !== undefined && ex !== '' ? ex : v);
  if (n !== null) return n >= 100 ? 'concluida' : n <= 0 ? 'nao_iniciada' : 'execucao';
  return '';
}
function impRec(v) {
  const x = norm(v); if (!x) return '';
  if (/sustentac|evolucao continua|incorpor/.test(x)) return 'sustentacao';
  if (/perda de objeto|cancel|descart/.test(x)) return 'cancelar';
  if (/encerr/.test(x)) return 'encerrar';
  if (/formaliz/.test(x)) return 'formalizar';
  if (/substitu|consolid/.test(x)) return 'consolidar';
  if (/replanej|reformul|revis/.test(x)) return 'replanejar';
  if (/continu|transport|manter|prossegu/.test(x)) return 'continuar';
  return '';
}
const IMP_RX = {
  motivos: {restricao_orc: /orcament/, pessoal: /pessoal|equipe|servidor/, contratacao: /contrata|licita/, dep_externa: /extern/, prioridade: /prioridade/, nao_formalizada: /formaliz/, nao_reconhecida: /reconhec/, escopo: /escopo/, substituicao: /substitu/, continuidade: /continuidade|permanente/},
  resultados: {producao: /producao|implantad/, migracao: /migra|moderniz/, ciber: /ciber|seguranca/, atendimento: /atendimento|usuario/, conformidade: /conformidade|normativ|compliance/, obsoleta: /obsolet|desativ/, cobertura: /cobertura|integra|amplia/, economia: /economia|eficien/}
};
function impMulti(k, v) { const out = new Set(), resto = []; for (const t of String(v || '').split(/[;\n]+/).map(x => x.trim()).filter(Boolean)) { const n = norm(t), hit = Object.entries(IMP_RX[k]).find(([, rx]) => rx.test(n)); hit ? out.add(hit[0]) : resto.push(t); } return [[...out], resto]; }
// "Sim. Demandas pendentes: 1) ...; 2) ..." -> flag + uma demanda por linha
function impLista(v) {
  const t = String(v || '').trim(), n = norm(t); if (!t) return ['', ''];
  const f = /^sim\b/.test(n) ? 'sim' : /^nao\b/.test(n) ? 'nao' : '';
  const num = t.split(/\n+|(?=(?:^|[\s;])\d{1,2}\)\s)/).map(x => x.trim()).filter(x => /^\d{1,2}\)\s/.test(x)).map(x => x.replace(/^\d{1,2}\)\s*/, '').replace(/[;.]\s*$/, '').trim()).filter(Boolean);
  if (num.length) return [f, num.join('\n')];
  const resto = t.replace(/^(sim|não|nao)\b[.:;,\s-]*/i, '').trim();
  return [f, resto];
}
function impPct(v) { const raw = String(v ?? '').trim(); if (!raw) return null; const t = raw.replace('%', '').replace(',', '.').trim(); if (!t || isNaN(+t)) return null; let n = +t; if (!raw.includes('%') && n > 0 && n <= 1 && t.includes('.')) n *= 100; return Math.max(0, Math.min(100, Math.round(n))); }
function impRows(rows) {
  rows = (rows || []).map(r => r.map(x => String(x ?? '').trim())).filter(r => r.some(Boolean));
  const hi = rows.findIndex(r => r.filter(Boolean).length >= 2);
  if (hi < 0) return null;
  const head = rows[hi], body = rows.slice(hi + 1, hi + 501);
  return {head, body, map: impGuess(head), st: {}, rc: {}, modo: 'acrescentar'};
}
function impItens() {
  const I = S.imp; if (!I) return [];
  const g = (r, k) => I.map[k] !== undefined && I.map[k] !== '' ? String(r[+I.map[k]] ?? '').trim() : '';
  return I.body.map(r => {
    const desc = g(r, 'descricao'); if (!desc) return null;
    const stRaw = g(r, 'status'), ex = g(r, 'execucao'), key = norm(stRaw) || (ex ? '%' + ex : '');
    const status = I.st[key] !== undefined && I.st[key] !== '' ? I.st[key] : impStatus(stRaw, ex);
    const recRaw = g(r, 'decisao'), rkey = norm(recRaw), decisao = I.rc[rkey] !== undefined && I.rc[rkey] !== '' ? I.rc[rkey] : impRec(recRaw);
    let execucao = impPct(ex); if (execucao === null) execucao = status === 'concluida' ? 100 : status === 'nao_iniciada' ? 0 : null;
    const tipo = norm(g(r, 'tipo')), meta = g(r, 'meta'), pr = norm(g(r, 'prioridade'));
    const [motivos, mr] = impMulti('motivos', g(r, 'motivos')), [resultados, rr] = impMulti('resultados', g(r, 'resultados'));
    const [, pend] = impLista(g(r, 'pendente')), anRaw = g(r, 'andamento'), andamento = /^(sim|nao)\.?$/.test(norm(anRaw)) ? '' : anRaw;
    const extra = [mr.length ? 'Outros motivos: ' + mr.join('; ') : '', rr.length ? 'Outros resultados: ' + rr.join('; ') : '', recRaw && !decisao ? 'Recomendação informada: ' + recRaw : ''].filter(Boolean);
    return {codigo: cut(g(r, 'codigo'), 30), descricao: cut((meta ? `[Meta ${meta}] ` : '') + desc, 600), escopo: cut(g(r, 'escopo'), 2000), responsavel: cut(g(r, 'responsavel'), 120), prioridade: /nao priori|nao prior/.test(pr) ? 'nao' : /priori|sim/.test(pr) ? 'sim' : '', status, execucao: execucao ?? '', justificativa: cut([g(r, 'justificativa'), ...extra].filter(Boolean).join('\n'), 2000), andamento: cut(andamento, 4000), pendencias: cut(pend, 4000), motivos, resultados, decisao, tipo: tipo.startsWith('meta') ? 'meta' : tipo.startsWith('aca') || tipo.startsWith('acao') ? 'acao' : '', stRaw, key, recRaw, rkey};
  }).filter(x => x && !(I.soPrio && x.prioridade === 'nao'));
}
function audReg(r) {
  const [col, id] = String(r.path).split('/'), d = r.depois || r.antes || {}, cur = (S.c[col] && S.c[col].get(id)) || {};
  const lbl = [d.codigo || cur.codigo, d.titulo || d.descricao || d.nome || d.texto || d.fator || cur.titulo || cur.descricao || cur.nome || ''].filter(Boolean).join(' ');
  const docl = Object.entries(DOCS).find(([, pth]) => pth === r.path), nome = col === 'usuarios' ? id : lbl;
  return `${esc(COL_L[col] || col)}${docl ? ` · ${esc(docl[0])}` : nome ? ` · ${esc(cut(nome, 70))}` : ''}`;
}
const csv = rows => '﻿' + rows.map(r => r.map(v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';')).join('\r\n');
function invCSV() { return csv(invRows()); }
function invRows() { const om = objMap(); return ([['Código', 'Título', 'Tipo', 'Unidade demandante', 'Origem', 'Situação', 'G', 'U', 'T', 'GUT', 'Custo', 'Esforço', 'Objetivos alinhados', 'Descrição', 'Problema ou oportunidade'], ...necs().map(n => [n.codigo, n.titulo, TIPOS[n.tipo] || '', n.unidade || '', ORIGENS[n.origem] || '', STATUS[n.status] || '', n.g, n.u, n.t, gutOf(n), lbl(CUSTO, n.custo), lbl(ESF, n.esforco), (n.alin || []).map(a => (om.get(a.o) || {}).codigo).filter(Boolean).join(', '), n.descricao || '', n.problema || ''])]); }
function backup() { return JSON.stringify({formato: 'pdticreator-diagnostico', versao: 1, exportado: now(), docs: S.d, colecoes: Object.fromEntries(COLS.map(c => [c, all(c)]))}, null, 1); }
// cópia de segurança completa (versão 2), com contagens e hash do conteúdo
async function backupCompleto() {
  const conteudo = JSON.parse(JSON.stringify({docs: Object.fromEntries(Object.keys(DOCS).filter(k => S.d[k]).map(k => [k, S.d[k]])), colecoes: Object.fromEntries(COLS.map(c => [c, all(c)]))}));
  const c = cfg();
  return JSON.stringify({formato: 'pdticreator-backup', versao: 2, exportado: now(), orgao: c.orgao || '', ciclo: c.ciclo || '', perfil: c.modo || 'necessidade', contagens: Object.fromEntries(COLS.map(k => [k, S.c[k].size]).filter(x => x[1])), hash: await sha(canon(conteudo)), ...conteudo});
}
// lê e confere uma cópia: formato, estrutura e, na versão 2, o hash
async function backupLer(txt) {
  let B; try { B = JSON.parse(txt); } catch (e) { throw Object.assign(new Error('O arquivo não é um JSON válido.'), {amigavel: 1}); }
  if (!B || !BK_FORMATOS.includes(B.formato) || typeof B.colecoes !== 'object') throw Object.assign(new Error('O arquivo não é uma cópia de segurança do sistema.'), {amigavel: 1});
  let integro = null; if (B.hash) integro = (await sha(canon({docs: B.docs || {}, colecoes: B.colecoes}))) === B.hash;
  return {B, integro, n: Object.values(B.colecoes).reduce((s, L) => s + (Array.isArray(L) ? L.length : 0), 0)};
}
function dossieHTML() {
  const c = cfg(), A = ativas(), om = objMap(), t = S.d.tic || {}, g2 = S.d.g2 || {}, k = capCalc();
  const tb = (h, rows) => rows.length ? `<table><thead><tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p>Sem registros.</p>';
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Diagnóstico ${esc(c.ciclo || 'PDTIC')}</title><style>body{font:15px/1.5 Arial,sans-serif;max-width:980px;margin:32px auto;padding:0 16px;color:#1b1b1b}h1{color:#0c326f}h2{color:#1351b4;border-bottom:2px solid #1351b4;padding-bottom:4px;margin-top:32px}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0}th,td{border:1px solid #ccc;padding:6px;text-align:left;vertical-align:top}th{background:#eef3fb}</style></head><body>
<h1>Diagnóstico do PDTIC · ${esc(c.orgao || '')}</h1><p>${esc(c.ciclo || '')} · vigência ${esc(dt(c.inicio))} a ${esc(dt(c.fim))} · gerado em ${esc(new Date().toLocaleString('pt-BR'))} pelo PDTICreator</p>
<h2>Organização da TIC</h2>${tb(['Perfil', 'Vínculo', 'Pessoas'], all('pes').map(p => [p.perfil, p.vinculo, p.qtd]))}${tb(['Contrato', 'Objeto', 'Fornecedor', 'Término', 'Valor anual'], all('con').map(x => [x.numero, x.objeto, x.fornecedor, dt(x.termino), x.valor ? brl(x.valor) : '']))}${tb(['Sistema ou ativo', 'Situação'], all('ati').map(x => [x.nome, F_ATI[2][3][x.situacao] || '']))}
<h2>Resultado do PDTIC anterior</h2>${tb(['Código', 'Iniciativa, meta ou ação', 'Situação final', 'Motivos', 'Recomendação'], all('ant').sort(byCode).map(i => [i.codigo, i.descricao, ANT_ST[antSt(i)] || '', lbls(ANT_MOT, i.motivos), ANT_DEC[antDec(i)] || '']))}<p><b>Lições aprendidas:</b> ${esc((S.d.anterior || {}).licoes || '')}</p>
<h2>Referencial estratégico de TIC</h2><p><b>Missão:</b> ${esc(t.missao || '')}</p><p><b>Visão:</b> ${esc(t.visao || '')}</p><p><b>Valores:</b> ${esc(t.valores || '')}</p>${tb(['Código', 'Objetivo', 'Origem'], objs().map(o => [o.codigo, o.descricao, OBJ_ORIG[o.origem] || o.origem]))}<h3>Análise SWOT</h3>${tb(['Quadrante', 'Fator', 'Relevância'], all('swot').map(s => [QN[s.q], s.texto, s.rel]))}
<h2>Capacidade estimada de execução</h2><p>${num(k.hEf)} horas efetivas (fator histórico ${k.fh}%) e ${brl(k.tot.r)} de orçamento no período. A demanda estimada ocupa ${pct(k.dh, k.hEf)}% das horas e ${pct(k.dr, k.tot.r)}% do orçamento.</p>
<h2>Levantamento por unidade</h2><p>Participação: ${levKpi().part}% (${levKpi().resp} de ${levKpi().alvo} unidades), meta de ${levKpi().meta}%.</p>${tb(['Unidade', 'Canal', 'Ofício', 'Envio', 'Prazo', 'Resposta', 'Situação', 'Necessidades'], all('camp').filter(x => x.unidade).map(x => [x.unidade, CANAL[campCanal(x)] || '', x.oficio || '', dt(x.enviado), dt(campPrazo(x)), dt(x.resposta || x.entrevista), campSt(x)[1], campNecs(x.unidade).length]))}
<h2>Inventário de necessidades</h2>${tb(['Código', 'Necessidade', 'Tipo', 'Unidade', 'Origem', 'GUT', 'Custo', 'Esforço', 'Objetivos'], A.map(n => [n.codigo, n.titulo, TIPOS[n.tipo] || '', n.unidade || '', ORIGENS[n.origem] || '', gutOf(n), lbl(CUSTO, n.custo), lbl(ESF, n.esforco), (n.alin || []).map(a => (om.get(a.o) || {}).codigo).filter(Boolean).join(', ')]))}
<h2>Verificador</h2>${tb(['Regra', 'Descrição', 'Casos'], checks().map(x => [x.c, x.t, x.n]))}
${g2.status ? `<h2>Deliberação do Comitê (G2)</h2><p>${esc(DEC[g2.status] || g2.status)} em ${esc(dt(g2.data))}${g2.sei ? ' · ' + esc(procNome()) + ' ' + esc(g2.sei) : ''}${g2.hash ? ' · hash ' + esc(g2.hash) : ''}</p><p>${esc(g2.ressalvas || '')}</p>` : ''}<\/body><\/html>`;
}
// Saída em PDF/A no lugar do DOCX: com DOC_PDF ligado, htmlDocx devolve o pedido (o mesmo HTML) e save monta o PDF/A
let DOC_PDF = false;
// geradores de documento que têm versão PDF/A (os demais são para preencher ou editar e ficam só em DOCX)
const DOC_PDF_ALVOS = new Set(['ptDocx', 'acDocx', 'portDocx', 'levRelCons', 'levRelU', 'levRelUnids', 'antRelDocx', 'indDocx', 'capDocx', 'reuDocx', 'cobDocx', 'pmDocx', 'pmDocxSo', 'avRelDocx', 'cronoDocx', 'comDocx', 'andDocx', 'ato1Docx']);
// roda um gerador de DOCX pedindo PDF/A (a parte síncrona do gerador chama htmlDocx com o pedido ligado)
function emPdfA(fn) { DOC_PDF = true; try { return fn(); } finally { DOC_PDF = false; } }
async function save(filename, data) {
  if (data && data.pdfa) { UI.toast('Gerando o PDF/A…'); const cab = data.cab || '', tit = cab.includes(' · ') ? cab.split(' · ').slice(1).join(' · ') : cab; data = await htmlPdfA(data.html, {cab, titulo: tit || filename, autor: P().unidadeEmissora || cfg().orgao || '', sumario: !!data.sumario}); filename = filename.replace(/\.docx$/i, '') + '.pdf'; }
  const t0 = Date.now(); try { return await saveArq(filename, data); } finally { const ms = Date.now() - t0; if (ms > 3000) obs('desempenho', 'Arquivo lento', {arquivo: String(filename).slice(0, 80), ms}); } }
async function saveArq(filename, data) { if (typeof data === 'string' && /\.html?$/.test(filename)) data = inst(data); if (!S.dl) return copyText(data); try { await S.dl.save({filename, data}); } catch (e) { const c = e && e.code; if (c === 'declined') return; if (['unavailable', 'not_granted', 'capability_disabled', 'capability_removed', 'host_unavailable'].includes(c)) { S.dl = null; UI.render(); } UI.toast('Não foi possível salvar o arquivo' + (c ? ` (${c})` : '')); } }
async function copyText(s) { if (typeof s !== 'string') { UI.toast('Use o botão de baixar para este formato'); return; } s = inst(s); try { await navigator.clipboard.writeText(s); UI.toast('Copiado para a área de transferência'); } catch (e) { UI.toast('Não foi possível copiar neste navegador'); } }
// --- DOCX gerado no navegador, sem dependências externas
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files, type) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), d = f.data instanceof Uint8Array ? f.data : enc.encode(f.data), crc = crc32(d);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(h.buffer), nm, d);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + d.length;
  }
  const cs = cen.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], {type});
}
const xe = v => String(v).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[ch]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
// planilha XLSX simples (uma aba, texto e números), sem biblioteca: abre igual no Excel, no LibreOffice e no Google Planilhas
function xlsx(rows, aba = 'Planilha') {
  const col = n => { let s2 = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s2 = String.fromCharCode(65 + (n - 1) % 26) + s2; return s2; };
  const cel = (v, r, c) => { const ref = col(c) + (r + 1); if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"${r ? '' : ' s="1"'}><v>${v}</v></c>`; const t = String(v ?? ''); return t === '' ? '' : `<c r="${ref}" t="inlineStr"${r ? ' s="2"' : ' s="1"'}><is><t xml:space="preserve">${xe(t)}</t></is></c>`; };
  const W = (rows[0] || []).map((_, c) => Math.min(60, Math.max(10, ...rows.slice(0, 200).map(r => String(r[c] ?? '').length + 2))));
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${W.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cel(v, i, c)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const nome = xe(String(aba).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31));
  return zipStore([
    {name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'},
    {name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
    {name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${nome}" sheetId="1" r:id="rId1"/></sheets></workbook>`},
    {name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
    {name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" applyFont="1"><alignment wrapText="1" vertical="top"/></xf><xf applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'},
    {name: 'xl/worksheets/sheet1.xml', data: sheet}
  ], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
function docxRuns(node, fm = {}) {
  let o = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, ' '); if (t.trim() || (t && o)) o += `<w:r>${fm.b || fm.i ? `<w:rPr>${fm.b ? '<w:b/>' : ''}${fm.i ? '<w:i/>' : ''}</w:rPr>` : ''}<w:t xml:space="preserve">${xe(t)}</w:t></w:r>`; }
    else if (n.nodeType === 1) { const tg = n.tagName; if (tg === 'BR') o += '<w:r><w:br/></w:r>'; else o += docxRuns(n, {b: fm.b || ['B', 'STRONG', 'TH'].includes(tg), i: fm.i || ['I', 'EM'].includes(tg)}); }
  }
  return o;
}
const docxP = (runs, st, ex = '') => `<w:p>${st || ex ? `<w:pPr>${st ? `<w:pStyle w:val="${st}"/>` : ''}${ex}</w:pPr>` : ''}${runs}</w:p>`;
function docxTable(t) {
  const rows = [...t.querySelectorAll('tr')]; if (!rows.length) return '';
  const nc = Math.max(1, ...rows.map(r => r.children.length)), cells = i => rows.map(r => r.children[i]).filter(Boolean).map(c => c.textContent.trim()), mins = Array.from({length: nc}, (_, i) => Math.min(2600, 180 + 95 * Math.max(3, ...cells(i).flatMap(t => t.split(/\s+/).map(x => x.length))))), wts = Array.from({length: nc}, (_, i) => Math.max(1, ...cells(i).map(t => Math.sqrt(t.length)))), sm = mins.reduce((a, b) => a + b, 0), sw = wts.reduce((a, b) => a + b, 0), cw = sm >= 9070 ? mins.map(x => Math.floor(9070 * x / sm)) : mins.map((x, i) => Math.floor(x + (9070 - sm) * wts[i] / sw)), w = Math.floor(9070 / nc);
  const dw = String(t.getAttribute('data-w') || '').split(',').map(Number).filter(x => x > 0); if (dw.length === nc) { const tw = dw.reduce((a, b) => a + b, 0); dw.forEach((x, i) => { cw[i] = Math.floor(9070 * x / tw); }); }
  return `<w:tbl><w:tblPr><w:tblStyle w:val="TabelaPDTIC"/><w:tblW w:w="5000" w:type="pct"/><w:tblLayout w:type="fixed"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${cw.map(x => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid>${rows.map(r => { const cs = [...r.children], hd = cs.length && cs.every(c => c.tagName === 'TH'); return `<w:tr>${hd ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${cs.map((c, i) => `<w:tc><w:tcPr><w:tcW w:w="${i === cs.length - 1 ? cw.slice(i).reduce((a2, b2) => a2 + b2, 0) : cw[i]}" w:type="dxa"/>${i === cs.length - 1 && nc > cs.length ? `<w:gridSpan w:val="${nc - cs.length + 1}"/>` : ''}${c.tagName === 'TH' ? '<w:shd w:val="clear" w:color="auto" w:fill="EEF3FB"/>' : ''}</w:tcPr>${docxP(docxRuns(c, {b: c.tagName === 'TH'}), 'TextoTabela')}</w:tc>`).join('')}</w:tr>`; }).join('')}</w:tbl>${docxP('', 'Espaco')}`;
}
function docxBlocks(root) {
  let o = '';
  for (const n of root.children) {
    const tg = n.tagName;
    if (tg === 'H1') o += docxP(docxRuns(n), 'Title');
    else if (tg === 'H2') o += docxP(docxRuns(n), 'Heading1');
    else if (tg === 'H3' || tg === 'H4') o += docxP(docxRuns(n), 'Heading2');
    else if (tg === 'P') o += docxP(docxRuns(n), DOCX_CL[n.className] || '');
    else if (tg === 'UL' || tg === 'OL') [...n.children].forEach((li, i) => { o += docxP(`<w:r><w:t xml:space="preserve">${tg === 'OL' ? (i + 1) + '. ' : '•\t'}</w:t></w:r>${docxRuns(li)}`, 'Lista'); });
    else if (tg === 'TABLE') o += docxTable(n);
    else if (tg === 'HR') o += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    else if (['STYLE', 'SCRIPT'].includes(tg)) continue;
    else if (n.children.length) o += docxBlocks(n);
    else if (n.textContent.trim()) o += docxP(docxRuns(n));
  }
  return o;
}
const DOCX_CL = {'capa-org': 'CapaOrg', 'capa-un': 'CapaUn', 'capa-t': 'CapaTitulo', 'capa-s': 'CapaSub', 'capa-st': 'CapaStatus', 'capa-loc': 'CapaLocal', 'exp-t': 'ExpTitulo', 'exp': 'ExpTexto', 'c': 'Centro', 'ementa': 'Ementa', 'art': 'Artigo', 'ass': 'Assinatura', 'assn': 'AssinaturaNome'};
function capaHTML(titulo, sub, situacao, hist, semEquipes) {
  const p = P(), c = cfg(), d = new Date(), E = semEquipes ? [] : equipeOrd();
  const com = semEquipes ? [] : comiteL().map(x => x.filter(Boolean).join(' · '));
  let h = `<p class="capa-org">${esc(c.orgao || '')}</p>${p.unidadeEmissora ? `<p class="capa-un">${esc(p.unidadeEmissora)}</p>` : ''}<p class="capa-t">${esc(titulo)}</p>${sub ? `<p class="capa-s">${esc(sub)}</p>` : ''}${situacao ? `<p class="capa-st">${esc(situacao)}</p>` : ''}<p class="capa-loc">${esc(p.cidade ? p.cidade + ', ' : '')}${MESES_N[d.getMonth()]} de ${d.getFullYear()}</p><hr>`;
  h += `<p class="exp-t">${esc(c.orgao || '')}</p>${p.autoridadeNome ? `<p class="exp">${esc(p.autoridadeNome)} · ${esc(p.autoridade)}</p>` : ''}`;
  if (semEquipes && (comiteL().length || S.c.equipe.size)) h += `<p class="exp">A composição do ${esc(p.comiteSigla || p.comite)} e da Equipe de Elaboração consta da seção 3.</p>`;
  if (com.length) h += `<p class="exp-t">${esc(p.comite)}${p.comiteSigla ? ' (' + esc(p.comiteSigla) + ')' : ''}</p>${com.map(x => `<p class="exp">${esc(x)}</p>`).join('')}`;
  if (E.length) h += `<p class="exp-t">Equipe de Elaboração do ${esc(p.sigla)}</p>${E.map(e => `<p class="exp">${esc(e.nome)}${funcaoEq(e) ? ' · ' + esc(funcaoEq(e)) : ''}</p>`).join('')}`;
  if (hist && hist.length) h += `<p class="exp-t">Histórico de versões</p>` + tbl(['Versão', 'Data', 'Descrição'], hist);
  return h + '<hr>';
}
function htmlDocx(html, cab, sumario) {
  if (DOC_PDF) return {pdfa: 1, html, cab, sumario};
  const dom = new DOMParser().parseFromString(/<body/i.test(html) ? html : `<body>${html}</body>`, 'text/html');
  let body = docxBlocks(dom.body);
  if (sumario) { const toc = `${docxP('<w:r><w:t>Sumário</w:t></w:r>', 'TOCHeading')}<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>Clique com o botão direito e escolha Atualizar campo para montar o sumário.</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p><w:p><w:r><w:br w:type="page"/></w:r></w:p>`, i = body.indexOf('<w:pStyle w:val="Heading1"/>'), j = i > 0 ? body.lastIndexOf('<w:p>', i) : 0; body = body.slice(0, j) + toc + body.slice(j); }
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const fld = c => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${c} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  const st = (id, nm, ppr, rpr, extra = '') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nm}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>${extra}<w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const styles = `${X}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${st('Title', 'Title', '<w:spacing w:after="240"/><w:jc w:val="left"/>', '<w:b/><w:color w:val="0C326F"/><w:sz w:val="36"/><w:szCs w:val="36"/>', '<w:qFormat/>')}${st('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="360" w:after="120"/><w:jc w:val="left"/><w:outlineLvl w:val="0"/>', '<w:b/><w:color w:val="1351B4"/><w:sz w:val="28"/><w:szCs w:val="28"/>', '<w:qFormat/>')}${st('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="240" w:after="80"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/>', '<w:b/><w:sz w:val="24"/><w:szCs w:val="24"/>', '<w:qFormat/>')}${st('TOCHeading', 'TOC Heading', '<w:spacing w:after="240"/>', '<w:b/><w:color w:val="0C326F"/><w:sz w:val="28"/>')}${st('Lista', 'Lista', '<w:ind w:left="360" w:hanging="360"/><w:spacing w:after="60"/>', '')}${st('TextoTabela', 'Texto de tabela', '<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/><w:jc w:val="left"/>', '<w:sz w:val="18"/><w:szCs w:val="18"/>')}${st('Espaco', 'Espaço após tabela', '<w:spacing w:after="60"/>', '<w:sz w:val="12"/>')}${st('Cabecalho', 'Cabeçalho do documento', '<w:jc w:val="right"/><w:spacing w:after="0"/>', '<w:color w:val="666666"/><w:sz w:val="16"/>')}${st('Rodape', 'Rodapé do documento', '<w:jc w:val="center"/><w:spacing w:after="0"/>', '<w:color w:val="666666"/><w:sz w:val="16"/>')}${st('CapaOrg', 'Capa · órgão', '<w:jc w:val="center"/><w:spacing w:after="60"/>', '<w:b/><w:caps/><w:sz w:val="26"/>')}${st('CapaUn', 'Capa · unidade', '<w:jc w:val="center"/><w:spacing w:after="60"/>', '<w:sz w:val="22"/>')}${st('CapaTitulo', 'Capa · título', '<w:jc w:val="center"/><w:spacing w:before="2400" w:after="240"/>', '<w:b/><w:color w:val="0C326F"/><w:sz w:val="44"/><w:szCs w:val="44"/>')}${st('CapaSub', 'Capa · subtítulo', '<w:jc w:val="center"/><w:spacing w:after="240"/>', '<w:b/><w:color w:val="1351B4"/><w:sz w:val="36"/>')}${st('CapaStatus', 'Capa · situação', '<w:jc w:val="center"/><w:spacing w:after="120"/>', '<w:i/><w:sz w:val="22"/>')}${st('CapaLocal', 'Capa · local e data', '<w:jc w:val="center"/><w:spacing w:before="3600"/>', '<w:sz w:val="22"/>')}${st('ExpTitulo', 'Expediente · título', '<w:keepNext/><w:spacing w:before="240" w:after="60"/><w:jc w:val="left"/>', '<w:b/><w:caps/><w:color w:val="0C326F"/><w:sz w:val="20"/>')}${st('ExpTexto', 'Expediente · texto', '<w:spacing w:after="20"/><w:jc w:val="left"/>', '<w:sz w:val="20"/>')}${st('Centro', 'Centralizado', '<w:jc w:val="center"/><w:spacing w:after="60"/>', '')}${st('Ementa', 'Ementa', '<w:ind w:left="4536"/><w:spacing w:before="240" w:after="360"/>', '')}${st('Artigo', 'Texto de ato', '<w:ind w:firstLine="1134"/><w:spacing w:after="120"/>', '')}${st('Assinatura', 'Assinatura', '<w:jc w:val="center"/><w:spacing w:after="0"/>', '')}${st('AssinaturaNome', 'Assinatura (nome)', '<w:keepNext/><w:keepLines/><w:jc w:val="center"/><w:spacing w:before="480" w:after="0"/>', '')}${st('TOC1', 'toc 1', '<w:spacing w:after="60"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9060"/></w:tabs>', '')}${st('TOC2', 'toc 2', '<w:ind w:left="240"/><w:spacing w:after="40"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9060"/></w:tabs>', '')}<w:style w:type="table" w:styleId="TabelaPDTIC"><w:name w:val="Tabela PDTIC"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="BFBFBF"/><w:left w:val="single" w:sz="4" w:color="BFBFBF"/><w:bottom w:val="single" w:sz="4" w:color="BFBFBF"/><w:right w:val="single" w:sz="4" w:color="BFBFBF"/><w:insideH w:val="single" w:sz="4" w:color="BFBFBF"/><w:insideV w:val="single" w:sz="4" w:color="BFBFBF"/></w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
  const files = [
    {name: '[Content_Types].xml', data: `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`},
    {name: '_rels/.rels', data: `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`},
    {name: 'docProps/core.xml', data: `${X}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xe(cab)}</dc:title><dc:language>pt-BR</dc:language><dc:creator>${xe(P().unidadeEmissora || P().sigla || '')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`},
    {name: 'word/_rels/document.xml.rels', data: `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rH" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>`},
    {name: 'word/styles.xml', data: styles},
    {name: 'word/settings.xml', data: `${X}<w:settings ${W}>${sumario ? '<w:updateFields w:val="true"/>' : ''}<w:defaultTabStop w:val="708"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`},
    {name: 'word/header1.xml', data: `${X}<w:hdr ${W}>${docxP(`<w:r><w:t xml:space="preserve">${xe(cab)}</w:t></w:r>`, 'Cabecalho')}</w:hdr>`},
    {name: 'word/footer1.xml', data: `${X}<w:ftr ${W}>${docxP(`<w:r><w:t xml:space="preserve">Página </w:t></w:r>${fld('PAGE')}<w:r><w:t xml:space="preserve"> de </w:t></w:r>${fld('NUMPAGES')}`, 'Rodape')}</w:ftr>`},
    {name: 'word/document.xml', data: `${X}<w:document ${W}><w:body>${body}<w:sectPr><w:headerReference w:type="default" r:id="rH"/><w:footerReference w:type="default" r:id="rF"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1701" w:right="1134" w:bottom="1134" w:left="1701" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`}
  ];
  return zipStore(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
const docCab = t => `${cfg().orgao ? cfg().orgao + ' · ' : ''}${t}`;
const fnm = s2 => norm(s2).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function portEmentaPad() { const p = P(), c = cfg(); return `Designa a Equipe de Elaboração do ${p.sigla}${c.ciclo ? ' ' + String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '') : ''} e dá outras providências.`; }
function portariaHTML() {
  const p = P(), c = cfg(), pt = S.d.pt || {}, lc = levCfg(), cic = c.ciclo ? String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '') : '', pl = `${p.sigla}${cic ? ' ' + cic : ''}`;
  const E = all('equipe').sort((a, b) => (({coord: 0, subst: 1})[a.papel] ?? 2) - (({coord: 0, subst: 1})[b.papel] ?? 2) || String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
  const prazo = +pt.prazoGlobal || 120, com = p.comiteSigla ? `${p.comite} – ${p.comiteSigla}` : p.comite, tec = p.tecnica ? (p.tecnicaSigla || p.tecnica) : '';
  let a = 0; const art = t => `<p class="art"><b>${artN(++a)}</b> ${t}</p>`, par = t => `<p class="art">${t}</p>`;
  const cons = String(pt.portConsid || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
  const D = dirigente();
  let h = `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><p class="c"><b>${esc(pt.portAto || p.ato.toUpperCase() + ' Nº [NÚMERO]')}</b></p><p class="ementa">${esc(pt.portEmenta || portEmentaPad())}</p>`;
  h += par(`${esc((D.art + ' ' + D.cargo).toUpperCase())}, ${esc(pt.portFund || 'no uso de suas atribuições legais e regulamentares')},`);
  h += cons.map(x => par(esc(/^considerando/i.test(x) ? x : 'CONSIDERANDO ' + x).replace(/[;,.]?$/, ';'))).join('') + par('RESOLVE:');
  h += art(`Designar os seguintes servidores(as) para compor a Equipe de Elaboração do ${esc(pl)}:`) + E.map((e, i) => par(`${ROM(i + 1)} – ${esc(String(e.nome || '').toUpperCase())}${funcaoEq(e) ? ' – ' + esc(funcaoEq(e)) : ''}${i === E.length - 1 ? '.' : ';'}`)).join('');
  h += art(`A Equipe de Elaboração apresentará a proposta consolidada do ${esc(pl)} à apreciação do ${esc(com)} no prazo de até ${prazo} (${extenso(prazo)}) dias, contados da publicação desta Portaria.`);
  if (String(pt.susp || '').trim()) { const m = String(pt.susp).match(/(\d{1,2})\/(\d{1,2})\s*(?:a|-|até)\s*(\d{1,2})\/(\d{1,2})/); if (m) h += par(`Parágrafo único. A contagem do prazo fica suspensa no período de ${+m[1]} de ${MESES_N[+m[2] - 1]} a ${+m[3]} de ${MESES_N[+m[4] - 1]}.`); }
  h += art(`Compete ao Coordenador da Equipe de Elaboração liderar as atividades, monitorar a execução do Plano de Trabalho, gerenciar prazos e recursos e ${tec ? `submeter os artefatos produzidos à manifestação técnica prévia do ${esc(tec)}, antes do encaminhamento da proposta consolidada ao ${esc(p.comiteSigla || p.comite)}` : `submeter a proposta consolidada ao ${esc(p.comiteSigla || p.comite)}`}.`);
  h += art('Compete à Equipe de Elaboração:') + ['elaborar o diagnóstico da situação atual da tecnologia da informação e comunicação;', 'levantar, consolidar e propor a priorização do inventário de necessidades de tecnologia da informação e comunicação;', 'promover o alinhamento do plano aos instrumentos de planejamento estratégico;', 'solicitar às unidades os dados e subsídios necessários ao diagnóstico;', 'elaborar os planos de metas e ações, orçamentário, de gestão de pessoas, de capacitação e de riscos.'].map((t, i) => par(`${ROM(i + 1)} – ${t}`)).join('');
  h += art(`As unidades prestarão à Equipe de Elaboração as informações, os dados e os subsídios por ela solicitados no prazo de ${lc.prazo} (${extenso(lc.prazo)}) dias, prorrogável uma vez por igual período mediante justificativa dirigida ao Coordenador.`);
  if (c.escopo) h += art(esc(c.escopo));
  if (pt.portRevoga) h += art(`Fica revogada ${esc(String(pt.portRevoga).replace(/^fica revogad[ao]\s*/i, ''))}, ressalvados os atos praticados durante sua vigência.`);
  h += art('Esta Portaria entra em vigor na data de sua publicação.');
  h += `<p class="vz"></p><p class="assn"><b>${esc(String(D.nome || '[NOME DO DIRIGENTE MÁXIMO]').toUpperCase())}</b></p><p class="ass">${esc(D.cargo)}</p>`;
  return h;
}
// minuta da portaria que aprova o Plano de Trabalho (1.8); o cronograma vai no anexo, em dias contados da publicação
function portariaAprovPTHTML() {
  const p = P(), c = cfg(), pt = S.d.pt || {}, a = S.d.ato1 || {}, g1 = S.d.g1 || {}, cic = c.ciclo ? String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '') : '', pl = `${p.sigla}${cic ? ' ' + cic : ''}`;
  const prazo = +pt.prazoGlobal || 120, com = p.comiteSigla ? `${p.comite} – ${p.comiteSigla}` : p.comite, D = dirigente();
  let n = 0; const art = t => `<p class="art"><b>${artN(++n)}</b> ${t}</p>`, par = t => `<p class="art">${t}</p>`;
  let h = `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><p class="c"><b>${esc(a.numero ? String(a.numero).toUpperCase() : p.ato.toUpperCase() + ' Nº [NÚMERO]')}</b></p><p class="ementa">Aprova o Plano de Trabalho para a elaboração do ${esc(pl)}.</p>`;
  h += par(`${esc((D.art + ' ' + D.cargo).toUpperCase())}, ${esc(pt.portFund || 'no uso de suas atribuições legais e regulamentares')},`);
  if (['aprovado', 'aprovado_ressalvas'].includes(g1.status)) h += par(`CONSIDERANDO a deliberação do ${esc(com)} de ${esc(dt(g1.data))}${g1.sei ? `, registrada no documento ${esc(procNome())} nº ${esc(g1.sei)}` : ''}, favorável ao Plano de Trabalho;`);
  h += par('RESOLVE:');
  h += art(`Aprovar o Plano de Trabalho para a elaboração do ${esc(pl)}, na forma do Anexo desta Portaria${a.sei ? `, constante do documento ${esc(procNome())} nº ${esc(a.sei)}` : ''}.`);
  h += art(`A Equipe de Elaboração${pt.atoEquipe ? `, designada pela ${esc(pt.atoEquipe)},` : ''} executará o Plano de Trabalho e apresentará a proposta consolidada do ${esc(pl)} à apreciação do ${esc(com)} no prazo de até ${prazo} (${extenso(prazo)}) dias, contados da publicação desta Portaria, observado o cronograma do Anexo.`);
  const m = String(pt.susp || '').match(/(\d{1,2})\/(\d{1,2})\s*(?:a|-|até)\s*(\d{1,2})\/(\d{1,2})/);
  if (m) h += par(`§ 1º A contagem do prazo fica suspensa no período de ${+m[1]} de ${MESES_N[+m[2] - 1]} a ${+m[3]} de ${MESES_N[+m[4] - 1]}.`);
  h += par(`${m ? '§ 2º' : 'Parágrafo único.'} A entrega prevista para dia sem expediente fica transferida para o primeiro dia útil seguinte.`);
  h += art('Esta Portaria entra em vigor na data de sua publicação.');
  h += `<p class="vz"></p><p class="assn"><b>${esc(String(D.nome || '[NOME DO DIRIGENTE MÁXIMO]').toUpperCase())}</b></p><p class="ass">${esc(D.cargo)}</p>`;
  const C = all('crono').sort(cronoOrd), dias = x => x.diaIni === '' || x.diaIni == null ? 'a definir' : x.diaFim === '' || x.diaFim == null ? `a partir do dia ${x.diaIni}` : +x.diaIni === +x.diaFim ? `dia ${x.diaIni}` : `dias ${x.diaIni} a ${x.diaFim}`;
  h += `<h2 style="page-break-before:always">ANEXO<br>PLANO DE TRABALHO PARA A ELABORAÇÃO DO ${esc(pl.toUpperCase())}</h2>`;
  if (pt.objetivo) h += `<p><b>Objetivo:</b> ${esc(pt.objetivo)}</p>`;
  if (pt.produtos) h += `<p><b>Produtos esperados:</b> ${esc(pt.produtos)}</p>`;
  if (C.length) h += `<p><b>Cronograma</b> (dias corridos contados da publicação desta Portaria):</p><table><thead><tr><th>Etapa ou marco</th><th>Prazo</th><th>Responsável</th></tr></thead><tbody>${C.map(x => `<tr><td>${esc(x.etapa)}</td><td>${esc(dias(x))}</td><td>${esc(x.resp || '')}</td></tr>`).join('')}</tbody></table>`;
  return h;
}
// --- relatório de levantamento (consolidado e por unidade)
function levRelUnid(c) {
  const p = P(), N = campNecs(c.unidade).sort(byCode), [, st] = campSt(c), lc = levCfg();
  const lin = [['Unidade', c.unidade], ['Ponto focal', [c.focal, c.focalEmail].filter(Boolean).join(' · ')], ['Canal', CANAL[campCanal(c)] || ''], ['Ofício de solicitação', [c.oficio || lc.oficio, c.enviado ? 'enviado em ' + dt(c.enviado) : ''].filter(Boolean).join(', ')], ['Prazo de resposta', campPrazo(c) ? dt(campPrazo(c)) + (c.prorrogado ? ' (prorrogado' + (c.prorJust ? ': ' + c.prorJust : '') + ')' : '') : ''], ['Resposta', [c.resposta ? dt(c.resposta) : '', c.respDoc].filter(Boolean).join(' · ')], ['Entrevista', [c.entrevista ? dt(c.entrevista) : '', c.participantes].filter(Boolean).join(' · ')], ['Situação', st]].filter(x => x[1]);
  return `<h2>${esc(c.unidade)}</h2>${tbl(['Item', 'Registro'], lin)}<h3>Necessidades registradas (${N.length})</h3>${N.length ? tbl(['Código', 'Necessidade', 'Tipo', 'Origem', 'Situação'], N.map(n => [n.codigo, n.titulo || '', TIPOS[n.tipo] || 'A classificar', [ORIGENS[n.origem] || '', n.origemRef].filter(Boolean).join(' · '), STATUS[n.status] || 'Registrada'])) + N.filter(n => n.descricao || n.problema).map(n => `<p><b>${esc(n.codigo)}</b> · ${esc(n.titulo || '')}: ${esc([n.descricao, n.problema].filter(Boolean).join(' '))}</p>`).join('') : '<p><i>Nenhuma necessidade registrada para a unidade.</i></p>'}${c.obs ? `<p><b>Observações:</b> ${esc(c.obs)}</p>` : ''}
<h3>Validação pela unidade</h3><p>${c.validado ? `Lista validada pela unidade em ${esc(dt(c.validado))}.` : `Solicita-se que a unidade confira a lista acima e informe à Equipe de Elaboração do ${esc(p.sigla)} inclusões, exclusões ou correções. Não havendo manifestação no prazo indicado, a lista será considerada validada.`}</p>${c.validado ? '' : '<p>( ) De acordo com a lista    ( ) De acordo, com as observações abaixo</p><p>Observações: ________________________________________________</p><p>Responsável: ______________________________   Data: ____/____/______</p>'}`;
}
function levRelCons() {
  const p = P(), c = cfg(), lc = levCfg(), k = levKpi(), cs = k.cs.slice().sort((a, b) => String(a.unidade).localeCompare(String(b.unidade), 'pt-BR', {numeric: true})), N = ativas(), U = cs.map(x => x.unidade);
  const env = cs.map(x => x.enviado).filter(Boolean).sort(), resp = cs.map(x => x.resposta || x.entrevista).filter(Boolean).sort();
  const canais = Object.entries(CANAL).map(([kk, l]) => [l, cs.filter(x => campCanal(x) === kk).length]).filter(x => x[1]);
  const semResp = cs.filter(x => ['nc', 'agu', 'venc'].includes(campSt(x)[2]));
  const tipos = Object.keys(TIPOS);
  return `<h1>Relatório de levantamento de necessidades</h1><p><b>${esc(c.orgao || '')}</b> · ${esc(p.sigla)} ${esc(c.ciclo || '')} · emitido em ${esc(dt(today()))}</p>
<h2>1. Apresentação</h2><p>Este relatório consolida o levantamento das necessidades de tecnologia da informação e comunicação das unidades abrangidas pelo ${esc(p.sigla)}${c.ciclo ? ' ' + esc(c.ciclo) : ''}, realizado na fase de diagnóstico${lc.ato ? `, nos termos da ${esc(lc.ato)}` : ''}. As necessidades levantadas compõem o inventário a ser consolidado e priorizado.</p>
<h2>2. Como foi feito</h2><p>${lc.oficio ? `As unidades foram consultadas por meio do Ofício-Circular nº ${esc(lc.oficio)}${lc.data ? ', de ' + esc(dt(lc.data)) : ''}, ` : 'As unidades foram consultadas '}com prazo de ${esc(lc.prazo)} dias para resposta, prorrogável uma vez por igual período.${env.length ? ` Os envios ocorreram entre ${esc(dt(env[0]))} e ${esc(dt(env[env.length - 1]))}` : ''}${resp.length ? ` e as respostas e entrevistas, entre ${esc(dt(resp[0]))} e ${esc(dt(resp[resp.length - 1]))}` : ''}${env.length ? '.' : ''} Canais utilizados:</p>${tbl(['Canal', 'Unidades'], canais)}
<h2>3. Participação</h2><p>${k.resp} de ${k.alvo} unidades responderam (${k.part}%), frente à meta de ${k.meta}%${k.val ? `; ${k.val} já validaram a lista de necessidades` : ''}.${cs.filter(x => x.prorrogado).length ? ` ${cs.filter(x => x.prorrogado).length} unidades tiveram o prazo prorrogado.` : ''}${cs.filter(x => x.dispensa).length ? ` ${cs.filter(x => x.dispensa).length} unidades foram dispensadas.` : ''}</p>${semResp.length ? `<p><b>Sem resposta até a emissão:</b> ${esc(semResp.map(x => x.unidade).join('; '))}.</p>` : ''}
${tbl(['Unidade', 'Canal', 'Envio', 'Prazo', 'Resposta ou entrevista', 'Situação', 'Necessidades'], cs.map(x => [x.unidade, CANAL[campCanal(x)] || '', dt(x.enviado), dt(campPrazo(x)), dt(x.resposta || x.entrevista), campSt(x)[1], campNecs(x.unidade).length]))}
<h2>4. Necessidades levantadas</h2><p>Foram registradas ${N.length} necessidades ativas${N.filter(n => !U.includes(n.unidade)).length ? `, das quais ${N.filter(n => !U.includes(n.unidade)).length} de unidades fora da lista consultada ou sem unidade` : ''}.</p>
<h3>Por tipo</h3>${tbl(['Tipo', 'Necessidades'], [...tipos.map(t => [TIPOS[t], N.filter(n => n.tipo === t).length]), ['A classificar', N.filter(n => !TIPOS[n.tipo]).length]].filter(x => x[1]))}
<h3>Por unidade e tipo</h3>${tbl(['Unidade', ...tipos.map(t => TIPOS[t].replace(' de TIC', '')), 'A classificar', 'Total'], cs.map(x => { const M = campNecs(x.unidade); return [x.unidade, ...tipos.map(t => M.filter(n => n.tipo === t).length || ''), M.filter(n => !TIPOS[n.tipo]).length || '', M.length]; }).filter(r => r[r.length - 1]))}
<h2>5. Relação das necessidades por unidade</h2>${cs.map(x => { const M = campNecs(x.unidade).sort(byCode); return M.length ? `<h3>${esc(x.unidade)}</h3>` + tbl(['Código', 'Necessidade', 'Tipo', 'Origem'], M.map(n => [n.codigo, n.titulo || '', TIPOS[n.tipo] || 'A classificar', [ORIGENS[n.origem] || '', n.origemRef].filter(Boolean).join(' · ')])) : ''; }).join('')}
<h2>6. Próximos passos</h2><p>As necessidades serão consolidadas (eliminação de duplicidades, fusão, estimativas e alinhamento estratégico), validadas pelas unidades demandantes e priorizadas, para compor o plano de metas e ações do ${esc(p.sigla)}.</p>`;
}
// --- 2.1 · leitura do PDTIC publicado (PDF ou DOCX)
const PUB_COD = /^(?:[A-Z][A-Za-z]{0,11}(?:[-.][A-Za-z0-9]+)+|[A-Z]{1,3}\d{1,3}(?:\.\d{1,3}){0,3})$/, PUB_RGT = /^(run|grow|transform)$/i, PUB_NUM = /^\d{1,3}(?:[.,]\d+)?\s?%?$/, PUB_ST = /^(n[aã]o\s+)?prioriz|^conclu|^em\s+(execu|andamento)|^cancel|^suspens|^n[aã]o\s+inici|^backlog/i;
function pubParse(texto) {
  const L = String(texto || '').replace(/\r/g, '').split('\n').map(l => l.replace(/ /g, ' ').replace(/ {3,}/g, '\t').replace(/ +/g, ' ').replace(/ ?\t ?/g, '\t').replace(/^\t+|\t+$/g, '').trim());
  const freq = new Map(); L.forEach(l => l && freq.set(l, (freq.get(l) || 0) + 1));
  const cab = l => /t[ií]tulo d[ao]|^c[oó]digo\t|^iniciativa\t/i.test(l);
  const codDe = l => { const c = l.split('\t'), t = c[0].split(' ')[0]; return c.length >= 2 && PUB_COD.test(t) && /[A-Za-z]/.test(t) && l.length < 400 ? t : ''; };
  const orf = l => l && !codDe(l) && !cab(l) && !l.includes('\t') && l.length <= 110 && !/^\d+$/.test(l) && !/\.{4,}/.test(l) && (freq.get(l) || 0) < 4 && !/[.:;]$/.test(l);
  const M = new Map(), used = new Set();
  let plano = ''; for (const l of L.slice(0, 80)) { const m = l.match(/\b(PDTIC|PDNTI|PDTI|PETIC)\b\D{0,25}?(\d{4})\s*[-–\/a]\s*(\d{4})/); if (m) { plano = `${m[1]} ${m[2]}-${m[3]}`; break; } }
  if (!plano) { const k = L.slice(0, 15).findIndex(l => /^(PDTIC|PDNTI|PDTI)$/.test(l)), m2 = k >= 0 && (L[k + 1] || '').match(/^(\d{4})\s*[-–\/]\s*(\d{4})$/); if (m2) plano = `${L[k]} ${m2[1]}-${m2[2]}`; }
  L.forEach((l, i) => {
    const cod = codDe(l); if (!cod) return;
    const cel = [l.split('\t')[0].slice(cod.length).trim(), ...l.split('\t').slice(1)].map(x => x.trim()).filter(Boolean);
    let tit = [], score = '', rgt = '', st = '', ex = '';
    for (const x of cel) { if (/%$/.test(x) && PUB_NUM.test(x)) ex = ex || x; else if (PUB_NUM.test(x)) score = score || x; else if (PUB_RGT.test(x)) rgt = rgt || x; else if (PUB_ST.test(x) && x.length < 40) st = st || x; else tit.push(x); }
    if (!tit.length) { const pre = [], pos = []; for (let k = i - 1; k >= Math.max(0, i - 2) && orf(L[k]) && !used.has(k); k--) { pre.unshift(L[k]); used.add(k); if (pre.length && !orf(L[k - 1] || '')) break; break; } for (let k = i + 1; k <= i + 2 && orf(L[k]) && !used.has(k); k++) { pos.push(L[k]); used.add(k); break; } tit = [...pre, ...pos]; }
    const t = tit.join(' ').replace(/\s+/g, ' ').replace(/- (?=[a-zà-ú])/g, '-').trim(), o = M.get(cod) || {cod, tit: '', score: '', rgt: '', st: '', ex: ''};
    if (t.length > o.tit.length) o.tit = t; o.score = o.score || score; o.rgt = o.rgt || rgt; o.ex = o.ex || ex; if (st && (!o.st || /^prioriz/i.test(st))) o.st = st;
    M.set(cod, o);
  });
  let it = [...M.values()].filter(x => x.tit); const comSt = it.filter(x => x.st), ign = comSt.length >= 5 ? it.length - comSt.length : 0; if (ign) it = comSt;
  return {plano, ign, itens: it, rows: [['Código', 'Iniciativa, meta ou ação', 'Priorização', 'Situação', 'Execução (%)', 'Pontuação e RGT no plano'], ...it.map(x => [x.cod, x.tit, /prioriz/i.test(x.st) ? x.st : '', /prioriz/i.test(x.st) ? '' : x.st, x.ex.replace(/\s/g, ''), [x.score ? 'Pontuação ' + x.score : '', x.rgt ? 'RGT ' + x.rgt : ''].filter(Boolean).join(' · ')])]};
}
function antRelHTML() {
  const p = P(), c = cfg(), a = S.d.anterior || {}, it = all('ant').sort(byCode), n = it.length, G = Object.fromEntries(ANT_GRP.map(g => [g[0], it.filter(i => antGrp(i) === g[0])])), nome = antNome();
  const ex = it.map(i => i.execucao).filter(x => x !== '' && x !== null && x !== undefined && !isNaN(+x)).map(Number), med = ex.length ? Math.round(ex.reduce((s2, x) => s2 + x, 0) / ex.length) : null;
  const pend = i => itensDe(i.pendencias).join('; '), at = G.atendido.length + G.parcial.length;
  let k = 0; const h2 = t => `<h2>${++k}. ${esc(t)}</h2>`;
  let h = `<h1>Relatório de avaliação do ${esc(nome)}</h1>`;
  h += h2('Apresentação') + `<p>Este relatório consolida a avaliação dos itens do ${esc(nome)}, feita pela Equipe de Elaboração do ${esc(p.sigla)}${c.ciclo ? ' ' + esc(String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '')) : ''} na etapa de análise dos resultados do plano anterior (Guia de PDTIC do SISP, atividade 2.1). Para cada iniciativa, meta ou ação, informa se foi atendida, o que ficou pendente e a recomendação para o novo ciclo.</p>` + (a.doc ? `<p>Base: ${esc(a.doc)}${a.importado ? ', importado em ' + esc(dt(a.importado)) : ''}. Situação dos registros em ${esc(dt(today()))}.</p>` : `<p>Situação dos registros em ${esc(dt(today()))}.</p>`);
  h += h2('Visão geral') + `<p>Dos ${n} itens avaliados, ${at} (${pct(at, n)}%) foram atendidos${G.parcial.length ? `, dos quais ${G.parcial.length} com pendências` : ''}; ${G.pendente.length} (${pct(G.pendente.length, n)}%) seguem pendentes; ${G.encerrado.length} foram encerrados sem atendimento${G.avaliar.length ? `; e ${G.avaliar.length} ainda não têm avaliação concluída` : ''}.${med !== null ? ` A execução média informada é de ${med}%.` : ''}</p>`;
  h += tbl(['Situação', 'Itens', '% do total'], [...ANT_GRP.filter(g => G[g[0]].length).map(g => [g[1], G[g[0]].length, pct(G[g[0]].length, n) + '%']), ['Total', n, '100%']]);
  h += '<p><b>Situação final detalhada</b></p>' + tbl(['Situação final', 'Itens'], Object.entries(ANT_ST).map(([v, l]) => [l, it.filter(i => antSt(i) === v).length]).filter(r => r[1]));
  h += h2('Itens atendidos') + ([...G.atendido, ...G.parcial].length ? tbl(['Código', 'Item', 'Situação final', 'Resultados e benefícios', 'Demandas remanescentes'], [...G.atendido, ...G.parcial].map(i => [i.codigo, i.descricao, ANT_ST[antSt(i)], lbls(ANT_RES, i.resultados), pend(i)])) : '<p><i>Nenhum item atendido.</i></p>');
  h += h2('Itens pendentes') + (G.pendente.length ? (() => { const cn = G.pendente.some(i => antNecCods(i)); return tbl(['Código', 'Item', 'Situação final', 'Motivos', 'Recomendação', ...(cn ? ['Necessidade gerada'] : [])], G.pendente.map(i => [i.codigo, i.descricao, ANT_ST[antSt(i)] + (i.execucao !== '' && i.execucao != null ? ` (${i.execucao}%)` : ''), lbls(ANT_MOT, i.motivos), ANT_DEC[antDec(i)] || 'A decidir', ...(cn ? [antNecCods(i)] : [])])); })() + G.pendente.filter(i => pend(i) || i.justificativa).map(i => `<p><b>${esc(i.codigo)}</b> · ${esc([i.justificativa, pend(i) ? 'Demandas pendentes: ' + pend(i) : ''].filter(Boolean).join(' '))}</p>`).join('') : '<p><i>Nenhum item pendente.</i></p>');
  h += h2('Itens encerrados sem atendimento') + (G.encerrado.length ? tbl(['Código', 'Item', 'Situação final', 'Motivos', 'Justificativa', 'Recomendação'], G.encerrado.map(i => [i.codigo, i.descricao, ANT_ST[antSt(i)], lbls(ANT_MOT, i.motivos), i.justificativa || '', ANT_DEC[antDec(i)] || 'A decidir'])) : '<p><i>Nenhum item encerrado sem atendimento.</i></p>');
  if (G.avaliar.length) h += h2('Itens ainda sem avaliação concluída') + `<p>A avaliação destes itens deve ser concluída antes do encerramento do diagnóstico.</p>` + tbl(['Código', 'Item', 'Situação', 'Responsável'], G.avaliar.map(i => [i.codigo, i.descricao, ANT_ST[antSt(i)], i.responsavel || '']));
  const nec = it.filter(i => antNecCods(i)), semRec = antSem(it);
  h += h2(`Encaminhamentos para o ${p.sigla}${c.ciclo ? ' ' + String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '') : ''}`) + tbl(['Recomendação', 'Itens'], Object.entries(ANT_DEC).filter(([v]) => v).map(([v, l]) => [l, it.filter(i => antDec(i) === v).length]).filter(r => r[1])) + `<p>${nec.length ? `${nec.length} itens deram origem a necessidades no inventário do novo ciclo.` : 'Nenhum item gerou necessidade no inventário até o momento.'}${semRec ? ` ${semRec} itens não concluídos ainda não têm recomendação.` : ''}</p>` + (nec.length ? tbl(['Item de origem', 'Necessidades geradas'], nec.map(i => [`${i.codigo} ${i.descricao || ''}`, antNecCods(i)])) : '');
  if (a.licoes) h += h2('Lições aprendidas') + para(a.licoes);
  return h;
}
const PRINT_CSS = '.c,.ass,.assn{text-align:center}.assn{margin-top:28pt}.ementa{margin-left:45%;text-align:justify}.art{text-indent:2cm}@page{size:A4;margin:2.5cm 2cm 2cm 3cm}body{font:11pt/1.5 Arial,sans-serif;color:#1b1b1b;margin:0}h1{color:#0c326f;font-size:18pt}h2{color:#1351b4;font-size:14pt;margin-top:20pt;break-after:avoid}h3{font-size:12pt}p{text-align:justify;margin:0 0 6pt}table{border-collapse:collapse;width:100%;font-size:9pt;margin:6pt 0 10pt}thead{display:table-header-group}tr{break-inside:avoid}th,td{border:1px solid #bfbfbf;padding:3pt 4pt;text-align:left;vertical-align:top}th{background:#eef3fb}hr{break-after:page;border:0;margin:0}.capa-org{text-align:center;font-weight:bold;text-transform:uppercase;font-size:13pt;margin:0}.capa-un{text-align:center}.capa-t{text-align:center;font-weight:bold;color:#0c326f;font-size:22pt;margin-top:6cm}.capa-s{text-align:center;font-weight:bold;color:#1351b4;font-size:16pt}.capa-st{text-align:center;font-style:italic}.capa-loc{text-align:center;margin-top:7cm}.exp-t{font-weight:bold;text-transform:uppercase;color:#0c326f;font-size:10pt;margin-top:12pt}.exp{font-size:10pt;margin:0;text-align:left}';
function imprimir(html, titulo) {
  const f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d = f.contentDocument; d.open(); d.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>${PRINT_CSS}</style></head><body>${html}</body></html>`); d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { UI.toast('O navegador bloqueou a impressão; baixe o DOCX'); } setTimeout(() => f.remove(), 120000); }, 400);
}
const antRelCapa = () => capaHTML(`Relatório de avaliação do ${antNome()}`, `${P().sigla} ${String(cfg().ciclo || '').replace(new RegExp('^' + P().sigla + '\\s*'), '')} · Diagnóstico`, `Situação em ${dt(today())}`, null);
const CAD_Q = {
  ant: {t: 'Avaliação das iniciativas do plano anterior', n: 'Uma linha por iniciativa. Situação final, motivos, resultados e recomendação: use os valores listados nas orientações; separe vários com ponto e vírgula.', cols: ['Código', 'Iniciativa', 'Situação final', 'Execução (%)', 'Motivos', 'Resultados', 'Demandas pendentes', 'Recomendação', 'Justificativa'], w: 1, pw: '12,19,11,7,11,11,11,9,9',
    rows: () => all('ant').sort(byCode).map(i => [i.codigo, i.descricao, i.status ? ANT_ST[antSt(i)] : '', i.execucao ?? '', lbls(ANT_MOT, i.motivos), lbls(ANT_RES, i.resultados), itensDe(i.pendencias).join('; '), antDec(i) ? ANT_DEC[antDec(i)] : '', i.justificativa || ''])},
  obj: {t: 'Objetivos estratégicos de referência', n: 'Objetivos do PETI, do PEI e de outros documentos que a TIC deve apoiar.', cols: ['Código', 'Objetivo', 'Origem'], rows: () => objs().map(o => [o.codigo, o.descricao, OBJ_ORIG[o.origem] || o.origem || ''])},
  swot: {t: 'Matriz SWOT da TIC', n: 'Quadrante: Forças, Fraquezas, Oportunidades ou Ameaças. Relevância: 1 (baixa), 2 (média) ou 3 (alta).', cols: ['Quadrante', 'Fator', 'Relevância (1 a 3)'], rows: () => QUAD.flatMap(([q]) => all('swot').filter(x => x.q === q).map(x => [QN[q], x.texto, x.rel || 1]))},
  pes: {t: 'Pessoal de TIC', n: 'Vínculo: Servidor, Terceirizado, Estagiário ou Outro.', cols: ['Perfil', 'Vínculo', 'Pessoas', 'Horas úteis/ano', '% em projetos'], rows: () => all('pes').map(p => [p.perfil, SEL(F_PES, 'vinculo')[p.vinculo] || '', p.qtd, p.horas, p.proj])},
  con: {t: 'Contratos de TIC vigentes', n: 'Término em dd/mm/aaaa; valor anual em reais.', cols: ['Contrato', 'Objeto', 'Fornecedor', 'Término', 'Valor anual (R$)'], rows: () => all('con').map(c => [c.numero, c.objeto, c.fornecedor, dt(c.termino), c.valor ? brl(c.valor) : ''])},
  ati: {t: 'Sistemas e ativos de TIC', n: 'Tipo: Sistema ou Infraestrutura. Situação: Em uso, sem problemas; Sem suporte do fabricante; Sem responsável técnico; ou Obsoleto.', cols: ['Sistema ou ativo', 'Tipo', 'Situação'], rows: () => all('ati').map(a => [a.nome, SEL(F_ATI, 'tipo')[a.tipo] || '', SEL(F_ATI, 'situacao')[a.situacao] || ''])},
  comp: {t: 'Competências e lacunas de capacitação', n: 'Uma linha por competência em que a equipe de TIC precisa evoluir. Níveis de 1 (iniciante) a 5 (especialista). Origem: Ação ou meta do PDTIC; Necessidade do inventário; Objetivo do PETI; Fraqueza da SWOT; Tendência tecnológica; Exigência normativa. Prioridade: Alta, Média ou Baixa.', cols: ['Área ou perfil', 'Competência', 'Nível atual (1 a 5)', 'Nível requerido (1 a 5)', 'Pessoas a capacitar', 'Origem da lacuna', 'Prioridade'], pw: '15,25,12,12,12,14,10', rows: () => all('comp').map(c => [c.area, c.competencia, c.atual, c.req, c.pessoas, COMP_ORIG[c.origem] || '', PRIO[c.prio] || ''])},
  camp: {t: 'Controle do levantamento por unidade', n: 'Canal: Formulário, Entrevista ou Oficina. Datas em dd/mm/aaaa.', cols: ['Unidade', 'Canal', 'Responsável na Equipe', 'Ponto focal', 'Envio', 'Prazo', 'Resposta', 'Observação'], pw: '14,10,13,13,10,10,10,14', rows: tp => { const U = unids().filter(u => (tp === 'lev_reg') === regional(u)); return U.map(u => { const c = all('camp').find(x => x.unidade === u) || {}; return [u, SEL(F_CAMP, 'tecnica')[c.tecnica] || '', c.responsavel || '', c.focal || '', dt(c.enviado), dt(c.prazo), dt(c.resposta), c.obs || '']; }); }},
  nec: {t: 'Necessidades levantadas', n: 'Uma linha por necessidade, na ordem de importância informada pela unidade. Tipo: Informação, Serviço de TIC, Infraestrutura de TIC, Contratação de TIC ou Pessoal de TIC. Objetivo: o código do quadro de objetivos. Gravidade, urgência e tendência de 1 a 5. Deixe o código em branco nas necessidades novas.', cols: ['Unidade', 'Necessidade', 'Problema ou oportunidade', 'Tipo', 'Objetivo (código)', 'Gravidade (1 a 5)', 'Urgência (1 a 5)', 'Tendência (1 a 5)', 'Código'], pw: '11,15,17,10,9,8,8,8,8', rows: tp => necs().filter(n => n.unidade && (tp === 'lev_reg') === regional(n.unidade)).sort(byCode).map(n => [n.unidade, n.titulo, n.descricao || '', TIPOS[n.tipo] || '', (n.alin || []).map(a => (S.c.obj.get(a.o) || {}).codigo).filter(Boolean).join('; '), n.g, n.u, n.t, n.codigo])}
};
function cadHTML() {
  const p = P(), c = cfg(), F = frentes(); let q = 0;
  const ciclo = c.ciclo ? `${p.sigla} ${String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '')}` : p.sigla;
  let h = capaHTML('Caderno de Trabalho do Diagnóstico', ciclo, 'Documento de trabalho da Equipe de Elaboração', null);
  h += '<h2>Orientações de preenchimento</h2><p>Este caderno reúne os quadros de cada frente do Diagnóstico. Cada responsável preenche os quadros da sua frente e devolve o arquivo à coordenação no prazo indicado.</p>';
  h += '<ol><li>Não altere os títulos das colunas nem a ordem delas.</li><li>Use uma linha por item. Para incluir linhas, posicione o cursor na última célula e tecle Tab.</li><li>Onde houver lista de valores, escreva o valor como está nas orientações; separe vários valores com ponto e vírgula.</li><li>Datas no formato dd/mm/aaaa; números sem unidade.</li><li>Linhas já preenchidas vêm dos registros atuais: corrija o que estiver diferente.</li></ol>';
  h += '<p><b>Situação final:</b> ' + Object.values(ANT_ST).filter(x => x !== 'A avaliar').join('; ') + '.</p><p><b>Motivos:</b> ' + Object.values(ANT_MOT).join('; ') + '.</p><p><b>Resultados:</b> ' + Object.values(ANT_RES).join('; ') + '.</p><p><b>Recomendação:</b> ' + Object.values(ANT_DEC).filter(x => x !== 'A decidir').join('; ') + '.</p>';
  if (F.length) h += '<h2>Frentes e responsáveis</h2>' + tbl(['Nº', 'Frente', 'Responsável', 'Apoio', 'Entrega', 'Prazo'], F.map(fr => [fr.ordem || '', fr.nome, fr.resp, fr.apoio, fr.entrega, dt(fr.prazo)]));
  for (const fr of F) {
    const Q = FRE_Q[fr.tipo] || [];
    h += `<hr><h2>Frente ${esc(fr.ordem || '')}${fr.ordem ? ' – ' : ''}${esc(fr.nome || '')}</h2><p>Responsável: ${esc(fr.resp || 'a definir')}${fr.apoio ? ' · Apoio: ' + esc(fr.apoio) : ''}${fr.prazo ? ' · Prazo: ' + esc(dt(fr.prazo)) : ''}</p>${fr.entrega ? `<p>Entrega: ${esc(fr.entrega)}</p>` : ''}`;
    if (!Q.length) h += '<p>Esta frente não tem quadro a preencher neste caderno.</p>';
    for (const k of Q) { const D = CAD_Q[k], R = D.rows(fr.tipo), vz = Array(D.cols.length).fill(''); q++; h += `<h3>Quadro ${q} – ${esc(D.t)}</h3><p class="note">${esc(D.n)}</p>` + tbl(D.cols, [...R, ...Array(D.w ?? 3).fill(vz)]).replace('<table', D.pw ? `<table data-w="${D.pw}"` : '<table'); }
  }
  return h;
}
function docxTabelas(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml'), kids = (n, t) => [...n.childNodes].filter(x => x.tagName === t);
  const txt = tc => kids(tc, 'w:p').map(p => { let t = ''; for (const n of p.getElementsByTagName('*')) { if (n.tagName === 'w:t') t += n.textContent; else if (n.tagName === 'w:tab' || n.tagName === 'w:br') t += ' '; } return t.trim(); }).filter(Boolean).join('\n');
  return [...doc.getElementsByTagName('w:tbl')].map(tb => kids(tb, 'w:tr').map(tr => kids(tr, 'w:tc').map(txt)));
}
function cadLer(T) {
  const out = [];
  for (const rows of T) {
    if (rows.length < 2) continue; const H = rows[0].map(norm);
    let best = null; for (const [k, D] of Object.entries(CAD_Q)) { const ix = D.cols.map(c2 => H.findIndex(h => h === norm(c2) || (h.length > 4 && norm(c2).startsWith(h.slice(0, 8))))), sc = ix.filter(i => i >= 0).length / D.cols.length; if (sc >= 0.6 && (!best || sc > best.sc)) best = {k, sc, ix}; }
    if (!best) continue; const D = CAD_Q[best.k];
    const itens = rows.slice(1).map(r => Object.fromEntries(D.cols.map((c2, j) => [c2, best.ix[j] >= 0 ? String(r[best.ix[j]] || '').trim() : '']))).filter(o => Object.values(o).some(Boolean));
    const ex = out.find(x => x.k === best.k); if (ex) ex.itens.push(...itens); else out.push({k: best.k, itens});
  }
  return out;
}
// leitura do PETI (PDF ou DOCX)
function petiParse(texto) {
  const L = String(texto || '').replace(/\r/g, '').split('\n').map(l => l.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()).filter(l => l && !/^(Documento assinado|Endere[cç]o para verifica)/i.test(l) && !/^\d+$/.test(l) && !/\.{5,}\s*\d+$/.test(l));
  let nome = ''; for (const l of L.slice(0, 150)) { const m = l.match(/\bPETI\b\D{0,30}?(\d{4})\s*[-–\/a]\s*(\d{4})/i); if (m) { nome = `PETI ${m[1]}-${m[2]}`; break; } }
  const O = new Map(), I = new Map(); let persp = '', curO = null, cur = null, campo = '';
  const LAB = /^(Objetivo|Justificativa|Alinhamento ao PEI|Alinhamento|Descrição|Fórmula|Método de cálculo|Forma de cálculo|Observação|Legenda|Meta|Metas|Linha de base|Periodicidade|Fonte|Fonte de dados|Polaridade|Unidade de medida|Responsável)\s*:\s*(.*)$/i;
  const cont = j => L[j] && !LAB.test(L[j]) && /^[a-zà-ú(]/.test(L[j]);
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; let m;
    if ((m = l.match(/^(?:\d+(?:\.\d+)*\.?\s+)?Perspectiva\s+(?:d[aoe]s?\s+)?(.{3,40})$/i))) { persp = m[1].trim(); cur = null; campo = ''; continue; }
    if ((m = l.match(/^OE\s?TI\s*0?(\d{1,2})\s*[:.–-]\s*(.+)$/i))) { const cod = 'OETI ' + +m[1]; let t = m[2]; while (cont(i + 1) && t.length < 220) t += ' ' + L[++i]; const o = O.get(cod) || {codigo: cod, titulo: '', persp: '', objetivo: '', pei: ''}; if (t.length > o.titulo.length) o.titulo = t; if (persp && !o.persp) o.persp = persp; O.set(cod, o); curO = o; cur = o; campo = ''; continue; }
    if ((m = l.match(/^IE?TI\s*0?(\d{1,2})\s*[:.–-]\s*(.+)$/i))) { const cod = 'ITI ' + String(+m[1]).padStart(2, '0'); let t = m[2]; while (cont(i + 1) && t.length < 200) t += ' ' + L[++i]; const x = I.get(cod) || {codigo: cod, nome: t, obj: curO ? curO.codigo : '', descricao: '', formula: '', observacao: '', escala: '', meta: '', base: '', period: '', fonte: '', polar: '', unid: '', resp: ''}; if (!x.obj && curO) x.obj = curO.codigo; I.set(cod, x); cur = x; campo = ''; continue; }
    if (/^\d+(\.\d+)*\.?\s+[A-ZÁÉÍÓÚÂÊ]/.test(l) && l.length < 90 && !LAB.test(l)) { cur = null; campo = ''; continue; }
    if ((m = l.match(LAB)) && cur) { const k = norm(m[1]); campo = k.startsWith('objetivo') ? 'objetivo' : k.startsWith('justif') ? 'just' : k.startsWith('alinh') ? 'pei' : k.startsWith('descr') ? 'descricao' : /formula|calculo/.test(k) ? 'formula' : k.startsWith('observ') ? 'observacao' : k.startsWith('legenda') ? 'escala' : k.startsWith('meta') ? 'meta' : k.startsWith('linha') ? 'base' : k.startsWith('period') ? 'period' : k.startsWith('fonte') ? 'fonte' : k.startsWith('polar') ? 'polar' : k.startsWith('unidade') ? 'unid' : 'resp'; if (m[2]) cur[campo] = ((cur[campo] || '') + ' ' + m[2]).trim(); continue; }
    if (cur && campo) { if (campo === 'escala') { if (/^n[ií]vel\s*\d/i.test(l)) cur.escala = (cur.escala ? cur.escala + '\n' : '') + l; else if (cur.escala && !/descri[cç][aã]o$/i.test(l)) cur.escala += ' ' + l; } else if (campo !== 'meta' || l.length < 120) cur[campo] = ((cur[campo] || '') + ' ' + l).trim(); }
  }
  const ind = [...I.values()].map(x => ({...x, tipo: x.escala || /n[ií]vel|maturidade/i.test(x.nome) ? 'nivel' : /×\s*100|x\s*100|percentual|%/i.test(x.formula + x.nome + x.descricao) ? 'percentual' : 'indice', pol: /menor|reduç|reduc/i.test(x.polar) ? 'menor' : 'maior', per: keyDe(IND_PER, x.period) || (/mensal/i.test(x.period) ? 'mensal' : /trimes/i.test(x.period) ? 'trimestral' : /semes/i.test(x.period) ? 'semestral' : 'anual')}));
  return {nome, obj: [...O.values()], ind};
}
// documento: proposta de metas e ficha dos indicadores
function indTab() { const ys = anos(); return tbl(['Código', 'Indicador', 'Objetivo de TI', 'Linha de base', ...ys.map(y => 'Meta ' + y), 'Periodicidade'], inds().map(x => [x.codigo, x.nome, (S.c.obj.get(x.obj) || {}).codigo || '', indBase(x), ...ys.map(y => x['m_' + y] || 'a definir'), IND_PER[x.per] || ''])); }
function indMinuta() { const I = inds(); if (!I.length) return ''; return `<h3>Indicadores de TI vinculados ao ${esc(petiNome())}</h3><p>As metas do PDTIC contribuem para os indicadores de TI do ${esc(petiNome())}. A tabela traz a linha de base e o valor esperado em cada exercício do ciclo${(S.d.peti || {}).quem ? `, conforme fixado pelo ${esc(S.d.peti.quem)}` : ''}.</p>` + indTab(); }
function indDocHTML() {
  const p = P(), c = cfg(), pt = S.d.peti || {}, I = inds(), ys = anos(), aprov = I.length && I.every(x => x.mst === 'aprovada');
  const ciclo = c.ciclo ? `${p.sigla} ${String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '')}` : p.sigla;
  let h = capaHTML(`Indicadores de TI do ${petiNome()}`, `Metas para o ${ciclo}`, aprov ? 'Metas aprovadas' : `Proposta para deliberação do ${pt.quem || p.comiteSigla || p.comite}`, null);
  h += `<h2>1. Apresentação</h2><p>Este documento reúne os indicadores de TI do ${esc(petiNome())}${pt.ato ? `, aprovado pela ${esc(pt.ato)}` : ''}, com a linha de base e as metas propostas para os exercícios de ${eList(ys)}, período de vigência do ${esc(ciclo)}. Cabe ao ${esc(pt.quem || p.comiteSigla || p.comite)} fixar as metas.</p>`;
  h += `<h2>2. Resumo das metas</h2>` + indTab();
  h += `<h2>3. Fichas dos indicadores</h2>`;
  for (const x of I) { const o = S.c.obj.get(x.obj) || {}, M = metas().filter(m => m.ind === x.id), MD = indMeds(x.id);
    h += `<h3>${esc(x.codigo)} – ${esc(x.nome || '')}</h3>` + tbl(['Campo', 'Conteúdo'], [['Objetivo de TI', `${o.codigo || ''} ${o.descricao || ''}`.trim()], ['Perspectiva', o.persp || ''], ['Descrição', x.descricao || ''], ['Fórmula ou método', x.formula || ''], ['Tipo', IND_TIPO[x.tipo] || ''], ['Polaridade', IND_POL[x.pol] || ''], ['Periodicidade', IND_PER[x.per] || ''], ['Fonte dos dados', x.fonte || ''], ['Responsável pela apuração', x.resp || ''], ['Linha de base', indBase(x)], ...ys.map(y => ['Meta ' + y, x['m_' + y] || 'a definir']), ['Situação das metas', IND_MST[x.mst || '']], ...(x.escala ? [['Escala', x.escala.split('\n').join('; ')]] : []), ...(x.obs ? [['Observação', x.obs]] : []), ...(M.length ? [['Metas do PDTIC vinculadas', M.map(m => `${m.codigo} ${m.descricao || ''}`).join('; ')]] : []), ...(MD.length ? [['Apurações', MD.map(m2 => `${m2.periodo}: ${m2.valor}`).join('; ')]] : [])].filter(r => r[1] !== '')).replace('<table', '<table data-w="28,72"'); }
  return h;
}
function capTabs(full) {
  const C = comps(), K = capAtivas(), ys = anos(), comp = id => (S.c.comp.get(id) || {}).competencia || '', ac = id => { const a = S.c.acao && S.c.acao.get(id); return a ? a.codigo : ''; };
  let h = '';
  if (C.length) h += '<p><b>Competências e lacunas</b></p>' + tbl(['Competência', 'Área ou perfil', 'Nível atual', 'Nível requerido', 'Pessoas', 'Prioridade', 'Origem'], C.map(c => [c.competencia, c.area || '', c.atual || '', c.req || '', c.pessoas || '', PRIO[c.prio] || '', COMP_ORIG[c.origem] || '']));
  if (K.length) h += '<p><b>Ações de capacitação</b></p>' + tbl(['Código', 'Ação', 'Tipo', 'Competência', 'Vagas', 'Carga (h)', 'Exercício', 'Custo estimado', ...(full ? ['Ação do PDTIC', 'Situação'] : [])], K.map(c => [c.codigo, c.titulo, CAP_TIPO[c.tipo] || '', comp(c.comp), c.vagas || '', c.carga || '', c.ano || 'a definir', capTot(c) ? brl(capTot(c)) : '', ...(full ? [ac(c.acao), CAP_SIT[c.sit] || ''] : [])]));
  if (K.length) h += '<p><b>Custo por exercício</b></p>' + tbl(['Exercício', 'Ações', 'Vagas', 'Horas', 'Custo estimado'], ys.map(y => { const L = K.filter(c => String(c.ano) === y); return [y, L.length, L.reduce((s2, c) => s2 + (+c.vagas || 0), 0), num(L.reduce((s2, c) => s2 + (+c.vagas || 0) * (+c.carga || 0), 0)), brl(capCusto(y))]; }));
  return h;
}
function capMinuta() { const K = capAtivas(), C = comps(); if (!K.length && !C.length) return ''; const cf = S.d.capcfg || {}; return `<h3>Plano de capacitação</h3><p>O plano de capacitação prevê ${K.length} ações, com ${num(K.reduce((s2, c) => s2 + (+c.vagas || 0), 0))} vagas e custo estimado de ${brl(K.reduce((s2, c) => s2 + capTot(c), 0))} na vigência, para reduzir as lacunas de competência da equipe de TIC ligadas às ações deste plano e aos objetivos do ${esc(petiNome())}.</p>${cf.diretrizes ? para(cf.diretrizes) : ''}` + capTabs(false); }
function capDocHTML() {
  const p = P(), c = cfg(), cf = S.d.capcfg || {}, K = capAtivas(), C = comps(), ys = anos(), ciclo = c.ciclo ? `${p.sigla} ${String(c.ciclo).replace(new RegExp('^' + p.sigla + '\\s*'), '')}` : p.sigla, iti = inds().find(x => /evento/i.test(x.nome || '')), ev = K.filter(x => x.tipo === 'evento').reduce((s2, x) => s2 + (+x.vagas || 0), 0), sv = servTIC();
  let h = capaHTML('Plano de Capacitação de TIC', ciclo, `Exercícios de ${eList(ys)}`, null), k = 0; const h2 = t => `<h2>${++k}. ${esc(t)}</h2>`;
  h += h2('Apresentação') + `<p>Este plano organiza a capacitação da equipe de Tecnologia da Informação e Comunicação do ${esc(c.orgao || 'órgão')} para os exercícios de ${eList(ys)}, período de vigência do ${esc(ciclo)}. Ele parte das lacunas de competência exigidas pelas ações do plano diretor e pelos objetivos do ${esc(petiNome())}.</p>` + (cf.diretrizes ? '<h3>Diretrizes</h3>' + para(cf.diretrizes) : '');
  h += h2('Competências e lacunas') + (C.length ? `<p>Foram identificadas ${C.length} competências a desenvolver, das quais ${C.filter(x => x.prio === 'alta').length} de prioridade alta.</p>` + tbl(['Competência', 'Área ou perfil', 'Nível atual', 'Nível requerido', 'Lacuna', 'Pessoas', 'Prioridade', 'Ações'], C.map(x => [x.competencia, x.area || '', x.atual || '', x.req || '', lacuna(x), x.pessoas || '', PRIO[x.prio] || '', compCaps(x.id).map(y => y.codigo).join(', ')])) : '<p><i>Lacunas a levantar.</i></p>');
  h += h2('Ações de capacitação') + (K.length ? ys.map(y => { const L = K.filter(x => String(x.ano) === y); return L.length ? `<h3>Exercício ${y}</h3>` + tbl(['Código', 'Ação', 'Tipo', 'Modalidade', 'Vagas', 'Carga (h)', 'Instituição', 'Custo estimado'], L.map(x => [x.codigo, x.titulo, CAP_TIPO[x.tipo] || '', MODAL[x.modal] || '', x.vagas || '', x.carga || '', x.inst || '', capTot(x) ? brl(capTot(x)) : ''])) : ''; }).join('') + (K.some(x => !x.ano) ? '<h3>Exercício a definir</h3>' + tbl(['Código', 'Ação', 'Tipo', 'Vagas', 'Carga (h)'], K.filter(x => !x.ano).map(x => [x.codigo, x.titulo, CAP_TIPO[x.tipo] || '', x.vagas || '', x.carga || ''])) : '') : '<p><i>Ações a definir.</i></p>');
  h += h2('Orçamento') + tbl(['Exercício', 'Ações', 'Vagas', 'Horas', 'Custo estimado', 'Limite'], ys.map(y => { const L = K.filter(x => String(x.ano) === y), lim = +cf['teto_' + y]; return [y, L.length, L.reduce((s2, x) => s2 + (+x.vagas || 0), 0), num(L.reduce((s2, x) => s2 + (+x.vagas || 0) * (+x.carga || 0), 0)), brl(capCusto(y)), lim ? brl(lim) : '–']; })) + tbl(['Tipo de ação', 'Ações', 'Custo estimado'], Object.entries(CAP_TIPO).map(([t, l]) => { const L = K.filter(x => x.tipo === t); return [l, L.length, brl(L.reduce((s2, x) => s2 + capTot(x), 0))]; }).filter(r => r[1]));
  const oe = objTI().filter(o => /equipe|motiva|capacid|pessoas/i.test(o.descricao || '')); h += h2('Alinhamento ao PETI e ao PDTIC') + `<p>${oe.length ? `As ações apoiam ${oe.length > 1 ? 'os objetivos' : 'o objetivo'} de TI ${esc(oe.map(o => `${o.codigo} (${o.descricao})`).join('; '))} do ${esc(petiNome())} e a execução das ações deste plano diretor.` : 'As ações de capacitação apoiam a execução das ações deste plano diretor.'}${iti ? ` O plano prevê ${num(ev)} vagas em eventos técnicos externos, que alimentam o indicador ${esc(iti.codigo)} (${esc(iti.nome)})${sv ? `, calculado sobre ${num(sv)} servidores de TIC` : ''}.` : ''}</p>` + (K.some(x => x.acao) ? tbl(['Ação de capacitação', 'Ação do PDTIC apoiada'], K.filter(x => x.acao && S.c.acao && S.c.acao.get(x.acao)).map(x => { const a = S.c.acao.get(x.acao); return [`${x.codigo} ${x.titulo}`, `${a.codigo} ${a.descricao || ''}`]; })) : '');
  h += h2('Acompanhamento') + `<p>A execução é acompanhada pela situação de cada ação e pelo número de concluintes, e consolidada nos relatórios ao ${esc(p.comiteSigla || p.comite)}.</p>` + (K.some(x => x.sit && x.sit !== 'planejada') ? tbl(['Código', 'Ação', 'Situação', 'Concluintes'], K.map(x => [x.codigo, x.titulo, CAP_SIT[x.sit] || '', x.conc || ''])) : '');
  return h;
}
function verifTab(ch) { return tbl(['Código', 'Verificação', 'Situação', 'Pendências'], ch.map(c => [c.c, c.t, c.n ? ({b: 'Bloqueante', a: 'Alerta', i: 'Informativo'})[c.sev] || '' : 'Atendida', c.n || ''])); }
function situacaoProc(r) {
  const pt = S.d.pt || {}, ref = r.data || today(), dia = pt.marco0 ? diasAte(pt.marco0, ref, suspensoes()) : null, pg = +pt.prazoGlobal || 0;
  const C = all('crono').sort(cronoOrd).filter(x => x.etapa);
  return `<p>${dia !== null ? `Na data da reunião (${esc(dt(ref))}), o processo está no dia ${dia}${pg ? ` de ${pg}` : ''} do prazo, contado em dias corridos desde ${esc(dt(pt.marco0))}${pt.susp ? `, com a contagem suspensa em ${esc(pt.susp)}` : ''}.` : `Situação em ${esc(dt(ref))}.`}</p>` + (C.length ? tbl(['Etapa', 'Início', 'Término', 'Responsável'], C.map(x => [x.etapa, dt(x.inicio), dt(x.fim), x.resp || ''])) : '');
}
function reuDossieHTML(r) {
  const p = P(), i = reuInst(r), cs = cicloS(), tp = r.tipo, ch = verifDe(tp), bl = ch.filter(c => c.sev === 'b' && c.n), al = ch.filter(c => c.sev === 'a' && c.n);
  let k = 0; const h2 = t => `<h2>${++k}. ${esc(t)}</h2>`;
  let h = capaHTML(`Dossiê da reunião do ${i.sig}`, REU_T[tp] || '', r.data ? `Reunião de ${dt(r.data)}${r.hora ? ', ' + r.hora : ''}` : 'Data a definir', null);
  const obj = {g1: `apreciar o Plano de Trabalho para elaboração do ${cs}`, ck2: `examinar o inventário consolidado de necessidades e a proposta de priorização do ${cs}, antes do encerramento do Diagnóstico`, g2: `deliberar sobre o inventário consolidado de necessidades do ${cs}`, tec: `manifestar-se tecnicamente sobre a minuta do ${cs}, antes da apreciação pelo ${p.comiteSigla || p.comite}`, g3: `deliberar sobre a minuta do ${cs} e encaminhá-la ${p.autoridadeArt === 'A' ? 'à' : 'ao'} ${p.autoridade} para aprovação e publicação`, acomp: `acompanhar a execução do ${cs}`, outra: 'tratar dos assuntos da pauta'}[tp];
  h += h2('Objeto') + `<p>Esta reunião do ${esc(i.nome)} tem por objeto ${esc(obj)}.</p>` + (ch.length ? `<p>${bl.length ? `O verificador de conformidade aponta ${bl.length} ${bl.length > 1 ? 'pendências bloqueantes' : 'pendência bloqueante'} e ${al.length} ${al.length === 1 ? 'alerta' : 'alertas'} (seção final).` : `O verificador de conformidade não aponta pendência bloqueante${al.length ? `; há ${al.length} ${al.length === 1 ? 'alerta' : 'alertas'} para conhecimento` : ''}.`}</p>` : '');
  h += '<p><b>Pauta</b></p><ol>' + membrosL(r.pauta).map(x => `<li>${esc(x)}</li>`).join('') + '</ol>';
  h += h2('Situação do processo') + situacaoProc(r);
  if (tp === 'acomp') h += h2('Painel de acompanhamento') + painelHTML(true);
  if (tp === 'g1') h += h2('Plano de Trabalho') + ptHTML().replace(/<h1>[\s\S]*?<\/h1>/, '').replace(/<h2>/g, '<h3>').replace(/<\/h2>/g, '</h3>');
  if (tp === 'ck2' || tp === 'g2') {
    const A = ativas(), kk = levKpi(), ant = all('ant');
    h += h2('Participação das unidades') + (kk.alvo ? `<p>Responderam ${kk.resp} de ${kk.alvo} unidades consultadas (${kk.part}%), frente à meta de ${kk.meta}%.${kk.venc ? ` ${kk.venc} estão com prazo vencido.` : ''}</p>` + tbl(['Unidade', 'Situação'], kk.cs.map(c => [c.unidade, campSt(c)[1] || ''])) : '<p><i>Levantamento ainda não registrado.</i></p>');
    if (ant.length) h += h2(`Resultados do ${p.sigla} anterior`) + tbl(['Situação', 'Itens'], ANT_GRP.map(g => [g[1], ant.filter(x => antGrp(x) === g[0]).length]).filter(x => x[1]));
    h += h2('Inventário consolidado de necessidades') + (A.length ? `<p>${A.length} necessidades ativas.</p>` + tbl(['Tipo', 'Necessidades'], Object.entries(TIPOS).map(([t, l]) => [l, A.filter(n => n.tipo === t).length]).filter(x => x[1])) + tbl(['Código', 'Necessidade', 'Unidade', 'Tipo', 'GUT'], A.map(n => [n.codigo, n.titulo || '', n.unidade || '', TIPOS[n.tipo] || '', (+n.g || 0) * (+n.u || 0) * (+n.t || 0) || ''])) : '<p><i>Inventário ainda vazio.</i></p>');
    h += h2('Cobertura do Diagnóstico') + cobSecHTML(false);
    const L = ranking().L; if (L.length) h += h2('Proposta de priorização') + tbl(['Ordem', 'Código', 'Item', 'Pontuação', 'Sugestão'], L.slice(0, 40).map((x, j) => [j + 1, x.n.codigo || '', x.n.titulo || '', Math.round(x.s * 10) / 10, x.sug === 'atender' ? 'Atender' : 'Adiar'])) + (L.length > 40 ? `<p>e mais ${L.length - 40} itens.</p>` : '');
    if (avls().length && S.c.aval.size) { const D = avDivergencias(); h += h2('Notas dos avaliadores') + `<p>${avls().length} avaliadores; GUT consolidado pela ${avMetodo() === 'media' ? 'média' : 'mediana'} das notas.${D.length ? ` ${D.length} ${D.length > 1 ? 'necessidades têm' : 'necessidade tem'} divergência de ${avDiv()} pontos ou mais entre avaliadores, para discussão:` : ' Não há divergências relevantes entre avaliadores.'}</p>` + (D.length ? tbl(['Código', 'Necessidade', 'Critérios divergentes'], D.map(x => [x.n.codigo, x.n.titulo || '', x.a.div.map(k => ({g: 'Gravidade', u: 'Urgência', t: 'Tendência'})[k] + ` (${x.a['d' + k]})`).join(', ')])) : ''); }
    if (L.length) h += h2('Cenários de capacidade') + cenTab();
  }
  if (tp === 'tec' || tp === 'g3') {
    const at = atender(), M = metas(), AC = acoes(), B = planBud(), t = S.d.tec || {};
    h += h2('Síntese da minuta') + tbl(['Item', 'Quantidade'], [['Necessidades a atender', at.length], ['Metas', M.length], ['Ações', AC.length], ['Riscos registrados', S.c.risco.size], ['Ações de capacitação', capAtivas().length], ['Indicadores de TI', inds().length]]) + '<p><b>Orçamento planejado</b></p>' + tbl(['Exercício', 'Custeio', 'Investimento', 'Total'], B.map(b => [b.y, brl(b.c), brl(b.i), brl(b.c + b.i)]));
    if (M.length) h += h2('Metas do plano') + tbl(['Código', 'Meta', 'Indicador', 'Valor-alvo', 'Prazo'], M.map(m => [m.codigo, m.descricao || '', [m.ind && S.c.ind.has(m.ind) ? S.c.ind.get(m.ind).codigo : '', m.indicador || ''].filter(Boolean).join(' · '), m.alvo || '', dt(m.prazo)]));
    if (inds().length) h += h2(`Indicadores de TI do ${petiNome()}`) + indTab();
    if (S.c.coment.size) { const L = coments(), na = L.filter(x => x.status === 'naoacatada'), ab = L.filter(x => !x.status || x.status === 'aberta'); h += h2('Contribuições à minuta') + `<p>Foram recebidas ${L.length} ${L.length === 1 ? 'contribuição' : 'contribuições'}: ${Object.keys(COM_ST).map(k => [COM_ST[k], L.filter(x => (x.status || 'aberta') === k).length]).filter(x => x[1]).map(x => `${x[1]} ${x[0].toLowerCase()}`).join(', ')}. A matriz de tratamento completa acompanha este dossiê.</p>` + (na.length ? '<p><b>Contribuições não acatadas</b></p>' + tbl(['Seção', 'Origem', 'Contribuição', 'Justificativa'], na.map(x => [secNome(x.secao), x.autor || '', x.texto || '', x.resposta || ''])) : '') + (ab.length ? `<p>${ab.length} ${ab.length > 1 ? 'contribuições ainda estão' : 'contribuição ainda está'} em análise.</p>` : ''); }
    if (tp === 'g3' && p.tecnica) h += h2(`Manifestação técnica do ${p.tecnicaSigla || p.tecnica}`) + (t.data ? `<p>${esc(TEC_RES[t.resultado] || '')} em ${esc(dt(t.data))}${t.doc ? ` (${esc(p.proc)} ${esc(t.doc)})` : ''}.</p>${t.obs ? para(t.obs) : ''}` : '<p><i>Ainda não registrada.</i></p>');
  }
  if (ch.length) h += h2('Verificador de conformidade') + verifTab(ch);
  const anx = {g1: ['Plano de Trabalho (DOCX)'], ck2: ['Relatório consolidado do levantamento', `Relatório de avaliação do ${p.sigla} anterior`], g2: ['Relatório consolidado do levantamento', `Relatório de avaliação do ${p.sigla} anterior`], tec: [`Minuta do ${cs} (DOCX)`, 'Matriz de tratamento das contribuições', 'Plano de capacitação', `Indicadores de TI do ${petiNome()}`], g3: [`Minuta do ${cs} (DOCX)`, `Minuta da portaria de aprovação do ${cs}`, `Manifestação técnica do ${p.tecnicaSigla || p.tecnica || 'instância técnica'}`, `Indicadores de TI do ${petiNome()}`]}[tp];
  if (anx) h += h2('Documentos de apoio') + '<ul>' + anx.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
  return h;
}
function pautaHTML(r) {
  const p = P(), c = cfg(), i = reuInst(r), PM = membrosL(r.part), CV = membrosL(r.conv);
  return `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><p class="c">${esc(i.nome)}${i.sig !== i.nome ? ` (${esc(i.sig)})` : ''}</p><h1>Pauta${r.numero ? ' da ' + esc(r.numero) : ' da reunião'}</h1><p><b>Assunto:</b> ${esc(REU_T[r.tipo] || '')}</p><p><b>Data:</b> ${esc(r.data ? dataExt(r.data) : 'a definir')}${r.hora ? ' · <b>Horário:</b> ' + esc(r.hora) : ''}${r.local ? ' · <b>Local:</b> ' + esc(r.local) : ''}</p><h2>Itens de pauta</h2><ol>${membrosL(r.pauta).map(x => `<li>${esc(x)}</li>`).join('')}</ol>${PM.length ? '<h2>Membros</h2><ul>' + PM.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : ''}${CV.length ? '<h2>Convidados</h2><ul>' + CV.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : ''}<h2>Documentos de apoio</h2><p>Dossiê da reunião, encaminhado com esta pauta.</p>`;
}
function ataHTML(r) {
  const c = cfg(), i = reuInst(r), PM = membrosL(r.part), CV = membrosL(r.conv), E = membrosL(r.enc), nm = x => x.split(/\s+[–—-]\s+/)[0];
  let h = `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><p class="c">${esc(i.nome)}</p><h1>Ata da ${esc(r.numero || '[identificação da reunião]')}</h1>`;
  h += `<p>Em ${esc(dataExt(r.data))}${r.hora ? `, às ${esc(r.hora)}` : ''}${r.local ? `, por meio de ${esc(r.local)}`.replace('por meio de sala', 'na sala') : ''}, reuniu-se o ${esc(i.nome)}${i.sig !== i.nome ? ` (${esc(i.sig)})` : ''}, com a presença dos membros relacionados ao final${CV.length ? ' e dos convidados ' + esc(CV.map(nm).join(', ')) : ''}, para tratar da seguinte pauta:</p><ol>${membrosL(r.pauta).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  h += '<h2>Registro da reunião</h2>' + membrosL(r.pauta).map((x, j) => `<p><b>Item ${j + 1}.</b> [Registrar a apresentação e as manifestações sobre: ${esc(x)}.]</p>`).join('');
  h += '<h2>Deliberações</h2>' + (r.dec && r.dec !== 'sem' ? `<p>${i.t ? 'O colegiado manifestou-se' : 'O colegiado deliberou'}: ${esc(REU_DEC[r.dec])}${r.ress ? `, com as seguintes ressalvas: ${esc(r.ress)}` : ''}.</p>` : '<p>[Registrar as deliberações.]</p>') + (E.length ? '<p><b>Encaminhamentos:</b></p><ol>' + E.map(x => `<li>${esc(x)}</li>`).join('') + '</ol>' : '');
  h += `<p>Nada mais havendo a tratar, a reunião foi encerrada, e eu, [nome], lavrei a presente ata, que vai assinada pelos presentes.</p><h2>Presentes</h2>` + (PM.length ? PM.map(x => `<p class="assn"><b>${esc(nm(x).toUpperCase())}</b></p><p class="ass">${esc(x.split(/\s+[–—-]\s+/).slice(1).join(' – '))}</p>`).join('') : '<p>[Relacionar os presentes.]</p>');
  return h;
}
function delibHTML(r) {
  const p = P(), c = cfg(), i = reuInst(r), cs = cicloS(), tp = r.tipo, ano = String(r.data || today()).slice(0, 4), PM = membrosL(r.part), ch = verifDe(tp), I = inds(), ys = anos();
  const art = (n, t) => `<p class="art"><b>${artN(n)}</b> ${t}</p>`;
  if (i.t) {
    const bl = ch.filter(x => x.sev === 'b' && x.n), al = ch.filter(x => x.sev === 'a' && x.n), ok = ch.filter(x => !x.n).length, res = r.dec === 'devolvido' ? 'desfavoravel' : r.dec === 'aprovado_ressalvas' ? 'ressalvas' : bl.length ? 'ressalvas' : 'favoravel', ass = r.relator || nmFirst(PM);
    let h = `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><p class="c">${esc(i.nome)}</p><h1>Manifestação Técnica ${esc(i.sig)} nº ${esc(r.numDelib || '__/' + ano)}</h1><p><b>Assunto:</b> ${esc(tp === 'ck2' ? `Inventário consolidado de necessidades do ${cs}` : `Minuta do ${cs}`)}</p>${r.relator ? `<p><b>Relator:</b> ${esc(r.relator)}</p>` : ''}`;
    h += `<h2>1. Relatório</h2><p>Trata-se de ${tp === 'ck2' ? `exame do inventário consolidado de necessidades e da proposta de priorização do ${esc(cs)}, apresentados pela Equipe de Elaboração antes do encerramento do Diagnóstico` : `manifestação técnica prévia sobre a minuta do ${esc(cs)}, encaminhada pela Equipe de Elaboração antes da apreciação pelo ${esc(p.comiteSigla || p.comite)}`}.</p>`;
    h += `<h2>2. Análise</h2><p>A verificação de conformidade registrou ${ok} ${ok === 1 ? 'item atendido' : 'itens atendidos'}, ${al.length} ${al.length === 1 ? 'alerta' : 'alertas'} e ${bl.length} ${bl.length === 1 ? 'pendência bloqueante' : 'pendências bloqueantes'}.</p>` + ([...bl, ...al].length ? tbl(['Código', 'Verificação', 'Situação', 'Pendências'], [...bl, ...al].map(x => [x.c, x.t, x.sev === 'b' ? 'Bloqueante' : 'Alerta', x.n])) : '') + '<p>[Registrar a análise técnica de mérito.]</p>';
    h += `<h2>3. Conclusão</h2><p>${res === 'desfavoravel' ? `O ${esc(i.sig)} manifesta-se desfavoravelmente e devolve a matéria à Equipe de Elaboração${r.ress ? ', pelos seguintes motivos: ' + esc(r.ress) : ''}.` : `O ${esc(i.sig)} manifesta-se favoravelmente${res === 'ressalvas' ? ', com ressalvas,' : ''} ${tp === 'ck2' ? 'ao prosseguimento da priorização' : `ao encaminhamento da minuta ao ${esc(p.comiteSigla || p.comite)}`}${r.ress ? '. Ressalvas: ' + esc(r.ress) : ''}.`}</p>${membrosL(r.enc).length ? '<p>Recomendações:</p><ol>' + membrosL(r.enc).map(x => `<li>${esc(x)}</li>`).join('') + '</ol>' : ''}<p>${esc(p.cidade || '')}${p.cidade ? ', ' : ''}${esc(dataExt(r.data || today()))}.</p><p class="assn"><b>${esc(String(ass || '[NOME]').toUpperCase())}</b></p><p class="ass">${r.relator ? 'Relator' : 'Coordenação'} · ${esc(i.sig)}</p>`;
    return h;
  }
  const objeto = {g1: `o Plano de Trabalho para elaboração do ${cs}`, g2: `o inventário consolidado de necessidades de tecnologia da informação e comunicação do ${cs}, com ${ativas().length} necessidades`, g3: `a minuta do ${cs}`, acomp: `o relatório de acompanhamento da execução do ${cs}`}[tp] || '[objeto]';
  const pres = PM.find(x => /presidente/i.test(x)) || PM[0] || '';
  let n = 0, h = `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><p class="c">${esc(i.nome)}</p><h1>Deliberação ${esc(i.sig)} nº ${esc(r.numDelib || '__/' + ano)}</h1><p class="ementa">${esc(r.dec === 'devolvido' ? `Devolve à Equipe de Elaboração ${objeto}.` : `Aprova ${objeto}${r.dec === 'aprovado_ressalvas' ? ', com ressalvas,' : ''}${tp === 'g3' ? ` e ${tp === 'g3' ? 'a' : 'o'} encaminha ${p.autoridadeArt === 'A' ? 'à' : 'ao'} ${p.autoridade}` : ''}.`)}</p>`;
  h += `<p>O ${esc(String(i.nome).toUpperCase())}, no uso de suas atribuições, reunido em ${esc(dataExt(r.data))}${tp === 'g3' && p.tecnica ? `, considerando a manifestação técnica do ${esc(p.tecnicaSigla || p.tecnica)}` : ''}, DELIBERA:</p>`;
  if (r.dec === 'devolvido') h += art(++n, `Devolver à Equipe de Elaboração ${esc(objeto)}${r.ress ? ', para que sejam observados os seguintes pontos: ' + esc(r.ress) : ''}.`);
  else {
    h += art(++n, `Aprovar ${esc(objeto)}${r.dec === 'aprovado_ressalvas' && r.ress ? ', com as seguintes ressalvas: ' + esc(r.ress) : ''}.`);
    if (tp === 'g3') { if (I.length) h += art(++n, `Fixar as metas dos indicadores de tecnologia da informação do ${esc(petiNome())} para ${esc(eList(ys))}, na forma do Anexo.`); h += art(++n, `Encaminhar a proposta ${p.autoridadeArt === 'A' ? 'à' : 'ao'} ${esc(p.autoridade)}, para aprovação e publicação por ${esc(p.ato)}.`); }
  }
  for (const x of membrosL(r.enc)) h += art(++n, esc(x.replace(/\.?$/, '.')));
  h += art(++n, 'Esta deliberação entra em vigor na data de sua assinatura.') + `<p>${esc(p.cidade || '')}${p.cidade ? ', ' : ''}${esc(dataExt(r.data || today()))}.</p><p class="assn"><b>${esc(String(nmFirst([pres]) || '[NOME]').toUpperCase())}</b></p><p class="ass">Presidente do ${esc(i.sig)}</p>`;
  if (tp === 'g3' && I.length && r.dec !== 'devolvido') h += `<hr><h2>Anexo – Metas dos indicadores de TI</h2>` + indTab();
  return h;
}
const nmFirst = L => String((L || [])[0] || '').split(/\s+[–—-]\s+/)[0];
const REU_DOC = {pauta: ['Pauta', pautaHTML], dossie: ['Dossiê', reuDossieHTML], ata: ['Minuta de ata', ataHTML], delib: ['Minuta de deliberação', delibHTML]};
function cobLinhas() { const hj = today(); return all('camp').filter(c => c.unidade).sort((a, b) => String(a.unidade).localeCompare(String(b.unidade), 'pt-BR', {numeric: true})).map(c => { const pz = campPrazo(c), x = cobProx(c), st = campSt(c), dr = pz && !['resp', 'val', 'disp'].includes(st[2]) ? dDif(hj, pz) : ''; return [c.unidade, st[1], c.enviado ? dt(c.enviado) : '', pz ? dt(pz) : '', dr === '' ? '' : dr < 0 ? `${-dr} de atraso` : `${dr} restantes`, (c.lembretes || []).map(h => `${dt(h.em)} ${(COB_ET[h.e] || '').replace(/ \(.*\)/, '')}`).join('; '), x ? `${COB_ET[x.e]}${x.hoje ? ' (hoje)' : ' (' + dt(x.em) + ')'}` : '']; }); }
const COB_H = ['Unidade', 'Situação', 'Envio', 'Prazo', 'Dias', 'Contatos feitos', 'Próxima etapa'];
const procNum = () => { const pm = S.d.pubmin || {}; if (pm.processo) return pm.processo; const m = String((S.d.pt || {}).atoEquipe || '').match(/(?:PGEA|SEI|processo)\s*(?:n[ºo°]\s*)?([\d.\/-]{8,})/i); return m ? m[1] : ''; };
function pmConsPad() {
  const p = P(), c = cfg(), pt = S.d.pt || {}, pe = S.d.peti || {}, t = S.d.tec || {}, g3 = S.d.g3 || {}, cs = cicloS(), L = [];
  const rg = reuns().find(r => r.tipo === 'g3' && (r.numDelib || r.data)), rt = reuns().find(r => r.tipo === 'tec' && (r.numDelib || r.data));
  if (ehMPT()) L.push('a Resolução CNMP nº 171/2017, que institui a Política Nacional de Tecnologia da Informação do Ministério Público');
  if (c.decreto) L.push('o Decreto nº 12.198/2024, que institui a Estratégia Federal de Governo Digital');
  if (pe.nome) L.push(`o ${pe.nome}${pe.ato ? `, aprovado pela ${pe.ato}` : ''}`);
  if (pt.atoEquipe) L.push(`a ${String(pt.atoEquipe).replace(/\s*\([^)]*\)\s*$/, '')}, que designou a Equipe de Elaboração do ${cs}`);
  if (p.tecnica) L.push(`a manifestação técnica do ${p.tecnicaSigla || p.tecnica}${rt && rt.numDelib ? ` nº ${rt.numDelib}` : ''}${t.data ? `, de ${dataExt(t.data)}` : rt && rt.data ? `, de ${dataExt(rt.data)}` : ', de [data]'}`);
  L.push(`a Deliberação ${p.comiteSigla || p.comite} nº ${rg && rg.numDelib ? rg.numDelib : '[número]'}, de ${g3.data ? dataExt(g3.data) : rg && rg.data ? dataExt(rg.data) : '[data]'}, que aprovou a proposta do ${cs}`);
  if (procNum()) L.push(`o que consta do ${p.proc} nº ${procNum()}`);
  return L;
}
function pmHTML(comAnexo) {
  const p = P(), c = cfg(), pm = pubmin(), pb = S.d.pub || {}, cs = cicloS(), I = inds(), ys = anos(), ac = acomp();
  const D = pm.assNome ? {nome: pm.assNome, cargo: pm.assCargo || p.autoridade, art: pm.assArt === 'A' ? 'A' : 'O'} : {nome: p.autoridadeNome, cargo: p.autoridade, art: p.autoridadeArt === 'A' ? 'A' : 'O'};
  const ue = pm.unidade || p.unidadeEmissora || 'unidade de tecnologia da informação', com = p.comiteSigla ? `${p.comite} – ${p.comiteSigla}` : p.comite, cons = String(pm.consid ?? pmConsPad().join('\n')).split(/\n+/).map(x => x.trim()).filter(Boolean);
  const anI = comAnexo && pm.anexo, anII = comAnexo && pm.anexoInd && I.length;
  let a = 0; const art = t => `<p class="art"><b>${artN(++a)}</b> ${t}</p>`, par = t => `<p class="art">${t}</p>`;
  const tit = pm.ato || `${String(p.ato || 'Portaria').toUpperCase()} Nº ${pb.numero || '[NÚMERO]'}, DE ${pb.data ? dataExt(pb.data).toUpperCase() : '[DATA]'}`;
  let h = `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><p class="c"><b>${esc(tit)}</b></p><p class="ementa">${esc(pm.ementa || `Aprova o ${p.nome} – ${cs} do ${c.orgao || 'órgão'}.`)}</p>`;
  h += par(`${esc((D.art + ' ' + D.cargo).toUpperCase())}, ${esc(pm.fund || 'no uso de suas atribuições legais e regulamentares')},`);
  h += cons.map(x => par(esc(/^considerando/i.test(x) ? x : 'CONSIDERANDO ' + x).replace(/[;,.]?$/, ';'))).join('') + par('RESOLVE:');
  h += art(`Aprovar o ${esc(p.nome)} – ${esc(cs)} do ${esc(c.orgao || 'órgão')}${anI ? ', na forma do Anexo I' : ''}.`);
  h += art(`O ${esc(cs)} vigorará de ${esc(dataExt(c.inicio))} a ${esc(dataExt(c.fim))}.`);
  h += art(`Compete à ${esc(ue)} coordenar a execução das ações do ${esc(p.sigla)}, e ao ${esc(com)} acompanhar sua execução, com base em relatórios ${esc(({2: 'bimestrais', 3: 'trimestrais', 4: 'quadrimestrais', 6: 'semestrais'})[ac.per] || 'periódicos')}${I.length ? ` e na medição dos indicadores de tecnologia da informação do ${esc(petiNome())}` : ''}.`);
  if (anII) h += art(`As metas dos indicadores de tecnologia da informação do ${esc(petiNome())} para ${esc(eList(ys))} são as constantes do Anexo II.`);
  h += art(esc(pm.revisao || `O ${p.sigla} poderá ser revisto anualmente ou sempre que necessário, por proposta da ${ue}${p.tecnica ? `, ouvido o ${p.tecnicaSigla || p.tecnica},` : ','} mediante deliberação do ${p.comiteSigla || p.comite}.`));
  h += art(`A ${esc(ue)} dará publicidade ao ${esc(p.sigla)} ${esc(pm.divulgacao || 'na intranet e no portal institucional')}.`);
  if (pm.revoga) h += art(`Fica revogada ${esc(String(pm.revoga).replace(/^fica revogad[ao]\s*/i, ''))}.`);
  h += art('Esta Portaria entra em vigor na data de sua publicação.');
  h += `<p class="vz"></p><p class="assn"><b>${esc(String(D.nome || '[NOME DO DIRIGENTE MÁXIMO]').toUpperCase())}</b></p><p class="ass">${esc(D.cargo)}</p>`;
  if (anI) h += `<hr><h1>Anexo I – ${esc(p.nome)} – ${esc(cs)}</h1>` + minutaBody().replace(/^<header>[\s\S]*?<\/header>/, '');
  if (anII) h += `<hr><h1>Anexo II – Metas dos indicadores de tecnologia da informação</h1>` + indTab();
  return h;
}
const PX = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', AZ = '0C326F', AZ2 = '1351B4', CINZA = '6B7280', TXT = '1F2937', CLARO = 'EEF3FB', LINHA = 'D0D7E2';
const EMU = x => Math.round(x * 914400);
const brlK = v => { v = +v || 0; return v >= 1e6 ? 'R$ ' + (v / 1e6).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + ' mi' : v >= 1e3 ? 'R$ ' + Math.round(v / 1e3).toLocaleString('pt-BR') + ' mil' : brl(v); };
// primitivas em polegadas (slide de 13,333 x 7,5)
const T = (t, o = {}) => ({t: String(t ?? ''), sz: 16, c: TXT, ...o});
function slBase(titulo, sub) {
  const c = cfg(), P0 = [{k: 'box', x: 0, y: 0, w: 13.333, h: 0.12, fill: AZ2}, {k: 'box', x: 0.6, y: 0.35, w: 12.1, h: 0.75, paras: [T(titulo, {sz: 26, b: 1, c: AZ})], anchor: 'b'}];
  if (sub) P0.push({k: 'box', x: 0.6, y: 1.08, w: 12.1, h: 0.45, paras: [T(sub, {sz: 14, c: CINZA})]});
  P0.push({k: 'box', x: 0.6, y: 7.0, w: 10, h: 0.3, paras: [T(`${c.orgao || ''} · ${cicloS()}`, {sz: 10, c: CINZA})]});
  return P0;
}
const Y0 = 1.65;
function kpisP(y, items) { const n = items.length, g = 0.25, w = (12.133 - g * (n - 1)) / n; return items.map((it, i) => ({k: 'box', x: 0.6 + i * (w + g), y, w, h: 1.3, fill: CLARO, geom: 'roundRect', anchor: 'ctr', paras: [T(it.v, {sz: 28, b: 1, c: AZ, al: 'ctr'}), T(it.l, {sz: 12, c: '374151', al: 'ctr'})]})); }
function bulletsP(x, y, w, lines, sz = 16) { return {k: 'box', x, y, w, h: Math.max(0.5, lines.length * sz * 0.03), paras: lines.map(l => T(l, {sz, bu: 1}))}; }
function tblP(x, y, w, head, rows, ws, max) { const lim = max || Math.floor((6.8 - y) / 0.4) - 1, R = rows.slice(0, lim), tw = ws.reduce((a, b) => a + b, 0), out = [{k: 'tbl', x, y, w, cols: ws.map(v => w * v / tw), rows: [head, ...R]}]; if (rows.length > lim) out.push({k: 'box', x, y: Math.min(6.65, y + 0.4 * (R.length + 1) + 0.05), w, h: 0.3, paras: [T(`e mais ${rows.length - lim} itens`, {sz: 11, c: CINZA})]}); return out; }
function barsP(x, y, w, items, fmt = v => num(v)) { const mx = Math.max(1, ...items.map(i => +i.v || 0)), lw = 3.4, bw = w - lw - 1.6; const out = []; items.forEach((it, i) => { const yy = y + i * 0.46, ww = Math.max(0.04, bw * (+it.v || 0) / mx); out.push({k: 'box', x, y: yy, w: lw - 0.15, h: 0.38, anchor: 'ctr', paras: [T(it.l, {sz: 12, al: 'r', c: '374151'})]}, {k: 'box', x: x + lw, y: yy + 0.05, w: ww, h: 0.28, fill: it.cor || AZ2}, {k: 'box', x: x + lw + ww + 0.1, y: yy, w: 1.5, h: 0.38, anchor: 'ctr', paras: [T(fmt(it.v), {sz: 12, b: 1, c: AZ})]}); }); return out; }
function flowP(y, labels) { const n = labels.length, aw = 0.45, g = 0.15, w = (12.133 - n * (aw + 2 * g) + aw + 2 * g) / n, out = []; labels.forEach((l, i) => { const x = 0.6 + i * (w + aw + 2 * g); out.push({k: 'box', x, y, w, h: 1.1, fill: i === n - 1 ? AZ : CLARO, geom: 'roundRect', anchor: 'ctr', paras: [T(l[0], {sz: 15, b: 1, al: 'ctr', c: i === n - 1 ? 'FFFFFF' : AZ}), ...(l[1] ? [T(l[1], {sz: 11, al: 'ctr', c: i === n - 1 ? 'E5ECF8' : '374151'})] : [])]}); if (i < n - 1) out.push({k: 'box', x: x + w + g, y: y + 0.38, w: aw, h: 0.34, fill: '9FB3D9', geom: 'rightArrow'}); }); return out; }
// Gantt em formas: rótulos à esquerda, meses da vigência no topo, barras do início ao término e linha de hoje
function ganttP(rows, M, y0) {
  const x0 = 0.6, lw = 3.7, gx = x0 + lw, gw = 12.733 - gx, mw = gw / M.length, rh = 0.4, yb = y0 + 0.6, out = [];
  const pos = d => { const ym = d.slice(0, 7), i = M.indexOf(ym); if (i < 0) return ym < M[0] ? gx : gx + gw; const [y, m] = ym.split('-').map(Number); return gx + mw * (i + (+d.slice(8, 10) - 1) / new Date(y, m, 0).getDate()); };
  [...new Set(M.map(m => m.slice(0, 4)))].forEach((y, k) => { const i = M.findIndex(m => m.startsWith(y)), n = M.filter(m => m.startsWith(y)).length; out.push({k: 'box', x: gx + i * mw, y: y0, w: n * mw, h: 0.3, fill: k % 2 ? CLARO : 'DCE6F5', anchor: 'ctr', paras: [T(y, {sz: 12, b: 1, c: AZ, al: 'ctr'})]}); });
  if (mw >= 0.22) M.forEach((m, i) => out.push({k: 'box', x: gx + i * mw, y: y0 + 0.3, w: mw, h: 0.26, anchor: 'ctr', paras: [T(MESES_N[+m.slice(5) - 1][0].toUpperCase(), {sz: 9, c: CINZA, al: 'ctr'})]}));
  rows.forEach((r, j) => { if (j % 2 === 0) out.push({k: 'box', x: x0, y: yb + j * rh, w: 12.133, h: rh, fill: 'F5F7FB'}); });
  M.forEach((m, i) => { if (i && +m.slice(5) % 3 === 1) out.push({k: 'box', x: gx + i * mw, y: yb, w: 0.012, h: rows.length * rh, fill: +m.slice(5) === 1 ? '9CA3AF' : LINHA}); });
  rows.forEach((r, j) => { const yy = yb + j * rh, a = pos(r.ini), b = pos(addDias(r.fim, 1));
    out.push({k: 'box', x: x0 + 0.05, y: yy, w: lw - 0.15, h: rh, anchor: 'ctr', paras: [T(r.l, {sz: 11})]}, {k: 'box', x: a, y: yy + 0.09, w: Math.max(0.06, b - a), h: rh - 0.18, fill: r.cor || AZ2}); });
  const hj = today();
  if (hj.slice(0, 7) >= M[0] && hj.slice(0, 7) <= M[M.length - 1]) { const x = pos(hj); out.push({k: 'box', x: x - 0.01, y: y0 + 0.3, w: 0.025, h: rows.length * rh + 0.3, fill: 'C0392B'}, {k: 'box', x: x - 0.5, y: yb + rows.length * rh + 0.02, w: 1, h: 0.25, paras: [T('hoje', {sz: 9, c: 'C0392B', al: 'ctr'})]}); }
  return out;
}
// uma linha por meta: do início da primeira ação ao término da última
function ganttMetas() {
  const AC = acoes();
  return metas().map(m => { const A = AC.filter(a => a.meta === m.id && a.inicio && a.fim && a.fim >= a.inicio); if (!A.length) return null; const ini = A.map(a => a.inicio).sort()[0], fim = A.map(a => a.fim).sort().slice(-1)[0], ok = A.every(a => exOf(a.id).status === 'concluida'); return {l: cut(`${m.codigo || ''} ${m.descricao || ''}`.trim(), 46), ini, fim, n: A.length, cor: ok ? '2E7D32' : AZ2}; }).filter(Boolean).sort((a, b) => a.ini.localeCompare(b.ini) || a.l.localeCompare(b.l));
}
function cronoSlides() {
  const R = ganttMetas(), M = mesesVig(), c = cfg(), C = cargaMes(), out = []; if (!R.length || !M.length) return out;
  const POR = 10, pags = Math.min(3, Math.ceil(R.length / POR)), semM = metas().length - R.length;
  const nota = [C.acima.length ? `Carga da TIC acima da capacidade em ${C.acima.length} ${C.acima.length === 1 ? 'mês' : 'meses'}: ${C.acima.slice(0, 8).map(mesCurto).join(', ')}${C.acima.length > 8 ? ' e outros' : ''}.` : Object.values(C.cap).some(Boolean) ? 'Carga mensal da TIC dentro da capacidade efetiva em toda a vigência.' : '', semM > 0 ? `${semM} ${semM === 1 ? 'meta sem ações datadas' : 'metas sem ações datadas'}.` : '', R.length > POR * pags ? `e mais ${R.length - POR * pags} metas no documento do cronograma.` : ''].filter(Boolean).join(' ');
  for (let p2 = 0; p2 < pags; p2++) {
    const L = R.slice(p2 * POR, (p2 + 1) * POR);
    out.push([...slBase(`Cronograma das metas${pags > 1 ? ` (${p2 + 1}/${pags})` : ''}`, `${R.length} metas com ações datadas · vigência de ${dt(c.inicio)} a ${dt(c.fim)}`), ...ganttP(L, M, Y0), ...(nota && p2 === pags - 1 ? [{k: 'box', x: 0.6, y: 6.55, w: 12.1, h: 0.4, paras: [T(nota, {sz: 12, c: C.acima.length ? 'B45309' : CINZA})]}] : [])]);
  }
  return out;
}
// --- Painel de acompanhamento (tela, impressão, dossiê e apresentação)
function spark(L, pol) {
  if (L.length < 2) return '';
  const v = L.map(x => x.v), mn = Math.min(...v), mx = Math.max(...v), w = 110, h = 26, sx = i => 3 + i * (w - 6) / (L.length - 1), sy = y => mx === mn ? h / 2 : h - 3 - (y - mn) * (h - 6) / (mx - mn);
  const pts = v.map((y, i) => `${sx(i).toFixed(1)},${sy(y).toFixed(1)}`).join(' '), d = v[v.length - 1] - v[v.length - 2], bom = pol === 'menor' ? d <= 0 : d >= 0;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Série: ${esc(L.map(x => x.m.valor).join(', '))}"><polyline points="${pts}" fill="none" stroke="#1e5aa8" stroke-width="1.8"/><circle cx="${sx(v.length - 1).toFixed(1)}" cy="${sy(v[v.length - 1]).toFixed(1)}" r="3" fill="${bom ? '#1d6b2c' : '#a32020'}"/></svg>`;
}
function painelHTML(doc) {
  const R = painelComite(), p = P(), mm = new Map(metas().map(m => [m.id, m])), tg = (c, t) => doc ? esc(t) : `<span class="tag ${c}">${esc(t)}</span>`;
  const T0 = (h, rows) => doc ? tbl(h, rows.map(r => r.map(x => String(x).replace(/<[^>]+>/g, '')))) : `<div class="scroll"><table><thead><tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const H = t => doc ? `<h3>${esc(t)}</h3>` : `<h2>${esc(t)}</h2>`, sec = (t, body) => doc ? H(t) + body : `<section class="card">${H(t)}${body}</section>`;
  let h = '';
  if (doc) h += `<p>Situação em ${esc(dt(today()))}${R.per ? `, período ${esc(R.per.label)}` : ''}: execução média de ${R.pct}% das ações; ${R.k.conc} de ${R.k.AC.length} ações concluídas; ${R.k.atr} ${R.k.atr === 1 ? 'atrasada' : 'atrasadas'}; ${R.criticas} no caminho crítico; ${R.risco.length} de ${R.metas.length} metas em risco${R.k.pla ? `; executados ${esc(brl(R.k.exe))} de ${esc(brl(R.k.pla))} planejados` : ''}.</p>`;
  h += sec('Metas', R.metas.length ? T0(['Meta', 'Execução', 'Ações', 'Situação', 'Pontos de atenção'], R.metas.sort((a, b) => (b.c === 'er') - (a.c === 'er') || (b.c === 'wa') - (a.c === 'wa')).map(x => [`<b>${esc(x.m.codigo)}</b> ${esc(cut(x.m.descricao || '', 70))}`, doc ? x.pct + '%' : `<div class="bar" title="${x.pct}%"><i style="width:${x.pct}%"></i></div>${x.pct}%`, `${x.conc}/${x.n}`, x.sit ? tg(MSIT_C[Object.keys(MSIT).find(k => MSIT[k] === x.sit)] || '', x.sit) : 'sem medição', x.mot.map(m => tg(m[0], m[1])).join(doc ? '; ' : ' ') || '–'])) : '<p>Sem metas.</p>');
  h += sec('Ações que pedem decisão', R.decisao.length ? (doc ? '' : '<p class="note">Atrasadas, suspensas ou no caminho crítico (um dia de atraso nelas atrasa a meta). As que pedem decisão vêm primeiro.</p>') + T0(['Ação', 'Meta', 'Responsável', 'Término previsto', 'Execução', 'Motivo'], R.decisao.map(x => [`<b>${esc(x.a.codigo)}</b> ${esc(cut(x.a.descricao || '', 60))}`, esc((mm.get(x.a.meta) || {}).codigo || ''), esc(x.a.resp || ''), esc(dt(x.a.fim)), x.pct + '%', x.mot.map(m => tg(m[0], m[1])).join(doc ? '; ' : ' ')])) : '<p>Nenhuma ação atrasada, suspensa ou no caminho crítico.</p>');
  if (R.I.length) h += sec(`Indicadores de TI do ${petiNome()}`, T0(['Indicador', 'Última apuração', 'Meta do exercício', 'Situação', 'Tendência', ...(doc ? [] : ['Série'])], R.I.map(t => [`<b>${esc(t.x.codigo || '')}</b> ${esc(cut(t.x.nome || '', 60))}`, t.ultima ? `${esc(t.ultima.m.valor)} (${esc(t.ultima.p)})` : '–', esc(t.meta || '–'), t.ultima ? tg(t.c, t.sit) : 'sem apuração', t.tend ? tg(t.tend === 'piorando' ? 'er' : t.tend === 'melhorando' ? 'ok' : '', t.tend) : '–', ...(doc ? [] : [spark(t.serie, t.x.pol)])])));
  h += sec(`Para deliberação do ${p.comiteSigla || p.comite}`, (R.revs.length ? `<p>${R.revs.length} ${R.revs.length > 1 ? 'propostas de revisão do plano aguardam' : 'proposta de revisão do plano aguarda'} deliberação:</p><ul>${R.revs.map(r => `<li>${esc(REVT[r.tipo] || '')}: ${esc(r.descricao || '')}</li>`).join('')}</ul>` : '<p>Nenhuma proposta de revisão do plano pendente.</p>') + (R.decisao.some(x => x.c === 'er') ? `<p>Ações atrasadas ou além do prazo da meta pedem uma decisão: reprogramar (por revisão do plano), reforçar a execução ou aceitar o novo prazo.</p>` : ''));
  return h;
}
function painelSlides() {
  const R = painelComite(), p = P(), mm = new Map(metas().map(m => [m.id, m])), sub = `Situação em ${dt(today())}${R.per ? ` · período ${R.per.label}` : ''}`, out = [];
  out.push([...slBase('Situação da execução', sub), ...kpisP(Y0, [{v: R.pct + '%', l: 'execução média das ações'}, {v: `${R.k.conc}/${R.k.AC.length}`, l: 'ações concluídas'}, {v: String(R.k.atr), l: 'ações atrasadas'}, {v: `${R.risco.length}/${R.metas.length}`, l: 'metas em risco'}]), ...barsP(0.6, Y0 + 1.7, 12.1, R.metas.slice(0, 9).map(x => ({l: cut(`${x.m.codigo} ${x.m.descricao || ''}`, 40), v: x.pct, cor: x.c === 'er' ? 'C0392B' : x.c === 'wa' ? 'C58B00' : AZ2})), v => v + '%')]);
  if (R.risco.length) out.push([...slBase('Metas em risco', `${R.risco.length} de ${R.metas.length} metas`), ...tblP(0.6, Y0, 12.1, ['Meta', 'Execução', 'Pontos de atenção'], R.risco.map(x => [cut(`${x.m.codigo} ${x.m.descricao || ''}`, 60), x.pct + '%', x.mot.map(m => m[1]).join('; ')]), [4, 1.1, 5])]);
  if (R.decisao.length) out.push([...slBase('Ações que pedem decisão', 'Atrasadas, suspensas ou no caminho crítico'), ...tblP(0.6, Y0, 12.1, ['Ação', 'Responsável', 'Término', 'Exec.', 'Motivo'], R.decisao.map(x => [cut(`${x.a.codigo} ${x.a.descricao || ''}`, 50), x.a.resp || '', dt(x.a.fim), x.pct + '%', x.mot.map(m => m[1]).join('; ')]), [4, 1.6, 1.3, 0.8, 3.4])]);
  if (R.I.length) out.push([...slBase('Indicadores de TI', petiNome()), ...tblP(0.6, Y0, 12.1, ['Indicador', 'Última apuração', 'Meta', 'Situação', 'Tendência'], R.I.map(t => [cut(`${t.x.codigo || ''} ${t.x.nome || ''}`, 55), t.ultima ? `${t.ultima.m.valor} (${t.ultima.p})` : '–', t.meta || '–', t.sit, t.tend || '–']), [4.4, 2, 1.4, 2, 1.4])]);
  out.push([...slBase(`Para deliberação do ${p.comiteSigla || p.comite}`), bulletsP(0.6, Y0, 12.1, [...(R.revs.length ? R.revs.slice(0, 8).map(r => `Revisão do plano (${(REVT[r.tipo] || '').toLowerCase()}): ${cut(r.descricao || '', 110)}`) : ['Nenhuma proposta de revisão do plano pendente']), ...(R.decisao.some(x => x.c === 'er') ? [`Decidir sobre ${R.decisao.filter(x => x.c === 'er').length} ações atrasadas ou além do prazo: reprogramar, reforçar a execução ou aceitar o novo prazo`] : [])], 18)]);
  return out;
}
function apresSlides(kind, reu) {
  const p = P(), c = cfg(), cs = cicloS(), k = levKpi(), A = ativas(), ant = all('ant'), L = ranking().L, at = L.filter(x => x.p.dec === 'atender'), M = metas(), AC = acoes(), I = inds(), B = planBud(), ys = anos(), kc = capCalc(), K = capAtivas(), R = all('risco').sort((a, b) => nivel(b) - nivel(a)), w = prior(), pt = S.d.pt || {};
  const ocas = reu ? `${reu.inst === 'tecnica' ? (p.tecnicaSigla || p.tecnica) : (p.comiteSigla || p.comite)}${reu.data ? ' · ' + dt(reu.data) : ''}` : `${p.comiteSigla || p.comite}`;
  const S2 = [];
  S2.push([{k: 'box', x: 0, y: 0, w: 13.333, h: 7.5, fill: AZ}, {k: 'box', x: 0, y: 5.9, w: 13.333, h: 0.08, fill: '4F7AD1'}, {k: 'box', x: 0.8, y: 0.9, w: 11.7, h: 0.5, paras: [T(String(c.orgao || '').toUpperCase(), {sz: 16, b: 1, c: 'C9D6EE'})]}, {k: 'box', x: 0.8, y: 2.1, w: 11.7, h: 1.3, anchor: 'b', paras: [T(kind === 'diag' ? `Diagnóstico do ${cs}` : kind === 'acomp' ? `Execução do ${cs}` : kind === 'rr' ? `Resultados do ${cs}` : cs, {sz: 46, b: 1, c: 'FFFFFF'})]}, {k: 'box', x: 0.8, y: 3.45, w: 11.7, h: 0.9, paras: [T(p.nome, {sz: 20, c: 'E5ECF8'})]}, {k: 'box', x: 0.8, y: 4.6, w: 11.7, h: 0.5, paras: [T(`${kind === 'acomp' ? 'Painel de acompanhamento' : kind === 'rr' ? P().rf : 'Apresentação executiva'} · ${ocas}`, {sz: 16, c: 'C9D6EE'})]}, {k: 'box', x: 0.8, y: 6.2, w: 11.7, h: 0.5, paras: [T(p.unidadeEmissora || '', {sz: 13, c: 'C9D6EE'})]}]);
  if (kind === 'acomp') return [...S2, ...painelSlides()];
  if (kind === 'rr') return [...S2, ...rrSlides()];
  const fl = [['Equipe de Elaboração', 'elabora a proposta'], ...(p.tecnica ? [[p.tecnicaSigla || p.tecnica, 'manifestação técnica']] : []), [p.comiteSigla || p.comite, 'aprecia e delibera'], [p.autoridade, 'aprova e publica']];
  S2.push([...slBase(`Como o ${p.sigla} foi elaborado`, `Guia de PDTIC do SISP${S.d.peti && S.d.peti.nome ? ` · alinhado ao ${petiNome()}` : ''}`), ...flowP(Y0 + 0.1, fl), bulletsP(0.6, Y0 + 1.6, 12.1, [...(c.inicio && c.fim ? [`Vigência: ${dt(c.inicio)} a ${dt(c.fim)}${ys.length ? ` (exercícios de ${eList(ys)})` : ''}.`] : []), ...(pt.atoEquipe ? [`Equipe de Elaboração designada pela ${String(pt.atoEquipe).replace(/\s*\([^)]*\)\s*$/, '')}.`] : []), ...(k.alvo ? [`${k.alvo} unidades consultadas; ${k.resp} responderam (${k.part}% de participação, meta de ${k.meta}%).`] : []), ...(pt.marco0 && pt.prazoGlobal ? [`Prazo de ${pt.prazoGlobal} dias corridos contados de ${dt(pt.marco0)}.`] : [])], 16)]);
  const tp = Object.entries(TIPOS).map(([t, l]) => ({l, v: A.filter(n => n.tipo === t).length})).filter(x => x.v), atd = ant.filter(x => ['atendido', 'parcial'].includes(antGrp(x))).length;
  S2.push([...slBase('Diagnóstico em números'), ...kpisP(Y0, [{v: k.alvo ? `${k.part}%` : '–', l: `participação das unidades (${k.resp} de ${k.alvo})`}, {v: num(A.length), l: 'necessidades no inventário'}, {v: ant.length ? `${pct(atd, ant.length)}%` : '–', l: `itens do ${p.sigla} anterior atendidos`}, {v: num(objs().length), l: 'objetivos estratégicos de referência'}]), ...(tp.length ? [{k: 'box', x: 0.6, y: Y0 + 1.6, w: 12, h: 0.4, paras: [T('Necessidades por tipo', {sz: 14, b: 1, c: AZ})]}, ...barsP(0.6, Y0 + 2.05, 12.1, tp)] : [])]);
  if (ant.length) { const G = ANT_GRP.map(g => ({l: g[1], v: ant.filter(x => antGrp(x) === g[0]).length})).filter(x => x.v), dec = Object.entries(ANT_DEC).filter(([v]) => v).map(([v, l]) => [l, ant.filter(x => antDec(x) === v).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    S2.push([...slBase(`Resultados do ${antNome()}`, `${ant.length} itens avaliados`), ...barsP(0.6, Y0 + 0.1, 7.2, G.map((g, i) => ({...g, cor: [AZ2, '4F7AD1', 'C58B00', '9CA3AF', 'D1D5DB'][i]}))), ...(dec.length ? [{k: 'box', x: 8.3, y: Y0 + 0.1, w: 4.4, h: 0.4, paras: [T('Encaminhamentos', {sz: 14, b: 1, c: AZ})]}, bulletsP(8.3, Y0 + 0.6, 4.4, dec.map(([l, n]) => `${l}: ${n}`), 14)] : [])]); }
  if (L.length) { const tot = (+w.wg || 0) + (+w.wa || 0) + (+w.wc || 0) + (+w.we || 0) || 1, hr = at.reduce((s3, x) => s3 + (+x.h || 0), 0);
    S2.push([...slBase('Priorização', (S.d.prior || {}).aprovado ? `Critérios aprovados${S.d.prior.apData ? ' em ' + dt(S.d.prior.apData) : ''}` : 'Critérios propostos'), ...kpisP(Y0, [{v: num(at.length), l: 'a atender no ciclo'}, {v: num(L.filter(x => x.p.dec && x.p.dec !== 'atender').length), l: 'adiadas ou não atendidas'}, {v: num(L.filter(x => !x.p.dec).length), l: 'sem decisão'}, {v: kc.hEf ? `${pct(hr, kc.hEf)}%` : '–', l: 'da capacidade da TIC comprometida'}]), {k: 'box', x: 0.6, y: Y0 + 1.6, w: 12, h: 0.4, paras: [T('Peso de cada critério', {sz: 14, b: 1, c: AZ})]}, ...barsP(0.6, Y0 + 2.05, 12.1, [['Gravidade, urgência e tendência', w.wg], ['Alinhamento estratégico', w.wa], ['Custo', w.wc], ['Esforço', w.we]].map(([l, v]) => ({l, v: Math.round(100 * (+v || 0) / tot)})), v => v + '%')]);
    if (at.length) S2.push([...slBase('O que será atendido', `${at.length} itens, em ordem de prioridade`), ...tblP(0.6, Y0, 12.13, ['Ordem', 'Código', 'Item', 'Unidade', 'Pontuação'], at.map((x, i) => [String(i + 1), x.n.codigo || '', cut(x.n.titulo || '', 90), cut(x.n.unidade || '', 40), String(Math.round(x.s))]), [0.8, 1.4, 6.2, 2.6, 1.2], 12)]); }
  if (kind !== 'diag') {
    if (M.length) S2.push([...slBase('Metas e ações', `${M.length} metas e ${AC.length} ações`), ...kpisP(Y0, [{v: num(M.length), l: 'metas'}, {v: num(AC.length), l: 'ações'}, {v: `${pct(M.filter(m => m.ind).length, M.length)}%`, l: 'das metas ligadas a indicador de TI'}, {v: num(AC.reduce((s3, a) => s3 + (+a.horas || 0), 0)) + ' h', l: 'de esforço estimado'}]), ...tblP(0.6, Y0 + 1.55, 12.13, ['Código', 'Meta', 'Indicador', 'Valor-alvo', 'Prazo'], M.map(m => [m.codigo, cut(m.descricao || '', 80), cut([m.ind && S.c.ind.has(m.ind) ? S.c.ind.get(m.ind).codigo : '', m.indicador || ''].filter(Boolean).join(' · '), 50), cut(m.alvo || '', 20), dt(m.prazo)]), [1.1, 5.6, 3.2, 1.3, 1.2], 9)]);
    S2.push(...cronoSlides());
    if (I.length) S2.push([...slBase(`Indicadores de TI do ${petiNome()}`, I.every(x => x.mst === 'aprovada') ? 'Metas aprovadas' : `Metas para deliberação do ${p.comiteSigla || p.comite}`), ...tblP(0.6, Y0, 12.13, ['Código', 'Indicador', 'Linha de base', ...ys.map(y => 'Meta ' + y)], I.map(x => [x.codigo, cut(x.nome || '', 70), indBase(x) || '–', ...ys.map(y => x['m_' + y] || 'a definir')]), [1.1, 6, 1.7, ...ys.map(() => 1.4)], 11)]);
    const tot = B.reduce((s3, b) => s3 + b.c + b.i, 0);
    if (tot) S2.push([...slBase('Orçamento planejado', `${brl(tot)} na vigência`), ...kpisP(Y0, [{v: brlK(tot), l: 'total na vigência'}, {v: brlK(B.reduce((s3, b) => s3 + b.c, 0)), l: 'custeio'}, {v: brlK(B.reduce((s3, b) => s3 + b.i, 0)), l: 'investimento'}, {v: brlK(K.reduce((s3, x) => s3 + capTot(x), 0)), l: 'capacitação (incluída)'}]), {k: 'box', x: 0.6, y: Y0 + 1.6, w: 12, h: 0.4, paras: [T('Por exercício', {sz: 14, b: 1, c: AZ})]}, ...barsP(0.6, Y0 + 2.05, 12.1, B.map(b => ({l: String(b.y), v: b.c + b.i})), brlK)]);
    const hr = AC.reduce((s3, a) => s3 + (+a.horas || 0), 0);
    if (kc.hEf || K.length) S2.push([...slBase('Pessoas e capacitação'), ...kpisP(Y0, [{v: kc.hEf ? num(kc.hEf) + ' h' : '–', l: 'capacidade efetiva da TIC na vigência'}, {v: num(hr) + ' h', l: 'exigidas pelas ações'}, {v: num(K.length), l: 'ações de capacitação'}, {v: num(K.reduce((s3, x) => s3 + (+x.vagas || 0), 0)), l: 'vagas de capacitação'}]), ...(comps().length ? tblP(0.6, Y0 + 1.6, 12.13, ['Competência a desenvolver', 'Área', 'Lacuna', 'Prioridade', 'Ações'], comps().map(x => [cut(x.competencia || '', 70), cut(x.area || '', 30), String(lacuna(x)), PRIO[x.prio] || '', compCaps(x.id).map(y => y.codigo).join(', ')]), [5.2, 2.6, 1, 1.4, 1.9], 8) : [])]);
    if (R.length) S2.push([...slBase('Principais riscos', `${R.length} riscos registrados`), ...tblP(0.6, Y0, 12.13, ['Risco', 'Nível', 'Resposta', 'Responsável'], R.map(r => [cut(r.descricao || '', 110), String(nivel(r)), RESP[r.resposta] || '', cut(r.resp || '', 30)]), [7.3, 1, 1.6, 2.2], 8)]);
  }
  const prop = kind === 'diag' ? [`Validar o inventário consolidado de necessidades do ${cs}${A.length ? ` (${A.length} necessidades)` : ''}.`, 'Aprovar os critérios e a proposta de priorização.', 'Autorizar a Equipe a seguir para o planejamento (metas, ações, orçamento, pessoas e riscos).'] : [`Aprovar a minuta do ${cs}.`, ...(I.length ? [`Fixar as metas dos indicadores de TI do ${petiNome()} para ${eList(ys)}.`] : []), `Encaminhar a proposta ${p.autoridadeArt === 'A' ? 'à' : 'ao'} ${p.autoridade} para aprovação e publicação por ${p.ato}.`, `Acompanhar a execução com relatórios ${({2: 'bimestrais', 3: 'trimestrais', 4: 'quadrimestrais', 6: 'semestrais'})[acomp().per] || 'periódicos'} ao ${p.comiteSigla || p.comite}.`];
  S2.push([...slBase(kind === 'diag' ? 'Encaminhamentos propostos' : 'Proposta de deliberação'), bulletsP(0.6, Y0 + 0.1, 12.1, prop, 20)]);
  return S2;
}
// HTML (prévia e impressão)
function slideHTML(P0) {
  const box = o => { const st = `left:${o.x}in;top:${o.y}in;width:${o.w}in;height:${o.h}in;${o.fill ? `background:#${o.fill};` : ''}${o.geom === 'roundRect' ? 'border-radius:.12in;' : ''}${o.geom === 'rightArrow' ? 'clip-path:polygon(0 30%,60% 30%,60% 0,100% 50%,60% 100%,60% 70%,0 70%);' : ''}display:flex;flex-direction:column;justify-content:${({ctr: 'center', b: 'flex-end'})[o.anchor] || 'flex-start'};padding:${o.paras ? '.05in .1in' : '0'}`;
    return `<div class="pb" style="${st}">${(o.paras || []).map(p2 => `<p style="font-size:${p2.sz}pt;color:#${p2.c};font-weight:${p2.b ? 700 : 400};text-align:${({ctr: 'center', r: 'right'})[p2.al] || 'left'};margin:0 0 ${p2.bu ? '.12in' : '.02in'}">${p2.bu ? '• ' : ''}${esc(p2.t)}</p>`).join('')}</div>`; };
  const tb = o => `<table class="pt" style="left:${o.x}in;top:${o.y}in;width:${o.w}in">${o.rows.map((r, i) => `<tr>${r.map((v, j) => `<${i ? 'td' : 'th'} style="width:${o.cols[j]}in">${esc(v)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>`;
  return `<div class="sl">${P0.map(o => o.k === 'tbl' ? tb(o) : box(o)).join('')}</div>`;
}
const SL_CSS = '.sl{position:relative;width:13.333in;height:7.5in;overflow:hidden;background:#fff;font-family:Arial,sans-serif}.sl .pb{position:absolute;box-sizing:border-box}.sl .pt{position:absolute;border-collapse:collapse;font-size:11pt}.sl .pt th{background:#1351B4;color:#fff;text-align:left;padding:.04in .07in;border:1px solid #D0D7E2}.sl .pt td{padding:.04in .07in;border:1px solid #D0D7E2;color:#1F2937}.sl .pt tr:nth-child(odd) td{background:#F5F7FB}';
// PPTX
function slideXML(P0) {
  let id = 2; const fillX = f => f ? `<a:solidFill><a:srgbClr val="${f}"/></a:solidFill>` : '<a:noFill/>';
  const run = (t, o) => `<a:r><a:rPr lang="pt-BR" sz="${Math.round(o.sz * 100)}"${o.b ? ' b="1"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${o.c}"/></a:solidFill><a:latin typeface="Arial"/><a:cs typeface="Arial"/></a:rPr><a:t>${xe(t)}</a:t></a:r>`;
  const para = p2 => `<a:p><a:pPr algn="${({ctr: 'ctr', r: 'r'})[p2.al] || 'l'}"${p2.bu ? ' marL="285750" indent="-285750"' : ''}>${p2.bu ? '<a:spcAft><a:spcPts val="900"/></a:spcAft><a:buFont typeface="Arial"/><a:buChar char="•"/>' : '<a:buNone/>'}</a:pPr>${p2.t ? run(p2.t, p2) : ''}<a:endParaRPr lang="pt-BR" sz="${Math.round(p2.sz * 100)}"/></a:p>`;
  const sp = o => { const i = id++; return `<p:sp><p:nvSpPr><p:cNvPr id="${i}" name="Forma ${i}"/><p:cNvSpPr${o.paras ? ' txBox="1"' : ''}/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${EMU(o.x)}" y="${EMU(o.y)}"/><a:ext cx="${EMU(o.w)}" cy="${EMU(o.h)}"/></a:xfrm><a:prstGeom prst="${o.geom || 'rect'}"><a:avLst/></a:prstGeom>${fillX(o.fill)}<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="91440" tIns="45720" rIns="91440" bIns="45720" anchor="${({ctr: 'ctr', b: 'b'})[o.anchor] || 't'}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${(o.paras && o.paras.length ? o.paras : [T('', {sz: 12})]).map(para).join('')}</p:txBody></p:sp>`; };
  const ln = c2 => ['L', 'R', 'T', 'B'].map(s3 => `<a:ln${s3} w="6350"><a:solidFill><a:srgbClr val="${LINHA}"/></a:solidFill></a:ln${s3}>`).join('');
  const tb = o => { const i = id++, rh = 0.4; return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${i}" name="Tabela ${i}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${EMU(o.x)}" y="${EMU(o.y)}"/><a:ext cx="${EMU(o.w)}" cy="${EMU(rh * o.rows.length)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${o.cols.map(w2 => `<a:gridCol w="${EMU(w2)}"/>`).join('')}</a:tblGrid>${o.rows.map((r, ri) => `<a:tr h="${EMU(rh)}">${r.map(v => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p>${v ? run(v, {sz: 11, b: !ri, c: ri ? TXT : 'FFFFFF'}) : ''}<a:endParaRPr lang="pt-BR" sz="1100"/></a:p></a:txBody><a:tcPr marL="68580" marR="68580" marT="34290" marB="34290" anchor="ctr">${ln()}<a:solidFill><a:srgbClr val="${!ri ? AZ2 : ri % 2 ? 'F5F7FB' : 'FFFFFF'}"/></a:solidFill></a:tcPr></a:tc>`).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`; };
  return `${PX}<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${P0.map(o => o.k === 'tbl' ? tb(o) : sp(o)).join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}
function pptxBlob(slides, titulo) {
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.presentationml.', n = slides.length;
  const rel = (L) => `${PX}<Relationships xmlns="${PK}">${L.map(([i, t, g]) => `<Relationship Id="${i}" Type="${R}/${t}" Target="${g}"/>`).join('')}</Relationships>`;
  const files = [
    {name: '[Content_Types].xml', data: `${PX}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="${CT}presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${CT}slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${CT}slideLayout+xml"/>${slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="${CT}slide+xml"/>`).join('')}<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/presProps.xml" ContentType="${CT}presProps+xml"/><Override PartName="/ppt/viewProps.xml" ContentType="${CT}viewProps+xml"/><Override PartName="/ppt/tableStyles.xml" ContentType="${CT}tableStyles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`},
    {name: '_rels/.rels', data: `${PX}<Relationships xmlns="${PK}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${R}/extended-properties" Target="docProps/app.xml"/></Relationships>`},
    {name: 'docProps/core.xml', data: `${PX}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xe(titulo)}</dc:title><dc:creator>${xe(P().unidadeEmissora || P().sigla || '')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`},
    {name: 'docProps/app.xml', data: `${PX}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Slides>${n}</Slides></Properties>`},
    {name: 'ppt/presentation.xml', data: `${PX}<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${R}" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${10 + i}"/>`).join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`},
    {name: 'ppt/_rels/presentation.xml.rels', data: rel([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'presProps', 'presProps.xml'], ['rId3', 'viewProps', 'viewProps.xml'], ['rId4', 'theme', 'theme/theme1.xml'], ['rId5', 'tableStyles', 'tableStyles.xml'], ...slides.map((_, i) => [`rId${10 + i}`, 'slide', `slides/slide${i + 1}.xml`])])},
    {name: 'ppt/slideMasters/slideMaster1.xml', data: PPTX_TPL.master},
    {name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', data: rel([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']])},
    {name: 'ppt/slideLayouts/slideLayout1.xml', data: PPTX_TPL.layout},
    {name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', data: rel([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']])},
    {name: 'ppt/theme/theme1.xml', data: PPTX_TPL.theme},
    {name: 'ppt/presProps.xml', data: PPTX_TPL.presProps}, {name: 'ppt/viewProps.xml', data: PPTX_TPL.viewProps}, {name: 'ppt/tableStyles.xml', data: PPTX_TPL.tableStyles},
    ...slides.flatMap((P0, i) => [{name: `ppt/slides/slide${i + 1}.xml`, data: slideXML(P0)}, {name: `ppt/slides/_rels/slide${i + 1}.xml.rels`, data: rel([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']])}])
  ];
  return zipStore(files, 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
}
const apresTit = kind => kind === 'rr' ? `${P().rf} · ${cicloS()}` : kind === 'acomp' ? `Painel de acompanhamento · ${cicloS()}` : `Apresentação executiva · ${kind === 'diag' ? 'Diagnóstico do ' : ''}${cicloS()}`;

// --- Mapa de cobertura do Diagnóstico (documento próprio e seção do dossiê do checkpoint e do G2)
function cobSecHTML(completo) {
  const U = cobUnid(), O = cobObj(), k = cobKpi(), L = cobLacunas(), T = Object.keys(TIPOS), A = orgAlertas();
  let h = `<p>${k.resp} de ${k.un} unidades abrangidas responderam ao levantamento ou foram dispensadas; ${k.comN} têm necessidades registradas. ${k.objN} de ${k.obj} objetivos estratégicos têm ao menos uma necessidade associada.${k.org ? ` Há ${k.org} ${k.org > 1 ? 'alertas' : 'alerta'} de contratos ou ativos sem necessidade correspondente.` : ''}</p>`;
  h += L.length ? '<p><b>Lacunas e pontos de atenção</b></p><ul>' + L.map(([, t, it]) => `<li>${esc(t)}${it.length ? ` (${it.length}): ${esc(it.slice(0, completo ? 60 : 15).join(', '))}${it.length > (completo ? 60 : 15) ? '…' : ''}` : ''}</li>`).join('') + '</ul>' : '<p>Não foram encontradas lacunas.</p>';
  if (U.length) h += '<p><b>Unidades e necessidades</b></p>' + tbl(['Unidade', 'Levantamento', ...T.map(t => TIPOS[t].split(' ')[0]), 'Total'], U.map(x => [x.u + (x.fora ? ' (fora da abrangência)' : ''), x.st[1] || '', ...T.map(t => x.tipos[t] || ''), x.n]));
  if (completo && O.length) h += '<p><b>Objetivos estratégicos e necessidades</b></p>' + tbl(['Objetivo', 'Necessidades', 'Unidades'], O.map(x => [`${x.o.codigo || ''} ${x.o.descricao || ''}`.trim(), x.n, x.un]));
  if (completo) h += '<p><b>Origem das necessidades</b></p>' + tbl(['Origem', 'Necessidades'], cobOrig().filter(x => x[1]));
  if (A.length) h += '<p><b>Contratos e ativos com alerta</b></p>' + tbl(['Alerta', 'Item', 'Providência', 'Iniciar até', 'Necessidade'], A.map(x => [x.a.rot, x.nome, x.a.acao, dt(x.a.ate), x.nec ? S.c.nec.get(x.r.necId).codigo || 'sim' : (x.a.sev === 'in' ? '' : 'pendente')]));
  return h;
}
function cobDocHTML() {
  const cs = cicloS();
  return capaHTML('Mapa de cobertura do Diagnóstico', cs, `Situação em ${dt(today())}`, null) + `<h2>1. Cobertura</h2>` + cobSecHTML(true).replace(/<p><b>([^<]+)<\/b><\/p>/g, '<h3>$1</h3>');
}

// --- Relatório de andamento: o que está feito e o que está pendente, por fase (dados montados pela tela)
const AND_SIT = {ok: 'Concluída', pr: 'Em andamento', '': 'Não iniciada'};
const andConta = f => ({ok: f.etapas.filter(e => e.sit === 'ok').length, pr: f.etapas.filter(e => e.sit === 'pr').length, ni: f.etapas.filter(e => !e.sit).length, tot: f.etapas.length});
const andGate = g => !g ? '–' : g.aprovado ? `${g.nome} aprovado${g.data ? ' em ' + dt(g.data) : ''}` : g.pend.some(x => x.sev === 'b') ? `${g.nome}: ${g.pend.filter(x => x.sev === 'b').length} bloqueios` : `${g.nome}: pronto para o comitê`;
function andamentoHTML(d, semCapa) {
  const sit = `Situação em ${dt(d.data)} · ${d.fases.map(f => f.nome).join(', ')}`;
  let h = semCapa ? `<p><b>${esc(d.ciclo)}</b> · ${esc(sit)}</p>` : capaHTML('Relatório de andamento do PDTIC', d.ciclo, sit, null);
  h += '<h2>1. Resumo</h2><p>Etapas de cada fase pela situação registrada no sistema e, para as fases que terminam em aprovação do comitê, a situação do gate.</p>';
  h += tbl(['Fase', 'Concluídas', 'Em andamento', 'Não iniciadas', 'Gate'], d.fases.map(f => { const k = andConta(f); return [f.nome, `${k.ok} de ${k.tot}`, String(k.pr), String(k.ni), andGate(f.gate)]; })).replace('<table', '<table data-w="20,15,15,15,35"');
  const c = d.crono, nc = c ? 1 : 0;
  if (c) {
    const at = c.R.filter(r => r.k === 'at');
    h += `<h2>2. Cronograma da elaboração</h2><p>${c.ok} de ${c.tot} etapas concluídas, ${c.an} em andamento${c.su ? `, ${c.su} suspensas` : ''} e ${at.length} ${at.length === 1 ? 'atrasada' : 'atrasadas'} em relação ao cronograma aprovado. A reprogramação, quando houver, é decisão do coordenador.</p>${c.rep ? `<p>Cronograma reprogramado pelo coordenador em ${dt(String(c.rep.em).slice(0, 10))}: ${esc(c.rep.motivo)}. A coluna Previsto traz as datas reprogramadas e, entre parênteses, as do plano aprovado.</p>` : ''}`;
    h += tbl(['Etapa', 'Previsto', 'Realizado', 'Situação', 'Observação'], c.R.map(r => [r.etapa, (r.inicio ? dt(r.inicio) + (r.fim && r.fim !== r.inicio ? ' a ' + dt(r.fim) : '') : 'a definir') + (r.aprov && r.aprov.inicio ? ` (aprovado: ${dt(r.aprov.inicio)}${r.aprov.fim && r.aprov.fim !== r.aprov.inicio ? ' a ' + dt(r.aprov.fim) : ''})` : ''), r.inicioReal || r.fimReal ? (r.inicioReal ? dt(r.inicioReal) : '?') + (r.fimReal ? ' a ' + dt(r.fimReal) : '') : '–', r.sit, r.obs])).replace('<table', '<table data-w="30,17,17,14,22"');
  }
  d.fases.forEach((f, i) => {
    const k = andConta(f), n = i + 2 + nc, feitas = f.etapas.filter(e => e.sit === 'ok'), pend = f.etapas.filter(e => e.sit !== 'ok');
    h += `<h2>${n}. ${esc(f.nome)}</h2><p>${k.ok} de ${k.tot} etapas concluídas, ${k.pr} em andamento e ${k.ni} não iniciadas.</p>`;
    if (f.numeros.length) h += `<h3>${n}.1 Números da fase</h3>` + tbl(['Indicador', 'Situação'], f.numeros).replace('<table', '<table data-w="60,40"');
    h += `<h3>${n}.2 O que já foi feito</h3>` + (feitas.length ? tbl(['Etapa', 'Situação registrada'], feitas.map(e => [`${e.num} ${e.titulo}`, e.info])).replace('<table', '<table data-w="45,55"') : '<p>Nenhuma etapa concluída nesta fase.</p>');
    h += `<h3>${n}.3 O que está pendente</h3>` + (pend.length ? tbl(['Etapa', 'Situação', 'O que falta ou o que há'], pend.map(e => [`${e.num} ${e.titulo}`, AND_SIT[e.sit], e.info])).replace('<table', '<table data-w="38,18,44"') : '<p>Nenhuma etapa pendente nesta fase.</p>');
    if (f.gate) {
      const g = f.gate, B = g.pend.filter(x => x.sev === 'b'), A = g.pend.filter(x => x.sev === 'a');
      h += `<h3>${n}.4 Aprovação no gate ${esc(g.nome)}</h3>`;
      if (g.aprovado) h += `<p>Aprovado pelo comitê${g.data ? ' em ' + esc(dt(g.data)) : ''}${g.versao ? `, linha de base v${esc(String(g.versao))}` : ''}.</p>`;
      else {
        h += B.length ? `<p>${B.length} ${B.length === 1 ? 'verificação impede' : 'verificações impedem'} a aprovação:</p>` + tbl(['Verificação', 'O que falta', 'Casos'], B.map(x => [x.c, x.t, String(x.n)])).replace('<table', '<table data-w="12,76,12"') : '<p>Sem bloqueios: a fase pode ir ao comitê.</p>';
        if (A.length) h += '<p>Alertas, que não impedem a aprovação mas vão no dossiê da reunião:</p>' + tbl(['Verificação', 'Ponto de atenção', 'Casos'], A.map(x => [x.c, x.t, String(x.n)])).replace('<table', '<table data-w="12,76,12"');
      }
    }
  });
  return h;
}

// --- Notas dos avaliadores: formulário, leitura do formulário preenchido e relatório de consolidação
const AV_ESC = () => [1, 2, 3, 4, 5].map(i => [String(i), GR[i], UR[i], TE[i]]);
function avFormHTML(v) {
  const c = cfg(), A = ativas(), cs = cicloS(), nota = (n, k) => { const x = S.c.aval.get(avKey(v.id, n.id)) || {}; return notaOk(x[k]) || ''; };
  let h = `<p class="c"><b>${esc(String(c.orgao || '').toUpperCase())}</b></p><h1>Formulário de avaliação das necessidades</h1><p class="c">${esc(cs)}</p>`;
  h += `<p><b>Avaliador:</b> ${esc(v.nome || '')}${v.funcao ? ` (${esc(v.funcao)})` : ''}</p><p><b>Código do avaliador:</b> ${esc(v.id)}</p>`;
  h += `<h2>Como preencher</h2><p>Para cada necessidade, dê uma nota de 1 a 5 em Gravidade (G), Urgência (U) e Tendência (T), conforme a escala abaixo, e use a observação para justificar notas extremas ou registrar dúvidas. Preencha só as colunas G, U, T e Observação; não altere os códigos nem apague linhas. Devolva este arquivo em DOCX.</p>`;
  h += tbl(['Nota', 'Gravidade: o que acontece se não for atendida', 'Urgência: até quando precisa', 'Tendência: se nada for feito'], AV_ESC()).replace('<table', '<table data-w="8,34,29,29"');
  h += `<h2>Necessidades</h2>` + tbl(['Código', 'Necessidade', 'Unidade', 'G', 'U', 'T', 'Observação'], A.map(n => [n.codigo || '', [n.titulo, cut(n.descricao || n.problema || '', 280)].filter(Boolean).join('\n'), n.unidade || '', nota(n, 'g'), nota(n, 'u'), nota(n, 't'), (S.c.aval.get(avKey(v.id, n.id)) || {}).obs || ''])).replace('<table', '<table data-w="10,42,14,6,6,6,16"');
  return h;
}
// lê as notas do formulário preenchido: tabela com Código, G, U e T (e Observação); avaliador pelo código no texto
function avLer(T, texto) {
  const m = String(texto || '').match(/C[óo]digo do avaliador:\s*([A-Za-z0-9_.:-]+)/i), cod = new Map(ativas().map(n => [norm(n.codigo), n]));
  const nota = v => { const x = String(v || '').match(/[1-5]/); return x ? +x[0] : ''; }, itens = [];
  for (const rows of T) {
    if (rows.length < 2) continue; const H = rows[0].map(norm), ix = (...a) => H.findIndex(h => a.includes(h));
    const ic = ix('codigo', 'cod'), ig = ix('g', 'gravidade'), iu = ix('u', 'urgencia'), it = ix('t', 'tendencia'), io = ix('observacao', 'observacoes', 'obs');
    if (ic < 0 || ig < 0 || iu < 0 || it < 0) continue;
    for (const r of rows.slice(1)) { const n = cod.get(norm(r[ic])); if (!n) continue; const o = {nec: n.id, g: nota(r[ig]), u: nota(r[iu]), t: nota(r[it]), obs: io >= 0 ? String(r[io] || '').trim() : ''}; if (o.g || o.u || o.t || o.obs) itens.push(o); }
  }
  return {av: m ? m[1] : '', itens};
}
function cenTab() {
  return tbl(['Cenário', 'Horas', 'Orçamento', 'Cabem', 'Esforço', 'Custo', 'Decisões de atender em risco'], cenTodos().map(c => [c.nome, c.h + '%', c.r + '%', c.n, num(Math.round(c.hrs)) + ' h', brl(c.custo), c.risco.length ? c.risco.map(y => y.n.codigo).join(', ') : 'nenhuma']));
}
function avRelHTML() {
  const cs = cicloS(), A = ativas(), D = avDivergencias(), fmt = v => v == null ? '' : String(v).replace('.', ',');
  let h = capaHTML('Consolidação das notas dos avaliadores', cs, `Situação em ${dt(today())}`, null), k = 0; const h2 = t => `<h2>${++k}. ${esc(t)}</h2>`;
  h += h2('Método') + `<p>Cada avaliador deu notas de 1 a 5 em Gravidade, Urgência e Tendência a cada necessidade ativa do inventário. A nota consolidada de cada critério é a ${avMetodo() === 'media' ? 'média' : 'mediana'} das notas dadas, e o GUT consolidado é o produto das três. Há divergência quando, num critério, a maior e a menor nota diferem em ${avDiv()} pontos ou mais.${avUsar() ? ' O GUT consolidado substitui o GUT preliminar do inventário na pontuação da priorização.' : ' O uso das notas na pontuação está desligado; a priorização usa o GUT preliminar.'}</p>`;
  h += h2('Avaliadores') + tbl(['Avaliador', 'Função ou unidade', 'Necessidades avaliadas'], avProgresso().map(x => [x.v.nome || '', x.v.funcao || '', `${x.feitas} de ${x.total}`]));
  h += h2('Consolidação') + tbl(['Código', 'Necessidade', 'GUT preliminar', 'Notas', 'G', 'U', 'T', 'GUT consolidado'], A.map(n => { const a = gutAval(n) || {}; return [n.codigo || '', n.titulo || '', gutOf(n) || '', a.n || 0, fmt(a.g), fmt(a.u), fmt(a.t), fmt(a.gut)]; })).replace('<table', '<table data-w="9,37,12,8,6,6,6,14"');
  h += h2('Divergências para discussão') + (D.length ? tbl(['Código', 'Necessidade', 'Critério', 'Notas'], D.flatMap(x => x.a.div.map(kk => [x.n.codigo, x.n.titulo || '', ({g: 'Gravidade', u: 'Urgência', t: 'Tendência'})[kk], notasDe(x.n.id).map(y => `${(S.c.avl.get(y.av) || {}).nome || '?'}: ${notaOk(y[kk]) || '–'}`).join('; ')]))) : '<p>Não há divergências relevantes.</p>');
  const obs = A.flatMap(n => notasDe(n.id).filter(y => String(y.obs || '').trim()).map(y => [n.codigo, (S.c.avl.get(y.av) || {}).nome || '', y.obs]));
  if (obs.length) h += h2('Observações dos avaliadores') + tbl(['Código', 'Avaliador', 'Observação'], obs);
  if (ranking().L.length) h += h2('Cenários de capacidade') + cenTab();
  return h;
}

// --- Cronograma das ações e carga mensal (documento)
// tabela ação × meses de um exercício (■ = ação em andamento no mês), usada no documento do cronograma e na minuta
function cronoAnoTab(y, maxDesc) {
  const MS = mesesVig().filter(m => m.startsWith(y)), rows = [];
  for (const m of metas()) for (const a of acoes().filter(a => a.meta === m.id && a.inicio && a.fim && a.inicio <= y + '-12-31' && a.fim >= y + '-01-01')) rows.push([`${a.codigo || ''} ${cut(a.descricao || '', maxDesc)}`.trim(), ...MS.map(ms => a.inicio <= fimMes(ms) && a.fim >= ms + '-01' ? '■' : '')]);
  return rows.length ? `<p>Colunas: meses de ${y} (1 = janeiro).</p>` + tbl(['Ação', ...MS.map(ms => String(+ms.slice(5)))], rows).replace('<table', `<table data-w="${[34, ...MS.map(() => 5.5)].join(',')}"`) : '<p><i>Sem ações no exercício.</i></p>';
}
// carga trimestral da TIC frente à capacidade efetiva
function cargaTrim() {
  const C = cargaMes(), T0 = new Map();
  for (const m of C.M) { const k = `${m.slice(0, 4)}-T${Math.ceil(+m.slice(5) / 3)}`, t = T0.get(k) || {k, h: 0, cap: 0}; t.h += C.H[m]; t.cap += C.cap[m]; T0.set(k, t); }
  return [...T0.values()];
}
// seção 12 da minuta: cronograma das ações e carga da TIC
function cronoMinuta() {
  const AC = acoes(), dat = AC.filter(a => a.inicio && a.fim && a.fim >= a.inicio);
  if (!dat.length) return '';
  const anosM = [...new Set(mesesVig().map(m => m.slice(0, 4)))], T0 = cargaTrim(), cap = T0.some(t => t.cap), sem = AC.filter(a => !a.inicio || !a.fim);
  return '<h3>Cronograma das ações</h3><p>As ações são apresentadas mês a mês na vigência do plano. A carga considera as horas de cada ação distribuídas igualmente pelos dias entre o início e o término' + (cap ? ', comparadas com a capacidade efetiva da TIC (seção 11)' : '') + '.</p>'
    + anosM.map(y => `<h3>Cronograma de ${y}</h3>` + cronoAnoTab(y, 60)).join('')
    + '<h3>Carga trimestral da TIC</h3>' + tbl(['Trimestre', 'Horas das ações', ...(cap ? ['Capacidade efetiva', 'Situação'] : [])], T0.map(t => [t.k.replace('-T', ' · ') + 'º trimestre', num(Math.round(t.h)), ...(cap ? [t.cap ? num(Math.round(t.cap)) : '–', t.cap && t.h > t.cap ? 'Acima da capacidade' : 'Dentro da capacidade'] : [])]))
    + (sem.length ? `<p>Ações sem início ou término, fora do cronograma: ${esc(sem.map(a => a.codigo).join(', '))}.</p>` : '');
}
function cronoDocHTML() {
  const C = cargaMes(), M = metas(), AC = acoes(), cs = cicloS();
  let h = capaHTML('Cronograma das ações e carga da TIC', cs, `Situação em ${dt(today())}`, null), k = 0; const h2 = t => `<h2>${++k}. ${esc(t)}</h2>`;
  h += h2('Método') + '<p>As ações do plano de metas são apresentadas mês a mês na vigência do plano. A carga de cada mês soma as horas das ações, distribuídas igualmente pelos dias entre o início e o término de cada uma, e é comparada com a capacidade efetiva mensal da TIC (horas do exercício com o fator de efetividade, divididas por 12).</p>';
  const anosM = [...new Set(C.M.map(m => m.slice(0, 4)))];
  for (const y of anosM) h += h2(`Cronograma de ${y}`) + cronoAnoTab(y, 70);
  h += h2('Carga mensal da TIC') + tbl(['Mês', 'Horas das ações', 'Capacidade efetiva', 'Situação'], C.M.map(m => [mesCurto(m), num(Math.round(C.H[m])), C.cap[m] ? num(Math.round(C.cap[m])) : '–', C.cap[m] && C.H[m] > C.cap[m] ? 'Acima da capacidade' : '']));
  const sem = AC.filter(a => !a.inicio || !a.fim);
  if (sem.length) h += `<p>Ações sem início ou término, fora do cronograma: ${esc(sem.map(a => a.codigo).join(', '))}.</p>`;
  return h;
}

// --- Contribuições à minuta: leitura do DOCX revisado (comentários e alterações controladas do Word) e matriz
function docxContribuicoes(docXml, comXml) {
  const DP = new DOMParser(), cm = new Map(), tx = (el, tag) => [...el.getElementsByTagName(tag)].map(t => t.textContent).join('');
  if (comXml) for (const c of DP.parseFromString(comXml, 'application/xml').getElementsByTagName('w:comment')) cm.set(c.getAttribute('w:id'), {autor: c.getAttribute('w:author') || '', data: (c.getAttribute('w:date') || '').slice(0, 10), texto: [...c.getElementsByTagName('w:p')].map(p => tx(p, 'w:t')).filter(Boolean).join('\n')});
  const body = DP.parseFromString(docXml, 'application/xml').getElementsByTagName('w:body')[0]; if (!body) return [];
  let sec = 'geral'; const abertos = new Map(), out = [];
  for (const p of body.getElementsByTagName('w:p')) {
    const ps = p.getElementsByTagName('w:pStyle')[0], st = ps ? ps.getAttribute('w:val') || '' : '', txt = tx(p, 'w:t');
    if (/heading|t[ií]?tulo/i.test(st) || /^Heading/i.test(st)) { const k = secDoTitulo(txt); if (k) sec = k; }
    const alt = {};
    for (const n of p.getElementsByTagName('*')) {
      const tg = n.tagName;
      if (tg === 'w:commentRangeStart') abertos.set(n.getAttribute('w:id'), {sec, trecho: '', fim: false});
      else if (tg === 'w:commentRangeEnd') { const o = abertos.get(n.getAttribute('w:id')); if (o) o.fim = true; }
      else if (tg === 'w:t' || tg === 'w:delText') { for (const o of abertos.values()) if (!o.fim) o.trecho += n.textContent; }
      else if (tg === 'w:commentReference') { const id = n.getAttribute('w:id'), o = abertos.get(id) || {sec, trecho: ''}, c = cm.get(id); if (c && c.texto) out.push({tipo: 'comentario', secao: o.sec, autor: c.autor, data: c.data, texto: c.texto, trecho: cut(o.trecho.replace(/\s+/g, ' ').trim(), 400)}); abertos.delete(id); }
      else if (tg === 'w:ins' || tg === 'w:del') { const a = n.getAttribute('w:author') || '', x = alt[a] = alt[a] || {ins: '', del: '', data: (n.getAttribute('w:date') || '').slice(0, 10)}; if (tg === 'w:ins') x.ins += tx(n, 'w:t'); else x.del += tx(n, 'w:delText'); }
    }
    let orig = ''; if (Object.keys(alt).length) { const cp = p.cloneNode(true); for (const e of [...cp.getElementsByTagName('w:ins')]) e.parentNode.removeChild(e); for (const e of cp.getElementsByTagName('*')) if (e.tagName === 'w:t' || e.tagName === 'w:delText') orig += e.textContent; }
    // texto do parágrafo antes de qualquer alteração (de) e depois das alterações de cada autor (para)
    const dono = (n, tag) => { for (let e = n.parentNode; e && e !== p; e = e.parentNode) if (e.tagName === tag) return e.getAttribute('w:author') || ''; return null; };
    const depois = a => { let t = ''; for (const e of p.getElementsByTagName('*')) { if (e.tagName === 'w:t') { const o = dono(e, 'w:ins'); if (o === null || o === a) t += e.textContent; } else if (e.tagName === 'w:delText') { if (dono(e, 'w:del') !== a) t += e.textContent; } } return t.replace(/\s+/g, ' ').trim(); };
    const de = orig.replace(/\s+/g, ' ').trim();
    for (const [a, x] of Object.entries(alt)) { const i = x.ins.trim(), d = x.del.trim(); if (i || d) out.push({tipo: 'alteracao', secao: sec, autor: a, data: x.data, trecho: cut(de, 400), texto: d && i ? `Substituir “${d}” por “${i}”` : i ? `Incluir “${i}”` : `Excluir “${d}”`, de: cut(de, 8000), para: cut(depois(a), 8000)}); }
  }
  return out;
}
function comMatrizHTML() {
  const cs = cicloS(), L = coments(), cnt = k => L.filter(x => (x.status || 'aberta') === k).length;
  let h = capaHTML('Matriz de tratamento das contribuições', `Minuta do ${cs}`, `Situação em ${dt(today())}`, null), k = 0; const h2 = t => `<h2>${++k}. ${esc(t)}</h2>`;
  h += h2('Apresentação') + `<p>Esta matriz registra as contribuições recebidas à minuta do ${esc(cs)} e o tratamento dado a cada uma pela Equipe de Elaboração. Foram recebidas ${L.length} ${L.length === 1 ? 'contribuição' : 'contribuições'}${L.length ? ': ' + Object.keys(COM_ST).map(s2 => [COM_ST[s2], cnt(s2)]).filter(x => x[1]).map(x => `${x[1]} ${x[0].toLowerCase()}`).join(', ') : ''}.</p>`;
  const R = [...new Set(L.map(x => x.rodada).filter(Boolean))];
  if (R.length) h += tbl(['Rodada de revisão', 'Contribuições', 'Em análise'], R.map(r => [r, L.filter(x => x.rodada === r).length, L.filter(x => x.rodada === r && (x.status || 'aberta') === 'aberta').length]));
  let n = 0; const secs = [...new Set(L.map(x => x.secao || 'geral'))];
  h += h2('Contribuições por seção');
  for (const sc of secs) {
    const C = L.filter(x => (x.secao || 'geral') === sc);
    h += `<h3>${esc(secNome(sc))}</h3>` + tbl(['Nº', 'Origem', 'Trecho', 'Contribuição', 'Tratamento', 'Justificativa'], C.map(x => [++n, [x.autor, x.rodada, dt(x.data)].filter(Boolean).join(' · '), x.trecho || '', x.texto || '', COM_ST[x.status || 'aberta'], x.resposta || ''])).replace('<table', '<table data-w="5,15,20,26,11,23"');
  }
  return h;
}

// --- Página pública e pacote de dados abertos (publicação do PDTIC)
const LICENCAS = {'CC-BY-4.0': ['Creative Commons Atribuição 4.0 Internacional', 'https://creativecommons.org/licenses/by/4.0/deed.pt-br'], 'ODbL-1.0': ['Open Data Commons Open Database License', 'https://opendatacommons.org/licenses/odbl/1-0/'], 'CC0-1.0': ['Creative Commons CC0 1.0 (domínio público)', 'https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br']};
const PUB_CSS = `body{font:16px/1.55 Arial,Helvetica,sans-serif;color:#1b2430;margin:0;background:#fff}main{max-width:1040px;margin:0 auto;padding:24px 20px 48px}h1{font-size:30px;margin:4px 0 6px;color:#0d3b66}h2{font-size:21px;margin:34px 0 10px;color:#0d3b66;border-bottom:2px solid #e3e8ef;padding-bottom:6px}.org{font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#4a5868}.lead{color:#4a5868}.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:18px 0}.kpi{border:1px solid #e3e8ef;border-radius:10px;padding:12px 14px}.kpi b{display:block;font-size:24px;color:#0d3b66}.kpi span{color:#4a5868;font-size:14px}table{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0 4px}th,td{border-bottom:1px solid #e3e8ef;padding:7px 8px;text-align:left;vertical-align:top}th{background:#f4f6f9}.wrap{overflow-x:auto}a{color:#0b57d0}.doc{display:inline-block;margin:6px 10px 0 0;padding:10px 16px;border:1px solid #0b57d0;border-radius:8px;text-decoration:none;font-weight:700}footer{margin-top:40px;color:#4a5868;font-size:13px;border-top:1px solid #e3e8ef;padding-top:12px}@media print{.doc{border:0;padding:0}}`;
function paginaPublicaHTML() {
  const p = P(), c = cfg(), pub = S.d.pub || {}, t = transp(), cs = cicloS(), D = dadosAbertos(), M = metas(), AC = acoes(), B = planBud(), I = inds(), om = objMap();
  const lic = LICENCAS[t.licenca] || LICENCAS['CC-BY-4.0'], tot = B.reduce((s2, b) => s2 + b.c + b.i, 0), at = atender();
  const ato = pub.data ? `${pub.ato || p.ato} nº ${pub.numero || ''}, de ${dt(pub.data)}` : '';
  const T = (h, rows) => `<table><thead><tr>${h.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const objTi = objTI();
  let h = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(cs)} · ${esc(c.orgao || '')}</title><meta name="description" content="${esc(p.nome)} do ${esc(c.orgao || '')}, vigência ${esc(dt(c.inicio))} a ${esc(dt(c.fim))}.">
<style>${PUB_CSS}</style></head><body><main>`;
  h += `<p class="org">${esc(c.orgao || '')}</p><h1>${esc(p.nome)} – ${esc(cs)}</h1><p class="lead">Vigência de ${esc(dt(c.inicio))} a ${esc(dt(c.fim))}.${ato ? ` Aprovado e publicado por ${esc(ato)}${pub.autoridade ? ` (${esc(pub.autoridade)})` : ''}.` : ' Documento em elaboração.'}</p>`;
  h += `<p>${t.urlPdf ? `<a class="doc" href="${esc(t.urlPdf)}">Documento integral (PDF)</a>` : ''}${t.urlExec ? `<a class="doc" href="${esc(t.urlExec)}">Situação da execução</a>` : ''}${D.length ? `<a class="doc" href="#dados">Dados abertos</a>` : ''}</p>`;
  h += `<div class="kpis"><div class="kpi"><b>${at.length}</b><span>necessidades a atender</span></div><div class="kpi"><b>${M.length}</b><span>metas</span></div><div class="kpi"><b>${AC.length}</b><span>ações</span></div><div class="kpi"><b>${esc(brl(tot))}</b><span>orçamento planejado na vigência</span></div></div>`;
  if (t.resumo) h += `<h2>Apresentação</h2>${para(t.resumo)}`;
  if (objTi.length) h += `<h2>Objetivos de TI do ${esc(petiNome())}</h2>` + `<div class="wrap">${T(['Código', 'Objetivo'], objTi.map(o => [o.codigo || '', o.descricao || '']))}</div>`;
  if (modoI()) { const DI = D.find(d => d.id === 'iniciativas'), L = DI ? DI.linhas.filter(x => x.decisao === DEC_PRI.atender) : []; if (L.length) h += `<h2>Iniciativas a atender</h2><div class="wrap">${T(['Iniciativa', 'RGT', 'Unidade responsável', 'Necessidades'], L.map(x => [`${x.codigo} ${x.iniciativa}`.trim(), x.rgt, x.unidade_responsavel, x.necessidades]))}</div>`; }
  if (M.length) h += `<h2>Metas e ações</h2>` + M.map(m => { const A = AC.filter(a => a.meta === m.id); return `<h3>${esc(m.codigo)} – ${esc(m.descricao || '')}</h3><p>${[m.indicador && `Indicador: ${m.indicador}`, m.alvo && `Valor-alvo: ${m.alvo}`, m.prazo && `Prazo: ${dt(m.prazo)}`].filter(Boolean).map(esc).join(' · ')}</p>${A.length ? `<div class="wrap">${T(['Ação', 'Unidade responsável', 'Início', 'Término'], A.map(a => [`${a.codigo || ''} ${a.descricao || ''}`.trim(), a.resp || '', dt(a.inicio), dt(a.fim)]))}</div>` : ''}`; }).join('');
  if (I.length) h += `<h2>Indicadores de TI e metas</h2><div class="wrap">${T(['Indicador', 'Objetivo de TI', ...anos()], I.map(x => [`${x.codigo || ''} ${x.nome || ''}`.trim(), (om.get(x.obj) || {}).codigo || '', ...anos().map(y => x['m_' + y] || '')]))}</div>`;
  if (B.length) h += `<h2>Orçamento planejado</h2><div class="wrap">${T(['Exercício', 'Custeio', 'Investimento', 'Total'], B.map(b => [b.y, brl(b.c), brl(b.i), brl(b.c + b.i)]))}</div>`;
  if (D.length) h += `<h2 id="dados">Dados abertos</h2><p>Os dados deste plano estão disponíveis em formato aberto (CSV e JSON), com dicionário de dados no arquivo <a href="datapackage.json">datapackage.json</a>, sob a licença <a href="${esc(lic[1])}">${esc(lic[0])}</a>.</p><div class="wrap">${T(['Conjunto de dados', 'Descrição', 'Registros', 'Arquivos'], D.map(d => [d.nome, d.desc, d.linhas.length, '']))}</div>`;
  h += `<footer>${esc(p.unidadeEmissora || c.orgao || '')} · Página atualizada em ${esc(dt(today()))}.</footer></main></body></html>`;
  // links dos arquivos de cada conjunto
  for (const d of D) h = h.replace(`<td>${esc(d.linhas.length)}</td><td></td>`, `<td>${esc(d.linhas.length)}</td><td><a href="dados/${d.id}.csv">CSV</a> · <a href="dados/${d.id}.json">JSON</a></td>`);
  return h;
}
function datapackageJSON(D = dadosAbertos(), tema = '') {
  const c = cfg(), t = transp(), lic = LICENCAS[t.licenca] || LICENCAS['CC-BY-4.0'], cs = cicloS() + (tema ? ' ' + tema : '');
  const tipo = x => ({string: 'string', number: 'number', integer: 'integer', date: 'date'})[x] || 'string';
  return JSON.stringify({name: fnm(cs + ' ' + (c.orgao || '')), title: `${cs} – ${c.orgao || ''}`, description: `Dados abertos${tema ? ' (' + tema + ')' : ''} do ${P().nome} do ${c.orgao || ''}, vigência ${c.inicio || ''} a ${c.fim || ''}.`, created: new Date().toISOString(), publisher: P().unidadeEmissora || c.orgao || '', licenses: [{name: t.licenca || 'CC-BY-4.0', title: lic[0], path: lic[1]}],
    resources: D.map(d => ({name: d.id, title: d.nome, description: d.desc, path: `dados/${d.id}.csv`, format: 'csv', mediatype: 'text/csv', encoding: 'utf-8', schema: {fields: d.campos.map(([name, title, type, description]) => ({name, title, type: tipo(type), description}))}}))}, null, 2);
}
function leiameTXT() {
  const c = cfg(), t = transp(), lic = LICENCAS[t.licenca] || LICENCAS['CC-BY-4.0'], D = dadosAbertos();
  return [`${cicloS()} – ${c.orgao || ''}`, '', 'Conteúdo do pacote:', '- index.html: página pública do plano, para publicar no portal do órgão.', '- dados/: conjuntos de dados em CSV (RFC 4180, UTF-8, separador vírgula) e JSON.', '- datapackage.json: metadados e dicionário de dados (padrão Frictionless Data).', '', 'Conjuntos de dados:', ...D.map(d => `- ${d.id}: ${d.nome} (${d.linhas.length} registros). ${d.desc}`), '', `Licença: ${lic[0]} (${lic[1]}).`, 'Os dados não contêm informações pessoais.', `Gerado em ${dt(today())}.`, ''].join('\r\n');
}
function pacotePublicacao() {
  const D = dadosAbertos(), files = [{name: 'index.html', data: paginaPublicaHTML()}, {name: 'datapackage.json', data: datapackageJSON()}, {name: 'LEIAME.txt', data: leiameTXT()}];
  for (const d of D) { files.push({name: `dados/${d.id}.csv`, data: csvDe(d)}); files.push({name: `dados/${d.id}.json`, data: JSON.stringify(d.linhas, null, 2)}); }
  return zipStore(files, 'application/zip');
}

// ===== Página pública da execução (Acompanhamento) =====
const EXEC_CSS = '.bar{background:#e3e8ef;border-radius:6px;height:10px;margin:6px 0 2px;overflow:hidden}.bar i{display:block;height:100%;background:#1e5aa8}.st{display:inline-block;border-radius:999px;padding:1px 9px;font-size:13px;background:#eef2f7}.st.ok{background:#e3f4e6;color:#1d6b2c}.st.er{background:#fde7e7;color:#a32020}.st.wa{background:#fff4d6;color:#8a5a00}.meta{border:1px solid #e3e8ef;border-radius:10px;padding:12px 16px;margin:12px 0}.meta h3{margin:0 0 4px;font-size:17px}';
function paginaExecHTML() {
  const p = P(), c = cfg(), t = transp(), cs = cicloS(), D = execAberta(), R = execResumo(), lic = LICENCAS[t.licenca] || LICENCAS['CC-BY-4.0'], AC = acoes();
  const T = (h, rows) => `<table><thead><tr>${h.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const stc = x => ({'Concluída': 'ok', 'Atingida': 'ok', 'No rumo': 'ok', 'Atrasada': 'er', 'Crítica': 'er', 'Não atingida': 'er', 'Início atrasado': 'wa', 'Suspensa': 'wa', 'Atenção': 'wa'})[x] || '';
  const tag = x => x ? `<span class="st ${stc(x)}">${esc(x)}</span>` : '';
  const DM = D.find(d => d.id === 'execucao_metas'), DA = D.find(d => d.id === 'execucao_acoes'), ix = new Map(AC.map((a, i) => [a.id, DA.linhas[i]])), DI = D.find(d => d.id === 'apuracoes_indicadores'), DR = D.find(d => d.id === 'revisoes_plano');
  let h = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Execução do ${esc(cs)} · ${esc(c.orgao || '')}</title><meta name="description" content="Situação da execução do ${esc(p.nome)} do ${esc(c.orgao || '')} em ${esc(dt(today()))}."><style>${PUB_CSS}${EXEC_CSS}</style></head><body><main>`;
  h += `<p class="org">${esc(c.orgao || '')}</p><h1>Execução do ${esc(p.nome)} – ${esc(cs)}</h1><p class="lead">Situação em ${esc(dt(today()))}. Vigência de ${esc(dt(c.inicio))} a ${esc(dt(c.fim))}. As informações são atualizadas a cada período de acompanhamento.</p>`;
  h += `<p>${t.urlPagina ? `<a class="doc" href="${esc(t.urlPagina)}">Página do plano</a>` : ''}${t.urlPdf ? `<a class="doc" href="${esc(t.urlPdf)}">Documento integral (PDF)</a>` : ''}<a class="doc" href="#dados">Dados abertos</a></p>`;
  h += `<div class="kpis"><div class="kpi"><b>${R.conc} de ${R.n}</b><span>ações concluídas</span></div><div class="kpi"><b>${R.pct}%</b><span>execução média das ações</span></div><div class="kpi"><b>${R.atr}</b><span>ações com atraso</span></div>${t.exExecutado && R.pla ? `<div class="kpi"><b>${esc(brl(R.exe))}</b><span>executado de ${esc(brl(R.pla))} planejados</span></div>` : ''}</div>`;
  if (DM.linhas.length) h += `<h2>Metas</h2>` + metas().map((m, i) => { const L = DM.linhas[i], Aok = AC.filter(a => a.meta === m.id).map(a => ix.get(a.id)).filter(Boolean);
    return `<div class="meta"><h3>${esc(m.codigo || '')} – ${esc(m.descricao || '')}</h3><p class="lead">${[m.alvo && `Valor-alvo: ${esc(m.alvo)}`, m.prazo && `Prazo: ${esc(dt(m.prazo))}`, `${L.acoes_concluidas} de ${L.acoes} ações concluídas`].filter(Boolean).join(' · ')}${L.situacao ? ' ' + tag(L.situacao) : ''}</p><div class="bar" role="img" aria-label="Execução de ${L.execucao_percentual}%"><i style="width:${L.execucao_percentual}%"></i></div><p class="lead">${L.execucao_percentual}% executado${L.ultima_medicao ? ` · última medição: ${esc(L.ultima_medicao)} em ${esc(dt(L.data_medicao))}` : ''}</p>${Aok.length ? `<div class="wrap">${T(['Ação', 'Unidade responsável', 'Término previsto', 'Situação', 'Execução'], Aok.map(a => [`${esc(a.codigo)} ${esc(a.acao)}`, esc(a.unidade_responsavel), esc(dt(a.termino_previsto)), tag(a.situacao) + (a.alerta ? ' ' + tag(a.alerta) : ''), a.execucao_percentual + '%']))}</div>` : ''}</div>`; }).join('');
  if (DI && DI.linhas.length) h += `<h2>Indicadores de TI</h2><div class="wrap">${T(['Indicador', 'Período', 'Valor apurado', 'Meta do exercício'], DI.linhas.map(x => [`${esc(x.indicador)} ${esc(x.nome)}`, esc(x.periodo), esc(x.valor), esc(x.meta_exercicio)]))}</div>`;
  if (DR && DR.linhas.length) h += `<h2>Revisões do plano</h2><div class="wrap">${T(['Data', 'Tipo', 'Descrição', 'Situação'], DR.linhas.map(x => [esc(dt(x.data)), esc(x.tipo), esc(x.descricao), esc(x.situacao)]))}</div>`;
  h += `<h2 id="dados">Dados abertos</h2><p>Os dados desta página estão disponíveis em CSV e JSON, com dicionário de dados no arquivo <a href="datapackage.json">datapackage.json</a>, sob a licença <a href="${esc(lic[1])}">${esc(lic[0])}</a>.</p><div class="wrap">${T(['Conjunto de dados', 'Descrição', 'Registros', 'Arquivos'], D.map(d => [esc(d.nome), esc(d.desc), d.linhas.length, `<a href="dados/${d.id}.csv">CSV</a> · <a href="dados/${d.id}.json">JSON</a>`]))}</div>`;
  return h + `<footer>${esc(p.unidadeEmissora || c.orgao || '')} · Situação em ${esc(dt(today()))}.</footer></main></body></html>`;
}
function pacoteExecucao() {
  const D = execAberta(), c = cfg(), lic = LICENCAS[transp().licenca] || LICENCAS['CC-BY-4.0'];
  const leia = [`Execução do ${cicloS()} – ${c.orgao || ''}`, `Situação em ${dt(today())}.`, '', 'Conteúdo do pacote:', '- index.html: página da situação da execução, para publicar no portal do órgão (substitua a versão anterior).', '- dados/: conjuntos de dados em CSV (RFC 4180, UTF-8, separador vírgula) e JSON.', '- datapackage.json: metadados e dicionário de dados (padrão Frictionless Data).', '', 'Conjuntos de dados:', ...D.map(d => `- ${d.id}: ${d.nome} (${d.linhas.length} registros). ${d.desc}`), '', `Licença: ${lic[0]} (${lic[1]}).`, 'Os dados não contêm informações pessoais nem as observações internas da execução.', ''].join('\r\n');
  const files = [{name: 'index.html', data: paginaExecHTML()}, {name: 'datapackage.json', data: datapackageJSON(D, 'execução')}, {name: 'LEIAME.txt', data: leia}];
  for (const d of D) { files.push({name: `dados/${d.id}.csv`, data: csvDe(d)}); files.push({name: `dados/${d.id}.json`, data: JSON.stringify(d.linhas, null, 2)}); }
  return zipStore(files, 'application/zip');
}

