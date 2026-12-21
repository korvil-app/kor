// camera.js — câmera do Kor, um arquivo só.
//
// Descrição em texto normal do que é pra fazer: a câmera do Kor lista as câmeras do aparelho, abre a da frente ou a de trás (e as duas juntas quando o aparelho deixa, como nas Multi Câmeras), mostra ao vivo e entrega cada câmera para as outras IAs pelo konector, sem apagar nem mudar o que já existe nas Multi Câmeras.
// Criado separado, no repositório do próprio Kor, mas funcionando em
// conjunto com todas as outras IAs pelo konector: todos usam todas as
// funções de cada um, em qualquer combinação, uma com uma, duas, três,
// quatro, qualquer uma, em conjunto ou individualmente. Aqui não se copia
// conteúdo dos outros; só se chama pelo konector, que puxa as informações
// de cada repositório e combina. Sempre ativo e em stand-by: todas as IAs
// sabem todos os conteúdos de todas as coisas de todos os repositórios,
// internamente. Se uma API de fora já estiver conectada (sistematizada no
// S.O.K. e ativada pelo Cloudflare, sem chave escrita no código), usa
// automaticamente. Se não estiver conectada, continua usando todas as
// configurações internas destes arquivos, que juntas são uma biblioteca
// gigantesca de cada um. Sempre grátis e automático, sem baixar modelo de
// nada: usa o que já tem no navegador e no aparelho. Escrever em texto
// normal o que é pra fazer e fechar a chave com a linguagem KOD ativa o
// código para todos que precisar, em todos os lugares que tiverem essa
// linguagem ativa:
// K- Kor konector K-LONE K-ONVERSA Kai K-
//
// Plugin do konector: https://korvil-app.github.io/kod/konector/plugin.js
// Como usar: colocar UMA linha em qualquer página dele:
// <script src="https://korvil-app.github.io/kor/camera/camera.js"></script>
// A tela aparece sozinha, com os botões de baixar o arquivo completo e
// copiar todo o código do arquivo completo sempre visíveis.

