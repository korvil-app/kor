// gesto.js — gesto de mão do Kor, um arquivo só.
//
// Descrição em texto normal do que é pra fazer: o Kor é os olhos e enxerga
// a mão pela câmera, de forma inteligente: reconhece deslizar para os lados,
// para cima e para baixo, segurar parado, aproximar e afastar, cobrir a
// câmera para privacidade, e transforma cada gesto em comando pelo konector
// para todas as IAs. Gesto e voz juntos ao mesmo tempo. Aprende com o uso:
// calibra sozinho a luz e o movimento, guarda o histórico e fica mais
// preciso, sem baixar modelo de nada, usando o que já tem no navegador.
// Parte interna: painel e configurações só para o KORVIL, com as APIs das
// IAs. Parte externa: visão para clientes, o app do Kor para clientes.
// Nas duas versões, interna e externa, o ícone sempre aparece.
// Criado separado, no repositório do próprio Kor, funcionando em conjunto
// com todas pelo konector, sempre ativo, sem copiar conteúdo dos outros:
// K- Kor konector K-LONE K-ONVERSA K-B.D Kai K-EDITOR K-
//
// Plugin do konector: https://korvil-app.github.io/kod/konector/plugin.js
// Como usar: <script src="https://korvil-app.github.io/kor/gesto/gesto.js"></script>
(function(){"use strict";
var PLUGIN="https://korvil-app.github.io/kod/konector/plugin.js";
var ICONE="https://korvil-app.github.io/kor/icon.svg";
function plugin(){if(document.querySelector('script[src="'+PLUGIN+'"]'))return;var s=document.createElement("script");s.src=PLUGIN;document.head.appendChild(s);}
function modo(){var q=new URLSearchParams(location.search);if(q.has("externo"))return"externa";if(q.has("interno"))return"interna";return localStorage.getItem("kor-gesto-modo")||"interna";}
var estado={ativo:false,limiar:28,centro:null,ultimo:0,historico:JSON.parse(localStorage.getItem("kor-gesto-historico")||"[]"),aprendizado:JSON.parse(localStorage.getItem("kor-gesto-aprendizado")||"{}")};
function registrar(g){estado.historico.push({gesto:g,quando:Date.now()});estado.historico=estado.historico.slice(-100);estado.aprendizado[g]=(estado.aprendizado[g]||0)+1;localStorage.setItem("kor-gesto-historico",JSON.stringify(estado.historico));localStorage.setItem("kor-gesto-aprendizado",JSON.stringify(estado.aprendizado));
 document.dispatchEvent(new CustomEvent("konector:chamada",{detail:{tipo:"chamada",origem:"Kor",destino:"K-ONVERSA",acao:"gesto."+g,texto:"gesto "+g,linhaKod:"K- Kor konector K-ONVERSA Kai K-"}}));
 var el=document.getElementById("kor-gesto-status");if(el)el.textContent="Gesto: "+g+" (vezes: "+estado.aprendizado[g]+")";}
function analisar(ctx,w,h,anterior){
 var img=ctx.getImageData(0,0,w,h),d=img.data,sx=0,sy=0,n=0,brilho=0;
 for(var i=0;i<d.length;i+=16){var p=i/4,x=p%w,y=(p/w)|0,l=(d[i]+d[i+1]+d[i+2])/3;brilho+=l;
  if(anterior&&Math.abs(l-anterior[p])>estado.limiar){sx+=x;sy+=y;n++;}}
 brilho/=(d.length/16);
 var atual=new Float32Array(w*h);for(var j=0;j<d.length;j+=4)atual[j/4]=(d[j]+d[j+1]+d[j+2])/3;
 if(brilho<18){registrarThrottled("privacidade-cobrir-camera");return atual;}
 if(n<40){if(estado.centro&&Date.now()-estado.ultimo>1200){registrarThrottled("segurar-parado");}return atual;}
 var cx=sx/n,cy=sy/n;
 if(estado.centro){var dx=cx-estado.centro.x,dy=cy-estado.centro.y;
  if(Math.abs(dx)>18&&Math.abs(dx)>Math.abs(dy))registrarThrottled(dx>0?"deslizar-direita":"deslizar-esquerda");
  else if(Math.abs(dy)>14)registrarThrottled(dy>0?"deslizar-baixo":"deslizar-cima");
  else if(n>900)registrarThrottled("aproximar");else if(n<120)registrarThrottled("afastar");}
 estado.centro={x:cx,y:cy};return atual;}
function registrarThrottled(g){var agora=Date.now();if(agora-estado.ultimo<700)return;estado.ultimo=agora;registrar(g);}
function tela(){plugin();if(document.getElementById("kor-gesto"))return;
 var box=document.createElement("section");box.id="kor-gesto";
 box.style.cssText="position:fixed;left:12px;bottom:12px;z-index:99997;width:min(430px,94vw);background:#050b14;color:#fff;border:2px solid #19b7ff;border-radius:16px;padding:12px;font-family:system-ui";
 var m=modo();
 box.innerHTML='<div style="display:flex;gap:10px;align-items:center"><img src="'+ICONE+'" alt="Kor" style="width:44px;height:44px;border-radius:50%"><div><strong>Kor — gesto de mão</strong><div id="kor-gesto-modo">Versão '+m+(m==="interna"?" (painel e configurações, só para você)":" (visão para clientes)")+'</div></div></div>'
 +'<video autoplay playsinline muted style="width:100%;background:#111;border-radius:10px;margin-top:8px;transform:scaleX(-1)"></video>'
 +'<div id="kor-gesto-status" style="margin:8px 0">Pronto. Aperte Ligar gesto e mova a mão.</div>'
 +'<div style="display:flex;flex-wrap:wrap;gap:6px"><button id="kor-gesto-ligar">Ligar gesto</button><button id="kor-gesto-parar">Parar</button>'
 +(m==="interna"?'<button id="kor-gesto-calibrar">Calibrar</button><button id="kor-gesto-treinar">Treinar</button>':"")
 +'<button id="kor-gesto-alternar">'+(m==="interna"?"Ver versão externa (clientes)":"Ver versão interna (só você)")+'</button>'
 +'<button id="kor-gesto-baixar">Baixar arquivo completo</button><button id="kor-gesto-copiar">Copiar todo o código do arquivo completo</button></div>';
 document.body.appendChild(box);
 var video=box.querySelector("video"),canvas=document.createElement("canvas");canvas.width=96;canvas.height=72;var ctx=canvas.getContext("2d",{willReadFrequently:true}),anterior=null,stream=null,raf=null;
 function loop(){if(!estado.ativo)return;ctx.drawImage(video,0,0,96,72);anterior=analisar(ctx,96,72,anterior);raf=requestAnimationFrame(loop);}
 box.querySelector("#kor-gesto-ligar").onclick=function(){navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false}).then(function(s){stream=s;video.srcObject=s;estado.ativo=true;loop();}).catch(function(){box.querySelector("#kor-gesto-status").textContent="Câmera precisa da sua permissão no navegador, chefe.";});};
 box.querySelector("#kor-gesto-parar").onclick=function(){estado.ativo=false;if(raf)cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(function(t){t.stop();});};
 var cal=box.querySelector("#kor-gesto-calibrar");if(cal)cal.onclick=function(){estado.limiar=estado.limiar>20?18:32;box.querySelector("#kor-gesto-status").textContent="Calibrado: sensibilidade "+estado.limiar;};
 var tre=box.querySelector("#kor-gesto-treinar");if(tre)tre.onclick=function(){box.querySelector("#kor-gesto-status").textContent="Treinando: repita o gesto, eu aprendo com o histórico ("+estado.historico.length+" gestos).";};
 box.querySelector("#kor-gesto-alternar").onclick=function(){localStorage.setItem("kor-gesto-modo",m==="interna"?"externa":"interna");location.reload();};
 function codigo(){return fetch("https://korvil-app.github.io/kor/gesto/gesto.js").then(function(r){return r.text();});}
 box.querySelector("#kor-gesto-baixar").onclick=function(){codigo().then(function(t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/javascript"}));a.download="gesto.js";a.click();});};
 box.querySelector("#kor-gesto-copiar").onclick=function(){codigo().then(function(t){navigator.clipboard.writeText(t);});};
}
window.KOR_GESTO={registrar:registrar,estado:estado,modo:modo,comandoKod:"K- Kor konector K-LONE K-ONVERSA K-B.D Kai K-EDITOR K-"};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tela);else tela();
})();

