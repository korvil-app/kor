// CGMov — movimento (K-O.R): deslizes a partir do histórico das mãos.
// Só carrega se a página pedir "movimento"; sem ele, CGM segue igual.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.movimento)return;
R.mod.movimento={classificar:function(){
 var S=R.S,h=S.historico;
 if(h.length<=4)return;
 var p=h[0],u=h[h.length-1],dx=u.x-p.x,dy=u.y-p.y;
 // dx já espelhado: dx>0 é a mão indo para a direita do usuário.
 if(dx>0.22){R.emitir('CGMov','Deslizar mão direita');
  if(S.giro.auto){S.giro.vel=Math.min(6,S.giro.vel+2);
   R.emitir('CGM','Acelerar giro apontando');}}
 else if(dx<-0.22)R.emitir('CGMov','Deslizar mão esquerda');
 else if(dy<-0.22)R.emitir('CGMov','Deslizar mão para cima');
 else if(dy>0.22)R.emitir('CGMov','Deslizar mão para baixo');
 if(p.d&&u.d){
  if(u.d-p.d>0.18)R.emitir('CGMov','Duas mãos afastando');
  else if(p.d-u.d>0.18)R.emitir('CGMov','Duas mãos aproximando');}
}};})();
