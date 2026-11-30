#!/usr/bin/env python3
"""Contrôle des DÉCORS d'images fixes, comparé à la référence (mesures prises sur 1 238 images de Shorts de la référence) :
des couleurs variées, assez de détails, pas de grandes zones vides ou floues, pas de vert qui domine.
  python3 tools/decor_qa.py /tmp/stills                  (dossier d'images f*.jpg rendues par render.mjs)
  python3 tools/decor_qa.py episodes/<slug>/stills.jpg   (planche de sheet.py : vignettes 270x480)
  python3 tools/decor_qa.py episodes/<slug>/out/x.mp4    (une image toutes les 2 s)
Écrit le tableau image par image et un résumé. Ne bloque rien (code de sortie 0). Utilisé aussi par tools/qa.py.

Mesures (image réduite à 270x480) et cibles (bande 10 %-90 % de la référence, médiane entre crochets) :
  couleur dominante : part de la teinte la plus fréquente parmi les pixels colorés     ≤ 0.80   [ref 0.52]  (plus = image d'une seule couleur)
  zones vides       : part des carrés de 30 px presque unis (mur nu, ciel, gros flou)  ≤ 0.35   [ref 0.16]
  détails           : part des pixels sur un contour net (objets, encrage)              ≥ 0.025  [ref 0.05]
  vert              : part des pixels colorés dans les verts                             ≤ 0.30   [ref 0.01]
  saturation        : moyenne                                                            ≥ 0.30   [ref 0.45]
"""
import sys, os, glob, subprocess, tempfile
import numpy as np
from PIL import Image

TARGETS = {   # name: (label, op, limit, reference median)
    'dom': ('couleur dominante', '<=', 0.80, 0.52),
    'flat': ('zones vides ou floues', '<=', 0.35, 0.16),
    'detail': ('détails', '>=', 0.025, 0.05),
    'green': ('vert', '<=', 0.30, 0.01),
    'sat': ('saturation', '>=', 0.30, 0.45),
}
FIX = {
    'dom': 'varie les couleurs du décor (murs, sol, objets, costumes de couleurs franches et différentes)',
    'flat': "remplis le fond (meubles, objets, cadres, étagères : engine/library/interieur.js, models.js) et réduis le flou / l'objet flou au premier plan",
    'detail': "ajoute des objets dans le champ, derrière les personnages ; rapproche la caméra d'un décor habillé",
    'green': "le vert ne doit pas dominer : sol, murs ou ciel d'une autre couleur, végétation en touches",
    'sat': 'couleurs plus franches (ambiance plus chaude, costumes et murs saturés)',
}


def metrics(im):
    im = im.convert('RGB').resize((270, 480))
    hsv = np.asarray(im.convert('HSV')).astype(float) / 255
    h, s, v = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
    col = (s > 0.25) & (v > 0.2)
    green = float(((h > 70) & (h < 170) & col).sum() / max(1, col.sum()))
    hist = np.histogram(h[col], bins=12, range=(0, 360))[0]
    dom = float(hist.max() / max(1, hist.sum()))
    g = np.asarray(im.convert('L')).astype(float)
    grad = np.hypot(np.abs(np.diff(g, axis=1))[:-1], np.abs(np.diff(g, axis=0))[:, :-1])
    detail = float((grad > 40).mean())
    B, flat, n = 30, 0, 0
    for y in range(0, 480 - B + 1, B):
        for x in range(0, 270 - B + 1, B):
            n += 1; flat += g[y:y + B, x:x + B].std() < 5
    return {'sat': float(s.mean()), 'green': green, 'dom': dom, 'detail': detail, 'flat': flat / n}


def fails(m):
    return [k for k, (_, op, lim, _) in TARGETS.items() if (m[k] > lim if op == '<=' else m[k] < lim)]


def load(src):
    """-> list of (label, PIL image)"""
    if os.path.isdir(src):
        return [(os.path.basename(f), Image.open(f)) for f in sorted(glob.glob(os.path.join(src, 'f*.jpg')) + glob.glob(os.path.join(src, 'f*.png')))]
    if src.lower().endswith(('.mp4', '.mov', '.webm')):
        d = tempfile.mkdtemp()
        subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', 'fps=0.5,scale=270:480', os.path.join(d, 's%03d.jpg')], check=True)
        return [(f'{2 * i} s', Image.open(f)) for i, f in enumerate(sorted(glob.glob(os.path.join(d, 's*.jpg'))))]
    im = Image.open(src).convert('RGB'); W, H = im.size
    tw, th = (270, 480) if W % 270 == 0 else (180, 320)
    out = []
    for y in range(0, H - th + 1, th):
        for x in range(0, W - tw + 1, tw):
            t = im.crop((x, y, x + tw, y + th))
            if np.asarray(t).std() > 3: out.append((f'vignette {len(out) + 1}', t))
    return out


def check(items):
    """items: list of (label, image) -> (summary rows [(name, state, value, target)], per-frame lines, frames that fail)"""
    M = [(lab, metrics(im)) for lab, im in items]
    if not M: return [], [], []
    rows, bad = [], []
    for k, (label, op, lim, ref) in TARGETS.items():
        vals = [m[k] for _, m in M]; nb = [lab for lab, m in M if k in fails(m)]
        share = len(nb) / len(M)
        rows.append((f'Décor : {label}', 'OK' if share <= 0.25 else 'A REVOIR', f'médiane {np.median(vals):.2f}, {len(nb)}/{len(M)} images hors cible',
                     f'{op} {lim} sur 75 % des images (référence {ref}){"" if share <= 0.25 else " -> " + FIX[k]}'))
    lines = []
    for lab, m in M:
        f = fails(m)
        if f: bad.append(lab)
        lines.append(f"| {lab} | {m['dom']:.2f} | {m['flat']:.2f} | {m['detail']:.3f} | {m['green']:.2f} | {m['sat']:.2f} | {'OK' if not f else 'A REVOIR : ' + ', '.join(TARGETS[k][0] for k in f)} |")
    return rows, lines, bad


if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    rows, lines, bad = check(load(sys.argv[1]))
    print('# Contrôle des décors\n\n| Point | État | Mesure | Cible |\n| --- | --- | --- | --- |')
    for r in rows: print('| ' + ' | '.join(r) + ' |')
    print('\n| Image | couleur dominante ≤0.80 | zones vides ≤0.35 | détails ≥0.025 | vert ≤0.30 | saturation ≥0.30 | État |\n| --- | --- | --- | --- | --- | --- | --- |')
    print('\n'.join(lines))
    print(f'\n**{len(bad)} image(s) à revoir**' + (' : ' + ', '.join(bad) if bad else ''))
