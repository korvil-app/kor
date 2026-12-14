#!/usr/bin/env python3
"""
KORVIL - Descobrir cameras na rede local (sem subir ate as cameras).

Rode num computador conectado no MESMO Wi-Fi/rede das cameras.
Ele procura aparelhos que respondem nas portas tipicas de camera
XMeye/iCSee/Tris Home: 554 (RTSP), 8899 (ONVIF), 34567 (XMeye/DVRIP), 80.

Nao pede senha, nao envia nada para a internet.
"""
import concurrent.futures
import ipaddress
import socket

PORTAS = {554: "RTSP", 8899: "ONVIF", 34567: "XMeye/DVRIP", 80: "HTTP"}


def ip_local() -> str:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        return "192.168.1.2"
    finally:
        s.close()


def testa(ip: str, porta: int) -> bool:
    try:
        with socket.create_connection((ip, porta), timeout=0.45):
            return True
    except OSError:
        return False


def main() -> None:
    meu_ip = ip_local()
    print("KORVIL - procurando cameras na sua rede...")
    print(f"IP deste computador: {meu_ip}")
    sugestao = ".".join(meu_ip.split(".")[:3]) + ".0/24"
    rede_txt = input(f"Rede para procurar [{sugestao}]: ").strip() or sugestao
    try:
        rede = ipaddress.ip_network(rede_txt, strict=False)
    except ValueError:
        print("Rede invalida. Exemplo certo: 192.168.1.0/24")
        return
    if rede.num_addresses > 1024:
        print("Rede grande demais para esta busca. Use uma rede /24, ex.: 192.168.1.0/24")
        return

    tarefas = [(str(ip), porta) for ip in rede.hosts() for porta in PORTAS]
    achados: dict[str, list[int]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=160) as pool:
        futuros = {pool.submit(testa, ip, porta): (ip, porta) for ip, porta in tarefas}
        for futuro in concurrent.futures.as_completed(futuros):
            ip, porta = futuros[futuro]
            if futuro.result():
                achados.setdefault(ip, []).append(porta)

    linhas = []
    print()
    if not achados:
        print("Nenhum aparelho respondeu nas portas de camera.")
        print("Confira: cameras ligadas, conectadas no Wi-Fi e computador na mesma rede.")
        linhas.append("Nenhuma camera encontrada.")
    else:
        print("Aparelhos encontrados (os com 554/8899/34567 sao provaveis cameras):")
        for ip in sorted(achados, key=lambda x: tuple(int(p) for p in x.split("."))):
            portas = sorted(achados[ip])
            provavel = any(p in portas for p in (554, 8899, 34567))
            marca = "  <-- PROVAVEL CAMERA" if provavel else ""
            detalhe = ", ".join(f"{p} ({PORTAS[p]})" for p in portas)
            texto = f"{ip}: {detalhe}{marca}"
            print(" -", texto)
            linhas.append(texto)

    with open("resultado-descoberta.txt", "w", encoding="utf-8") as f:
        f.write("\n".join(linhas) + "\n")
    print()
    print("Resultado salvo em resultado-descoberta.txt")
    print("Guarde os IPs das duas cameras para o passo de configuracao.")
    input("Aperte Enter para fechar...")


if __name__ == "__main__":
    main()
