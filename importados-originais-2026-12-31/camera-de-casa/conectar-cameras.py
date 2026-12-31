#!/usr/bin/env python3
"""
KORVIL - Conector de cameras (modulo Wi-Fi + modulo Bluetooth)

Rode no notebook/computador ligado no MESMO Wi-Fi/roteador das cameras.

Modulo Wi-Fi (e por ele que o video passa):
  - procura as cameras na rede local (ONVIF + portas 554/8899/34567/80)
  - configura a ponte de video go2rtc (RTSP ou protocolo XMeye/DVRIP)
  - testa a imagem de cada camera e abre o painel KORVIL ja conectado

Modulo Bluetooth (auxiliar):
  - procura aparelhos Bluetooth/BLE por perto e lista o que achar
  - serve para detectar a camera se ela anunciar Bluetooth na instalacao
  - o video NAO passa por Bluetooth: camera externa transmite por Wi-Fi

Seguranca:
  - a senha do dispositivo e digitada so neste computador (go2rtc.yaml local)
  - nada e enviado para a internet alem do download oficial do go2rtc
  - o relatorio gerado nao contem senhas
"""
import argparse
import concurrent.futures
import getpass
import ipaddress
import json
import os
import platform
import re
import socket
import subprocess
import sys
import time
import urllib.request
import uuid
import webbrowser
import zipfile
from pathlib import Path
from urllib.parse import quote

PASTA = Path(__file__).resolve().parent
PORTAS = {554: "RTSP", 8899: "ONVIF", 34567: "XMeye/DVRIP", 80: "HTTP"}
GO2RTC_BASE = "https://github.com/AlexxIT/go2rtc/releases/latest/download/"
NOMES = {1: "ENTRADA", 2: "VARANDA"}
PERFIL = PASTA / "config-conexao.json"  # conexao salva (sem senhas)
YAML = PASTA / "go2rtc.yaml"           # ponte + senhas, so neste notebook


# ---------------------------------------------------------------- utilidades
def ip_local() -> str:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        return "192.168.1.2"
    finally:
        s.close()


def pergunta(texto: str, padrao: str = "") -> str:
    valor = input(f"{texto}" + (f" [{padrao}]" if padrao else "") + ": ").strip()
    return valor or padrao


def sim(texto: str, padrao: bool = False) -> bool:
    resp = pergunta(texto + " (s/n)", "s" if padrao else "n").lower()
    return resp.startswith("s")


# ------------------------------------------------------------- modulo Wi-Fi
def _testa_porta(ip: str, porta: int) -> bool:
    try:
        with socket.create_connection((ip, porta), timeout=0.45):
            return True
    except OSError:
        return False


def parse_onvif_resposta(dados: bytes) -> list[str]:
    """Extrai IPs dos enderecos XAddrs de uma resposta WS-Discovery."""
    texto = dados.decode("utf-8", "ignore")
    return sorted(set(re.findall(r"https?://(\d{1,3}(?:\.\d{1,3}){3})", texto)))


def descobrir_onvif(segundos: float = 3.0) -> list[str]:
    probe = f"""<?xml version="1.0" encoding="UTF-8"?>
<e:Envelope xmlns:e="http://www.w3.org/2003/05/soap-envelope"
 xmlns:w="http://schemas.xmlsoap.org/ws/2004/08/addressing"
 xmlns:d="http://schemas.xmlsoap.org/ws/2005/04/discovery"
 xmlns:dn="http://www.onvif.org/ver10/network/wsdl">
 <e:Header>
  <w:MessageID>uuid:{uuid.uuid4()}</w:MessageID>
  <w:To e:mustUnderstand="true">urn:schemas-xmlsoap-org:ws:2005:04:discovery</w:To>
  <w:Action e:mustUnderstand="true">http://schemas.xmlsoap.org/ws/2005/04/discovery/Probe</w:Action>
 </e:Header>
 <e:Body><d:Probe><d:Types>dn:NetworkVideoTransmitter</d:Types></d:Probe></e:Body>
</e:Envelope>""".encode()
    achados: set[str] = set()
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
    sock.settimeout(0.6)
    try:
        sock.sendto(probe, ("239.255.255.250", 3702))
        fim = time.time() + segundos
        while time.time() < fim:
            try:
                dados, _ = sock.recvfrom(65535)
                achados.update(parse_onvif_resposta(dados))
            except socket.timeout:
                pass
    except OSError:
        pass
    finally:
        sock.close()
    return sorted(achados)


