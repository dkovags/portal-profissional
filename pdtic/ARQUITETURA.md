# PDTICreator · arquitetura em camadas

O sistema tem duas partes:

- **Servidor:** API PHP no portal kovags (`kovags.com/api/pdtic/`), no repositório `portal-kovags`, com as camadas
  Dados, Negócio e Api. É ela que confere o login, aplica as regras de negócio e grava no banco.
- **Navegador:** aplicação web sem etapa de build (esta pasta). O `index.html` só monta a página e carrega, em
  ordem, arquivos separados por responsabilidade. Cada camada só usa as camadas abaixo dela.

```
navegador                                   servidor (portal-kovags)                 banco (Neon "pdtic")
controle → telas → documentos → domínio     public/api/pdtic/*.php  (entrada)
   → núcleo → dados-portal.js  ── HTTPS ──>  src/Pdtic/Api        (traduz pedido)
                                             src/Pdtic/Negocio    (regras)   ── SQL ──> RLS, funções pdtic_*,
                                             src/Pdtic/Dados      (consultas)            auditoria por gatilho
```

## Servidor: API PHP

| Ponto de entrada | O que faz |
|---|---|
| `eu.php` | quem entrou e com que papel |
| `mudancas.php?desde=` | registros alterados (a aplicação consulta a cada 3 s) |
| `gravar.php` | `set`, `update` ou `delete` de um registro `coleção/id` |
| `sequencia.php` | reserva códigos seguidos para necessidades |
| `usuarios.php` | lista, autoriza e remove usuários (administrador) |
| `auditoria.php` | consulta a trilha de auditoria (administrador e auditor) |
| `eventos.php` | registra erros, recusas, uso e desempenho; consulta (administrador e auditor) e limpeza (administrador) |
| `arquivos.php` | grava, lê e remove arquivos anexados, em partes |

Regras de negócio no servidor (`src/Pdtic/Negocio`):

- **Login** (`LoginNeonAuth`): JWT do Neon Auth assinado em EdDSA, conferido com a chave pública do serviço,
  emissor, público e validade.
- **Papéis** (`Acesso`): admin, editor, leitura, auditor e demandante (só a própria unidade).
- **Linhas de base** (`LinhaDeBase`): o que um gate aprovado congelou não muda até a reabertura (G1: equipe,
  referências, objetivos do órgão, princípios, cronograma, plano de trabalho, metodologia; G2: necessidades;
  G3: priorização com avaliadores e notas, contribuições à minuta, metas, ações, planos, riscos, indicadores, objetivos de TI, minuta).
- **Gates** (`Gates`): a linha de base é gravada uma vez e não muda; o resumo SHA-256 precisa conferir com o
  retrato; a aprovação exige a linha de base correspondente; a reabertura exige motivo; a publicação exige o G3.
- **Verificador** (`Verificador`, `Ciclo`, `Semelhanca`): os bloqueios do verificador de conformidade de cada
  gate (G1: V17, V22, V23, V25; G2: G1, V01, V02, V03, V19; G3: G2, V12, V15, V16, V20, V29, V30, V34, V26 e V27
  no perfil por iniciativa, e V05 a V09 quando o Decreto nº 12.198/2024 é exigido). Nenhuma aprovação, nem a
  linha de base que a acompanha, passa com bloqueio. Espelha `checks1()`, `checks()` e `checks3()` da camada de
  domínio do navegador, que continua mostrando o verificador completo (com alertas e informações); os dois
  foram conferidos com os mesmos dados.
- **Registros** (`Documentos`): endereço e coleção válidos, limite de tamanho, papel antes e depois da gravação.

O banco continua conferindo: a API entra com o papel `pdtic_api` (sem BYPASSRLS) e, em cada transação, informa
quem é o usuário (`request.jwt.claims`), de modo que as políticas de RLS, `meu_email()` e a trilha de auditoria
valem como antes. Migrações em `portal-kovags/db/pdtic/`.

## Navegador

