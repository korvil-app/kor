# visao — kor (v2 frente1, offline principal)

Base de codigo aberto: MediaPipe Tasks Vision (Google, Apache-2.0). Credito/licenca em `CREDITOS-E-LICENCAS.md`; biblioteca nao copiada.

## Executa offline agora (sem internet, sem API)
analise de pixels local (brilho, cor dominante) e deteccao de movimento entre quadros — sem modelo, sem API.

## O que exige download/internet/modelo
Landmarks/objetos: download da biblioteca MediaPipe (CDN) + arquivo de modelo .task na 1a vez (internet; tamanho conforme a tarefa, de MBs a dezenas de MB) e permissao de camera. Depois cache. Sem download, so pixels/movimento executam.

## Testar de verdade
- Terminal nesta pasta: `node teste-offline.mjs` (sai 0 = passou).
- Navegador: servir a pasta (`python3 -m http.server`) e abrir `index.html`; botao offline nao usa internet. Modulo JS nao abre direito por `file://` em todo navegador.

API externa, se um dia entrar, so agrega por cima — o principal e este offline. Nenhuma chave/segredo neste pacote.