def escanear_wifi(rede_txt: str) -> dict[str, list[int]]:
    rede = ipaddress.ip_network(rede_txt, strict=False)
    tarefas = [(str(ip), porta) for ip in rede.hosts() for porta in PORTAS]
    achados: dict[str, list[int]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=160) as pool:
        futuros = {pool.submit(_testa_porta, ip, porta): (ip, porta) for ip, porta in tarefas}
        for futuro in concurrent.futures.as_completed(futuros):
            ip, porta = futuros[futuro]
            if futuro.result():
                achados.setdefault(ip, []).append(porta)
    for ip in achados:
        achados[ip].sort()
    return achados


def pontuacao_camera(portas: list[int]) -> int:
    pontos = 0
    if 34567 in portas:
        pontos += 4
    if 554 in portas:
        pontos += 3
    if 8899 in portas:
        pontos += 3
    if 80 in portas:
        pontos += 1
    return pontos


def escolher_modo(portas: list[int]) -> str:
    """RTSP quando a porta 554 responde; senao protocolo XMeye/DVRIP."""
    if 554 in portas:
        return "rtsp"
    if 34567 in portas:
        return "dvrip"
    return "rtsp"


def fonte_stream(ip: str, usuario: str, senha: str, modo: str, leve: bool = False) -> str:
    if modo == "dvrip":
        subtype = 1 if leve else 0
        return (f"dvrip://{quote(usuario, safe='')}:{quote(senha, safe='')}"
                f"@{ip}:34567?channel=0&subtype={subtype}")
    stream = 1 if leve else 0
    return (f"rtsp://{ip}:554/user={usuario}&password={quote(senha, safe='')}"
            f"&channel=1&stream={stream}.sdp?real_stream")


def gerar_yaml(cameras: list[dict]) -> str:
    linhas = [
        "# KORVIL - ponte de video das cameras (go2rtc)",
        "# PRIVADO: contem as senhas das cameras. Nao compartilhe nem suba para o GitHub.",
        "api:",
        '  listen: ":1984"',
        "rtsp:",
        '  listen: ":8554"',
        "webrtc:",
        '  listen: ":8555"',
        "streams:",
    ]
    for cam in cameras:
        n = cam["numero"]
        linhas.append(f"  camera{n}: {fonte_stream(cam['ip'], cam['usuario'], cam['senha'], cam['modo'])}")
        linhas.append(f"  camera{n}_leve: {fonte_stream(cam['ip'], cam['usuario'], cam['senha'], cam['modo'], leve=True)}")
    return "\n".join(linhas) + "\n"


def redes_wifi_visiveis() -> list[str]:
    """SSIDs Wi-Fi ao alcance do notebook (detecta hotspot de instalacao da camera)."""
    sistema = platform.system()
    comandos = []
    if sistema == "Windows":
        comandos = [["netsh", "wlan", "show", "networks", "mode=bssid"]]
    elif sistema == "Linux":
        comandos = [["nmcli", "-t", "-f", "SSID", "dev", "wifi", "list"],
                    ["iwlist", "scan"]]
    ssids: list[str] = []
    for comando in comandos:
        try:
            saida = subprocess.run(comando, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=30).stdout or ""
        except (OSError, subprocess.TimeoutExpired):
            continue
        for linha in saida.splitlines():
            m = re.search(r"SSID\s*\d*\s*:\s*(.+)$", linha) or re.search(r'ESSID:"([^"]+)"', linha)
            nome = (m.group(1).strip() if m else linha.strip())
            if nome and nome not in ssids and len(nome) <= 64:
                ssids.append(nome)
        if ssids:
            break
    return ssids


def ssids_suspeitos(ssids: list[str]) -> list[str]:
    """Redes que parecem hotspot de instalacao de camera (modo AP/configuracao)."""
    marcas = ("camera", "icsee", "xmeye", "xm_", "ipc", "smartlife", "tris", "czeye", "jftech")
    return [s for s in ssids if any(marca in s.lower() for marca in marcas)]


