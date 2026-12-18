// Voz CV junto com os gestos (comandos da K-ONVERSA, escuta aqui no
// K-O.R). Só carrega se a página pedir "voz". Reconhecimento contínuo
// em pt-BR, reinício com espera crescente, erros em pt-BR.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.voz)return;
var S=R.S;
var PRON={'calma':'kalma','para calma':'kalma','afortunado':'kafortunado','ca te pe':'ktp','sistema cá':'sistemak','ca ele':'kloja','kaede':'kloja','com fome':'komfome','konfome':'komfome','cai':'kai','ca be de':'kbd','soc':'sok','omega':'omega','conversa':'konversa','koponversa':'konversa','caitor':'keditor','clone':'klone','alfa':'alfa','forja':'forja'};
var CV=['transformar','girar automático','aumentar','diminuir','mostrar comandos','esconder','adicionar comando','tirar comando','mudar comando','girar','parar','abrir asas','voar','ativar ia','confirmar','voltar','menu','ampliar','reduzir','fechar','abrir chat'];
// Navegação por voz (andares/setores da Torre K e estrutuários). Os padrões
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
 achados.sort(function(a,b){return b.padrao.length-a.padrao.length;});
 var aceitos=[];
 achados.forEach(function(item){
  var repetido=aceitos.some(function(a){return a.padrao.indexOf(item.padrao)>-1;});
  if(!repetido)aceitos.push(item);});
 window.dispatchEvent(new CustomEvent('korvil-cv',{detail:{texto:txt,pagina:S.pagina,
  comandos:aceitos.map(function(a){return a.nome;})}}));
 if(!aceitos.length){R.mostrar('🎙 ouvi: "'+txt+'"');return;}
 aceitos.forEach(function(item){
  R.emitir('CV',item.nome,Object.assign({texto:txt},item.extra));
  if(item.nome==='mostrar comandos'||item.nome==='abrir menu')R.revelar();});}
function agendarReinicioVoz(){clearTimeout(S.recTimer);
 var espera=Math.min(400*Math.pow(2,Math.min(S.vozErros,4)),5000);
 S.recTimer=setTimeout(function(){if(S.vozDesejada)iniciarVoz();},espera);}
function iniciarVoz(){if(S.rec)return true;
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){S.vozEstado='indisponivel';R.atualizarStatus();return false;}
 var r=new SR();r.lang='pt-BR';r.continuous=true;r.interimResults=false;
 r.onstart=function(){S.vozEstado='ouvindo';S.vozErros=0;R.atualizarStatus();};
 r.onresult=function(ev){for(var i=ev.resultIndex;i<ev.results.length;i++){
  if(ev.results[i].isFinal===false)continue;
  var txt=ev.results[i][0].transcript.trim().toLowerCase();
  if(txt)tratarTextoVoz(txt);}};
 r.onerror=function(ev){var erro=(ev&&ev.error)||'';
  if(erro==='not-allowed'||erro==='service-not-allowed'){S.vozEstado='negado';S.vozDesejada=false;
   R.mostrar('🎙 Microfone bloqueado: permita o microfone no navegador e religue o CG.');}
  else if(erro==='audio-capture'){S.vozEstado='sem-microfone';S.vozDesejada=false;
   R.mostrar('🎙 Nenhum microfone encontrado neste aparelho.');}
  else if(erro!=='no-speech'&&erro!=='aborted')S.vozErros++; // rede etc.: espera maior no reinício
  R.atualizarStatus();};
 r.onend=function(){if(S.rec===r)S.rec=null;
  if(!S.vozDesejada)return; // desligado pelo usuário: não reinicia
  S.vozEstado='reiniciando';R.atualizarStatus();agendarReinicioVoz();};
 S.rec=r;S.vozEstado='reiniciando';
 try{r.start();}catch(e){S.rec=null;S.vozErros++;agendarReinicioVoz();}
 R.atualizarStatus();return true;}
function ligarVoz(){S.vozDesejada=true;S.vozErros=0;return iniciarVoz();}
function pararVoz(){S.vozDesejada=false;clearTimeout(S.recTimer);
 if(S.rec){var r=S.rec;S.rec=null;
  r.onstart=r.onresult=r.onerror=r.onend=null;
  try{r.stop();}catch(e){}}
 S.vozEstado='off';R.atualizarStatus();}
R.mod.voz={ligar:ligarVoz,parar:pararVoz,tratarTexto:tratarTextoVoz};
})();
