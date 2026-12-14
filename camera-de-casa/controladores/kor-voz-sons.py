#!/usr/bin/env python3
"""K-O.R APP (cameras de casa) - voz, sons, musicas e despertador.

Servidor local na porta 1986. Envia audio para o alto-falante da camera
pelo go2rtc (canal de voz DVRIP), quando o modelo responde a esse canal:
  POST /api/falar  {"camera":1,"texto":"..."}       voz sintetizada
  POST /api/som    {"camera":1,"tipo":"sirene"}     sirene/alerta
  POST /api/musica {"camera":1,"url":"https://..."} musica/radio
  POST /api/parar  {"camera":1}
  POST /api/alarme {"camera":1,"hora":"07:00","texto":"Bom dia"}
  GET  /api/alarmes
"""
from __future__ import annotations
import json, math, platform, shutil, struct, subprocess, sys, threading, time
import urllib.parse, urllib.request, wave
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

AQUI = Path(__file__).resolve().parent
GO2RTC = "http://127.0.0.1:1984"
ARQUIVO_ALARMES = AQUI / "alarmes-locais.json"


def enviar_audio(camera: int, fonte: str) -> dict:
    src = f"ffmpeg:{fonte}#audio=pcma#input=file"
    url = GO2RTC + "/api/streams?" + urllib.parse.urlencode(
        {"dst": f"camera{camera}", "src": src})
    pedido = urllib.request.Request(url, data=b"", method="POST")
    with urllib.request.urlopen(pedido, timeout=15) as resp:
        return {"ok": True, "status": resp.status}


def parar_audio(camera: int) -> dict:
    url = GO2RTC + "/api/streams?" + urllib.parse.urlencode(
        {"dst": f"camera{camera}", "src": ""})
    pedido = urllib.request.Request(url, data=b"", method="POST")
    with urllib.request.urlopen(pedido, timeout=15) as resp:
        return {"ok": True, "status": resp.status}


def gerar_voz(texto: str) -> Path:
    destino = AQUI / "voz-temporaria.wav"
    sistema = platform.system()
    if sistema == "Windows":
        script = (
            "Add-Type -AssemblyName System.Speech;"
            "$v=New-Object System.Speech.Synthesis.SpeechSynthesizer;"
            f"$v.SetOutputToWaveFile('{destino}');"
            "$v.Speak([Console]::In.ReadToEnd());$v.Dispose()")
        subprocess.run(["powershell", "-NoProfile", "-Command", script],
                       input=texto, text=True, timeout=60, check=True)
    elif shutil.which("espeak-ng"):
        subprocess.run(["espeak-ng", "-v", "pt-br", "-w", str(destino), texto],
                       timeout=60, check=True)
    elif shutil.which("espeak"):
        subprocess.run(["espeak", "-v", "pt", "-w", str(destino), texto],
                       timeout=60, check=True)
    elif sistema == "Darwin" and shutil.which("say"):
        subprocess.run(["say", "-o", str(destino), texto], timeout=60, check=True)
    else:
        raise RuntimeError("voz sintetizada nao encontrada no notebook (espeak-ng)")
    return destino


def gerar_sirene() -> Path:
    destino = AQUI / "sirene-temporaria.wav"
    taxa = 8000
    with wave.open(str(destino), "wb") as arq:
        arq.setnchannels(1); arq.setsampwidth(2); arq.setframerate(taxa)
        quadros = bytearray()
        for i in range(taxa * 6):
            freq = 700 + 500 * math.sin(2 * math.pi * i / taxa)
            valor = int(12000 * math.sin(2 * math.pi * freq * i / taxa))
            quadros += struct.pack("<h", valor)
        arq.writeframes(bytes(quadros))
    return destino


def carregar_alarmes() -> list:
    if ARQUIVO_ALARMES.exists():
        return json.loads(ARQUIVO_ALARMES.read_text(encoding="utf-8"))
    return []


def salvar_alarmes(alarmes: list) -> None:
    ARQUIVO_ALARMES.write_text(json.dumps(alarmes, ensure_ascii=False, indent=2),
                               encoding="utf-8")


def vigiar_alarmes() -> None:
    disparados = set()
    while True:
        agora = datetime.now()
        chave_minuto = agora.strftime("%Y-%m-%d %H:%M")
        for alarme in carregar_alarmes():
            chave = chave_minuto + str(alarme)
            if alarme.get("hora") == agora.strftime("%H:%M") and chave not in disparados:
                disparados.add(chave)
                try:
                    texto = alarme.get("texto") or "Alarme do KOR"
                    enviar_audio(int(alarme.get("camera", 1)), str(gerar_voz(texto)))
                except Exception as erro:  # noqa: BLE001
                    print("alarme falhou:", erro)
        time.sleep(20)


class Manipulador(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def _json(self, dados, status=200):
        corpo = json.dumps(dados, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers(); self.wfile.write(corpo)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        self.end_headers()

    def do_GET(self):
        if self.path == "/api/alarmes":
            self._json({"alarmes": carregar_alarmes()})
        else:
            self._json({"erro": "rota nao encontrada"}, 404)

    def do_POST(self):
        tamanho = int(self.headers.get("Content-Length", "0"))
        try:
            pedido = json.loads(self.rfile.read(tamanho) or b"{}")
        except json.JSONDecodeError:
            pedido = {}
        camera = int(pedido.get("camera", 1))
        try:
            if self.path == "/api/falar":
                arquivo = gerar_voz(str(pedido.get("texto", ""))[:300])
                self._json(enviar_audio(camera, str(arquivo)))
            elif self.path == "/api/som":
                self._json(enviar_audio(camera, str(gerar_sirene())))
            elif self.path == "/api/musica":
                url = str(pedido.get("url", ""))
                if not url.startswith(("http://", "https://")):
                    self._json({"erro": "informe o link da musica/radio"}, 400); return
                self._json(enviar_audio(camera, url))
            elif self.path == "/api/parar":
                self._json(parar_audio(camera))
            elif self.path == "/api/alarme":
                alarmes = carregar_alarmes()
                alarmes.append({"camera": camera, "hora": str(pedido.get("hora", "")),
                                "texto": str(pedido.get("texto", "Bom dia"))})
                salvar_alarmes(alarmes)
                self._json({"ok": True, "alarmes": alarmes})
            else:
                self._json({"erro": "rota nao encontrada"}, 404)
        except Exception as erro:  # noqa: BLE001
            self._json({"erro": str(erro)}, 502)


def main() -> int:
    threading.Thread(target=vigiar_alarmes, daemon=True).start()
    print("KOR voz e sons na porta 1986 (cameras ENTRADA e VARANDA)")
    ThreadingHTTPServer(("0.0.0.0", 1986), Manipulador).serve_forever()
    return 0


if __name__ == "__main__":
    sys.exit(main())
