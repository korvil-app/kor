#!/usr/bin/env python3
"""
KORVIL - Configurar as 2 cameras (Tris Home / XMeye) na ponte de video.

Rode no computador-ponte, na mesma rede das cameras.
As senhas digitadas aqui ficam SOMENTE no arquivo go2rtc.yaml deste
computador. Nao envie esse arquivo para ninguem e nao suba para o GitHub.
"""
import getpass
from urllib.parse import quote


def pergunta(texto: str, padrao: str = "") -> str:
    valor = input(f"{texto}" + (f" [{padrao}]" if padrao else "") + ": ").strip()
    return valor or padrao


def fontes(ip: str, usuario: str, senha: str, modo: str, leve: bool) -> str:
    if modo == "2":  # DVRIP / protocolo XMeye, quando o RTSP esta desligado
        subtype = 1 if leve else 0
        return (
            f"dvrip://{quote(usuario, safe='')}:{quote(senha, safe='')}"
            f"@{ip}:34567?channel=0&subtype={subtype}"
        )
    stream = 1 if leve else 0
    return (
        f"rtsp://{ip}:554/user={usuario}&password={quote(senha, safe='')}"
        f"&channel=1&stream={stream}.sdp?real_stream"
    )


def main() -> None:
    print("KORVIL - configuracao das cameras")
    print("Voce precisa do IP de cada camera (use descobrir-cameras.py).")
    print("A senha e a senha DO DISPOSITIVO, definida no app Tris Home.")
    print("Nao e a senha da sua conta e nao precisa mandar para ninguem.")
    print()
    modo = pergunta("Modo: 1 = RTSP (recomendado), 2 = XMeye/DVRIP se o RTSP nao funcionar", "1")
    if modo not in ("1", "2"):
        modo = "1"

    cameras = []
    for numero in (1, 2):
        print(f"\nCamera {numero}")
        ip = pergunta(f"  IP da camera {numero} (ex.: 192.168.1.50)")
        usuario = pergunta("  Usuario", "admin")
        senha = getpass.getpass("  Senha do dispositivo (nao aparece na tela): ")
        cameras.append((numero, ip, usuario, senha))

    linhas = [
        "# KORVIL - ponte de video das cameras (go2rtc)",
        "# PRIVADO: este arquivo contem as senhas das cameras. Nao compartilhe.",
        "api:",
        '  listen: ":1984"',
        "rtsp:",
        '  listen: ":8554"',
        "webrtc:",
        '  listen: ":8555"',
        "streams:",
    ]
    for numero, ip, usuario, senha in cameras:
        linhas.append(f"  camera{numero}: {fontes(ip, usuario, senha, modo, leve=False)}")
        linhas.append(f"  camera{numero}_leve: {fontes(ip, usuario, senha, modo, leve=True)}")

    with open("go2rtc.yaml", "w", encoding="utf-8") as f:
        f.write("\n".join(linhas) + "\n")

    print("\nPronto: go2rtc.yaml criado nesta pasta.")
    print("Agora rode o iniciar-windows.bat (Windows) ou iniciar-linux.sh (Linux).")
    print("Depois abra o painel.html e confira o IP do computador-ponte em Configurar.")
    input("Aperte Enter para fechar...")


if __name__ == "__main__":
    main()
