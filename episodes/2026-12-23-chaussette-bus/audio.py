"""Bruitages narratifs pour « La chaussette du bus » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1571 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
# vent léger au début, qui tombe à « le vent tombe », puis qui revient
place(sfx, wind_loop(F(780) - F(0), 0.5), 0, 0.2)
place(sfx, wind_loop(F(1371) - F(1207), 0.7), F(1207), 0.3)
# le moqueur : sting sur la réplique
place(sfx, sting(), F(475), 0.3)
# inquiétude puis pivot de l'explication
place(sfx, sting(), F(958), 0.4)
# explication : tings sur chaque schéma
place(sfx, ting(), F(975), 0.25); place(sfx, ting(), F(1030), 0.25); place(sfx, ting(), F(1085), 0.25)
# la soupe : choc final
place(sfx, sting(), F(1421), 0.3)
write_stems()
