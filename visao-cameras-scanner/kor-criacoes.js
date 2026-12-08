/* =====================================================================
   KOR — CRIAÇÕES, VISÃO, CÂMERAS E SCANNER
   ---------------------------------------------------------------------
   FONTE (repositório-fonte): korvil-app/kor — K-O.R / Core, o Construtor.
   DESTINO NO REPO (pasta nova): kor/visao-cameras-scanner/kor-criacoes.js
   EXTRAÍDO/ADAPTADO DE: multi-cameras.html (v17) — as telas lado a lado
   (makeTile, attachStream, dropTile, updateCount), as câmeras locais
   (startLocal, openExtraCamera, openSecondLens, trySimpleCamera),
   a sala entre aparelhos (callPeerWithCam — só VÍDEO vai para a sala)
   e o arquivo "Multi Câmeras (1).html" do próprio repo kor.
   FOCO DESTE MÓDULO: VISÃO — o sistema de câmeras + o scanner, que
   analisa em detalhes o que a câmera vê e o que aparece na tela
   (o que é, para que serve, como usar). O KOR é o visual: tudo que é
   visto passa por ele renderizado; o KBD apoia com a lógica e os
   dados do que foi visto, e o K-A.I com o entendimento do que é.
   ---------------------------------------------------------------------
   ÂNCORAS — quem chama este módulo:
     - kbd-logicas.js → KBD.passarParaKOR(logica) — a lógica pronta
       chega aqui e vira criação renderizada.
     - multi-cameras.html (arquivo das câmeras): as telas lado a lado,
       ligar todas as câmeras, a sala entre aparelhos.
     - index.html do kor: painel total do K-O.R (abrir o index do repo
       mostra o KOR inteiro; abrir no projeto final mostra adaptado).
   ÂNCORAS — quem este módulo chama:
     - kai-ideias.js → Kai.entenderOQueVejo(descricao) — o Kai entende
       o que o scanner está vendo.
     - kbd-logicas.js → KBD.guardarAprendizado(registro) — o que foi
       visto e criado fica guardado como aprendizado e dados.
   REGRA: nada aqui apaga ou troca nada que já existe. Este arquivo só
   ADICIONA: tudo que for feito agora já vai aparecendo no arquivo das
   câmeras e já vai sendo colocado dentro de cada repositório, nas
   funções de cada um, criando pastas novas e organizando.
   ===================================================================== */
