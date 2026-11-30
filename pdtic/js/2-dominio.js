// PDTICreator · camada 2: DOMÍNIO (regras de negócio)
// Taxonomias, cálculos e regras do ciclo do PDTIC: avaliação do plano anterior, levantamento e cobrança,
// inventário, priorização e capacidade, metas, orçamento, indicadores de TI, capacitação, cronograma em
// dias corridos, reuniões e verificador de conformidade. Depende só do núcleo; não monta tela nem arquivo.

const gutOf = n => (+n.g || 0) * (+n.u || 0) * (+n.t || 0);

const TIPOS = {informacao: 'Informação', servico: 'Serviço de TIC', infraestrutura: 'Infraestrutura de TIC', contratacao: 'Contratação de TIC', pessoal: 'Pessoal de TIC'};
const TIPO_ATV = {informacao: '2.7', servico: '2.8', infraestrutura: '2.9', contratacao: '2.10', pessoal: '2.11'};
const TIPO_DICA = {informacao: 'dados, relatórios ou painéis para decidir ou executar um processo', servico: 'sistema novo, evolução ou melhoria de sistema ou serviço', infraestrutura: 'equipamentos, rede, nuvem, armazenamento ou ambientes', contratacao: 'contrato de produto ou serviço de TIC, novo ou renovado', pessoal: 'pessoas, perfis ou capacitação para a TIC'};
const EXTRA = {informacao: ['Processo ou decisão apoiada', 'Fonte dos dados'], servico: ['Sistema ou serviço afetado', 'Usuários atendidos'], infraestrutura: ['Item e quantidade', 'Ambiente ou local'], contratacao: ['Contrato atual e término', 'Valor anual estimado'], pessoal: ['Perfil e quantidade', 'Competência necessária']};
const ORIGENS = {levantamento: 'Levantamento com a área', anterior: 'PDTIC anterior', organizacao: 'Organização da TIC', swot: 'Análise SWOT', referencia: 'Documento de referência ou auditoria', outra: 'Outra'};
const STATUS = {registrada: 'Registrada', em_validacao: 'Em validação', validada: 'Validada', descartada: 'Descartada', fundida: 'Fundida'};
const ATIVA = n => n.status !== 'descartada' && n.status !== 'fundida';
const GR = ['', 'Quase nada muda', 'Incômodo pequeno', 'Atrasa o trabalho da unidade', 'Compromete serviço ou processo importante', 'Impede serviço essencial ou descumpre norma'];
const UR = ['', 'Pode esperar mais de 2 anos', 'Nos próximos 2 anos', 'Em até 1 ano', 'Em até 6 meses', 'Imediatamente'];
const TE = ['', 'Tende a desaparecer', 'Fica como está', 'Piora devagar', 'Piora em pouco tempo', 'Piora rapidamente'];
const CUSTO = [['', 'Sem estimativa', 0], ['c1', 'Até R$ 50 mil', 25e3], ['c2', 'R$ 50 mil a 500 mil', 275e3], ['c3', 'R$ 500 mil a 2 milhões', 1.25e6], ['c4', 'Acima de R$ 2 milhões', 3e6]];
const ESF = [['', 'Sem estimativa', 0], ['e1', 'Até 160 h', 80], ['e2', '160 a 800 h', 480], ['e3', '800 a 3.000 h', 1900], ['e4', 'Acima de 3.000 h', 4500]];
const OBJ_ORIG = {PEI: 'PEI do órgão', EFGD: 'EFGD 2024 a 2027', PTD: 'Plano de Transformação Digital', TIC: 'Objetivo de TIC', OUTRO: 'Outro'};
const QUAD = [['forca', 'Forças', 'Ambiente interno'], ['fraqueza', 'Fraquezas', 'Ambiente interno'], ['oportunidade', 'Oportunidades', 'Ambiente externo'], ['ameaca', 'Ameaças', 'Ambiente externo']];
const QN = Object.fromEntries(QUAD.map(q => [q[0], q[1]]));
const DEC = {aprovado: 'Aprovado', aprovado_ressalvas: 'Aprovado com ressalvas', devolvido: 'Devolvido à equipe'};
// Avaliação de iniciativas, metas e ações (2.1 e RR-PDTIC em 4.6): mesma classificação nos dois pontos
const ANT_ST = {'': 'A avaliar', concluida: 'Concluída', concluida_pend: 'Concluída com pendências', execucao: 'Em execução', nao_iniciada: 'Não iniciada (backlog)', suspensa: 'Suspensa por restrição', cancelada: 'Cancelada ou substituída', absorvida: 'Absorvida pela operação', fora: 'Fora de escopo ou não reconhecida', seminfo: 'Sem informação suficiente'};
const ANT_MOT = {restricao_orc: 'Restrição orçamentária', pessoal: 'Insuficiência de pessoal', contratacao: 'Contratação pendente', dep_externa: 'Dependência externa', prioridade: 'Mudança de prioridade', nao_formalizada: 'Demanda não formalizada', nao_reconhecida: 'Iniciativa não reconhecida pela área', escopo: 'Mudança ou redução de escopo', substituicao: 'Substituição por outra solução', continuidade: 'Continuidade operacional ou evolução permanente'};
const ANT_RES = {producao: 'Sistema ou módulo em produção', migracao: 'Modernização ou migração concluída', ciber: 'Redução de risco de cibersegurança', atendimento: 'Melhoria do atendimento ao usuário', conformidade: 'Conformidade normativa', obsoleta: 'Desativação de tecnologia obsoleta', cobertura: 'Ampliação de cobertura ou integração', economia: 'Economia ou eficiência operacional'};
const ANT_DEC = {'': 'A decidir', continuar: 'Continuar no próximo ciclo', replanejar: 'Replanejar escopo e prazo', formalizar: 'Formalizar projeto', consolidar: 'Substituir ou consolidar', sustentacao: 'Incorporar à sustentação', encerrar: 'Encerrar formalmente', cancelar: 'Cancelar por perda de objeto'};
const ANT_GERA = new Set(['continuar', 'replanejar', 'formalizar', 'consolidar']);
const ANT_PRIO = {'': '–', sim: 'Prioritária', nao: 'Não prioritária'};
const ANT_OK = ['concluida', 'concluida_pend'];
// registros gravados antes da nova classificação
const antSt = i => ({parcial: 'execucao'})[i.status] ?? i.status ?? '';
const antDec = i => ({transportar: 'continuar', reformular: 'replanejar', descartar: 'cancelar'})[i.decisao] ?? i.decisao ?? '';
const antSem = it => it.filter(i => !antDec(i) && antSt(i) !== 'concluida').length;
const lbls = (M, a) => (Array.isArray(a) ? a : []).map(k => M[k]).filter(Boolean).join('; ');
const F_OBJ = [['codigo', 'Código', 'txt'], ['descricao', 'Objetivo', 'ta'], ['origem', 'Origem', 'sel', OBJ_ORIG]];
const F_PES = [['perfil', 'Perfil', 'txt'], ['vinculo', 'Vínculo', 'sel', {servidor: 'Servidor', terceirizado: 'Terceirizado', estagiario: 'Estagiário', outro: 'Outro'}], ['qtd', 'Pessoas', 'num'], ['horas', 'Horas úteis/ano', 'num'], ['proj', '% em projetos', 'num']];
const F_CON = [['numero', 'Contrato', 'txt'], ['objeto', 'Objeto', 'ta'], ['fornecedor', 'Fornecedor', 'txt'], ['termino', 'Término', 'date'], ['prorroga', 'Prorrogável?', 'sel', {'': 'Não informado', sim: 'Sim', nao: 'Não'}], ['limite', 'Limite das prorrogações', 'date'], ['valor', 'Valor anual (R$)', 'num']];
const F_ATI = [['nome', 'Sistema ou ativo', 'txt'], ['tipo', 'Tipo', 'sel', {sistema: 'Sistema', infraestrutura: 'Infraestrutura'}], ['situacao', 'Situação', 'sel', {uso: 'Em uso, sem problemas', suporte: 'Sem suporte do fabricante', responsavel: 'Sem responsável técnico', obsoleto: 'Obsoleto'}], ['fimSuporte', 'Fim do suporte ou garantia', 'date']];
const F_CAMP = [['tecnica', 'Técnica', 'sel', {formulario: 'Formulário', entrevista: 'Entrevista', oficina: 'Oficina'}], ['responsavel', 'Responsável', 'txt'], ['prazo', 'Prazo', 'date'], ['status', 'Situação', 'sel', {planejada: 'Planejada', andamento: 'Em andamento', concluida: 'Concluída'}]];
const necs = () => all('nec').sort(byCode);
const ativas = () => necs().filter(ATIVA);
const objs = () => all('obj').sort(byCode);
const objMap = () => new Map(all('obj').map(o => [o.id, o]));
async function nextCode(k = 1) {
  const maxL = Math.max(0, ...all('nec').map(n => parseInt(String(n.codigo || '').replace(/\D/g, '')) || 0));
  let base = maxL;
  if (db && db.seq) { try { base = Math.max(maxL, await db.seq(k, maxL)); } catch (e) { fail(e); } }
  else if (db) {
    const ref = db.doc('cfg/seq');
    for (let i = 0; i < 8; i++) {
      try {
        const r = await ref.acquire({holder: S.uid || S.tab, ttlMs: 5000});
        if (r.acquired) { const s = await ref.get(); base = Math.max(maxL, +((s.exists && s.data().nec) || 0)); await ref.set({nec: base + k}); break; }
      } catch (e) { break; }
      await sleep(250 + Math.random() * 400);
    }
  }
  return Array.from({length: k}, (_, i) => 'N-' + String(base + i + 1).padStart(3, '0'));
}

