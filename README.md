# profissional.kovags.com

Porta de entrada da área **Profissional** do portal kovags.com, publicada pelo GitHub Pages com domínio próprio.

As páginas **não ficam aqui**: continuam no cPanel, em `kovags.com/profissional/` (inclusive o que é publicado pelo
`publicar.php`). O `index.html` (e o `404.html`, para os demais caminhos) busca a página do caminho pedido
em `https://kovags.com/profissional/<caminho>/index.html?carregar=1` e a abre neste endereço, com um `<base>` que faz
os links e arquivos apontarem para o kovags.com.

No kovags.com, o `.htaccess` libera CORS para este endereço e redireciona `kovags.com/profissional/` para cá
(o parâmetro `carregar=1` evita o redirecionamento quando a página é buscada por esta porta).

## Exceção provisória: `/pdtic/`

A pasta `pdtic/` guarda o PDTICreator (sistema de apoio ao PDTIC), servido direto deste repositório em
`https://profissional.kovags.com/pdtic/` enquanto o endereço definitivo `pdtic.kovags.com` não tem repositório próprio.
Por ser um arquivo real, o GitHub Pages o entrega sem passar pela porta de entrada do cPanel.
Login, dados e permissões ficam no Neon (projeto `pdtic`).

O PDTICreator é organizado em camadas físicas (núcleo, domínio, documentos, telas e controle, mais o
adaptador de dados do portal), em `pdtic/js/` e `pdtic/css/`. A organização e a regra de dependência
estão em [`pdtic/ARQUITETURA.md`](pdtic/ARQUITETURA.md). O cabeçalho e a tela de login usam a marca do
portal kovags (componente `marca-portal`, o mesmo do repositório portal-kovags).
