# CGM — Girar manual mãos fechadas

- Grupo: CGM (gestos de mãos (1 ou 2 mãos)), dentro de CG (comandos de gesto), dono K-O.R.
- Gesto: fechar uma mão, depois a outra, manter fechadas
- O que faz: girar objeto/tela enquanto fechadas; soltar exige refazer
- Mãos: 2
- Como ativa: falar "K-O.R ativa CGM" (só este grupo) ou "K-O.R ativa CG" (todos os gestos + voz do K-ONVERSA, K-LONE ouvindo); no painel/app também pelo chat. Permissão de câmera/microfone só ao ativar, com o indicador do aparelho visível.
- Quem executa: K-O.R vê o gesto pela câmera; K-ONVERSA fala/confirma por voz; K-LONE ouve; a IA dona da ação executa a função dela. Combina com os outros grupos ao mesmo tempo, cada um no seu lugar.
- Fonte: `CG/CGM/comandos.json` (cgm-extra-03), motor em `CG/modulos/` (carregador `CG/cg.js`), sem duplicar motor em outro repositório.
- Standby honesto: pronto para ativar ao chamar; câmera/microfone não ficam ligados escondidos.
