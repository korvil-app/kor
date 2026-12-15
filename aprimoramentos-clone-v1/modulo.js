/* K-O.R — Estúdio visual ao vivo (aprimoramentos-clone-v1)
   Dona do nicho: câmera e imagem vista. Sem código de fala aqui:
   quem fala e escuta é a K-ONVERSA, ligada por eventos korvil:*.
   Código nosso, recriado a partir da ideia de estúdio ao vivo. */
(function (global) {
  'use strict';

  /* ---------- funções puras (testáveis em Node) ---------- */

  // Analisa pixels RGBA (Uint8ClampedArray ou array comum).
  // anterior: pixels do quadro anterior, para medir movimento (opcional).
  function analisarPixels(pixels, largura, altura, anterior) {
    if (!pixels || !largura || !altura) throw new Error('pixels, largura e altura são obrigatórios');
    var total = largura * altura;
    var somaBrilho = 0, somaMovimento = 0, contados = 0;
    var baldes = {}; // cor quantizada -> contagem
    var passo = Math.max(1, Math.floor(total / 4000)); // amostra p/ não travar
    for (var i = 0; i < total; i += passo) {
      var p = i * 4;
      var r = pixels[p], g = pixels[p + 1], b = pixels[p + 2];
      if (r === undefined) break;
      somaBrilho += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      var chave = (r >> 5) + ',' + (g >> 5) + ',' + (b >> 5);
      baldes[chave] = (baldes[chave] || 0) + 1;
      if (anterior && anterior[p] !== undefined) {
        somaMovimento += Math.abs(r - anterior[p]) + Math.abs(g - anterior[p + 1]) + Math.abs(b - anterior[p + 2]);
      }
      contados++;
    }
    if (!contados) throw new Error('nenhum pixel válido');
    var brilho = Math.round((somaBrilho / contados / 255) * 100);
    var cores = Object.keys(baldes)
      .sort(function (a, b2) { return baldes[b2] - baldes[a]; })
      .slice(0, 5)
      .map(function (chave) {
        var partes = chave.split(',').map(Number);
        var rgb = partes.map(function (v) { return v * 32 + 16; });
        return {
          rgb: rgb,
          hex: '#' + rgb.map(function (v) { return v.toString(16).padStart(2, '0'); }).join(''),
          percentual: Math.round((baldes[chave] / contados) * 100)
        };
      });
    var movimento = anterior ? Math.round(Math.min(100, (somaMovimento / contados / 765) * 100 * 4)) : null;
    return { brilho: brilho, coresDominantes: cores, movimento: movimento, amostras: contados };
  }

  function nomeDaCor(rgb) {
    var r = rgb[0], g = rgb[1], b = rgb[2];
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (max < 40) return 'preto';
    if (min > 200) return 'branco';
    if (max - min < 28) return 'cinza';
    if (r === max && g > b + 40) return 'amarelo/laranja';
    if (r === max) return 'vermelho/rosa';
    if (g === max && b > r + 40) return 'verde-azulado';
    if (g === max) return 'verde';
    if (r > g + 40) return 'roxo/violeta';
    return 'azul';
  }

  // Descrição em texto da análise — é isto que a K-ONVERSA fala, se estiver ligada.
  function descreverAnalise(analise, origem) {
    var luz = analise.brilho < 25 ? 'ambiente escuro' : analise.brilho > 70 ? 'ambiente bem iluminado' : 'iluminação média';
    var cores = analise.coresDominantes.slice(0, 3).map(function (c) {
      return nomeDaCor(c.rgb) + ' (' + c.percentual + '%)';
    }).join(', ');
    var mov = analise.movimento === null ? '' :
      analise.movimento < 3 ? ' Quase sem movimento.' :
      analise.movimento < 20 ? ' Movimento leve.' : ' Movimento forte na cena.';
    return 'Captura de ' + (origem || 'câmera') + ': ' + luz + ', brilho ' + analise.brilho +
      '%. Cores que mais aparecem: ' + cores + '.' + mov;
  }

  function emitir(nome, detalhe) {
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent(nome, { detail: detalhe }));
    }
    return { evento: nome, detalhe: detalhe };
  }

  /* ---------- navegador: câmera, tela, captura, anotação ---------- */

  var fluxoAtual = null, quadroAnterior = null;

  function pararFluxo() {
    if (fluxoAtual) fluxoAtual.getTracks().forEach(function (t) { t.stop(); });
    fluxoAtual = null; quadroAnterior = null;
  }

  async function ligarCamera(video) {
    pararFluxo();
    fluxoAtual = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = fluxoAtual;
    await video.play();
    return 'camera';
  }

  async function compartilharTela(video) {
    pararFluxo();
    if (!navigator.mediaDevices.getDisplayMedia) throw new Error('compartilhar tela não é suportado neste navegador');
    fluxoAtual = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    video.srcObject = fluxoAtual;
    await video.play();
    return 'tela';
  }

  // Captura o quadro atual para o canvas e analisa. Emite korvil:video-captura.
  function capturar(video, canvas, origem) {
    if (!video.videoWidth) throw new Error('ligue a câmera ou compartilhe a tela antes de capturar');
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    var dados = ctx.getImageData(0, 0, canvas.width, canvas.height);
    var analise = analisarPixels(dados.data, canvas.width, canvas.height, quadroAnterior);
    quadroAnterior = new Uint8ClampedArray(dados.data);
    var descricao = descreverAnalise(analise, origem);
    emitir('korvil:video-captura', { origem: origem || 'camera', analise: analise, descricao: descricao, quando: Date.now() });
    return { analise: analise, descricao: descricao };
  }

  // Anotação: desenhar/marcar sobre a captura com o dedo ou o mouse.
  function ativarAnotacao(canvas, opcoes) {
    opcoes = opcoes || {};
    var ctx = canvas.getContext('2d');
    var desenhando = false, ultimo = null;
    function posicao(e) {
      var r = canvas.getBoundingClientRect();
      var fonte = e.touches ? e.touches[0] : e;
      return { x: (fonte.clientX - r.left) * (canvas.width / r.width), y: (fonte.clientY - r.top) * (canvas.height / r.height) };
    }
    function comecar(e) { desenhando = true; ultimo = posicao(e); }
    function mover(e) {
      if (!desenhando) return;
      var atual = posicao(e);
      ctx.strokeStyle = opcoes.cor || '#00e5ff';
      ctx.lineWidth = opcoes.espessura || Math.max(3, canvas.width / 160);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ultimo.x, ultimo.y); ctx.lineTo(atual.x, atual.y); ctx.stroke();
      ultimo = atual;
      if (e.cancelable) e.preventDefault();
    }
    function parar() { desenhando = false; }
    canvas.addEventListener('mousedown', comecar);
    canvas.addEventListener('mousemove', mover);
    canvas.addEventListener('mouseup', parar);
    canvas.addEventListener('touchstart', comecar, { passive: true });
    canvas.addEventListener('touchmove', mover, { passive: false });
    canvas.addEventListener('touchend', parar);
    return function desativar() {
      canvas.removeEventListener('mousedown', comecar);
      canvas.removeEventListener('mousemove', mover);
      canvas.removeEventListener('mouseup', parar);
      canvas.removeEventListener('touchstart', comecar);
      canvas.removeEventListener('touchmove', mover);
      canvas.removeEventListener('touchend', parar);
    };
  }

  function marcarPonto(canvas, x, y, rotulo) {
    var ctx = canvas.getContext('2d');
    var raio = Math.max(14, canvas.width / 40);
    ctx.strokeStyle = '#ff2ea6'; ctx.lineWidth = Math.max(3, canvas.width / 200);
    ctx.beginPath(); ctx.arc(x, y, raio, 0, Math.PI * 2); ctx.stroke();
    if (rotulo) {
      ctx.fillStyle = '#ff2ea6';
      ctx.font = 'bold ' + Math.max(16, canvas.width / 32) + 'px sans-serif';
      ctx.fillText(rotulo, x + raio + 6, y);
    }
  }

  // Escuta comandos vindos da K-ONVERSA (ela escuta a pessoa; aqui só obedecemos).
  function escutarComandos(acoes) {
    if (typeof document === 'undefined') return function () {};
    function aoReceber(e) {
      var texto = ((e.detail && (e.detail.comando || e.detail.texto)) || '').toLowerCase();
      if (/captur|foto|tirar/.test(texto) && acoes.capturar) acoes.capturar();
      else if (/tela/.test(texto) && acoes.tela) acoes.tela();
      else if (/c[âa]mera|ligar/.test(texto) && acoes.camera) acoes.camera();
      else if (/parar|desligar/.test(texto) && acoes.parar) acoes.parar();
    }
    document.addEventListener('korvil:voz-comando', aoReceber);
    return function () { document.removeEventListener('korvil:voz-comando', aoReceber); };
  }

  var api = {
    analisarPixels: analisarPixels, nomeDaCor: nomeDaCor, descreverAnalise: descreverAnalise,
    ligarCamera: ligarCamera, compartilharTela: compartilharTela, pararFluxo: pararFluxo,
    capturar: capturar, ativarAnotacao: ativarAnotacao, marcarPonto: marcarPonto,
    escutarComandos: escutarComandos, emitir: emitir
  };
  global.KorEstudio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
