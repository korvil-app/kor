#!/usr/bin/env python3
"""K-O.R APP: esperar ENTRADA/VARANDA voltarem (ex.: quando a energia voltar).

Deixe esta janela aberta no notebook, na rede de casa. A cada 20 segundos
ele procura, sem reset e sem QR:
  1. camera respondendo na rede de casa (portas 34567 DVRIP / 554 RTSP);
  2. rede propria de instalacao de camera aparecendo no Wi-Fi (Windows).
Quando achar qualquer sinal, apita, mostra na tela e abre o
CONECTAR-AUTOMATICO.bat, que conecta e salva para sempre.
Ctrl+C para parar. Nenhuma senha e pedida nem guardada aqui.
"""
from __future__ import annotations
import platform, socket, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REDE_CASA = "KZA FUNDOS"
MARCAS_AP = ("cam", "ipc", "xmeye", "icsee", "tris", "cz", "sofia")
PORTAS_CAMERA = (34567, 554)
INTERVALO = 20


def agora() -> str:
    return datetime.now().strftime("%H:%M:%S")


def base_da_rede() -> str:
    """Descobre a rede local (ex.: 192.168.1.) pelo IP do notebook."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            ip = s.getsockname()[0]
        return ".".join(ip.split(".")[:3]) + "."
    except OSError:
        return "192.168.1."


def porta_aberta(ip: str, porta: int) -> bool:
    try:
        with socket.create_connection((ip, porta), timeout=0.6):
            return True
    except OSError:
        return False


def procurar_na_rede(base: str) -> list[str]:
    achadas: list[str] = []
    trava = threading.Lock()

    def testar(ip: str) -> None:
        if any(porta_aberta(ip, p) for p in PORTAS_CAMERA):
            with trava:
                achadas.append(ip)

    with ThreadPoolExecutor(max_workers=64) as pool:
        list(pool.map(testar, (f"{base}{i}" for i in range(2, 255))))
    return sorted(achadas)


def redes_de_camera_visiveis() -> list[str]:
    if platform.system() != "Windows":
        return []
    try:
        saida = subprocess.run(["netsh", "wlan", "show", "networks"],
                               capture_output=True, text=True, timeout=15).stdout
    except (OSError, subprocess.SubprocessError):
        return []
    ssids = []
    for linha in saida.splitlines():
        if "SSID" in linha and ":" in linha:
            nome = linha.split(":", 1)[1].strip()
            if nome and nome != REDE_CASA and any(m in nome.lower() for m in MARCAS_AP):
                ssids.append(nome)
    return ssids


def apitar() -> None:
    for _ in range(3):
        print("\a", end="", flush=True)
        time.sleep(0.4)


def main() -> int:
    teste = "--teste" in sys.argv
    base = base_da_rede()
    print("K-O.R APP - esperando as cameras voltarem, sem reset e sem QR.")
    print(f"Notebook na rede {base}0/24. Deixe esta janela aberta.")
    print("Confira disjuntor, interruptor e tomadas das fontes com calma:")
    print("quando a energia voltar e uma camera aparecer, eu apito e")
    print("abro o conectar automatico sozinho. Ctrl+C para parar.\n")
    rodada = 0
    while True:
        rodada += 1
        ips = procurar_na_rede(base)
        if len(ips) > 10:
            # Rede/proxy respondendo por todo mundo: nao e camera de verdade.
            print(f"[{agora()}] rodada {rodada}: {len(ips)} enderecos responderam "
                  "de uma vez, isso nao e camera. Ignorando e seguindo.")
            ips = []
        aps = redes_de_camera_visiveis()
        if ips or aps:
            apitar()
            print(f"[{agora()}] SINAL DE CAMERA ACHEI!")
            if ips:
                print("  Na rede de casa:", ", ".join(ips))
            if aps:
                print("  Rede de instalacao visivel:", ", ".join(aps))
            if teste:
                print("Modo teste: nao vou abrir o conectar automatico.")
                return 0
            print("Abrindo o conectar automatico para salvar ENTRADA/VARANDA...")
            if platform.system() == "Windows":
                subprocess.Popen(["cmd", "/c", "CONECTAR-AUTOMATICO.bat"],
                                 cwd=AQUI)
            else:
                subprocess.Popen([sys.executable, str(AQUI / "conectar-automatico.py")],
                                 cwd=AQUI)
            return 0
        print(f"[{agora()}] rodada {rodada}: nenhuma camera ainda "
              f"(sem luz = sem energia). Procurando de novo em {INTERVALO}s...")
        if teste:
            print("Modo teste: uma rodada feita, encerrando.")
            return 0
        time.sleep(INTERVALO)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print("\nParei de esperar. Rode de novo quando quiser.")
        sys.exit(0)
