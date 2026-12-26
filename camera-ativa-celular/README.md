# Câmera ativa no celular — K-O.R

Funcionamento da câmera do K-O.R dentro do aplicativo KORVIL (sem aplicativo separado), V160:

- Abrir o K-O.R, o botão de câmera dele no menu de cima, o atalho "Câmera do K-O.R" ou qualquer comando que ative câmera mostra exatamente a interface da câmera do K-O.R (borda, ícone, botões e funções dele), usando a câmera nativa do aparelho (Camera2, `KorCameraActivity` no repo korvil-app).
- Frente/trás, foto e vídeo salvando no aparelho, detecção de rosto quando o aparelho oferece.
- Aparece como opção de câmera padrão onde o Android permite (`IMAGE_CAPTURE`, `IMAGE_CAPTURE_SECURE`, `VIDEO_CAPTURE`, `STILL_IMAGE_CAMERA`). Limite honesto: quem escolhe o padrão é o dono nas configurações do Android; nenhum aplicativo troca sozinho.
- Mesmo sem gravar/tirar foto e sem ativar comando, com a câmera ativa ele já vê em tempo real e dá para falar/escrever com ele.
- Combinações: K-O.R visão + K-ONVERSA voz + K-LONE ouvindo ao mesmo tempo, cada um aparecendo no seu lugar; só o K-O.R aparece quando abre a câmera.
- Standby honesto: câmera/microfone prontos para ativar ao chamar, sem atrapalhar o uso; permissão só ao ativar e os indicadores de câmera/microfone do Android ficam visíveis (não podem ser escondidos).
- Gestos: pasta `CG/` deste repositório (CGM mãos, CGMov movimento, CGC corporal, CGF facial, CV voz da K-ONVERSA).
