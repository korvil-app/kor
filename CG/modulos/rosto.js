// CGF — facial (K-O.R). Só carrega (e só baixa o FaceMesh) se a página
// pedir "rosto". Landmarks já entram espelhados (x=1-x).
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.rosto)return;
R.mod.rosto={classificar:function(lmBruto){
 var E=R.mod.espelho,lm=E.espelhar(lmBruto);if(!lm||!lm[454])return;
 if(E.dist(lm[13],lm[14])>0.045)R.emitir('CGF','Abrir boca 1x');
 var nariz=lm[1],centro=(lm[234].x+lm[454].x)/2;
 // x espelhado: nariz p/ direita do centro = cabeça virada p/ direita.
 if(nariz.x-centro>0.06)R.emitir('CGF','Virar cabeça direita e manter 3s');
 else if(centro-nariz.x>0.06)R.emitir('CGF','Virar cabeça esquerda e manter 3s');
}};})();
