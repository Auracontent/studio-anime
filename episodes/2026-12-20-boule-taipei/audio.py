"""Bruitages narratifs de « La boule de Taipei » (1520 images, pas de musique). Les bruitages de mouvement sont automatiques."""
from synth import *
DUR = 1520 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
place(sfx, ting(), F(160), 0.3)     # carte « 660 t »
place(sfx, sting(), F(612), 0.35)   # le typhon frappe
place(sfx, ting(), F(1268), 0.3)    # « En dessous »
place(sfx, sting(), F(1498), 0.35)  # dernière phrase
write_stems()
