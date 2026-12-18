// Desempenho leve (K-O.R): qualidade e ritmo adaptativos, pausa fora da
// tela. Aparelho fraco / economia de dados começa menor e mais devagar;
// se cada quadro demora, o intervalo cresce e a câmera reduz sozinha.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.desempenho)return;
var fraco=(navigator.hardwareConcurrency||8)<=4||
 (navigator.connection&&navigator.connection.saveData)||
 /Android|iPhone|iPad/i.test(navigator.userAgent||'');
var nivel=fraco?1:0; // 0 normal, 1 leve, 2 muito leve
var ema=0,amostras=0;
var PERFIS=[
 {intervalo:50,largura:640,altura:480,complexidade:1},
 {intervalo:80,largura:480,altura:360,complexidade:0},
 {intervalo:140,largura:320,altura:240,complexidade:0}];
R.mod.desempenho={
 perfil:function(){return PERFIS[nivel];},
 nivel:function(){return nivel;},
 // Recebe a duração do quadro; devolve true se o nível mudou (p/ câmera
 registrar:function(ms){ema=amostras?ema*0.8+ms*0.2:ms;amostras++;
  if(amostras<8)return false;
  if(ema>90&&nivel<2){nivel++;amostras=0;ema=0;return true;}
  if(ema<28&&nivel>0&&amostras>120){nivel--;amostras=0;ema=0;return true;}
  return false;},
 pausado:function(){return document.hidden===true;},
 esperaPausa:400
};})();