(function(){
"use strict";

var KOR = {};

/* ---------- renderização lado a lado — adaptado de makeTile() ------ */
KOR.telas = {};   /* chave -> {elemento, video, estado} */

/* Mostra uma câmera (ou criação) numa tela lado a lado, com o selo
   da IA dela. Sem documento na página, só registra a tela. */
KOR.mostrar = function(chave, papel, rotulo){
  if (typeof document === "undefined") {
    KOR.telas[chave] = { papel: papel, rotulo: rotulo || "", estado: "registrada" };
    return KOR.telas[chave];
  }
  var parede = document.getElementById("wall");
  if (!parede) return null;
  var el = document.createElement("div");
  el.className = "tile live";
  var head = document.createElement("div");
  head.className = "tile-head";
  var selo = document.createElement("span");
  selo.className = "badge " + (papel === "extra" ? "dev" : papel);
  selo.textContent = (typeof window !== "undefined" && window.KBD)
    ? window.KBD.nomeDoPapel(papel) : papel;
  var dev = document.createElement("span");
  dev.className = "dev";
  dev.textContent = rotulo || "";
  head.appendChild(selo); head.appendChild(dev);
  var vbox = document.createElement("div");
  vbox.className = "vbox";
  var video = document.createElement("video");
  video.autoplay = true; video.playsInline = true; video.muted = true;
  video.setAttribute("playsinline", "");
  vbox.appendChild(video);
  el.appendChild(head); el.appendChild(vbox);
  parede.appendChild(el);
  KOR.telas[chave] = { elemento: el, video: video, estado: "ao vivo" };
  return KOR.telas[chave];
};

KOR.ligarVideoNaTela = function(chave, stream){
  var t = KOR.telas[chave];
  if (!t || !t.video) return false;
  t.video.srcObject = stream;
  var p = t.video.play();
  if (p && p.catch) p.catch(function(){});
  t.estado = "ao vivo";
  return true;
};

KOR.tirarTela = function(chave){
  var t = KOR.telas[chave];
  if (!t) return;
  if (t.video) t.video.srcObject = null;
  if (t.elemento && t.elemento.parentNode) t.elemento.parentNode.removeChild(t.elemento);
  delete KOR.telas[chave];
};

/* ---------- câmeras — adaptado de startLocal() e companhia --------- */
/* Passos do arquivo das câmeras, organizados aqui:
   1) pedir a câmera do jeito mais simples (com microfone junto, que
      é o pedido que mostra as permissões na hora de abrir);
   2) listar TODAS as câmeras e ligar as que faltam, sem repetir;
   3) no celular, tentar a outra lente (frontal ↔ traseira). */
KOR.cameras = {
  /* Passo 1 — do jeito mais simples primeiro. */
  pedirPrincipal: function(){
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.reject(new Error("sem acesso à câmera neste navegador"));
    }
    return navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .catch(function(){
        return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      });
  },

  /* Passo 2 — lista todas e liga as que faltam, sem repetir. */
  listarTodas: function(){
    return navigator.mediaDevices.enumerateDevices()
      .then(function(devs){
        return devs.filter(function(d){ return d.kind === "videoinput" && d.deviceId; });
      })
      .catch(function(){ return []; });
  },

  ligarUma: function(deviceId, rotulo){
    var tentativas = [
      { video: { deviceId: { exact: deviceId }, width: { ideal: 960 }, height: { ideal: 540 } }, audio: false },
      { video: { deviceId: { ideal: deviceId } }, audio: false }
    ];
    function tentar(i){
      if (i >= tentativas.length) return Promise.reject(new Error("não ligou"));
      return navigator.mediaDevices.getUserMedia(tentativas[i])
        .catch(function(){ return tentar(i + 1); });
    }
    return tentar(0);
  },

  /* Passo 3 — celular: tenta a outra lente. Se o aparelho não deixar
     as duas ao mesmo tempo, falha em silêncio e a atual fica. */
  tentarOutraLente: function(lenteAtual){
    var outra = lenteAtual === "environment" ? "user" : "environment";
    return navigator.mediaDevices.getUserMedia({
      video: { facingMode: { exact: outra }, width: { ideal: 960 }, height: { ideal: 540 } },
      audio: false
    });
  }
};

/* Só VÍDEO vai para a sala entre aparelhos — nunca o microfone.
   Adaptado de callPeerWithCam() do arquivo das câmeras. */
KOR.sala = {
  somenteVideo: function(stream){
    try { return new MediaStream(stream.getVideoTracks()); }
    catch (e) { return stream; }
  }
};

/* ---------- scanner — o que a câmera vê e o que aparece na tela ---- */
/* Captura um quadro do vídeo (foto do momento) para analisar. */
KOR.capturarQuadro = function(videoEl){
  if (!videoEl || !videoEl.videoWidth) return null;
  var canvas = document.createElement("canvas");
  canvas.width = videoEl.videoWidth;
  canvas.height = videoEl.videoHeight;
  var ctx = canvas.getContext("2d");
  ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
  return { imagem: canvas.toDataURL("image/jpeg", 0.8), largura: canvas.width, altura: canvas.height };
};

/* O scanner analisa em detalhes o que a câmera vê e o que aparece na
   tela: o que é, para que serve, como usar — tudo. O KOR captura e
   mostra; o Kai entende o que é; o KBD guarda o que foi visto. */
KOR.scanner = {
  analisarOQueVejo: function(fonte){
    /* fonte: {tipo: "camera"|"tela", rotulo, quadro, descricao} */
    var descricao = {
      oQueE: (fonte && fonte.descricao && fonte.descricao.oQueE) || "",
      paraQueServe: (fonte && fonte.descricao && fonte.descricao.paraQueServe) || "",
      comoUsar: (fonte && fonte.descricao && fonte.descricao.comoUsar) || "",
      fonte: (fonte && fonte.tipo) || "camera",
      rotulo: (fonte && fonte.rotulo) || "",
      quando: new Date().toISOString()
    };
    /* O Kai entende o que é — o entendimento passa por ele. */
    if (typeof window !== "undefined" && window.Kai && window.Kai.entenderOQueVejo) {
      descricao = window.Kai.entenderOQueVejo(descricao) || descricao;
      descricao.fonte = (fonte && fonte.tipo) || "camera";
      descricao.quando = descricao.quando || new Date().toISOString();
    }
    /* O KBD guarda o que foi visto, como aprendizado e dados. */
    if (typeof window !== "undefined" && window.KBD && window.KBD.guardarAprendizado) {
      window.KBD.guardarAprendizado({
        tipo: "scanner",
        tarefa: "Ver " + (descricao.rotulo || descricao.fonte),
        detalhe: descricao.oQueE
      });
    }
    return descricao;
  },

  /* Analisa a tela das páginas que o criador está navegando: pede a
     captura de tela ao navegador (o criador escolhe a janela/aba) e
     devolve o quadro para analisar. */
  analisarTela: function(){
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      return Promise.reject(new Error("este navegador não deixa capturar a tela"));
    }
    return navigator.mediaDevices.getDisplayMedia({ video: true })
      .then(function(stream){
        var track = stream.getVideoTracks()[0];
        return { tipo: "tela", stream: stream, track: track, rotulo: track.label || "tela" };
      });
  },

  /* Analisa uma tela de câmera que já está ligada no arquivo. */
  analisarCameraLigada: function(chave){
    var t = KOR.telas[chave];
    if (!t || !t.video) return null;
    var quadro = KOR.capturarQuadro(t.video);
    return KOR.scanner.analisarOQueVejo({
      tipo: "camera", rotulo: t.rotulo || chave, quadro: quadro
    });
  }
};

/* ---------- criações — a lógica pronta vira coisa renderizada ------ */
/* Recebe a lógica pronta do KBD e cria/renderiza o resultado, mostrando
   o progresso de 0 a 100% onde a tarefa está acontecendo. */
KOR.criarComLogica = function(logica){
  var criacao = {
    id: "criacao-" + Date.now().toString(36),
    tarefa: logica.tarefa || "",
    logicaId: logica.id || null,
    passos: (logica.passos || []).map(function(p){
      return { ordem: p.ordem, acao: p.acao, responsavel: p.responsavel, estado: p.estado || "aguardando" };
    }),
    progresso: 0,
    estado: "criando",
    quando: new Date().toISOString()
  };
  criacao.progresso = criacao.passos.length
    ? Math.round(criacao.passos.filter(function(p){ return p.estado === "pronto"; }).length / criacao.passos.length * 100)
    : 0;
  if (typeof window !== "undefined" && window.KBD && window.KBD.guardarAprendizado) {
    window.KBD.guardarAprendizado({
      tipo: "criacao", tarefa: criacao.tarefa,
      detalhe: "Criação " + criacao.id + " com " + criacao.passos.length + " passos.",
      logicaId: criacao.logicaId
    });
  }
  return criacao;
};

if (typeof window !== "undefined") window.KOR = KOR;
if (typeof module !== "undefined" && module.exports) module.exports = KOR;
})();
