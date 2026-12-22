# ⚡ K-PRINT — Captura KORVIL

Ferramenta de print e gravação de tela do KORVIL, recriada personalizada a
partir da Ferramenta de Captura do Windows 11.
Donos: **K-O.R** (captura/visual) + **K-EDITOR** (imagem/vídeo).
Não é IA nova.

## Abrir e instalar como app

- **Abrir:** https://korvil-app.github.io/kor/kprint/
- **Instalar:** abra o link e toque em **📲 Instalar app** dentro da página
  (PC e celular). Instalado, ele abre como app próprio, com atalhos de
  Print, Gravar, Texto e Cor, e funciona offline para abrir e editar.

Arquivos desta pasta: `index.html` (o app), `manifest.json`, `sw.js`
(service worker/offline) e `icon.svg` — o mesmo conjunto dos apps das IAs.

## Registrar a tela nativa em cada aparelho

| Aparelho | Como registra |
|---|---|
| **PC** (navegador ou app instalado) | Escolha oficial do sistema: tela inteira, janela ou aba. Continua gravando ao trocar de programa enquanto o app/aba estiver aberto. |
| **Celular Android** | **APK** da pasta [`apk/`](apk/): bolha ⚡ sobre qualquer app, toque = print, segurar = gravar/parar todo o uso em 1º/2º plano. |
| **iPhone/iPad** | Gravador nativo do sistema para a tela; esta página edita, lê texto e pega cor. |

Nenhum aparelho permite capturar escondido ou sem sua permissão:
o sistema sempre pede aprovação e mostra aviso de gravação.

## APK Android real

- **Baixar o APK compilado:**
  https://github.com/korvil-app/kor/releases/download/kprint-apk/K-PRINT.apk
- O robô do GitHub (`.github/workflows/kprint-apk.yml`) compila o APK
  sozinho a cada mudança em `kprint/apk/` e publica nesse endereço fixo.
  Execuções: https://github.com/korvil-app/kor/actions
- Código-fonte completo do Android em [`apk/`](apk/), com o passo a passo.
- Se uma versão nova não instalar por cima da antiga, desinstale a antiga
  e instale a nova (assinatura de teste do Android).
