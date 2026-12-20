"""Bruitages narratifs de « La boule de Taipei » (1574 images, pas de musique). Les bruitages de mouvement sont automatiques."""
from synth import *
DUR = 1574 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
place(sfx, ting(), F(154), 0.3)     # carte « 660 t »
place(sfx, sting(), F(662), 0.35)   # le typhon frappe
place(sfx, ting(), F(1314), 0.3)    # « En dessous »
place(sfx, sting(), F(1556), 0.35)  # dernière phrase
write_stems()
