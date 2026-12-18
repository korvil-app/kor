// CG — Comando de Gestos KORVIL. Dono: K-O.R (repo kor, pasta CG/).
// Carregador LEVE: a página puxa só esta linha e o resto entra sob
// demanda de CG/modulos/ (núcleo+UI na abertura; câmera, modelos, voz e
// classificadores só ao ligar, e só os pedidos em data-modulos).
(function(){'use strict';
var script=document.currentScript;
function lista(txt){var ALIAS={maos:'mao',cgm:'mao',facial:'rosto',
  cgf:'rosto',corporal:'corpo',cgc:'corpo',cgmov:'movimento',cv:'voz'};
 return (txt||'').split(/[,\s]+/).filter(Boolean).map(function(n){
  n=n.toLowerCase();return ALIAS[n]||n;});}
var pedidos=lista(script&&script.getAttribute('data-modulos'));
if(window.__korvilCGreg||window.__korvilCGcfg){
 var cfg0=window.__korvilCGcfg=window.__korvilCGcfg||{};
 if(window.KORVIL_CG&&window.KORVIL_CG.configurar)
  window.KORVIL_CG.configurar(pedidos);
 else (cfg0.fila=cfg0.fila||[]).push(pedidos);
 return;}
try{
 if(window.top&&window.top!==window){
  if(window.top.__korvilCGdono){
   window.KORVIL_CG=window.top.KORVIL_CG;return;}
  window.top.__korvilCGdono=location.href;
  var eu=window;
  window.top.KORVIL_CG={
   ligar:function(){return eu.KORVIL_CG.ligar();},
   desligar:function(){return eu.KORVIL_CG.desligar();},
   alternar:function(){return eu.KORVIL_CG.alternar();},
   ativo:function(){return !!(eu.KORVIL_CG.ativo&&eu.KORVIL_CG.ativo());}};}
 else if(window.__korvilCGdono&&window.KORVIL_CG){
  return; // iframe já é o dono; KORVIL_CG aqui já delega p/ ele
 }
 else window.__korvilCGdono=location.href; // página principal é a dona
}catch(e){/* iframe de outra origem: segue como instância local */}
var src=(script&&script.src)||'';
var base=src?src.replace(/cg\.js(\?.*)?$/,''):'CG/';
var modulos=pedidos.length?pedidos:
 ['mao','rosto','corpo','movimento','voz'];
if(script&&script.getAttribute('data-voz')==='off')
 modulos=modulos.filter(function(m){return m!=='voz';});
window.__korvilCGcfg={
 pagina:(script&&script.getAttribute('data-pagina'))||location.pathname,
 acoesOff:!!(script&&script.getAttribute('data-acoes')==='off'),
 modulos:modulos,base:base,fila:[],acoes:[]};
window.KORVIL_CG={
 ligar:function(){window.__korvilCGcfg.acoes.push('ligar');
  return Promise.resolve(true);},
 alternar:function(){window.__korvilCGcfg.acoes.push('alternar');
  return Promise.resolve(true);},
 desligar:function(){},ativo:function(){return false;},
 configurar:function(l){window.__korvilCGcfg.fila.push(l||[]);}};
var s=document.createElement('script');
s.src=base+'modulos/nucleo.js';s.async=true;
s.onerror=function(){console.error(
 'CG (K-O.R): não consegui baixar o núcleo em '+s.src+
 '. Confira a conexão e recarregue a página.');};
document.head.appendChild(s);
})();
