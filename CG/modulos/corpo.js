// CGC — corporal (K-O.R). Só carrega (e só baixa o Pose) se a página
// pedir "corpo". Landmarks já entram espelhados (x=1-x).
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.corpo)return;
R.mod.corpo={classificar:function(lmBruto){
 var lm=R.mod.espelho.espelhar(lmBruto);if(!lm||!lm[16])return;
 var pe=lm[11],pd=lm[12],me=lm[15],md=lm[16];
 // 11/15 = ombro/pulso esquerdos do usuário, 12/16 = direitos (anatômico).
 if(me.y<pe.y&&md.y<pd.y)R.emitir('CGC','Braços para cima');
 else if(me.y<pe.y)R.emitir('CGC','Braço esquerdo para cima');
 else if(md.y<pd.y)R.emitir('CGC','Braço direito para cima');
 if(Math.abs(me.y-pe.y)<0.08&&Math.abs(md.y-pd.y)<0.08&&
    Math.abs(me.x-md.x)>0.6)R.emitir('CGC','Pose T');
}};})();
