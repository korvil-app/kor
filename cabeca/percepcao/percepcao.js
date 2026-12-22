// percepcao de kor (olhos, visao): ponte para a cabeca do alfa,
// dono unico de cerebro/memoria/mentalidade, sem duplicar memoria.
(function (global) {
  "use strict";
  var modo = { ia: "kor", pasta: "percepcao", dono: "alfa",
    comando: "K- alfa konector kor percepcao K-" };
  function executar(entrada) { return { modo: modo, entrada: entrada || {}, feito: true }; }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilCabecaIA = global.KorvilCabecaIA || {};
  global.KorvilCabecaIA["kor/percepcao"] = api;
})(typeof window !== "undefined" ? window : globalThis);
