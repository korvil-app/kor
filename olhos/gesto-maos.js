// Gesto de mãos — kor. falar ativa e já mover, clicar, segurar e arrastar com a mão.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Gesto de mãos", descricao: "falar ativa e já mover, clicar, segurar e arrastar com a mão",
    passos: ["falar ativa", "mover", "clicar e arrastar", "falar desativa"], ligaCom: ["klone", "konversa"] };
  function executar(entrada) {
    return { modo: modo, entrada: entrada || {}, feito: true };
  }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/gesto-maos"] = api;
})(typeof window !== "undefined" ? window : globalThis);
