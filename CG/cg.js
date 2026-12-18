// CG — Comando de Gestos KORVIL. Dono: K-O.R (repo kor, pasta CG/).
// CGM=mão (1 ou 2), CGF=facial, CGC=corporal, CGMov=movimento.
// CV (voz) é da K-ONVERSA: comandos em konversa/vozes/cv/, aqui só escuta junto.
// Página usa: <script src="https://korvil-app.github.io/kor/CG/cg.js" data-pagina="nome"></script>
// Eventos: window.addEventListener('korvil-cg',e=>e.detail) e 'korvil-cv'.
(function(){'use strict';if(window.__korvilCG)return;window.__korvilCG=true;
var script=document.currentScript,pagina=(script&&script.getAttribute('data-pagina'))||location.pathname;
var ultimo={},historico=[],editando=null,segurando={nome:null,desde:0};
function emitir(tipo,nome,extra){var agora=Date.now();if(ultimo[nome]&&agora-ultimo[nome]<900)return;ultimo[nome]=agora;
 var det=Object.assign({tipo:tipo,nome:nome,pagina:pagina,quando:agora},extra||{});
 window.dispatchEvent(new CustomEvent('korvil-cg',{detail:det}));
 if(window.KORVIL_CG_ON)try{KORVIL_CG_ON(det)}catch(e){}
 mostrar(tipo+': '+nome);
 // Edição: segurar o gesto 3s no modo editar salva assinatura do comando.
 if(editando){if(segurando.nome!==nome){segurando={nome:nome,desde:agora}}else if(agora-segurando.desde>=3000){salvarEdicao(nome);segurando={nome:null,desde:0}}}
}
function salvarEdicao(assinatura){var escopo=confirm('Salvar para TODAS as páginas? OK=todas, Cancelar=só nesta página ('+pagina+')')?'global':'local';
 var chave='korvil-cg-edit-'+(escopo==='global'?'global':pagina);var dados={};try{dados=JSON.parse(localStorage.getItem(chave)||'{}')}catch(e){}
 dados[editando]={assinatura:assinatura,atualizado:new Date().toISOString()};localStorage.setItem(chave,JSON.stringify(dados));
 mostrar('Comando '+editando+' salvo ('+escopo+'): '+assinatura);editando=null;}
function mostrar(t){var el=document.getElementById('korvil-cg-status');if(el)el.textContent=t;}
// ---- Voz (CV) ao mesmo tempo que gestos: reconhecimento contínuo paralelo ----
var CV=['transformar','girar','parar','abrir asas','voar','ativar ia','confirmar','voltar','menu','ampliar','reduzir','fechar','abrir chat'];
function ligarVoz(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return false;
 var r=new SR();r.lang='pt-BR';r.continuous=true;r.interimResults=false;
 r.onresult=function(ev){for(var i=ev.resultIndex;i<ev.results.length;i++){var txt=ev.results[i][0].transcript.trim().toLowerCase();
  window.dispatchEvent(new CustomEvent('korvil-cv',{detail:{texto:txt,pagina:pagina}}));
  CV.forEach(function(c){if(txt.indexOf(c)>-1)emitir('CV',c,{texto:txt})});}};
 r.onend=function(){try{r.start()}catch(e){}};try{r.start()}catch(e){return false}return true;}
// ---- Classificação mão (1 ou 2 mãos) ----
function dedos(lm){var tips=[8,12,16,20],pips=[6,10,14,18],n=0;for(var i=0;i<4;i++)if(lm[tips[i]].y<lm[pips[i]].y)n++;
 if(Math.abs(lm[4].x-lm[17].x)>Math.abs(lm[3].x-lm[17].x))n++;return n;}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function classificarMaos(maos){if(!maos||!maos.length)return;
 if(maos.length>=2){var a=maos[0][0],b=maos[1][0];
  if(dist(a,b)<0.16)emitir('CGM','Bater palmas',{maos:2});
  if(dedos(maos[0])>=4&&dedos(maos[1])>=4)emitir('CGM','Duas palmas abertas',{maos:2});
  if(dedos(maos[0])===0&&dedos(maos[1])===0)emitir('CGM','Dois punhos',{maos:2});
  historico.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:dist(a,b),t:Date.now()});}
 else{var lm=maos[0],n=dedos(lm),pinca=dist(lm[4],lm[8])<0.05;
  if(pinca&&n<=2)emitir('CGM','Pinça',{maos:1});
  else if(n>=5)emitir('CGM','Mão aberta',{maos:1});
  else if(n===0)emitir('CGM','Punho fechado',{maos:1});
  else if(n===1)emitir('CGM','Apontar',{maos:1});
  else if(n===2)emitir('CGM','Dois dedos',{maos:1});
  else if(n===3)emitir('CGM','Três dedos',{maos:1});
  else if(n===4)emitir('CGM','Quatro dedos',{maos:1});
  historico.push({x:lm[0].x,y:lm[0].y,t:Date.now()});}
 historico=historico.filter(function(h){return Date.now()-h.t<700});
 if(historico.length>4){var p=historico[0],u=historico[historico.length-1],dx=u.x-p.x,dy=u.y-p.y;
  if(dx>0.22)emitir('CGMov','Deslizar mão direita');else if(dx<-0.22)emitir('CGMov','Deslizar mão esquerda');
  else if(dy<-0.22)emitir('CGMov','Deslizar mão para cima');else if(dy>0.22)emitir('CGMov','Deslizar mão para baixo');
  if(p.d&&u.d){if(u.d-p.d>0.18)emitir('CGMov','Duas mãos afastando');else if(p.d-u.d>0.18)emitir('CGMov','Duas mãos aproximando');}}}
