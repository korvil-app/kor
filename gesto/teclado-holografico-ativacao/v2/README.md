# Ativação, sincronização e acompanhamento de tela do Teclado Holográfico — K-O.R

Versão: v2 (2026-12-31) · Marcador: `kor-ativacao-teclado v2 acompanhamento-tela postagem 2026-12-31`
A v1 continua guardada ao lado, sem apagar nem substituir.

Aqui fica **só** o comando de ativação, a sincronização das mãos/câmera/gesto e, novo na v2, o **acompanhamento de tela em tempo real automático ao ativar o teclado, sem mostrar a câmera** por baixo — junto com microfone/alto-falante/telefonezinho, tudo ao mesmo tempo. O teclado em si fica no Sistema K v4 (`korvil-app/sistemak`, `tecnologia/acessibilidade/teclado-holografico/v4/`), o trio de voz na K-ONVERSA e a trava no ARMAGEDOM v2. Partes separadas, funcionando juntas.

Comando completo antiativação acidental e sincronização das duas mãos: iguais à v1 (segurar mão sincronizada ~1s + passagem esquerda→direita abre, direita→esquerda fecha; padrão só no aparelho, foto não enviada).

Honesto: neste arquivo estático o pareamento fica ativo só na sessão; sincronização permanente para sempre entre aparelhos, com reconexão automática, precisa do servidor/sistema KORVIL — ainda NÃO está permanente. Teste no moto g15 + aparelho conectado pendente. Sem segredos nem dados pessoais.
Código próprio; referências abertas estudadas: MediaPipe Hand Landmarker (Apache-2.0), VYRA e Dynago (MIT), PalmPrintAuthentication.