```
index.html            esqueleto da página (cabeçalho, navegação, área de conteúdo, modal, avisos)
css/pdtic.css         estilos da interface, tela de login e marca do portal kovags

js/0-config.js        configuração da implantação: bibliotecas externas (planilhas, PDF), marca do portal,
                      ponte entre o adaptador de dados e a aplicação
js/dados-portal.js    DADOS: adaptador do portal (login Neon Auth e chamadas à API PHP, único caminho até o banco).
                      Entrega window.claude.use('db' | 'user' | 'downloads')

js/1-nucleo.js        1 NÚCLEO: utilitários, estado (S), coleções e documentos, observabilidade (obs), persistência
                      (banco compartilhado ou, no modo local, IndexedDB com aviso às outras abas)
                      (put/upd/del/putD/updD), perfil institucional, leitura genérica de CSV e tabelas
js/2-dominio.js       2 DOMÍNIO: regras do ciclo do PDTIC (avaliação do plano anterior, levantamento e
                      cobrança, alertas de contratos e ativos, mapa de cobertura, inventário, priorização (notas de vários
                      avaliadores, cenários de capacidade), bibliotecas de ações e riscos, cronograma e carga, contribuições à minuta, dados abertos, restauração pela trilha, apuração automática de indicadores, capacidade, metas, orçamento, indicadores,
                      capacitação, cronograma, reuniões, verificador de conformidade)
js/3-modelo-pptx.js   3 DOCUMENTOS: modelo mínimo de PowerPoint
js/3-modelo-pdf.js    3 DOCUMENTOS: PDF/A-2b a partir do HTML dos documentos (fontes Liberation Sans e perfil sRGB em fontes/)
lib/pdfjs/            bibliotecas de terceiros hospedadas junto do sistema (pdf.js 6.2, build legacy, Apache-2.0, com cmaps e
                      standard_fonts); fontes/ tem Liberation Sans e sRGB (PDF/A) e Inter (interface sem internet)
manual/               manual do usuário (HTML estático com tutorial e telas em img/), aberto pelo item
                      "Manual do usuário" do menu; fora das camadas, não carrega nenhum script
js/3-documentos.js    3 DOCUMENTOS: geração de DOCX, PPTX, HTML, impressão e pacote de publicação
                      (inclui o relatório de andamento por fase, montado com os dados que a tela calcula para o menu)
                      (página pública, CSV, JSON, datapackage); leitura de PDF, DOCX e
                      planilhas (PDNTI, PETI, Plano de Trabalho, Caderno de Trabalho)
js/4-telas.js         4 TELAS: navegação por etapas, cabeçalhos, componentes (grid, kpi, cartões) e
                      uma função v*() por tela
js/5-controle.js      5 CONTROLE: ações (ACT/PACT, CH/PCH), renderização, roteamento, eventos e
                      inicialização
```

## Regra de dependência

```
controle ──> telas ──> documentos ──> domínio ──> núcleo ──> dados (adaptador)
```

- O **núcleo** não conhece regra de negócio nem tela.
- O **domínio** calcula e decide; não monta HTML de tela nem gera arquivo.
- Os **documentos** produzem e leem arquivos a partir do domínio; não tocam na tela.
- As **telas** leem estado e regras e devolvem HTML; não gravam dados.
- O **controle** é a única camada que liga tudo: recebe o clique, chama a regra, grava e redesenha.

Quando uma camada de baixo precisa avisar a interface (redesenhar após gravar, mostrar um aviso, pedir a
carga da lista de usuários), ela usa a **porta de interface** `UI`, declarada no núcleo:

```js
const UI = {render: () => {}, toast: () => {}, schedule: () => {}, carregar: {}};
```

A camada de controle registra as implementações reais ao final de `5-controle.js`. Assim nenhuma camada
inferior chama função de camada superior.

A regra é conferida por `pdtic/testes/camadas.py` (python3, sem dependências): o script lista as funções e
constantes de cada arquivo e falha se algum arquivo chamar função de camada de cima ou se o mesmo nome for
declarado em dois arquivos (os scripts clássicos dividem o mesmo escopo global). Rode-o antes de cada commit.

Casos que já foram corrigidos por ele: textos-modelo das seções (`defTxt`) e forma canônica e hash
(`canon`, `sha`) desceram para domínio e núcleo; o painel do Comitê deixou de montar indicadores de tela na
camada de documentos; o botão PDF/A passou a ser posto pelas telas, e o pedido de PDF/A
(`emPdfA`, `DOC_PDF_ALVOS`) fica nos documentos, em vez de o controle mexer numa variável de outra camada.

## Arquivos anexados

O registro do arquivo (coleção `arq`: nome, tipo, tamanho, SHA-256 e `alvo`, como `docref/<id>`, `pt` ou
`ato1`) é um documento comum, sincronizado e auditado. O conteúdo vai em partes de 700 KB (base64) para fora
dos registros, pela porta `ARQ` do núcleo (`arqPartesGravar`, `arqPartesLer`, `arqPartesRemover`): no
servidor, a capacidade `arquivos` do adaptador (tabela `public.arquivos`, endpoint `arquivos.php`); em modo
local, o depósito `arq` do IndexedDB (base `pdticreator` versão 2). O domínio (`arquivoGuardar`,
`arquivoBlob`, `arquivoExcluir`) limita a 10 MB e confere o hash ao abrir. A trilha de auditoria guarda só o
registro; a cópia de segurança JSON não leva o conteúdo.

