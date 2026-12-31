# Ativação e sincronização do Teclado Holográfico — K-O.R

Versão: v1 (2026-12-31) · Marcador: `kor-ativacao-teclado v1 postagem 2026-12-31`

Aqui fica **só** o comando de ativação e a sincronização das mãos/câmera/gesto.
O teclado em si fica no Sistema K (`korvil-app/sistemak`, Tecnologia/Acessibilidade) e a trava de bloqueio no ARMAGEDOM (`korvil-app/armageddon`). Partes separadas, funcionando juntas.

## Comando completo (antiativação acidental)
1. Segurar a mão cerca de 1 segundo diante da câmera — reconhece a mão sincronizada de KORVIL.
2. Passar sobre a lente: **esquerda → direita abre** o teclado seguindo a mão; **direita → esquerda fecha**.
3. Sem comando completo não ativa: só passar, só tampar, bolso ou objeto tampando a câmera não ativam.
4. Mesmo com o celular bloqueado, no programa do aparelho: ativa, conecta no aparelho conhecido por perto e mostra só o teclado. Sinal: só um cantinho azul perto da câmera, sem mãozinha piscando.

## Sincronização (dentro da ferramenta)
- As duas mãos, uma de cada vez: palma aberta diante da câmera, 20–30 cm, boa luz, segurar cerca de 2 segundos, repetir 3x cada mão e treinar a passagem nos dois sentidos.
- O padrão aprendido fica só no aparelho; foto não é enviada nem salva em repositório.
- Passando rápido, o reconhecimento é pelo conjunto (formato, dedos, movimento, velocidade, direção e ritmo) — não lê a digital linha por linha com a mão em movimento.

## Honesto
Nesta página: instruções, captura de sincronização pela câmera do navegador (com permissão) e teste do comando segurar 1s + direção. Reconhecimento instantâneo da mão, câmera com tela bloqueada e economia de energia (câmera dormindo e acordando pelo sensor) são do programa do aparelho — teste no moto g15 pendente.

Código próprio, sem copiar terceiros. Referências abertas estudadas: MediaPipe Hand Landmarker (Apache-2.0), VYRA e Dynago (MIT), PalmPrintAuthentication. Sem segredos nem dados pessoais.