def atualizar_ips_por_mac(cameras: list[dict], macs: dict[str, str]) -> list[dict]:
    """Se o roteador trocou o IP, reencontra a camera pelo MAC salvo."""
    por_mac = {mac.upper(): ip for ip, mac in macs.items()}
    for cam in cameras:
        mac = (cam.get("mac") or "").upper()
        if mac and mac in por_mac and por_mac[mac] != cam["ip"]:
            print(f"{cam.get('nome', cam['numero'])}: IP mudou {cam['ip']} -> {por_mac[mac]} (mesmo MAC, conexao renovada)")
            cam["ip"] = por_mac[mac]
    return cameras


def procurar_uma_vez(rede: str) -> tuple[dict, list, list]:
    onvif_ips = descobrir_onvif()
    achados = escanear_wifi(rede)
    candidatos = sorted(
        ((ip, portas) for ip, portas in achados.items() if pontuacao_camera(portas) >= 3),
        key=lambda item: -pontuacao_camera(item[1]),
    )
    return achados, candidatos, onvif_ips


# --------------------------------------------------------- modulo Bluetooth
def _bluetooth_windows_pnp() -> list[str]:
    try:
        saida = subprocess.run(
            ["powershell", "-NoProfile", "-Command",
             "Get-PnpDevice -Class Bluetooth -ErrorAction SilentlyContinue | "
             "Select-Object -ExpandProperty FriendlyName"],
            capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=25,
        ).stdout or ""
        return [linha.strip() for linha in saida.splitlines() if linha.strip()]
    except (OSError, subprocess.TimeoutExpired):
        return []


def _bluetooth_linux() -> list[str]:
    try:
        saida = subprocess.run(
            ["bluetoothctl", "--timeout", "8", "scan", "on"],
            capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=20,
        ).stdout or ""
        return sorted(set(re.findall(r"Device [0-9A-F:]{17} (.+)", saida)))
    except (OSError, subprocess.TimeoutExpired):
        return []


def _bluetooth_bleak(segundos: float = 8.0) -> list[str] | None:
    try:
        import asyncio
        from bleak import BleakScanner
    except ImportError:
        return None

    async def buscar():
        aparelhos = await BleakScanner.discover(timeout=segundos)
        return [f"{d.name or '(sem nome)'} [{d.address}]" for d in aparelhos]

    try:
        return asyncio.run(buscar())
    except Exception:
        return []


def escanear_bluetooth() -> list[str]:
    print("\n[Bluetooth] Procurando aparelhos Bluetooth/BLE por perto...")
    achados = _bluetooth_bleak()
    if achados is None:
        print("[Bluetooth] Suporte BLE avancado (bleak) nao instalado.")
        if sim("[Bluetooth] Instalar agora com pip para procurar BLE?"):
            subprocess.run([sys.executable, "-m", "pip", "install", "--user", "bleak"], check=False)
            achados = _bluetooth_bleak()
    if not achados:
        sistema = platform.system()
        if sistema == "Windows":
            achados = _bluetooth_windows_pnp()
        elif sistema == "Linux":
            achados = _bluetooth_linux()
        else:
            achados = []
    achados = achados or []
    if achados:
        print("[Bluetooth] Aparelhos vistos:")
        for nome in achados:
            print("  -", nome)
    else:
        print("[Bluetooth] Nenhum aparelho Bluetooth detectado agora.")
    print("[Bluetooth] Lembrando: isto e deteccao auxiliar. O video das cameras passa pelo Wi-Fi.")
    return achados


# ------------------------------------------- conexao salva / inicializacao
def carregar_perfil() -> dict | None:
    try:
        dados = json.loads(PERFIL.read_text(encoding="utf-8"))
        if isinstance(dados.get("cameras"), list) and len(dados["cameras"]) == 2:
            return dados
    except Exception:
        pass
    return None


def salvar_perfil(cameras: list[dict], ponte_ip: str) -> None:
    """Salva a conexao para sempre neste notebook, SEM senhas."""
    dados = {
        "ponte_ip": ponte_ip,
        "cameras": [
            {k: cam.get(k, "") for k in ("numero", "nome", "ip", "usuario", "modo", "portas", "mac")}
            for cam in cameras
        ],
    }
    PERFIL.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")


def parse_arp(texto: str) -> dict[str, str]:
    """IP -> MAC a partir da saida de 'arp -a' (Windows) ou 'ip neigh' (Linux)."""
    macs: dict[str, str] = {}
    for linha in texto.splitlines():
        ip = re.search(r"(\d{1,3}(?:\.\d{1,3}){3})", linha)
        mac = re.search(r"([0-9a-fA-F]{2}(?:[-:][0-9a-fA-F]{2}){5})", linha)
        if ip and mac:
            macs[ip.group(1)] = mac.group(1).replace("-", ":").upper()
    return macs


