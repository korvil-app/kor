# Câmera de Casa — Monitoramento KORVIL (ENTRADA + VARANDA)

Suas duas câmeras, mesmo modelo, já nomeadas: **ENTRADA** (porta) e **VARANDA**.
O notebook é a ponte, a conexão fica **salva para sempre** nele e a ponte
religa sozinha se cair e toda vez que o notebook ligar.

## Uma offline e outra não aparece: modo renovar

Clique em **`RENOVAR-CAMERAS.bat`** no notebook. Ele procura as duas
repetidamente por até 10 minutos: rede local (ONVIF + portas), redes Wi-Fi
de instalação de câmera ao alcance e Bluetooth auxiliar. Quando achar,
salva ENTRADA/VARANDA para sempre e abre o painel.

Antes, sem subir nas câmeras e sem reset:

1. Câmera offline: desligue o disjuntor dela por 30 segundos e religue.
   Ela reinicia e volta sozinha para o mesmo Wi-Fi.
2. No celular, deixe o Tris Home em **Adicionar dispositivo / câmeras próximas**.
3. Celular e notebook no Wi-Fi **2.4 GHz** do roteador.
4. Se aparecer uma rede Wi-Fi de instalação da câmera, adicione ela no app na hora.

Se depois disso uma câmera nunca entrar no Wi-Fi, aí sim ela pode estar fora
da configuração (Wi-Fi trocado, senha trocada ou nunca configurada) e o
reset físico pode ser o último caminho. Tente o renovar primeiro.

## Bluetooth não encontra as câmeras: é normal

Câmera externa dessas não fica anunciando Bluetooth depois de configurada.
Bluetooth, quando existe, serve só para ajudar na primeira instalação.
**O vídeo passa pelo Wi-Fi.** Celular não achar no Bluetooth não é defeito
e não impede o painel de funcionar.

## Reset: você não precisa apertar

- **Se as câmeras já aparecem com imagem no Tris Home**, elas já estão no
  Wi-Fi. Para o painel KORVIL **não precisa reset, não precisa Bluetooth,
  não precisa subir até elas**. Só precisa do IP de cada uma (o conector
  acha sozinho pela rede) e da senha do dispositivo.
- **Desligar o disjuntor e religar** só reinicia a câmera: ela volta sozinha
  para o mesmo Wi-Fi, com a mesma configuração. Serve se ela travar.
  Isso **não** é reset e não apaga nada.
- **Botão de reset apaga a configuração** e volta para fábrica. Só seria
  necessário se a câmera nunca entrou no Wi-Fi, se você trocou de roteador
  ou senha do Wi-Fi, ou se esqueceu a senha do dispositivo e não achar no app.
  Evite: é o caminho que obriga a configurar tudo de novo lá em cima.

## Exatamente o que falta para funcionar

1. As duas câmeras ligadas e com imagem no Tris Home (confirmação sua).
2. Notebook no mesmo Wi-Fi/roteador, na tomada, sem suspender.
3. Rodar `CONECTAR-CAMERAS.bat` uma vez e digitar a senha do dispositivo.
   Se não souber: no app, abra a câmera, **Configurações → Sobre o
   dispositivo** e toque no olhinho para ver usuário e senha do dispositivo.
4. Se o Windows pedir firewall, permitir só em **rede privada**.
5. Aceitar a inicialização automática quando o conector perguntar.
6. Para o IP nunca mudar: no roteador, reservar o IP de cada câmera pelo
   MAC que o conector mostra no `relatorio-conexao.txt` (DHCP reservation).

Depois disso: ligou o notebook, a ponte sobe sozinha com ENTRADA e VARANDA
salvas, sem procurar de novo e sem pedir senha.

## Como usar

1. Extraia a pasta no notebook e clique duas vezes em `CONECTAR-CAMERAS.bat`.
2. Confirme os IPs sugeridos para ENTRADA e VARANDA e digite a senha do dispositivo.
3. Ele testa a imagem das duas, salva a conexão, oferece inicialização
   automática e abre o painel já conectado.
4. No celular, mesmo Wi-Fi: abra o endereço que ele mostrar no final.

Para procurar tudo de novo um dia: `py conectar-cameras.py --reconfigurar`.
Para tirar a inicialização automática: `REMOVER-INICIALIZACAO-AUTOMATICA.bat`.

## Segurança

- `go2rtc.yaml` guarda as senhas só no notebook: não envie, não suba ao GitHub.
- `config-conexao.json` e `relatorio-conexao.txt` não têm senhas.
- Não abra portas do roteador. Acesso de fora de casa é por VPN, depois.
- Revogue links/QR de compartilhamento do Tris Home.

Gravação, alerta de movimento e girar a câmera entram depois do vídeo ao
vivo confirmado nas suas câmeras.
