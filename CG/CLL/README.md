# CLL — Comando de Leitura Labial (K-O.R)

Comando da boca dentro do CG (Comando de Gesto) do KOR.
Olhos ficam na CGF (`CG/CGF/comando-dos-olhos/`); boca/leitura labial
fica aqui no CLL, separado só para conhecimento e organização.

- `index.html` — função de leitura labial: a câmera frontal lê o movimento
  da boca (MediaPipe FaceMesh), treina frases curtas mexendo a boca sem voz
  e digita no chat a frase reconhecida, com confiança e opções de correção.
- Origem: Teste Leitura Labial criado na conversa do WhatsApp (2026-12-29).
- Precisão alta só nas frases treinadas; fala livre ainda erra.
- A parte de transformar o texto em voz NÃO fica aqui: é da K-ONVERSA,
  em `korvil-app/konversa` → `funcoes/leitura-labial-voz/`, que recebe o
  texto reconhecido e fala.
