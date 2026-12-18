// Modelos MediaPipe sob demanda (K-O.R): baixa SÓ o modelo que a página
// pediu (mão/rosto/corpo), loop leve com ritmo adaptativo, pausa com a
// aba escondida e falha isolada por modelo (um cair não mata os outros).
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.modelos)return;
var S=R.S,timer=null,ciclo=0;
var DEFS={
 mao:{chave:'mao',global:'Hands',arquivo:'hands/hands.js',pasta:'hands/',
  opcoes:function(c){return {maxNumHands:2,modelComplexity:c,
   minDetectionConfidence:.6,minTrackingConfidence:.6};},
  onResults:function(r){if(R.mod.mao)
   R.mod.mao.classificar(r.multiHandLandmarks);}},
 rosto:{chave:'rosto',global:'FaceMesh',arquivo:'face_mesh/face_mesh.js',
  pasta:'face_mesh/',
  opcoes:function(){return {maxNumFaces:1,refineLandmarks:true};},
  onResults:function(r){if(R.mod.rosto&&r.multiFaceLandmarks)
   R.mod.rosto.classificar(r.multiFaceLandmarks[0]);}},
 corpo:{chave:'corpo',global:'Pose',arquivo:'pose/pose.js',pasta:'pose/',
  opcoes:function(c){return {modelComplexity:c};},
  onResults:function(r){if(R.mod.corpo)
   R.mod.corpo.classificar(r.poseLandmarks);}}};
function seguro(fn){return function(r){try{fn(r);}catch(e){}};}
function comTimeout(p,ms){return new Promise(function(res,rej){
 var t=setTimeout(function(){rej(new Error('tempo esgotado'));},ms);
 Promise.resolve(p).then(function(v){clearTimeout(t);res(v);},
  function(e){clearTimeout(t);rej(e);});});}
async function carregarModelo(def,base){try{
  if(!window[def.global])await R.carregarScript(base+def.arquivo);
  if(!window[def.global])throw new Error(def.global+' não carregou');
  var c=R.mod.desempenho?R.mod.desempenho.perfil().complexidade:1;
  var m=new window[def.global](
   {locateFile:function(f){return base+def.pasta+f;}});
  m.setOptions(def.opcoes(c));m.onResults(seguro(def.onResults));
  return m;
 }catch(e){return null;}}
function fechar(lista){
 (lista||Object.keys(S.modelos).map(function(k){return S.modelos[k];}))
  .forEach(function(m){if(m&&m.close)try{m.close();}catch(e){}});
 if(!lista)S.modelos={};}
async function enviar(chave){var modelo=S.modelos[chave];
 if(!modelo||S.modelosDesligados[chave]||!S.video)return;
 try{await comTimeout(modelo.send({image:S.video}),8000);
  S.falhas[chave]=0;}
 catch(e){if(!S.cgAtivo)return;
  S.falhas[chave]=(S.falhas[chave]||0)+1;
  if(S.falhas[chave]>=3){S.modelosDesligados[chave]=true;
   S.gestosAtivos=Object.keys(S.modelos).some(function(k){
    return S.modelos[k]&&!S.modelosDesligados[k];});
   R.mostrar('⚠ Modelo de '+R.ROTULO[chave]+
    ' falhou e foi desligado; os outros continuam. '+
    'Religue o CG para tentar de novo.');}}}
function pedidos(){return ['mao','rosto','corpo']
 .filter(function(k){return S.desejados.indexOf(k)>-1;});}
async function passo(){if(!S.cgAtivo)return;var inicio=Date.now();ciclo++;
 var D=R.mod.desempenho;
 if(D&&D.pausado()){ // aba escondida: zero processamento, só espera
  timer=setTimeout(passo,D.esperaPausa);return;}
 if(S.video&&S.video.readyState>=2){
  var lista=pedidos(),outros=lista.filter(function(k){return k!=='mao';});
  if(lista.indexOf('mao')>-1)await enviar('mao'); // mão todo ciclo
  if(S.cgAtivo&&outros.length) // rosto/corpo alternando, 1 por ciclo
   await enviar(outros[ciclo%outros.length]);
  else if(S.cgAtivo&&lista.length&&lista.indexOf('mao')<0)
   await enviar(lista[ciclo%lista.length]);}
 if(!S.cgAtivo)return;
 var gasto=Date.now()-inicio;
 if(D&&D.registrar(gasto)&&R.mod.camera)
  R.mod.camera.aplicarResolucao();
 var alvo=D?D.perfil().intervalo:50;
 timer=setTimeout(passo,Math.max(0,alvo-gasto));}
async function iniciar(gen){
 var lista=pedidos();if(!lista.length)return [];
 var base='https://cdn.jsdelivr.net/npm/@mediapipe/';
 var criados=await Promise.all(lista.map(function(k){
  return carregarModelo(DEFS[k],base);}));
 if(gen!==S.geracao){fechar(criados);return ['cancelado'];}
 var faltaram=[];
 lista.forEach(function(k,i){S.modelos[k]=criados[i];
  if(!criados[i]){faltaram.push(R.ROTULO[k]);
   S.modelosDesligados[k]=true;}});
 S.gestosAtivos=criados.some(function(m){return !!m;});
 if(S.gestosAtivos)passo();
 return faltaram;}
function parar(){clearTimeout(timer);timer=null;fechar();}
R.mod.modelos={iniciar:iniciar,parar:parar,fechar:fechar};
})();
