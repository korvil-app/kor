// UI única do CG (K-O.R): UM botão, UMA prévia pequena, UM status limpo
// (vendo/ouvindo + último comando) e um overlay de ponteiros. Singleton
// garantido: montar de novo só remove duplicados, nunca cria o segundo.
(function(){'use strict';var R=window.__korvilCGreg;if(!R||R.mod.ui)return;
var S=R.S,mostrarTimer=null;
function dedupe(id){var els=document.querySelectorAll('#'+id),i;
 for(i=1;i<els.length;i++)if(els[i].remove)els[i].remove();
 return els[0]||null;}
function limparDuplicados(){['korvil-cg-btn','korvil-cg-status',
 'korvil-cg-previa','korvil-cg-ponteiros'].forEach(dedupe);}
function linhaBase(){var voz;
 if(S.vozEstado==='ouvindo'||S.vozEstado==='reiniciando')voz='🎙 ouvindo';
 else if(S.vozEstado==='indisponivel')voz='🎙 voz indisponível neste navegador';
 else if(S.vozEstado==='negado')voz='🎙 microfone bloqueado';
 else if(S.vozEstado==='sem-microfone')voz='🎙 sem microfone';
 else voz='🎙 voz desligada';
 if(!S.cgAtivo&&S.vozDesejada)return voz;
 var olho=S.ligando?'👁 ligando câmera…':
  (S.vendo?(S.gestosAtivos?'👁 vendo':'👁 vendo (sem gestos)'):'👁 sem câmera');
 var fora=Object.keys(S.modelosDesligados)
  .filter(function(k){return S.modelosDesligados[k];})
  .map(function(k){return R.ROTULO[k];});
 return olho+' · '+voz+
  (fora.length?' · ⚠ modelo de '+fora.join(', ')+' desligado':'');}
function atualizarBotao(){var b=document.getElementById('korvil-cg-btn');
 if(!b)return;
 b.textContent=S.ligando?'✋ CG: ligando…':(S.cgAtivo?'✋ CG: ligado':'✋ CG');
 b.title=S.cgAtivo?'Toque para desligar câmera, microfone e gestos':
  'Toque para ligar câmera, microfone e gestos';
 if(S.cgAtivo)b.style.opacity='1';}
function atualizarStatus(){var st=document.getElementById('korvil-cg-status');
 atualizarBotao();if(!st)return;
 if(S.cgAtivo||S.vozDesejada){
  st.textContent=linhaBase()+(S.ultimoTexto?'\n'+S.ultimoTexto:'');
  st.style.opacity='1';clearTimeout(mostrarTimer);}
 else{st.textContent=S.ultimoTexto||'';
  if(!S.ultimoTexto)st.style.opacity='0';}}
function mostrar(t){S.ultimoTexto=t;atualizarStatus();
 var st=document.getElementById('korvil-cg-status');if(!st)return;
 st.style.opacity='1';clearTimeout(mostrarTimer);
 if(!S.cgAtivo&&!S.vozDesejada)
  mostrarTimer=setTimeout(function(){st.style.opacity='0';},6000);}
function revelar(){var b=document.getElementById('korvil-cg-btn');if(!b)return;
 b.style.opacity='1';clearTimeout(b._t);
 if(!S.cgAtivo)b._t=setTimeout(function(){b.style.opacity='0.15';},4000);}
function previa(){var v=dedupe('korvil-cg-previa');
 if(!v){v=document.createElement('video');v.id='korvil-cg-previa';
  v.setAttribute('data-korvil-cg-previa','1');
  v.playsInline=true;v.muted=true;
  v.style.cssText='position:fixed;left:10px;bottom:10px;width:150px;'+
   'border-radius:12px;z-index:99997;border:1px solid #22d3ee;'+
   'transform:scaleX(-1);display:none;background:#000';
  document.body.appendChild(v);}
 return v;}
function ponteiros(maos){var cv=document.getElementById('korvil-cg-ponteiros');
 if(!cv)return;var ctx=cv.getContext('2d');
 if(cv.width!==innerWidth)cv.width=innerWidth;
 if(cv.height!==innerHeight)cv.height=innerHeight;
 ctx.clearRect(0,0,cv.width,cv.height);cv.style.opacity='1';
 clearTimeout(cv._t);
 cv._t=setTimeout(function(){cv.style.opacity='0';},2500);
 // Landmarks já espelhados: desenha direto, sem inverter de novo.
 (maos||[]).forEach(function(lm){ctx.strokeStyle='#22d3ee';
  ctx.fillStyle='#e879f9';
  lm.forEach(function(pt){ctx.beginPath();
   ctx.arc(pt.x*cv.width,pt.y*cv.height,4,0,7);ctx.fill();});});}
function montar(){limparDuplicados();
 if(!document.getElementById('korvil-cg-btn')){
  var b=document.createElement('button');b.id='korvil-cg-btn';
  b.textContent='✋ CG';
  b.style.cssText='position:fixed;right:14px;bottom:84px;z-index:99999;'+
   'background:#120a2a;color:#fff;border:1px solid #22d3ee;'+
   'border-radius:999px;padding:9px 13px;cursor:pointer;'+
   'font:600 13px system-ui';
  b.onclick=function(){R.alternar();};
  b.oncontextmenu=function(ev){ev.preventDefault();
   var c=prompt('Editar comando (CGM/CGF/CGC/CGMov/CV + nome). '+
    'Depois segure o gesto/fale por 3s:');
   if(c){S.editando=c;mostrar('Segure o gesto 3s para salvar: '+c);}};
  document.body.appendChild(b);}
 if(!document.getElementById('korvil-cg-status')){
  var st=document.createElement('div');st.id='korvil-cg-status';
  st.style.cssText='position:fixed;right:14px;bottom:128px;'+
   'text-align:right;z-index:99999;color:#a5f3fc;'+
   'background:rgba(10,6,32,.82);border:1px solid rgba(34,211,238,.45);'+
   'border-radius:10px;padding:6px 9px;font:12px/1.45 system-ui;'+
   'text-shadow:0 1px 4px #000;max-width:260px;white-space:pre-line;'+
   'pointer-events:none;opacity:0';
  document.body.appendChild(st);}
 if(!document.getElementById('korvil-cg-ponteiros')){
  var cv=document.createElement('canvas');cv.id='korvil-cg-ponteiros';
  cv.style.cssText='position:fixed;inset:0;z-index:99996;'+
   'pointer-events:none;opacity:0;transition:opacity .6s';
  document.body.appendChild(cv);}
 previa();limparDuplicados();
 atualizarStatus();revelar();
 if(!R._uiOuvindo){R._uiOuvindo=true;
  addEventListener('pointerdown',revelar);
  addEventListener('mousemove',revelar);}}
R.mod.ui={montar:montar,mostrar:mostrar,revelar:revelar,previa:previa,
 ponteiros:ponteiros,atualizarStatus:atualizarStatus,
 limparDuplicados:limparDuplicados,
 limparPonteiros:function(){var cv=document.getElementById('korvil-cg-ponteiros');
  if(cv){try{cv.getContext('2d').clearRect(0,0,cv.width,cv.height);}catch(e){}
   cv.style.opacity='0';}}};
if(document.body)montar();
else document.addEventListener('DOMContentLoaded',montar);
})();
