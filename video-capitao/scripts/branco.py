"""Mede quanto de cada still é superfície clara (branco ou papel), para a regra de pelo menos 30%.
Uso: python3 scripts/branco.py <png> [png...]"""
import sys

from PIL import Image

for arquivo in sys.argv[1:]:
    img = Image.open(arquivo).convert("L")
    hist = img.histogram()
    claros = sum(hist[225:])
    print(f"{arquivo}: {100 * claros / (img.width * img.height):.1f}% claro")
