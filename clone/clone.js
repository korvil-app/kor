// clone.js — clone do Kor, um arquivo só.
//
// Descrição em texto normal do que é pra fazer: o Kor clona qualquer site
// e qualquer coisa, funcionando muito bem: cola o endereço ou o código,
// ele lê a estrutura, título, cores, fontes, textos, links e imagens,
// mostra renderizado do lado, e gera a versão dele, com nome e cores do
// KORVIL, pronta para baixar e copiar o código completo. Também clona
// texto, imagem e arquivo arrastado para dentro. Se o site bloquear a
// leitura direta no navegador, ele pede para colar o código da página e
// clona do mesmo jeito, sem inventar nada. Parte interna: painel e
// configurações só para o KORVIL, com as APIs das IAs. Parte externa:
// visão para clientes, o app do Kor para clientes. Nas duas versões,
// interna e externa, o ícone sempre aparece. Criado separado, no
// repositório do próprio Kor, funcionando em conjunto com todas pelo
// konector, sempre ativo, sem copiar conteúdo dos outros repositórios:
// K- Kor konector Kai K-EDITOR K-B.D K-ONVERSA Forja K-
//
// Plugin do konector: https://korvil-app.github.io/kod/konector/plugin.js
// Como usar: <script src="https://korvil-app.github.io/kor/clone/clone.js"></script>
(function(){"use strict";
var PLUGIN="https://korvil-app.github.io/kod/konector/plugin.js";
var ICONE="https://korvil-app.github.io/kor/icon.svg";
function plugin(){if(document.querySelector('script[src="'+PLUGIN+'"]'))return;var s=document.createElement("script");s.src=PLUGIN;document.head.appendChild(s);}
function modo(){var q=new URLSearchParams(location.search);if(q.has("externo"))return"externa";if(q.has("interno"))return"interna";return localStorage.getItem("kor-clone-modo")||"interna";}
function analisar(html,base){
 var doc=new DOMParser().parseFromString(html,"text/html");
 var cores={},fontes={};
 doc.querySelectorAll("[style]").forEach(function(el){var s=el.getAttribute("style")||"";
  (s.match(/#[0-9a-fA-F]{3,8}/g)||[]).forEach(function(c){cores[c]=(cores[c]||0)+1;});
  var f=s.match(/font-family\s*:\s*([^;]+)/i);if(f)fontes[f[1].trim()]=1;});
 return{titulo:doc.title||"Sem título",
  textos:Array.from(doc.querySelectorAll("h1,h2,h3,p,button,a")).map(function(e){return e.textContent.trim();}).filter(Boolean).slice(0,60),
  links:Array.from(doc.querySelectorAll("a[href]")).map(function(e){return{texto:e.textContent.trim(),href:new URL(e.getAttribute("href"),base||location.href).href};}).slice(0,60),
  imagens:Array.from(doc.querySelectorAll("img[src]")).map(function(e){return new URL(e.getAttribute("src"),base||location.href).href;}).slice(0,40),
  cores:Object.keys(cores).sort(function(a,b){return cores[b]-cores[a];}).slice(0,12),
  fontes:Object.keys(fontes).slice(0,8)};}
function gerarClone(info,nome){
 var cor=info.cores[0]||"#19b7ff";
 return "<!DOCTYPE html>\n<html lang=\"pt-BR\"><head><meta charset=\"utf-8\">"
 +"<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
 +"<title>"+(nome||info.titulo)+"</title><style>body{font-family:system-ui;background:#050b14;color:#fff;margin:0;padding:24px}"
 +"h1{color:"+cor+"}a{color:"+cor+"}img{max-width:100%;border-radius:12px}button{background:"+cor+";border:0;padding:10px 16px;border-radius:10px}</style></head><body>"
 +"<h1>"+(nome||info.titulo)+"</h1>"
 +info.textos.map(function(t){return "<p>"+t.replace(/</g,"&lt;")+"</p>";}).join("\n")
 +info.imagens.map(function(i){return '<img src="'+i+'" alt="">';}).join("\n")
 +info.links.map(function(l){return '<p><a href="'+l.href+'">'+(l.texto||l.href).replace(/</g,"&lt;")+"</a></p>";}).join("\n")
 +"</body></html>";}
function tela(){plugin();if(document.getElementById("kor-clone"))return;
 var box=document.createElement("section");box.id="kor-clone";var m=modo();
 box.style.cssText="position:fixed;right:12px;top:12px;z-index:99997;width:min(560px,96vw);max-height:94vh;overflow:auto;background:#050b14;color:#fff;border:2px solid #19b7ff;border-radius:16px;padding:12px;font-family:system-ui";
 box.innerHTML='<div style="display:flex;gap:10px;align-items:center"><img src="'+ICONE+'" alt="Kor" style="width:44px;height:44px;border-radius:50%"><div><strong>Kor — clone</strong><div>Versão '+m+(m==="interna"?" (painel e configurações, só para você)":" (visão para clientes)")+'</div></div></div>'
 +'<input id="kor-clone-url" placeholder="Endereço do site para clonar" style="width:100%;margin:8px 0;padding:9px;border-radius:8px">'
 +'<textarea id="kor-clone-codigo" placeholder="Ou cole aqui o código da página, texto ou qualquer coisa" style="width:100%;height:90px;padding:9px;border-radius:8px"></textarea>'
 +'<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0"><button id="kor-clone-fazer">Clonar</button>'
 +'<button id="kor-clone-alternar">'+(m==="interna"?"Ver versão externa (clientes)":"Ver versão interna (só você)")+'</button>'
 +'<button id="kor-clone-baixar-clone">Baixar clone</button><button id="kor-clone-copiar-clone">Copiar código do clone</button>'
 +'<button id="kor-clone-baixar">Baixar arquivo completo</button><button id="kor-clone-copiar">Copiar todo o código do arquivo completo</button></div>'
 +'<div id="kor-clone-status"></div><iframe id="kor-clone-preview" title="Clone renderizado" style="width:100%;height:320px;background:#fff;border:0;border-radius:10px"></iframe>';
 document.body.appendChild(box);
 var cloneAtual="";
 function mostrar(html,base){var info=analisar(html,base);cloneAtual=gerarClone(info);
  box.querySelector("#kor-clone-preview").srcdoc=cloneAtual;
  box.querySelector("#kor-clone-status").textContent="Clonado: "+info.titulo+" | textos "+info.textos.length+" | links "+info.links.length+" | imagens "+info.imagens.length+" | cores "+info.cores.join(" ");
  document.dispatchEvent(new CustomEvent("konector:chamada",{detail:{tipo:"resultado",origem:"Kor",destino:"K-ONVERSA",acao:"clone.pronto",texto:"Clone pronto: "+info.titulo,linhaKod:"K- Kor konector K-ONVERSA Kai K-"}}));}
 box.querySelector("#kor-clone-fazer").onclick=function(){
  var codigo=box.querySelector("#kor-clone-codigo").value.trim(),url=box.querySelector("#kor-clone-url").value.trim();
  if(codigo){mostrar(codigo.indexOf("<")>=0?codigo:"<title>Clone</title><p>"+codigo.replace(/</g,"&lt;")+"</p>",url);return;}
  if(!url){box.querySelector("#kor-clone-status").textContent="Cole o endereço ou o código, chefe.";return;}
  box.querySelector("#kor-clone-status").textContent="Lendo o site...";
  fetch(url).then(function(r){return r.text();}).then(function(t){mostrar(t,url);})
   .catch(function(){box.querySelector("#kor-clone-status").textContent="Esse site bloqueou a leitura direta no navegador. Cole o código da página aqui em cima que eu clono do mesmo jeito.";});};
 box.addEventListener("dragover",function(e){e.preventDefault();});
 box.addEventListener("drop",function(e){e.preventDefault();var f=e.dataTransfer.files[0];if(!f)return;
  if(f.type.indexOf("image")===0){var r=new FileReader();r.onload=function(){mostrar('<title>'+f.name+'</title><img src="'+r.result+'">');};r.readAsDataURL(f);}
  else f.text().then(function(t){mostrar(t.indexOf("<")>=0?t:"<title>"+f.name+"</title><p>"+t.replace(/</g,"&lt;")+"</p>");});});
 box.querySelector("#kor-clone-alternar").onclick=function(){localStorage.setItem("kor-clone-modo",m==="interna"?"externa":"interna");location.reload();};
 box.querySelector("#kor-clone-baixar-clone").onclick=function(){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([cloneAtual],{type:"text/html"}));a.download="clone-kor.html";a.click();};
 box.querySelector("#kor-clone-copiar-clone").onclick=function(){navigator.clipboard.writeText(cloneAtual);};
 function codigo(){return fetch("https://korvil-app.github.io/kor/clone/clone.js").then(function(r){return r.text();});}
 box.querySelector("#kor-clone-baixar").onclick=function(){codigo().then(function(t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/javascript"}));a.download="clone.js";a.click();});};
 box.querySelector("#kor-clone-copiar").onclick=function(){codigo().then(function(t){navigator.clipboard.writeText(t);});};
}
window.KOR_CLONE={analisar:analisar,gerarClone:gerarClone,modo:modo,comandoKod:"K- Kor konector Kai K-EDITOR K-B.D K-ONVERSA Forja K-"};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tela);else tela();
})();

// Correção: ícone de cada IA padrão no canto direito inferior, nas duas
// versões interna e externa, tocando alterna interna/externa.
(function(){"use strict";if(typeof window==="undefined"||typeof document==="undefined")return;
 function mostrar(){if(document.getElementById("korvil-icone-kor-clone"))return;
  var m=new URLSearchParams(location.search).has("externo")?"externa":(localStorage.getItem("kor-clone-modo")||"interna");
  var b=document.createElement("button");b.id="korvil-icone-kor-clone";
  b.title="Kor — versão "+m+(m==="interna"?" (só para você)":" (clientes)");
  b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:2147483647;width:46px;height:46px;border-radius:50%;border:2px solid #19b7ff;background:#050b14;padding:2px;cursor:pointer";
  b.innerHTML='<img src="https://korvil-app.github.io/kor/icon.svg" alt="Kor" style="width:100%;height:100%;border-radius:50%" onerror="this.outerHTML=\'<span style=&quot;color:#19b7ff;font-weight:bold&quot;>K</span>\'">';
  b.onclick=function(){localStorage.setItem("kor-clone-modo",m==="interna"?"externa":"interna");location.reload();};
  document.body.appendChild(b);}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mostrar);else mostrar();})();
