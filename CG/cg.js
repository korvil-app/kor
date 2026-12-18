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
 try{acaoPadrao(det)}catch(e){}
 mostrar(tipo+': '+nome);
 // Edição: segurar o gesto 3s no modo editar salva assinatura do comando.
 if(editando){if(segurando.nome!==nome){segurando={nome:nome,desde:agora}}else if(agora-segurando.desde>=3000){salvarEdicao(nome);segurando={nome:null,desde:0}}}
}
function salvarEdicao(assinatura){var escopo=confirm('Salvar para TODAS as páginas? OK=todas, Cancelar=só nesta página ('+pagina+')')?'global':'local';
 var chave='korvil-cg-edit-'+(escopo==='global'?'global':pagina);var dados={};try{dados=JSON.parse(localStorage.getItem(chave)||'{}')}catch(e){}
 dados[editando]={assinatura:assinatura,atualizado:new Date().toISOString()};localStorage.setItem(chave,JSON.stringify(dados));
 mostrar('Comando '+editando+' salvo ('+escopo+'): '+assinatura);editando=null;}
var mostrarTimer=null;function mostrar(t){var el=document.getElementById('korvil-cg-status');if(!el)return;el.textContent=t;el.style.opacity='1';clearTimeout(mostrarTimer);mostrarTimer=setTimeout(function(){el.style.opacity='0'},3500);}
function revelar(){var b=document.getElementById('korvil-cg-btn');if(b){b.style.opacity='1';clearTimeout(b._t);b._t=setTimeout(function(){b.style.opacity='0.15'},4000);}}
// ---- Voz (CV) ao mesmo tempo que gestos: reconhecimento contínuo paralelo ----
var ativos=null;try{ativos=JSON.parse(localStorage.getItem('korvil-cg-ativos-'+pagina)||'null')}catch(e){}
var PRON={'calma':'kalma','para calma':'kalma','afortunado':'kafortunado','ca te pe':'ktp','sistema cá':'sistemak','ca ele':'kloja','kaede':'kloja','com fome':'komfome','konfome':'komfome','cai':'kai','ca be de':'kbd','soc':'sok','omega':'omega','conversa':'konversa','koponversa':'konversa','caitor':'keditor','clone':'klone','alfa':'alfa','forja':'forja'};
var CV=['transformar','girar automático','aumentar','diminuir','mostrar comandos','esconder','adicionar comando','tirar comando','mudar comando','girar','parar','abrir asas','voar','ativar ia','confirmar','voltar','menu','ampliar','reduzir','fechar','abrir chat'];
function ligarVoz(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return false;
 var r=new SR();r.lang='pt-BR';r.continuous=true;r.interimResults=false;
 r.onresult=function(ev){for(var i=ev.resultIndex;i<ev.results.length;i++){var txt=ev.results[i][0].transcript.trim().toLowerCase();
  window.dispatchEvent(new CustomEvent('korvil-cv',{detail:{texto:txt,pagina:pagina}}));
  CV.forEach(function(c){if(txt.indexOf(c)>-1){emitir('CV',c,{texto:txt});if(c==='mostrar comandos')revelar();}});
  Object.keys(PRON).forEach(function(k){if(txt.indexOf(k)>-1)emitir('CV','chamar '+PRON[k],{ia:PRON[k],texto:txt})});}};
 r.onend=function(){try{r.start()}catch(e){}};try{r.start()}catch(e){return false}return true;}
// ---- Classificação mão (1 ou 2 mãos) ----
function dedos(lm){var tips=[8,12,16,20],pips=[6,10,14,18],n=0;for(var i=0;i<4;i++)if(lm[tips[i]].y<lm[pips[i]].y)n++;
 if(Math.abs(lm[4].x-lm[17].x)>Math.abs(lm[3].x-lm[17].x))n++;return n;}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
