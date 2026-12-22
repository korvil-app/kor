// Scanner — kor. scanner faz parte do kor: ler e explicar o que é mostrado.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Scanner", descricao: "scanner faz parte do kor: ler e explicar o que é mostrado",
    passos: ["escanear", "reconhecer", "explicar"], ligaCom: ["alfa", "kbd"] };
  function executar(entrada) {
    return { modo: modo, entrada: entrada || {}, feito: true };
  }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/scanner"] = api;
})(typeof window !== "undefined" ? window : globalThis);
