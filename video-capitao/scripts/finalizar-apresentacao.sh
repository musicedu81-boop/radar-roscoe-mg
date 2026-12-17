#!/usr/bin/env bash
# Renderiza uma apresentação em motion e masteriza o MP4.
# Uso: scripts/finalizar-apresentacao.sh [saida.mp4]
# Padrão: o planejamento (ApresentacaoPlano). Para a pesquisa Presságio 360:
#   COMP=PesquisaPressagio NARRACAO_JSON=src/pressagio/narracao.json PARTES_DIR=out/partes-pesquisa \
#   scripts/finalizar-apresentacao.sh out/pesquisa-pressagio.mp4
#
# O vídeo sai em partes (out/partes/v-<ini>-<fim>.mp4), sem áudio. Parte que já existe é
# reaproveitada: apague a parte da cena que mudou para refazer só ela. O áudio (narração,
# trilha com ducking e efeitos) sai inteiro de uma vez, para não ter emenda.
# Partes: PARTES="0-2393 2394-4499 4500-5759" scripts/finalizar-apresentacao.sh
# WebGL por software (cenas em 3D) exige --gl=swangle. Aponte REMOTION_BROWSER para um
# Chromium local quando o do Remotion não estiver disponível.
set -euo pipefail
cd "$(dirname "$0")/.."

COMP="${COMP:-ApresentacaoPlano}"
NARRACAO_JSON="${NARRACAO_JSON:-src/apresentacao/narracao.json}"
P="${PARTES_DIR:-out/partes}"
OUT="${1:-out/apresentacao-plano.mp4}"
PRESET="${PRESET:-slow}"
CONC="${CONC:-2}"
TOTAL=$(node -e "const n=require('./'+process.argv[1]);console.log(n.cenas.reduce((s,c)=>s+c.compassos*60,0))" "$NARRACAO_JSON")
PARTES="${PARTES:-0-$((TOTAL - 1))}"
mkdir -p "$P" "$(dirname "$OUT")"
BROWSER=()
if [ -n "${REMOTION_BROWSER:-}" ]; then
  BROWSER=(--browser-executable="$REMOTION_BROWSER")
fi

: > "$P/lista.txt"
for parte in $PARTES; do
  arq="$P/v-${parte}.mp4"
  if [ ! -s "$arq" ]; then
    echo "Renderizando quadros ${parte}..."
    npx remotion render src/index.ts "$COMP" "$arq.tmp.mp4" --frames="$parte" --muted \
      --codec=h264 --crf=16 --x264-preset=slow --gl=swangle --concurrency="$CONC" --log=error \
      ${BROWSER[@]+"${BROWSER[@]}"}
    mv "$arq.tmp.mp4" "$arq"
  fi
  echo "file '$(basename "$arq")'" >> "$P/lista.txt"
done

if [ ! -s "$P/audio.wav" ]; then
  echo "Renderizando o áudio..."
  npx remotion render src/index.ts "$COMP" "$P/audio.tmp.wav" --codec=wav \
    --gl=swangle --concurrency="$CONC" --log=error ${BROWSER[@]+"${BROWSER[@]}"}
  mv "$P/audio.tmp.wav" "$P/audio.wav"
fi

# Ganho para -14,5 LUFS integrado e limitador com compensação de atraso (latency=1: a voz não
# sai de sincronia com a legenda). O limitador trabalha em 4x a taxa de amostragem para segurar
# também os picos entre amostras (sibilantes da voz com brilho): pico real fica abaixo de -1 dBFS.
I=$(ffmpeg -hide_banner -nostats -i "$P/audio.wav" -af ebur128 -f null - 2>&1 |
  awk '/Integrated loudness:/{getline; print $2}' | tail -1)
GANHO=$(python3 -c "print(round(-14.5 - ($I), 2))")
echo "Loudness bruto: $I LUFS, ganho: $GANHO dB"

ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$P/lista.txt" \
  -i "$P/audio.wav" -map 0:v -map 1:a \
  -c:v libx264 -preset "$PRESET" -crf "${CRF:-19}" -profile:v high -pix_fmt yuv420p \
  -af "volume=${GANHO}dB,aresample=192000,alimiter=limit=0.80:attack=5:release=50:level=false:latency=1,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
echo "Pronto: $OUT"