## Dias sem expediente

`semExpediente(data)` (domínio) junta fim de semana, feriados nacionais e pontos facultativos usuais (Páscoa
calculada), os dias do art. 62 da Lei 5.010/1966 adotados no MPU, emendas automáticas (segunda antes de
feriado na terça, sexta depois de feriado na quinta), a lista livre `pt.naoUteis` e os períodos de
suspensão. Só o término (a entrega) passa para o próximo dia útil (`diaData`); o início segue o dia corrido
(`diaCorrido`), e a contagem continua em dias corridos. Depois do G1, o servidor aceita mudar só `marco0` em
`cfg/pt` e, no cronograma, só `inicio`/`fim` e os campos de execução (o G1 aprova prazos em dias, não datas).

## Execução do cronograma

Cada etapa de `crono` guarda a execução registrada pelo coordenador: `situacao` ('' não iniciada, `andamento`,
`concluida`, `suspensa`), `inicioReal`, `fimReal` e `obsExec`. `cronoSit` (domínio) calcula o atraso
(término previsto vencido sem conclusão, início vencido sem registro, conclusão depois do previsto) e
`cronoExec` resume. O sistema nunca reprograma: mudar `inicio`/`fim` previstos é decisão do coordenador. O
quadro "Execução do cronograma" (1.7), as cores da linha do tempo e a seção 2 do relatório de andamento usam
esses dados. O servidor libera esses campos depois do G1 (`LinhaDeBase::CRONO_LIVRE`).

## Planilhas de trabalho

Modelos, inventário, trilha de auditoria, saúde do sistema e planilha do levantamento saem em XLSX
(`baixarPlanilha`, controle, sobre `xlsx()`); sem download, copiam CSV. Os importadores leem XLSX ou CSV
(`lerPlanilha`). Os pacotes de dados abertos continuam em CSV.

## Acesso pela unidade

Com `cfg/questionario.dominio` preenchido, a função `pdtic_autorizar_pela_unidade()` dá o papel de
demandante a quem entra com e-mail verificado desse domínio e consta como ponto focal ou titular de uma
unidade em 2.6 (`focalEmail`, `titularEmail`). A API PHP tenta isso em `Acesso::eu` quando a conta não tem
papel; o transporte direto chama a mesma função. O login Microsoft fica atrás de
`window.PDTIC_LOGIN_MICROSOFT` (0-config.js).

## Navegação entre etapas

`navEtapas(view)` (telas) monta, no fim de cada tela do ciclo, os links para a etapa anterior e a próxima,
na ordem de `ST` filtrada por `stOn` (o perfil por iniciativa inclui a 3.0). O controle acrescenta o bloco ao
HTML de cada tela em `renderTela`; não aparece para o demandante.

## Verificador do G1 (cronograma)

Bloqueiam (tela e servidor, `Verificador::g1`): falta dos marcos G1, G3 e publicação e etapa com término antes do
início. São só alertas na tela: falta do marco G2 (V40; o G2 é opcional), etapa com data a definir (V41) e etapa
que termina depois do início da vigência (V42). A data do G1 aprovado por ato da autoridade é a da assinatura;
o dia 0 é a publicação.

## Reprogramação do cronograma

Depois do G1, o plano aprovado são os prazos em dias (`diaIni`/`diaFim`); as datas (`inicio`/`fim`) podem ser
reprogramadas pelo coordenador na 1.7 ("Reprogramar cronograma"). A edição acontece numa cópia (`S.rep`) e só as
etapas que mudaram são gravadas, com `reprog: true` quando diferem do plano aprovado (`cronoAprov`, domínio).
`repValidar` impede término antes do início e término depois do prazo global (dia `prazoGlobal`, contado como o
plano, com as suspensões) para as etapas antes do G3, e avisa términos em dia sem expediente. Cada reprogramação
vai para `cfg/reprog.hist` (data, motivo, de e para por etapa). `cronoCalc` não recalcula etapas reprogramadas
quando o dia 0, as suspensões ou os dias sem expediente mudam. A linha do tempo mostra o plano aprovado tracejado
atrás da etapa reprogramada, e o relatório de andamento traz as duas datas e o último motivo. O botão "Levar as decisões para o cronograma" abre essa edição, dentro da própria apresentação
(slide Cronograma, sem sair da reunião), já preenchida por `koSugestaoCrono` (kickoff em 30/11, concluído; términos das etapas a partir das datas
das frentes, do questionário e das entrevistas), para revisar e gravar. O servidor aceita
`reprog` entre os campos livres do cronograma depois do G1 (`LinhaDeBase::CRONO_LIVRE`).

## Reunião de kickoff (modo apresentação)

