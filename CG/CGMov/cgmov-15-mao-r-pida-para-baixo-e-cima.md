# CGMov — Mão rápida para baixo e cima

- Grupo: CGMov (gestos de movimento), dentro de CG (comandos de gesto), dono K-O.R.
- Gesto: abaixa e sobe rápido
- O que faz: disparar feixe
- Mãos: 1
- Como ativa: falar "K-O.R ativa CGMov" (só este grupo) ou "K-O.R ativa CG" (todos os gestos + voz do K-ONVERSA, K-LONE ouvindo); no painel/app também pelo chat. Permissão de câmera/microfone só ao ativar, com o indicador do aparelho visível.
- Quem executa: K-O.R vê o gesto pela câmera; K-ONVERSA fala/confirma por voz; K-LONE ouve; a IA dona da ação executa a função dela. Combina com os outros grupos ao mesmo tempo, cada um no seu lugar.
- Fonte: `CG/CGMov/comandos.json` (cgmov-15), motor em `CG/modulos/` (carregador `CG/cg.js`), sem duplicar motor em outro repositório.
- Standby honesto: pronto para ativar ao chamar; câmera/microfone não ficam ligados escondidos.
