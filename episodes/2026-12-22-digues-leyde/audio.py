"""Bruitages narratifs pour « Leyde » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1547 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
# la brèche (accroche) et son vent d'eau
place(sfx, sea_loop(F(41), 0.5), 0, 0.25)
place(sfx, thunder(), F(350), 0.3)
# le moqueur : sting sur la réplique, puis le pivot de l'explication
place(sfx, sting(), F(626), 0.3)
place(sfx, sting(), F(928), 0.4)
# explication : tings sur chaque schéma
place(sfx, ting(), F(950), 0.25); place(sfx, ting(), F(1040), 0.25); place(sfx, ting(), F(1070), 0.25)
# le vent tourne, la mer monte
place(sfx, wind_loop(F(1300) - F(1193), 0.6), F(1193), 0.3)
place(sfx, sea_loop(F(1354) - F(1193), 0.6), F(1193), 0.25)
# fin : crépitement du feu
place(sfx, crackle(F(1547) - F(1425)), F(1425), 0.2)
write_stems()
