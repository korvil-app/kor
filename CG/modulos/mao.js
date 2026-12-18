// CGM — mão, 1 ou 2 mãos (K-O.R), mesmos comandos de sempre. Só carrega
// (e só baixa o Hands) se a página pedir "mao". Landmarks espelhados.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.mao)return;
R.mod.mao={classificar:function(maosBrutas){
 var S=R.S,E=R.mod.espelho,dedos=E.dedos,dist=E.dist,emitir=R.emitir;
 var maos=E.espelharMaos(maosBrutas);
 if(R.mod.ui)R.mod.ui.ponteiros(maos);
 if(!maos||!maos.length){S.giro.manual=false;return;}
 var g=S.giro;
 var fechadas=maos.filter(function(lm){return dedos(lm)===0;}).length;
 var abertas=maos.filter(function(lm){return dedos(lm)>=4;}).length;
 if(maos.length>=2&&fechadas===2){var d=dist(maos[0][0],maos[1][0]);
  if(g.distPunhos&&d-g.distPunhos>0.12)
   emitir('CGM','Aumentar com duas mãos fechadas',{maos:2});
  if(g.distPunhos&&g.distPunhos-d>0.12)
   emitir('CGM','Diminuir com duas mãos fechadas',{maos:2});
  g.distPunhos=d;
  if(!g.manual){g.manual=true;
   emitir('CGM','Girar manual mãos fechadas',{maos:2});}}
 else{g.distPunhos=0;if(fechadas<2)g.manual=false;}
 if(maos.length>=2&&abertas===2&&g.abertas<2){
  g.seqFechar.push(Date.now());
  g.seqFechar=g.seqFechar.filter(function(t){return Date.now()-t<2500;});
  if(g.seqFechar.length>=2){g.auto=!g.auto;g.vel=g.auto?0.5:0;
   emitir('CGM',g.auto?'Girar automático 360':'Parar girar automático',{maos:2});
   g.seqFechar=[];}}
 g.abertas=abertas;
 if(g.auto){g.vel*=0.98;if(g.vel<0.5)g.vel=0.5;
  window.dispatchEvent(new CustomEvent('korvil-cg-giro',
   {detail:{velocidade:g.vel,pagina:S.pagina}}));}
 if(maos.length>=2){var a=maos[0][0],b=maos[1][0];
  if(dist(a,b)<0.16)emitir('CGM','Bater palmas',{maos:2});
  if(dedos(maos[0])>=4&&dedos(maos[1])>=4)emitir('CGM','Duas palmas abertas',{maos:2});
  if(dedos(maos[0])===0&&dedos(maos[1])===0)emitir('CGM','Dois punhos',{maos:2});
  S.historico.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:dist(a,b),t:Date.now()});}
 else{var lm=maos[0],n=dedos(lm),pinca=dist(lm[4],lm[8])<0.05;
  if(pinca&&n<=2)emitir('CGM','Pinça',{maos:1});
  else if(n>=5)emitir('CGM','Mão aberta',{maos:1});
  else if(n===0)emitir('CGM','Punho fechado',{maos:1});
  else if(n===1)emitir('CGM','Apontar',{maos:1});
  else if(n===2)emitir('CGM','Dois dedos',{maos:1});
  else if(n===3)emitir('CGM','Três dedos',{maos:1});
  else if(n===4)emitir('CGM','Quatro dedos',{maos:1});
  S.historico.push({x:lm[0].x,y:lm[0].y,t:Date.now()});}
 S.historico=S.historico.filter(function(h){return Date.now()-h.t<700;});
 if(R.mod.movimento)R.mod.movimento.classificar();
}};})();
