#!/usr/bin/env python3
"""Planches du catalogue des modèles 3D, avec le nom sous chaque image (une planche par pack) :
  SIZE=300x300 node tools/render.mjs episodes/_catalogue-modeles /tmp/cat "0-<n-1>"
  python3 tools/models_sheet.py /tmp/cat engine/models
-> engine/models/catalogue-<pack>.jpg (à lire avec Read pour choisir les objets d'un décor)."""
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
PACKS = ['meubles', 'cuisine', 'donjon']
names = []
for p in PACKS:
    names += [(p, k) for k in json.load(open(os.path.join(out, f'{p}.json')))]
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except OSError: font = ImageFont.load_default()
C, S, LBL = 10, 200, 22
for p in PACKS:
    idx = [i for i, (q, _) in enumerate(names) if q == p]
    rows = (len(idx) + C - 1) // C
    sh = Image.new('RGB', (C * S, rows * (S + LBL)), 'white'); d = ImageDraw.Draw(sh)
    for j, i in enumerate(idx):
        f = os.path.join(src, f'f{i:04d}.jpg')
        if not os.path.exists(f): continue
        x, y = (j % C) * S, (j // C) * (S + LBL)
        sh.paste(Image.open(f).resize((S, S)), (x, y))
        d.text((x + 4, y + S + 3), names[i][1][:26], fill='black', font=font)
    sh.save(os.path.join(out, f'catalogue-{p}.jpg'), quality=80)
    print(p, len(idx))
