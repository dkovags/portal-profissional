# PDTICreator · arquitetura em camadas

O sistema é uma aplicação web sem etapa de build: o `index.html` só monta a página e carrega, em ordem,
arquivos separados por responsabilidade. Cada camada só usa as camadas abaixo dela.

```
index.html            esqueleto da página (cabeçalho, navegação, área de conteúdo, modal, avisos)
css/pdtic.css         estilos da interface, tela de login e marca do portal kovags

js/0-config.js        configuração da implantação: bibliotecas externas (planilhas, PDF), marca do portal,
                      ponte entre o adaptador de dados e a aplicação
js/dados-portal.js    DADOS: adaptador do portal (Neon Auth, Data API com RLS, assinatura de alterações,
                      auditoria, usuários). Entrega window.claude.use('db' | 'user' | 'downloads')

js/1-nucleo.js        1 NÚCLEO: utilitários, estado (S), coleções e documentos, persistência
                      (put/upd/del/putD/updD), perfil institucional, leitura genérica de CSV e tabelas
js/2-dominio.js       2 DOMÍNIO: regras do ciclo do PDTIC (avaliação do plano anterior, levantamento e
                      cobrança, inventário, priorização, capacidade, metas, orçamento, indicadores,
                      capacitação, cronograma, reuniões, verificador de conformidade)
js/3-modelo-pptx.js   3 DOCUMENTOS: modelo mínimo de PowerPoint
js/3-documentos.js    3 DOCUMENTOS: geração de DOCX, PPTX, HTML e impressão; leitura de PDF, DOCX e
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
