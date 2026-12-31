# K-O.R — camera-movimento (local)

Função única do K-O.R: visão/câmeras/CG. Câmera deste aparelho espelhada
(frontal), trocar frontal/traseira, foto PNG, lanterna quando o aparelho
libera, movimento por diferença de quadros + nível de luz, eventos em
`localStorage`. Quadro de análise 64×48 a ~3×/s: leve, sem rede/modelo.

Limite honesto: não reconhece pessoas/objetos; câmera de casa exige a
ponte `camera-de-casa/` já existente na rede da casa.
- `../index.html` · `visao.js` (lógica pura) · `app.js` · `estilo.css`