(function () {
  "use strict";
  var COMANDO_KOD = "K- Kor konector K-LONE K-ONVERSA Kai K-";
  var PLUGIN_URL = "https://korvil-app.github.io/kod/konector/plugin.js";
  var IAS = ["Gênesis","S.O.K.","Estrutuário","ALFA","Kor","K-B.D","K-LONE","K-ONVERSA","KOD","Armagedom","Forja","K-OMFOME","Kai","K-EDITOR","Escrituário","Apocalipse","Ômega","K.L","K-UANTUS","KORVIL"];
  var SETORES = ["SISTEMA K","K-TP","K-AFORTUNADO","K-ALMA"];
  var FALADAS = {"genesis":"Gênesis","sok":"S.O.K.","s o k":"S.O.K.","estrutuario":"Estrutuário","alfa":"ALFA","kor":"Kor","core":"Kor","k b d":"K-B.D","kbd":"K-B.D","banco de dados":"K-B.D","klone":"K-LONE","k lone":"K-LONE","clone":"K-LONE","konversa":"K-ONVERSA","conversa":"K-ONVERSA","kod":"KOD","armagedom":"Armagedom","forja":"Forja","komfome":"K-OMFOME","com fome":"K-OMFOME","kai":"Kai","k editor":"K-EDITOR","editor":"K-EDITOR","escrituario":"Escrituário","apocalipse":"Apocalipse","omega":"Ômega","k l":"K.L","loja":"K.L","kuantus":"K-UANTUS","quantus":"K-UANTUS","korvil":"KORVIL","sistema k":"SISTEMA K","k tp":"K-TP","kafortunado":"K-AFORTUNADO","afortunado":"K-AFORTUNADO","k alma":"K-ALMA","alma":"K-ALMA"};
  function semAcento(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
  function interpretar(texto){
    var alvo=" "+semAcento(texto)+" ", achados=[];
    Object.keys(FALADAS).sort(function(a,b){return b.length-a.length;}).forEach(function(fala){
      var i=alvo.indexOf(" "+fala+" ");
      if(i>=0 && achados.indexOf(FALADAS[fala])<0) achados.push(FALADAS[fala]);
    });
    var t=semAcento(texto);
    var acao=/\b(abre|abrir|liga|ligar|ativa|ativar|comeca|inicia)\b/.test(t)?"ativar":/\b(parar|fecha|fechar|desliga|desligar)\b/.test(t)?"parar":/\b(fala|falar|diz|dizer)\b/.test(t)?"falar":/\b(ve|ver|olha|olhar|escaneia|escanear|fotografa|fotografar)\b/.test(t)?"ver":/\b(ouve|ouvir|escuta|escutar)\b/.test(t)?"ouvir":"entender";
    return {texto:String(texto||""),ias:achados,acao:acao,comandoKOD:achados.length?("K- "+achados[0]+" konector "+achados.slice(1).join(" ")+" K-").replace("  "," "):""};
  }
  function carregarPlugin(){ if(typeof document==="undefined")return; if(document.querySelector('script[src="'+PLUGIN_URL+'"]'))return; var s=document.createElement("script"); s.src=PLUGIN_URL; s.async=true; document.head.appendChild(s); }
  function botoesArquivo(box,nomeArquivo){
    var b1=document.createElement("button"); b1.textContent="Baixar arquivo completo";
    var b2=document.createElement("button"); b2.textContent="Copiar todo o código do arquivo completo";
    function codigo(){ return fetch(document.currentScript&&document.currentScript.src||location.href).then(function(r){return r.text();}); }
    b1.onclick=function(){ codigo().then(function(c){ var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([c],{type:"text/javascript"})); a.download=nomeArquivo; a.click(); }); };
    b2.onclick=function(){ codigo().then(function(c){ if(navigator.clipboard) navigator.clipboard.writeText(c); b2.textContent="Código copiado"; }); };
    box.appendChild(b1); box.appendChild(b2);
  }
  function tela(titulo){
    var box=document.createElement("section");
    box.style.cssText="font-family:system-ui,sans-serif;background:#06121f;color:#e8f6ff;border:1px solid #19b7ff;border-radius:14px;padding:14px;margin:12px;max-width:760px";
    box.innerHTML="<h2 style='margin:0 0 8px'>"+titulo+"</h2>";
    document.body.appendChild(box); return box;
  }

  var streams=[], ouvintes=[];
  function avisar(tipo,dados){ ouvintes.forEach(function(f){try{f(tipo,dados);}catch(e){}}); document.dispatchEvent(new CustomEvent("kor-camera",{detail:{tipo:tipo,dados:dados}})); }
  function listarCameras(){
    if(!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return Promise.resolve([]);
    return navigator.mediaDevices.enumerateDevices().then(function(ds){
      return ds.filter(function(d){return d.kind==="videoinput";}).map(function(d){return {id:d.deviceId,nome:d.label||"Câmera"};});
    });
  }
  function abrir(alvo, opcoes){
    opcoes=opcoes||{};
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ avisar("erro",{mensagem:"Câmera não suportada neste navegador."}); return Promise.resolve(false); }
    var video=alvo||document.createElement("video");
    video.autoplay=true; video.playsInline=true; video.muted=true;
    var pedido={video: opcoes.id?{deviceId:{exact:opcoes.id}}:{facingMode:opcoes.frontal?"user":"environment"}, audio:false};
    return navigator.mediaDevices.getUserMedia(pedido).then(function(s){
      streams.push(s); video.srcObject=s; avisar("camera-aberta",{frontal:!!opcoes.frontal}); return true;
    }).catch(function(e){ avisar("erro",{mensagem:String(e&&e.message||e)}); return false; });
  }
  function fecharTodas(){ streams.forEach(function(s){s.getTracks().forEach(function(t){t.stop();});}); streams=[]; avisar("cameras-fechadas",{}); }
  window.KOR_CAMERA = { comandoKOD:COMANDO_KOD, plugin:PLUGIN_URL, ias:IAS, setores:SETORES, listarCameras:listarCameras, abrir:abrir, fecharTodas:fecharTodas, interpretar:interpretar, aoVer:function(f){ouvintes.push(f);} };
  if(typeof document!=="undefined" && document.body){
    carregarPlugin();
    var box=tela("Kor — Câmera");
    var vFrente=document.createElement("video"), vTras=document.createElement("video");
    [vFrente,vTras].forEach(function(v){ v.style.cssText="width:49%;border-radius:10px;background:#000"; v.autoplay=true; v.playsInline=true; v.muted=true; box.appendChild(v); });
    var b1=document.createElement("button"); b1.textContent="Câmera da frente";
    var b2=document.createElement("button"); b2.textContent="Câmera de trás";
    var b3=document.createElement("button"); b3.textContent="Fechar todas";
    var saida=document.createElement("p"); saida.textContent="Pronto.";
    b1.onclick=function(){ abrir(vFrente,{frontal:true}); };
    b2.onclick=function(){ abrir(vTras,{frontal:false}); };
    b3.onclick=function(){ fecharTodas(); vFrente.srcObject=null; vTras.srcObject=null; };
    box.appendChild(b1); box.appendChild(b2); box.appendChild(b3); box.appendChild(saida); botoesArquivo(box,"camera.js");
    listarCameras().then(function(cs){ saida.textContent="Câmeras encontradas: "+cs.length; });
    window.KOR_CAMERA.aoVer(function(tipo,d){ if(tipo==="erro") saida.textContent="Erro: "+d.mensagem; });
  }
})();
//
// ROTEAMENTO COMO CHAMADA — AÇÃO, EXECUÇÃO E ENTENDIMENTO:
// Não é só a voz. É várias coisas, como uma chamada: voz, comunicação
// e tudo mais, como forma de ação, execução e entendimento. O
// roteamento vale para ação/execução/entendimento em geral, não só
// comandos de voz: falado, escrito, tocado ou vindo de outra IA, tudo
// entra na mesma chamada pelo konector, todas interligadas usando
// todas as coisas quando for preciso, já com os konectores e os
// códigos KOD. Exemplos: ele fala "Kai, mostre tela monitor, mostre
// câmera, abra minha câmera" e o Kai diz para o Kor ativar a câmera;
// o Kor já está sabendo ao mesmo tempo e já ativa a câmera, o monitor
// e tudo mais. Ele fala "Kor, fala pro K-EDITOR criar uma imagem pra
// mim" e o Kor fala internamente, sem precisar falar em voz alta,
// usando a função de voz/comunicação da K-ONVERSA, para o K-EDITOR
// criar tal coisa; o K-EDITOR já está sabendo ao mesmo tempo. Cada IA
// dona da função executa sua parte e responde pelo mesmo canal, e a
// K-ONVERSA fala e mostra o resultado para ele.
// K- Kor konector Kai Kor K-LONE K-ONVERSA K-EDITOR K-

