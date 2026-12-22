// Olho e visão — kor. olho e visão juntos: luz, foco, cor e tudo nesse sentido dentro do olho/visão mesmo, sem separar partezinhas.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Olho e visão", descricao: "olho e visão juntos: luz, foco, cor e tudo nesse sentido dentro do olho/visão mesmo, sem separar partezinhas",
    passos: ["ver", "foco visual", "luz e cor", "reconhecer"], ligaCom: ["alfa", "atencao"] };
  function executar(entrada) {
    return { modo: modo, entrada: entrada || {}, feito: true };
  }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/olho-visao"] = api;
})(typeof window !== "undefined" ? window : globalThis);
