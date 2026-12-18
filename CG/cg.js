// CG — Comando de Gestos KORVIL. Dono: K-O.R (repo kor, pasta CG/).
// CGM=mão (1 ou 2), CGF=facial, CGC=corporal, CGMov=movimento.
// CV (voz) é da K-ONVERSA: comandos em konversa/vozes/cv/, aqui só escuta junto.
// Página usa: <script src="https://korvil-app.github.io/kor/CG/cg.js" data-pagina="nome"></script>
// Eventos: window.addEventListener('korvil-cg',e=>e.detail) e 'korvil-cv'.
// REGRA PERMANENTE DO ESPELHO: a prévia é espelhada (scaleX(-1)), então os
// landmarks de mãos, rosto e corpo são invertidos (x=1-x) logo na entrada da
// classificação. Assim gesto e prévia combinam: mão para a direita do usuário
// = "Deslizar mão direita" (gira para a direita), cabeça e braço
// esquerdo/direito saem do lado certo, e os ponteiros caem no lugar certo.
(function(){'use strict';if(window.__korvilCG)return;window.__korvilCG=true;
var script=document.currentScript,pagina=(script&&script.getAttribute('data-pagina'))||location.pathname;
var ultimo={},historico=[],editando=null,segurando={nome:null,desde:0};
// ---- Sessão (ligar/desligar, status) ----
var cgAtivo=false,ligando=false,geracao=0,vendo=false,gestosAtivos=false;
var streamAtual=null,videoEl=null,modelos={maos:null,rosto:null,corpo:null};
var modelosDesligados={},falhasModelo={},loopTimer=null,ciclo=0,ultimoTexto='';
var vozDesejada=false,vozEstado='off',recAtual=null,recTimer=null,vozErros=0;
var ROTULO_MODELO={maos:'mãos',rosto:'rosto',corpo:'corpo'};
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
// ---- Status limpo e visível enquanto ativo; some sozinho quando desligado ----
var mostrarTimer=null;
function linhaBase(){var voz;
 if(vozEstado==='ouvindo'||vozEstado==='reiniciando')voz='🎙 ouvindo';
 else if(vozEstado==='indisponivel')voz='🎙 voz indisponível neste navegador';
 else if(vozEstado==='negado')voz='🎙 microfone bloqueado';
 else if(vozEstado==='sem-microfone')voz='🎙 sem microfone';
 else voz='🎙 voz desligada';
 if(!cgAtivo&&vozDesejada)return voz; // só voz ligada pela página
 var olho=ligando?'👁 ligando câmera…':(vendo?(gestosAtivos?'👁 vendo':'👁 vendo (sem gestos)'):'👁 sem câmera');
 var fora=Object.keys(modelosDesligados).filter(function(k){return modelosDesligados[k];})
  .map(function(k){return ROTULO_MODELO[k];});
 return olho+' · '+voz+(fora.length?' · ⚠ modelo de '+fora.join(', ')+' desligado':'');}
function atualizarBotao(){var b=document.getElementById('korvil-cg-btn');if(!b)return;
 b.textContent=ligando?'✋ CG: ligando…':(cgAtivo?'✋ CG: ligado':'✋ CG');
 b.title=cgAtivo?'Toque para desligar câmera, microfone e gestos':'Toque para ligar câmera, microfone e gestos';
 if(cgAtivo)b.style.opacity='1';}
function atualizarStatus(){var st=document.getElementById('korvil-cg-status');atualizarBotao();if(!st)return;
 if(cgAtivo||vozDesejada){st.textContent=linhaBase()+(ultimoTexto?'\n'+ultimoTexto:'');
  st.style.opacity='1';clearTimeout(mostrarTimer);}
 else{st.textContent=ultimoTexto||'';if(!ultimoTexto)st.style.opacity='0';}}
function mostrar(t){ultimoTexto=t;atualizarStatus();
 var st=document.getElementById('korvil-cg-status');if(!st)return;
 st.style.opacity='1';clearTimeout(mostrarTimer);
 if(!cgAtivo&&!vozDesejada)mostrarTimer=setTimeout(function(){st.style.opacity='0'},6000);}
function revelar(){var b=document.getElementById('korvil-cg-btn');if(b){b.style.opacity='1';clearTimeout(b._t);
 if(!cgAtivo)b._t=setTimeout(function(){b.style.opacity='0.15'},4000);}}
// ---- Voz (CV) ao mesmo tempo que gestos: reconhecimento contínuo paralelo ----
var ativos=null;try{ativos=JSON.parse(localStorage.getItem('korvil-cg-ativos-'+pagina)||'null')}catch(e){}
var PRON={'calma':'kalma','para calma':'kalma','afortunado':'kafortunado','ca te pe':'ktp','sistema cá':'sistemak','ca ele':'kloja','kaede':'kloja','com fome':'komfome','konfome':'komfome','cai':'kai','ca be de':'kbd','soc':'sok','omega':'omega','conversa':'konversa','koponversa':'konversa','caitor':'keditor','clone':'klone','alfa':'alfa','forja':'forja'};
var CV=['transformar','girar automático','aumentar','diminuir','mostrar comandos','esconder','adicionar comando','tirar comando','mudar comando','girar','parar','abrir asas','voar','ativar ia','confirmar','voltar','menu','ampliar','reduzir','fechar','abrir chat'];
// Navegação por voz (andares/setores da Torre K e estrutuários). Os padrões
// já estão normalizados (sem acento/pontuação); o nome emitido mantém acento.
function destino(nome,dest,principais,soComPrefixo){var padroes=[];
 (principais||[]).forEach(function(n){padroes.push(n,'ir para '+n,'ir pra '+n,'ir pro '+n,'va para '+n,'abrir '+n);});
 (soComPrefixo||[]).forEach(function(n){padroes.push('ir para '+n,'ir pra '+n,'ir pro '+n,'va para '+n,'abrir '+n);});
 return {nome:nome,destino:dest,padroes:padroes};}
var NAV=[
 destino('ir para central','central',['central','terreo']),
 destino('ir para sistema k','sistema-k',['sistema k'],['sistema ca','sistema ka']),
 destino('ir para k-tp','k-tp',['k tp','ktp'],['ca te pe','k te pe','ca tp']),
 destino('ir para k-afortunado','k-afortunado',['k afortunado','kafortunado'],['afortunado']),
 destino('ir para k-alma','k-alma',['k alma','kalma'],['calma']),
 destino('ir para garagem','garagem',['garagem exclusiva'],['garagem']),
 destino('ir para heliponto','heliponto',['heliponto']),
 destino('ir para morada','morada',['morada do dono'],['morada']),
 destino('ir para laboratório','laboratorio',['laboratorio privado'],['laboratorio']),
 destino('ir para estrutuário alfa','estrutuario-alfa',['estrutuario alfa']),
 destino('ir para estrutuário s.o.k.','estrutuario-sok',['estrutuario sok','estrutuario s o k'],['estrutuario soc']),
 destino('ir para estrutuário kai','estrutuario-kai',['estrutuario kai','estrutuario cai']),
 destino('ir para estrutuário k-b.d','estrutuario-kbd',['estrutuario kbd','estrutuario k b d','estrutuario ca be de']),
 destino('ir para estrutuário kor','estrutuario-kor',['estrutuario kor','estrutuario k o r']),
 destino('ir para estrutuário forja','estrutuario-forja',['estrutuario forja']),
 destino('ir para estrutuário','estrutuario',['estrutuario']),
 destino('recepção','recepcao',['recepcao']),
 {nome:'abrir menu',destino:'menu',padroes:['abrir menu','abrir o menu','mostrar menu']},
 {nome:'fechar menu',destino:'menu',padroes:['fechar menu','fechar o menu','esconder menu']},
 {nome:'estrutura interna',destino:'estrutura-interna',padroes:['estrutura interna','modo interno']},
 {nome:'estrutura externa',destino:'estrutura-externa',padroes:['estrutura externa','modo externo']},
 {nome:'elevador',destino:'elevador',padroes:['abrir elevador','chamar elevador','ir para elevador','elevador']}
];
function normalizar(t){return (t||'').toLowerCase().normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function contem(txtNorm,padrao){return (' '+txtNorm+' ').indexOf(' '+padrao+' ')>-1;}
function tratarTextoVoz(txt){var txtNorm=normalizar(txt),achados=[];
 NAV.forEach(function(item){var melhor=null;
  item.padroes.forEach(function(p){if(contem(txtNorm,p)&&(!melhor||p.length>melhor.length))melhor=p;});
  if(melhor)achados.push({nome:item.nome,padrao:melhor,extra:{destino:item.destino}});});
 CV.forEach(function(c){var p=normalizar(c);
  if(contem(txtNorm,p))achados.push({nome:c,padrao:p,extra:{}});});
 Object.keys(PRON).forEach(function(k){var p=normalizar(k);
  if(contem(txtNorm,p))achados.push({nome:'chamar '+PRON[k],padrao:p,extra:{ia:PRON[k]}});});
 // Padrão mais longo vence: "abrir menu" não dispara também "menu"/"fechar",
 // "estrutuário alfa" não dispara também "alfa"/"estrutuário".
 achados.sort(function(a,b){return b.padrao.length-a.padrao.length;});
 var aceitos=[];
 achados.forEach(function(item){
  var repetido=aceitos.some(function(a){return a.padrao.indexOf(item.padrao)>-1;});
  if(!repetido)aceitos.push(item);});
 window.dispatchEvent(new CustomEvent('korvil-cv',{detail:{texto:txt,pagina:pagina,
  comandos:aceitos.map(function(a){return a.nome;})}}));
 if(!aceitos.length){mostrar('🎙 ouvi: "'+txt+'"');return;}
 aceitos.forEach(function(item){
  emitir('CV',item.nome,Object.assign({texto:txt},item.extra));
  if(item.nome==='mostrar comandos'||item.nome==='abrir menu')revelar();});}
function agendarReinicioVoz(){clearTimeout(recTimer);
 var espera=Math.min(400*Math.pow(2,Math.min(vozErros,4)),5000);
 recTimer=setTimeout(function(){if(vozDesejada)iniciarVoz();},espera);}
function iniciarVoz(){if(recAtual)return true;
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){vozEstado='indisponivel';atualizarStatus();return false;}
 var r=new SR();r.lang='pt-BR';r.continuous=true;r.interimResults=false;
 r.onstart=function(){vozEstado='ouvindo';vozErros=0;atualizarStatus();};
 r.onresult=function(ev){for(var i=ev.resultIndex;i<ev.results.length;i++){
  if(ev.results[i].isFinal===false)continue;
  var txt=ev.results[i][0].transcript.trim().toLowerCase();
  if(txt)tratarTextoVoz(txt);}};
 r.onerror=function(ev){var erro=(ev&&ev.error)||'';
  if(erro==='not-allowed'||erro==='service-not-allowed'){vozEstado='negado';vozDesejada=false;
   mostrar('🎙 Microfone bloqueado: permita o microfone no navegador e religue o CG.');}
  else if(erro==='audio-capture'){vozEstado='sem-microfone';vozDesejada=false;
   mostrar('🎙 Nenhum microfone encontrado neste aparelho.');}
  else if(erro!=='no-speech'&&erro!=='aborted')vozErros++; // rede etc.: espera maior no reinício
  atualizarStatus();};
 r.onend=function(){if(recAtual===r)recAtual=null;
  if(!vozDesejada)return; // desligado pelo usuário: não reinicia
  vozEstado='reiniciando';atualizarStatus();agendarReinicioVoz();};
 recAtual=r;vozEstado='reiniciando';
 try{r.start();}catch(e){recAtual=null;vozErros++;agendarReinicioVoz();}
 atualizarStatus();return true;}
function ligarVoz(){vozDesejada=true;vozErros=0;return iniciarVoz();}
function pararVoz(){vozDesejada=false;clearTimeout(recTimer);
 if(recAtual){var r=recAtual;recAtual=null;
  r.onstart=r.onresult=r.onerror=r.onend=null;
  try{r.stop();}catch(e){}}
 vozEstado='off';atualizarStatus();}
// ---- Espelho sincronizado: inverte x de todos os landmarks na entrada ----
function espelhar(lm){if(!lm)return lm;
 return lm.map(function(p){return Object.assign({},p,{x:1-p.x});});}
function espelharMaos(maos){if(!maos)return maos;return maos.map(espelhar);}
// ---- Classificação mão (1 ou 2 mãos) ----
function dedos(lm){var tips=[8,12,16,20],pips=[6,10,14,18],n=0;for(var i=0;i<4;i++)if(lm[tips[i]].y<lm[pips[i]].y)n++;
 if(Math.abs(lm[4].x-lm[17].x)>Math.abs(lm[3].x-lm[17].x))n++;return n;}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
var estado={punhosDesde:0,distPunhos:0,girarManual:false,seqFechar:[],girarAuto:false,velGiro:0,abertas:0};
function ponteiros(maos){var cv=document.getElementById('korvil-cg-ponteiros');if(!cv)return;var ctx=cv.getContext('2d');
 if(cv.width!==innerWidth)cv.width=innerWidth;if(cv.height!==innerHeight)cv.height=innerHeight;
 ctx.clearRect(0,0,cv.width,cv.height);cv.style.opacity='1';clearTimeout(cv._t);cv._t=setTimeout(function(){cv.style.opacity='0'},2500);
 // Landmarks já espelhados: desenha direto, sem inverter de novo.
 (maos||[]).forEach(function(lm){ctx.strokeStyle='#22d3ee';ctx.fillStyle='#e879f9';lm.forEach(function(pt){ctx.beginPath();ctx.arc(pt.x*cv.width,pt.y*cv.height,4,0,7);ctx.fill();});});}
function classificarMaos(maosBrutas){var maos=espelharMaos(maosBrutas);ponteiros(maos);if(!maos||!maos.length){estado.girarManual=false;return;}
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
  // dx já espelhado: dx>0 é a mão indo para a direita do usuário.
  if(dx>0.22){emitir('CGMov','Deslizar mão direita');if(estado.girarAuto){estado.velGiro=Math.min(6,estado.velGiro+2);emitir('CGM','Acelerar giro apontando');}}else if(dx<-0.22)emitir('CGMov','Deslizar mão esquerda');
  else if(dy<-0.22)emitir('CGMov','Deslizar mão para cima');else if(dy>0.22)emitir('CGMov','Deslizar mão para baixo');
  if(p.d&&u.d){if(u.d-p.d>0.18)emitir('CGMov','Duas mãos afastando');else if(p.d-u.d>0.18)emitir('CGMov','Duas mãos aproximando');}}}
// ---- Facial (CGF) e corporal (CGC): aproximações por landmarks ----
function classificarFace(lmBruto){var lm=espelhar(lmBruto);if(!lm)return;var boca=dist(lm[13],lm[14]);
 if(boca>0.045)emitir('CGF','Abrir boca 1x');
 var nariz=lm[1],esq=lm[234],dir=lm[454],centro=(esq.x+dir.x)/2;
 // x espelhado: nariz para a direita do centro = cabeça virada p/ direita do usuário.
 if(nariz.x-centro>0.06)emitir('CGF','Virar cabeça direita e manter 3s');
 else if(centro-nariz.x>0.06)emitir('CGF','Virar cabeça esquerda e manter 3s');}
function classificarPose(lmBruto){var lm=espelhar(lmBruto);if(!lm)return;var pe=lm[11],pd=lm[12],me=lm[15],md=lm[16];
 // 11/15 = ombro/pulso esquerdos do usuário, 12/16 = direitos (lado anatômico).
 if(me.y<pe.y&&md.y<pd.y)emitir('CGC','Braços para cima');
 else if(me.y<pe.y)emitir('CGC','Braço esquerdo para cima');
 else if(md.y<pd.y)emitir('CGC','Braço direito para cima');
 if(Math.abs(me.y-pe.y)<0.08&&Math.abs(md.y-pd.y)<0.08&&Math.abs(me.x-md.x)>0.6)emitir('CGC','Pose T');}
// ---- Ligar câmera + MediaPipe (Hands 2 mãos, FaceMesh, Pose) ----
function carregar(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function seguro(fn){return function(r){try{fn(r);}catch(e){}};}
function erroCamera(e){var nome=(e&&e.name)||'';
 if(nome==='NotAllowedError'||nome==='SecurityError'&&/permission/i.test(e.message||''))
  return '📷 Câmera bloqueada: permita o acesso à câmera no navegador e toque no CG de novo.';
 if(nome==='NotFoundError'||nome==='OverconstrainedError')
  return '📷 Nenhuma câmera encontrada neste aparelho.';
 if(nome==='NotReadableError'||nome==='AbortError')
  return '📷 Câmera ocupada por outro programa: feche-o e toque no CG de novo.';
 if(nome==='SecurityError')
  return '📷 Câmera só funciona em página segura (https).';
 return '📷 Não consegui ligar a câmera'+(e&&e.message?': '+e.message:'')+'. Toque no CG para tentar de novo.';}
function pararCamera(){if(streamAtual){streamAtual.getTracks().forEach(function(t){try{t.stop();}catch(e){}});streamAtual=null;}
 if(videoEl){if(videoEl.remove)videoEl.remove();videoEl=null;}
 vendo=false;gestosAtivos=false;}
function fecharModelos(lista){(lista||Object.keys(modelos).map(function(k){return modelos[k];}))
 .forEach(function(m){if(m&&m.close)try{m.close();}catch(e){}});
 if(!lista)modelos={maos:null,rosto:null,corpo:null};}
function desligar(){geracao++;cgAtivo=false;ligando=false;
 clearTimeout(loopTimer);loopTimer=null;
 pararVoz();pararCamera();fecharModelos();
 modelosDesligados={};falhasModelo={};historico=[];
 estado.girarAuto=false;estado.velGiro=0;estado.girarManual=false;
 var cv=document.getElementById('korvil-cg-ponteiros');
 if(cv){var ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);cv.style.opacity='0';}
 mostrar('CG desligado: câmera e microfone parados');}
function comTimeout(p,ms){return new Promise(function(res,rej){
 var t=setTimeout(function(){rej(new Error('tempo esgotado'));},ms);
 Promise.resolve(p).then(function(v){clearTimeout(t);res(v);},
  function(e){clearTimeout(t);rej(e);});});}
async function enviarModelo(chave){var modelo=modelos[chave];
 if(!modelo||modelosDesligados[chave]||!videoEl)return;
 try{await comTimeout(modelo.send({image:videoEl}),8000);falhasModelo[chave]=0;}
 catch(e){if(!cgAtivo)return; // desligou no meio: não suja o status
  falhasModelo[chave]=(falhasModelo[chave]||0)+1;
  if(falhasModelo[chave]>=3){modelosDesligados[chave]=true;
   gestosAtivos=Object.keys(modelos).some(function(k){return modelos[k]&&!modelosDesligados[k];});
   mostrar('⚠ Modelo de '+ROTULO_MODELO[chave]+' falhou e foi desligado; os outros continuam. Religue o CG para tentar de novo.');}}}
// Loop leve (~20x/s): mãos todo ciclo, rosto e corpo alternando. Cada modelo
// em try/catch próprio: um falhar não mata os outros nem trava a página.
async function passoLoop(){if(!cgAtivo)return;var inicio=Date.now();ciclo++;
 if(videoEl&&videoEl.readyState>=2&&!document.hidden){
  await enviarModelo('maos');
  if(cgAtivo)await enviarModelo(ciclo%2===0?'rosto':'corpo');}
 if(cgAtivo){var espera=Math.max(0,50-(Date.now()-inicio));
  loopTimer=setTimeout(passoLoop,espera);}}
async function carregarModelo(def,base){try{
  if(!window[def.global])await carregar(base+def.arquivo);
  if(!window[def.global])throw new Error(def.global+' não carregou');
  var m=new window[def.global]({locateFile:function(f){return base+def.pasta+f;}});
  m.setOptions(def.opcoes);m.onResults(seguro(def.onResults));return m;
 }catch(e){return null;}}
async function ligar(){if(cgAtivo||ligando)return true;
 var gen=++geracao;cgAtivo=true;ligando=true;ultimoTexto='Ligando CG…';atualizarStatus();revelar();
 var avisos=[];
 var vozOk=ligarVoz(); // voz junto, sem esperar câmera
 if(!vozOk)avisos.push('🎙 Voz indisponível neste navegador (use Chrome/Edge); gestos seguem.');
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
  avisos.push('📷 Este navegador não suporta câmera (use Chrome/Edge em https).');
 }else{
  var streamLocal=null,videoLocal=null;
  try{streamLocal=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
   if(gen!==geracao){streamLocal.getTracks().forEach(function(t){try{t.stop();}catch(e){}});return false;}
   streamAtual=streamLocal;
   videoLocal=document.createElement('video');videoLocal.playsInline=true;videoLocal.muted=true;
   videoLocal.style.cssText='position:fixed;left:10px;bottom:10px;width:150px;border-radius:12px;z-index:99997;border:1px solid #22d3ee;transform:scaleX(-1)';
   document.body.appendChild(videoLocal);videoEl=videoLocal;
   videoLocal.srcObject=streamLocal;await videoLocal.play();
   if(gen!==geracao)return false; // desligar() já limpou câmera/vídeo
   vendo=true;atualizarStatus();
  }catch(e){if(gen!==geracao)return false;
   pararCamera();avisos.push(erroCamera(e));}
 }
 if(vendo){var base='https://cdn.jsdelivr.net/npm/@mediapipe/';
  var defs=[
   {chave:'maos',global:'Hands',arquivo:'hands/hands.js',pasta:'hands/',
    opcoes:{maxNumHands:2,modelComplexity:1,minDetectionConfidence:.6,minTrackingConfidence:.6},
    onResults:function(r){classificarMaos(r.multiHandLandmarks);}},
   {chave:'rosto',global:'FaceMesh',arquivo:'face_mesh/face_mesh.js',pasta:'face_mesh/',
    opcoes:{maxNumFaces:1,refineLandmarks:true},
    onResults:function(r){if(r.multiFaceLandmarks)classificarFace(r.multiFaceLandmarks[0]);}},
   {chave:'corpo',global:'Pose',arquivo:'pose/pose.js',pasta:'pose/',
    opcoes:{modelComplexity:1},
    onResults:function(r){classificarPose(r.poseLandmarks);}}];
  // Cada modelo carrega isolado: CDN de um falhar não impede os outros.
  var criados=await Promise.all(defs.map(function(def){return carregarModelo(def,base);}));
  if(gen!==geracao){fecharModelos(criados);return false;}
  var faltaram=[];
  defs.forEach(function(def,i){modelos[def.chave]=criados[i];
   if(!criados[i]){faltaram.push(ROTULO_MODELO[def.chave]);modelosDesligados[def.chave]=true;}});
  gestosAtivos=criados.some(function(m){return !!m;});
  if(!gestosAtivos)avisos.push('⚠ Não consegui baixar os modelos de gesto (internet/CDN). A voz continua; confira a conexão e religue o CG.');
  else if(faltaram.length)avisos.push('⚠ Modelo de '+faltaram.join(', ')+' não carregou; os outros funcionam.');
 }
 if(gen!==geracao)return false;
 ligando=false;
 // Nada funcionou (sem câmera e sem voz): volta a desligado p/ próximo toque tentar de novo.
 if(!vendo&&!vozOk){cgAtivo=false;pararVoz();}
 atualizarStatus();
 mostrar(avisos.length?avisos.join(' '):'CG ligado: mãos (1 ou 2), rosto, corpo, movimento e voz juntos');
 if(cgAtivo&&vendo&&gestosAtivos)passoLoop();
 return cgAtivo;}