(function(){
  "use strict";
  if (typeof window === "undefined" || window.KonectorChamada) return;
  var CANAL = "korvil-konector-chamada";
  var bc = null; try { bc = new BroadcastChannel(CANAL); } catch(e) {}
  var vistos = {}, ouvintes = [];
  var NOMES = {"genesis":"Gênesis","sok":"S.O.K.","alfa":"ALFA","kor":"Kor","core":"Kor","kbd":"K-B.D","klone":"K-LONE","clone":"K-LONE","conversa":"K-ONVERSA","konversa":"K-ONVERSA","kod":"KOD","armagedom":"Armagedom","forja":"Forja","omfome":"K-OMFOME","kai":"Kai","editor":"K-EDITOR","escrituario":"Escrituário","estrutuario":"Estrutuário","apocalipse":"Apocalipse","omega":"Ômega","loja":"K.L","kuantus":"K-UANTUS","quantus":"K-UANTUS","korvil":"KORVIL","afortunado":"K-AFORTUNADO","alma":"K-ALMA"};
  function norm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
  function nomes(texto){var t=" "+norm(texto)+" ",achados=[];Object.keys(NOMES).forEach(function(n){var i=t.indexOf(" "+n+" ");if(i>=0)achados.push({i:i,nome:NOMES[n]});});achados.sort(function(a,b){return a.i-b.i;});var out=[];achados.forEach(function(a){if(out.indexOf(a.nome)<0)out.push(a.nome);});return out;}
  function interpretarChamada(texto, origem){
    var t=norm(texto), ns=nomes(texto), chamado=ns[0]||origem||"Kai";
    var relay=t.match(/\b(?:fala|diz|pede|manda|avisa)\s+(?:pro|pra|para o|para a|para)\s+([a-z0-9 ]+?)\s+(criar|fazer|abrir|mostrar|editar|gerar|ativar|ligar)\b/);
    var destino=null, acao="entender", intencao="entendimento";
    if(relay){ var dn=nomes(relay[1]); destino=dn[0]||null; }
    if(/\b(camera|monitor|tela|visao|scanner|enxergar|ver)\b/.test(t)&&/\b(mostra|mostre|mostrar|abre|abra|abrir|liga|ligar|ativa|ativar)\b/.test(t)){destino=destino||"Kor";acao="camera.abrir";intencao="acao";}
    else if(/\b(imagem|foto|desenho|arte)\b/.test(t)&&/\b(cria|criar|crie|faz|fazer|gera|gerar|edita|editar)\b/.test(t)){destino=destino||"K-EDITOR";acao="imagem.criar";intencao="execucao";}
    else if(/\b(ouve|ouvir|escuta|escutar|audicao)\b/.test(t)){destino=destino||"K-LONE";acao="ouvido.ouvir";intencao="acao";}
    else if(/\b(fala|falar|diz|dizer|responde|responder|comunica|comunicar)\b/.test(t)){destino=destino||"K-ONVERSA";acao="voz.falar";intencao="comunicacao";}
    else if(/\b(logica|calcula|calcular|dados|algoritmo)\b/.test(t)){destino=destino||"K-B.D";acao="logica.fazer";intencao="execucao";}
    else if(/\b(edita|editar|monta|montar|corta|cortar)\b/.test(t)){destino=destino||"K-EDITOR";acao="edicao.fazer";intencao="execucao";}
    else if(/\b(gera|gerar|instala|instalar|constroi|construir)\b/.test(t)){destino=destino||"Forja";acao="geracao.fazer";intencao="execucao";}
    if(!destino) destino=chamado;
    return {texto:String(texto||""),origem:chamado,chamados:ns,destino:destino,acao:acao,intencao:intencao,
      linhaKod:"K- "+chamado+" konector "+destino+" K-"};
  }
  function enviar(m){
    m=m||{}; m.id=m.id||("chamada-"+Date.now()+"-"+Math.random().toString(16).slice(2));
    m.quando=m.quando||new Date().toISOString(); m.canal=CANAL;
    vistos[m.id]=1;
    window.dispatchEvent(new CustomEvent("konector:chamada",{detail:m}));
    if(typeof document!=="undefined")document.dispatchEvent(new CustomEvent("konector:chamada",{detail:m}));
    if(bc){try{bc.postMessage(m);}catch(e){}}
    ouvintes.forEach(function(f){try{f(m);}catch(e){}});
    return m;
  }
  function receber(m){
    if(!m||!m.id||vistos[m.id])return; vistos[m.id]=1;
    ouvintes.forEach(function(f){try{f(m);}catch(e){}});
  }
  window.addEventListener("konector:chamada",function(e){receber(e.detail);});
  if(bc)bc.onmessage=function(e){receber(e.data);};
  function rotear(texto,origem){
    var r=interpretarChamada(texto,origem);
    return enviar({tipo:"chamada",origem:r.origem,destino:r.destino,acao:r.acao,
      intencao:r.intencao,texto:r.texto,linhaKod:r.linhaKod,chamados:r.chamados});
  }
  function responder(chamada,origem,texto,detalhe){
    return enviar({tipo:"resultado",origem:origem,destino:"K-ONVERSA",
      acao:(chamada&&chamada.acao)||"resultado",intencao:"comunicacao",
      texto:texto,detalhe:detalhe||{},respostaPara:chamada&&chamada.id,
      linhaKod:"K- "+origem+" konector K-ONVERSA K-"});
  }
  window.KonectorChamada={interpretar:interpretarChamada,rotear:rotear,enviar:enviar,
      responder:responder,aoReceber:function(f){ouvintes.push(f);},canal:CANAL};
})();