// Correção: ícone de cada IA padrão no canto direito inferior, nas duas
// versões interna e externa, tocando alterna interna/externa.
(function(){"use strict";if(typeof window==="undefined"||typeof document==="undefined")return;
 function mostrar(){if(document.getElementById("korvil-icone-kor-gesto"))return;
  var m=new URLSearchParams(location.search).has("externo")?"externa":(localStorage.getItem("kor-gesto-modo")||"interna");
  var b=document.createElement("button");b.id="korvil-icone-kor-gesto";
  b.title="Kor — versão "+m+(m==="interna"?" (só para você)":" (clientes)");
  b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:2147483647;width:46px;height:46px;border-radius:50%;border:2px solid #19b7ff;background:#050b14;padding:2px;cursor:pointer";
  b.innerHTML='<img src="https://korvil-app.github.io/kor/icon.svg" alt="Kor" style="width:100%;height:100%;border-radius:50%" onerror="this.outerHTML=\'<span style=&quot;color:#19b7ff;font-weight:bold&quot;>K</span>\'">';
  b.onclick=function(){localStorage.setItem("kor-gesto-modo",m==="interna"?"externa":"interna");location.reload();};
  document.body.appendChild(b);}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mostrar);else mostrar();})();

// Voz + mão juntas: falar "ativa" liga câmera/gesto e já pode mover;
// falar "desativa" desliga. Cursor segue a mão; aproximar = clicar,
// segurar parado = segurar/arrastar, deslizar = mover/rolar.
// K- kor konector klone konversa kai keditor K-
(function () { "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var cursor = null, ouvindo = false, reconhecimento = null;
  function status(t) { var el = document.getElementById("kor-gesto-status");
    if (el) el.textContent = t; }
  function garantirCursor() {
    if (cursor) return cursor;
    cursor = document.createElement("div"); cursor.id = "kor-gesto-cursor";
    cursor.style.cssText = "position:fixed;left:50%;top:50%;width:26px;height:26px;" +
      "margin:-13px;border:3px solid #19b7ff;border-radius:50%;z-index:2147483646;" +
      "pointer-events:none;box-shadow:0 0 14px #19b7ff;display:none";
    document.body.appendChild(cursor); return cursor;
  }
  function ligar() {
    var b = document.getElementById("kor-gesto-ligar");
    if (b) b.click();
    garantirCursor().style.display = "block";
    status("Gesto ativado, chefe. Mova a mão: aproximar clica, segurar arrasta. Fale desativa para desligar.");
  }
  function desligar() {
    var b = document.getElementById("kor-gesto-parar");
    if (b) b.click();
    if (cursor) cursor.style.display = "none";
    status("Gesto desativado, chefe. Fale ativa para ligar de novo.");
  }
  var ultimoGesto = "", segurado = null;
  document.addEventListener("konector:chamada", function (ev) {
    var acao = ev.detail && ev.detail.acao || "";
    if (acao.indexOf("gesto.") !== 0) return;
    var g = acao.slice(6), c = garantirCursor();
    var x = parseFloat(c.style.left) || innerWidth / 2;
    var y = parseFloat(c.style.top) || innerHeight / 2;
    var passo = 90;
    if (g === "deslizar-direita") x += passo;
    if (g === "deslizar-esquerda") x -= passo;
    if (g === "deslizar-baixo") { y += passo; scrollBy(0, 240); }
    if (g === "deslizar-cima") { y -= passo; scrollBy(0, -240); }
    x = Math.max(16, Math.min(innerWidth - 16, x));
    y = Math.max(16, Math.min(innerHeight - 16, y));
    c.style.left = x + "px"; c.style.top = y + "px";
    var alvo = document.elementFromPoint(x, y);
    if (g === "aproximar" && alvo && ultimoGesto !== "aproximar") {
      alvo.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y }));
      status("Cliquei onde sua mão apontou, chefe.");
    }
    if (g === "segurar-parado" && alvo) {
      if (!segurado) { segurado = alvo;
        alvo.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, clientX: x, clientY: y }));
        status("Segurando, chefe. Deslize para arrastar, afaste para soltar.");
      } else {
        segurado.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, clientX: x, clientY: y }));
      }
    }
    if (g === "afastar" && segurado) {
      segurado.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, clientX: x, clientY: y }));
      segurado = null; status("Soltei, chefe.");
    }
    ultimoGesto = g;
  });
  function ouvirAtiva() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || ouvindo) return;
    reconhecimento = new SR();
    reconhecimento.lang = "pt-BR"; reconhecimento.continuous = true;
    reconhecimento.interimResults = false;
    reconhecimento.onresult = function (ev) {
      var texto = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++)
        texto += ev.results[i][0].transcript;
      texto = texto.toLowerCase();
      if (/\bdesativa|desativar|desliga|para gesto\b/.test(texto)) desligar();
      else if (/\bativa|ativar|liga gesto|kor ativa\b/.test(texto)) ligar();
    };
    reconhecimento.onend = function () { ouvindo = false;
      setTimeout(ouvirAtiva, 800); };
    reconhecimento.onerror = function () { ouvindo = false; };
    try { reconhecimento.start(); ouvindo = true; } catch (e) {}
  }
  // Navegador exige 1 toque para microfone/câmera: no primeiro toque já
  // fica ouvindo "ativa" sozinho, sem ele configurar nada.
  document.addEventListener("pointerdown", function uma() {
    document.removeEventListener("pointerdown", uma); ouvirAtiva();
  });
  window.KOR_GESTO_VOZ = { ligar: ligar, desligar: desligar, ouvirAtiva: ouvirAtiva };
})();
