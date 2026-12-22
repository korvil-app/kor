// Gravar tela dos dispositivos — kor. kor gravando a tela dos dispositivos, igual ao arquivo que ele estava criando.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Gravar tela dos dispositivos", descricao: "kor gravando a tela dos dispositivos, igual ao arquivo que ele estava criando",
    passos: ["gravar tela", "mostrar ao vivo", "guardar"], ligaCom: ["sok", "alfa"] };
  function executar(entrada) { return { modo: modo, entrada: entrada || {}, feito: true }; }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/olhos/gravar-tela.js"] = api;
})(typeof window !== "undefined" ? window : globalThis);