// semelhança de textos (duplicidades e sugestões de alinhamento)
const STOP = new Set('para com sem por pelo pela pelos pelas uma umas uns dos das nos nas aos que como mais menos entre sobre ser ter sua seu suas seus este esta isso essa esse cada todo toda todos todas muito pouco tic hoje'.split(' '));
const stem = w => w.length > 4 ? w.replace(/(coes|cao)$/, 'c').replace(/(oes|aes)$/, 'a').replace(/ais$/, 'al').replace(/eis$/, 'el').replace(/s$/, '') : w;
const toks = s => new Set(norm(s).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w)).map(stem));
function jac(a, b) { let i = 0; for (const x of a) if (b.has(x)) i++; return [i, i / ((a.size + b.size - i) || 1)]; }
function dupPairs() {
  const L = ativas(), T = L.map(n => toks(`${n.titulo} ${n.descricao || ''}`)), out = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j];
    if ((a.naoDup || []).includes(b.id) || (b.naoDup || []).includes(a.id)) continue;
    const [k, s] = jac(T[i], T[j]);
    if (k >= 3 && s >= 0.3) out.push({a, b, s});
  }
  return out.sort((x, y) => y.s - x.s);
}
function sugObj(n) { const t = toks(`${n.titulo} ${n.descricao || ''} ${n.problema || ''}`); return objs().map(o => { let i = 0; for (const x of toks(o.descricao)) if (t.has(x)) i++; return {o, i}; }).filter(x => x.i >= 1).sort((a, b) => b.i - a.i).slice(0, 2); }
const K = () => S.k || (S.k = {pairs: dupPairs()});
function checks() {
  if (K().ch) return K().ch;
  const A = ativas();
  const used = new Set(A.flatMap(n => (n.alin || []).map(a => a.o)));
  return K().ch = [
    {c: 'G1', t: 'Plano de trabalho aprovado no gate G1 (1.8)', sev: 'b', n: lockPrep() ? 0 : 1, go: 'aprovacao1'},
    {c: 'V01', t: 'Necessidade sem tipo, origem ou unidade demandante', sev: 'b', n: A.filter(n => !n.tipo || !n.origem || !n.unidade).length, go: 'necessidades'},
    {c: 'V02', t: 'Necessidade validada sem alinhamento estratégico', sev: 'b', n: A.filter(n => n.status === 'validada' && !(n.alin || []).length).length, go: 'alinhamento'},
    {c: 'V03', t: 'Suspeita de duplicidade sem decisão', sev: 'b', n: K().pairs.length, go: 'consolidacao'},
    {c: 'V19', t: 'Necessidade ainda não validada pela área nem descartada', sev: 'b', n: A.filter(n => n.status !== 'validada').length, go: 'consolidacao'},
    {c: 'V04', t: 'Necessidade sem estimativa preliminar de custo ou esforço', sev: 'a', n: A.filter(n => !n.custo || !n.esforco).length, go: 'consolidacao'},
    {c: 'V14', t: 'Objetivo estratégico sem nenhuma necessidade associada', sev: 'i', n: objs().filter(o => !used.has(o.id)).length, go: 'alinhamento'}
  ];
}
function capCalc() {
  const ys = anos(), cap = S.d.cap || {}, A = cap.anos || {};
  const base = Math.round(all('pes').reduce((a, p) => a + (+p.qtd || 0) * (+p.horas || 0) * (+p.proj || 0) / 100, 0));
  const it = all('ant').filter(i => !['cancelada', 'fora', 'seminfo', ''].includes(antSt(i)));
  const sug = it.length ? pct(it.filter(i => ANT_OK.includes(antSt(i))).length, it.length) : 70;
  const fh = cap.fator !== undefined && cap.fator !== '' ? +cap.fator : sug;
  const row = y => ({h: A[y] && A[y].horas !== undefined && A[y].horas !== '' ? +A[y].horas : base, c: +(A[y] || {}).custeio || 0, i: +(A[y] || {}).invest || 0, n: +(A[y] || {}).contr || 0});
  const tot = ys.reduce((s, y) => { const r = row(y); s.h += r.h; s.r += r.c + r.i; s.n += r.n; return s; }, {h: 0, r: 0, n: 0});
  const D = ativas();
  return {ys, row, base, sug, fh, tot, hEf: Math.round(tot.h * fh / 100), dh: D.reduce((a, n) => a + mid(ESF, n.esforco), 0), dr: D.reduce((a, n) => a + mid(CUSTO, n.custo), 0), dn: D.filter(n => n.tipo === 'contratacao').length, semE: D.filter(n => !n.custo || !n.esforco).length};
}
// Tabela de avaliação, usada em 2.1 (kind 'ant') e no RR-PDTIC (kind 'rr', sobre as ações executadas)
function avalRec(kind, x) {
  if (kind === 'ant') return {...x, status: antSt(x), decisao: antDec(x)};
  const e = exOf(x.id), st = {concluida: 'concluida', andamento: 'execucao', suspensa: 'suspensa', nao_iniciada: 'nao_iniciada', cancelada: 'cancelada'}[e.status || 'nao_iniciada'];
  return {id: x.id, codigo: x.codigo, descricao: x.descricao, status: e.rrSit ?? st, decisao: e.rrRec || '', motivos: e.rrMot || [], resultados: e.rrRes || [], pendencias: e.rrPend || '', justificativa: e.obs || '', execucao: e.pct ?? ''};
}
const antNecs = i => i.necs || {};
const antFalta = i => { if (!ANT_GERA.has(antDec(i))) return 0; const L = itensDe(i.pendencias), m = antNecs(i); return L.length ? L.filter((_, k) => !(m[k] && S.c.nec.has(m[k]))).length : (i.necId && S.c.nec.has(i.necId) ? 0 : 1); };
// ===== Levantamento por unidade (2.6) =====
const CANAL = {oficio: 'Ofício com planilha', entrevista: 'Entrevista', questionario: 'Questionário no portal', oficina: 'Oficina'};
const levCfg = () => ({prazo: 15, meta: 80, ...(cfg().lev || {})});
const campCanal = c => c.canal || ({formulario: 'questionario'})[c.tecnica] || c.tecnica || 'oficio';
const campPrazo = c => c.prazo || (c.enviado ? addDias(c.enviado, (+levCfg().prazo || 15) * (c.prorrogado ? 2 : 1)) : '');
const campNecs = u => necs().filter(n => n.unidade === u && ATIVA(n));
function campSt(c) {
  if (c.dispensa) return ['', 'Dispensada', 'disp'];
  if (c.validado) return ['ok', 'Validada', 'val'];
  if (c.resposta || c.entrevista || campNecs(c.unidade).length || c.status === 'concluida') return ['ok', 'Respondida', 'resp'];
  if (!c.enviado) return ['', 'Não contatada', 'nc'];
  const pz = campPrazo(c); if (pz && pz < today()) return ['er', 'Prazo vencido', 'venc'];
  return ['wa', c.prorrogado ? 'Aguardando (prorrogada)' : 'Aguardando', 'agu'];
}
function levKpi() {
  const cs = all('camp').filter(c => c.unidade), st = cs.map(c => campSt(c)[2]), alvo = st.filter(x => x !== 'disp').length, resp = st.filter(x => x === 'resp' || x === 'val').length;
  return {cs, alvo, resp, val: st.filter(x => x === 'val').length, venc: st.filter(x => x === 'venc').length, nc: st.filter(x => x === 'nc').length, part: pct(resp, alvo), meta: +levCfg().meta || 80};
}
const ehMPT = () => /Procurador-Geral do Trabalho/.test(P().autoridade) || unids().some(u => /^PRT\b/.test(u));
function levLer(txt) {
  const rows = parseCSV(txt), T = tabela(rows);
  if (T && T.head.filter(Boolean).length >= 2) {
    const m = guessCols(T.head, [['descricao', ['observacao', 'descricao', 'detalhe', 'justificativa']], ['resp', ['responsavel']], ['titulo', ['necessidade', 'acoes', 'acao', 'demanda', 'titulo', 'item', 'iniciativa']]]);
    if (m.titulo === undefined) m.titulo = T.head.findIndex((h, i) => h && !Object.values(m).includes(i));
    const itens = T.body.map(r => ({titulo: String(r[m.titulo] || '').replace(/\s+/g, ' ').trim(), descricao: [m.descricao !== undefined ? r[m.descricao] : '', m.resp !== undefined && r[m.resp] ? 'Responsável indicado: ' + r[m.resp] : ''].filter(Boolean).join('\n')})).filter(x => x.titulo.length > 2);
    return {modo: 'tabela', head: T.head, m, itens};
  }
  return {modo: 'linhas', itens: itensDe(txt).map(t => { const [a, ...b] = t.split(/\s+[–-]\s+|:\s+/); return b.length && a.length < 140 ? {titulo: a, descricao: b.join(' – ')} : {titulo: t, descricao: ''}; })};
}
// ===== Planejamento (3.1 a 3.10) =====
const DECP = {atender: 'Atender no ciclo', adiar: 'Adiar para a revisão', nao: 'Não atender'};
const TIPO_ACAO = {projeto: 'Projeto', contratacao: 'Contratação', aquisicao: 'Aquisição', capacitacao: 'Capacitação', sustentacao: 'Sustentação', outra: 'Outra'};
const FORMA = {capacitacao: 'Capacitação', alocacao: 'Alocação interna', concurso: 'Concurso ou redistribuição', terceirizacao: 'Contratação de serviço', estagio: 'Estágio'};
const RESP = {mitigar: 'Mitigar', evitar: 'Evitar', transferir: 'Transferir', aceitar: 'Aceitar'};
const P5 = {1: '1 · muito baixa', 2: '2 · baixa', 3: '3 · média', 4: '4 · alta', 5: '5 · muito alta'};
const I5 = {1: '1 · muito baixo', 2: '2 · baixo', 3: '3 · médio', 4: '4 · alto', 5: '5 · muito alto'};
const FCS_CAT = ['Patrocínio da alta administração', 'Disponibilidade orçamentária', 'Quadro de pessoal de TIC suficiente', 'Governança das contratações de TIC', 'Participação das áreas demandantes', 'Comunicação do PDTIC às unidades'];
// [chave, título, origem, auto|txt, obrigatória]
const SECS = [
  ['capa', 'Capa, folha de rosto e histórico', 'Ciclo, versões e linhas de base', 'auto'], ['apres', 'Apresentação', 'Texto da equipe ou rascunho da IA', 'txt', true],
  ['intro', '1. Introdução', 'Texto da equipe, com abrangência e vigência', 'txt', true], ['termos', '2. Termos e abreviações', 'Glossário padrão', 'auto'],
  ['metod', '3. Metodologia aplicada', 'Texto-modelo do processo do Guia', 'txt', false], ['docs', '4. Documentos de referência', 'Lista da equipe, um por linha', 'txt', true],
  ['princ', '5. Princípios e diretrizes', 'Texto da equipe', 'txt', true], ['org', '6. Organização da TIC', 'Atividade 2.3', 'auto'],
  ['ant', '7. Resultado do PDTIC anterior', 'Atividade 2.1', 'auto'], ['ref', '8. Referencial estratégico de TIC, com SWOT', 'Atividades 2.2 e 2.4', 'auto'],
  ['alin', '9. Alinhamento com a estratégia', 'Atividade 2.13', 'auto'], ['inv', '10. Inventário de necessidades', 'Atividades 2.12, 3.1 e 3.2', 'auto'],
  ['cap', '11. Capacidade estimada de execução', 'Atividade 2.5', 'auto'], ['metas', '12. Plano de metas e ações', 'Atividade 3.3', 'auto'],
  ['pes', '13. Plano de gestão de pessoas', 'Atividade 3.4', 'auto'], ['orc', '14. Plano orçamentário', 'Atividade 3.5', 'auto'],
  ['risc', '15. Plano de gestão de riscos', 'Atividade 3.7', 'auto'], ['rev', '16. Processo de revisão do PDTIC', 'Texto-modelo da equipe', 'txt', false],
  ['fcs', '17. Fatores críticos de sucesso', 'Atividade 3.6', 'auto'], ['conc', '18. Conclusão', 'Texto da equipe ou rascunho da IA', 'txt', true],
  ['anex', '19. Anexos', 'Inventário completo e necessidades não atendidas', 'auto']
];
Object.assign(DEF, {pplan: {forma: 'capacitacao', qtd: 1, perfil: ''}, risco: {prob: '3', imp: '3', resposta: '', descricao: '', acao: ''}, fcs: {fator: ''}});
Object.assign(FIRST, {pplan: 'perfil', risco: 'descricao', fcs: 'fator', pnac: 'codigo', inic: 'titulo'});
Object.assign(DEF, {pnac: {rgt: '', ano: ''}});
const lockP = () => ['aprovado', 'aprovado_ressalvas'].includes((S.d.g3 || {}).status);
// ===== Perfil por iniciativa e plano de contratações =====
const modoI = () => cfg().modo === 'iniciativa';
const stOn = s => s[0] !== 'iniciativas' || modoI();
const RGT = {'': 'Sem classificação', run: 'Run (manter)', grow: 'Grow (expandir)', transform: 'Transform (transformar)'};
const RGT_S = {'': '–', run: 'Run', grow: 'Grow', transform: 'Transform'};
const inics = () => all('inic').sort(byCode);
const inicNecs = i => (i.necs || []).map(id => S.c.nec.get(id) && {...S.c.nec.get(id), id}).filter(n => n && ATIVA(n));
const inicDe = id => inics().find(i => (i.necs || []).includes(id));
const soltas = () => { const u = new Set(all('inic').flatMap(i => i.necs || [])); return ativas().filter(n => !u.has(n.id)); };
function inicAgg(i) {
  const N = inicNecs(i), g = N.reduce((b, n) => !b || gutOf(n) > gutOf(b) ? n : b, null) || {}, al = [...new Map(N.flatMap(n => n.alin || []).map(a => [a.o, a])).values()];
  return {N, h: N.reduce((s2, n) => s2 + mid(ESF, n.esforco), 0), r: N.reduce((s2, n) => s2 + mid(CUSTO, n.custo), 0), g: g.g, u: g.u, t: g.t, alin: al};
}
const inicAt = () => modoI() ? ranking().L.filter(x => x.p.dec === 'atender').map(x => x.i) : [];
const rrItems = () => modoI() ? inicAt().map(i => ({id: i.id, codigo: i.codigo, descricao: i.titulo || '', resp: i.resp || ''})).sort(byCode) : acoes();
const ajOf = id => Math.max(-20, Math.min(20, +priOf(id).aj || 0));
const scoreI = i => { const N = inicNecs(i); return (N.length ? Math.max(...N.map(scoreBase)) : 0) + ajOf(i.id); };
const prior = () => ({wg: 40, wa: 30, wc: 15, we: 15, ...(S.d.prior || {})});
const priOf = id => S.c.pri.get(id) || {};
const metas = () => all('meta').sort(byCode);
const acoes = () => all('acao').sort(byCode);
const acaoOpts = () => { const o = {'': 'Nenhuma'}; acoes().forEach(a => o[a.id] = cut(`${a.codigo} ${a.descricao || ''}`, 60)); return o; };
const metasDe = id => metas().filter(m => (m.necs || []).includes(id));
const minuta = () => S.d.minuta || {};
const secTxt = k => String(minuta()['s_' + k] || '').trim();
const nivel = r => (+r.prob || 0) * (+r.imp || 0);
const nivTag = v => v >= 15 ? ['er', 'Alto'] : v >= 8 ? ['wa', 'Médio'] : ['ok', 'Baixo'];
const ix = (L, k) => Math.max(0, L.findIndex(x => x[0] === k));
function score(n) { return scoreBase(n) + ajOf(n.id); }
function scoreBase(n) {
  const w = prior(), W = [+w.wg || 0, +w.wa || 0, +w.wc || 0, +w.we || 0], T = W.reduce((a, b) => a + b, 0) || 1, ci = ix(CUSTO, n.custo), ei = ix(ESF, n.esforco);
  const x = [gutFinal(n) / 125, Math.min((n.alin || []).length, 3) / 3, ci ? 1 - (ci - 1) / 3 : 0.5, ei ? 1 - (ei - 1) / 3 : 0.5];
  return Math.round(100 * x.reduce((a, v, i) => a + v * W[i], 0) / T);
}
function ranking() {
  if (K().rk) return K().rk;
  const k = capCalc(); let h = 0, r = 0, cutAt = -1;
  const base = modoI() ? inics().map(i => { const a = inicAgg(i); return {n: {...i, titulo: i.titulo || '', tipo: '', g: a.g, u: a.u, t: a.t, alin: a.alin, unidade: i.resp || ''}, i, N: a.N, p: priOf(i.id), s: scoreI(i), h: a.h, r: a.r}; })
    : ativas().map(n => ({n, p: priOf(n.id), s: score(n), h: mid(ESF, n.esforco), r: mid(CUSTO, n.custo)}));
  const L = base.sort((a, b) => (!!b.p.obrig - !!a.p.obrig) || b.s - a.s || byCode(a.n, b.n));
  L.forEach((x, i) => { h += x.h; r += x.r; x.fit = (!k.hEf || h <= k.hEf) && (!k.tot.r || r <= k.tot.r); if (!x.fit && cutAt < 0) cutAt = i; x.sug = x.fit || x.p.obrig ? 'atender' : 'adiar'; });
  return K().rk = {L, cutAt, k};
}
const atender = () => modoI() ? ranking().L.filter(x => x.p.dec === 'atender').flatMap(x => x.N) : ranking().L.filter(x => x.p.dec === 'atender').map(x => x.n);
function planBud() {
  const k = capCalc(), A = acoes(), P = all('pplan'), PN = all('pnac'), mi = modoI();
  return anos().map(y => { const row = k.row(y), pn = PN.filter(p => String(p.ano) === y), pc = P.filter(p => String(p.ano) === y).reduce((s, p) => s + (+p.custo || 0), 0) + capCusto(y);
    return {y, c: pc + (mi ? pn.reduce((s, p) => s + (+p.custeio || 0), 0) : A.reduce((s, a) => s + (+a['c_' + y] || 0), 0)), i: mi ? pn.reduce((s, p) => s + (+p.invest || 0), 0) : A.reduce((s, a) => s + (+a['i_' + y] || 0), 0), cc: row.c, ci: row.i}; });
}
function checks3() {
  if (K().c3) return K().c3;
  const A = ativas(), M = metas(), AC = acoes(), R = all('risco'), w = S.d.prior || {}, c = cfg(), k = capCalc(), B = planBud(), mn = minuta(), ys = anos();
  const hrs = AC.reduce((s, a) => s + (+a.horas || 0), 0);
  const fora = a => !a.fim || (c.fim && a.fim > c.fim) || (c.inicio && a.inicio && a.inicio < c.inicio);
  const at = A.filter(n => priOf(n.id).dec === 'atender'), dz = c.decreto ? 'b' : 'a';
  return K().c3 = [
    {c: 'G2', t: 'Inventário de necessidades aprovado no gate G2 (2.14)', sev: 'b', n: locked() ? 0 : 1, go: 'aprovacao'},
    ...(P().tecnica ? [{c: 'V29', t: `Manifestação técnica do ${P().tecnicaSigla || P().tecnica} registrada`, sev: 'b', n: (S.d.tec || {}).data ? 0 : 1, go: 'aprovacao3'}] : []),
    {c: 'V05', t: 'Critérios não aprovados, necessidade sem decisão ou decisão de não atender sem justificativa', sev: dz, n: (modoI() ? ranking().L.map(x => x.p) : A.map(n => priOf(n.id))).filter(p => !p.dec || (p.dec !== 'atender' && !String(p.just || '').trim())).length + (w.aprovado ? 0 : 1), go: w.aprovado ? 'priorizacao' : 'criterios'},
    {c: 'V06', t: 'Necessidade a atender sem meta', sev: dz, n: at.filter(n => !metasDe(n.id).length).length, go: 'metas'},
    {c: 'V07', t: 'Meta sem indicador, valor-alvo ou prazo', sev: dz, n: M.filter(m => (!String(m.indicador || '').trim() && !m.ind) || !String(m.alvo || '').trim() || !m.prazo).length, go: 'metas'},
    ...indChecks(), ...capChecks(),
    {c: 'V20', t: 'Meta sem nenhuma ação', sev: 'b', n: M.filter(m => !AC.some(a => a.meta === m.id)).length, go: 'metas'},
    {c: 'V08', t: 'Ação sem unidade responsável ou com prazo fora da vigência', sev: dz, n: AC.filter(a => !a.resp || fora(a)).length, go: 'metas'},
    {c: 'V09', t: 'Plano de gestão de pessoas, orçamentário ou de riscos ausente', sev: dz, n: [S.c.pplan.size || w.semPessoal, (modoI() ? S.c.pnac.size : AC.some(a => ys.some(y => +a['c_' + y] || +a['i_' + y]))), R.length].filter(x => !x).length, go: 'orcamento'},
    {c: 'V10', t: 'Orçamento planejado acima do teto de algum exercício', sev: 'a', n: B.filter(b => (b.cc && b.c > b.cc) || (b.ci && b.i > b.ci)).length, go: 'orcamento'},
    {c: 'V11', t: 'Horas das ações acima da capacidade efetiva da TIC', sev: 'a', n: k.hEf && hrs > k.hEf ? 1 : 0, go: 'pessoal'},
    {c: 'V12', t: 'Risco alto sem resposta, responsável ou plano de contingência', sev: 'b', n: R.filter(r => nivel(r) >= 15 && (!r.resposta || !String(r.resp || '').trim() || !String(r.plano || '').trim())).length, go: 'riscos'},
    {c: 'V13', t: 'Ação de contratação sem item do PCA', sev: 'a', n: AC.filter(a => a.tipo === 'contratacao' && !String(a.pca || '').trim() && !all('pnac').some(p => p.acao === a.id)).length, go: 'orcamento'},
    {c: 'V38', t: 'Ação começa antes do término da ação de que depende, ou dependência circular', sev: 'a', n: depProblemas().length, go: 'cronoacoes'},
    {c: 'V39', t: 'Meta cujo caminho crítico termina depois do prazo da meta (folga negativa)', sev: 'a', n: caminhos().filter(x => x.folga < 0).length, go: 'cronoacoes'},
    {c: 'V37', t: 'Contribuição à minuta ainda sem tratamento', sev: 'a', n: comPend().length, go: 'contribuicoes'},
    {c: 'V15', t: 'Seção obrigatória da minuta sem texto', sev: 'b', n: SECS.filter(s => s[4] && !secOk(s[0])).length, go: 'minuta'},
    {c: 'V16', t: 'Texto gerado por IA ainda não revisado', sev: 'b', n: SECS.filter(s => mn['ia_' + s[0]]).length, go: 'minuta'},
    {c: 'V21', t: 'Nenhum fator crítico de sucesso registrado', sev: 'a', n: S.c.fcs.size ? 0 : 1, go: 'fatores'},
    ...(modoI() ? [
      {c: 'V26', t: 'Iniciativa priorizada sem área responsável', sev: 'b', n: inicAt().filter(i => !String(i.resp || '').trim()).length, go: 'iniciativas'},
      {c: 'V27', t: 'Necessidade fora de iniciativa sem justificativa', sev: 'b', n: soltas().filter(n => !String(priOf(n.id).just || '').trim()).length, go: 'iniciativas'},
      {c: 'V28', t: 'Iniciativa sem necessidade vinculada', sev: 'a', n: inics().filter(i => !inicNecs(i).length).length, go: 'iniciativas'}
    ] : [])
  ].filter(x => !(modoI() && x.c === 'V06'));
}
const nextMeta = () => 'M' + String(Math.max(0, ...all('meta').map(m => parseInt(String(m.codigo).replace(/\D/g, '')) || 0)) + 1).padStart(2, '0');
async function criarMeta(base) { const id = nid(), codigo = nextMeta(); S.focus = {id: `f-meta-${id}-descricao`, t: Date.now()}; await put('meta', id, {codigo, descricao: '', indicador: '', alvo: '', prazo: '', necs: [], ...base}); return [id, codigo]; }
async function criarAcao(metaId, base, n, mcod) { const m = S.c.meta.get(metaId) || {}; n = n || all('acao').filter(a => a.meta === metaId).length + 1; const id = nid(); await put('acao', id, {codigo: `${mcod || m.codigo || 'M'}.${n}`, meta: metaId, descricao: '', tipo: 'projeto', resp: '', inicio: '', fim: '', horas: '', ...base}); return id; }
const P_META = 'Você apoia a equipe que elabora o PDTIC de um órgão público brasileiro, seguindo o Guia de PDTIC do SISP. Para cada necessidade, proponha uma meta mensurável e de 1 a 3 ações para alcançá-la. Responda somente com um objeto JSON válido, sem texto antes ou depois, no formato {"propostas":[{"id":"id da necessidade","meta":{"descricao":"até 25 palavras","indicador":"até 15 palavras","alvo":"valor-alvo curto","prazo":"AAAA-MM-DD"},"acoes":[{"descricao":"até 20 palavras","tipo":"projeto|contratacao|aquisicao|capacitacao|sustentacao|outra","horas":0}]}]}. O prazo deve ficar dentro da vigência informada. Estime as horas de trabalho da equipe de TIC quando fizer sentido; caso contrário, use 0. Não invente fatos; escreva em português do Brasil. Dados: ';
const P_SEC = 'Você redige a minuta do PDTIC de um órgão público brasileiro, seguindo o Modelo de Referência do Guia de PDTIC do SISP. Escreva a seção indicada em 2 a 4 parágrafos curtos, em linguagem administrativa clara, sem título, sem listas e sem markdown. Use apenas os dados fornecidos: não invente números, nomes, datas ou normas. Responda somente com o texto da seção, entre as marcas indicadas no fim do pedido. Dados: ';
// ===== Preparação (1.1 a 1.8) =====
const PAPEL = {coord: 'Coordenação', subst: 'Coordenação substituta', tic: 'Integrante da TIC', area: 'Representante de unidade', apoio: 'Apoio técnico', patrocinador: 'Patrocínio'};
const TIPO_DOC = {lei: 'Lei', decreto: 'Decreto', portaria: 'Portaria ou instrução normativa', plano: 'Plano ou estratégia', guia: 'Guia ou manual', outro: 'Outro'};
const MARCO = {'': 'Etapa', G1: 'Marco G1', G2: 'Marco G2', G3: 'Marco G3', pub: 'Publicação'};
const DOC_CAT = [['Lei nº 14.133/2021', 'lei'], ['Decreto nº 12.198/2024', 'decreto'], ['Portaria SGD/MGI nº 6.618/2024', 'portaria'], ['Guia de PDTIC do SISP', 'guia'], ['Lei nº 13.709/2018 (LGPD)', 'lei'], ['Planejamento Estratégico Institucional', 'plano'], ['Plano de Contratações Anual', 'plano'], ['PDTIC anterior e relatório de resultados', 'plano']];
const EFGD_P = ['Governo centrado no cidadão e inclusivo', 'Governo integrado e colaborativo', 'Governo inteligente e inovador', 'Governo confiável e seguro', 'Governo transparente, aberto e participativo', 'Governo eficiente e sustentável'];
Object.assign(DEF, {equipe: {papel: 'area', nome: ''}, docref: {tipo: 'lei', titulo: ''}, princ: {tipo: 'principio', texto: ''}, crono: {marco: '', etapa: ''}});
Object.assign(FIRST, {equipe: 'nome', docref: 'titulo', princ: 'texto', crono: 'etapa'});
const lockPrep = () => ['aprovado', 'aprovado_ressalvas'].includes((S.d.g1 || {}).status);
const secOk = k => !!secTxt(k) || (k === 'docs' && S.c.docref.size > 0) || (k === 'princ' && S.c.princ.size > 0);
function checks1() {
  if (K().c1) return K().c1;
  const c = cfg(), E = all('equipe'), U = unids(), C = all('crono'), mk = new Set(C.map(x => x.marco).filter(Boolean)), pt = S.d.pt || {};
  return K().c1 = [
    {c: 'V22', t: 'Órgão, vigência ou unidades abrangidas não definidos', sev: 'b', n: [c.orgao, c.inicio, c.fim, U.length].filter(x => !x).length, go: 'abrangencia'},
    {c: 'V23', t: 'Equipe de elaboração sem coordenação', sev: 'b', n: E.some(e => e.papel === 'coord' && String(e.nome || '').trim()) ? 0 : 1, go: 'equipe'},
    {c: 'V18', t: 'Unidade abrangida sem representante na equipe', sev: 'a', n: U.filter(u => !E.some(e => e.unidade === u)).length, go: 'equipe'},
    {c: 'V17', t: 'Cronograma sem os marcos G1, G3 e publicação ou com término antes do início', sev: 'b', n: ['G1', 'G3', 'pub'].filter(m => !mk.has(m)).length + C.filter(x => x.inicio && x.fim && x.fim < x.inicio).length, go: 'plano'},
    {c: 'V42', t: 'Etapas da elaboração terminando depois do início da vigência do PDTIC', sev: 'a', n: c.inicio ? C.filter(x => x.fim && x.fim > c.inicio).length : 0, go: 'plano'},
    {c: 'V40', t: 'Cronograma sem o marco G2 (aprovação do inventário pelo comitê); opcional, conforme o processo do órgão', sev: 'a', n: mk.has('G2') ? 0 : 1, go: 'plano'},
    {c: 'V41', t: 'Etapas do cronograma com data a definir', sev: 'a', n: C.filter(x => !x.inicio || !x.fim).length, go: 'plano'},
    {c: 'V25', t: 'Plano de trabalho sem objetivo', sev: 'b', n: String(pt.objetivo || '').trim() ? 0 : 1, go: 'plano'},
    {c: 'V24', t: 'Nenhum documento de referência ou estratégia da organização registrada', sev: 'a', n: (S.c.docref.size ? 0 : 1) + (all('obj').some(o => o.origem !== 'TIC') ? 0 : 1), go: 'documentos'}
  ];
}
// nome do sistema de processo eletrônico do órgão (SEI, PGEA...), usado nos rótulos
const procNome = () => String(P().proc || 'SEI').trim() || 'SEI';
// ===== Arquivos anexados (documentos de referência, plano de trabalho, ato de aprovação) =====
// O registro 'arq' guarda nome, tipo, tamanho, SHA-256 e a que se refere (alvo); entra na trilha de auditoria.
// O conteúdo vai em partes para fora dos registros e não entra na trilha.
const arquivosDe = alvo => all('arq').filter(a => a.alvo === alvo).sort((a, b) => String(a.em || '').localeCompare(String(b.em || '')));
const tamTxt = n => n >= 1048576 ? (n / 1048576).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
async function arquivoGuardar(f, alvo) {
  if (!f) return null;
  if (f.size > ARQ_MAX) throw Object.assign(new Error(`${f.name} tem ${tamTxt(f.size)}; o limite é de ${tamTxt(ARQ_MAX)} por arquivo`), {aviso: true});
  const u8 = new Uint8Array(await f.arrayBuffer()), id = nid(), partes = [];
  for (let i = 0; i < u8.length || i === 0; i += ARQ_PARTE) partes.push(b64DeBytes(u8.subarray(i, i + ARQ_PARTE)));
  const sha256 = await shaBytes(u8);
  await arqPartesGravar(id, partes);
  await put('arq', id, {nome: cut(f.name, 200), tipo: cut(f.type || 'application/octet-stream', 100), tamanho: f.size, sha256, partes: partes.length, alvo, em: now()});
  return id;
}
async function arquivoBlob(id) {
  const a = S.c.arq.get(id); if (!a) throw new Error('Arquivo não encontrado');
  const P2 = await arqPartesLer(id, +a.partes || 1), u8s = P2.map(bytesDeB64), b = new Blob(u8s, {type: a.tipo || 'application/octet-stream'});
  const h = await shaBytes(new Uint8Array(await b.arrayBuffer()));
  if (a.sha256 && h !== a.sha256) throw new Error('O conteúdo do arquivo não confere com o registrado (hash diferente)');
  return {blob: b, nome: a.nome};
}
async function arquivoExcluir(id) { await arqPartesRemover(id); await del('arq', id); }
// ===== Cronograma em dias relativos =====
const cronoOrd = (x, y) => String(x.inicio || '9999').localeCompare(String(y.inicio || '9999')) || ((x.diaIni === '' || x.diaIni == null ? 1e9 : +x.diaIni) - (y.diaIni === '' || y.diaIni == null ? 1e9 : +y.diaIni)) || ((+x.ord || 0) - (+y.ord || 0));
function suspensoes() { return String((S.d.pt || {}).susp || '').split(/\n+/).map(l => l.match(/(\d{1,2})\/(\d{1,2})\s*(?:a|-|até)\s*(\d{1,2})\/(\d{1,2})/)).filter(Boolean).map(m => [+m[2] * 100 + +m[1], +m[4] * 100 + +m[3]]); }
function suspenso(d, S2) { const md = (d.getMonth() + 1) * 100 + d.getDate(); return S2.some(([a, b]) => a <= b ? md >= a && md <= b : md >= a || md <= b); }
function diaDataX(m0, n, S2) {
  if (!m0 || n === '' || n == null || isNaN(+n)) return '';
  const d = new Date(m0 + 'T12:00:00'); let c = 0, guard = 0;
  while (c < +n && guard++ < 5000) { d.setDate(d.getDate() + 1); if (!suspenso(d, S2)) c++; }
  return d.toISOString().slice(0, 10);
}
// ===== Dias sem expediente: entregas não caem em fim de semana, feriado, emenda ou suspensão =====
function pascoa(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3), i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451), mes = Math.floor((i + m - 7 * n + 114) / 31), dia = ((i + m - 7 * n + 114) % 31) + 1; return new Date(Date.UTC(a, mes - 1, dia)); }
const isoU = d => d.toISOString().slice(0, 10);
const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return isoU(d); };
// feriados nacionais (Lei 662/1949 e alterações), pontos facultativos usuais e os dias do art. 62 da Lei 5.010/1966 adotados no MPU
function feriadosAno(a) {
  const F = {}, p = isoU(pascoa(a)), fx = (dm, t) => { F[`${a}-${dm}`] = t; }, mv = (n, t) => { F[somaDias(p, n)] = t; };
  fx('01-01', 'Confraternização Universal'); fx('04-21', 'Tiradentes'); fx('05-01', 'Dia do Trabalho'); fx('09-07', 'Independência do Brasil'); fx('10-12', 'Nossa Senhora Aparecida'); fx('11-02', 'Finados'); fx('11-15', 'Proclamação da República'); fx('11-20', 'Dia Nacional de Zumbi e da Consciência Negra'); fx('12-25', 'Natal');
  mv(-48, 'Carnaval (ponto facultativo)'); mv(-47, 'Carnaval (ponto facultativo)'); mv(60, 'Corpus Christi (ponto facultativo)');
  mv(-4, 'Quarta-feira Santa (MPU)'); mv(-3, 'Quinta-feira Santa (MPU)'); mv(-2, 'Paixão de Cristo');
  fx('08-11', 'Criação dos cursos jurídicos (MPU)'); fx('11-01', 'Dia de Todos os Santos (MPU)'); fx('12-08', 'Dia da Justiça (MPU)');
  return F;
}
// emenda: segunda antes de feriado na terça, sexta depois de feriado na quinta
function emendasAno(a, F) { const E = {}; for (const [d, t] of Object.entries(F)) { const w = new Date(d + 'T12:00:00Z').getUTCDay(); if (w === 2) E[somaDias(d, -1)] = `Emenda: ${t}`; if (w === 4) E[somaDias(d, 1)] = `Emenda: ${t}`; } return E; }
// linhas livres: "07/12/2026 Emenda", "24/12 Véspera de Natal" (todo ano) ou "02/01/2027 a 05/01/2027 Expediente suspenso"
function naoUteisExtras(t) {
  const R = [];
  for (const l of String(t || '').split(/\n+/)) {
    const m = l.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?:\s*(?:a|-|até)\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?)?\s*[-–:]?\s*(.*)/); if (!m) continue;
    R.push({d1: [+m[1], +m[2], m[3] ? +m[3] : null], d2: m[4] ? [+m[4], +m[5], m[6] ? +m[6] : (m[3] ? +m[3] : null)] : null, t: m[7].trim() || 'Sem expediente'});
  }
  return R;
}
const CAL_CACHE = {k: '', m: {}};
function calendario(a) {
  const pt = S.d.pt || {}, k = [a, pt.feriadosAuto, pt.emendasAuto, pt.naoUteis, pt.susp].join('|');
  if (CAL_CACHE.k !== k) { CAL_CACHE.k = k; CAL_CACHE.m = {}; }
  if (CAL_CACHE.m[a]) return CAL_CACHE.m[a];
  const F = pt.feriadosAuto === false ? {} : feriadosAno(a), E = pt.emendasAuto === false ? {} : emendasAno(a, F), X = {};
  for (const r of naoUteisExtras(pt.naoUteis)) {
    const ano1 = r.d1[2] || a, ini = `${ano1}-${String(r.d1[1]).padStart(2, '0')}-${String(r.d1[0]).padStart(2, '0')}`;
    let fim = ini; if (r.d2) { const ano2 = r.d2[2] || (r.d1[2] ? r.d1[2] : (r.d2[1] < r.d1[1] ? a + 1 : a)); fim = `${ano2}-${String(r.d2[1]).padStart(2, '0')}-${String(r.d2[0]).padStart(2, '0')}`; }
    for (let d = ini, g = 0; d <= fim && g < 400; d = somaDias(d, 1), g++) X[d] = r.t;
    if (!r.d1[2] && !r.d2) { const ant = `${a - 1}-${ini.slice(5)}`; X[ant] = r.t; }
  }
  return (CAL_CACHE.m[a] = {...E, ...F, ...X});
}
// motivo de o dia não ter expediente, ou ''
function semExpediente(iso) {
  if (!iso) return ''; const d = new Date(iso + 'T12:00:00Z'), w = d.getUTCDay();
  const c = calendario(d.getUTCFullYear())[iso]; if (c) return c;
  if (w === 0) return 'Domingo'; if (w === 6) return 'Sábado';
  if (suspenso(new Date(iso + 'T12:00:00'), suspensoes())) return 'Suspensão da contagem';
  return '';
}
function proxUtil(iso) { let d = iso, g = 0; while (d && semExpediente(d) && g++ < 60) d = somaDias(d, 1); return d; }
// dias sem expediente entre duas datas (para a tela)
function naoUteisEntre(a, b) { const R = []; if (!a || !b) return R; for (let d = a, g = 0; d <= b && g < 800; d = somaDias(d, 1), g++) { const m = semExpediente(d), w = new Date(d + 'T12:00:00Z').getUTCDay(); if (m && w !== 0 && w !== 6) R.push([d, m]); } return R; }
// etapas com início ou término em dia sem expediente
// execução do cronograma: situação registrada pelo coordenador e datas reais; o atraso é calculado (nunca reprograma sozinho)
const CRONO_SIT = {'': 'Não iniciada', andamento: 'Em andamento', concluida: 'Concluída', suspensa: 'Suspensa'};
function cronoSit(x, hoje = today()) {
  const s = x.situacao || '';
  if (s === 'concluida') return {k: 'ok', t: x.fimReal && x.fim && x.fimReal > x.fim ? 'Concluída com atraso' : 'Concluída'};
  if (s === 'suspensa') return {k: 'su', t: 'Suspensa'};
  if (x.fim && hoje > x.fim) return {k: 'at', t: 'Atrasada'};
  if (!s && x.inicio && hoje > x.inicio) return {k: 'at', t: 'Início atrasado'};
  return {k: s === 'andamento' ? 'an' : '', t: CRONO_SIT[s]};
}
function cronoExec(C = all('crono').sort(cronoOrd), hoje = today()) {
  const R = C.map(x => ({x, s: cronoSit(x, hoje)}));
  return {R, ok: R.filter(r => r.s.k === 'ok').length, an: R.filter(r => r.s.k === 'an').length, at: R.filter(r => r.s.k === 'at'), su: R.filter(r => r.s.k === 'su').length, tot: R.length};
}
function cronoForaDoExpediente(C) { return C.filter(x => x.fim && semExpediente(x.fim)).map(x => ({x, k: 'fim', m: semExpediente(x.fim)})); }
// início: o dia corrido do plano; término (a entrega): passa ao primeiro dia útil se cair em dia sem expediente
const diaCorrido = n => diaDataX((S.d.pt || {}).marco0, n, suspensoes());
const diaData = n => { const d = diaCorrido(n); return d ? proxUtil(d) : d; };
// dias contados de m0 até a data (descontada a suspensão); negativo se a data for anterior
function diasAte(m0, dt2, S2) { if (!m0 || !dt2) return null; const a = new Date(m0 + 'T12:00:00'), b = new Date(dt2 + 'T12:00:00'), sg = b < a ? -1 : 1; let c = 0, guard = 0; const d = new Date(a); while (d.toISOString().slice(0, 10) !== b.toISOString().slice(0, 10) && guard++ < 5000) { d.setDate(d.getDate() + sg); if (!suspenso(d, S2)) c++; } return sg * c; }
// data do dia 0 para que o dia n caia na data-alvo
function marcoPara(alvo, n, S2) { const d = new Date(alvo + 'T12:00:00'); let c = 0, guard = 0; while (c < n && guard++ < 5000) { if (!suspenso(d, S2)) c++; d.setDate(d.getDate() - 1); } return d.toISOString().slice(0, 10); }
// Reprogramação do cronograma depois do G1: o plano aprovado são os prazos em dias (diaIni/diaFim);
// o coordenador pode mudar as datas (inicio/fim) sem tocar nesses prazos. Etapa reprogramada (reprog)
// não é recalculada quando o dia 0, as suspensões ou os dias sem expediente mudam.
const cronoRel = v => v !== undefined && v !== null && v !== '' && !isNaN(+v);
const cronoAprov = x => ({inicio: cronoRel(x.diaIni) ? diaCorrido(+x.diaIni) : x.inicio || '', fim: cronoRel(x.diaFim) ? diaData(+x.diaFim) : x.diaFim === '' ? '' : x.fim || ''});
const prazoGlobal = () => +(S.d.pt || {}).prazoGlobal || 120;
const cronoLimite = () => diaCorrido(prazoGlobal());
const cronoNoPrazo = x => !['G3', 'pub'].includes(x.marco);
// erros impedem gravar; avisos só alertam
function repValidar(C, rows) {
  const erros = [], avisos = [], lim = cronoLimite();
  for (const x of C) {
    const r = rows[x.id] || x, e = x.etapa || 'Etapa sem nome';
    if (r.inicio && r.fim && r.fim < r.inicio) erros.push(`${e}: término antes do início`);
    if (lim && cronoNoPrazo(x) && r.fim && r.fim > lim) erros.push(`${e}: término depois do dia ${prazoGlobal()} (${dt(lim)}), além do prazo global`);
    if (r.fim && semExpediente(r.fim)) avisos.push(`${e}: término em dia sem expediente (${semExpediente(r.fim)})`);
  }
  return {erros, avisos};
}
const repMudou = (x, r) => (r.inicio || '') !== (x.inicio || '') || (r.fim || '') !== (x.fim || '');
const repHist = () => ((S.d.reprog || {}).hist || []).slice().reverse();
async function cronoCalc(id) {
  if (!(S.d.pt || {}).marco0) return 0; let n = 0;
  for (const x of id ? [S.c.crono.get(id) && {...S.c.crono.get(id), id}].filter(Boolean) : all('crono')) {
    if (x.reprog && !id) continue;
    const rel = v => v !== undefined && v !== null && v !== '' && !isNaN(+v), p = {};
    if (rel(x.diaIni)) p.inicio = diaCorrido(+x.diaIni);
    if (rel(x.diaFim)) p.fim = diaData(+x.diaFim); else if (rel(x.diaIni) && x.diaFim === '') p.fim = '';
    if (Object.keys(p).length && (p.inicio !== x.inicio || p.fim !== x.fim)) { await upd('crono', x.id, p); n++; }
  }
  return n;
}
// ===== Gerador de proposta de cronograma =====
const RECESSO = '20/12 a 06/01';
function gcPadrao() { const pt = S.d.pt || {}, p = P(); return {modo: 'inicio', dia0: pt.marco0 || today(), alvo: '', prazo: +pt.prazoGlobal || 120, recesso: false, prorrog: true, entrevistas: true, oficinas: false, g2: !p.tecnica, dataG2: '', dataG3: ''}; }
function gcSusp(g) { return g.recesso ? suspensoesDe(String((S.d.pt || {}).susp || '').trim() || RECESSO) : []; }
function suspensoesDe(t) { return String(t).split(/\n+/).map(l => l.match(/(\d{1,2})\/(\d{1,2})\s*(?:a|-|até)\s*(\d{1,2})\/(\d{1,2})/)).filter(Boolean).map(m => [+m[2] * 100 + +m[1], +m[4] * 100 + +m[3]]); }
function gcGerar(g) {
  const p = P(), S2 = gcSusp(g), av = [], com = p.comiteSigla || p.comite, eq = 'EqEPDTIC', tec = p.tecnica ? 8 : 0, R = (+levCfg().prazo || 15) * (g.prorrog ? 2 : 1);
  let dia0 = g.dia0 || today(), prazo = Math.max(20, Math.round(+g.prazo || 120));
  if (g.modo === 'alvo') {
    if (!g.alvo) return {av: ['Informe a data-alvo de envio ao comitê.'], rows: []};
    const m = marcoPara(g.alvo, prazo, S2);
    if (m < today()) { const n = diasAte(today(), g.alvo, S2); av.push(`Para cumprir ${prazo} dias, a elaboração teria de começar em ${dt(m)}. Começando hoje, há ${n} dias até ${dt(g.alvo)}: o cronograma foi comprimido para esse prazo.`); dia0 = today(); prazo = Math.max(1, n); }
    else dia0 = m;
  }
  const dG2 = g.g2 && g.dataG2 ? diasAte(dia0, g.dataG2, S2) : null, dG3 = g.dataG3 ? diasAte(dia0, g.dataG3, S2) : null;
  const fimEq = prazo - 2 - tec; // último dia da equipe antes da instância técnica e do envio
  const rows = [], add = (etapa, a, b, resp, marco = '') => rows.push({etapa, diaIni: a, diaFim: b, resp, marco});
  // bloco 1: até a priorização; bloco 2: planejamento até a minuta
  const MIN = {kick: 2, consol: 3, prior: 3, planA: 5, planB: 4, minuta: 5}, lp = 3;
  const fit = (ini, fim, itens) => { // itens: [chave, peso]; distribui fim-ini+1 dias pelos pesos com mínimos
    const tot = fim - ini + 1, need = itens.reduce((s2, [k]) => s2 + (MIN[k] || 1), 0); let out = {}, cur = ini;
    if (tot < need) av.push(`Prazo curto: ${tot} dias para ${itens.map(i => i[2]).join(', ')}, que precisam de pelo menos ${need}.`);
    const W = itens.reduce((s2, x) => s2 + x[1], 0); let rest = Math.max(tot, need);
    itens.forEach(([k, w], i) => { const n = i === itens.length - 1 ? Math.max(MIN[k] || 1, rest) : Math.max(MIN[k] || 1, Math.round(Math.max(tot, need) * w / W)); out[k] = [cur, cur + n - 1]; cur += n; rest -= n; });
    return out;
  };
  const g2dia = dG2 !== null ? dG2 : null;
  // diagnóstico em paralelo com o levantamento
  const diagIni = 1 + 0; // após o dia 0
  const total1Fim = g.g2 ? (g2dia !== null ? g2dia - 1 : null) : null;
  // tamanho do bloco 1 por peso, se não houver data fixa do G2
  const w1 = {kick: 0.06, diag: 0.18, consol: 0.08, prior: 0.08}, w2 = {planA: 0.2, planB: 0.14, minuta: 0.12};
  const sumW = Object.values(w1).reduce((a, b) => a + b, 0) + Object.values(w2).reduce((a, b) => a + b, 0) + (g.g2 ? 0.01 : 0);
  const b1Fim = total1Fim !== null ? total1Fim : Math.round(fimEq * (Object.values(w1).reduce((a, b) => a + b, 0)) / sumW);
  // bloco 1
  const kickN = Math.max(MIN.kick, Math.round((b1Fim) * w1.kick / 0.4)), kick = [1, kickN];
  const diagMin = lp + R, diagW = Math.round(b1Fim * w1.diag / 0.4), diagN = Math.max(diagMin, diagW);
  if (diagW < diagMin) av.push(`O levantamento precisa de ${diagMin} dias (envio do ofício e ${R} dias de resposta${g.prorrog ? ', com a prorrogação' : ''}); o restante do cronograma foi ajustado.`);
  const diag = [kick[1] + 1, kick[1] + diagN];
  const r1 = fit(diag[1] + 1, Math.max(diag[1] + MIN.consol + MIN.prior, b1Fim), [['consol', 1, 'consolidação'], ['prior', 1, 'priorização']]);
  let fimB1 = r1.prior[1];
  if (g2dia !== null && fimB1 >= g2dia) av.push(`A reunião do G2 em ${dt(g.dataG2)} (dia ${g2dia}) chega antes do fim da priorização (dia ${fimB1}).`);
  const g2d = g.g2 ? (g2dia !== null && g2dia > fimB1 ? g2dia : fimB1 + 1) : null;
  const ini2 = (g2d || fimB1) + 1;
  if (ini2 > fimEq) av.push('Não sobrou prazo para o planejamento: aumente o prazo global ou reduza o levantamento.');
  const r2 = fit(ini2, Math.max(ini2 + MIN.planA + MIN.planB + MIN.minuta - 1, fimEq), [['planA', w2.planA, 'metas, indicadores e riscos'], ['planB', w2.planB, 'orçamento e pessoas'], ['minuta', w2.minuta, 'minuta']]);
  const fimMin = r2.minuta[1];
  if (fimMin > fimEq) av.push(`A minuta só fica pronta no dia ${fimMin}, depois do previsto (dia ${fimEq}); o envio ao comitê passa para o dia ${fimMin + tec + 2}.`);
  // linhas
  add(`Publicação do ato que aprova o Plano de Trabalho (marco inicial)`, 0, 0, p.autoridade === PERFIL_DEF.autoridade ? com : p.autoridade, 'G1');
  add('Reunião de alinhamento inicial da equipe', kick[0], kick[1], eq);
  for (const t of ['Avaliar os resultados do PDTIC anterior (2.1)', 'Levantar o referencial estratégico de TIC (2.2)', 'Avaliar a organização da TIC (2.3)', 'Realizar a análise SWOT (2.4)', 'Estimar a capacidade de execução (2.5)']) add(t, diag[0], diag[1], eq);
  add('Enviar o ofício-circular às unidades (2.6)', diag[0], diag[0] + lp - 1, eq);
  add(`Prazo de resposta das unidades (${R} dias${g.prorrog ? ', com prorrogação' : ''})`, diag[0] + lp, diag[1], 'Unidades');
  if (g.entrevistas) add('Realizar entrevistas com as unidades (2.7 a 2.11)', diag[0] + lp, diag[1], eq);
  if (g.oficinas) add('Realizar oficinas com as áreas de negócio', diag[0] + lp, diag[1], eq);
  add('Consolidar o inventário de necessidades e o alinhamento (2.12 e 2.13)', r1.consol[0], r1.consol[1], eq);
  add(modoI() ? 'Agrupar em iniciativas e propor a priorização (3.0 a 3.2)' : 'Propor a priorização das necessidades (3.1 e 3.2)', r1.prior[0], r1.prior[1], eq);
  if (g.g2) add(`Aprovação do inventário pelo ${com} (G2)`, g2d, g2d, com, 'G2');
  for (const t of ['Elaborar o plano de metas e ações (3.3)', 'Definir os indicadores de TI', 'Elaborar o plano de gestão de riscos (3.7)']) add(t, r2.planA[0], r2.planA[1], eq);
  for (const t of ['Elaborar o plano orçamentário e de contratações (3.5)', 'Elaborar o plano de gestão de pessoas (3.4)', 'Elaborar o plano de capacitação', 'Registrar os fatores críticos de sucesso (3.6)']) add(t, r2.planB[0], r2.planB[1], eq);
  add('Consolidar a minuta do PDTIC (3.8)', r2.minuta[0], r2.minuta[1], eq);
  let cur = fimMin + 1;
  if (tec) { add(`Manifestação técnica do ${p.tecnicaSigla || p.tecnica}`, cur, cur + tec - 1, p.tecnicaSigla || p.tecnica); cur += tec; }
  add(`Enviar a proposta para apreciação do ${com}`, cur, cur + 1, eq); const envio = cur + 1;
  if (dG3 !== null && dG3 <= envio) av.push(`A reunião do ${com} em ${dt(g.dataG3)} (dia ${dG3}) é anterior ao envio da proposta (dia ${envio}).`);
  add(`Apreciação e aprovação pelo ${com} (G3)`, dG3 !== null && dG3 > envio ? dG3 : envio + 1, dG3 !== null && dG3 > envio ? dG3 : '', com, 'G3');
  add(`Aprovação e publicação do PDTIC (${p.ato})`, '', '', p.autoridade === PERFIL_DEF.autoridade ? 'Autoridade máxima' : p.autoridade, 'pub');
  rows.forEach((r, i) => { r.ord = i; const u = x => x ? proxUtil(x) : x; r.inicio = diaDataX(dia0, r.diaIni, S2); r.fim = r.diaFim === '' ? '' : (i ? u(diaDataX(dia0, r.diaFim, S2)) : diaDataX(dia0, r.diaFim, S2)); if (r.fim && r.inicio > r.fim) r.inicio = r.fim; });
  return {av, rows, dia0, prazo: Math.max(prazo, envio), envio, S2};
}
// ===== Acompanhamento do PDTIC publicado =====
const PERIOD = {2: 'Bimestral', 3: 'Trimestral', 4: 'Quadrimestral', 6: 'Semestral'};
const PER_L = {2: 'B', 3: 'T', 4: 'Q', 6: 'S'};
const EXST = {nao_iniciada: 'Não iniciada', andamento: 'Em andamento', concluida: 'Concluída', suspensa: 'Suspensa', cancelada: 'Cancelada'};
const MSIT = {no_rumo: 'No rumo', atencao: 'Atenção', critico: 'Crítica', atingida: 'Atingida', nao_atingida: 'Não atingida'};
const MSIT_C = {no_rumo: 'ok', atencao: 'wa', critico: 'er', atingida: 'ok', nao_atingida: 'er'};
const REVT = {inclusao: 'Inclusão', alteracao: 'Alteração', exclusao: 'Exclusão'};
const REVS = {proposta: 'Proposta', aprovada: 'Aprovada pelo Comitê', rejeitada: 'Rejeitada', aplicada: 'Aplicada no planejamento'};
Object.assign(DEF, {revisao: {tipo: 'alteracao', status: 'proposta', descricao: ''}});
Object.assign(FIRST, {revisao: 'descricao'});
const acomp = () => ({per: 3, prazo: 15, ...(S.d.acomp || {})});
const exOf = id => S.c.exec.get(id) || {};
const plan$ = a => anos().reduce((s, y) => s + (+a['c_' + y] || 0) + (+a['i_' + y] || 0), 0);
function periodos() {
  const c = cfg(), m = +acomp().per || 3; if (!c.inicio || !c.fim) return [];
  const R = []; let d = new Date(c.inicio + 'T12:00:00'); const end = new Date(c.fim + 'T12:00:00'); let guard = 0;
  while (d <= end && guard++ < 40) {
    const n = new Date(d); n.setMonth(n.getMonth() + m); const f = new Date(n.getTime() - 864e5), y = d.getFullYear(), k = Math.floor(d.getMonth() / m) + 1;
    R.push({id: `${y}-${PER_L[m] || 'P'}${k}`, label: `${y} · ${PER_L[m] || 'P'}${k}`, ini: d.toISOString().slice(0, 10), fim: (f > end ? end : f).toISOString().slice(0, 10)});
    d = n;
  }
  return R;
}
const perAtual = () => { const t = today(), P = periodos(); return P.find(p => p.ini <= t && t <= p.fim) || (P.length && t > P[P.length - 1].fim ? P[P.length - 1] : P[0]); };
function sitAcao(a) {
  const e = exOf(a.id), st = e.status || 'nao_iniciada', t = today();
  if (st === 'concluida') return ['ok', 'Concluída'];
  if (st === 'cancelada') return ['', 'Cancelada'];
  if (a.fim && a.fim < t) return ['er', 'Atrasada'];
  if (st === 'nao_iniciada' && a.inicio && a.inicio < t) return ['wa', 'Início atrasado'];
  if (st === 'suspensa') return ['wa', 'Suspensa'];
  return st === 'andamento' ? ['', 'Em andamento'] : ['', 'Não iniciada'];
}
const medicoes = id => all('medicao').filter(x => x.meta === id).sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));
const ultMed = (id, ate) => medicoes(id).find(x => !ate || String(x.data || '') <= ate);
function acompKpi() {
  const AC = acoes().filter(a => exOf(a.id).status !== 'cancelada'), M = metas();
  const pctM = AC.length ? Math.round(AC.reduce((s, a) => s + (+exOf(a.id).pct || 0), 0) / AC.length) : 0;
  const IN = inicAt().filter(i => exOf(i.id).status !== 'cancelada');
  return {IN, iConc: IN.filter(i => exOf(i.id).status === 'concluida').length, AC, M, pctM, conc: AC.filter(a => exOf(a.id).status === 'concluida').length, atr: AC.filter(a => sitAcao(a)[1].includes('trasad')).length, exe: AC.reduce((s, a) => s + (+exOf(a.id).executado || 0), 0), pla: AC.reduce((s, a) => s + plan$(a), 0), semMed: M.filter(m => !medicoes(m.id).length).length, ating: M.filter(m => (ultMed(m.id) || {}).sit === 'atingida').length};
}
const perSel = () => periodos().find(p => p.id === S.per) || perAtual();
// ===== Questionário de levantamento (2.6) =====
const QTIPO = {texto: 'Texto curto', longo: 'Texto longo', unica: 'Escolha única', multipla: 'Múltipla escolha', escala: 'Escala de 1 a 5', numero: 'Número', data: 'Data'};
const GERA = {'': 'Não gera', qualquer: 'Gera (tipo a definir)', informacao: 'Gera: Informação', servico: 'Gera: Serviço de TIC', infraestrutura: 'Gera: Infraestrutura', contratacao: 'Gera: Contratação', pessoal: 'Gera: Pessoal de TIC'};
const ESC = {1: '1 · muito insatisfeito', 2: '2 · insatisfeito', 3: '3 · regular', 4: '4 · satisfeito', 5: '5 · muito satisfeito'};
const QPAD = [
  ['Q01', 'Contexto da unidade', 'Quais são os principais processos de trabalho da unidade?', 'Liste as atividades que mais ocupam a equipe.', 'longo', '', 1, ''],
  ['Q02', 'Contexto da unidade', 'Que sistemas e ferramentas de TIC a unidade usa no dia a dia?', '', 'longo', '', 0, ''],
  ['Q03', 'Dificuldades e oportunidades', 'Que informações ou relatórios vocês montam à mão ou não conseguem obter?', 'Uma necessidade por linha.', 'longo', '', 0, 'informacao'],
  ['Q04', 'Dificuldades e oportunidades', 'Que sistemas faltam, travam ou precisam evoluir?', 'Uma necessidade por linha.', 'longo', '', 0, 'servico'],
  ['Q05', 'Dificuldades e oportunidades', 'Que equipamentos, rede ou ambientes atrapalham o trabalho?', 'Uma necessidade por linha.', 'longo', '', 0, 'infraestrutura'],
  ['Q06', 'Dificuldades e oportunidades', 'Há produtos ou serviços de TIC a contratar, ou contratos a renovar no período?', 'Informe o contrato e o término, se souber.', 'longo', '', 0, 'contratacao'],
  ['Q07', 'Dificuldades e oportunidades', 'Que capacitações ou perfis de TIC a unidade precisa?', '', 'longo', '', 0, 'pessoal'],
  ['Q08', 'Dificuldades e oportunidades', 'Outras necessidades ou ideias de melhoria com uso de tecnologia', '', 'longo', '', 0, 'qualquer'],
  ['Q09', 'Avaliação dos serviços de TIC', 'Atendimento e suporte ao usuário', '', 'escala', '', 0, ''],
  ['Q10', 'Avaliação dos serviços de TIC', 'Sistemas que a unidade usa', '', 'escala', '', 0, ''],
  ['Q11', 'Avaliação dos serviços de TIC', 'Equipamentos, rede e internet', '', 'escala', '', 0, ''],
  ['Q12', 'Avaliação dos serviços de TIC', 'Comentários sobre os serviços de TIC', '', 'longo', '', 0, ''],
  ['Q13', 'Prazos e obrigações', 'Há prazos legais, decisões, auditorias ou contratos que exigem solução de TIC no período?', 'Cite a norma, decisão ou contrato.', 'longo', '', 0, 'qualquer'],
  ['Q14', 'Prioridades', 'Quais são as três prioridades de TIC da unidade?', 'Em ordem de importância.', 'longo', '', 1, '']
];
const qcfg = () => S.d.questionario || {};
const quests = () => all('quest').sort((a, b) => (+a.ordem || 0) - (+b.ordem || 0) || byCode(a, b));
const qAtivas = () => quests().filter(q => q.ativo !== false && q.sit !== 'ret' && String(q.texto || '').trim());
const rid = u => (norm(u).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'unidade');
const respOf = u => { const id = rid(u), r = S.c.resp.get(id); return r && {...r, id}; };
const vazio = v => v === undefined || v === null || (Array.isArray(v) ? !v.length : !String(v).trim());
const itensDe = v => String(v || '').split(/\n+/).map(x => x.replace(/^\s*[-*•\d.)]+\s*/, '').trim()).filter(x => x.length > 2);
const fmtResp = (q, v) => vazio(v) ? '' : Array.isArray(v) ? v.join('; ') : q.tipo === 'escala' ? (ESC[v] || v) : q.tipo === 'data' ? dt(v) : String(v);
Object.assign(DEF, {quest: {tipo: 'longo', gera: '', obrig: '', bloco: '', texto: ''}});
Object.assign(FIRST, {quest: 'texto'});
const P_IMP = 'Você apoia a equipe que elabora o PDTIC de um órgão público brasileiro. O texto abaixo é parte de um PDTIC anterior ou do relatório de resultados dele. Extraia as metas e as ações, com a situação de cada uma quando o texto informar. Responda somente com um objeto JSON válido, sem texto antes ou depois, no formato {"itens":[{"codigo":"código se houver","descricao":"meta ou ação, como está no texto","tipo":"meta|acao","meta":"código da meta a que a ação pertence, se houver","situacao":"concluída|parcial|não iniciada|cancelada|","execucao":"percentual se houver","justificativa":"observação do texto, se houver"}]}. Não invente itens nem situações: deixe vazio o que o texto não informar. Texto: ';
async function criarNec(base, src) {
  if (ro() || locked()) return;
  const [codigo] = await nextCode(1), id = nid();
  await put('nec', id, {status: 'registrada', g: 3, u: 3, t: 3, alin: [], deps: [], criado: now(), por: S.uid || '', tipo: '', unidade: '', ...base, codigo});
  if (src) await upd(src[0], src[1], {necId: id});
  UI.toast(`${codigo} criada no inventário`);
  return id;
}
const unTIC = () => unids().find(u => /tecnologia|\btic\b|\bti\b/i.test(u)) || '';
const tipoDe = s => { const x = norm(s); return x.startsWith('info') ? 'informacao' : x.startsWith('serv') ? 'servico' : x.startsWith('infra') ? 'infraestrutura' : x.startsWith('contrat') ? 'contratacao' : x.startsWith('pess') ? 'pessoal' : ''; };
const origemDe = s => { const x = norm(s); return /pdtic|anterior/.test(x) ? 'anterior' : x.startsWith('organ') ? 'organizacao' : x.startsWith('swot') ? 'swot' : /doc|audit|refer/.test(x) ? 'referencia' : /levant|area/.test(x) || !x ? 'levantamento' : 'outra'; };
const unMatch = s => unids().find(u => norm(u) === norm(s)) || cut(s, 120);

