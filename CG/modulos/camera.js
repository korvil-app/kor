// Câmera única (K-O.R): UM stream reaproveitado, UMA prévia espelhada,
// resolução adaptativa ao desempenho. Erros sempre em pt-BR.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.camera)return;
var S=R.S;
function erro(e){var nome=(e&&e.name)||'';
 if(nome==='NotAllowedError'||
    (nome==='SecurityError'&&/permission/i.test(e.message||'')))
  return '📷 Câmera bloqueada: permita o acesso à câmera no navegador e toque no CG de novo.';
 if(nome==='NotFoundError'||nome==='OverconstrainedError')
  return '📷 Nenhuma câmera encontrada neste aparelho.';
 if(nome==='NotReadableError'||nome==='AbortError')
  return '📷 Câmera ocupada por outro programa: feche-o e toque no CG de novo.';
 if(nome==='SecurityError')
  return '📷 Câmera só funciona em página segura (https).';
 return '📷 Não consegui ligar a câmera'+
  (e&&e.message?': '+e.message:'')+'. Toque no CG para tentar de novo.';}
function parar(){if(S.stream){S.stream.getTracks().forEach(function(t){
   try{t.stop();}catch(e){}});S.stream=null;}
 if(S.video){try{S.video.srcObject=null;}catch(e){}
  S.video.style.display='none';}
 S.vendo=false;S.gestosAtivos=false;}
// Se o desempenho pedir, reduz a resolução do stream já aberto.
function aplicarResolucao(){if(!S.stream||!R.mod.desempenho)return;
 var p=R.mod.desempenho.perfil(),tr=S.stream.getVideoTracks()[0];
 if(tr&&tr.applyConstraints)
  tr.applyConstraints({width:{ideal:p.largura},
   height:{ideal:p.altura}}).catch(function(){});}
async function ligar(gen){
 if(S.stream&&S.vendo)return null; // reaproveita o stream único
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)
  return '📷 Este navegador não suporta câmera (use Chrome/Edge em https).';
 var p=R.mod.desempenho?R.mod.desempenho.perfil():
  {largura:640,altura:480};
 try{
  var stream=await navigator.mediaDevices.getUserMedia(
   {video:{facingMode:'user',width:{ideal:p.largura},
     height:{ideal:p.altura},frameRate:{ideal:24,max:30}},
    audio:false});
  if(gen!==S.geracao){stream.getTracks().forEach(function(t){
    try{t.stop();}catch(e){}});return 'cancelado';}
  S.stream=stream;
  var v=R.mod.ui.previa(); // sempre a mesma prévia, nunca a segunda
  S.video=v;v.srcObject=stream;v.style.display='block';
  await v.play();
  if(gen!==S.geracao)return 'cancelado';
  S.vendo=true;R.atualizarStatus();return null;
 }catch(e){if(gen!==S.geracao)return 'cancelado';
  parar();return erro(e);}}
R.mod.camera={ligar:ligar,parar:parar,erro:erro,
 aplicarResolucao:aplicarResolucao};
})();