def macs_da_rede() -> dict[str, str]:
    for comando in (["arp", "-a"], ["ip", "neigh"]):
        try:
            saida = subprocess.run(comando, capture_output=True, text=True, timeout=15).stdout
            macs = parse_arp(saida)
            if macs:
                return macs
        except (OSError, subprocess.TimeoutExpired):
            continue
    return {}


def texto_inicializacao(pasta: Path) -> str:
    return ("@echo off\r\n"
            f'cd /d "{pasta}"\r\n'
            "call CONECTAR-CAMERAS.bat --automatico --sem-bluetooth --sem-abrir\r\n")


def caminho_inicializacao() -> Path | None:
    appdata = os.environ.get("APPDATA")
    if platform.system() != "Windows" or not appdata:
        return None
    return (Path(appdata) / "Microsoft" / "Windows" / "Start Menu" / "Programs"
            / "Startup" / "KORVIL-Cameras.bat")


def instalar_inicializacao() -> bool:
    destino = caminho_inicializacao()
    if not destino:
        print("Inicializacao automatica automatizada e so no Windows.")
        return False
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(texto_inicializacao(PASTA), encoding="utf-8")
    print(f"Inicializacao automatica instalada: {destino}")
    print("Ao ligar o notebook e entrar no Windows, a ponte das cameras sobe sozinha.")
    return True


def remover_inicializacao() -> bool:
    destino = caminho_inicializacao()
    if destino and destino.exists():
        destino.unlink()
        print("Inicializacao automatica removida.")
        return True
    print("Nenhuma inicializacao automatica encontrada.")
    return False


# --------------------------------------------------------------- ponte go2rtc
def garantir_go2rtc() -> Path | None:
    sistema = platform.system()
    maquina = platform.machine().lower()
    if sistema == "Windows":
        exe = PASTA / "go2rtc.exe"
        arquivo = "go2rtc_win64.zip"
    elif sistema == "Linux":
        exe = PASTA / "go2rtc"
        arquivo = "go2rtc_linux_arm64" if "arm" in maquina or "aarch" in maquina else "go2rtc_linux_amd64"
    else:
        print(f"Sistema {sistema} nao suportado automaticamente. Baixe o go2rtc manualmente.")
        return None
    if exe.exists():
        return exe
    print(f"Baixando a ponte de video oficial ({arquivo})...")
    destino = PASTA / arquivo
    req = urllib.request.Request(GO2RTC_BASE + arquivo, headers={"User-Agent": "KORVIL-Conector-Cameras"})
    with urllib.request.urlopen(req, timeout=120) as resp, open(destino, "wb") as f:
        f.write(resp.read())
    if arquivo.endswith(".zip"):
        with zipfile.ZipFile(destino) as z:
            z.extractall(PASTA)
    elif exe != destino:
        destino.replace(exe)
    if sistema != "Windows":
        exe.chmod(0o755)
    return exe if exe.exists() else None


def esperar_api(segundos: float = 20.0) -> bool:
    fim = time.time() + segundos
    while time.time() < fim:
        try:
            with urllib.request.urlopen("http://127.0.0.1:1984/api/streams", timeout=3) as resp:
                return resp.status == 200
        except Exception:
            time.sleep(0.7)
    return False


def testar_imagem(numero: int) -> bool:
    url = f"http://127.0.0.1:1984/api/frame.jpeg?src=camera{numero}"
    try:
        with urllib.request.urlopen(url, timeout=20) as resp:
            dados = resp.read()
        if len(dados) > 1000 and dados[:2] == b"\xff\xd8":
            (PASTA / f"teste-camera{numero}.jpg").write_bytes(dados)
            return True
    except Exception:
        pass
    return False


def ligar_ponte(exe: Path, cameras: list[dict], regenerar_yaml: bool = True) -> subprocess.Popen:
    if regenerar_yaml:
        YAML.write_text(gerar_yaml(cameras), encoding="utf-8")
    return subprocess.Popen([str(exe)], cwd=PASTA)


