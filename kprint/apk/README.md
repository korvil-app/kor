# ⚡ K-PRINT Android — bolha de print e gravação

Parte nativa do K-PRINT para celular: bolha flutuante sobre qualquer app,
em primeiro ou segundo plano, gravando todo o uso enquanto estiver ativado.
É o complemento da versão web (no PC a web captura tela/janela/aba; no
Chrome do celular nenhuma página pode capturar outros apps).

## Baixar o APK pronto (sem compilar)

**https://github.com/korvil-app/kor/releases/download/kprint-apk/K-PRINT.apk**

O robô do GitHub (`.github/workflows/kprint-apk.yml`, na raiz do repo kor)
compila este projeto sozinho a cada mudança nesta pasta e publica o APK
nesse endereço fixo. Baixe, permita instalar de fontes desconhecidas se o
celular pedir, e instale. Se uma versão nova não instalar por cima da
antiga, desinstale a antiga primeiro (assinatura de teste do Android).

## Como usar (depois de instalar)

1. Abra o K-PRINT e toque em **1) Permitir bolha sobre os apps**.
2. Toque em **2) ATIVAR K-PRINT** e aprove a captura de tela do Android.
3. A bolha ⚡ aparece sobre qualquer app:
   - **Toque** = print da tela inteira → `Imagens/K-PRINT`
   - **Segure** = começar a gravar vídeo (bolha fica vermelha ⏺);
     segure de novo = parar → `Filmes/K-PRINT`
   - **Arraste** = mudar a bolha de lugar (ela se esconde no print)
4. Parar tudo: notificação do K-PRINT → **Parar tudo**, ou no app.
   A notificação também tem botões Print / Gravar / Parar vídeo.

Opção no app: gravar a voz junto (microfone) no vídeo.

## Verdades e limites do Android

- O Android pede sua permissão **a cada ativação** e mostra aviso de
  gravação. Nenhum app pode capturar escondido ou sem permissão.
- App de banco/protegido (FLAG_SECURE) pode sair **preto** no print/vídeo.
- Se girar o celular (retrato ↔ paisagem) durante o uso, desative e ative
  de novo para o tamanho acompanhar a tela.
- Print durante a gravação de vídeo não sai nesta versão: pare o vídeo,
  tire o print, grave de novo.
- Som interno dos outros apps não é gravado (o Android só libera isso em
  casos específicos); a voz do microfone entra se você marcar a opção.

## Como compilar e instalar (Android Studio)

Este é o **código-fonte completo**. A compilação oficial é feita pelo robô
do GitHub Actions do repo kor (link de download acima). Para compilar você
mesmo no PC:

1. Instale o **Android Studio** no PC.
2. **File → Open** e escolha esta pasta `apk`.
3. Espere o Gradle sincronizar (baixa Android Gradle Plugin 8.5.2,
   Kotlin 2.0.20 e AndroidX Core; precisa de internet na 1ª vez).
4. Ligue o celular por USB com depuração USB, ou use **Build → Build APK**
   e instale o APK gerado (`app/build/outputs/apk/debug/`).
5. Android 10 ou mais novo (minSdk 29).

Estrutura: `MainActivity.kt` (tela e permissões) +
`CaptureService.kt` (serviço em primeiro plano MediaProjection, bolha,
print via ImageReader, vídeo via MediaRecorder, salvar na galeria).
