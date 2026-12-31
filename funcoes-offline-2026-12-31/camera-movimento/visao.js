'use strict';
/* K-O.R — visão local: movimento e luz por diferença de quadros, no aparelho.
   Sem rede, sem modelo baixado. Câmera de casa exige a ponte camera-de-casa/
   já existente — esta página usa só a câmera deste aparelho. */
(function (global) {
  var CHAVE = 'korvil.kor.eventos.v1';
  function brilhoMedio(pixels) { /* pixels RGBA (ImageData.data ou array) -> 0..255 */
    if (!pixels || !pixels.length) return 0;
    var soma = 0, n = 0;
    for (var i = 0; i + 2 < pixels.length; i += 4) {
      soma += 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]; n++;
    }
    return n ? Math.round((soma / n) * 10) / 10 : 0;
  }
  function nivelLuz(brilho) {
    if (brilho < 40) return 'escuro';
    if (brilho < 110) return 'meia-luz';
    if (brilho < 190) return 'claro';
    return 'muito claro';
  }
  function diferencaMovimento(anterior, atual, limiarPixel) {
    /* fração de pixels que mudaram acima do limiar: 0..1 */
    if (!anterior || !atual || anterior.length !== atual.length || !atual.length) return 0;
    limiarPixel = limiarPixel == null ? 28 : limiarPixel;
    var mudaram = 0, total = 0;
    for (var i = 0; i + 2 < atual.length; i += 4) {
      var d = Math.abs(atual[i] - anterior[i]) + Math.abs(atual[i + 1] - anterior[i + 1]) +
              Math.abs(atual[i + 2] - anterior[i + 2]);
      if (d > limiarPixel * 3) mudaram++;
      total++;
    }
    return total ? mudaram / total : 0;
  }
  function registrarEvento(storage, evento, maximo) {
    var lista = [];
    try { lista = JSON.parse(storage.getItem(CHAVE) || '[]'); } catch (e) { lista = []; }
    if (!Array.isArray(lista)) lista = [];
    lista.push(evento);
    maximo = maximo || 100;
    if (lista.length > maximo) lista = lista.slice(lista.length - maximo);
    storage.setItem(CHAVE, JSON.stringify(lista));
    return lista;
  }
  function carregarEventos(storage) {
    try { var v = JSON.parse(storage.getItem(CHAVE) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  var api = { CHAVE: CHAVE, brilhoMedio: brilhoMedio, nivelLuz: nivelLuz,
    diferencaMovimento: diferencaMovimento, registrarEvento: registrarEvento, carregarEventos: carregarEventos };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.KOR_VISAO = api;
})(typeof window !== 'undefined' ? window : globalThis);
