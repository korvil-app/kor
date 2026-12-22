// Olhos leem e copiam — kor. olhos do kor acionam ler e copiar; passa o mouse, abre a tela de permissao, o usuario permite, navega com o mouse nas paginas em tempo real.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kor", nome: "Olhos leem e copiam", descricao: "olhos do kor acionam ler e copiar; passa o mouse, abre a tela de permissao, o usuario permite, navega com o mouse nas paginas em tempo real",
    passos: ["passar o mouse", "permissao do usuario", "ler e copiar", "navegar em tempo real"], ligaCom: ["keditor", "armageddon"] };
  function executar(entrada) { return { modo: modo, entrada: entrada || {}, feito: true }; }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kor/olhos/ler-copiar.js"] = api;
})(typeof window !== "undefined" ? window : globalThis);
