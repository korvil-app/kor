// Núcleo do CG (K-O.R): estado único, emissão de comandos e carregamento
// preguiçoso dos módulos. Nada pesado roda aqui: câmera, modelos, voz e
// classificadores só entram quando a página liga o CG e só os pedidos.
(function(){'use strict';
var cfg=window.__korvilCGcfg||{};
var R=window.__korvilCGreg=window.__korvilCGreg||{mod:{}};
if(R.nucleoPronto)return;R.nucleoPronto=true;
R.ROTULO={mao:'mãos',rosto:'rosto',corpo:'corpo'};
var S=R.S={
 pagina:cfg.pagina||location.pathname,
 acoesOff:!!cfg.acoesOff,
 desejados:(cfg.modulos&&cfg.modulos.length)?cfg.modulos.slice():
  ['mao','rosto','corpo','movimento','voz'],
 base:cfg.base||'',
 cgAtivo:false,ligando:false,geracao:0,vendo:false,gestosAtivos:false,
 stream:null,video:null,modelos:{},modelosDesligados:{},falhas:{},
 ultimoTexto:'',ultimo:{},historico:[],editando:null,
 segurando:{nome:null,desde:0},
 vozDesejada:false,vozEstado:'off',rec:null,recTimer:null,vozErros:0,
 giro:{manual:false,auto:false,vel:0,distPunhos:0,seqFechar:[],abertas:0}};
var carregando={};
R.carregarScript=function(src){return new Promise(function(res,rej){
 var s=document.createElement('script');s.src=src;s.async=true;
 s.onload=res;s.onerror=function(){
  rej(new Error('não consegui baixar '+src));};
 document.head.appendChild(s);});};
// Baixa um módulo uma única vez; chamadas repetidas reusam a promessa.
R.carregarModulo=function(nome){
 if(R.mod[nome])return Promise.resolve(R.mod[nome]);
 if(!carregando[nome])
  carregando[nome]=R.carregarScript(S.base+'modulos/'+nome+'.js')
   .then(function(){return R.mod[nome]||null;})
   .catch(function(){delete carregando[nome];return null;});
 return carregando[nome];};
R.mostrar=function(t){S.ultimoTexto=t;
 if(R.mod.ui)R.mod.ui.mostrar(t);};
R.atualizarStatus=function(){
 if(R.mod.ui)R.mod.ui.atualizarStatus();};
R.revelar=function(){if(R.mod.ui)R.mod.ui.revelar();};
function salvarEdicao(assinatura){
 var escopo=confirm('Salvar para TODAS as páginas? OK=todas, '+
  'Cancelar=só nesta página ('+S.pagina+')')?'global':'local';
 var chave='korvil-cg-edit-'+(escopo==='global'?'global':S.pagina);
 var dados={};try{dados=JSON.parse(localStorage.getItem(chave)||'{}');}
 catch(e){}
 dados[S.editando]={assinatura:assinatura,
  atualizado:new Date().toISOString()};
 try{localStorage.setItem(chave,JSON.stringify(dados));}catch(e){}
 R.mostrar('Comando '+S.editando+' salvo ('+escopo+'): '+assinatura);
 S.editando=null;}
R.emitir=function(tipo,nome,extra){var agora=Date.now();
 if(S.ultimo[nome]&&agora-S.ultimo[nome]<900)return;
 S.ultimo[nome]=agora;
 var det=Object.assign({tipo:tipo,nome:nome,pagina:S.pagina,
  quando:agora},extra||{});
 window.dispatchEvent(new CustomEvent('korvil-cg',{detail:det}));
 if(window.KORVIL_CG_ON)try{KORVIL_CG_ON(det);}catch(e){}
 if(R.mod.comandos){try{R.mod.comandos.acaoPadrao(det);}catch(e){}}
 else R.carregarModulo('comandos').then(function(m){
  if(m)try{m.acaoPadrao(det);}catch(e){}});
 R.mostrar(tipo+': '+nome);
 if(S.editando){
  if(S.segurando.nome!==nome)S.segurando={nome:nome,desde:agora};
  else if(agora-S.segurando.desde>=3000){
   salvarEdicao(nome);S.segurando={nome:null,desde:0};}}};
function quer(nome){return S.desejados.indexOf(nome)>-1;}
async function ligar(){if(S.cgAtivo||S.ligando)return true;
 var gen=++S.geracao;S.cgAtivo=true;S.ligando=true;
 S.ultimoTexto='Ligando CG…';
 await R.carregarModulo('ui');
 if(R.mod.ui){R.mod.ui.montar();R.mod.ui.limparDuplicados();}
 R.atualizarStatus();R.revelar();
 var avisos=[],vozOk=false;
 var visuais=['mao','rosto','corpo'].filter(quer);
 var pedidos=['desempenho','comandos'];
 if(quer('voz'))pedidos.push('voz');
 if(visuais.length){
  pedidos.push('camera','espelho','modelos');
  visuais.forEach(function(k){pedidos.push(k);});
  if(quer('movimento'))pedidos.push('movimento');}
 await Promise.all(pedidos.map(function(n){
  return R.carregarModulo(n);}));
 if(gen!==S.geracao)return false;
 if(quer('voz')&&R.mod.voz){vozOk=R.mod.voz.ligar();
  if(!vozOk)avisos.push('🎙 Voz indisponível neste navegador '+
   '(use Chrome/Edge); gestos seguem.');}
 if(visuais.length&&R.mod.camera){
  var erroCam=await R.mod.camera.ligar(gen);
  if(erroCam==='cancelado'||gen!==S.geracao)return false;
  if(erroCam)avisos.push(erroCam);
  else if(R.mod.modelos){
   var faltaram=await R.mod.modelos.iniciar(gen);
   if(gen!==S.geracao)return false;
   if(!S.gestosAtivos)avisos.push('⚠ Não consegui baixar os modelos '+
    'de gesto (internet/CDN). A voz continua; confira a conexão e '+
    'religue o CG.');
   else if(faltaram.length)avisos.push('⚠ Modelo de '+
    faltaram.join(', ')+' não carregou; os outros funcionam.');}}
 if(gen!==S.geracao)return false;
 S.ligando=false;
 if(!S.vendo&&!vozOk){S.cgAtivo=false;
  if(R.mod.voz)R.mod.voz.parar();}
 R.atualizarStatus();
 var partes=[];
 if(quer('mao'))partes.push('mãos (1 ou 2)');
 if(quer('rosto'))partes.push('rosto');
 if(quer('corpo'))partes.push('corpo');
 if(quer('movimento'))partes.push('movimento');
 if(quer('voz'))partes.push('voz');
 R.mostrar(avisos.length?avisos.join(' '):
  'CG ligado: '+partes.join(', ')+' juntos');
 return S.cgAtivo;}
function desligar(){S.geracao++;S.cgAtivo=false;S.ligando=false;
 if(R.mod.modelos)R.mod.modelos.parar();
 if(R.mod.voz)R.mod.voz.parar();
 if(R.mod.camera)R.mod.camera.parar();
 S.modelosDesligados={};S.falhas={};S.historico=[];
 S.giro.auto=false;S.giro.vel=0;S.giro.manual=false;
 if(R.mod.ui)R.mod.ui.limparPonteiros();
 R.mostrar('CG desligado: câmera e microfone parados');}
function alternar(){
 if(S.cgAtivo||S.ligando){desligar();return Promise.resolve(false);}
 return ligar();}
var ALIAS={maos:'mao',cgm:'mao',facial:'rosto',cgf:'rosto',
 corporal:'corpo',cgc:'corpo',cgmov:'movimento',cv:'voz'};
function configurar(lista){
 (lista||[]).forEach(function(n){
  n=ALIAS[String(n).toLowerCase()]||String(n).toLowerCase();
  if(S.desejados.indexOf(n)<0)S.desejados.push(n);});
 return S.desejados.slice();}
window.KORVIL_CG={ligar:ligar,desligar:desligar,alternar:alternar,
 ligarVoz:function(){configurar(['voz']);
  return R.carregarModulo('voz').then(function(m){
   return m?m.ligar():false;});},
 ativo:function(){return S.cgAtivo;},
 editar:function(c){S.editando=c;R.mostrar('Segure o gesto 3s: '+c);},
 emitir:R.emitir,pagina:S.pagina,configurar:configurar,
 modulos:function(){return S.desejados.slice();},
 montar:function(){return R.carregarModulo('ui').then(function(m){
  if(m)m.montar();});}};
(cfg.fila||[]).forEach(configurar);
R.carregarModulo('ui');
(cfg.acoes||[]).forEach(function(a){
 if(window.KORVIL_CG[a])window.KORVIL_CG[a]();});
})();
