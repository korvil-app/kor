/* K-O.R — só vídeo/câmera. Nenhum código de voz aqui: voz é da K-ONVERSA, no repo konversa.
   Função combinada voz+vídeo: este arquivo conversa com o voz.js por eventos. */
(function () {
  'use strict';
  var stream = null, videoEl = null, quadroAnterior = null;
  function emitir(nome, detalhe) { window.dispatchEvent(new CustomEvent(nome, { detail: detalhe })); }
  function ligarCamera(elemento, opcoes) {
    opcoes = opcoes || {};
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      emitir('korvil:video-estado', { ligada: false, erro: 'Este navegador não dá acesso à câmera aqui.' }); return Promise.resolve(false);
    }
    videoEl = elemento || document.createElement('video');
    videoEl.playsInline = true; videoEl.muted = true;
    return navigator.mediaDevices.getUserMedia({ video: opcoes.video || { facingMode: opcoes.frontal === false ? 'environment' : 'user' }, audio: false })
      .then(function (s) { stream = s; videoEl.srcObject = s; return videoEl.play(); })
      .then(function () { emitir('korvil:video-estado', { ligada: true }); return true; })
      .catch(function (e) { emitir('korvil:video-estado', { ligada: false, erro: String(e && e.message || e) }); return false; });
  }
  function desligar() {
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null; quadroAnterior = null;
    if (videoEl) videoEl.srcObject = null;
    emitir('korvil:video-estado', { ligada: false });
  }
  function capturarFoto() {
    if (!videoEl || !videoEl.videoWidth) return null;
    var c = document.createElement('canvas');
    c.width = videoEl.videoWidth; c.height = videoEl.videoHeight;
    c.getContext('2d').drawImage(videoEl, 0, 0);
    return c.toDataURL('image/jpeg', 0.85);
  }
  function analisar() {
    if (!videoEl || !videoEl.videoWidth) return null;
    var w = 64, h = Math.max(1, Math.round(64 * videoEl.videoHeight / videoEl.videoWidth));
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var ctx = c.getContext('2d'); ctx.drawImage(videoEl, 0, 0, w, h);
    var dados = ctx.getImageData(0, 0, w, h).data;
    var somaBrilho = 0, baldes = {}, movimento = 0, n = w * h;
    for (var i = 0; i < dados.length; i += 4) {
      var r = dados[i], g = dados[i + 1], b = dados[i + 2];
      var brilho = 0.2126 * r + 0.7152 * g + 0.0722 * b; somaBrilho += brilho;
      var chave = [r, g, b].map(function (v) { return Math.round(v / 64) * 64; }).join(',');
      baldes[chave] = (baldes[chave] || 0) + 1;
      if (quadroAnterior) movimento += Math.abs(brilho - quadroAnterior[i / 4]);
    }
    var brilhos = new Float32Array(n);
    for (var j = 0; j < dados.length; j += 4) brilhos[j / 4] = 0.2126 * dados[j] + 0.7152 * dados[j + 1] + 0.0722 * dados[j + 2];
    var tinhaAnterior = !!quadroAnterior; quadroAnterior = brilhos;
    var cores = Object.keys(baldes).sort(function (a, b) { return baldes[b] - baldes[a]; }).slice(0, 3)
      .map(function (k) { return { rgb: k.split(',').map(Number), percentual: Math.round(1000 * baldes[k] / n) / 10 }; });
    var brilhoMedio = Math.round(somaBrilho / n);
    var movimentoMedio = tinhaAnterior ? Math.round(10 * movimento / n) / 10 : 0;
    var luz = brilhoMedio < 60 ? 'escuro' : (brilhoMedio > 180 ? 'bem claro' : 'claridade média');
    var mexendo = movimentoMedio > 8 ? 'com movimento na frente da câmera' : 'sem movimento forte';
    return {
      brilhoMedio: brilhoMedio, coresDominantes: cores, movimentoMedio: movimentoMedio,
      descricao: 'Estou vendo um ambiente ' + luz + ', ' + mexendo + '. Cor dominante aproximada: rgb(' + cores[0].rgb.join(', ') + ').'
    };
  }
  function capturarEDescrever() {
    var analise = analisar(); if (!analise) return null;
    var resultado = { descricao: analise.descricao, foto: capturarFoto(), analise: analise };
    emitir('korvil:video-captura', resultado); return resultado;
  }
  /* Combinação com a K-ONVERSA: escuta comandos de voz e executa a parte de vídeo.
     O código de voz continua só no repo konversa; aqui só chega o evento. */
  function conectarVoz(KONVERSA_VOZ) {
    window.addEventListener('korvil:voz-comando', function (e) {
      var comando = e.detail && e.detail.comando;
      if (comando === 'capturar' || comando === 'descrever') capturarEDescrever();
      else if (comando === 'desligar-video') desligar();
      else if (comando === 'ligar-video' && videoEl) ligarCamera(videoEl);
    });
    if (KONVERSA_VOZ && typeof KONVERSA_VOZ.conectarVideo === 'function' && !conectarVoz._ligado) {
      conectarVoz._ligado = true; KONVERSA_VOZ.conectarVideo(window.KOR_VIDEO);
    }
    return true;
  }
  window.KOR_VIDEO = {
    ligarCamera: ligarCamera, desligar: desligar, capturarFoto: capturarFoto,
    analisar: analisar, capturarEDescrever: capturarEDescrever, conectarVoz: conectarVoz,
    estado: function () { return { ligada: !!stream }; },
    dono: 'K-O.R', repo: 'kor'
  };
})();