`#reuniao` (Apoio › Reunião de kickoff) abre a pauta do kickoff do Diagnóstico em tela cheia, sem cabeçalho,
menu ou nome do sistema, para projetar à equipe. São 17 slides (pauta, itens 1 a 7 e ata), descritos em
`KO_SLIDES` (telas); o controle monta o deck uma vez (`koRender`) e redesenha os slides a cada mudança.
Tudo o que se registra grava no banco ao sair de cada campo: a reunião em `cfg/kickoff` (presença,
deliberações, notas, prazos de envio e de entrevistas, entrevistas, frentes, SGCTI, medidas, férias, reunião
semanal e encaminhamentos), o prazo do questionário em `cfg/questionario.prazo` e as perguntas na própria
coleção `quest` (2.6), com os campos `orig` (texto da pauta), `sit` (em discussão, mantida, alterada, retirada,
nova), `nota` e `aplica`. Pergunta retirada continua na base, mas sai do questionário da unidade (`qAtivas`).
Cada frente tem responsável e participantes escolhidos entre os integrantes da equipe (`frentes[].resp`, `frentes[].apoio` como lista; `koNomes` aceita o texto antigo) e data de entrega (`frentes[].data`), mostrada numa linha do tempo com o recesso e as férias e levada à ata. As colunas e os tipos do quadro de necessidades vão para a orientação da pergunta do quadro. O botão
"Carregar as 15 perguntas da pauta" (`koSemear`) troca a base pelas perguntas da pauta (`KO_QBASE`, domínio).
Cada slide tem "Limpar este slide" (dois cliques), que esvazia os registros dele (`koLimpo`, domínio); no levantamento e nos blocos, apaga as perguntas. Férias e encaminhamentos usam datas; substituto e responsável do encaminhamento saem da equipe designada. O Desfazer guarda retratos da reunião, do prazo e das perguntas; a ata sai em DOCX (`htmlDocx`), com o questionário final como anexo, ou por cópia.

## IA

A IA é uma porta só, `S.ai(pedido, opções) → {text}`, e só sugere: o que volta aparece para a Equipe aceitar,
ajustar ou recusar, e o texto da minuta redigido com IA fica marcado até ser revisado (verificação V16).

- **Pedido (domínio):** `perguntarIA(tipo, prompt, dados, contexto)` monta o pedido com o formato no início
  (`P_META`, `P_SEC`, `P_IMP`, `P_NEC`, `P_AL`), os dados no meio e, no fim, um exemplo preenchido e o lembrete
  do formato (`IA_EX`, `IA_FIM_JSON`, `IA_FIM_TXT`). O texto da minuta volta entre `<<<INÍCIO>>>` e `<<<FIM>>>`.
- **Conferência (domínio):** `jsonDaResposta` e `textoDaResposta` extraem a resposta (tolera blocos de código e
  frases antes e depois); `IA_CONF` confere o conteúdo (ids enviados, tipos permitidos, prazos na vigência,
  quantidades). Se não conferir, `pedidoCorrecao` lista os problemas e pede a resposta corrigida, até `IA_MAX`
  (3) tentativas; depois disso as telas aproveitam só os itens que conferem.
- **Textos longos:** `partesIA` divide o texto do PDTIC anterior em partes de até 15 mil caracteres, nos
  limites de parágrafo.
- **Provedores (controle):** a porta usa o provedor da plataforma, quando houver (`use('sample')`); senão, se a
  Configuração estiver em "Por copiar e colar" (`cfg/ciclo.ia = 'manual'`), usa `iaManual`: o quadro mostra o
  pedido para copiar, recebe a resposta colada e, nas correções, mostra só o pedido de correção, para colar na
  mesma conversa da ferramenta. Telas e regras não sabem qual provedor está ligado.

## Convenções

- Os arquivos são scripts clássicos (sem módulos ES) e compartilham o escopo global: uma declaração
  `const`/`function` de um arquivo fica visível nos seguintes. Por isso a **ordem de carga importa** e o
  código executado na carga de um arquivo só pode usar o que foi declarado antes. Funções chamadas depois
  (em cliques e renderizações) podem usar qualquer camada abaixo.
- Nomes são únicos em todo o sistema (sem redeclaração entre arquivos).
- Cada `<script src>` leva `?v=<hash>` para invalidar o cache do navegador quando o arquivo muda.
- Uma funcionalidade nova se espalha pelas camadas: taxonomias e cálculos no domínio, geração de
  documento em documentos, tela e cartão em telas, ações em controle (antes da linha
  `Object.assign(ACT, PACT); Object.assign(CH, PCH);`).
- Os documentos gerados (minutas, portarias, relatórios, cadernos, apresentações) não mencionam o
  sistema: saem em nome da unidade emissora.