var estado={punhosDesde:0,distPunhos:0,girarManual:false,seqFechar:[],girarAuto:false,velGiro:0,abertas:0};
function ponteiros(maos){var cv=document.getElementById('korvil-cg-ponteiros');if(!cv)return;var ctx=cv.getContext('2d');cv.width=innerWidth;cv.height=innerHeight;ctx.clearRect(0,0,cv.width,cv.height);cv.style.opacity='1';clearTimeout(cv._t);cv._t=setTimeout(function(){cv.style.opacity='0'},2500);
 (maos||[]).forEach(function(lm){ctx.strokeStyle='#22d3ee';ctx.fillStyle='#e879f9';lm.forEach(function(pt){ctx.beginPath();ctx.arc((1-pt.x)*cv.width,pt.y*cv.height,4,0,7);ctx.fill();});});}
function classificarMaos(maos){ponteiros(maos);if(!maos||!maos.length){estado.girarManual=false;return;}
 var fechadas=maos.filter(function(lm){return dedos(lm)===0}).length,abertas=maos.filter(function(lm){return dedos(lm)>=4}).length;
 if(maos.length>=2&&fechadas===2){var d=dist(maos[0][0],maos[1][0]);
  if(estado.distPunhos&&d-estado.distPunhos>0.12)emitir('CGM','Aumentar com duas mãos fechadas',{maos:2});
  if(estado.distPunhos&&estado.distPunhos-d>0.12)emitir('CGM','Diminuir com duas mãos fechadas',{maos:2});
  estado.distPunhos=d;
  if(!estado.girarManual){estado.girarManual=true;emitir('CGM','Girar manual mãos fechadas',{maos:2});}}
 else{estado.distPunhos=0;if(fechadas<2)estado.girarManual=false;}
 if(maos.length>=2&&abertas===2&&estado.abertas<2){estado.seqFechar.push(Date.now());estado.seqFechar=estado.seqFechar.filter(function(t){return Date.now()-t<2500});
  if(estado.seqFechar.length>=2){estado.girarAuto=!estado.girarAuto;estado.velGiro=estado.girarAuto?0.5:0;emitir('CGM',estado.girarAuto?'Girar automático 360':'Parar girar automático',{maos:2});estado.seqFechar=[];}}
 estado.abertas=abertas;
 if(estado.girarAuto){estado.velGiro*=0.98;if(estado.velGiro<0.5)estado.velGiro=0.5;
  window.dispatchEvent(new CustomEvent('korvil-cg-giro',{detail:{velocidade:estado.velGiro,pagina:pagina}}));}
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
  if(dx>0.22){emitir('CGMov','Deslizar mão direita');if(estado.girarAuto){estado.velGiro=Math.min(6,estado.velGiro+2);emitir('CGM','Acelerar giro apontando');}}else if(dx<-0.22)emitir('CGMov','Deslizar mão esquerda');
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
// ---- Ações padrão na página (cada página só usa o configurado dela) ----
// Alvo: elemento [data-korvil-alvo], senão o canvas 3D/tela principal, senão <main>.
// Página com ação própria escuta 'korvil-cg'/'korvil-cg-giro' e pode desligar
// o padrão com data-acoes="off" no script do CG.
var vis={zoom:1,rot:0,manualTimer:null};
function alvo(){return document.querySelector('[data-korvil-alvo]')||document.querySelector('canvas')||document.querySelector('main')||document.body;}
function aplicar(){var el=alvo();if(!el||el===document.body)return;
 el.style.transformOrigin='center center';
 el.style.transform='perspective(1200px) rotateY('+vis.rot+'deg) scale('+vis.zoom+')';}
function acaoPadrao(det){if(script&&script.getAttribute('data-acoes')==='off')return;
 var n=det.nome;
 if(/Aumentar com duas mãos|Duas mãos afastando/.test(n)||n==='aumentar'||n==='ampliar'){vis.zoom=Math.min(3,vis.zoom*1.15);aplicar();}
 else if(/Diminuir com duas mãos|Duas mãos aproximando/.test(n)||n==='diminuir'||n==='reduzir'){vis.zoom=Math.max(.4,vis.zoom/1.15);aplicar();}
 else if(n==='Girar manual mãos fechadas'||n==='girar'){clearInterval(vis.manualTimer);
  vis.manualTimer=setInterval(function(){if(n==='girar'||estado.girarManual){vis.rot=(vis.rot+2)%360;aplicar();}else clearInterval(vis.manualTimer);},50);}
 else if(n==='parar'||n==='Parar girar automático'){estado.girarAuto=false;estado.velGiro=0;clearInterval(vis.manualTimer);}
 else if(n==='abrir chat'||n==='ativar ia'){var i=document.getElementById('korvil-voz-icone');if(i)i.click();}
 else if(n==='fechar'){var c=document.getElementById('korvil-chat');if(c)c.style.display='none';}
 else if(n==='voltar'){history.back();}
 else if(n==='menu'||n==='mostrar comandos'){revelar();}
 else if(n==='esconder'){var b=document.getElementById('korvil-cg-btn');if(b)b.style.opacity='0';
  var s=document.getElementById('korvil-cg-status');if(s)s.style.opacity='0';}
 else if(/Deslizar mão direita/.test(n)){vis.rot=(vis.rot+15)%360;aplicar();}
 else if(/Deslizar mão esquerda/.test(n)){vis.rot=(vis.rot-15)%360;aplicar();}
 else if(/Deslizar mão para cima/.test(n)){scrollBy({top:-innerHeight*.6,behavior:'smooth'});}
 else if(/Deslizar mão para baixo/.test(n)){scrollBy({top:innerHeight*.6,behavior:'smooth'});}}
// Girar automático 360: velocidade vem do gesto (acelera e desacelera sozinho).
addEventListener('korvil-cg-giro',function(e){if(script&&script.getAttribute('data-acoes')==='off')return;
 vis.rot=(vis.rot+(e.detail.velocidade||.5))%360;aplicar();});
// ---- Botão + editor de comandos (qualquer lugar, sem abrir página da dona) ----
function montar(){if(document.getElementById('korvil-cg-btn'))return;
 var b=document.createElement('button');b.id='korvil-cg-btn';b.textContent='✋ CG';
 b.style.cssText='position:fixed;right:14px;bottom:84px;z-index:99999;background:#120a2a;color:#fff;border:1px solid #22d3ee;border-radius:999px;padding:9px 13px;cursor:pointer;font:600 13px system-ui';
 var st=document.createElement('div');st.id='korvil-cg-status';
 st.style.cssText='position:fixed;right:14px;bottom:128px;text-align:right;z-index:99999;color:#a5f3fc;font:12px system-ui;text-shadow:0 1px 4px #000;max-width:240px';
 b.onclick=function(){ligar().catch(function(e){mostrar('Câmera não liberada: '+e.message)})};
 b.oncontextmenu=function(ev){ev.preventDefault();var c=prompt('Editar comando (CGM/CGF/CGC/CGMov/CV + nome). Depois segure o gesto/fale por 3s:');if(c){editando=c;mostrar('Segure o gesto 3s para salvar: '+c)}};
 document.body.appendChild(b);document.body.appendChild(st);
 var cv=document.createElement('canvas');cv.id='korvil-cg-ponteiros';cv.style.cssText='position:fixed;inset:0;z-index:99996;pointer-events:none;opacity:0;transition:opacity .6s';document.body.appendChild(cv);
 revelar();addEventListener('pointerdown',revelar);addEventListener('mousemove',revelar);}
window.KORVIL_CG={ligar:ligar,ligarVoz:ligarVoz,editar:function(c){editando=c;mostrar('Segure o gesto 3s: '+c)},emitir:emitir,pagina:pagina};
if(document.body)montar();else document.addEventListener('DOMContentLoaded',montar);
})();