// ---- Facial (CGF) e corporal (CGC): aproximações por landmarks ----
function classificarFace(lm){if(!lm)return;var boca=dist(lm[13],lm[14]);
 if(boca>0.045)emitir('CGF','Abrir boca 1x');
 var nariz=lm[1],esq=lm[234],dir=lm[454],centro=(esq.x+dir.x)/2;
 if(nariz.x-centro>0.06)emitir('CGF','Virar cabeça direita e manter 3s');
 else if(centro-nariz.x>0.06)emitir('CGF','Virar cabeça esquerda e manter 3s');}
function classificarPose(lm){if(!lm)return;var pe=lm[11],pd=lm[12],me=lm[15],md=lm[16];
 if(me.y<pe.y&&md.y<pd.y)emitir('CGC','Braços para cima');
 else if(me.y<pe.y)emitir('CGC','Braço esquerdo para cima');
 else if(md.y<pd.y)emitir('CGC','Braço direito para cima');
 if(Math.abs(me.y-pe.y)<0.08&&Math.abs(md.y-pd.y)<0.08&&Math.abs(me.x-md.x)>0.6)emitir('CGC','Pose T');}
// ---- Ligar câmera + MediaPipe (Hands 2 mãos, FaceMesh, Pose) ----
function carregar(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
async function ligar(){ligarVoz(); // voz junto, sem esperar câmera
 var video=document.createElement('video');video.playsInline=true;video.muted=true;
 video.style.cssText='position:fixed;left:10px;bottom:10px;width:150px;border-radius:12px;z-index:99997;border:1px solid #22d3ee;transform:scaleX(-1)';
 document.body.appendChild(video);
 var stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});video.srcObject=stream;await video.play();
 var base='https://cdn.jsdelivr.net/npm/@mediapipe/';
 await carregar(base+'hands/hands.js');await carregar(base+'face_mesh/face_mesh.js');await carregar(base+'pose/pose.js');
 var hands=new Hands({locateFile:function(f){return base+'hands/'+f}});
 hands.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:.6,minTrackingConfidence:.6});
 hands.onResults(function(r){classificarMaos(r.multiHandLandmarks)});
 var face=new FaceMesh({locateFile:function(f){return base+'face_mesh/'+f}});
 face.setOptions({maxNumFaces:1,refineLandmarks:true});face.onResults(function(r){if(r.multiFaceLandmarks)classificarFace(r.multiFaceLandmarks[0])});
 var pose=new Pose({locateFile:function(f){return base+'pose/'+f}});
 pose.setOptions({modelComplexity:1});pose.onResults(function(r){classificarPose(r.poseLandmarks)});
 (async function loop(){await hands.send({image:video});await face.send({image:video});await pose.send({image:video});requestAnimationFrame(loop)})();
 mostrar('CG ligado: mãos (1 ou 2), rosto, corpo, movimento e voz juntos');}
// ---- Botão + editor de comandos (qualquer lugar, sem abrir página da dona) ----
function montar(){if(document.getElementById('korvil-cg-btn'))return;
 var b=document.createElement('button');b.id='korvil-cg-btn';b.textContent='✋ CG';
 b.style.cssText='position:fixed;left:14px;top:76px;z-index:99999;background:#120a2a;color:#fff;border:1px solid #22d3ee;border-radius:999px;padding:9px 13px;cursor:pointer;font:600 13px system-ui';
 var st=document.createElement('div');st.id='korvil-cg-status';
 st.style.cssText='position:fixed;left:14px;top:118px;z-index:99999;color:#a5f3fc;font:12px system-ui;text-shadow:0 1px 4px #000;max-width:240px';
 b.onclick=function(){ligar().catch(function(e){mostrar('Câmera não liberada: '+e.message)})};
 b.oncontextmenu=function(ev){ev.preventDefault();var c=prompt('Editar comando (CGM/CGF/CGC/CGMov/CV + nome). Depois segure o gesto/fale por 3s:');if(c){editando=c;mostrar('Segure o gesto 3s para salvar: '+c)}};
 document.body.appendChild(b);document.body.appendChild(st);}
window.KORVIL_CG={ligar:ligar,ligarVoz:ligarVoz,editar:function(c){editando=c;mostrar('Segure o gesto 3s: '+c)},emitir:emitir,pagina:pagina};
if(document.body)montar();else document.addEventListener('DOMContentLoaded',montar);
})();
