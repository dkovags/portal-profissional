// PDTICreator · configuração da implantação (portal): endereços de bibliotecas externas, marca do portal
// e ponte entre o adaptador de dados (módulo) e a aplicação.
// Versão do portal: login Google pelo Neon Auth e dados pela API PHP do portal (kovags.com/api/pdtic).
window.PDTIC_PORTAL = true;
// login com a conta institucional (Microsoft Entra ID): ligue depois de cadastrar o aplicativo no Entra ID e o provedor no Neon Auth
window.PDTIC_LOGIN_MICROSOFT = false;
// bibliotecas hospedadas junto do sistema (funcionam sem internet): pdf.js 6.2 (build legacy, Apache-2.0) em lib/pdfjs;
// as planilhas XLSX são lidas pelo próprio sistema (3-documentos.js), sem biblioteca externa
window.PDTIC_PDFJS = new URL('lib/pdfjs/pdf.min.mjs', document.baseURI).href;
(function () {
  var done, ready = new Promise(function (r) { done = r; });
  window.__pdticReady = done;
  window.claude = {use: function (n) { return ready.then(function (caps) { return caps && caps[n] || null; }); }};
})();
window.PDTIC_MARCA = '<a class="marca-portal" href="https://kovags.com/portal/" aria-label="kovags, página inicial do portal" title="Página inicial do portal"><span>kovags<b>.</b></span><svg viewBox="0 0 252 120" aria-hidden="true" fill="none" stroke-width="9" stroke-linecap="round"><path d="M80 24H18Q8 24 8 34V86Q8 96 18 96H80" stroke="#f0a35e"/><circle cx="110" cy="60" r="38" stroke="#7fc4b4"/><path d="M140 96 166 24 192 96 218 24 244 96" stroke="#c3a6e0" stroke-linejoin="round"/></svg></a>';
