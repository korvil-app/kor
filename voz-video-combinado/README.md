# K-O.R — Voz com vídeo combinado (só vídeo)

- `video.js`: só código de vídeo do K-O.R (`window.KOR_VIDEO`): ligar/desligar câmera, capturar foto, analisar brilho/cores dominantes/movimento e evento `korvil:video-captura` com `{descricao, foto, analise}`. Escuta `korvil:voz-comando` (capturar, descrever, ligar/desligar vídeo).
- `index.html`: demo combinada. Carrega `video.js` local e o `voz.js` do repo konversa (`https://korvil-app.github.io/konversa/voz-video-combinado/voz.js`). Se a voz não carregar, o vídeo funciona sozinho e avisa.
- `interligacao.json`: as 16 IAs, donas, protocolo de eventos e regra de evolução compartilhada.

Regra do dono: cada coisa no repo da IA dona, mesmo combinada. Nenhum código de voz neste pacote — voz é da K-ONVERSA. Pronúncia falada sem dizer ponto/traço. Baixar/copiar na demo.
