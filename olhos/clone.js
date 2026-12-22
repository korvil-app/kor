// Clone visual — kor. clonar qualquer site ou coisa pela visão.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Clone visual", descricao: "clonar qualquer site ou coisa pela visão",
    passos: ["ver", "copiar estrutura", "recriar"], ligaCom: ["keditor", "forja"] };
  function executar(entrada) {
    return { modo: modo, entrada: entrada || {}, feito: true };
  }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/clone"] = api;
})(typeof window !== "undefined" ? window : globalThis);
