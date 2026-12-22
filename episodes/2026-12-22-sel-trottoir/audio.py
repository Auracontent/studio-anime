"""Bruitages narratifs pour « Le sel de Lina » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1657 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
# la nuit : vent froid
place(sfx, wind_loop(F(773) - F(626), 0.5), F(626), 0.25)
# le pivot : les pieds partent
place(sfx, sting(), F(952), 0.4)
# explication
place(sfx, ting(), F(1071), 0.25); place(sfx, ting(), F(1141), 0.25); place(sfx, ting(), F(1199), 0.25)
# résultat doré
place(sfx, ting(), F(1281), 0.3)
write_stems()
