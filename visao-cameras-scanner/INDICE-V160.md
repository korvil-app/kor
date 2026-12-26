# Visão, câmeras e scanner do K-O.R — índice V160

Tudo de câmera/scanner/visão fica no repositório do K-O.R, sem duplicar motor:

- `CG/` — comandos de gesto (CGM mãos, CGMov movimento, CGC corporal, CGF facial; CV voz é da K-ONVERSA), um arquivo de funcionamento por comando em cada pasta.
- `camera-ativa-celular/` — funcionamento da câmera ativa no celular dentro do app KORVIL.
- `camera/`, `olhos/` (camera.js, gesto-maos.js, scanner.js, olho-visao.js), `scanner/`, `visao/`, `gesto/`, `sistema/visao-kor/`, `camera-de-casa/` — módulos já existentes neste repositório.
- No app KORVIL (repo korvil-app): `KorCameraActivity` (interface do K-O.R), `GestosKai` (grupos CG), `CameraSempre` (standby honesto) e o painel com reconhecimento dos comandos CG no chat/voz.
