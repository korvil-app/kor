// Espelho sincronizado (K-O.R): prévia espelhada scaleX(-1), então todo
// landmark entra invertido (x=1-x) antes de classificar. Gesto e prévia
// combinam: mão p/ direita do usuário = "Deslizar mão direita", cabeça e
// braço esquerdo/direito do lado certo, ponteiros no lugar certo.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.espelho)return;
function espelhar(lm){if(!lm)return lm;
 return lm.map(function(p){return Object.assign({},p,{x:1-p.x});});}
R.mod.espelho={
 espelhar:espelhar,
 espelharMaos:function(maos){if(!maos)return maos;return maos.map(espelhar);},
 dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y);},
 dedos:function(lm){var tips=[8,12,16,20],pips=[6,10,14,18],n=0;
  for(var i=0;i<4;i++)if(lm[tips[i]].y<lm[pips[i]].y)n++;
  if(Math.abs(lm[4].x-lm[17].x)>Math.abs(lm[3].x-lm[17].x))n++;return n;}
};})();
