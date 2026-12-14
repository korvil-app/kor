#!/usr/bin/env python3
"""
KORVIL / K-O.R - Controladores das cameras ENTRADA e VARANDA.

Servidor local (notebook-ponte) que fala direto com as cameras pelo
protocolo nativo delas (DVRIP/Sofia, porta 34567), igual ao app original,
sem nuvem e sem deslogar:

- Movimento PTZ: 8 direcoes, zoom, foco, iris, presets (salvar/ir/apagar)
- Luz e noite: luz branca, infravermelho, modo dia/noite (via configuracao)
- Imagem: brilho, contraste, saturacao, nitidez, espelhar, virar
- Deteccao: movimento, humano, rastreio (via configuracao Detect)
- Audio: volume do alto-falante/microfone (via configuracao), sirene
- Sistema: capacidades reais da camera, reiniciar, sincronizar relogio
- Foto e gravacao local pelo go2rtc/ffmpeg, quando disponiveis

Le a conexao salva pelo conectar-cameras.py (../config-conexao.json) e as
senhas do ../go2rtc.yaml, que ficam so no notebook. Nada e enviado para
fora da rede de casa. Uso: py controlador-cameras.py  (porta 1985)
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import socket
import struct
import subprocess
import sys
import time
import urllib.request
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
PORTA = 1985
GO2RTC = "http://127.0.0.1:1984"

COMANDOS_PTZ = {
    "cima": "DirectionUp", "baixo": "DirectionDown",
    "esquerda": "DirectionLeft", "direita": "DirectionRight",
    "cima-esquerda": "DirectionLeftUp", "cima-direita": "DirectionRightUp",
    "baixo-esquerda": "DirectionLeftDown", "baixo-direita": "DirectionRightDown",
    "zoom-mais": "ZoomTile", "zoom-menos": "ZoomWide",
    "foco-perto": "FocusNear", "foco-longe": "FocusFar",
    "iris-abrir": "IrisLarge", "iris-fechar": "IrisSmall",
    "ir-preset": "GotoPreset", "salvar-preset": "SetPreset",
    "apagar-preset": "ClearPreset",
}

# Secoes de configuracao originais que o controlador pode ler/gravar.
# A camera responde so as que o modelo/firmware realmente tem.
SECOES_CONFIG = [
    "Camera.Param", "Camera.ParamEx", "AVEnc.VideoColor",
    "Simplify.Encode", "Detect", "Alarm.MotionDetect",
    "NetWork.NetCommon", "General.General", "Record.RecordMode",
    "AVEnc.SmartH264V2", "Camera.WhiteLight", "Uart.PTZPreset",
]


def sofia_hash(senha: str) -> str:
    chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    digest = hashlib.md5(senha.encode()).digest()
    return "".join(chars[(digest[i] + digest[i + 1]) % 62] for i in range(0, 16, 2))


class DVRIP:
    """Cliente minimo do protocolo nativo XMeye/Sofia (TCP 34567)."""

    def __init__(self, ip: str, usuario: str, senha: str, porta: int = 34567):
        self.ip, self.usuario, self.senha, self.porta = ip, usuario, senha, porta
        self.sock: socket.socket | None = None
        self.session = 0
        self.seq = 0

    def conectar(self) -> dict:
        self.sock = socket.create_connection((self.ip, self.porta), timeout=8)
        resposta = self._trocar(1000, {
            "EncryptType": "MD5", "LoginType": "DVRIP-Web",
            "PassWord": sofia_hash(self.senha), "UserName": self.usuario,
        })
        if resposta.get("Ret") != 100:
            raise RuntimeError(f"login recusado (Ret {resposta.get('Ret')})")
        self.session = int(str(resposta.get("SessionID", "0")), 16)
        return resposta

    def fechar(self) -> None:
        if self.sock:
            try:
                self.sock.close()
            except OSError:
                pass
            self.sock = None

    def _enviar(self, msgid: int, payload: dict) -> None:
        corpo = json.dumps(payload).encode() + b"\n\x00"
        self.seq += 1
        cabecalho = struct.pack("<BBHIIBBHI", 0xFF, 0, 0, self.session,
                                self.seq, 0, 0, msgid, len(corpo))
        assert self.sock is not None
        self.sock.sendall(cabecalho + corpo)

    def _receber(self) -> tuple[int, dict]:
        assert self.sock is not None
        cabecalho = self._ler_exato(20)
        _, _, _, _, _, _, _, msgid, tamanho = struct.unpack("<BBHIIBBHI", cabecalho)
        corpo = self._ler_exato(tamanho).rstrip(b"\n\x00")
        try:
            return msgid, json.loads(corpo.decode("utf-8", "replace"))
        except json.JSONDecodeError:
            return msgid, {"bruto": corpo[:200].decode("utf-8", "replace")}

    def _ler_exato(self, n: int) -> bytes:
        assert self.sock is not None
        dados = b""
        while len(dados) < n:
            parte = self.sock.recv(n - len(dados))
            if not parte:
                raise ConnectionError("camera fechou a conexao")
            dados += parte
        return dados

    def _trocar(self, msgid: int, payload: dict) -> dict:
        self._enviar(msgid, payload)
        _, resposta = self._receber()
        return resposta

    def comando(self, msgid: int, nome: str, valor=None) -> dict:
        payload: dict = {"Name": nome, "SessionID": hex(self.session)}
        if valor is not None:
            payload[nome] = valor
        return self._trocar(msgid, payload)

    def ptz(self, comando: str, preset: int = 65535, passo: int = 5) -> dict:
        return self.comando(1400, "OPPTZControl", {
            "Command": comando,
            "Parameter": {
                "AUX": {"Number": 0, "Status": "On"},
                "Channel": 0, "MenuOpts": "Enter",
                "POINT": {"bottom": 0, "left": 0, "right": 0, "top": 0},
                "Pattern": "SetBegin", "Preset": preset, "Step": passo,
            },
        })

    def ler_config(self, secao: str) -> dict:
        return self.comando(1042, secao)

    def gravar_config(self, secao: str, valor) -> dict:
        return self.comando(1040, secao, valor)

    def capacidades(self) -> dict:
        return self.comando(1360, "SystemFunction")

    def info_sistema(self) -> dict:
        return self.comando(1020, "SystemInfo")

    def reiniciar(self) -> dict:
        return self.comando(1450, "OPMachine", {"Action": "Reboot"})


def carregar_cameras() -> list[dict]:
    """Cameras salvas + senha lida localmente do go2rtc.yaml."""
    perfil = RAIZ / "config-conexao.json"
    cameras: list[dict] = []
    if perfil.exists():
        dados = json.loads(perfil.read_text(encoding="utf-8"))
        cameras = dados.get("cameras", [])
    senhas: dict[str, tuple[str, str]] = {}
    yaml = RAIZ / "go2rtc.yaml"
    if yaml.exists():
        texto = yaml.read_text(encoding="utf-8")
        for m in re.finditer(r"(?:dvrip|rtsp)://([^:@/]+):([^@/]+)@([\d.]+)", texto):
            senhas[m.group(3)] = (unquote(m.group(1)), unquote(m.group(2)))
        for m in re.finditer(r"user=([^&]+)&password=([^&]+).*?([\d.]+):554", texto):
            senhas.setdefault(m.group(3), (unquote(m.group(1)), unquote(m.group(2))))
    for cam in cameras:
        usuario, senha = senhas.get(cam.get("ip", ""), (cam.get("usuario", "admin"), ""))
        cam["usuario"] = usuario or "admin"
        cam["senha"] = senha
    return cameras


def abrir_camera(numero: int) -> tuple[dict, DVRIP]:
    cameras = carregar_cameras()
    for cam in cameras:
        if int(cam.get("numero", 0)) == numero:
            cliente = DVRIP(cam["ip"], cam.get("usuario", "admin"), cam.get("senha", ""))
            cliente.conectar()
            return cam, cliente
    raise RuntimeError("camera nao encontrada na conexao salva; rode o RENOVAR-CAMERAS.bat primeiro")


def definir_caminho(dados, caminho: str, valor):
    """Define dados['a'][0]['b'] a partir de caminho 'a.0.b'."""
    partes = caminho.split(".")
    atual = dados
    for parte in partes[:-1]:
        atual = atual[int(parte)] if isinstance(atual, list) else atual[parte]
    ultima = partes[-1]
    if isinstance(atual, list):
        atual[int(ultima)] = valor
    else:
        atual[ultima] = valor
    return dados


gravacoes: dict[int, subprocess.Popen] = {}


class Manipulador(BaseHTTPRequestHandler):
    def log_message(self, *args):  # silencioso
        pass

    def _json(self, dados, status: int = 200) -> None:
        corpo = json.dumps(dados, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self) -> None:
        rota = urlparse(self.path)
        if rota.path in ("/", "/painel-controlador.html"):
            arquivo = AQUI / "painel-controlador.html"
            corpo = arquivo.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(corpo)))
            self.end_headers()
            self.wfile.write(corpo)
            return
        if rota.path == "/api/cameras":
            cameras = [{k: v for k, v in c.items() if k != "senha"}
                       for c in carregar_cameras()]
            self._json({"cameras": cameras, "secoes_config": SECOES_CONFIG,
                        "comandos_ptz": sorted(COMANDOS_PTZ)})
            return
        if rota.path == "/api/foto":
            numero = int(parse_qs(rota.query).get("camera", ["1"])[0])
            try:
                url = f"{GO2RTC}/api/frame.jpeg?src=camera{numero}"
                with urllib.request.urlopen(url, timeout=10) as resp:
                    foto = resp.read()
                destino_dir = RAIZ / "fotos"
                destino_dir.mkdir(exist_ok=True)
                nome = f"camera{numero}-{datetime.now():%Y%m%d-%H%M%S}.jpg"
                (destino_dir / nome).write_bytes(foto)
                self.send_response(200)
                self.send_header("Content-Type", "image/jpeg")
                self.send_header("Content-Length", str(len(foto)))
                self.end_headers()
                self.wfile.write(foto)
            except Exception as erro:  # noqa: BLE001
                self._json({"erro": f"foto indisponivel: {erro}"}, 502)
            return
        self._json({"erro": "rota nao encontrada"}, 404)

    def do_POST(self) -> None:
        rota = urlparse(self.path).path
        tamanho = int(self.headers.get("Content-Length", "0"))
        try:
            pedido = json.loads(self.rfile.read(tamanho) or b"{}")
        except json.JSONDecodeError:
            pedido = {}
        numero = int(pedido.get("camera", 1))
        try:
            if rota == "/api/gravar":
                self._gravar(numero, bool(pedido.get("ligar", True)))
                return
            cam, cliente = abrir_camera(numero)
            try:
                if rota == "/api/capacidades":
                    self._json({"camera": cam.get("nome"), "capacidades": cliente.capacidades(),
                                "sistema": cliente.info_sistema()})
                elif rota == "/api/ptz":
                    comando = COMANDOS_PTZ.get(str(pedido.get("comando", "")))
                    if not comando:
                        self._json({"erro": "comando PTZ desconhecido"}, 400)
                        return
                    preset = int(pedido.get("preset", 65535))
                    if pedido.get("parar"):
                        preset = -1
                    resposta = cliente.ptz(comando, preset, int(pedido.get("passo", 5)))
                    self._json({"ok": resposta.get("Ret") in (100, 515), "resposta": resposta})
                elif rota == "/api/config/ler":
                    secao = str(pedido.get("secao", ""))
                    if secao not in SECOES_CONFIG:
                        self._json({"erro": "secao fora da lista permitida"}, 400)
                        return
                    self._json({"secao": secao, "valor": cliente.ler_config(secao)})
                elif rota == "/api/config/gravar":
                    secao = str(pedido.get("secao", ""))
                    caminho = str(pedido.get("caminho", ""))
                    if secao not in SECOES_CONFIG or not caminho:
                        self._json({"erro": "secao/caminho invalido"}, 400)
                        return
                    atual = cliente.ler_config(secao)
                    valor_atual = atual.get(secao)
                    if valor_atual is None:
                        self._json({"erro": "a camera nao tem essa secao", "resposta": atual}, 422)
                        return
                    backup = AQUI / f"backup-config-camera{numero}-{datetime.now():%Y%m%d-%H%M%S}.json"
                    backup.write_text(json.dumps({secao: valor_atual}, ensure_ascii=False, indent=2),
                                      encoding="utf-8")
                    novo = definir_caminho(json.loads(json.dumps(valor_atual)),
                                           caminho, pedido.get("valor"))
                    resposta = cliente.gravar_config(secao, novo)
                    self._json({"ok": resposta.get("Ret") in (100, 515),
                                "backup_local": backup.name, "resposta": resposta})
                elif rota == "/api/reiniciar":
                    self._json({"resposta": cliente.reiniciar()})
                else:
                    self._json({"erro": "rota nao encontrada"}, 404)
            finally:
                cliente.fechar()
        except Exception as erro:  # noqa: BLE001
            self._json({"erro": str(erro)}, 502)

    def _gravar(self, numero: int, ligar: bool) -> None:
        if not ligar:
            processo = gravacoes.pop(numero, None)
            if processo:
                processo.terminate()
            self._json({"ok": True, "gravando": False})
            return
        if numero in gravacoes:
            self._json({"ok": True, "gravando": True})
            return
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            self._json({"erro": "ffmpeg nao encontrado no notebook; gravacao local indisponivel"}, 422)
            return
        destino_dir = RAIZ / "gravacoes"
        destino_dir.mkdir(exist_ok=True)
        destino = destino_dir / f"camera{numero}-{datetime.now():%Y%m%d-%H%M%S}.mp4"
        processo = subprocess.Popen(
            [ffmpeg, "-y", "-i", f"rtsp://127.0.0.1:8554/camera{numero}",
             "-c", "copy", str(destino)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        gravacoes[numero] = processo
        self._json({"ok": True, "gravando": True, "arquivo": destino.name})


def main() -> int:
    cameras = carregar_cameras()
    print("KORVIL Controladores - ENTRADA e VARANDA")
    if not cameras:
        print("Nenhuma conexao salva ainda: rode antes o RENOVAR-CAMERAS.bat.")
    for cam in cameras:
        print(f" - {cam.get('nome')} em {cam.get('ip')}")
    print(f"Painel de controle: http://127.0.0.1:{PORTA}/")
    print("No celular (mesmo Wi-Fi), troque 127.0.0.1 pelo IP do notebook.")
    ThreadingHTTPServer(("0.0.0.0", PORTA), Manipulador).serve_forever()
    return 0


if __name__ == "__main__":
    sys.exit(main())
