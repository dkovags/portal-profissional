// PDTICreator · configuração da implantação (portal): endereços de bibliotecas externas, marca do portal
// e ponte entre o adaptador de dados (módulo) e a aplicação.
// Versão do portal: o sistema conversa com o Neon (login Google, Data API e regras de acesso no banco).
window.PDTIC_PORTAL = true;
window.PDTIC_XLSX = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs';
window.PDTIC_PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
(function () {
  var done, ready = new Promise(function (r) { done = r; });
  window.__pdticReady = done;
  window.claude = {use: function (n) { return ready.then(function (caps) { return caps && caps[n] || null; }); }};
})();
window.PDTIC_MARCA = '<a class="marca-portal" href="https://kovags.com/portal/" aria-label="kovags, página inicial do portal" title="Página inicial do portal"><span>kovags<b>.</b></span><svg viewBox="0 0 252 120" aria-hidden="true" fill="none" stroke-width="9" stroke-linecap="round"><path d="M80 24H18Q8 24 8 34V86Q8 96 18 96H80" stroke="#f0a35e"/><circle cx="110" cy="60" r="38" stroke="#7fc4b4"/><path d="M140 96 166 24 192 96 218 24 244 96" stroke="#c3a6e0" stroke-linejoin="round"/></svg></a>';
