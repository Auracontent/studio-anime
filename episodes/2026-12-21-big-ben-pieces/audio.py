"""Bruitages narratifs pour « Big Ben : le balancier réglé avec des pièces » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1357 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
# tic du balancier toutes les 1,67 s (100 images), discret
for k in range(0, 1357, 100):
    place(sfx, click(), F(k + 12), 0.14)
# pièces posées
place(sfx, ting(), F(326), 0.35); place(sfx, ting(), F(531), 0.35)
# pivot : le centre de masse monte
place(sfx, sting(), F(788), 0.4)
# la bulle, le mois, le résultat
place(sfx, pop(), F(862), 0.3); place(sfx, pop(), F(1010), 0.3)
place(sfx, ting(), F(1160), 0.4); place(sfx, thunk(60, 0.4), F(1217), 0.4)
write_stems()