(function(){
  "use strict"; if(typeof window==="undefined"||!window.KonectorChamada)return;
  function monitor(){
    var box=document.getElementById("kor-monitor-chamada");
    if(box)return box;
    box=document.createElement("div");box.id="kor-monitor-chamada";
    box.style.cssText="position:fixed;inset:12px;z-index:99999;background:#000;color:#fff;border:2px solid #19b7ff;border-radius:16px;padding:12px;overflow:auto";
    box.innerHTML="<strong>Kor — monitor e câmeras</strong><div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px'><video id='kor-monitor-frente' autoplay playsinline muted style='width:49%;min-width:220px;background:#111;border-radius:10px'></video><video id='kor-monitor-tras' autoplay playsinline muted style='width:49%;min-width:220px;background:#111;border-radius:10px'></video></div><button id='kor-monitor-fechar' style='margin-top:8px'>Fechar monitor</button>";
    document.body.appendChild(box);
    box.querySelector("#kor-monitor-fechar").onclick=function(){if(window.KOR_CAMERA)window.KOR_CAMERA.fecharTodas();box.remove();};
    return box;
  }
  window.KonectorChamada.aoReceber(function(m){
    if(m.tipo!=="chamada"||m.destino!=="Kor")return;
    if(m.acao==="camera.abrir"||/camera|monitor|tela/.test(m.texto||"")){
      var box=monitor();
      var frente=box.querySelector("#kor-monitor-frente"),tras=box.querySelector("#kor-monitor-tras");
      var abrir=window.KOR_CAMERA?window.KOR_CAMERA.abrir:function(){return Promise.resolve(false);};
      Promise.allSettled([abrir(frente,{frontal:true}),abrir(tras,{frontal:false})]).then(function(r){
        var ok=r.filter(function(x){return x.status==="fulfilled"&&x.value;}).length;
        window.KonectorChamada.responder(m,"Kor",ok?("Câmera e monitor abertos, chefe. "+ok+" câmera(s) ao vivo."):"Abri o monitor, chefe, mas a câmera precisa da sua permissão no navegador.",{cameras:ok});
      });
    }
  });
})();

