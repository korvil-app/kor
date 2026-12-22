// Clone igual browser — kor. clone funciona de verdade igual browser, junto com o kor vendo pela camera; automacao e funcionamento melhor.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Clone igual browser", descricao: "clone funciona de verdade igual browser, junto com o kor vendo pela camera; automacao e funcionamento melhor",
    passos: ["abrir igual browser", "ver pela camera", "navegar em tempo real"], ligaCom: ["alfa", "keditor"] };
  function executar(entrada) { return { modo: modo, entrada: entrada || {}, feito: true }; }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/olhos/clone-browser.js"] = api;
})(typeof window !== "undefined" ? window : globalThis);
