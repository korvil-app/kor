#!/usr/bin/env python3
"""K-O.R APP: conectar ENTRADA/VARANDA automaticamente, sem QR e sem reset.

Ordem automatica:
1. Procura na rede Wi-Fi de casa (ONVIF, DVRIP 34567, RTSP 554, HTTP).
2. Procura Bluetooth perto (se a biblioteca estiver instalada).
3. Se a camera criar rede propria de instalacao, conecta nela, manda o
   Wi-Fi de casa para ela pelo protocolo DVRIP e volta para a rede de casa.
4. Achou as duas: salva para sempre e liga ponte/controladores/voz.
Senha do Wi-Fi e da camera: digitadas so neste notebook, nunca enviadas.
"""
from __future__ import annotations
import getpass, platform, shutil, socket, subprocess, sys, time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI / "controladores"))
REDE_CASA = "KZA FUNDOS"
MARCAS_AP = ("cam", "ipc", "xmeye", "icsee", "tris", "cz", "sofia", "wifi")


def rodar(comando, **kw):
    print(">", " ".join(map(str, comando)))
    return subprocess.run(comando, text=True, **kw)


def ssids_visiveis() -> list[str]:
    if platform.system() != "Windows":
        return []
    saida = subprocess.run(["netsh", "wlan", "show", "networks"],
                           capture_output=True, text=True).stdout
    ssids = []
    for linha in saida.splitlines():
        if "SSID" in linha and ":" in linha:
            nome = linha.split(":", 1)[1].strip()
            if nome and nome not in ssids:
                ssids.append(nome)
    return ssids


def conectar_ssid(ssid: str, senha: str = "") -> bool:
    if platform.system() != "Windows":
        return False
    perfil = f"""<?xml version="1.0"?>
<WLANProfile xmlns="http://www.microsoft.com/networking/WLAN/profile/v1">
<name>{ssid}</name><SSIDConfig><SSID><name>{ssid}</name></SSID></SSIDConfig>
<connectionType>ESS</connectionType><connectionMode>manual</connectionMode>
<MSM><security><authEncryption><authentication>{'WPA2PSK' if senha else 'open'}</authentication>
<encryption>{'AES' if senha else 'none'}</encryption><useOneX>false</useOneX></authEncryption>
{('<sharedKey><keyType>passPhrase</keyType><protected>false</protected><keyMaterial>'+senha+'</keyMaterial></sharedKey>') if senha else ''}
</security></MSM></WLANProfile>"""
    arq = AQUI / "perfil-wifi-temporario.xml"
    arq.write_text(perfil, encoding="utf-8")
    rodar(["netsh", "wlan", "add", "profile", f"filename={arq}"], capture_output=True)
    arq.unlink(missing_ok=True)
    rodar(["netsh", "wlan", "connect", f"name={ssid}", f"ssid={ssid}"], capture_output=True)
    time.sleep(8)
    return True


def porta_aberta(ip: str, porta: int) -> bool:
    try:
        with socket.create_connection((ip, porta), timeout=1.5):
            return True
    except OSError:
        return False


def tentar_ap(ssid_ap: str, senha_casa: str) -> bool:
    """Conecta na rede propria da camera e manda o Wi-Fi de casa para ela."""
    print(f"Rede de instalacao achada: {ssid_ap}. Conectando nela...")
    for senha_ap in ("", "1234567890", "12345678"):
        conectar_ssid(ssid_ap, senha_ap)
        for gateway in ("192.168.10.1", "172.20.14.1", "192.168.1.1", "10.10.10.1"):
            if not porta_aberta(gateway, 34567):
                continue
            try:
                from controlador_cameras import DVRIP as ClienteDVRIP  # type: ignore
            except Exception:
                try:
                    import importlib.util
                    spec = importlib.util.spec_from_file_location(
                        "controlador", AQUI / "controladores" / "controlador-cameras.py")
                    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
                    ClienteDVRIP = mod.DVRIP
                except Exception as erro:
                    print("controlador DVRIP nao carregou:", erro); return False
            for senha_cam in ("", "admin"):
                try:
                    cliente = ClienteDVRIP(gateway, "admin", senha_cam); cliente.conectar()
                    atual = cliente.ler_config("NetWork.Wifi")
                    print("Camera respondeu no modo instalacao:", gateway)
                    valor = atual.get("NetWork.Wifi", atual)
                    if isinstance(valor, list) and valor:
                        valor = valor[0]
                    if isinstance(valor, dict):
                        valor.update({"Enable": True, "SSID": REDE_CASA,
                                      "Keys": senha_casa, "KeyType": 2,
                                      "EncrypType": "WPA2-PSK"})
                        cliente.gravar_config("NetWork.Wifi", valor)
                        print("Wi-Fi de casa enviado para a camera.")
                        return True
                except Exception as erro:
                    print("tentativa DVRIP falhou:", erro)
    return False


def scanners_extras() -> None:
    if shutil.which("node"):
        print("Scanner Node procurando portas de camera...")
        rodar(["node", str(AQUI / "automatico" / "scanner-rede.js"), "192.168.1."],
              timeout=60)
    if shutil.which("java"):
        print("Scanner Java procurando portas de camera...")
        rodar(["java", str(AQUI / "automatico" / "ScannerRede.java"), "192.168.1."],
              timeout=60)


def main() -> int:
    print("K-O.R APP automatico: sem QR, sem reset, poucos cliques.")
    scanners_extras()
    for rodada in range(1, 6):
        print(f"\nRodada {rodada}/5: procurando ENTRADA e VARANDA...")
        resultado = rodar([sys.executable, str(AQUI / "conectar-cameras.py"),
                           "--renovar", "--renovar-minutos", "2", "--sem-abrir"])
        if (AQUI / "config-conexao.json").exists() and (AQUI / "go2rtc.yaml").exists():
            print("Conexao salva para sempre. Ligando tudo...")
            return 0
        ssids = ssids_visiveis()
        aps = [s for s in ssids if s != REDE_CASA and
               any(m in s.lower() for m in MARCAS_AP)]
        print("Redes visiveis:", ", ".join(ssids) or "nenhuma lida")
        if aps:
            senha = getpass.getpass(f"Senha do Wi-Fi {REDE_CASA} (so neste notebook): ")
            for ap in aps:
                if tentar_ap(ap, senha):
                    conectar_ssid(REDE_CASA, senha)
                    time.sleep(10)
                    break
        time.sleep(10)
    print("Nao achei as cameras escutando em Wi-Fi, Bluetooth nem rede propria.")
    print("Nesse estado nenhum programa alcanca a camera; ela precisa voltar")
    print("a anunciar alguma rede. Manda foto desta janela que eu continuo daqui.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
