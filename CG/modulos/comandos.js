// Ações padrão na página (K-O.R): zoom, girar, deslizar, chat, voltar.
// Página com ação própria escuta 'korvil-cg' e desliga o padrão com
// data-acoes="off". Destinos de navegação por voz quem executa é a página.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.comandos)return;
var S=R.S,vis={zoom:1,rot:0,manualTimer:null};
function alvo(){return document.querySelector('[data-korvil-alvo]')||
 document.querySelector('canvas')||document.querySelector('main')||
 document.body;}
function aplicar(){var el=alvo();if(!el||el===document.body)return;
 el.style.transformOrigin='center center';
 el.style.transform='perspective(1200px) rotateY('+vis.rot+
  'deg) scale('+vis.zoom+')';}
function acaoPadrao(det){if(S.acoesOff)return;var n=det.nome;
 if(/Aumentar com duas mãos|Duas mãos afastando/.test(n)||
    n==='aumentar'||n==='ampliar'){vis.zoom=Math.min(3,vis.zoom*1.15);aplicar();}
 else if(/Diminuir com duas mãos|Duas mãos aproximando/.test(n)||
    n==='diminuir'||n==='reduzir'){vis.zoom=Math.max(.4,vis.zoom/1.15);aplicar();}
 else if(n==='Girar manual mãos fechadas'||n==='girar'){
  clearInterval(vis.manualTimer);
  vis.manualTimer=setInterval(function(){
   if(n==='girar'||S.giro.manual){vis.rot=(vis.rot+2)%360;aplicar();}
   else clearInterval(vis.manualTimer);},50);}
 else if(n==='parar'||n==='Parar girar automático'){
  S.giro.auto=false;S.giro.vel=0;clearInterval(vis.manualTimer);}
 else if(n==='abrir chat'||n==='ativar ia'){
  var i=document.getElementById('korvil-voz-icone');if(i)i.click();}
 else if(n==='fechar'){var c=document.getElementById('korvil-chat');
  if(c)c.style.display='none';}
 else if(n==='voltar'){history.back();}
 else if(n==='menu'||n==='mostrar comandos'||n==='abrir menu'){R.revelar();}
 else if(n==='esconder'){
  var b=document.getElementById('korvil-cg-btn');if(b)b.style.opacity='0';
  var s=document.getElementById('korvil-cg-status');if(s)s.style.opacity='0';}
 else if(/Deslizar mão direita/.test(n)){vis.rot=(vis.rot+15)%360;aplicar();}
 else if(/Deslizar mão esquerda/.test(n)){vis.rot=(vis.rot-15)%360;aplicar();}
 else if(/Deslizar mão para cima/.test(n))
  scrollBy({top:-innerHeight*.6,behavior:'smooth'});
 else if(/Deslizar mão para baixo/.test(n))
  scrollBy({top:innerHeight*.6,behavior:'smooth'});}
addEventListener('korvil-cg-giro',function(e){
 if(S.acoesOff)return;
 vis.rot=(vis.rot+(e.detail.velocidade||.5))%360;aplicar();});
R.mod.comandos={acaoPadrao:acaoPadrao};
})();