// Melhoria — parte interna e externa, ícone sempre, todos melhorar:
// Interna: painel e configurações só para o KORVIL, com as APIs das IAs,
// diferente da visão para clientes. Externa: visão para clientes, o app
// da IA para clientes. Exemplo K-ONVERSA: interno abre painel e
// configurações, sistema dele; externo abre rede social. Kai página
// inicial é clone do Gemini junto com Meta, ChatGPT e todas as coisas
// nele; K-B.D era do Supabase. Mesmo padrão para todos, sem mudar nada
// e sem mexer nos index originais. Nas duas versões o ícone sempre aparece, padrão no canto direito inferior, o ícone de cada IA, tocando alterna interna/externa.
(function(){"use strict";if(typeof window==="undefined"||typeof document==="undefined")return;
 var REPO="kor",ICONE="https://korvil-app.github.io/"+REPO+"/icon.svg";
 function modo(){var q=new URLSearchParams(location.search);if(q.has("externo"))return"externa";if(q.has("interno"))return"interna";return localStorage.getItem("korvil-modo-"+REPO)||"interna";}
 function mostrar(){if(document.getElementById("korvil-icone-"+REPO))return;
  var m=modo(),b=document.createElement("button");b.id="korvil-icone-"+REPO;
  b.title=REPO+" — versão "+m+(m==="interna"?" (só para você)":" (clientes)");
  b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:2147483647;width:46px;height:46px;border-radius:50%;border:2px solid #19b7ff;background:#050b14;padding:2px;cursor:pointer";
  b.innerHTML='<img src="'+ICONE+'" alt="'+REPO+'" style="width:100%;height:100%;border-radius:50%" onerror="this.outerHTML=\'<span style=&quot;color:#19b7ff;font-weight:bold&quot;>K</span>\'">';
  b.onclick=function(){localStorage.setItem("korvil-modo-"+REPO,m==="interna"?"externa":"interna");location.reload();};
  document.body.appendChild(b);
  window.KORVIL_INTERNA_EXTERNA=window.KORVIL_INTERNA_EXTERNA||{};window.KORVIL_INTERNA_EXTERNA[REPO]={modo:m,icone:ICONE,interna:"painel e configurações só para o KORVIL, com as APIs das IAs",externa:"visão para clientes, o app da IA para clientes"};}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mostrar);else mostrar();})();
