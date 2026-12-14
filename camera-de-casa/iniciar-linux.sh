#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if [ ! -x ./go2rtc ]; then
  echo "Baixando a ponte de video oficial go2rtc..."
  curl -L "https://github.com/AlexxIT/go2rtc/releases/latest/download/go2rtc_linux_amd64" -o go2rtc
  chmod +x go2rtc
fi

if [ ! -f go2rtc.yaml ]; then
  echo "Primeira vez: vamos configurar as cameras."
  python3 configurar-cameras.py
fi

echo "Ligando a ponte de video KORVIL..."
echo "Deixe este terminal aberto enquanto usa o painel."
echo "Abra o arquivo painel.html no navegador."
exec ./go2rtc
