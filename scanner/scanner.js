// scanner.js — scanner do Kor, um arquivo só.
//
// Descrição em texto normal do que é pra fazer: o Scanner é parte do Kor, os olhos do Corpo Universal. Ele usa a câmera para ler códigos de barras e QR codes quando o navegador já sabe ler (BarcodeDetector, sem baixar modelo), e quando não sabe, mostra a câmera com a mira e tira a foto do código para as outras IAs lerem pelo konector.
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
// K- Kor konector K-B.D K-ONVERSA Kai K-
//
// Plugin do konector: https://korvil-app.github.io/kod/konector/plugin.js
// Como usar: colocar UMA linha em qualquer página dele:
// <script src="https://korvil-app.github.io/kor/scanner/scanner.js"></script>
// A tela aparece sozinha, com os botões de baixar o arquivo completo e
// copiar todo o código do arquivo completo sempre visíveis.

(function () {
  "use strict";
  var COMANDO_KOD = "K- Kor konector K-B.D K-ONVERSA Kai K-";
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

  var stream=null, video=null, rodando=false, ouvintes=[];
  function avisar(tipo,dados){ ouvintes.forEach(function(f){try{f(tipo,dados);}catch(e){}}); document.dispatchEvent(new CustomEvent("kor-scanner",{detail:{tipo:tipo,dados:dados}})); }
  function temLeitor(){ return "BarcodeDetector" in window; }
  function escanear(alvo){
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ avisar("erro",{mensagem:"Câmera não suportada neste navegador."}); return Promise.resolve(false); }
    video = alvo || video || document.createElement("video");
    video.autoplay=true; video.playsInline=true; video.muted=true;
    return navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false}).then(function(s){
      stream=s; video.srcObject=s; rodando=true; avisar("scanner-aberto",{leitorNativo:temLeitor()});
      if(temLeitor()){
        var detector=new window.BarcodeDetector();
        (function ler(){
          if(!rodando) return;
          detector.detect(video).then(function(codigos){
            codigos.forEach(function(c){ avisar("codigo",{valor:c.rawValue,formato:c.format}); });
          }).catch(function(){}).then(function(){ if(rodando) setTimeout(ler,300); });
        })();
      }
      return true;
    }).catch(function(e){ avisar("erro",{mensagem:String(e&&e.message||e)}); return false; });
  }
  function parar(){ rodando=false; if(stream) stream.getTracks().forEach(function(t){t.stop();}); stream=null; if(video) video.srcObject=null; avisar("scanner-fechado",{}); }
  function fotografarCodigo(){
    if(!video || !video.videoWidth) return null;
    var c=document.createElement("canvas"); c.width=video.videoWidth; c.height=video.videoHeight;
    c.getContext("2d").drawImage(video,0,0);
    var foto=c.toDataURL("image/png"); avisar("foto-do-codigo",{foto:foto}); return foto;
  }
  window.KOR_SCANNER = { comandoKOD:COMANDO_KOD, plugin:PLUGIN_URL, ias:IAS, setores:SETORES, temLeitor:temLeitor, escanear:escanear, parar:parar, fotografarCodigo:fotografarCodigo, interpretar:interpretar, aoEscanear:function(f){ouvintes.push(f);} };
  if(typeof document!=="undefined" && document.body){
    carregarPlugin();
    var box=tela("Kor — Scanner");
    var v=document.createElement("video"); v.style.cssText="width:100%;border-radius:10px;background:#000"; v.autoplay=true; v.playsInline=true; v.muted=true;
    var b1=document.createElement("button"); b1.textContent="Abrir scanner";
    var b2=document.createElement("button"); b2.textContent="Fotografar código";
    var saida=document.createElement("pre"); saida.style.whiteSpace="pre-wrap";
    saida.textContent = temLeitor() ? "Leitor de códigos do navegador disponível." : "Sem leitor nativo: fotografe o código para as outras IAs lerem.";
    var aberto=false;
    b1.onclick=function(){ if(aberto){parar();aberto=false;b1.textContent="Abrir scanner";} else escanear(v).then(function(ok){aberto=ok;b1.textContent=ok?"Fechar scanner":"Abrir scanner";}); };
    b2.onclick=function(){ if(!fotografarCodigo()) saida.textContent="Abra o scanner primeiro."; };
    box.appendChild(v); box.appendChild(b1); box.appendChild(b2); box.appendChild(saida); botoesArquivo(box,"scanner.js");
    window.KOR_SCANNER.aoEscanear(function(tipo,d){ if(tipo==="codigo") saida.textContent="Código ("+d.formato+"): "+d.valor; if(tipo==="foto-do-codigo") saida.textContent="Foto do código tirada e entregue pelo konector."; if(tipo==="erro") saida.textContent="Erro: "+d.mensagem; });
  }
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
