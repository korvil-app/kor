// Combinacoes do kor — kor. tudo que for preciso: todas as combinacoes; o clone precisa do cerebro, dos olhos e das maos; cada funcao usa as partes que precisar.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Combinacoes do kor", descricao: "tudo que for preciso: todas as combinacoes; o clone precisa do cerebro, dos olhos e das maos; cada funcao usa as partes que precisar",
    passos: ["combinar partes", "usar o que precisar"], ligaCom: ["alfa", "keditor", "kai"] };
  function executar(entrada) { return { modo: modo, entrada: entrada || {}, feito: true }; }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/olhos/combinacoes.js"] = api;
})(typeof window !== "undefined" ? window : globalThis);
