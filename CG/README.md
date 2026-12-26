# CG — Comando de Gestos (dono: K-O.R)

Central única de gestos/câmera do KORVIL. Não duplicar motor em outro repo; cada página só puxa o carregador leve `CG/cg.js` com `data-pagina` dela e os módulos que ela usa:

```html
<script src="https://korvil-app.github.io/kor/CG/cg.js" data-pagina="nome" data-modulos="mao,rosto,corpo,movimento,voz"></script>
```

Sem `data-modulos` = todos (como antes). Só mão + voz: `data-modulos="mao,voz"`. Desligar ações padrão: `data-acoes="off"`. Desligar voz: `data-voz="off"`.

## Arquivos leves (`CG/modulos/`, carregamento sob demanda)

- `cg.js` — carregador leve (singleton: incluir 2x ou em iframe não duplica botão/prévia/status).
- `modulos/nucleo.js` — estado único, emissão de comandos, liga/desliga, baixa só o pedido.
- `modulos/ui.js` — UM botão CG, UMA prévia pequena, UM status (vendo/ouvindo + último comando), ponteiros.
- `modulos/camera.js` — um stream único reaproveitado, prévia espelhada, resolução adaptativa, erros em pt-BR.
- `modulos/modelos.js` — MediaPipe sob demanda: baixa só o modelo pedido (mão/rosto/corpo), loop com ritmo adaptativo, pausa com aba escondida, falha isolada por modelo.
- `modulos/desempenho.js` — qualidade/ritmo adaptativos (aparelho fraco começa leve), pausa fora da tela.
- `modulos/espelho.js` — espelho sincronizado: landmarks entram com `x=1-x` antes de classificar.
- `modulos/mao.js` — CGM mão, 1 ou 2 mãos. `modulos/rosto.js` — CGF facial. `modulos/corpo.js` — CGC corporal. `modulos/movimento.js` — CGMov movimento.
- `modulos/voz.js` — escuta CV junto com os gestos (comandos da K-ONVERSA: `konversa/vozes/cv/`).
- `modulos/comandos.js` — ações padrão na página (zoom, girar, deslizar, chat, voltar).
- `cg-original-v1.js` — versão antiga completa, preservada (não apagar).

Na abertura da página entram só carregador + núcleo + UI. Câmera, modelos, voz e classificadores só ao ligar o CG, e só os módulos pedidos — modelo não pedido não é baixado nem roda.

- `CGM/` mão, 1 ou 2 mãos — 20 comandos
- `CGF/` facial — 20 comandos
- `CGC/` corporal — 20 comandos
- `CGMov/` movimento — 20 comandos (nome separado para não duplicar CGM=mão)
- CV (voz) é da K-ONVERSA: `konversa/vozes/cv/`; o CG escuta voz ao mesmo tempo que gestos.
- Editar em qualquer lugar: botão CG (clique direito / `KORVIL_CG.editar('CGM Pinça')`), segurar gesto 3s, escolher só nesta página ou para todas.
- Eventos: `korvil-cg` e `korvil-cv` no window.
- Ponteiros/landmarks das mãos: overlay temporário, some sozinho; nada de CG/CV fica fixo atrapalhando a visão. Mostrar de novo: tocar na tela ou falar "mostrar comandos".
- Aumentar/diminuir: 2 mãos fechadas afastando/aproximando. Girar manual: fechar uma mão depois a outra e manter fechadas (soltou, refaz). Girar automático: abrir/fechar 2 mãos 2x, gira devagar 360; apontar e passar rápido acelera e desacelera sozinho.
- Tudo em todos, só usa o configurado para cada página; por voz dá para mudar/tirar/adicionar comando.

## V160 — um arquivo por comando + ativação por voz

- Cada comando tem seu arquivo de funcionamento dentro da pasta do grupo (`CGM/`, `CGMov/`, `CGC/`, `CGF/`): o que faz, como ativa e qual IA executa.
- Colisão resolvida sem confundir sigla: **CGM = gestos de mãos** e **CGMov = gestos de movimento** (as duas ficam, nome claro).
- Falar "K-O.R ativa CG" ativa todos os gestos + voz do K-ONVERSA (CV), K-LONE ouvindo; "K-O.R ativa CGM/CGMov/CGC/CGF" ativa só aquele grupo. No painel/app vale pelo chat e por fala, sem botão novo.
- Combinações: K-O.R visão + K-ONVERSA voz + K-LONE ouvindo ao mesmo tempo, cada um no seu lugar; abrir câmera mostra só a interface do K-O.R.
- Standby honesto: pronto para ativar ao chamar; câmera/microfone só ligam ao ativar, permissão na hora e indicador do Android visível.
- Câmera ativa no celular: pasta `camera-ativa-celular/` neste repositório.
