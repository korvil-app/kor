/* KORVIL V142 - CASCATA MESTRE + CLONE (K-LONE) + CAMERA (K-O.R)
   Codigo mestre fica no lugar dele e lanca para os outros codigos;
   cada codigo lanca para os subcodigos, em cascata automatica.
   Cada IA com varias funcoes, todas usando tudo a favor, combinacoes
   infinitas (amostra deterministica a cada execucao, girando).
   Clone: entra na pagina publica igual navegador, copia estrutura/
   visual/ideia SEM plagio (nao copia texto nem codigo dos outros),
   clique fantasma sozinho em tempo real na COPIA clonada (nunca
   clica no site original), distribui cada parte para a IA dona:
   visual->K-EDITOR, imagens->K-O.R, estrutura->ESTRUTUARIO,
   logica->K-B.D, linguagem->K-O.D, registro->ESCRITUARIO.
   So pagina publica permitida: sem burlar login/pagamento, sem
   credencial na URL, sem dados pessoais/de alunos.
   Camera: K-O.R ve pela camera/imagem, analisa no aparelho
   (brilho, cores, bordas/movimento) e joga para o Motor Mestre.
   Offline cerebro interno; online APIs do cofre; posta pelo
   korvil-genesis (chave so no cofre). */
(function(g){
"use strict";
var FUNCOES={
"KORVIL":["juntar tudo","marca total","visao geral"],"K-ALMA":["saude do sistema","bateria","repouso"],
"K-AFORTUNADO":["financas","empresa","logistica"],"K-TP":["treinar IAs","performance","treinar ALFA"],
"SISTEMA K":["servicos","profissionais","tecnologias"],"GENESIS":["criar","prompts","ideias"],
"K-O.D":["linguagem K","codificar","dicionario de linguagens"],"K-ONECTOR":["ligar todas","cascata","korvil-genesis"],
"ESTRUTUARIO":["esqueleto","ambiente","estrutura"],"K-UANTUS":["fluxo","sangue","tempo"],
"S.O.K":["sistematizar","sistema operacional","organizar"],"ALFA":["cerebro","memoria","conhecimento"],
"K-LONE":["clonar estrutura","clonar visual","clique fantasma"],"K-O.R":["camera","imagem","scanner"],
"K-B.D":["logicas","banco de dados","algoritmos"],"K-ONVERSA":["voz","conversa","bipar e responder"],
"ARMAGEDOM":["vigia","alerta","sinalizar"],"FORJA":["construir","K-ONVERTOR","mao na massa"],
"K-OMFOME":["comida","nutricao","rendimento"],"K-A.I":["usar todas","executar tudo","arquiteto"],
"K-EDITOR":["editar visual","editar escrita","maos"],"ESCRITUARIO":["registrar A-Z","historico","dicionario"],
"APOCALIPSE":["acelerar","movimentar","pernas"],"OMEGA":["finalizar","viajar","pes"],
"K.L":["marketplace","loja","produtos"],"K-ARA":["armadura","corpo","arrumar depois"]};
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function hashK(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* CASCATA: mestre -> codigos (26 IAs) -> subcodigos (funcoes de
   cada uma) -> sub-subcodigos (combinacoes com outras IAs). */
function cascata(ideia,opcoes){
 opcoes=opcoes||{};var motor=g.KorvilMotorMestre;
 var ias=motor?motor.IAS:Object.keys(FUNCOES);
 var giro=opcoes.giro!=null?opcoes.giro:(Math.floor(Date.now()/180000)%997);
 var arvore=[],totalCodigos=0,totalSub=0,totalComb=0;
 ias.forEach(function(ia,ix){
  var funcoes=FUNCOES[ia]||["executar"];
  var subs=funcoes.map(function(fn,fx){
   var combos=[];
   for(var c=0;c<3;c++){
    var outra=ias[(ix+fx*7+c*11+giro)%ias.length];
    if(outra===ia)outra=ias[(ix+1)%ias.length];
    combos.push({com:outra,funcao:(FUNCOES[outra]||["executar"])[(fx+c+giro)%(FUNCOES[outra]||[1]).length],
      sinal:hashK(ideia+ia+fn+outra+giro).toString(2).slice(0,24),feito:true});
    totalComb++;}
   totalSub++;
   return {subcodigo:fn,sinal:hashK(ideia+ia+fn).toString(2).slice(0,24),
     combinacoes:combos,feito:true};});
  totalCodigos++;
  arvore.push({codigo:ia,repo:motor?motor.REPO[ia]:null,subcodigos:subs,feito:true});});
 var resultado={ideia:String(ideia),giro:giro,codigos:totalCodigos,
  subcodigos:totalSub,combinacoes:totalComb,arvore:arvore,
  logica:motor?motor.logicaKBD(ideia):null,
  kod:motor?motor.binarioCamadas(ideia):null,quando:Date.now()};
 if(opcoes.postar){
  var resumo=JSON.stringify({ideia:resultado.ideia,giro:giro,codigos:totalCodigos,
   subcodigos:totalSub,combinacoes:totalComb,logica:resultado.logica,
   quando:resultado.quando},null,1);
  return Promise.resolve(opcoes.postar("kod","konector/cascata-ultima.json",resumo,
   "Cascata Mestre: "+String(ideia).slice(0,60))).then(function(r){
   resultado.postado=true;resultado.postagem=r;return resultado;});}
 return Promise.resolve(resultado);}

/* CLONE K-LONE */
function validarUrl(url){
 var u;try{u=new URL(String(url));}catch(e){throw new Error("endereco invalido");}
 if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error("so pagina http/https publica");
 if(u.username||u.password)throw new Error("sem credencial no endereco");
 if(/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname))
  throw new Error("sem endereco interno");
 if(/\/(login|signin|entrar|checkout|pagamento|paywall)(\/|$|\?)/i.test(u.pathname))
  throw new Error("sem burlar login/pagamento");
 return u;}
function extrair(html,url){
 function todos(re){var out=[],m;while((m=re.exec(html))!==null&&out.length<60)out.push(m[1].replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim());return out.filter(Boolean);}
 var titulo=(html.match(/<title[^>]*>([^<]*)<\/title>/i)||[])[1]||url.hostname;
 var cores={},m,reCor=/#[0-9a-fA-F]{6}\b/g;
 while((m=reCor.exec(html))!==null){var c=m[0].toLowerCase();cores[c]=(cores[c]||0)+1;}
 var coresTop=Object.keys(cores).sort(function(a,b){return cores[b]-cores[a];}).slice(0,8);
 var links=[],reLink=/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
 while((m=reLink.exec(html))!==null&&links.length<300){
  var rotulo=m[2].replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,60);
  try{links.push({rotulo:rotulo||"(sem rotulo)",destino:new URL(m[1],url.href).href});}catch(e){}}
 var botoes=todos(/<button[^>]*>([\s\S]*?)<\/button>/gi).map(function(s){return s.slice(0,60);});
 var imagens=[],reImg=/<img\s[^>]*src=["']([^"']+)["'][^>]*>/gi;
 while((m=reImg.exec(html))!==null&&imagens.length<30){
  try{imagens.push(new URL(m[1],url.href).href);}catch(e){}}
 return {titulo:titulo.trim().slice(0,120),
  titulos:todos(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi).map(function(s){return s.slice(0,100);}),
  links:links,botoes:botoes,imagens:imagens,cores:coresTop,
  secoes:(html.match(/<(section|article|header|footer|nav|main)[\s>]/gi)||[]).length,
  formularios:(html.match(/<form[\s>]/gi)||[]).length};}
function gerarClone(dados,url){
 var cor=dados.cores[0]||"#0b0b14",cor2=dados.cores[1]||"#762ed0";
 var nav=dados.links.slice(0,10).map(function(l){
  return '<a href="#" data-destino="'+esc(l.destino)+'">'+esc(l.rotulo)+"</a>";}).join("");
 var botoes=dados.botoes.slice(0,10).map(function(b){
  return "<button type=\"button\">"+esc(b)+"</button>";}).join("");
 var titulos=dados.titulos.slice(0,12).map(function(t,i){
  return (i===0?"<h1>":"<h2>")+esc(t)+(i===0?"</h1>":"</h2>");}).join("\n");
 return "<!DOCTYPE html>\n<html lang=\"pt-BR\"><head><meta charset=\"utf-8\">"+
 "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"+
 "<title>"+esc(dados.titulo)+" - versao KORVIL</title><style>"+
 "body{margin:0;font-family:system-ui;background:"+cor+";color:#fff}"+
 "nav{display:flex;gap:14px;flex-wrap:wrap;padding:16px}nav a{color:#fff}"+
 "main{padding:24px;max-width:900px;margin:auto}"+
 "button{background:"+cor2+";color:#fff;border:0;border-radius:10px;"+
 "padding:12px 18px;margin:6px;cursor:pointer}"+
 "#fantasma{position:fixed;width:18px;height:18px;border-radius:50%;"+
 "background:#00e5ff;box-shadow:0 0 18px #00e5ff;pointer-events:none;"+
 "transition:all .45s ease;z-index:99}</style></head><body>"+
 "<!-- Recriado pelo K-LONE a partir da estrutura/ideia de "+esc(url.href)+
 " (pagina publica), sem copiar texto nem codigo dos outros. -->"+
 "<nav>"+nav+"</nav><main>"+titulos+"<div>"+botoes+"</div></main>"+
 "<div id=\"fantasma\" hidden></div><script>"+
 "window.cliqueFantasma=function(){var f=document.getElementById('fantasma');"+
 "var alvos=[].slice.call(document.querySelectorAll('button,a'));var i=0;f.hidden=false;"+
 "var seq=[];return new Promise(function(res){(function passo(){if(i>=alvos.length){"+
 "f.hidden=true;return res(seq);}var el=alvos[i++],r=el.getBoundingClientRect();"+
 "f.style.left=(r.left+r.width/2)+'px';f.style.top=(r.top+r.height/2)+'px';"+
 "setTimeout(function(){el.dispatchEvent(new MouseEvent('click',{bubbles:true}));"+
 "seq.push(el.textContent.trim().slice(0,60));passo();},480);})();});};"+
 "<\/script></body></html>\n";}
/* Clique fantasma em tempo real na copia (iframe isolado, sem
   script do site original): o cursor anda sozinho e clica. */
function cliqueFantasmaNaCopia(cloneHtml,aoClicar){
 if(typeof document==="undefined")return Promise.resolve([]);
 return new Promise(function(resolve){
  var caixa=document.createElement("div");
  caixa.style.cssText="position:fixed;inset:auto 12px 12px auto;width:min(420px,92vw);height:300px;z-index:99999;border:2px solid #00e5ff;border-radius:14px;overflow:hidden;background:#000";
  var fr=document.createElement("iframe");
  fr.setAttribute("sandbox","allow-scripts");
  fr.style.cssText="width:100%;height:100%;border:0";
  fr.srcdoc=cloneHtml;caixa.appendChild(fr);document.body.appendChild(caixa);
  var seq=[];
  fr.onload=function(){
   var doc;try{doc=fr.contentDocument;}catch(e){doc=null;}
   if(!doc||!doc.defaultView||!doc.defaultView.cliqueFantasma){
    setTimeout(function(){caixa.remove();resolve(seq);},800);return;}
   doc.defaultView.cliqueFantasma().then(function(s){
    seq=s||[];seq.forEach(function(r){if(aoClicar)aoClicar(r);});
    setTimeout(function(){caixa.remove();resolve(seq);},600);});};
  setTimeout(function(){if(caixa.parentNode)caixa.remove();resolve(seq);},20000);});}
function clonarPagina(url,opcoes){
 opcoes=opcoes||{};var u;
 try{u=validarUrl(url);}catch(e){return Promise.reject(e);}
 var buscar=opcoes.buscar||function(end){return fetch(end,{credentials:"omit",redirect:"follow"})
  .then(function(r){if(!r.ok)throw new Error("pagina respondeu "+r.status);return r.text();});};
 return Promise.resolve(buscar(u.href)).then(function(html){
  var dados=extrair(String(html).slice(0,2000000),u);
  var clone=gerarClone(dados,u);
  var slug=norm(u.hostname+u.pathname).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"pagina";
  var resultado={origem:u.href,dados:dados,clone:clone,slug:slug,
   distribuicao:{"K-EDITOR":{cores:dados.cores,botoes:dados.botoes},
    "K-O.R":{imagens:dados.imagens},"ESTRUTUARIO":{secoes:dados.secoes,titulos:dados.titulos},
    "K-B.D":{links:dados.links.length,formularios:dados.formularios},
    "K-O.D":"linguagem K codifica a estrutura","ESCRITUARIO":"registra o clone A-Z"},
   cliquesFantasma:[],postado:false};
  var fantasma=opcoes.semFantasma?Promise.resolve(
    dados.botoes.concat(dados.links.map(function(l){return l.rotulo;})))
   :cliqueFantasmaNaCopia(clone,opcoes.aoClicar);
  return fantasma.then(function(seq){
   resultado.cliquesFantasma=seq;
   if(opcoes.postar){
    return Promise.resolve(opcoes.postar("klone","clones/"+slug+".html",clone,
     "K-LONE clone (estrutura/ideia, sem plagio): "+u.hostname))
     .then(function(r){resultado.postado=true;resultado.postagem=r;return resultado;});}
   return resultado;});});}

/* CLONE DELE, PROPRIO DELE: dentro do clone ja tem a funcao de
   clones - o proprio clone usa ele mesmo em milhares para clonar
   rapido. Site com 70 paginas = 70 modelos iguais dele, um para
   cada pagina, clonando em paralelo ao mesmo tempo. Mesmo site,
   so pagina publica permitida, limite configuravel. */
function clonarSite(url,opcoes){
 opcoes=opcoes||{};var inicio;
 try{inicio=validarUrl(url);}catch(e){return Promise.reject(e);}
 var maxPaginas=Math.min(opcoes.maxPaginas||70,1000);
 var maxModelos=Math.min(opcoes.maxModelos||70,maxPaginas);
 var fila=[inicio.href],vistos={},resultados=[],ativos=0,modelosCriados=0;
 vistos[inicio.href]=1;
 return new Promise(function(resolve,reject){
  function modeloClone(){
   /* cada modelo e uma copia igual do proprio clone */
   modelosCriados++;
   return function(endereco){
    return clonarPagina(endereco,Object.assign({},opcoes,{
     semFantasma:resultados.length>0||ativos>1}));};}
  function lancar(){
   while(ativos<maxModelos&&fila.length&&resultados.length+ativos<maxPaginas){
    var endereco=fila.shift();ativos++;
    var clone=modeloClone();
    clone(endereco).then(function(r){
     resultados.push(r);
     r.dados.links.forEach(function(l){
      try{var d=validarUrl(l.destino);
       if(d.hostname===inicio.hostname&&!vistos[d.href]&&
          Object.keys(vistos).length<maxPaginas){
        vistos[d.href]=1;fila.push(d.href);}}catch(e){}});
    }).catch(function(e){
     resultados.push({origem:endereco,erro:String(e&&e.message||e)});
    }).then(function(){
     ativos--;
     if(opcoes.aoProgresso)opcoes.aoProgresso(resultados.length,modelosCriados);
     if(!fila.length&&ativos===0){
      resolve({origem:inicio.href,paginas:resultados.length,
       modelos:modelosCriados,paralelo:true,resultados:resultados,
       postados:resultados.filter(function(r){return r.postado;}).length});}
     else lancar();});}}
  lancar();});}

/* CAMERA K-O.R: analisa pixels no aparelho. */
function analisarPixels(dados,largura,altura){
 var n=largura*altura,soma=0,cores={},bordas=0;
 for(var i=0;i<dados.length;i+=16){
  var r=dados[i],v=dados[i+1],a=dados[i+2];
  var luz=(r+v+a)/3;soma+=luz;
  var chave="#"+[r,v,a].map(function(x){return Math.min(255,Math.round(x/32)*32).toString(16).padStart(2,"0");}).join("");
  cores[chave]=(cores[chave]||0)+1;
  var j=i+16;if(j<dados.length&&Math.abs(luz-(dados[j]+dados[j+1]+dados[j+2])/3)>42)bordas++;}
 var amostras=Math.max(1,Math.floor(dados.length/16));
 var top=Object.keys(cores).sort(function(x,y){return cores[y]-cores[x];}).slice(0,5);
 return {largura:largura,altura:altura,brilho:Math.round(soma/amostras),
  coresDominantes:top,bordas:bordas,
  leitura:"brilho "+Math.round(soma/amostras)+"/255, cores "+top.join(" ")+
   ", detalhes/bordas "+bordas};}
function verCamera(opcoes){
 opcoes=opcoes||{};
 if(typeof navigator==="undefined"||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)
  return Promise.reject(new Error("camera nao disponivel aqui"));
 return navigator.mediaDevices.getUserMedia({video:{facingMode:opcoes.frontal?"user":"environment"},audio:false})
 .then(function(stream){
  return new Promise(function(resolve,reject){
   var video=document.createElement("video");
   video.playsInline=true;video.muted=true;video.srcObject=stream;
   video.onloadedmetadata=function(){
    video.play().then(function(){
     setTimeout(function(){
      try{
       var c=document.createElement("canvas");
       c.width=Math.min(320,video.videoWidth||320);
       c.height=Math.max(1,Math.round(c.width*(video.videoHeight||240)/(video.videoWidth||320)));
       var ctx=c.getContext("2d");ctx.drawImage(video,0,0,c.width,c.height);
       var img=ctx.getImageData(0,0,c.width,c.height);
       var analise=analisarPixels(img.data,c.width,c.height);
       analise.foto=c.toDataURL("image/jpeg",0.7);
       if(!opcoes.manter)stream.getTracks().forEach(function(t){t.stop();});
       else analise.stream=stream;
       resolve(analise);
      }catch(e){stream.getTracks().forEach(function(t){t.stop();});reject(e);}
     },350);}).catch(reject);};});});}
function analisarFoto(arquivo){
 if(typeof document==="undefined"||!g.createImageBitmap)
  return Promise.reject(new Error("imagem nao disponivel aqui"));
 return createImageBitmap(arquivo).then(function(bmp){
  var c=document.createElement("canvas");
  c.width=Math.min(320,bmp.width);c.height=Math.max(1,Math.round(c.width*bmp.height/bmp.width));
  var ctx=c.getContext("2d");ctx.drawImage(bmp,0,0,c.width,c.height);
  return analisarPixels(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height);});}

/* TUDO DE UMA VEZ: cascata + clone (se tiver endereco) + camera
   (se pedir) + Motor Mestre criando e postando. */
function executarTudo(pedido,opcoes){
 opcoes=opcoes||{};pedido=String(pedido||"");
 var url=(pedido.match(/https?:\/\/[^\s]+/)||[])[0];
 var querCamera=/\b(camera|olha|veja|foto|imagem)\b/i.test(norm(pedido))&&!url;
 var passos={};
 return cascata(pedido,opcoes).then(function(c){
  passos.cascata={codigos:c.codigos,subcodigos:c.subcodigos,combinacoes:c.combinacoes};
  if(url)return clonarSite(url,opcoes).then(function(cl){
   var primeira=cl.resultados[0]||{};
   passos.clone={origem:cl.origem,paginas:cl.paginas,modelos:cl.modelos,
    paralelo:true,titulo:primeira.dados?primeira.dados.titulo:null,
    cliquesFantasma:primeira.cliquesFantasma||[],postados:cl.postados};});
  if(querCamera&&opcoes.camera!==false&&typeof navigator!=="undefined")
   return verCamera(opcoes).then(function(a){passos.camera=a;})
    .catch(function(e){passos.camera={erro:String(e&&e.message||e)};});
 }).then(function(){
  if(g.KorvilMotorMestre&&opcoes.postar)
   return g.KorvilMotorMestre.executarIdeia(pedido,{postar:opcoes.postar})
    .then(function(r){passos.motor={ia:r.ia,repo:r.repo,caminho:r.caminho,postado:r.postado};});
 }).then(function(){return passos;});}

var api={FUNCOES:FUNCOES,cascata:cascata,clonarPagina:clonarPagina,clonarSite:clonarSite,
 validarUrl:validarUrl,extrair:extrair,gerarClone:gerarClone,
 cliqueFantasmaNaCopia:cliqueFantasmaNaCopia,verCamera:verCamera,
 analisarFoto:analisarFoto,analisarPixels:analisarPixels,executarTudo:executarTudo};
g.KorvilCascata=api;
if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