// IA
const P_NEC = 'Você apoia a equipe que elabora o PDTIC de um órgão público brasileiro, seguindo o Guia de PDTIC do SISP. Analise a necessidade de TIC e responda somente com um objeto JSON válido, sem texto antes ou depois, no formato {"tipo":"informacao|servico|infraestrutura|contratacao|pessoal","motivoTipo":"até 25 palavras","titulo":"título claro de até 12 palavras","objetivos":[{"id":"id de um objetivo da lista","justificativa":"até 25 palavras"}],"derivadas":[{"titulo":"até 12 palavras","tipo":"um dos tipos","motivo":"até 20 palavras"}]}. Tipos: informacao = dados, relatórios ou painéis para decidir ou executar processos; servico = sistema ou serviço de TIC novo ou evoluído; infraestrutura = equipamentos, rede, nuvem, armazenamento ou ambientes; contratacao = contrato de produto ou serviço de TIC; pessoal = pessoas, perfis ou capacitação. Regras: no máximo 3 objetivos, só da lista e só com relação clara; no máximo 3 derivadas, apenas as que a necessidade exige para ser atendida; não invente fatos; escreva em português do Brasil. Dados: ';
const P_AL = 'Você apoia a equipe que elabora o PDTIC de um órgão público brasileiro. Para cada necessidade, indique de 1 a 3 objetivos estratégicos da lista com relação clara e uma justificativa curta. Responda somente com um objeto JSON válido, sem texto antes ou depois, no formato {"sugestoes":[{"id":"id da necessidade","objetivos":[{"id":"id do objetivo","justificativa":"até 25 palavras"}]}]}. Use apenas ids fornecidos; se nenhum objetivo tiver relação clara, devolva a lista vazia. Escreva em português do Brasil. Dados: ';
const objList = () => objs().map(o => ({id: o.id, codigo: o.codigo, descricao: o.descricao, origem: o.origem}));
// Pedido à IA: o formato vem no início (no próprio prompt), um exemplo e o lembrete do formato vêm no fim, depois dos dados,
// porque ferramentas de chat tendem a esquecer instruções que ficam antes de um bloco longo de dados.
const IA_MAX = 3;
const IA_EX = {
  meta: '{"propostas":[{"id":"k3x9q","meta":{"descricao":"Receber pela internet todas as solicitações de agendamento","indicador":"Solicitações recebidas pelo sistema","alvo":"100%","prazo":"2028-12-31"},"acoes":[{"descricao":"Contratar o sistema de agendamento","tipo":"contratacao","horas":120},{"descricao":"Implantar e treinar as unidades","tipo":"projeto","horas":200}]}]}',
  imp: '{"itens":[{"codigo":"M01","descricao":"Ampliar a oferta de serviços digitais","tipo":"meta","meta":"","situacao":"parcial","execucao":"60","justificativa":""},{"codigo":"M01.1","descricao":"Contratar a plataforma de serviços","tipo":"acao","meta":"M01","situacao":"concluída","execucao":"100","justificativa":""}]}',
  nec: '{"tipo":"servico","motivoTipo":"Pede um sistema novo para a unidade","titulo":"Sistema de agendamento de salas","objetivos":[{"id":"o7p2w","justificativa":"Leva o atendimento para a internet"}],"derivadas":[]}',
  al: '{"sugestoes":[{"id":"k3x9q","objetivos":[{"id":"o7p2w","justificativa":"Leva o atendimento para a internet"}]},{"id":"m5t1z","objetivos":[]}]}'
};
const IA_FIM_JSON = 'Responda somente com o objeto JSON no formato indicado no início, sem comentários e sem texto antes ou depois. Use apenas os ids que aparecem nos dados. Os valores do exemplo são ilustrativos: não os copie.';
const IA_FIM_TXT = 'Responda somente com o texto da seção, entre uma linha com <<<INÍCIO>>> e uma linha com <<<FIM>>>, sem comentários antes ou depois.';
const pedidoIA = (P, dados, k) => `${P}${dados}\n\n${k === 'sec' ? IA_FIM_TXT : `Exemplo de resposta no formato certo (valores ilustrativos):\n${IA_EX[k]}\n\n${IA_FIM_JSON}`}`;
const pedidoCorrecao = (erros, k) => `Sua resposta anterior não seguiu o formato pedido:\n- ${erros.slice(0, 15).join('\n- ')}${erros.length > 15 ? `\n- e mais ${erros.length - 15} problemas` : ''}\n\nReenvie a resposta completa, já corrigida. ${k === 'sec' ? IA_FIM_TXT : IA_FIM_JSON}`;
function jsonDaResposta(t) {
  const s = String(t || '').replace(/```(?:json)?/gi, ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) throw {code: 'formato', erros: ['A resposta não traz um objeto JSON (o trecho entre { e }).']};
  const j = s.slice(a, b + 1);
  try { return JSON.parse(j); } catch (e) {
    try { return JSON.parse(j.replace(/[“”]/g, '"')); } catch (e2) { throw {code: 'formato', erros: ['O JSON da resposta está mal formado (' + cut(e.message, 120) + ').']}; }
  }
}
function textoDaResposta(t) {
  const s = String(t || ''), m = s.match(/<<<\s*IN[IÍ]CIO\s*>>>([\s\S]*?)(?:<<<\s*FIM\s*>>>|$)/i);
  return (m ? m[1] : s).trim();
}
const dataIA = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(Date.parse(s));
const listaIA = (v, k) => Array.isArray(v && v[k]) ? v[k] : null;
// Conferência do conteúdo: cada problema vira uma frase que a própria IA entende no pedido de correção.
const IA_CONF = {
  meta(v, x) {
    const L = listaIA(v, 'propostas'); if (!L) return ['Falta a lista "propostas".'];
    const E = [];
    L.forEach((p, i) => {
      const q = `propostas[${i}]`, m = (p && p.meta) || {}, A = Array.isArray(p && p.acoes) ? p.acoes : [];
      if (!p || !x.ids.has(p.id)) E.push(`${q}: o id "${p && p.id}" não é de nenhuma necessidade enviada.`);
      if (!String(m.descricao || '').trim()) E.push(`${q}: falta a descrição da meta.`);
      if (!dataIA(m.prazo)) E.push(`${q}: o prazo "${m.prazo || ''}" não está no formato AAAA-MM-DD.`);
      else if ((x.inicio && m.prazo < x.inicio) || (x.fim && m.prazo > x.fim)) E.push(`${q}: o prazo ${m.prazo} fica fora da vigência (${x.inicio} a ${x.fim}).`);
      if (!A.length || A.length > 3) E.push(`${q}: são esperadas de 1 a 3 ações (vieram ${A.length}).`);
      A.forEach((a, j) => { if (!a || !String(a.descricao || '').trim()) E.push(`${q}.acoes[${j}]: falta a descrição.`); if (!a || !TIPO_ACAO[a.tipo]) E.push(`${q}.acoes[${j}]: o tipo "${a && a.tipo}" não é um dos permitidos (${Object.keys(TIPO_ACAO).join(', ')}).`); });
    });
    return E;
  },
  imp(v) {
    const L = listaIA(v, 'itens'); if (!L) return ['Falta a lista "itens".'];
    const E = [], SIT = ['concluída', 'parcial', 'não iniciada', 'cancelada', ''];
    L.forEach((it, i) => {
      if (!it || !String(it.descricao || '').trim()) E.push(`itens[${i}]: falta a descrição.`);
      if (it && !['meta', 'acao'].includes(it.tipo)) E.push(`itens[${i}]: o tipo "${it.tipo}" deve ser meta ou acao.`);
      if (it && !SIT.includes(String(it.situacao ?? ''))) E.push(`itens[${i}]: a situação "${it.situacao}" deve ser concluída, parcial, não iniciada, cancelada ou vazia.`);
    });
    return E;
  },
  nec(v, x) {
    const E = [];
    if (!v || !TIPOS[v.tipo]) E.push(`o tipo "${v && v.tipo}" não é um dos permitidos (${Object.keys(TIPOS).join(', ')}).`);
    if (!String((v && v.titulo) || '').trim()) E.push('falta o título.');
    const O = Array.isArray(v && v.objetivos) ? v.objetivos : [], D = Array.isArray(v && v.derivadas) ? v.derivadas : [];
    if (O.length > 3) E.push(`são no máximo 3 objetivos (vieram ${O.length}).`);
    O.forEach((o, i) => { if (!o || !x.objs.has(o.id)) E.push(`objetivos[${i}]: o id "${o && o.id}" não está na lista de objetivos enviada.`); });
    if (D.length > 3) E.push(`são no máximo 3 derivadas (vieram ${D.length}).`);
    D.forEach((d, i) => { if (!d || !TIPOS[d.tipo]) E.push(`derivadas[${i}]: o tipo "${d && d.tipo}" não é um dos permitidos.`); });
    return E;
  },
  al(v, x) {
    const L = listaIA(v, 'sugestoes'); if (!L) return ['Falta a lista "sugestoes".'];
    const E = [];
    L.forEach((g, i) => {
      if (!g || !x.ids.has(g.id)) E.push(`sugestoes[${i}]: o id "${g && g.id}" não é de nenhuma necessidade enviada.`);
      const O = Array.isArray(g && g.objetivos) ? g.objetivos : [];
      if (O.length > 3) E.push(`sugestoes[${i}]: são no máximo 3 objetivos (vieram ${O.length}).`);
      O.forEach((o, j) => { if (!o || !x.objs.has(o.id)) E.push(`sugestoes[${i}].objetivos[${j}]: o id "${o && o.id}" não está na lista de objetivos enviada.`); });
    });
    return E;
  }
};
// Pergunta, confere e, se a resposta não conferir, pede a correção (até IA_MAX tentativas). Depois da última,
// devolve o que veio: as telas aproveitam só os itens que conferem. A IA por copiar e colar recebe também o
// pedido de correção curto, para colar na mesma conversa da ferramenta.
async function perguntarIA(k, P, dados, ctx = {}, o = {}) {
  const pedido = pedidoIA(P, dados, k);
  let anterior = '', erros = [], curto = '';
  for (let n = 1; n <= IA_MAX; n++) {
    const prompt = n === 1 ? pedido : `${pedido}\n\nSua resposta anterior foi:\n${cut(anterior, 20000)}\n\n${curto}`;
    const r = await S.ai(prompt, {modelTier: 'default', curto, erros, tentativa: n, titulo: o.titulo || ''});
    anterior = String((r && r.text) || '');
    try {
      if (k === 'sec') { const t = textoDaResposta(anterior); if (t) return t; throw {code: 'vazio', erros: ['A resposta veio vazia.']}; }
      const v = jsonDaResposta(anterior);
      erros = IA_CONF[k](v, ctx);
      if (!erros.length || n === IA_MAX) return v;
    } catch (e) { if (!e || !e.erros || n === IA_MAX) throw e; erros = e.erros; }
    curto = pedidoCorrecao(erros, k);
  }
}
// Texto longo dividido em partes, nos limites de parágrafo, para caber numa mensagem das ferramentas de chat.
function partesIA(t, max = 15000) {
  const P = [], B = String(t || '').split(/\n{2,}/); let atual = '';
  for (const b of B) {
    if (atual && (atual.length + b.length + 2) > max) { P.push(atual); atual = ''; }
    if (b.length > max) { for (let i = 0; i < b.length; i += max) P.push(b.slice(i, i + max)); continue; }
    atual = atual ? atual + '\n\n' + b : b;
  }
  if (atual) P.push(atual);
  return P;
}
const rgtDe = v => { const x = norm(v); return /transf/.test(x) ? 'transform' : /grow/.test(x) ? 'grow' : /run/.test(x) ? 'run' : ''; };
const nextInic = () => 'I-' + String(Math.max(0, ...all('inic').map(i => /^I-\d+$/.test(i.codigo || '') ? +i.codigo.slice(2) : 0)) + 1).padStart(2, '0');
async function inicAdd(base) { const id = nid(); S.focus = {id: `f-inic-${id}-titulo`, t: Date.now()}; await put('inic', id, {codigo: nextInic(), titulo: '', escopo: '', resp: '', gerente: '', rgt: '', necs: [], ...base}); return id; }
const TEC_RES = {favoravel: 'Favorável', ressalvas: 'Favorável com ressalvas', desfavoravel: 'Desfavorável'};
// capa, expediente e histórico de versões do modelo próprio
const comiteL = () => String(P().comiteMembros || '').split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(.+?)\s+[–—-]\s+(.+)$/); return m ? [m[1].trim(), m[2].trim()] : [x, '']; });
const equipeOrd = () => all('equipe').sort((a, b) => (({coord: 0, subst: 1})[a.papel] ?? 2) - (({coord: 0, subst: 1})[b.papel] ?? 2) || String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
const dirigente = () => { const p = P(), pt = S.d.pt || {}, outro = String(pt.portAssNome || '').trim(); return outro ? {nome: outro, cargo: String(pt.portAssCargo || '').trim() || p.autoridade, art: pt.portAssArt === 'A' ? 'A' : 'O', outro: true} : {nome: p.autoridadeNome, cargo: p.autoridade, art: p.autoridadeArt === 'A' ? 'A' : 'O', outro: false}; };
const funcaoEq = e => e.funcao || ({coord: 'Coordenador', subst: 'Coordenador-substituto'})[e.papel] || '';
// --- 2.1 · relatório de avaliação do PDTIC anterior
const ANT_GRP = [['atendido', 'Atendidos', ['concluida', 'absorvida']], ['parcial', 'Atendidos com pendências', ['concluida_pend']], ['pendente', 'Pendentes', ['execucao', 'nao_iniciada', 'suspensa']], ['encerrado', 'Encerrados sem atendimento', ['cancelada', 'fora']], ['avaliar', 'Sem avaliação concluída', ['', 'seminfo']]];
const antGrp = i => (ANT_GRP.find(g => g[2].includes(antSt(i))) || ANT_GRP[4])[0];
const antNecCods = i => { const ids = [...Object.values(antNecs(i)), i.necId].filter(id => id && S.c.nec.has(id)); return [...new Set(ids)].map(id => S.c.nec.get(id).codigo).join(', '); };
const antNome = () => (S.d.anterior || {}).plano || `${P().sigla} anterior`;
// --- Frentes do Diagnóstico e Caderno de Trabalho (DOCX para a equipe, importável)
const FRE_T = {coord: 'Coordenação (sem quadros)', anterior: 'Resultados do plano anterior', referencial: 'Referencial e SWOT', organizacao: 'Organização da TIC', lev_central: 'Levantamento: unidades centrais', lev_reg: 'Levantamento: unidades regionais', consolidacao: 'Consolidação (sem quadros)'};
const F_FRE = [['ordem', 'Nº', 'num'], ['nome', 'Frente', 'txt'], ['tipo', 'Quadros do caderno', 'sel', FRE_T], ['resp', 'Responsável', 'txt'], ['apoio', 'Apoio', 'txt'], ['entrega', 'Entrega', 'txt'], ['prazo', 'Prazo', 'date']];
const FRE_Q = {anterior: ['ant'], referencial: ['obj', 'swot'], organizacao: ['pes', 'con', 'ati', 'comp'], lev_central: ['camp', 'nec'], lev_reg: ['camp', 'nec']};
const frentes = () => all('frente').sort((a, b) => (+a.ordem || 99) - (+b.ordem || 99) || String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
const regional = u => /\bPRT\b|regi[aã]o|regional/i.test(String(u || ''));
const keyDe = (M, v) => { const x = norm(v); if (!x) return ''; const E = Object.entries(M); const e = E.find(([k, l]) => k && (norm(k) === x || norm(l) === x)) || E.find(([k, l]) => k && x.length > 3 && (norm(l).startsWith(x) || x.startsWith(norm(l)))); return e ? e[0] : null; };
const multiDe = (M, v) => [...new Set(String(v || '').split(/[;\n]+/).map(t => keyDe(M, t.trim())).filter(Boolean))];
const numDe = (v, lo, hi) => { const n = brNum(v); return n === '' ? '' : Math.min(hi, Math.max(lo, Math.round(n))); };
const dataDe = v => { const t = String(v || '').trim(); let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return t.slice(0, 10); m = t.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/); if (!m) return ''; let y = m[3] ? +m[3] : new Date().getFullYear(); if (y < 100) y += 2000; const d = `${y}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`; return !m[3] && Date.parse(d) < Date.now() - 180 * 864e5 ? `${y + 1}${d.slice(4)}` : d; };
const SEL = (F, k) => (F.find(x => x[0] === k) || [])[3] || {};
const cadSet = (o, k, v) => { if (v !== '' && v !== null && v !== undefined && !(Array.isArray(v) && !v.length)) o[k] = v; };
Object.assign(FIRST, {ind: 'nome', indmed: 'periodo'});
const IND_TIPO = {percentual: 'Percentual (%)', nivel: 'Nível de maturidade', numero: 'Número absoluto', indice: 'Índice'};
const IND_POL = {maior: 'Quanto maior, melhor', menor: 'Quanto menor, melhor'};
const IND_PER = {mensal: 'Mensal', trimestral: 'Trimestral', semestral: 'Semestral', anual: 'Anual'};
const IND_MST = {'': 'Metas a propor', proposta: 'Metas propostas', aprovada: 'Metas aprovadas pelo comitê'};
const inds = () => all('ind').sort(byCode);
const indBase = x => [x.base, x.base && x.baseData ? `(${x.baseData})` : ''].filter(Boolean).join(' ');
const petiNome = () => (S.d.peti || {}).nome || 'PETI vigente';
const objTI = () => objs().filter(o => o.origem === 'TIC');
const indMeds = id => all('indmed').filter(x => x.ind === id).sort((a, b) => String(a.periodo || '').localeCompare(String(b.periodo || '')));
const indNum = v => { const m = String(v ?? '').replace(/\s/g, '').match(/-?\d+(?:[.,]\d+)?/); return m ? +m[0].replace(',', '.') : null; };
const indSem = x => anos().filter(y => !String(x['m_' + y] || '').trim());
function indSit(x, md) {
  const y = String(md.periodo || md.data || '').match(/\d{4}/), mt = y ? indNum(x['m_' + y[0]]) : null, v = indNum(md.valor);
  if (v === null || mt === null) return ['', 'sem meta para comparar'];
  const ok = x.pol === 'menor' ? v <= mt : v >= mt; return [ok ? 'ok' : 'er', ok ? 'meta atingida' : x.pol === 'menor' ? 'acima do limite da meta' : 'abaixo da meta'];
}
function indChecks() {
  const I = inds(); if (!I.length && !objTI().length) return [];
  const ys = anos(), M = metas();
  return [
    {c: 'V30', t: 'Indicador de TI sem meta em algum exercício do ciclo', sev: 'b', n: I.filter(x => indSem(x).length).length, go: 'indicadores'},
    {c: 'V31', t: 'Objetivo de TI do PETI sem indicador', sev: 'a', n: objTI().filter(o => !I.some(x => x.obj === o.id)).length, go: 'indicadores'},
    {c: 'V32', t: 'Indicador de TI sem fórmula ou método de cálculo', sev: 'a', n: I.filter(x => !String(x.formula || '').trim()).length, go: 'indicadores'},
    ...(I.length && M.length ? [{c: 'V33', t: 'Nenhuma meta do PDTIC vinculada a indicador de TI', sev: 'a', n: M.some(m => m.ind) ? 0 : 1, go: 'metas'}] : [])
  ].filter(x => ys.length || x.c !== 'V30');
}
const nextInd = () => 'ITI ' + String(Math.max(0, ...inds().map(x => +(String(x.codigo || '').match(/(\d+)\s*$/) || [0, 0])[1])) + 1).padStart(2, '0');
Object.assign(FIRST, {comp: 'competencia', cap: 'titulo'});
Object.assign(DEF, {comp: {prio: 'media', origem: 'acao', atual: 2, req: 4, pessoas: 1}, cap: {tipo: 'curso', modal: 'ead', vagas: 1, sit: 'planejada'}});
const COMP_ORIG = {acao: 'Ação ou meta do PDTIC', nec: 'Necessidade do inventário', peti: 'Objetivo do PETI', swot: 'Fraqueza da SWOT', tendencia: 'Tendência tecnológica', norma: 'Exigência normativa'};
const PRIO = {alta: 'Alta', media: 'Média', baixa: 'Baixa'};
const CAP_TIPO = {curso: 'Curso', certificacao: 'Certificação', evento: 'Evento técnico externo', interno: 'Treinamento interno ou multiplicação', trilha: 'Trilha EaD', pos: 'Pós-graduação'};
const MODAL = {ead: 'EaD', presencial: 'Presencial', hibrido: 'Híbrido'};
const CAP_SIT = {planejada: 'Planejada', contratacao: 'Em contratação', andamento: 'Em andamento', concluida: 'Concluída', cancelada: 'Cancelada'};
const comps = () => all('comp').sort((a, b) => ({alta: 0, media: 1, baixa: 2}[a.prio] ?? 1) - ({alta: 0, media: 1, baixa: 2}[b.prio] ?? 1) || ((+b.req || 0) - (+b.atual || 0)) - ((+a.req || 0) - (+a.atual || 0)));
const caps = () => all('cap').sort(byCode);
const capAtivas = () => caps().filter(c => c.sit !== 'cancelada');
const capTot = c => (+c.vagas || 0) * (+c.custoUn || 0);
const capCusto = y => capAtivas().filter(c => String(c.ano) === String(y)).reduce((s2, c) => s2 + capTot(c), 0);
const lacuna = c => Math.max(0, (+c.req || 0) - (+c.atual || 0));
const compCaps = id => capAtivas().filter(c => c.comp === id);
const nextCap = () => 'CAP-' + String(Math.max(0, ...caps().map(c => +(String(c.codigo || '').match(/(\d+)\s*$/) || [0, 0])[1])) + 1).padStart(2, '0');
const servTIC = () => { const v = +((S.d.capcfg || {}).servidores); return v > 0 ? v : all('pes').filter(p => p.vinculo === 'servidor').reduce((s2, p) => s2 + (+p.qtd || 0), 0); };
function capChecks() {
  const C = comps(), K = capAtivas(), cf = S.d.capcfg || {}; if (!C.length && !K.length) return [];
  return [
    {c: 'V34', t: 'Lacuna de competência de prioridade alta sem ação de capacitação', sev: 'b', n: C.filter(c => c.prio === 'alta' && lacuna(c) > 0 && !compCaps(c.id).length).length, go: 'capacitacao'},
    {c: 'V35', t: 'Ação de capacitação sem exercício, vagas ou carga horária', sev: 'a', n: K.filter(c => !c.ano || !(+c.vagas) || !(+c.carga)).length, go: 'capacitacao'},
    {c: 'V36', t: 'Custo de capacitação acima do limite anual', sev: 'a', n: anos().filter(y => +cf['teto_' + y] && capCusto(y) > +cf['teto_' + y]).length, go: 'capacitacao'}
  ];
}
Object.assign(FIRST, {reun: 'data'});
const REU_T = {g1: 'G1 · Plano de Trabalho', ck2: 'Checkpoint do inventário', g2: 'G2 · Inventário de necessidades', tec: 'Manifestação técnica da minuta', g3: 'G3 · Minuta do PDTIC', acomp: 'Acompanhamento da execução', outra: 'Outro assunto'};
const REU_TEC = new Set(['ck2', 'tec']);
const REU_SIT = {agendada: 'Agendada', realizada: 'Realizada', cancelada: 'Cancelada'};
const REU_DEC = {'': 'A registrar', ...DEC, sem: 'Sem deliberação (informativa)'};
const REU_GATE = {g1: 'aprovacao1', g2: 'aprovacao', tec: 'aprovacao3', g3: 'aprovacao3'};
const reuns = () => all('reun').sort((a, b) => String(a.data || '9999').localeCompare(String(b.data || '9999')) || String(a.hora || '').localeCompare(String(b.hora || '')));
const reuInst = r => { const p = P(), t = r.inst === 'tecnica'; return {t, sig: t ? (p.tecnicaSigla || p.tecnica || 'Instância técnica') : (p.comiteSigla || p.comite), nome: t ? (p.tecnica || 'Instância técnica') : p.comite, membros: t ? p.tecnicaMembros : p.comiteMembros}; };
const membrosL = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
function pautaPadrao(tp) {
  const p = P(), cs = cicloS(), k = levKpi(), N = ativas().length, tec = p.tecnicaSigla || p.tecnica, I = inds();
  return ({
    g1: ['Abertura e verificação de quórum', `Apresentação do Plano de Trabalho para elaboração do ${cs} pela coordenação da Equipe de Elaboração`, 'Verificação de conformidade do Plano de Trabalho', 'Deliberação sobre o Plano de Trabalho (gate G1)', 'Encaminhamentos e encerramento'],
    ck2: ['Abertura', `Situação do Diagnóstico e participação das unidades${k.alvo ? ` (${k.resp} de ${k.alvo}, ${k.part}%)` : ''}`, `Inventário consolidado de necessidades${N ? ` (${N} necessidades)` : ''}`, 'Critérios e proposta de priorização', 'Recomendações à Equipe de Elaboração', 'Encaminhamentos'],
    g2: ['Abertura e verificação de quórum', `Resultados do ${p.sigla} anterior`, `Inventário consolidado de necessidades${N ? ` (${N} necessidades)` : ''}`, 'Critérios de priorização', 'Deliberação sobre o inventário (gate G2)', 'Encaminhamentos e encerramento'],
    tec: ['Abertura', `Apresentação da minuta do ${cs} pela Equipe de Elaboração`, 'Análise técnica: conformidade, metas e ações, orçamento, pessoas, capacitação e riscos', ...(I.length ? [`Indicadores de TI do ${petiNome()} e metas propostas`] : []), 'Deliberação sobre a manifestação técnica', 'Encaminhamentos'],
    g3: ['Abertura e verificação de quórum', `Apresentação da minuta do ${cs}`, ...(tec ? [`Manifestação técnica do ${tec}`] : []), ...(I.length ? [`Metas dos indicadores de TI do ${petiNome()} para ${eList(anos())}`] : []), `Deliberação sobre a minuta (gate G3) e encaminhamento ${p.autoridadeArt === 'A' ? 'à' : 'ao'} ${p.autoridade}`, 'Encaminhamentos e encerramento'],
    acomp: ['Abertura', `Relatório de acompanhamento da execução do ${cs}`, 'Medição das metas e dos indicadores de TI', 'Riscos e ajustes propostos', 'Deliberações e encaminhamentos'],
    outra: ['Abertura', '[Assunto]', 'Encaminhamentos']
  })[tp] || [];
}
const reuEquipe = () => equipeOrd().filter(e => e.papel === 'coord' || e.papel === 'subst').map(e => `${e.nome} – ${funcaoEq(e) || PAPEL[e.papel] || ''} da Equipe de Elaboração`).join('\n');
function gateSt(tp) { const g = tp === 'g1' ? S.d.g1 : tp === 'g2' ? S.d.g2 : tp === 'g3' ? S.d.g3 : tp === 'tec' ? S.d.tec : null; if (!g || !g.data) return ''; return tp === 'tec' ? `${TEC_RES[g.resultado] || 'Registrada'} em ${dt(g.data)}` : `${DEC[g.status] || g.status || 'Registrado'} em ${dt(g.data)}`; }
const verifDe = tp => tp === 'g1' ? checks1() : (tp === 'ck2' || tp === 'g2') ? checks() : tp === 'tec' ? checks3().filter(c => c.c !== 'V29') : tp === 'g3' ? checks3() : [];
// --- Cobrança e lembretes às unidades (2.6)
const COB_ET = {l1: '1º lembrete ao ponto focal', l2: '2º contato (telefone ou Teams)', tit: 'Comunicação ao titular da unidade', val: 'Pedido de validação da lista'};
const cobCfg = () => { const l = levCfg(); return {cob1: +l.cob1 || 7, cob2: +l.cob2 || 12, prazoVal: +l.prazoVal || 5, assin: l.assin || `${l.coord || (equipeOrd().find(e => e.papel === 'coord') || {}).nome || '[Nome]'}\nCoordenador da Equipe de Elaboração do ${cicloS()}`, cc: l.cc || ''}; };
const cobFeitos = c => new Set((c.lembretes || []).map(x => x.e));
const titularDe = c => c.titular || (/^PRT\b/.test(c.unidade || '') ? `Procurador(a)-Chefe da ${c.unidade}` : `Titular da unidade ${c.unidade}`);
function cobProx(c) {
  const st = campSt(c)[2], F = cobFeitos(c), cf = cobCfg(), hj = today();
  if (st === 'disp' || st === 'val' || st === 'nc') return null;
  if (st === 'resp') return F.has('val') ? null : {e: 'val', em: hj, hoje: true};
  const pz = campPrazo(c);
  if (pz && pz < hj) return F.has('tit') ? null : {e: 'tit', em: addDias(pz, 1), hoje: true};
  const d1 = addDias(c.enviado, cf.cob1), d2 = addDias(c.enviado, cf.cob2);
  if (!F.has('l1')) return {e: 'l1', em: d1, hoje: d1 <= hj};
  if (!F.has('l2')) return {e: 'l2', em: d2, hoje: d2 <= hj};
  return pz ? {e: 'tit', em: addDias(pz, 1), hoje: false} : null;
}
const primNome = t => String(t || '').split(/\s+[–—-]\s+|,|\(/)[0].trim();
function cobTexto(c, e) {
  const l = levCfg(), cf = cobCfg(), p = P(), pz = campPrazo(c), cs = cicloS(), hj = today(), dr = pz ? dDif(hj, pz) : null;
  const of = l.oficio ? `, solicitado pelo Ofício-Circular nº ${l.oficio}${l.data ? ', de ' + dt(l.data) : ''},` : '';
  const sauda = e === 'tit' ? `${c.titular ? 'Excelentíssimo(a) Senhor(a) ' + primNome(c.titular) : /^PRT\b/.test(c.unidade || '') ? 'Excelentíssimo(a) Senhor(a) Procurador(a)-Chefe' : 'Senhor(a) titular da unidade'},` : `Prezado(a) ${primNome(c.focal) || 'colega'},`;
  const fim = `\n\nAtenciosamente,\n${cf.assin}`;
  if (e === 'l1') return {a: `${cs} – lembrete: levantamento de necessidades de TIC (${c.unidade})`, b: `${sauda}\n\nLembramos que a resposta da ${c.unidade} ao levantamento de necessidades de tecnologia da informação e comunicação para o ${cs}${of} deve ser enviada até ${dt(pz)}${dr !== null && dr >= 0 ? ` (${dr === 0 ? 'hoje' : dr === 1 ? 'amanhã' : 'faltam ' + dr + ' dias'})` : ''}.\n\nA resposta de cada unidade é o que garante que suas necessidades entrem no inventário e na priorização do plano. Se a resposta já foi enviada, por favor desconsidere esta mensagem.\n\nSe for mais prático, podemos registrar as necessidades numa conversa rápida de 30 minutos. É só responder a este e-mail com uma sugestão de horário.${fim}`};
  if (e === 'l2') return {a: `${cs} – levantamento de necessidades de TIC: prazo em ${dt(pz)} (${c.unidade})`, b: `${sauda}\n\nConforme nosso contato, reforçamos que o prazo para a resposta da ${c.unidade} ao levantamento de necessidades de TIC para o ${cs}${of} termina em ${dt(pz)}.\n\nPara facilitar, propomos registrar as necessidades em uma conversa de 30 minutos, por Teams, ainda nesta semana. Basta indicar o melhor horário. Nos termos do art. 8º da ${l.ato || 'portaria de designação'}, o prazo pode ser prorrogado uma única vez, mediante justificativa dirigida ao Coordenador da Equipe, mas a conversa costuma ser mais rápida.${fim}`};
  if (e === 'tit') { const nv = addDias(hj, 5); return {a: `${cs} – levantamento de necessidades de TIC: resposta pendente da ${c.unidade}`, b: `${sauda}\n\nInformo que o prazo para a resposta da ${c.unidade} ao levantamento de necessidades de tecnologia da informação e comunicação para o ${cs}${of} encerrou-se em ${dt(pz)}, nos termos do art. 8º da ${l.ato || 'portaria de designação'}, sem que as informações tenham sido recebidas.\n\nSolicito o apoio de Vossa Excelência para que a resposta seja encaminhada até ${dt(nv)}, ou para que seja indicado um servidor para uma entrevista de 30 minutos com a Equipe de Elaboração até essa data.\n\nSem a manifestação da unidade, a Equipe registrará como necessidades presumidas, sujeitas a validação posterior, as pendências do plano anterior e as demandas já conhecidas da ${c.unidade}.${fim}`}; }
  const N = campNecs(c.unidade), lim = addDias(hj, cf.prazoVal);
  return {a: `${cs} – validação das necessidades da ${c.unidade}`, b: `${sauda}\n\nAgradecemos a participação da ${c.unidade} no levantamento de necessidades de TIC para o ${cs}. Segue a lista consolidada pela Equipe de Elaboração (${N.length} ${N.length === 1 ? 'necessidade' : 'necessidades'}):\n\n${N.map(n => `• ${n.codigo} – ${n.titulo || ''}`).join('\n') || '• [lista]'}\n\nPedimos a gentileza de conferir se a lista está completa e fiel ao que foi informado e de responder até ${dt(lim)}. Sem manifestação até essa data, a lista será considerada validada.${fim}`};
}
const cobDest = (c, e) => e === 'tit' ? (c.titularEmail || '') : (c.focalEmail || ((String(c.focal || '').match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0] || ''));
const mailto = (to, a, b, cc) => `mailto:${encodeURIComponent(to || '')}?subject=${encodeURIComponent(a)}${cc ? '&cc=' + encodeURIComponent(cc) : ''}&body=${encodeURIComponent(b)}`;
// --- 3.10 Minuta da portaria de aprovação e publicação do PDTIC
const pubmin = () => ({anexo: true, anexoInd: true, ...(S.d.pubmin || {})});
async function antGerar(id) {
  const i = S.c.ant.get(id); if (!i || ro() || locked() || !ANT_GERA.has(antDec(i))) return 0;
  const L = itensDe(i.pendencias), ref = `${i.codigo || ''} ${i.descricao || ''}`.trim(), rec = ANT_DEC[antDec(i)], resp = i.responsavel ? ` Responsável no ciclo anterior: ${i.responsavel}.` : '';
  if (!L.length) { if (i.necId && S.c.nec.has(i.necId)) return 0; await criarNec({titulo: cut(i.descricao, 160) || 'Pendência do PDTIC anterior', descricao: cut([i.escopo, i.justificativa].filter(Boolean).join('\n\n'), 2000), problema: `Recomendação do ciclo anterior: ${rec}.${resp}`, origem: 'anterior', origemRef: i.codigo || ''}, ['ant', id]); return 1; }
  const m = {...antNecs(i)}; let n = 0;
  for (const [k, t] of L.entries()) {
    if (m[k] && S.c.nec.has(m[k])) continue;
    m[k] = await criarNec({titulo: cut(t, 160), descricao: `Demanda pendente de ${cut(ref, 300)}.`, problema: `Recomendação do ciclo anterior: ${rec}.${resp}`, origem: 'anterior', origemRef: i.codigo || ''});
    if (!m[k]) break; n++; if (n % 10 === 0) await sleep(300);
  }
  await upd('ant', id, {necs: m});
  return n;
}

// ===== Contratos e ativos: alertas (2.3) =====
// Contrato que termina até o fim da vigência do PDTIC pede prorrogação (se ainda couber) ou nova contratação, com o
// processo iniciado com antecedência (padrão: 180 dias); ativo sem suporte, obsoleto, sem responsável ou com suporte
// terminando na vigência pede atualização ou substituição (renovar o suporte também exige contratação com antecedência). O alerta some quando vira necessidade do inventário.
const conAntec = () => { const v = +cfg().antecContr; return v > 0 ? v : 180; };
const ATI_ALERTA = {suporte: ['Sem suporte do fabricante', 'Atualizar ou substituir'], responsavel: ['Sem responsável técnico', 'Designar responsável técnico'], obsoleto: ['Obsoleto', 'Modernizar ou substituir']};
function conAlerta(c) {
  const t = c.termino, fim = cfg().fim || '', hoje = today(), ant = conAntec();
  if (!t || (fim && t > fim)) return null;
  if (t < hoje) return {sev: 'er', rot: 'Vencido em ' + dt(t), acao: 'Regularizar a contratação', ate: ''};
  const pror = c.prorroga === 'sim' && (!c.limite || c.limite > t), lim = pror ? c.limite || '' : t;
  if (pror && (!lim || (fim && lim > fim))) return {sev: 'in', rot: 'Prorrogável' + (lim ? ' até ' + dt(lim) : ''), acao: 'Prever a prorrogação e o custo no orçamento', ate: addDias(t, -ant)};
  const ate = addDias(lim, -ant);
  return {sev: ate < hoje ? 'er' : 'wa', rot: (pror ? 'Prorrogações acabam em ' : 'Termina em ') + dt(lim), acao: 'Nova contratação', ate};
}
function atiAlerta(a) {
  const fim = cfg().fim || '', fs = a.fimSuporte || '';
  if (fs && fs < today()) return {sev: 'er', rot: 'Suporte encerrado em ' + dt(fs), acao: 'Atualizar ou substituir', ate: ''};
  if (ATI_ALERTA[a.situacao]) return {sev: 'wa', rot: ATI_ALERTA[a.situacao][0], acao: ATI_ALERTA[a.situacao][1], ate: ''};
  if (fs && (!fim || fs <= fim)) { const ate = addDias(fs, -conAntec()); return {sev: ate < today() ? 'er' : 'wa', rot: 'Suporte termina em ' + dt(fs), acao: 'Renovar o suporte ou substituir', ate}; }
  return null;
}
const temNec = r => !!(r.necId && S.c.nec.has(r.necId));
function orgAlertas() {
  const L = [], ord = {er: 0, wa: 1, in: 2};
  for (const c of all('con')) { const a = conAlerta(c); if (a) L.push({col: 'con', r: c, a, nome: [c.numero, c.objeto].filter(Boolean).join(' · ') || 'Contrato sem número', nec: temNec(c)}); }
  for (const x of all('ati')) { const a = atiAlerta(x); if (a) L.push({col: 'ati', r: x, a, nome: x.nome || 'Ativo sem nome', nec: temNec(x)}); }
  return L.sort((p, q) => ord[p.a.sev] - ord[q.a.sev] || String(p.a.ate || '').localeCompare(String(q.a.ate || '')));
}
const orgPend = () => orgAlertas().filter(x => !x.nec && x.a.sev !== 'in');

// ===== Mapa de cobertura do Diagnóstico =====
// Cruza as unidades abrangidas com a participação no levantamento e as necessidades (por tipo e situação), e os
// objetivos estratégicos com as necessidades alinhadas, para mostrar onde o Diagnóstico ainda tem lacunas.
const campDe = u => all('camp').find(c => c.unidade === u);
const COB_OK = ['resp', 'val', 'disp'];
function cobUnid() {
  const A = ativas(), U = unids(), extra = [...new Set(A.map(n => n.unidade).filter(u => u && !U.includes(u)))].sort();
  return [...U, ...extra].map(u => {
    const c = campDe(u), N = A.filter(n => n.unidade === u), fora = !U.includes(u);
    return {u, fora, st: c ? campSt(c) : ['', fora ? '' : 'Não registrada', 'nr'], canal: c ? CANAL[campCanal(c)] || '' : '', ent: !!(c && c.entrevista),
      n: N.length, val: N.filter(n => n.status === 'validada').length, tipos: Object.fromEntries(Object.keys(TIPOS).map(t => [t, N.filter(n => n.tipo === t).length]))};
  });
}
function cobObj() {
  const A = ativas();
  return objs().map(o => { const N = A.filter(n => (n.alin || []).some(a => a.o === o.id)); return {o, n: N.length, un: new Set(N.map(n => n.unidade).filter(Boolean)).size}; });
}
const cobOrig = () => { const A = ativas(); return Object.entries(ORIGENS).map(([k, l]) => [l, A.filter(n => n.origem === k).length]); };
function cobLacunas() {
  const U = cobUnid().filter(x => !x.fora), O = cobObj(), A = ativas(), L = [], nome = o => o.codigo || cut(o.descricao || '', 50);
  const add = (sev, t, itens = []) => itens.length !== 0 || sev === 'x' ? L.push([sev, t, itens]) : 0;
  add('er', 'Unidades sem resposta e sem necessidades', U.filter(x => !x.n && !COB_OK.includes(x.st[2])).map(x => x.u));
  add('er', 'Unidades com prazo vencido', U.filter(x => x.st[2] === 'venc').map(x => x.u));
  add('wa', 'Unidades que responderam sem nenhuma necessidade (confirmar se não há demanda)', U.filter(x => ['resp', 'val'].includes(x.st[2]) && !x.n).map(x => x.u));
  add('wa', 'Objetivos estratégicos sem necessidade associada', O.filter(x => !x.n).map(x => nome(x.o)));
  add('wa', 'Necessidades sem alinhamento estratégico', A.filter(n => !(n.alin || []).length).map(n => n.codigo || cut(n.titulo || '', 40)));
  add('wa', 'Contratos e ativos com alerta e sem necessidade', orgPend().map(x => x.nome));
  if (A.length) add('in', 'Tipos de necessidade sem nenhum registro', Object.entries(TIPOS).filter(([t]) => !A.some(n => n.tipo === t)).map(x => x[1]));
  return L;
}
function cobKpi() {
  const U = cobUnid().filter(x => !x.fora), O = cobObj();
  return {un: U.length, resp: U.filter(x => COB_OK.includes(x.st[2])).length, comN: U.filter(x => x.n).length, obj: O.length, objN: O.filter(x => x.n).length, org: orgPend().length};
}

// ===== Notas de vários avaliadores (3.1 e 3.2) =====
// Cada avaliador dá G, U e T (1 a 5) a cada necessidade; a nota consolidada de cada critério é a mediana (ou a
// média) das notas dadas, e o GUT final entra na pontuação no lugar do GUT preliminar do inventário. Há
// divergência quando, num critério, a maior e a menor nota se afastam pelo limite configurado (padrão: 2).
Object.assign(DEF, {avl: {nome: '', funcao: ''}});
Object.assign(FIRST, {avl: 'nome'});
const F_AVL = [['nome', 'Avaliador', 'txt'], ['funcao', 'Função ou unidade', 'txt']];
const avls = () => all('avl').sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
const avKey = (av, nec) => av + '--' + nec;
const avMetodo = () => (S.d.prior || {}).avMetodo === 'media' ? 'media' : 'mediana';
const avDiv = () => { const v = +(S.d.prior || {}).avDiv; return v > 0 ? v : 2; };
const avUsar = () => (S.d.prior || {}).avUsar !== false;
const notaOk = v => { const x = +v; return x >= 1 && x <= 5 ? x : 0; };
const notasDe = id => { const A = new Set(all('avl').map(a => a.id)); return all('aval').filter(x => x.nec === id && A.has(x.av) && ['g', 'u', 't'].some(k => notaOk(x[k]))); };
function consolida(v) {
  const L = v.filter(Boolean).sort((a, b) => a - b); if (!L.length) return null;
  if (avMetodo() === 'media') return Math.round(10 * L.reduce((s2, x) => s2 + x, 0) / L.length) / 10;
  const m = L.length >> 1; return L.length % 2 ? L[m] : (L[m - 1] + L[m]) / 2;
}
function gutAval(n) {
  const N = notasDe(n.id); if (!N.length) return null;
  const r = {n: N.length, div: []};
  for (const k of ['g', 'u', 't']) { const v = N.map(x => notaOk(x[k])).filter(Boolean); r[k] = consolida(v); r['d' + k] = v.length ? Math.max(...v) - Math.min(...v) : 0; if (v.length > 1 && r['d' + k] >= avDiv()) r.div.push(k); }
  r.gut = r.g && r.u && r.t ? Math.round(10 * r.g * r.u * r.t) / 10 : 0;
  return r;
}
const gutFinal = n => { if (avUsar() && S.c.aval.size) { const a = gutAval(n); if (a && a.gut) return a.gut; } return gutOf(n); };
const gutFonte = n => avUsar() && S.c.aval.size && (gutAval(n) || {}).gut ? 'avaliadores' : 'preliminar';
const avDivergencias = () => ativas().map(n => ({n, a: gutAval(n)})).filter(x => x.a && x.a.div.length);
function avProgresso() {
  const A = ativas();
  return avls().map(v => { const N = new Set(all('aval').filter(x => x.av === v.id && ['g', 'u', 't'].every(k => notaOk(x[k]))).map(x => x.nec)); return {v, feitas: A.filter(n => N.has(n.id)).length, total: A.length}; });
}

// ===== Cenários de capacidade (3.2) =====
// A mesma ordem da pontuação, cortada por capacidades diferentes de horas e de orçamento (percentuais da
// capacidade efetiva de 2.5): mostra o que cabe em cada cenário e que decisões de atender ficariam em risco.
const CEN_PAD = [['Conservador', 80, 80], ['Base', 100, 100], ['Otimista', 120, 120]];
const cenarios = () => { const c = S.d.cap || {}, v = (k, p) => c[k] !== undefined && c[k] !== '' && !isNaN(+c[k]) ? +c[k] : p; return CEN_PAD.map((d, i) => ({i, nome: String(c['cen' + i + 'n'] || '').trim() || d[0], h: v('cen' + i + 'h', d[1]), r: v('cen' + i + 'r', d[2])})); };
function cenCalc(c) {
  const {L, k} = ranking(), H = k.hEf ? k.hEf * c.h / 100 : 0, R = k.tot.r ? k.tot.r * c.r / 100 : 0;
  let h = 0, r = 0; const cabe = new Set();
  for (const x of L) { h += x.h; r += x.r; if (x.p.obrig || ((!H || h <= H) && (!R || r <= R))) cabe.add(x.n.id); }
  const C = L.filter(x => cabe.has(x.n.id));
  return {...c, H, R, L, cabe, n: C.length, hrs: C.reduce((s2, x) => s2 + x.h, 0), custo: C.reduce((s2, x) => s2 + x.r, 0), risco: L.filter(x => x.p.dec === 'atender' && !cabe.has(x.n.id))};
}
function cenTodos() {
  const R = cenarios().map(cenCalc), B = R[1];
  return R.map(x => ({...x, entram: x.L.filter(y => x.cabe.has(y.n.id) && !B.cabe.has(y.n.id)), saem: x.L.filter(y => !x.cabe.has(y.n.id) && B.cabe.has(y.n.id))}));
}

// ===== Bibliotecas de ações-padrão e de riscos (3.3 e 3.7) =====
// Modelos de ações reutilizáveis (etapas com tipo, duração em dias corridos e horas da TIC) e riscos típicos
// de PDTIC. A biblioteca padrão é só um ponto de partida: durações e horas são referências a ajustar.
Object.assign(DEF, {acpad: {modelo: '', descricao: '', tipo: 'projeto', dias: 30, horas: ''}, rpad: {descricao: '', categoria: '', prob: '3', imp: '3', resposta: 'mitigar', plano: ''}});
Object.assign(FIRST, {acpad: 'modelo', rpad: 'descricao'});
const F_ACPAD = [['modelo', 'Modelo', 'txt'], ['ordem', 'Ordem', 'num'], ['descricao', 'Ação', 'ta'], ['tipo', 'Tipo', 'sel', TIPO_ACAO], ['dias', 'Dias corridos', 'num'], ['horas', 'Horas da TIC', 'num']];
const RISCO_CAT = {orcamento: 'Orçamento', pessoas: 'Pessoas', contratacao: 'Contratações', governanca: 'Governança', tecnologia: 'Tecnologia', seguranca: 'Segurança da informação', externo: 'Externo'};
const F_RPAD = [['descricao', 'Risco', 'ta'], ['categoria', 'Categoria', 'sel', {'': 'Selecione', ...RISCO_CAT}], ['prob', 'Probabilidade', 'sel', P5], ['imp', 'Impacto', 'sel', I5], ['resposta', 'Resposta', 'sel', {'': 'A definir', ...RESP}], ['plano', 'Plano de resposta e contingência', 'ta']];
const ACPAD_PAD = {
  'Contratação de solução de TIC (Lei nº 14.133/2021 e IN SGD/ME nº 94/2022)': [['Documento de formalização da demanda (DFD) e inclusão no PCA', 'contratacao', 10, 16], ['Estudo técnico preliminar (ETP) e mapa de riscos da contratação', 'contratacao', 45, 120], ['Pesquisa de preços', 'contratacao', 20, 40], ['Termo de referência', 'contratacao', 30, 80], ['Análise jurídica e aprovação da contratação', 'contratacao', 20, 8], ['Seleção do fornecedor (licitação, adesão a ata ou contratação direta)', 'contratacao', 60, 24], ['Assinatura do contrato e reunião inicial', 'contratacao', 15, 8], ['Implantação da solução e recebimento definitivo', 'projeto', 60, 120]],
  'Prorrogação de contrato de TIC': [['Avaliação da execução e da vantajosidade da prorrogação', 'contratacao', 20, 16], ['Pesquisa de preços e manifestação do fornecedor', 'contratacao', 20, 16], ['Termo aditivo: análise jurídica e assinatura', 'contratacao', 30, 8]],
  'Desenvolvimento ou evolução de sistema': [['Levantamento de requisitos com a área demandante', 'projeto', 30, 120], ['Desenho da solução e plano do projeto', 'projeto', 20, 80], ['Desenvolvimento em entregas incrementais', 'projeto', 120, 800], ['Homologação com a área demandante', 'projeto', 30, 80], ['Implantação, capacitação dos usuários e sustentação inicial', 'projeto', 30, 80]],
  'Aquisição de equipamentos de TIC': [['Levantamento da demanda e especificação técnica', 'aquisicao', 30, 40], ['Pesquisa de preços e aquisição (adesão a ata ou licitação)', 'aquisicao', 60, 40], ['Recebimento, tombamento e distribuição', 'aquisicao', 45, 80]],
  'Implantação de serviço de infraestrutura': [['Planejamento técnico e de capacidade', 'projeto', 20, 60], ['Aquisição ou contratação dos componentes', 'contratacao', 90, 60], ['Instalação e configuração', 'projeto', 30, 160], ['Testes, documentação e passagem para a sustentação', 'projeto', 20, 60]],
  'Capacitação da equipe de TIC': [['Definição do conteúdo e dos participantes', 'capacitacao', 15, 8], ['Contratação do curso ou inscrição', 'capacitacao', 30, 16], ['Realização e registro da participação', 'capacitacao', 30, 8], ['Multiplicação do conhecimento na equipe', 'capacitacao', 30, 16]],
  'Normativo ou processo de governança de TIC': [['Minuta do normativo ou desenho do processo', 'outra', 30, 60], ['Consulta às áreas e ajustes', 'outra', 30, 24], ['Aprovação pelo comitê e publicação', 'outra', 30, 8], ['Divulgação e monitoramento', 'outra', 60, 24]]
};
const RPAD_PAD = [
  ['Restrição ou contingenciamento orçamentário impede a execução das ações planejadas', 'orcamento', 3, 5, 'mitigar', 'Executar pela ordem da priorização; manter o PCA atualizado; propor ao comitê a revisão do PDTIC e o adiamento das ações de menor pontuação.'],
  ['Quadro de pessoal de TIC insuficiente ou saída de pessoas-chave', 'pessoas', 4, 4, 'mitigar', 'Documentar sistemas e procedimentos; capacitar substitutos; prever apoio contratado para atividades de sustentação.'],
  ['Atraso nas contratações (licitação deserta ou fracassada, impugnações, demora na instrução)', 'contratacao', 4, 4, 'mitigar', 'Iniciar o processo com antecedência; usar ETP e TR de referência; acompanhar o PCA mensalmente; prever adesão a atas como alternativa.'],
  ['Mudança das prioridades da alta administração durante a vigência', 'governanca', 3, 4, 'mitigar', 'Revisão periódica do PDTIC pelo comitê, com registro das alterações e do impacto nas metas.'],
  ['Baixo engajamento das áreas demandantes na definição e na homologação das soluções', 'governanca', 3, 3, 'mitigar', 'Pontos focais nomeados; patrocínio do comitê; marcos de homologação no cronograma.'],
  ['Dependência de fornecedor único ou descontinuidade de produto', 'tecnologia', 3, 4, 'mitigar', 'Cláusulas de transição contratual e de transferência de conhecimento; preferência por padrões abertos.'],
  ['Incidente de segurança da informação que paralise serviços essenciais', 'seguranca', 2, 5, 'mitigar', 'Cópias de segurança testadas; plano de continuidade e de resposta a incidentes; gestão de vulnerabilidades.'],
  ['Infraestrutura obsoleta ou sem suporte compromete serviços durante a vigência', 'tecnologia', 3, 4, 'mitigar', 'Renovar suporte ou substituir ativos conforme os alertas do inventário; plano de contingência para falhas.'],
  ['Acompanhamento insuficiente da execução do PDTIC', 'governanca', 3, 3, 'mitigar', 'Relatórios trimestrais ao comitê, com indicadores e situação das metas.'],
  ['Mudança normativa ou de plataforma de governo com impacto nas soluções planejadas', 'externo', 2, 3, 'aceitar', 'Monitorar normas e orientações do órgão central; ajustar o plano na revisão periódica.']
];
const acpads = () => all('acpad').sort((a, b) => String(a.modelo || '').localeCompare(String(b.modelo || ''), 'pt-BR') || (+a.ordem || 0) - (+b.ordem || 0));
const modelosAcao = () => { const m = new Map(); for (const a of acpads()) { const k = String(a.modelo || '').trim(); if (k && String(a.descricao || '').trim()) (m.get(k) || m.set(k, []).get(k)).push(a); } return m; };
const rpads = () => all('rpad').sort((a, b) => nivel(b) - nivel(a));
// datas das ações de um modelo, em sequência a partir de ini (dias corridos por etapa)
function seqModelo(etapas, ini) {
  let d = ini; return etapas.map(a => { const dias = Math.max(1, +a.dias || 1), fim = addDias(d, dias - 1), r = {a, inicio: d, fim}; d = addDias(fim, 1); return r; });
}

// ===== Cronograma (Gantt) e carga das ações por mês (3.3) =====
const mesesVig = () => {
  const c = cfg(), a = String(c.inicio || anos()[0] + '-01-01').slice(0, 7), b = String(c.fim || anos().slice(-1)[0] + '-12-31').slice(0, 7), L = [];
  let [y, m] = a.split('-').map(Number); const [yb, mb] = b.split('-').map(Number);
  while ((y < yb || (y === yb && m <= mb)) && L.length < 72) { L.push(`${y}-${String(m).padStart(2, '0')}`); if (++m > 12) { m = 1; y++; } }
  return L;
};
const mesCurto = ym => { const [y, m] = ym.split('-'); return MESES_N[+m - 1].slice(0, 3) + '/' + y.slice(2); };
const fimMes = ym => { const [y, m] = ym.split('-').map(Number); return `${ym}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`; };
const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5) + 1;
// horas de cada ação distribuídas igualmente pelos dias corridos dela
function cargaMes() {
  const M = mesesVig(), k = capCalc(), H = Object.fromEntries(M.map(m => [m, 0])), U = {}, sem = [];
  for (const a of acoes()) {
    const h = +a.horas || 0; if (!a.inicio || !a.fim || a.fim < a.inicio) { if (h) sem.push(a); continue; }
    const tot = diasEntre(a.inicio, a.fim);
    for (const m of M) { const i = a.inicio > m + '-01' ? a.inicio : m + '-01', f = a.fim < fimMes(m) ? a.fim : fimMes(m); if (f < i) continue; const v = h * diasEntre(i, f) / tot; H[m] += v; const u = a.resp || 'Sem unidade responsável'; (U[u] = U[u] || {})[m] = (U[u][m] || 0) + v; }
  }
  const capM = m => { const r = k.row(m.slice(0, 4)); return r.h ? r.h * k.fh / 100 / 12 : 0; };
  return {M, H, U, sem, cap: Object.fromEntries(M.map(m => [m, capM(m)])), acima: M.filter(m => capM(m) && H[m] > capM(m))};
}

// ===== Contribuições à minuta (revisão, 3.8) =====
// Comentários e alterações sugeridas pelos revisores (equipe, instância técnica, comitê, unidades), recebidos
// no DOCX da minuta (comentários e controle de alterações do Word) ou registrados à mão, com a seção da minuta,
// a rodada de revisão e o tratamento dado pela Equipe (acatada, acatada em parte, não acatada, esclarecimento).
Object.assign(DEF, {coment: {secao: 'geral', tipo: 'comentario', status: 'aberta', texto: ''}});
Object.assign(FIRST, {coment: 'texto'});
const COM_ST = {aberta: 'Em análise', acatada: 'Acatada', parcial: 'Acatada em parte', naoacatada: 'Não acatada', esclarecida: 'Esclarecimento prestado'};
const COM_TIPO = {comentario: 'Comentário', alteracao: 'Alteração de texto'};
const rodadas = () => { const p = P(); return ['Revisão interna da Equipe', ...(p.tecnica ? [`Manifestação técnica do ${p.tecnicaSigla || p.tecnica}`] : []), `Apreciação do ${p.comiteSigla || p.comite}`, 'Consulta às unidades', 'Outra']; };
const secNome = k => k === 'geral' || !k ? 'Geral (documento inteiro)' : (SECS.find(x => x[0] === k) || [k, k])[1];
const secOrd = k => k === 'geral' || !k ? -1 : SECS.findIndex(x => x[0] === k);
const coments = () => all('coment').sort((a, b) => secOrd(a.secao) - secOrd(b.secao) || String(a.data || '').localeCompare(String(b.data || '')) || (+a.ord || 0) - (+b.ord || 0));
const comPend = () => all('coment').filter(x => !x.status || x.status === 'aberta');
const comKey = x => [x.secao, norm(x.autor), norm(x.texto), norm(x.trecho)].join('|');
// seção da minuta pelo título encontrado no DOCX ("1. Introdução", "Apresentação"...)
function secDoTitulo(t) {
  const x = norm(t).replace(/\s+/g, ' ').trim(); if (!x) return '';
  if (x === 'apresentacao') return 'apres';
  const m = x.match(/^(\d+)\s*[.)\-–]/); if (m) { const s2 = SECS.find(z => norm(z[1]).startsWith(m[1] + '.')); if (s2) return s2[0]; }
  const s3 = SECS.find(z => norm(z[1]).replace(/^\d+\.\s*/, '') === x.replace(/^\d+\.\s*/, '')); return s3 ? s3[0] : '';
}

// ===== Transparência: página pública e dados abertos do PDTIC (3.10) =====
// Conjuntos de dados abertos gerados do plano aprovado, sem dados pessoais (só unidades, nunca nomes de pessoas).
// Necessidades, metas, ações, orçamento e indicadores saem por padrão; riscos e descrições das necessidades só se
// a unidade emissora decidir publicá-los (podem expor vulnerabilidades ou informação interna).
const DEC_PRI = {atender: 'Atender no ciclo', adiar: 'Adiada para a revisão', nao: 'Não atendida'};
const transp = () => ({necessidades: true, metas: true, acoes: true, orcamento: true, indicadores: true, riscos: false, descricoes: false, iniciativas: true, contratacoes: true, licenca: 'CC-BY-4.0', exExecutado: true, exMedicoes: true, exApuracoes: true, exRevisoes: true, ...(S.d.transp || {})});
function dadosAbertos() {
  const t = transp(), om = objMap(), ys = anos(), nm = new Map(all('nec').map(n => [n.id, n])), mm = new Map(all('meta').map(m => [m.id, m]));
  const D = [];
  const ds = (id, nome, desc, campos, linhas) => D.push({id, nome, desc, campos, linhas});
  // no perfil por iniciativa, a pontuação e a decisão são da iniciativa que agrupa a necessidade
  const mi = modoI(), RL = ranking().L, porInic = new Map(RL.filter(x => x.i).map((x, k) => [x.i.id, {...x, pos: k + 1}])), inicDaNec = new Map(inics().flatMap(i => (i.necs || []).map(id => [id, i])));
  const linhasNec = mi ? ativas().sort(byCode).map(n => { const i = inicDaNec.get(n.id), x = i && porInic.get(i.id); return {n, i, s: x ? x.s : '', dec: x ? DEC_PRI[x.p.dec] || 'Sem decisão' : 'Sem iniciativa'}; })
    : RL.filter(x => !x.i).map(x => ({n: x.n, s: x.s, dec: DEC_PRI[x.p.dec] || 'Sem decisão'}));
  if (t.necessidades) ds('necessidades', 'Inventário de necessidades de TIC', mi ? 'Necessidades levantadas no Diagnóstico, com a iniciativa que as agrupa e a decisão da priorização dessa iniciativa.' : 'Necessidades levantadas no Diagnóstico, com a decisão da priorização.',
    [['codigo', 'Código', 'string', 'Código da necessidade no inventário'], ['titulo', 'Necessidade', 'string', 'Título da necessidade'], ...(t.descricoes ? [['descricao', 'Descrição', 'string', 'Descrição da necessidade']] : []), ['tipo', 'Tipo', 'string', 'Tipo de necessidade de TIC'], ['unidade', 'Unidade demandante', 'string', 'Unidade que apresentou a necessidade'], ['origem', 'Origem', 'string', 'Como a necessidade foi identificada'], ...(mi ? [['iniciativa', 'Iniciativa', 'string', 'Código da iniciativa que agrupa a necessidade']] : []), ['pontuacao', 'Pontuação', 'number', mi ? 'Pontuação da iniciativa na priorização' : 'Pontuação na priorização (0 a 100, mais ajuste)'], ['decisao', 'Decisão', 'string', mi ? 'Decisão da priorização da iniciativa' : 'Decisão da priorização'], ['objetivos', 'Objetivos alinhados', 'string', 'Códigos dos objetivos estratégicos, separados por ponto e vírgula']],
    linhasNec.map(x => ({codigo: x.n.codigo || '', titulo: x.n.titulo || '', ...(t.descricoes ? {descricao: x.n.descricao || ''} : {}), tipo: TIPOS[x.n.tipo] || '', unidade: x.n.unidade || '', origem: ORIGENS[x.n.origem] || '', ...(mi ? {iniciativa: x.i ? x.i.codigo || '' : ''} : {}), pontuacao: x.s, decisao: x.dec, objetivos: (x.n.alin || []).map(a => (om.get(a.o) || {}).codigo).filter(Boolean).join('; ')})));
  if (mi && t.iniciativas) ds('iniciativas', 'Iniciativas do PDTIC', 'Iniciativas que agrupam as necessidades do inventário, com a classificação Run, Grow ou Transform, a priorização e a decisão.',
    [['posicao', 'Posição', 'integer', 'Posição na ordem de priorização'], ['codigo', 'Código', 'string', 'Código da iniciativa'], ['iniciativa', 'Iniciativa', 'string', 'Título da iniciativa'], ...(t.descricoes ? [['escopo', 'Escopo', 'string', 'Escopo da iniciativa']] : []), ['rgt', 'RGT', 'string', 'Run (manter), Grow (expandir) ou Transform (transformar)'], ['unidade_responsavel', 'Unidade responsável', 'string', 'Unidade responsável pela iniciativa'], ['necessidades', 'Necessidades', 'string', 'Códigos das necessidades agrupadas, separados por ponto e vírgula'], ['objetivos', 'Objetivos alinhados', 'string', 'Códigos dos objetivos estratégicos, separados por ponto e vírgula'], ['pontuacao', 'Pontuação', 'number', 'Pontuação na priorização'], ['decisao', 'Decisão', 'string', 'Decisão da priorização'], ['esforco_estimado_horas', 'Esforço estimado (h)', 'number', 'Soma das estimativas preliminares de esforço das necessidades'], ['custo_estimado', 'Custo estimado', 'number', 'Soma das estimativas preliminares de custo das necessidades (R$)']],
    [...porInic.values()].map(x => ({posicao: x.pos, codigo: x.i.codigo || '', iniciativa: x.i.titulo || '', ...(t.descricoes ? {escopo: x.i.escopo || ''} : {}), rgt: RGT_S[x.i.rgt] && x.i.rgt ? RGT_S[x.i.rgt] : '', unidade_responsavel: x.i.resp || '', necessidades: x.N.map(n => n.codigo).filter(Boolean).join('; '), objetivos: [...new Set((x.n.alin || []).map(a => (om.get(a.o) || {}).codigo).filter(Boolean))].join('; '), pontuacao: x.s, decisao: DEC_PRI[x.p.dec] || 'Sem decisão', esforco_estimado_horas: Math.round(x.h || 0), custo_estimado: Math.round(x.r || 0)})));
  if (t.metas) ds('metas', 'Metas do PDTIC', 'Metas do plano, com indicador, valor-alvo e prazo.',
    [['codigo', 'Código', 'string', 'Código da meta'], ['meta', 'Meta', 'string', 'Descrição da meta'], ['indicador', 'Indicador', 'string', 'Indicador da meta'], ['indicador_ti', 'Indicador de TI', 'string', `Código do indicador de TI do ${petiNome()} vinculado`], ['valor_alvo', 'Valor-alvo', 'string', 'Valor a alcançar'], ['prazo', 'Prazo', 'date', 'Data-limite (AAAA-MM-DD)'], ['necessidades', 'Necessidades atendidas', 'string', 'Códigos das necessidades, separados por ponto e vírgula']],
    metas().map(m => ({codigo: m.codigo || '', meta: m.descricao || '', indicador: m.indicador || '', indicador_ti: m.ind && S.c.ind.has(m.ind) ? S.c.ind.get(m.ind).codigo : '', valor_alvo: m.alvo || '', prazo: m.prazo || '', necessidades: (m.necs || []).map(id => (nm.get(id) || {}).codigo).filter(Boolean).join('; ')})));
  if (t.acoes && acoes().length) ds('acoes', 'Ações do PDTIC', mi ? 'Ações planejadas para alcançar as metas, com responsável e período. Neste plano, o orçamento vem do plano de contratações.' : 'Ações planejadas para alcançar as metas, com responsável, período e orçamento por exercício.',
    [['codigo', 'Código', 'string', 'Código da ação'], ['meta', 'Meta', 'string', 'Código da meta'], ['acao', 'Ação', 'string', 'Descrição da ação'], ['tipo', 'Tipo', 'string', 'Tipo de ação'], ['unidade_responsavel', 'Unidade responsável', 'string', 'Unidade responsável pela execução'], ['inicio', 'Início', 'date', 'Início previsto (AAAA-MM-DD)'], ['termino', 'Término', 'date', 'Término previsto (AAAA-MM-DD)'], ...(mi ? [] : ys).flatMap(y => [['custeio_' + y, 'Custeio ' + y, 'number', `Custeio previsto em ${y} (R$)`], ['investimento_' + y, 'Investimento ' + y, 'number', `Investimento previsto em ${y} (R$)`]])],
    acoes().map(a => ({codigo: a.codigo || '', meta: (mm.get(a.meta) || {}).codigo || '', acao: a.descricao || '', tipo: TIPO_ACAO[a.tipo] || '', unidade_responsavel: a.resp || '', inicio: a.inicio || '', termino: a.fim || '', ...Object.fromEntries((mi ? [] : ys).flatMap(y => [['custeio_' + y, +a['c_' + y] || 0], ['investimento_' + y, +a['i_' + y] || 0]]))})));
  const PN = all('pnac').sort(byCode), im = new Map(inics().map(i => [i.id, i])), am = new Map(acoes().map(a => [a.id, a]));
  if (t.contratacoes && PN.length) ds('contratacoes', 'Plano de contratações de TIC', mi ? 'Itens de contratação que compõem o orçamento do PDTIC, por exercício, com a iniciativa atendida.' : 'Itens do plano de contratações vinculados às ações de contratação do PDTIC.',
    [['codigo', 'Código', 'string', 'Código do item'], ['descricao', 'Descrição', 'string', 'Objeto da contratação'], ['contrato', 'Contrato', 'string', 'Contrato vigente relacionado, se houver'], ['rgt', 'RGT', 'string', 'Run, Grow ou Transform'], ['segmento', 'Segmento', 'string', 'Segmento de TIC'], ['exercicio', 'Exercício', 'string', 'Ano previsto'], ['investimento', 'Investimento', 'number', 'Valor de investimento (R$)'], ['custeio', 'Custeio', 'number', 'Valor de custeio (R$)'], [mi ? 'iniciativa' : 'acao', mi ? 'Iniciativa' : 'Ação', 'string', mi ? 'Código da iniciativa atendida' : 'Código da ação do PDTIC']],
    PN.map(p => ({codigo: p.codigo || '', descricao: p.descricao || '', contrato: p.contrato || '', rgt: p.rgt ? RGT_S[p.rgt] || '' : '', segmento: p.segmento || '', exercicio: String(p.ano || ''), investimento: +p.invest || 0, custeio: +p.custeio || 0, [mi ? 'iniciativa' : 'acao']: mi ? (im.get(p.inic) || {}).codigo || '' : (am.get(p.acao) || {}).codigo || ''})));
  if (t.orcamento) ds('orcamento', 'Orçamento do PDTIC por exercício', 'Custeio e investimento planejados por exercício (ações, pessoal, capacitação e contratações).',
    [['exercicio', 'Exercício', 'integer', 'Ano'], ['custeio', 'Custeio', 'number', 'Custeio planejado (R$)'], ['investimento', 'Investimento', 'number', 'Investimento planejado (R$)'], ['total', 'Total', 'number', 'Custeio mais investimento (R$)']],
    planBud().map(b => ({exercicio: +b.y, custeio: b.c, investimento: b.i, total: b.c + b.i})));
  if (t.indicadores && inds().length) ds('indicadores', `Indicadores de TI do ${petiNome()}`, 'Indicadores de TI e metas anuais fixadas para a vigência do PDTIC.',
    [['codigo', 'Código', 'string', 'Código do indicador'], ['indicador', 'Indicador', 'string', 'Nome do indicador'], ['objetivo_ti', 'Objetivo de TI', 'string', 'Código do objetivo de TI'], ['formula', 'Fórmula ou método', 'string', 'Forma de cálculo'], ...ys.map(y => ['meta_' + y, 'Meta ' + y, 'string', `Meta para ${y}`])],
    inds().map(x => ({codigo: x.codigo || '', indicador: x.nome || '', objetivo_ti: (om.get(x.obj) || {}).codigo || '', formula: x.formula || '', ...Object.fromEntries(ys.map(y => ['meta_' + y, String(x['m_' + y] || '')]))})));
  if (t.riscos && S.c.risco.size) ds('riscos', 'Riscos do PDTIC', 'Riscos à execução do plano, com nível e resposta.',
    [['risco', 'Risco', 'string', 'Descrição do risco'], ['nivel', 'Nível', 'integer', 'Probabilidade × impacto (1 a 25)'], ['resposta', 'Resposta', 'string', 'Estratégia de resposta']],
    all('risco').sort((a, b) => nivel(b) - nivel(a)).map(r => ({risco: r.descricao || '', nivel: nivel(r), resposta: RESP[r.resposta] || ''})));
  return D;
}
// CSV conforme a RFC 4180 (separador vírgula, UTF-8, aspas quando preciso)
const csvCampo = v => { const x = v == null ? '' : String(v); return /[",\r\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
const csvDe = d => [d.campos.map(c => c[0]).join(','), ...d.linhas.map(l => d.campos.map(c => csvCampo(l[c[0]])).join(','))].join('\r\n') + '\r\n';

// ===== Restauração a partir da trilha de auditoria =====
// A trilha guarda, para cada alteração, os campos que mudaram com os valores de antes e de depois. Partindo do
// registro atual e desfazendo as alterações mais novas, uma a uma, obtém-se o registro como estava logo depois de
// qualquer entrada da trilha. Decisões de gate, linhas de base e usuários não são restaurados por aqui.
const NAO_RESTAURA = ['gate', 'base', 'base1', 'base3', 'usuarios'];
const restauravel = path => !NAO_RESTAURA.includes(String(path || '').split('/')[0]);
const docDeCaminho = path => (Object.entries(DOCS).find(([, p]) => p === path) || [])[0];
const semMeta = d => { if (!d) return null; const o = JSON.parse(JSON.stringify(d)); delete o.id; delete o.upd; return o; };
function dadoAtual(path) { const k = docDeCaminho(path); if (k) return S.d[k] && Object.keys(S.d[k]).length ? semMeta(S.d[k]) : null; const [c, id] = path.split('/'); const v = S.c[c] && S.c[c].get(id); return v ? semMeta(v) : null; }
// registro como ficou logo depois da entrada idTrilha; rows: entradas da trilha desse registro, até a mais nova
function versaoApos(path, rows, idTrilha) {
  let d = dadoAtual(path);
  for (const r of rows.filter(x => x.path === path && x.id > idTrilha).sort((a, b) => b.id - a.id)) {
    if (r.acao === 'criar' || r.acao === 'restaurar') d = null;
    else if (r.acao === 'excluir' || r.acao === 'remover') d = {...(r.antes || {})};
    else { d = {...(d || {})}; for (const k of r.campos || []) { if (r.antes && Object.prototype.hasOwnProperty.call(r.antes, k)) d[k] = r.antes[k]; else delete d[k]; } }
  }
  return d;
}
// diferenças entre o registro atual e uma versão (para conferir antes de restaurar)
function difVersao(atual, v) {
  const a = atual || {}, b = v || {}, K = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => k !== 'upd' && k !== 'id').sort();
  return K.filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => ({k, atual: a[k], versao: b[k]}));
}

// ===== Apuração automática de indicadores (Acompanhamento) =====
// Indicadores que o próprio sistema consegue medir com os dados da execução. "Índice de execução do PDTIC" (ITI 05
// no MPT): itens priorizados concluídos até o fim do período ÷ itens priorizados (ações do plano, ou iniciativas no
// perfil por iniciativa); canceladas continuam no total. "Participação em eventos técnicos" (ITI 09 no MPT):
// concluintes de eventos externos do exercício ÷ servidores da TIC, como aproximação.
const IND_AUTO = {'': 'Manual (valor informado pela equipe)', execucao: 'Automática: execução do PDTIC', eventos: 'Automática: participação em eventos técnicos (aproximação)'};
const indAutoSug = x => /execu[cç][aã]o do (pdtic|pdti|pdnti|plano)/i.test(x.nome || '') ? 'execucao' : /eventos? t[eé]cnicos?/i.test(x.nome || '') ? 'eventos' : '';
const indAuto = x => { const m = (S.d.acomp || {}).indAuto || {}; return Object.prototype.hasOwnProperty.call(m, x.id) ? m[x.id] : indAutoSug(x); };
function fimPeriodo(p) {
  const s2 = String(p || '').trim(); let m;
  if ((m = s2.match(/^(\d{4})$/))) return m[1] + '-12-31';
  if ((m = s2.match(/^(\d{4})\s*-?\s*T([1-4])$/i))) return fimMes(`${m[1]}-${String(m[2] * 3).padStart(2, '0')}`);
  if ((m = s2.match(/^(\d{4})\s*-?\s*S([12])$/i))) return m[1] + (m[2] === '1' ? '-06-30' : '-12-31');
  if ((m = s2.match(/^(\d{4})-(\d{2})$/))) return fimMes(s2);
  return '';
}
// período padrão: o ano corrente, limitado aos exercícios da vigência
const perPadrao = () => { const ys = anos(), y = String(new Date().getFullYear()); return ys.includes(y) ? y : y < ys[0] ? ys[0] : ys[ys.length - 1]; };
const pctTxt = v => String(Math.round(10 * v) / 10).replace('.', ',') + '%';
function indCalc(x, periodo) {
  const tipo = indAuto(x), ate = fimPeriodo(periodo) || today();
  if (tipo === 'execucao') {
    const L = rrItems(); if (!L.length) return null;
    const C = L.filter(i => { const e = exOf(i.id); return e.status === 'concluida' && (!e.fimReal || e.fimReal <= ate); }), can = L.filter(i => exOf(i.id).status === 'cancelada').length;
    return {valor: pctTxt(100 * C.length / L.length), num: C.length, den: L.length, memoria: `${C.length} de ${L.length} ${modoI() ? 'iniciativas priorizadas' : 'ações do plano'} concluídas até ${dt(ate)}${can ? ` (${can} ${can > 1 ? 'canceladas continuam' : 'cancelada continua'} no total)` : ''}.`};
  }
  if (tipo === 'eventos') {
    const y = String(periodo || '').slice(0, 4) || String(new Date().getFullYear()), sv = servTIC(); if (!sv) return null;
    const n = capAtivas().filter(c => c.tipo === 'evento' && c.sit === 'concluida' && String(c.ano) === y).reduce((s2, c) => s2 + (+c.conc || 0), 0);
    return {valor: pctTxt(Math.min(100, 100 * n / sv)), num: n, den: sv, memoria: `${n} concluintes de eventos técnicos externos concluídos em ${y}, sobre ${sv} servidores da TIC. Aproximação: a mesma pessoa pode ter ido a mais de um evento.`};
  }
  return null;
}

// ===== Saúde do sistema (resumo dos eventos de observabilidade) =====
const quantil = (L, q) => { if (!L.length) return 0; const a = [...L].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(q * a.length))]; };
function obsResumo(E) {
  const grupo = tipo => { const m = new Map(); for (const e of E.filter(x => x.tipo === tipo)) { const k = e.mensagem || '(sem mensagem)', g = m.get(k) || {mensagem: k, n: 0, pessoas: new Set(), telas: new Set(), ultima: '', versoes: new Set(), ex: e}; g.n++; if (e.email) g.pessoas.add(e.email); if (e.tela) g.telas.add(e.tela); if (e.versao) g.versoes.add(e.versao); if (String(e.em) > g.ultima) { g.ultima = String(e.em); g.ex = e; } m.set(k, g); } return [...m.values()].sort((a, b) => b.n - a.n || b.ultima.localeCompare(a.ultima)); };
  const uso = new Map(); for (const e of E.filter(x => x.tipo === 'uso')) { const g = uso.get(e.tela) || {tela: e.tela, sessoes: new Set(), pessoas: new Set()}; g.sessoes.add(e.sessao || e.id); if (e.email) g.pessoas.add(e.email); uso.set(e.tela, g); }
  const des = E.filter(x => x.tipo === 'desempenho'), ms = m => des.filter(x => x.mensagem === m).map(x => +((x.detalhe || {}).ms) || 0).filter(Boolean);
  const carga = ms('Carga inicial'), lentas = new Map();
  for (const e of des.filter(x => x.mensagem !== 'Carga inicial')) { const k = e.mensagem + ' · ' + (e.tela || ''), g = lentas.get(k) || {k, n: 0, max: 0}; g.n++; g.max = Math.max(g.max, +((e.detalhe || {}).ms) || 0); lentas.set(k, g); }
  return {erros: grupo('erro'), recusas: grupo('recusa'), uso: [...uso.values()].sort((a, b) => b.sessoes.size - a.sessoes.size), sessoes: new Set(E.map(e => e.sessao).filter(Boolean)).size,
    pessoas: new Set(E.map(e => e.email).filter(Boolean)).size, carga: {n: carga.length, p50: quantil(carga, .5), p95: quantil(carga, .95)}, lentas: [...lentas.values()].sort((a, b) => b.max - a.max)};
}

// ===== Aplicar à minuta as alterações acatadas (3.8) =====
// Só valem para as seções de texto (as demais são geradas dos dados e mudam na etapa de origem). A alteração
// importada guarda o parágrafo como estava (de) e como ficou com as mudanças daquele revisor (para); aplicar é
// trocar, no texto atual da seção, o parágrafo igual a "de" pelo texto a aplicar ("para", ou o texto ajustado
// pela Equipe quando a alteração foi acatada em parte). Desfazer faz a troca inversa.
const nEsp = t => String(t || '').replace(/\s+/g, ' ').trim();
const secEhTexto = k => (SECS.find(x => x[0] === k) || [])[3] === 'txt';
// o DOCX sai com as trocas do perfil (inst: Comitê → sigla, PDTIC → sigla do plano...); compara dos dois jeitos
const parIgual = (l, de) => nEsp(l) === nEsp(de) || nEsp(inst(l)) === nEsp(de);
const secBase = k => secTxt(k) ? String(minuta()['s_' + k]) : defTxt(k);
const altTexto = x => x.aplicar != null ? String(x.aplicar) : String(x.para || '');
const altCandidata = x => x.tipo === 'alteracao' && ['acatada', 'parcial'].includes(x.status) && !x.aplicada;
// situação da alteração frente ao texto atual: [código, explicação]
function altSit(x, textos = {}) {
  if (x.tipo !== 'alteracao') return ['nao', ''];
  if (x.aplicada) return ['aplicada', `Aplicada à minuta em ${dt(x.aplicada.em)}`];
  if (x.de == null) return ['manual', 'Importada antes desta função: importe de novo o DOCX revisado para aplicar com um clique, ou ajuste o texto à mão'];
  if (!secEhTexto(x.secao)) return ['manual', 'Seção gerada dos dados: aplique a mudança na etapa de origem'];
  if (!nEsp(x.de)) return ['manual', 'Parágrafo novo: inclua o texto à mão na seção'];
  const L = (textos[x.secao] ?? secBase(x.secao)).split('\n');
  if (!L.some(l => parIgual(l, x.de))) return ['nloc', 'O parágrafo original não está mais no texto da seção (foi alterado depois da revisão): ajuste à mão'];
  return ['ok', ''];
}
// aplica a lista ao texto das seções, em memória; devolve os textos novos e o que foi aplicado
function altAplicar(L) {
  const textos = {}, feitas = [], falhas = [];
  for (const x of L) {
    if (altSit(x, textos)[0] !== 'ok') { falhas.push(x); continue; }
    const k = x.secao, linhas = (textos[k] ?? secBase(k)).split('\n'), i = linhas.findIndex(l => parIgual(l, x.de)), novo = nEsp(altTexto(x));
    if (novo) linhas[i] = novo; else linhas.splice(i, 1);
    textos[k] = linhas.join('\n'); feitas.push({x, reg: {em: today(), antes: nEsp(x.de), depois: novo}});
  }
  return {textos, feitas, falhas};
}
// desfaz: volta o parágrafo aplicado ao texto de antes
function altDesfazer(x) {
  const r = x.aplicada; if (!r) return null; const linhas = secBase(x.secao).split('\n');
  if (r.depois) { const i = linhas.findIndex(l => nEsp(l) === r.depois); if (i < 0) return null; linhas[i] = r.antes; return linhas.join('\n'); }
  return null; // parágrafo excluído: não há onde recolocar com segurança
}

// ===== Dependências entre ações (3.3) =====
// Cada ação pode depender de outras (término → início): ela só começa no dia seguinte ao término da última
// predecessora. O ajuste de datas só empurra para frente e mantém a duração de cada ação; propaga em cadeia.
const depIds = a => (Array.isArray(a.dep) ? a.dep : []).filter(Boolean);
function depMapa(AC = acoes()) { return new Map(AC.map(a => [a.id, a])); }
// predecessoras existentes de uma ação
const depsDe = (a, M = depMapa()) => depIds(a).map(id => M.get(id)).filter(Boolean);
// primeiro dia possível para a ação, pelas predecessoras com término
const depMin = (a, M = depMapa()) => { const f = depsDe(a, M).map(p => p.fim).filter(Boolean).sort().pop(); return f ? addDias(f, 1) : ''; };
// p depende (direta ou indiretamente) de alvo?
function depAlcanca(p, alvo, M = depMapa(), vistos = new Set()) {
  if (p === alvo) return true; if (vistos.has(p)) return false; vistos.add(p);
  const a = M.get(p); return !!a && depIds(a).some(q => depAlcanca(q, alvo, M, vistos));
}
// incluir "pred" como predecessora de "id" criaria ciclo?
const depCiclo = (id, pred, M = depMapa()) => depAlcanca(pred, id, M);
// ações em ciclo e ações que começam antes da predecessora
function depProblemas(AC = acoes()) {
  const M = depMapa(AC), out = [];
  for (const a of AC) {
    if (depIds(a).some(p => depAlcanca(p, a.id, M))) out.push({a, tipo: 'ciclo'});
    else { const mn = depMin(a, M); if (mn && a.inicio && a.inicio < mn) out.push({a, tipo: 'antes', min: mn}); }
  }
  return out;
}
// novas datas para respeitar as dependências (em ordem topológica, só empurrando para frente)
function depAjuste(AC = acoes()) {
  const M = new Map(AC.map(a => [a.id, {...a}])), feito = new Set(), mud = new Map(), pilha = new Set();
  const visita = id => {
    if (feito.has(id) || pilha.has(id)) return; pilha.add(id);
    const a = M.get(id); for (const p of depIds(a)) if (M.has(p)) visita(p);
    pilha.delete(id); feito.add(id);
    const mn = depMin(a, M);
    if (mn && a.inicio && a.inicio < mn) { const dur = a.fim && a.fim >= a.inicio ? diasEntre(a.inicio, a.fim) : 0; a.inicio = mn; if (dur) a.fim = addDias(mn, dur - 1); else if (a.fim && a.fim < mn) a.fim = mn; mud.set(id, {inicio: a.inicio, fim: a.fim}); }
  };
  const cic = new Set(depProblemas(AC).filter(x => x.tipo === 'ciclo').map(x => x.a.id));
  for (const a of AC) if (!cic.has(a.id)) visita(a.id);
  return mud;
}

// ===== Transparência da execução (Acompanhamento) =====
// Situação do plano publicado, para atualizar no portal a cada período de acompanhamento: andamento das metas e
// das ações, medições das metas, apurações dos indicadores de TI e revisões aprovadas. Sem dados pessoais (só
// unidades) e sem as observações internas da execução.
const pctNum = v => Math.max(0, Math.min(100, Math.round(+v || 0)));
const exPct = a => exOf(a.id).status === 'concluida' ? 100 : pctNum(exOf(a.id).pct);
function execAberta() {
  const t = transp(), mm = new Map(all('meta').map(m => [m.id, m])), AC = acoes(), D = [], hj = today();
  const ds = (id, nome, desc, campos, linhas) => D.push({id, nome, desc, campos, linhas});
  ds('execucao_metas', 'Execução das metas', `Andamento de cada meta do plano em ${dt(hj)}: ações, percentual médio de execução e última medição.`,
    [['codigo', 'Código', 'string', 'Código da meta'], ['meta', 'Meta', 'string', 'Descrição da meta'], ['valor_alvo', 'Valor-alvo', 'string', 'Valor a alcançar'], ['prazo', 'Prazo', 'date', 'Data-limite (AAAA-MM-DD)'], ['acoes', 'Ações', 'integer', 'Ações da meta, sem as canceladas'], ['acoes_concluidas', 'Ações concluídas', 'integer', 'Ações concluídas'], ['execucao_percentual', 'Execução (%)', 'integer', 'Média do percentual de execução das ações'],
      ...(t.exMedicoes ? [['situacao', 'Situação', 'string', 'Situação na última medição da meta'], ['ultima_medicao', 'Última medição', 'string', 'Valor medido'], ['data_medicao', 'Data da medição', 'date', 'Data da última medição (AAAA-MM-DD)']] : [])],
    metas().map(m => { const A = AC.filter(a => a.meta === m.id && exOf(a.id).status !== 'cancelada'), u = medicoes(m.id)[0];
      return {codigo: m.codigo || '', meta: m.descricao || '', valor_alvo: m.alvo || '', prazo: m.prazo || '', acoes: A.length, acoes_concluidas: A.filter(a => exOf(a.id).status === 'concluida').length, execucao_percentual: A.length ? Math.round(A.reduce((s, a) => s + exPct(a), 0) / A.length) : 0,
        ...(t.exMedicoes ? {situacao: u ? MSIT[u.sit] || '' : 'Sem medição', ultima_medicao: u ? String(u.valor || '') : '', data_medicao: u ? u.data || '' : ''} : {})}; }));
  if (modoI() && inicAt().length) ds('execucao_iniciativas', 'Execução das iniciativas', `Situação de cada iniciativa priorizada em ${dt(hj)}.`,
    [['codigo', 'Código', 'string', 'Código da iniciativa'], ['iniciativa', 'Iniciativa', 'string', 'Título da iniciativa'], ['unidade_responsavel', 'Unidade responsável', 'string', 'Unidade responsável'], ['situacao', 'Situação', 'string', 'Situação informada'], ['execucao_percentual', 'Execução (%)', 'integer', 'Percentual de execução']],
    inicAt().sort(byCode).map(i => { const e = exOf(i.id); return {codigo: i.codigo || '', iniciativa: i.titulo || '', unidade_responsavel: i.resp || '', situacao: EXST[e.status || 'nao_iniciada'] || '', execucao_percentual: e.status === 'concluida' ? 100 : pctNum(e.pct)}; }));
  ds('execucao_acoes', 'Execução das ações', `Situação de cada ação do plano em ${dt(hj)}.`,
    [['codigo', 'Código', 'string', 'Código da ação'], ['meta', 'Meta', 'string', 'Código da meta'], ['acao', 'Ação', 'string', 'Descrição da ação'], ['unidade_responsavel', 'Unidade responsável', 'string', 'Unidade responsável pela execução'], ['inicio_previsto', 'Início previsto', 'date', 'AAAA-MM-DD'], ['termino_previsto', 'Término previsto', 'date', 'AAAA-MM-DD'], ['situacao', 'Situação', 'string', 'Situação informada pela unidade'], ['alerta', 'Alerta', 'string', 'Atraso em relação ao previsto'], ['execucao_percentual', 'Execução (%)', 'integer', 'Percentual de execução'], ['inicio_real', 'Início real', 'date', 'AAAA-MM-DD'], ['termino_real', 'Término real', 'date', 'AAAA-MM-DD'],
      ...(t.exExecutado ? [['planejado', 'Planejado', 'number', 'Custeio e investimento planejados na vigência (R$)'], ['executado', 'Executado', 'number', 'Valor executado informado (R$)']] : [])],
    AC.map(a => { const e = exOf(a.id), al = sitAcao(a)[1];
      return {codigo: a.codigo || '', meta: (mm.get(a.meta) || {}).codigo || '', acao: a.descricao || '', unidade_responsavel: a.resp || '', inicio_previsto: a.inicio || '', termino_previsto: a.fim || '', situacao: EXST[e.status || 'nao_iniciada'] || '', alerta: /trasad/.test(al) ? al : '', execucao_percentual: exPct(a), inicio_real: e.iniReal || '', termino_real: e.fimReal || '',
        ...(t.exExecutado ? {planejado: plan$(a), executado: +e.executado || 0} : {})}; }));
  if (t.exApuracoes && inds().length) ds('apuracoes_indicadores', `Apurações dos indicadores de TI do ${petiNome()}`, 'Valores apurados de cada indicador de TI, por período, com a meta do exercício.',
    [['indicador', 'Indicador', 'string', 'Código do indicador'], ['nome', 'Nome', 'string', 'Nome do indicador'], ['periodo', 'Período', 'string', 'Ano, semestre (AAAA-S1), trimestre (AAAA-T1) ou mês (AAAA-MM)'], ['valor', 'Valor apurado', 'string', 'Resultado da apuração'], ['meta_exercicio', 'Meta do exercício', 'string', 'Meta fixada para o ano do período']],
    inds().flatMap(x => indMeds(x.id).filter(m => String(m.valor ?? '').trim()).map(m => ({indicador: x.codigo || '', nome: x.nome || '', periodo: m.periodo || '', valor: String(m.valor), meta_exercicio: String(x['m_' + String(m.periodo || '').slice(0, 4)] || '')}))));
  const R = all('revisao').filter(r => ['aprovada', 'aplicada'].includes(r.status));
  if (t.exRevisoes && R.length) ds('revisoes_plano', 'Revisões do plano', 'Alterações do plano aprovadas pelo Comitê durante a vigência.',
    [['tipo', 'Tipo', 'string', 'Inclusão, alteração ou exclusão'], ['descricao', 'Descrição', 'string', 'O que mudou no plano'], ['situacao', 'Situação', 'string', 'Aprovada ou aplicada no planejamento'], ['data', 'Data', 'date', 'Data do registro (AAAA-MM-DD)']],
    R.sort((a, b) => String(a.criado || '').localeCompare(String(b.criado || ''))).map(r => ({tipo: REVT[r.tipo] || '', descricao: r.descricao || '', situacao: REVS[r.status] || '', data: String(r.data || r.criado || '').slice(0, 10)})));
  return D;
}
// resumo para os indicadores da página
function execResumo() {
  const k = acompKpi(), AC = k.AC;
  return {n: AC.length, conc: k.conc, atr: k.atr, pct: AC.length ? Math.round(AC.reduce((s, a) => s + exPct(a), 0) / AC.length) : 0, exe: k.exe, pla: k.pla};
}

// ===== Caminho crítico e folga (3.3 e 4.2) =====
// Para cada ação, o término mais tarde possível sem atrasar a meta: o prazo da meta (ou, sem prazo, o término
// da última ação da meta) e, se outras ações dependem dela, o dia anterior ao início mais tarde dessas ações.
// Folga = dias entre o término previsto e esse término mais tarde. Ação crítica: folga de 0 dia ou menos; um dia
// de atraso nela atrasa a meta. Folga negativa: com as datas atuais, a meta já termina depois do prazo.
// Ações canceladas e concluídas não entram (as concluídas não atrasam mais nada).
const FOLGA_CURTA = 15;
const difDias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const cpmAtiva = a => a.inicio && a.fim && a.fim >= a.inicio && !['cancelada', 'concluida'].includes(exOf(a.id).status);
function folgas(AC = acoes()) {
  const A = AC.filter(cpmAtiva), M = new Map(A.map(a => [a.id, a])), mm = new Map(all('meta').map(m => [m.id, m])), c = cfg();
  const suc = new Map(A.map(a => [a.id, []])); for (const a of A) for (const p of depIds(a)) if (suc.has(p)) suc.get(p).push(a.id);
  const ultima = new Map(); for (const a of AC) if (a.fim && (!ultima.has(a.meta) || a.fim > ultima.get(a.meta))) ultima.set(a.meta, a.fim);
  const limite = a => (mm.get(a.meta) || {}).prazo || ultima.get(a.meta) || c.fim || a.fim;
  const LF = new Map(), aberto = new Set();
  const lf = id => {
    if (LF.has(id)) return LF.get(id); if (aberto.has(id)) return null; aberto.add(id);
    const a = M.get(id); let v = limite(a);
    for (const s of suc.get(id)) { const l = lf(s); if (l == null) continue; const b = M.get(s), x = addDias(l, -diasEntre(b.inicio, b.fim)); if (x < v) v = x; }
    aberto.delete(id); LF.set(id, v); return v;
  };
  const out = new Map(); for (const a of A) { const l = lf(a.id); if (l != null) out.set(a.id, {lf: l, folga: difDias(a.fim, l)}); }
  return out;
}
// por meta: folga mínima, ações críticas (em ordem de início) e ações com folga curta
function caminhos(AC = acoes(), F = folgas(AC)) {
  return metas().map(m => {
    const A = AC.filter(a => a.meta === m.id && F.has(a.id)); if (!A.length) return null;
    const fm = Math.min(...A.map(a => F.get(a.id).folga));
    // a cadeia crítica inclui predecessoras de outras metas com a mesma folga
    // críticas: sem folga ou além do prazo; se toda a meta tem folga, a cadeia de menor folga
    const lim = Math.max(0, fm), cad = new Map(); const sobe = a => { if (cad.has(a.id)) return; cad.set(a.id, a); for (const p of depsDe(a)) if (F.has(p.id) && F.get(p.id).folga <= lim) sobe(p); };
    A.filter(a => F.get(a.id).folga <= lim).forEach(sobe);
    return {m, folga: fm, criticas: [...cad.values()].sort((x, y) => x.inicio.localeCompare(y.inicio)), curtas: A.filter(a => { const f = F.get(a.id).folga; return f > lim && f <= FOLGA_CURTA; })};
  }).filter(Boolean);
}
const folgaTxt = f => f < 0 ? `${-f} ${f === -1 ? 'dia' : 'dias'} além do prazo` : f === 0 ? 'sem folga' : `folga de ${f} ${f === 1 ? 'dia' : 'dias'}`;

// ===== Painel de acompanhamento para o Comitê (4.4) =====
// Reúne o que o Comitê precisa decidir numa reunião de acompanhamento: metas em risco (medição, atraso, prazo),
// ações que pedem decisão (atrasadas, no caminho crítico, suspensas), tendência dos indicadores de TI e revisões
// do plano propostas. Severidade: 'er' pede decisão; 'wa' pede atenção.
const MSIT_RUIM = {critico: 'er', nao_atingida: 'er', atencao: 'wa'};
function indTendencia(x) {
  const S2 = indMeds(x.id).map(m => ({p: m.periodo, v: indNum(m.valor), m})).filter(m => m.v !== null);
  const u = S2[S2.length - 1], a = S2[S2.length - 2], ano = u ? String(u.p || '').slice(0, 4) : String(new Date().getFullYear()), meta = x['m_' + ano] || '';
  let tend = ''; if (u && a) { const d = u.v - a.v, bom = x.pol === 'menor' ? d < 0 : d > 0; tend = Math.abs(d) < 1e-9 ? 'estável' : bom ? 'melhorando' : 'piorando'; }
  const [c, sit] = u ? indSit(x, u.m) : ['', 'sem apuração'];
  return {x, serie: S2.slice(-8), ultima: u, meta, tend, c: u ? (c === 'er' && tend === 'piorando' ? 'er' : c === 'er' ? 'wa' : c) : '', sit};
}
function painelComite() {
  const AC = acoes(), FG = folgas(AC), Cm = new Map(caminhos(AC, FG).map(x => [x.m.id, x])), k = acompKpi();
  const ativa = a => !['concluida', 'cancelada'].includes(exOf(a.id).status);
  const motivos = a => { const L = [], st = sitAcao(a)[1], f = FG.get(a.id); if (/trasad/.test(st)) L.push(['er', st]); if (exOf(a.id).status === 'suspensa') L.push(['wa', 'Suspensa']); if (f && f.folga <= 0) L.push([f.folga < 0 ? 'er' : 'wa', f.folga < 0 ? `Caminho crítico: ${folgaTxt(f.folga)}` : 'Caminho crítico']); return L; };
  const decisao = AC.filter(ativa).map(a => ({a, mot: motivos(a), pct: exPct(a)})).filter(x => x.mot.length).map(x => ({...x, c: x.mot.some(m => m[0] === 'er') ? 'er' : 'wa'})).sort((x, y) => (x.c === y.c ? 0 : x.c === 'er' ? -1 : 1) || String(x.a.fim || '').localeCompare(String(y.a.fim || '')));
  const metasRisco = metas().map(m => {
    const u = medicoes(m.id)[0], A = AC.filter(a => a.meta === m.id && exOf(a.id).status !== 'cancelada'), cm = Cm.get(m.id), mot = [];
    if (u && MSIT_RUIM[u.sit]) mot.push([MSIT_RUIM[u.sit], `Medição de ${dt(u.data)}: ${MSIT[u.sit]}${u.valor ? ` (${u.valor})` : ''}`]);
    if (cm && cm.folga < 0 && m.prazo) mot.push(['er', `Termina ${folgaTxt(cm.folga)} (${dt(m.prazo)})`]);
    const atr = A.filter(a => ativa(a) && /trasad/.test(sitAcao(a)[1])).length; if (atr) mot.push(['wa', `${atr} ${atr > 1 ? 'ações atrasadas' : 'ação atrasada'}`]);
    return {m, mot, pct: A.length ? Math.round(A.reduce((s, a) => s + exPct(a), 0) / A.length) : 0, n: A.length, conc: A.filter(a => exOf(a.id).status === 'concluida').length, sit: u ? MSIT[u.sit] : '', c: mot.some(x => x[0] === 'er') ? 'er' : mot.length ? 'wa' : ''};
  });
  const I = inds().map(indTendencia);
  return {k, pct: k.AC.length ? Math.round(k.AC.reduce((s, a) => s + exPct(a), 0) / k.AC.length) : 0, criticas: AC.filter(a => ativa(a) && FG.has(a.id) && FG.get(a.id).folga <= 0).length,
    decisao, metas: metasRisco, risco: metasRisco.filter(x => x.c), I, revs: all('revisao').filter(r => r.status === 'proposta'), per: perAtual()};
}

// ===== Relatório de Resultados (4.6) =====
// Dados consolidados ao fim da vigência: metas por situação, prazos das ações (desvio entre o término previsto
// e o real), alcance dos objetivos estratégicos (objetivo → necessidades → metas), indicadores de TI por
// exercício, orçamento e capacitação. Tudo vem do que foi registrado no Acompanhamento.
function rrDados() {
  const k = acompKpi(), AC = acoes(), M = metas(), nm = new Map(all('nec').map(n => [n.id, n]));
  const prazo = AC.map(a => { const e = exOf(a.id), real = e.fimReal || ''; return {a, e, real, desvio: a.fim && real ? difDias(a.fim, real) : null}; });
  const concl = prazo.filter(x => x.e.status === 'concluida'), comReal = concl.filter(x => x.desvio !== null), atras = comReal.filter(x => x.desvio > 0);
  const msit = Object.entries(MSIT).map(([s, l]) => [l, M.filter(m => (ultMed(m.id) || {}).sit === s).length]).filter(x => x[1]);
  const sem = M.filter(m => !ultMed(m.id)).length; if (sem) msit.push(['Sem medição', sem]);
  const objsL = objs().map(o => { const N = [...nm.values()].filter(n => (n.alin || []).includes(o.id)), Mo = M.filter(m => (m.necs || []).some(i => N.some(n => n.id === i))); return {o, n: N.filter(n => Mo.some(m => (m.necs || []).includes(n.id))).length, M: Mo, ating: Mo.filter(m => (ultMed(m.id) || {}).sit === 'atingida').length}; }).filter(x => x.M.length);
  const B = planBud(), plan = B.reduce((s, b) => s + b.c + b.i, 0);
  const I = inds().map(x => ({x, anos: anos().map(y => { const L = indMeds(x.id).filter(m => String(m.periodo || '').startsWith(y) && String(m.valor ?? '').trim()), u = L[L.length - 1]; return {y, meta: x['m_' + y] || '', valor: u ? String(u.valor) : '', sit: u ? indSit(x, u)[1] : ''}; })}));
  const K = caps().filter(c => c.sit !== 'cancelada'), R = all('revisao').filter(r => ['aprovada', 'aplicada'].includes(r.status));
  const AV = rrItems().map(x => avalRec('rr', x)), dec = Object.entries(ANT_DEC).filter(([v]) => v).map(([v, l]) => [l, AV.filter(r => r.decisao === v).length]).filter(x => x[1]);
  return {k, prazo, concl, comReal, atras, atrMed: atras.length ? Math.round(atras.reduce((s, x) => s + x.desvio, 0) / atras.length) : 0, msit, objsL, B, plan, I, K, Kc: K.filter(c => c.sit === 'concluida'), R, AV, dec, aberta: !!(cfg().fim && today() <= cfg().fim)};
}

// ===== Cópia de segurança e restauração =====
// A cópia leva todos os documentos (cfg, gates, referenciais) e todas as coleções, com contagens e um hash
// SHA-256 do conteúdo para conferir a integridade. A restauração compara a cópia com os dados atuais e monta
// o plano: novos, alterados, iguais e (só no modo "substituir") removidos. A data de alteração (upd) não conta.
const BK_FORMATOS = ['pdticreator-backup', 'pdticreator-diagnostico'];
const bkLimpo = r => { const {id, upd, ...x} = r || {}; return x; };
function bkPlano(B, modo) {
  const L = [], ign = Object.keys(B.colecoes || {}).filter(c => !COLS.includes(c));
  const docsB = B.docs || {}, kd = Object.keys(DOCS), dn = kd.filter(k => docsB[k] && !S.d[k]), da = kd.filter(k => docsB[k] && S.d[k] && canon(bkLimpo(docsB[k])) !== canon(bkLimpo(S.d[k]))), dr = modo === 'substituir' ? kd.filter(k => !docsB[k] && S.d[k]) : [];
  L.push({c: '', l: 'Configurações, gates e referenciais', novos: dn, alt: da, rem: dr, iguais: kd.filter(k => docsB[k] && S.d[k]).length - da.length});
  for (const c of COLS) {
    if (!(B.colecoes || {})[c]) continue;
    const bk = new Map(B.colecoes[c].filter(r => r && r.id).map(r => [String(r.id), r])), cur = S.c[c];
    const novos = [...bk.keys()].filter(id => !cur.has(id)), alt = [...bk.keys()].filter(id => cur.has(id) && canon(bkLimpo(bk.get(id))) !== canon(bkLimpo(cur.get(id))));
    const rem = modo === 'substituir' ? [...cur.keys()].filter(id => !bk.has(id)) : [];
    L.push({c, l: COL_L[c] || c, novos, alt, rem, iguais: bk.size - novos.length - alt.length});
  }
  const tot = k => L.reduce((s, x) => s + x[k].length, 0);
  return {L, ign, novos: tot('novos'), alt: tot('alt'), rem: tot('rem'), mud: tot('novos') + tot('alt') + tot('rem')};
}

// ===== Textos-modelo das seções de texto da minuta (3.8) =====
// Usados quando a Equipe ainda não redigiu a seção; ficam no domínio porque a aplicação das alterações acatadas
// (que compara parágrafos) também precisa deles.
function defTxt(k) {
  const c = cfg(), o = c.orgao || 'o órgão', v = c.inicio ? `de ${dt(c.inicio)} a ${dt(c.fim)}` : 'do ciclo';
  return {
    apres: `Este Plano Diretor de Tecnologia da Informação e Comunicação (PDTIC) de ${o} orienta as ações de tecnologia no período ${v}. Foi elaborado por equipe designada, com a participação das unidades abrangidas, e submetido ao Comitê de Governança Digital.`,
    intro: `O PDTIC é o instrumento de diagnóstico, planejamento e gestão dos recursos e processos de TIC de ${o}, com vigência ${v}. Ele reúne as necessidades de TIC das unidades abrangidas, prioriza as que serão atendidas e define metas, ações, pessoas, orçamento e riscos para atendê-las.`,
    metod: 'A elaboração seguiu o Guia de PDTIC do SISP, em três fases: Preparação, Diagnóstico e Planejamento. No Diagnóstico, foram avaliados os resultados do PDTIC anterior, o referencial estratégico e a organização da TIC, feita a análise SWOT, estimada a capacidade de execução e levantadas as necessidades com as unidades. As necessidades foram consolidadas, alinhadas às estratégias e aprovadas pelo Comitê. No Planejamento, foram priorizadas por critérios aprovados e desdobradas em metas, ações e planos de pessoal, orçamento e riscos.',
    docs: 'Lei nº 14.133/2021\nDecreto nº 12.198/2024\nPortaria SGD/MGI nº 6.618/2024\nGuia de PDTIC do SISP\nPlanejamento Estratégico Institucional\nPDTIC anterior e relatório de resultados',
    princ: 'Princípios da Estratégia Federal de Governo Digital 2024 a 2027: governo centrado no cidadão e inclusivo; integrado e colaborativo; inteligente e inovador; confiável e seguro; transparente, aberto e participativo; eficiente e sustentável.',
    rev: 'O PDTIC será acompanhado periodicamente pelo Comitê, com relatórios de acompanhamento, e revisado ao menos uma vez por ano ou quando houver mudança relevante de estratégia, orçamento ou capacidade. Cada revisão gera nova versão, aprovada pelo Comitê.',
    conc: `Com este plano, ${o} define as necessidades de TIC que serão atendidas no período, as metas e ações correspondentes e os recursos necessários, em alinhamento à estratégia institucional e à Estratégia Federal de Governo Digital.`
  }[k] || '';
}

// --- Reunião de kickoff do Diagnóstico: pauta, deliberações e revisão do questionário ao vivo.
// A reunião fica em cfg/kickoff; as perguntas são a própria coleção quest (2.6), com os campos
// orig (texto da pauta), sit (situação na revisão), nota (discussão) e aplica (a quem se aplica).
const KO_EQUIPE = ['Diego Kovags Moreira', 'Ivy Stefany Vieira Flores Toscano', 'Gabriela Seredinicki Mendes Braga', 'Flavio Aparecido Angelo', 'Arthur Nunes Santos', 'Breno de Souza Oliveira', 'Bruno Lopes Cotrim', 'Joelson de Souza Paulo', 'Valéria Cristina Vasques'];
const KO_DELIB = [
  ['d2', 'Aprovar o questionário apresentado e definir a data de envio e até quando ele ficará disponível às unidades'],
  ['d3', 'Aprovar a lista de entrevistas, distribuir os entrevistadores e definir até quando serão feitas as entrevistas'],
  ['d4', 'Confirmar os responsáveis por frente e os prazos das frentes, ajustados às datas do questionário e das entrevistas'],
  ['d1', 'Aprovar o cronograma ajustado, com a minuta entregue ao SGCTI até 05/02/2027 (dia 110)'],
  ['d5', 'Fixar a reunião semanal de acompanhamento']];
const KO_DST = {'': 'Pendente', ok: 'Aprovada', aj: 'Aprovada com ajustes', ad: 'Adiada'};
const KO_MST = {'': 'Em discussão', ok: 'Adotar', aj: 'Adotar com ajuste', no: 'Descartar'};
const KO_SIT = {'': 'Em discussão', ok: 'Mantida', alt: 'Alterada', ret: 'Retirada', nova: 'Nova'};
const KO_AP = {todas: 'Todas as unidades', pgt: 'Somente PGT', prt: 'Somente PRTs'};
const KO_BLOCOS = [['A', 'Identificação da unidade', 'Todas as unidades'], ['B', 'Contexto e serviços atuais de TIC', 'Todas as unidades'], ['C', 'Necessidades para 2027-2028', 'Todas as unidades'], ['D', 'Infraestrutura local', 'Somente PRTs'], ['E', 'Validação', 'Todas as unidades']];
const KO_COLS = ['Prioridade na unidade', 'Necessidade (título curto)', 'Problema ou oportunidade', 'Tipo', 'Objetivo do PETI 2026-2030 atendido', 'Gravidade (1 a 5)', 'Urgência (1 a 5)', 'Tendência (1 a 5)', 'Usuários afetados', 'Prazo desejado'];
const KO_TIPOSN = ['sistema novo', 'evolução de sistema', 'infraestrutura e equipamentos', 'contratação de serviço ou licença', 'dados e inteligência', 'segurança e proteção de dados', 'capacitação', 'norma ou processo'];
const KO_ENVIO = 'Formulário eletrônico.';
const KO_QUADRO = 'Preencha o quadro abaixo, uma linha por necessidade, em ordem de importância para a unidade (no máximo 10).';
// [bloco, texto, tipo, obrigatória, gera necessidade]
const KO_QBASE = [
  ['A', 'Unidade.', 'texto', 1, ''], ['A', 'Ponto focal para o PDTIC: nome, cargo, e-mail e telefone.', 'texto', 1, ''], ['A', 'Quem participou da resposta (áreas ou pessoas consultadas).', 'longo', 0, ''],
  ['B', 'Quais processos de trabalho da unidade mais dependem de TIC hoje?', 'longo', 0, ''], ['B', 'Quais sistemas a unidade mais usa? Para cada um, informe a satisfação de 1 (muito baixa) a 5 (muito alta) e o principal problema.', 'longo', 0, ''], ['B', 'Como você avalia, de 1 a 5, o atendimento de suporte, os equipamentos, a conectividade e o acesso remoto?', 'longo', 0, ''], ['B', 'Alguma iniciativa do PDNTI 2024-2025 que interessava à unidade ficou pendente? Qual, e ela ainda é necessária?', 'longo', 0, ''],
  ['C', KO_QUADRO, 'longo', 1, 'qualquer'], ['C', 'Alguma das necessidades depende de outra unidade, de outro órgão do MPU ou de mudança normativa?', 'longo', 0, ''], ['C', 'A unidade já tem orçamento, contratação em curso ou estimativa de custo para alguma delas?', 'longo', 0, ''], ['C', 'O que acontece se a necessidade número 1 não for atendida em 2027-2028?', 'longo', 0, ''],
  ['D', 'Quantas pessoas atuam em TIC na unidade, por vínculo (servidor, terceirizado, estagiário)?', 'texto', 0, ''], ['D', 'As PTMs da região têm problemas recorrentes de link, rede, energia ou sala técnica? Quais?', 'longo', 0, ''], ['D', 'Há equipamentos ou contratos locais vencendo em 2027-2028?', 'longo', 0, ''],
  ['E', 'Responsável pela resposta e data. A Equipe devolverá a lista consolidada da unidade para conferência antes da priorização.', 'texto', 1, '']];
const koBlocoNome = id => { const b = KO_BLOCOS.find(x => x[0] === id); return b ? `${b[0]}. ${b[1]}` : id; };
const koAjudaQuadro = (cols, tipos) => `Colunas do quadro: ${cols.join('; ')}. Tipos: ${tipos.join(', ')}.`;
const koQBase = () => KO_QBASE.map(([b, texto, tipo, obrig, gera], i) => ({codigo: 'Q' + String(i + 1).padStart(2, '0'), bloco: koBlocoNome(b), texto, orig: texto, sit: '', nota: '', aplica: b === 'D' ? 'prt' : 'todas', tipo, opcoes: '', obrig: obrig ? 1 : '', gera, ordem: i + 1, ajuda: texto === KO_QUADRO ? koAjudaQuadro(KO_COLS, KO_TIPOSN) : ''}));
// participantes guardados como lista de nomes; aceita o texto antigo ("Fulano e Beltrano")
const koNomes = v => Array.isArray(v) ? v.filter(Boolean) : String(v || '').split(/\s*,\s*|\s+e\s+/).map(x => x.trim()).filter(Boolean);
const koEquipe = () => { const E = all('equipe').map(e => String(e.nome || '').trim()).filter(Boolean); return [...new Set(E.length ? E : KO_EQUIPE)].sort((a, b) => a.localeCompare(b, 'pt')); };
function koDef() {
  const lin = (L, f) => L.map(f);
  return {
    presenca: {}, convidados: '', notas: {abertura: '', prazo: '', metodo: '', frentes: '', sgcti: '', riscos: ''},
    delib: Object.fromEntries(KO_DELIB.map(([k]) => [k, {st: '', nota: ''}])), prazos: {envio: '', entrev: '', nota: ''},
    cols: [...KO_COLS], tipos: [...KO_TIPOSN], envio: KO_ENVIO, geral: '',
    unid: lin([
      ['Diretoria-Geral e áreas administrativas', 'MPT Digital Administrativo, Cosmos MPU, patrimônio e almoxarifado', '1, 2', 'Bruno e Valéria'],
      ['Secretaria de Gestão de Pessoas', 'MentoRH, frequência, desempenho por competências, teletrabalho', '1, 2', 'Valéria e Bruno'],
      ['SPAI', 'Extrações de dados, BI e infraestrutura de análise', '1, 2', 'Diego e Breno'],
      ['Coordenadoria de Recursos Judiciais (CRJ)', 'Demandas do MPT Digital da atividade finalística', '1, 2', 'Bruno e Gabriela'],
      ['Coordenadorias Nacionais temáticas (reunião conjunta)', 'Sistemas finalísticos e forças-tarefa (ex.: CONATPA)', '1, 3', 'Flavio e Diego'],
      ['Ouvidoria', 'Portal da Ouvidoria e plataforma omnichannel com o cidadão', '2, 3', 'Gabriela e Ivy'],
      ['Corregedoria', 'Sistema da Corregedoria (correição e disciplinar)', '2, 3', 'Ivy e Bruno'],
      ['Encarregado de Dados', 'Já enviou o Ofício nº 6366.2026: detalhar e dimensionar o pedido', '3', 'Flavio e Diego'],
      ['CGIA e NIIA', 'Uso de IA, dados e inovação', '3', 'Breno e Flavio'],
      ['SECOM', 'Portal, transparência e comunicação', '1, 2', 'Arthur e Breno'],
      ['PRTs', 'Escolha das PRTs a decidir (abaixo)', '4', 'Joelson e Valéria']], ([u, por, crit, ent]) => ({ok: true, u, por, crit, ent})),
    prts: lin(['PRT grande (2ª e 15ª, por exemplo)', 'PRT que tem integrante no SGCTI (1ª e 8ª, por exemplo)', 'PRT da 17ª (porte médio, com Joelson integrando a equipe)', 'PRT da Região Norte (11ª ou 14ª, realidade com conectividade e logística diferente)'], t => ({t, sel: false, quais: ''})),
    frentes: lin([
      ['Coordenação, cronograma e interface com CETI e SGCTI', 'Diego Kovags Moreira', 'Ivy Stefany Vieira Flores Toscano', 'Atas, relatório semanal de andamento, ofícios', 'Contínuo'],
      ['Resultados do PDNTI 2024-2025 (2.1)', 'Ivy Stefany Vieira Flores Toscano', 'Gabriela Seredinicki Mendes Braga', 'Avaliação das 46 iniciativas priorizadas e relatório de avaliação', '11/12'],
      ['Referencial estratégico, alinhamento ao PETI 2026-2030 e SWOT', 'Flavio Aparecido Angelo', 'Arthur Nunes Santos', 'Catálogo de objetivos e matriz SWOT', '11/12'],
      ['Organização da TIC: pessoas, contratos, sistemas e infraestrutura', 'Breno de Souza Oliveira', 'Bruno Lopes Cotrim', 'Quadro de pessoal, contratos vigentes e inventário de sistemas e ativos', '11/12'],
      ['Levantamento de necessidades da PGT (secretarias, coordenadorias e órgãos oficiados)', 'Bruno Lopes Cotrim', 'Gabriela Seredinicki Mendes Braga e Diego Kovags Moreira', 'Entrevistas realizadas e questionários recebidos', 'A definir no kickoff'],
      ['Levantamento de necessidades das PRTs', 'Joelson de Souza Paulo', 'Valéria Cristina Vasques', 'Entrevistas, oficinas regionais e questionários recebidos', 'A definir no kickoff'],
      ['Consolidação do inventário e proposta de priorização', 'Arthur Nunes Santos', 'Ivy Stefany Vieira Flores Toscano e Valéria Cristina Vasques', 'Inventário consolidado e proposta de priorização', 'A definir no kickoff']], ([f, resp, apoio, ent, prazo]) => ({f, resp, apoio: koNomes(apoio), ent, data: /^\d\d\/12$/.test(prazo) ? `2026-12-${prazo.slice(0, 2)}` : '', prazo: /^\d\d\/12$/.test(prazo) ? '' : prazo, ok: false})),
    sgcti: lin([
      ['Ponte com as PRTs', 'André Ricardo Pereira Mattos e Messias José Amador do Nascimento são dirigentes de TIC regionais. Eles podem mobilizar os pares, cobrar respostas e conduzir as oficinas regionais com Joelson.'],
      ['Revisão rápida do questionário', 'Envio aos integrantes do SGCTI logo depois do kickoff, com prazo curto para sugestões, antes da expedição às unidades.'],
      ['Checkpoint do inventário', 'O SGCTI vê o inventário consolidado e os critérios de priorização antes do recesso.'],
      ['Estimativas técnicas', 'Carlos Eduardo Espíndola, Flávio Targino da Silva e Roberto Rodrigues Costa podem apoiar a estimativa de esforço e custo das necessidades de sistemas e infraestrutura, em janeiro.']], ([t, d]) => ({t, d, st: '', nota: ''})),
    medidas: lin([
      ['Concentrar a escuta antes do recesso', 'Definir prazos de questionário e entrevistas que concentrem a coleta antes do recesso, evitando atividades de coleta em janeiro', 'Frentes da PGT e das PRTs', 'Datas a definir no kickoff'],
      ['Trocar a prorrogação por entrevista curta', 'Unidade que pedir prorrogação responde em conversa de 30 minutos até o fim da consolidação, registrada pela Equipe', 'Responsável pela frente', 'Até o fim da consolidação'],
      ['Reforço da alta administração', 'Mensagem do Presidente do CETI aos destinatários dos ofícios, lembrando o prazo do art. 8º', 'Coordenação', '08/12'],
      ['Cobrança escalonada', 'Lembrete ao ponto focal no 7º dia, contato telefônico no 12º e comunicação ao titular da unidade no 15º', 'Responsável pela frente, com apoio do SGCTI nas PRTs', 'Conforme o prazo definido no kickoff'],
      ['Necessidade presumida para quem não responder', 'Para a unidade sem resposta, registrar as pendências do PDNTI 2024-2025 e as demandas recorrentes conhecidas como "necessidade presumida, sujeita a validação"', 'Consolidação do inventário', 'Logo depois do fim do questionário'],
      ['Janela curta de validação em janeiro', 'Devolver a cada unidade sua lista consolidada com prazo de 5 dias; silêncio vale como concordância, registrado na ata', 'Coordenação', '07/01 a 13/01']], ([m, como, quem, quando]) => ({m, como, quem, quando, st: ''})),
    ferias: koEquipe().map(p => ({p, ini: '', fim: '', subst: ''})),
    semanal: {dias: ['Quarta-feira'], hora: '', dur: '30 min', local: ''},
    enc: [{o: '', q: '', ate: ''}]
  };
}
// casa um nome da pauta com o integrante cadastrado na equipe (mesmo nome, ou mesmo primeiro e último nome)
function koCasaNome(n) {
  const x = norm(n); if (!x) return n; const E = koEquipe(), pu = s => { const w = norm(s).split(/\s+/); return w[0] + ' ' + w[w.length - 1]; };
  const um = !/\s/.test(x) ? E.filter(e => norm(e).split(/\s+/)[0] === x) : [];
  return E.find(e => norm(e) === x) || E.find(e => pu(e) === pu(n)) || (um.length === 1 ? um[0] : n);
}
function ko() {
  const b = koDef(), d = S.d.kickoff || {}, o = {...b};
  for (const k of Object.keys(b)) if (d[k] !== undefined) o[k] = Array.isArray(b[k]) || typeof b[k] !== 'object' ? d[k] : {...b[k], ...d[k]};
  for (const k of Object.keys(b.delib)) o.delib[k] = {...b.delib[k], ...((d.delib || {})[k] || {})};
  o.frentes = o.frentes.map(f => ({...f, resp: koCasaNome(f.resp), apoio: [...new Set(koNomes(f.apoio).map(koCasaNome))]}));
  o.ferias = [...o.ferias].sort((a, b) => String(a.p).localeCompare(String(b.p), 'pt'));
  o.unid = o.unid.map(u => ({...u, ent: [...new Set(koNomes(u.ent).map(koCasaNome))]}));
  return o;
}
const KO_DIAS = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira'];
const KO_OPCIONAIS = ['Felipe Andres Leon Garcia'];
const koDiasSem = w => Array.isArray(w.dias) ? w.dias : w.dia ? [w.dia] : [];
const koFerias = f => f.ini || f.fim ? [f.ini, f.fim].filter(Boolean).map(dt).join(' a ') : String(f.per || '').trim();
// o que cada slide limpa no registro da reunião (cfg/kickoff); as perguntas e o prazo do questionário o controle limpa à parte
function koLimpo(k) {
  const K = ko(), nt = c => ({notas: {...K.notas, [c]: ''}}), dl = d => ({delib: {...K.delib, [d]: {st: '', nota: ''}}});
  const P = {
    ab: {presenca: {}, convidados: '', ...nt('abertura')}, pz: {...nt('prazo'), ...dl('d1')}, mt: nt('metodo'),
    env: {envio: '', geral: ''}, pzq: {prazos: {envio: '', entrev: '', nota: ''}, ...dl('d2')},
    un: {unid: [], prts: K.prts.map(r => ({...r, sel: false, quais: ''})), ...dl('d3')}, fr: {frentes: [], ...nt('frentes'), ...dl('d4')},
    sg: {sgcti: K.sgcti.map(r => ({...r, st: '', nota: ''})), ...nt('sgcti')},
    ri: {medidas: [], ferias: koEquipe().map(p => ({p, ini: '', fim: '', subst: ''})), semanal: {dias: [], hora: '', dur: '', local: ''}, enc: [], ...nt('riscos'), ...dl('d5')},
    lev: {cols: [], tipos: []}, blC: {cols: [], tipos: []}
  };
  if (k === 'tudo') return {...Object.values(P).reduce((a, b) => ({...a, ...b}), {}), notas: Object.fromEntries(Object.keys(K.notas).map(x => [x, ''])), delib: Object.fromEntries(Object.keys(K.delib).map(x => [x, {st: '', nota: ''}]))};
  return P[k] || {};
}
// decisões da reunião levadas à reprogramação do cronograma (1.7): só sugere; o coordenador revisa e grava
const KO_DATA = '2026-11-30';
function koSugestaoCrono() {
  const K = ko(), p = koPrazos(), C = all('crono'), rows = Object.fromEntries(C.map(x => [x.id, {inicio: x.inicio || '', fim: x.fim || ''}])), exec = {}, M = [];
  const tem = (x, re) => re.test(norm(x.etapa)), fr = re => (K.frentes.find(f => re.test(norm(f.f))) || {}).data || '';
  const fim = (re, d, de) => { if (d) for (const x of C) if (tem(x, re) && rows[x.id].fim !== d) { rows[x.id].fim = d; M.push(`${x.etapa}: término em ${dt(d)} (${de})`); } };
  for (const x of C) if (tem(x, /kickoff|alinhamento inicial/)) {
    rows[x.id] = {inicio: KO_DATA, fim: KO_DATA}; M.push(`${x.etapa}: ${dt(KO_DATA)}`);
    if (today() >= KO_DATA && x.situacao !== 'concluida') exec[x.id] = {situacao: 'concluida', inicioReal: KO_DATA, fimReal: KO_DATA};
  }
  fim(/resultados/, fr(/resultados/), 'frente 2');
  fim(/swot|referencial/, fr(/referencial|swot/), 'frente 3');
  fim(/organizacao da tic/, fr(/organizacao da tic/), 'frente 4');
  fim(/levantar necessidades|entrevistas/, [p.quest, p.entrev, fr(/necessidades da pgt/), fr(/necessidades das prts/)].filter(Boolean).sort().pop(), 'questionário, entrevistas e frentes 5 e 6');
  fim(/consolidar inventario|priorizacao de necessidades/, fr(/consolidacao do inventario/), 'frente 7');
  return {rows, exec, motivo: `Deliberação da reunião de kickoff de ${dt(KO_DATA)}`, origem: M};
}
const KO_ROW = {unid: () => ({ok: true, u: '', por: '', crit: '', ent: []}), frentes: () => ({f: '', resp: '', apoio: [], ent: '', data: '', prazo: '', ok: false}), medidas: () => ({m: '', como: '', quem: '', quando: '', st: ''}), enc: () => ({o: '', q: '', ate: ''})};
// patch para updD a partir de um caminho como "frentes.2.resp" ou "delib.d1.st"
function koPatch(path, v) {
  const [k, ...r] = path.split('.'), base = ko()[k];
  if (Array.isArray(base)) { const A = base.map(x => (x && typeof x === 'object' ? {...x} : x)); const [i, c] = r; if (c === undefined) A[+i] = v; else A[+i] = {...A[+i], [c]: v}; return {[k]: A}; }
  if (!r.length) return {[k]: v};
  const p = {}; let o = p; r.slice(0, -1).forEach(x => { o[x] = {}; o = o[x]; }); o[r[r.length - 1]] = v; return {[k]: p};
}
const koQs = () => all('quest').sort((a, b) => (+a.ordem || 0) - (+b.ordem || 0) || byCode(a, b));
const koBloco = q => (String(q.bloco || '').match(/^([A-Z])\b/) || [])[1] || '';
const koTemPauta = () => koQs().some(q => q.orig);
const koNum = () => { let i = 0; const m = {}; for (const q of koQs()) if (q.sit !== 'ret') m[q.id] = ++i; return m; };
const koConta = () => { const c = {'': 0, ok: 0, alt: 0, ret: 0, nova: 0}; for (const q of koQs()) c[q.sit || ''] = (c[q.sit || ''] || 0) + 1; return c; };
// situação da pergunta depois de editar o texto: sai de "em discussão" ou "mantida" para "alterada" e volta se o texto voltar ao original
const koSitTexto = (q, texto) => !q.orig ? q.sit : texto !== q.orig && (!q.sit || q.sit === 'ok') ? 'alt' : texto === q.orig && q.sit === 'alt' ? '' : q.sit;
// datas do calendário do Diagnóstico (dia 0 = 30/09/2026)
const KO_DIA0 = '2026-09-30', KO_FER = ['2026-12-08', '2026-12-25', '2027-01-01', '2027-02-08', '2027-02-09'];
const koDd = s => new Date(s + 'T12:00:00');
const koDiff = (a, b) => Math.round((koDd(b) - koDd(a)) / 864e5);
const koRecesso = s => s >= '2026-12-20' && s <= '2027-01-06';
function koUteis(a, b) { let c = 0; for (let d = koDd(a); d <= koDd(b); d.setDate(d.getDate() + 1)) { const s = d.toISOString().slice(0, 10), w = d.getDay(); if (w && w !== 6 && !KO_FER.includes(s) && !koRecesso(s)) c++; } return c; }
const koOnde = s => koRecesso(s) ? 'rec' : s > '2027-01-06' && s <= '2027-01-31' ? 'fer' : s < '2026-12-20' ? 'antes' : '';
const koPrazos = () => ({...ko().prazos, quest: (S.d.questionario || {}).prazo || ''});
