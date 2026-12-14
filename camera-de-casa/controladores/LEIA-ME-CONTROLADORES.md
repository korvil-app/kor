# Controladores — ENTRADA e VARANDA

Controle das câmeras pelo protocolo nativo delas (DVRIP/Sofia, porta
34567), o mesmo que o app original usa, mas **local**: sem nuvem, sem
conta deslogando e sem depender do Tris Home.

## Como usar

1. Primeiro conecte as câmeras com `../RENOVAR-CAMERAS.bat` (uma vez).
2. Clique em **`CONTROLADORES.bat`** no notebook-ponte.
3. Abre `http://127.0.0.1:1985/` — no celular, no mesmo Wi-Fi, troque
   `127.0.0.1` pelo IP do notebook.

## O que funciona de verdade

Depende do que o modelo/firmware tem. O botão **“O que esta câmera
tem”** pergunta direto para a câmera (`SystemFunction`) e mostra as
capacidades reais dela — nada de botão de enfeite.

- **Movimento PTZ**: 8 direções segurando o botão, zoom, foco, íris e
  presets (salvar / ir / apagar), se a câmera tiver motor.
- **Vídeo e som ao vivo**: pelo go2rtc, qualidade alta e leve.
- **Falar pela câmera**: microfone do vídeo WebRTC, se o modelo tiver
  alto-falante e o canal de voz responder.
- **Luz branca, infravermelho e modo dia/noite**: pelas seções de
  configuração originais (`Camera.Param`, `Camera.ParamEx`,
  `Camera.WhiteLight`), se o modelo tiver essas luzes.
- **Imagem**: brilho, contraste, saturação, nitidez, espelhar/virar
  (`AVEnc.VideoColor`, `Camera.Param`).
- **Detecção**: movimento, humano, rastreio e sensibilidade
  (`Detect`, `Alarm.MotionDetect`), se o firmware expuser.
- **Áudio**: volumes de microfone/alto-falante e avisos de voz, nas
  seções de configuração que a câmera responder.
- **Foto** salva em `../fotos/` e **gravação local** em
  `../gravacoes/` (precisa do ffmpeg no notebook).
- **Reiniciar a câmera** sem subir até ela e sem reset de fábrica.
- **Backup antes de alterar**: toda gravação de configuração salva um
  `backup-config-*.json` local antes, para desfazer se precisar.

## O que não dá para prometer

- Funções só da nuvem do app original: armazenamento em nuvem pago,
  compartilhamento por conta, notificações push do servidor deles e
  atualização de firmware pela nuvem. Localmente, a gravação e os
  alertas são nossos, no notebook.
- Se o firmware for dos novos, com DVRIP criptografado, o controle
  pode recusar o login local; aí o vídeo pode funcionar e o controle
  não. O teste real é o botão “O que esta câmera tem”.
- Sem motor, sem luz branca ou sem alto-falante no hardware, nenhum
  programa cria a função.

## Melhor que o app original

- Não desloga, não depende de internet nem de conta.
- As duas câmeras juntas, com nomes ENTRADA/VARANDA e posições salvas.
- Gravação e fotos no seu notebook, sem mensalidade de nuvem.
- Conexão salva para sempre, com renovação automática se o IP mudar.
- Backup de configuração antes de cada alteração.
- Base pronta para alertas nossos, automações do KORVIL e acesso
  remoto seguro por VPN, sem abrir portas do roteador.
