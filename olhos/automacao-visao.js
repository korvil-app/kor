// Automação da visão — kor. prioridade do kor: automação e funcionamento melhor; atenção da cabeça decide onde olhar, kor executa.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Automação da visão", descricao: "prioridade do kor: automação e funcionamento melhor; atenção da cabeça decide onde olhar, kor executa",
    passos: ["atenção decide onde olhar", "kor olha", "executa sozinho", "melhora a cada uso"], ligaCom: ["alfa", "sok"] };
  function executar(entrada) {
    return { modo: modo, entrada: entrada || {}, feito: true };
  }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/automacao-visao"] = api;
})(typeof window !== "undefined" ? window : globalThis);