def escrever_relatorio(meu_ip: str, bluetooth: list, cameras: list[dict], resultados: dict) -> list[str]:
    relatorio = [
        "KORVIL - relatorio de conexao das cameras (sem senhas)",
        f"Notebook/ponte: {meu_ip}",
        f"Bluetooth detectado: {bluetooth or 'nenhum (normal: video e por Wi-Fi)'}",
    ]
    for cam in cameras:
        relatorio.append(
            f"{cam.get('nome', NOMES[cam['numero']])}: IP {cam['ip']}, MAC {cam.get('mac') or 'nao detectado'}, "
            f"portas {cam.get('portas', [])}, modo {cam['modo']}, "
            f"imagem {'OK' if resultados.get(cam['numero']) else 'NAO confirmada'}"
        )
    relatorio.append("Para o IP nunca mudar: no roteador, reserve o IP de cada camera pelo MAC acima (DHCP reservation).")
    relatorio.append(f"Painel no notebook: painel.html?ponte={meu_ip}")
    relatorio.append(f"No celular (mesmo Wi-Fi): http://{meu_ip}:1984/stream.html?src=camera1&src=camera2")
    (PASTA / "relatorio-conexao.txt").write_text("\n".join(relatorio) + "\n", encoding="utf-8")
    return relatorio


def manter_ponte(processo: subprocess.Popen, exe: Path, cameras: list[dict],
                 regenerar_yaml: bool) -> None:
    """Vigia a ponte: se cair, religa sozinha. Ctrl+C desliga."""
    falhas = 0
    try:
        while True:
            time.sleep(15)
            if processo.poll() is not None:
                print("A ponte caiu. Religando sozinha...")
                processo = ligar_ponte(exe, cameras, regenerar_yaml=regenerar_yaml)
                esperar_api()
                falhas = 0
                continue
            try:
                with urllib.request.urlopen("http://127.0.0.1:1984/api/streams", timeout=5) as resp:
                    falhas = 0 if resp.status == 200 else falhas + 1
            except Exception:
                falhas += 1
            if falhas >= 3:
                print("A ponte parou de responder. Reiniciando...")
                processo.terminate()
                try:
                    processo.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    processo.kill()
                processo = ligar_ponte(exe, cameras, regenerar_yaml=regenerar_yaml)
                esperar_api()
                falhas = 0
    except KeyboardInterrupt:
        print("\nDesligando a ponte...")
        if processo.poll() is None:
            processo.terminate()


