// Câmera — kor. câmera frontal, traseira e multi câmeras.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Câmera", descricao: "câmera frontal, traseira e multi câmeras",
    passos: ["abrir câmera", "mostrar", "gravar"], ligaCom: ["kor", "sok"] };
  function executar(entrada) {
    return { modo: modo, entrada: entrada || {}, feito: true };
  }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/camera"] = api;
})(typeof window !== "undefined" ? window : globalThis);