function alternar(){if(cgAtivo||ligando){desligar();return Promise.resolve(false);}return ligar();}
// ---- Ações padrão na página (cada página só usa o configurado dela) ----
// Alvo: elemento [data-korvil-alvo], senão o canvas 3D/tela principal, senão <main>.
// Página com ação própria escuta 'korvil-cg'/'korvil-cg-giro' e pode desligar
// o padrão com data-acoes="off" no script do CG. Destinos de navegação por
// voz (andares/setores/recepção/elevador/estrutura) quem executa é a página,
// escutando 'korvil-cg'/'korvil-cv' pelo nome/destino do comando.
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
 else if(n==='menu'||n==='mostrar comandos'||n==='abrir menu'){revelar();}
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
 st.style.cssText='position:fixed;right:14px;bottom:128px;text-align:right;z-index:99999;color:#a5f3fc;background:rgba(10,6,32,.82);border:1px solid rgba(34,211,238,.45);border-radius:10px;padding:6px 9px;font:12px/1.45 system-ui;text-shadow:0 1px 4px #000;max-width:260px;white-space:pre-line;pointer-events:none';
 b.onclick=function(){alternar();};
 b.oncontextmenu=function(ev){ev.preventDefault();var c=prompt('Editar comando (CGM/CGF/CGC/CGMov/CV + nome). Depois segure o gesto/fale por 3s:');if(c){editando=c;mostrar('Segure o gesto 3s para salvar: '+c)}};
 document.body.appendChild(b);document.body.appendChild(st);
 var cv=document.createElement('canvas');cv.id='korvil-cg-ponteiros';cv.style.cssText='position:fixed;inset:0;z-index:99996;pointer-events:none;opacity:0;transition:opacity .6s';document.body.appendChild(cv);
 atualizarStatus();revelar();addEventListener('pointerdown',revelar);addEventListener('mousemove',revelar);}
window.KORVIL_CG={ligar:ligar,desligar:desligar,alternar:alternar,ligarVoz:ligarVoz,
 ativo:function(){return cgAtivo;},
 editar:function(c){editando=c;mostrar('Segure o gesto 3s: '+c)},emitir:emitir,pagina:pagina};
if(document.body)montar();else document.addEventListener('DOMContentLoaded',montar);
})();