# --------------------------------------------------------------------- fluxo
def main() -> int:
    parser = argparse.ArgumentParser(description="KORVIL - conectar cameras (Wi-Fi + Bluetooth)")
    parser.add_argument("--sem-bluetooth", action="store_true", help="pula a busca Bluetooth")
    parser.add_argument("--sem-abrir", action="store_true", help="nao abre o painel no navegador")
    parser.add_argument("--rede", default="", help="rede local, ex.: 192.168.1.0/24")
    parser.add_argument("--automatico", action="store_true",
                        help="usa a conexao salva, sem perguntas (inicializacao do Windows)")
    parser.add_argument("--reconfigurar", action="store_true",
                        help="ignora a conexao salva e procura as cameras de novo")
    parser.add_argument("--instalar-inicializacao", action="store_true",
                        help="instala a inicializacao automatica no Windows e sai")
    parser.add_argument("--remover-inicializacao", action="store_true",
                        help="remove a inicializacao automatica e sai")
    parser.add_argument("--renovar", action="store_true",
                        help="modo renovar: procura as cameras repetidamente ate achar as duas")
    parser.add_argument("--renovar-minutos", type=int, default=10,
                        help="minutos de busca no modo renovar (padrao 10)")
    args = parser.parse_args()
    if args.instalar_inicializacao:
        return 0 if instalar_inicializacao() else 1
    if args.remover_inicializacao:
        return 0 if remover_inicializacao() else 1

    print("=" * 62)
    print("KORVIL - CONECTOR DE CAMERAS  (modulo Wi-Fi + modulo Bluetooth)")
    print("=" * 62)
    meu_ip = ip_local()
    print(f"IP deste notebook/computador: {meu_ip}")
    print("Ele precisa estar no mesmo Wi-Fi/roteador das cameras e ficar ligado.")

    perfil = None if (args.reconfigurar or args.renovar) else carregar_perfil()
    if perfil and YAML.exists():
        salvas = perfil["cameras"]
        print("\nConexao salva encontrada:")
        for cam in salvas:
            print(f"  {cam.get('nome', NOMES[cam['numero']])}: {cam['ip']} ({cam['modo'].upper()})")
        if args.automatico or sim("Usar a conexao salva ENTRADA/VARANDA?", padrao=True):
            cameras = [dict(cam, senha="") for cam in salvas]
            # Renova IPs que o roteador possa ter trocado, reconhecendo pelo MAC salvo.
            rede_salva = ".".join(meu_ip.split(".")[:3]) + ".0/24"
            escanear_wifi(rede_salva)
            ips_antes = [cam["ip"] for cam in cameras]
            cameras = atualizar_ips_por_mac(cameras, macs_da_rede())
            if [cam["ip"] for cam in cameras] != ips_antes:
                texto_yaml = YAML.read_text(encoding="utf-8")
                for antes, cam in zip(ips_antes, cameras):
                    texto_yaml = texto_yaml.replace(antes, cam["ip"])
                YAML.write_text(texto_yaml, encoding="utf-8")
                salvar_perfil(cameras, meu_ip)
                print("Conexao salva renovada com os IPs novos.")
            exe = garantir_go2rtc()
            if not exe:
                print("Nao consegui preparar a ponte go2rtc.")
                return 1
            processo = ligar_ponte(exe, cameras, regenerar_yaml=False)
            if not esperar_api():
                print("A ponte nao respondeu. Se o Windows pedir firewall, permita em rede privada.")
                processo.terminate()
                return 1
            resultados = {cam["numero"]: testar_imagem(cam["numero"]) for cam in cameras}
            for cam in cameras:
                nome = cam.get("nome", NOMES[cam["numero"]])
                print(f"{nome}: {'IMAGEM OK' if resultados[cam['numero']] else 'sem imagem ainda'}")
            if not any(resultados.values()) and not args.automatico:
                print("Nenhuma imagem com a conexao salva. Rode com --reconfigurar para procurar de novo.")
            relatorio = escrever_relatorio(meu_ip, [], cameras, resultados)
            print("\n" + "\n".join(relatorio))
            if not args.sem_abrir and not args.automatico:
                webbrowser.open((PASTA / "painel.html").as_uri() + f"?ponte={meu_ip}")
            print("\nPonte ligada com a conexao salva. Ctrl+C desliga.")
            manter_ponte(processo, exe, cameras, regenerar_yaml=False)
            return 0

    bluetooth = [] if args.sem_bluetooth else escanear_bluetooth()

    rede = args.rede or ".".join(meu_ip.split(".")[:3]) + ".0/24"
    if args.renovar:
        print("\n[MODO RENOVAR] Reencontrar ENTRADA e VARANDA sem apertar reset.")
        print("Antes de comecar, sem subir nas cameras:")
        print(" 1. Se uma esta offline, desligue o disjuntor dela por 30 segundos e religue.")
        print("    Isso so reinicia: ela volta sozinha para o mesmo Wi-Fi, sem apagar nada.")
        print(" 2. No celular, deixe o Tris Home aberto em Adicionar dispositivo / cameras proximas.")
        print(" 3. Celular e notebook no Wi-Fi 2.4 GHz do roteador (camera nao usa 5 GHz).")
        print(f"Vou procurar repetidamente por ate {args.renovar_minutos} minutos. Ctrl+C para parar.")
        fim = time.time() + max(1, args.renovar_minutos) * 60
        rodada = 0
        achados, candidatos = {}, []
        while True:
            rodada += 1
            ssids = redes_wifi_visiveis()
            suspeitos = ssids_suspeitos(ssids)
            if suspeitos:
                print(f"[Renovar] Rede de instalacao de camera visivel: {', '.join(suspeitos)}")
                print("[Renovar] Uma camera esta em modo de configuracao: adicione ela no Tris Home agora.")
            achados, candidatos, onvif_ips = procurar_uma_vez(rede)
            print(f"[Renovar] Rodada {rodada}: {len(candidatos)} provavel(is) camera(s) na rede"
                  + (f", ONVIF em {', '.join(onvif_ips)}" if onvif_ips else ""))
            if len(candidatos) >= 2 or time.time() >= fim:
                break
            print("[Renovar] Ainda falta camera. Esperando 20s e procurando de novo...")
            print("[Renovar] Se nada mudar: confira energia/disjuntor, distancia do roteador e se o Wi-Fi nao trocou de nome/senha.")
            time.sleep(20)
    else:
        print("\n[Wi-Fi] Procurando as cameras na rede...")
        achados, candidatos, onvif_ips = procurar_uma_vez(rede)
        if onvif_ips:
            print("[Wi-Fi] ONVIF respondeu em:", ", ".join(onvif_ips))
    if candidatos:
        print("[Wi-Fi] Provaveis cameras encontradas:")
        for i, (ip, portas) in enumerate(candidatos, 1):
            detalhe = ", ".join(f"{p} ({PORTAS[p]})" for p in portas)
            print(f"  {i}. {ip}  [{detalhe}]")
    else:
        print("[Wi-Fi] Nenhuma camera respondeu nas portas conhecidas.")
        print("Confira se as duas estao ligadas e conectadas no Wi-Fi (imagem no app).")

    macs = macs_da_rede()
    cameras: list[dict] = []
    senha_igual = ""
    for numero in (1, 2):
        nome = NOMES[numero]
        padrao = candidatos[numero - 1][0] if len(candidatos) >= numero else ""
        ip = pergunta(f"\nIP da camera {nome}", padrao)
        while not ip:
            ip = pergunta(f"IP da camera {nome} (obrigatorio)")
        portas = achados.get(ip, [])
        if not portas:
            portas = [p for p in PORTAS if _testa_porta(ip, p)]
        usuario = pergunta("Usuario da camera", "admin")
        if numero == 2 and senha_igual and sim("Usar a mesma senha da camera 1?", padrao=True):
            senha = senha_igual
        else:
            senha = getpass.getpass("Senha DO DISPOSITIVO (definida no app, nao aparece na tela): ")
            if numero == 1:
                senha_igual = senha
        modo = escolher_modo(portas)
        mac = macs.get(ip, "")
        print(f"{nome}: {ip} | MAC {mac or 'nao detectado'} | portas {portas or 'nenhuma detectada'} | modo {modo.upper()}")
        cameras.append({"numero": numero, "nome": nome, "ip": ip, "usuario": usuario,
                        "senha": senha, "modo": modo, "portas": portas, "mac": mac})

    exe = garantir_go2rtc()
    if not exe:
        print("Nao consegui preparar a ponte go2rtc.")
        return 1

    processo = ligar_ponte(exe, cameras)
    try:
        if not esperar_api():
            print("A ponte nao respondeu. Se o Windows pedir permissao de firewall, permita em rede privada.")
            return 1
        resultados = {}
        for cam in cameras:
            ok = testar_imagem(cam["numero"])
            if not ok and cam["modo"] == "rtsp" and 34567 in cam["portas"]:
                print(f"Camera {cam['numero']} sem imagem no RTSP. Tentando protocolo XMeye/DVRIP...")
                cam["modo"] = "dvrip"
                processo.terminate()
                processo.wait(timeout=10)
                processo = ligar_ponte(exe, cameras)
                esperar_api()
                ok = testar_imagem(cam["numero"])
            resultados[cam["numero"]] = ok
            print(f"{cam['nome']}: {'IMAGEM OK (teste-camera%d.jpg)' % cam['numero'] if ok else 'sem imagem ainda'}")

        salvar_perfil(cameras, meu_ip)
        print("\nConexao salva para sempre neste notebook: config-conexao.json + go2rtc.yaml")
        print("Da proxima vez o conector usa ENTRADA/VARANDA salvas, sem procurar nem pedir senha.")
        relatorio = escrever_relatorio(meu_ip, bluetooth, cameras, resultados)
        print("\n" + "\n".join(relatorio))
        if platform.system() == "Windows" and sim(
                "Ligar a ponte sozinha toda vez que o notebook ligar?", padrao=True):
            instalar_inicializacao()
        if not args.sem_abrir:
            painel = (PASTA / "painel.html").as_uri() + f"?ponte={meu_ip}"
            webbrowser.open(painel)
        print("\nPonte ligada e vigiada: se cair, religa sozinha.")
        print("Deixe esta janela aberta e o notebook na tomada, sem suspender. Ctrl+C desliga.")
        manter_ponte(processo, exe, cameras, regenerar_yaml=True)
    except KeyboardInterrupt:
        print("\nDesligando a ponte...")
        if processo.poll() is None:
            processo.terminate()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
