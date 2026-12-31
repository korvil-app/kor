'use strict';
(function () {
  var V = KOR_VISAO, $ = function (id) { return document.getElementById(id); };
  var stream = null, anterior = null, ultimoEvento = 0, frente = true;
  var canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 48;
  var ctx = canvas.getContext('2d', { willReadFrequently: true });
  function aviso(t, e) { $('aviso').textContent = t; $('aviso').className = e ? 'erro' : 'ok'; }
  function desenharEventos() {
    var ev = V.carregarEventos(localStorage).slice().reverse().slice(0, 15);
    $('eventos').innerHTML = ev.length ? ev.map(function (e) {
      return '<div class="item"><b>movimento</b> ' + Math.round(e.intensidade * 100) +
        '% da imagem <span class="mut">' + new Date(e.quando).toLocaleString('pt-BR') +
        ' · luz: ' + e.luz + '</span></div>';
    }).join('') : '<p class="mut">Sem eventos registrados neste aparelho.</p>';
  }
  function analisar() {
    if (!stream) return;
    var video = $('video');
    if (video.readyState >= 2) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      var atual = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      var brilho = V.brilhoMedio(atual), luz = V.nivelLuz(brilho);
      $('luz').textContent = 'Luz: ' + luz + ' (' + Math.round(brilho) + '/255)';
      if (anterior) {
        var mov = V.diferencaMovimento(anterior, atual);
        $('movimento').textContent = 'Movimento: ' + Math.round(mov * 100) + '%';
        $('barra').style.width = Math.min(100, mov * 400) + '%';
        var sensibilidade = Number($('sensibilidade').value) / 1000; /* 0,2%..5% */
        if (mov >= sensibilidade && Date.now() - ultimoEvento > 5000) {
          ultimoEvento = Date.now();
          V.registrarEvento(localStorage, { quando: new Date().toISOString(), intensidade: mov, luz: luz });
          desenharEventos(); aviso('Movimento registrado neste aparelho.');
          if ($('apitar').checked && 'speechSynthesis' in window) {
            var u = new SpeechSynthesisUtterance('movimento detectado'); u.lang = 'pt-BR';
            speechSynthesis.speak(u);
          }
        }
      }
      anterior = new Uint8ClampedArray(atual);
    }
    setTimeout(analisar, 350); /* leve: quadro pequeno, ~3x/s */
  }
  function parar() {
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null; anterior = null; $('video').srcObject = null;
    aviso('Câmera desligada.');
  }
  function ligar() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
      return aviso('Este navegador não libera câmera aqui (precisa HTTPS ou arquivo local permitido).', true);
    parar();
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: frente ? 'user' : 'environment' }, audio: false
    }).then(function (s) {
      stream = s; $('video').srcObject = s;
      $('video').style.transform = frente ? 'scaleX(-1)' : 'none'; /* espelhada na frontal */
      aviso('Câmera ligada neste aparelho. Nada é enviado.');
      analisar();
    }).catch(function (e) { aviso('Câmera não ligou: ' + e.name + ' — permissão negada ou sem câmera.', true); });
  }
  $('ligar').onclick = ligar;
  $('parar').onclick = parar;
  $('trocar').onclick = function () { frente = !frente; if (stream) ligar();
    else aviso('Próxima câmera: ' + (frente ? 'frontal (espelhada)' : 'traseira')); };
  $('espelho').onchange = function () {
    $('video').style.transform = $('espelho').checked ? 'scaleX(-1)' : 'none';
  };
  $('foto').onclick = function () {
    if (!stream) return aviso('Ligue a câmera primeiro.', true);
    var v = $('video'), c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    var x = c.getContext('2d');
    if ($('espelho').checked) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(v, 0, 0);
    var a = document.createElement('a'); a.href = c.toDataURL('image/png');
    a.download = 'kor-foto.png'; a.click();
  };
  $('lanterna').onclick = function () {
    if (!stream) return aviso('Ligue a câmera primeiro.', true);
    var track = stream.getVideoTracks()[0];
    var cap = track.getCapabilities ? track.getCapabilities() : {};
    if (!cap.torch) return aviso('Este aparelho/navegador não libera lanterna aqui.', true);
    var atual = track.getSettings().torch;
    track.applyConstraints({ advanced: [{ torch: !atual }] })
      .then(function () { aviso('Lanterna ' + (!atual ? 'ligada' : 'desligada') + '.'); })
      .catch(function () { aviso('Lanterna não respondeu neste aparelho.', true); });
  };
  $('limpar-eventos').onclick = function () {
    if (confirm('Apagar os eventos deste aparelho?')) { localStorage.removeItem(V.CHAVE); desenharEventos(); }
  };
  desenharEventos();
})();
