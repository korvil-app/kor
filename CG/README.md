# CG — Comando de Gestos (dono: K-O.R)

Central única de gestos/câmera do KORVIL. Não duplicar motor em outro repo; cada página só chama `CG/cg.js` com `data-pagina` dela e ativa os comandos dela.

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
