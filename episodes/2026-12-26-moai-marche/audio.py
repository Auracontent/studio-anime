"""Bruitages narratifs pour « Cette statue de pierre marche debout » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1485 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, wind_loop(DUR), 0, 0.05)                                      # vent de l'île, en continu
place(sfx, sea_loop(DUR), 0, 0.05)                                       # la mer en contrebas
def steps(f0, f1):
    f = f0 + 18
    while f < f1:
        place(sfx, thud(), F(f), 0.14)                                   # chaque coin de la base qui retombe
        f += 18
steps(0, 330); steps(883, 1374); steps(1374, 1485)
for k in range(4): place(sfx, creak(0.3, 140), F(588 + k * 11), 0.16)    # les cordes se tendent
place(sfx, sting(), F(500), 0.18)                                        # « Ton conte a trop dormi au soleil. »
place(sfx, whoosh(0.3), F(656), 0.12)                                    # il ôte son chapeau
place(sfx, sting(), F(752), 0.2)                                         # pivot : « La base est arrondie »
place(sfx, pop(), F(840), 0.22)                                          # la bulle du frigo
for k, f in enumerate([893, 913, 933, 953, 973]): place(sfx, bonk(), F(f), 0.12)   # le frigo bascule de coin en coin
place(sfx, ting(), F(1020), 0.18); place(sfx, ting(), F(1062), 0.18); place(sfx, ting(), F(1092), 0.18)   # la corde qui tire : gauche, droite, arrière
place(sfx, gasp(), F(1282), 0.25); place(sfx, bonk(), F(1318), 0.14)     # le chapeau rattrapé
place(sfx, ting(), F(1336), 0.2)                                         # bouche ouverte
write_stems()
