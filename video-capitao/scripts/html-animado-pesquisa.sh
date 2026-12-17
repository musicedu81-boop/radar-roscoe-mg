#!/usr/bin/env bash
# Gera a pasta do HTML animado da pesquisa Presságio 360 (player no navegador, 16:9 e 9:16).
# Uso: scripts/html-animado-pesquisa.sh <pasta-saida>
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:?pasta de saída}"
rm -rf "$OUT" && mkdir -p "$OUT"
npx esbuild src/pressagio/player/pagina.tsx --bundle --minify --format=esm --jsx=automatic \
  --loader:.json=json --define:process.env.NODE_ENV='"production"' --outfile="$OUT/pesquisa.js" --log-level=warning
mkdir -p "$OUT/pressagio" "$OUT/apresentacao"
cp -r public/pressagio/fonts public/pressagio/narracao public/pressagio/trilha.wav "$OUT/pressagio/"
cp public/apresentacao/grao.png public/apresentacao/sfx-*.wav "$OUT/apresentacao/"
cat > "$OUT/index.html" <<'HTML'
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Presságio 360 · Por que pesquisar em 2027</title>
<style>html,body{margin:0;background:#0B1530}</style>
</head>
<body><div id="raiz"></div><script type="module" src="pesquisa.js"></script></body>
</html>
HTML
cat > "$OUT/LEIA-ME.txt" <<'TXT'
Presságio 360 · HTML animado

Esta pasta toca a apresentação animada no navegador (16:9 ou 9:16, com narração e trilha).
O navegador precisa abrir a pasta por um servidor local (abrir o index.html com dois cliques não
carrega o áudio nem as fontes).

Com Node instalado:   npx serve .     e abra o endereço que aparecer.
Com Python:           python -m http.server 8000     e abra http://localhost:8000

Também pode ser publicada como site estático (Netlify, Vercel, GitHub Pages).
TXT
echo "HTML animado: $OUT"
