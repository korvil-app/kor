# K-O.R — Estúdio visual ao vivo (aprimoramentos-clone-v1)

Pacote local de staging, versão 1. Nada aqui foi postado em repositório.

## De onde veio
Ideia ancorada no **Google AI Studio** (estúdio para testar modelos com transmissão em tempo real), conferida na página oficial registrada em `fontes.json`. Também conferidos o modo de voz com tela/vídeo do ChatGPT e a voz com visão do Grok. Tudo recriado com código nosso: nenhum código fechado, logo ou texto literal copiado.

## O que faz
- Liga a **câmera** ou **compartilha a tela** (quando o navegador permite e a pessoa autoriza).
- **Captura** o quadro para um canvas e **anota** por cima desenhando com dedo/mouse, ou marcando um ponto com rótulo.
- **Analisa localmente**: brilho, cores dominantes e movimento entre capturas — sem mandar imagem para servidor nenhum.
- Gera uma **descrição em texto** da cena e emite o evento `korvil:video-captura`. Se a K-ONVERSA estiver ligada na mesma página, ela fala a descrição.
- **Escuta** o evento `korvil:voz-comando` (emitido pela K-ONVERSA) e obedece: capturar, ligar câmera, compartilhar tela, parar.
- Baixa a captura anotada em PNG.

## Regra do dono
Câmera e imagem vista moram só aqui, no K-O.R. Este pacote **não tem código de fala**: quem escuta e fala é a K-ONVERSA, no pacote dela. Edição final de imagem/vídeo continua sendo do K-EDITOR.

## Limites honestos
- A análise é de pixels (brilho, cor, movimento). Não reconhece objetos nem pessoas: reconhecer de verdade pede um modelo de visão conectado, com conta/chave da própria pessoa.
- Câmera e tela exigem permissão do navegador e página em contexto seguro (https ou localhost/arquivo local, conforme o navegador).
- Movimento é medido entre uma captura e outra, não quadro a quadro contínuo.

## Arquivos
- `index.html` — demo dark neon funcionando.
- `modulo.js` — código real; funções puras exportáveis para teste em Node.
- `fontes.json` — fontes oficiais conferidas.
- `interligacao.json` — as 16 IAs, donas por nicho, eventos e evolução compartilhada.
