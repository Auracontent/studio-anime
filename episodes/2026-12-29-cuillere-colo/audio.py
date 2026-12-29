"""Bruitages narratifs pour « Elle pose une cuillère en bois en travers de sa casserole » (pas de musique)."""
from synth import *
DUR = 1580 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, bonk(), F(18), 0.14)                                           # la cuillère se pose sur le rebord
for f in (30, 150, 300, 520): place(sfx, crackle(0.6), F(f), 0.05)       # l'eau frémit
place(sfx, ting(), F(285), 0.14)                                          # le couvercle s'accroche au rail
place(sfx, whoosh(0.3), F(578), 0.1)
for f in (560, 640, 700): place(sfx, pop(), F(f), 0.1)                    # la mousse grimpe
place(sfx, pop(), F(770), 0.12)                                           # le téléphone
for k in range(8): place(sfx, bonk(), F(812 + k * 6), 0.1)                # assiettes tapées
place(sfx, gasp(), F(905), 0.2)                                           # Lina retient son souffle
place(sfx, sting(), F(924), 0.18)                                         # pivot : l'explication
for f in (1075, 1100, 1115, 1127): place(sfx, pop(), F(f), 0.16)          # les bulles éclatent sur le bois
place(sfx, whoosh(0.3), F(1146), 0.1); place(sfx, pop(), F(1178), 0.22)   # le ballon est piqué
place(sfx, whoosh(0.3), F(1210), 0.1); place(sfx, ting(), F(1250), 0.16)  # la mousse retombe
place(sfx, bonk(), F(1316), 0.2); place(sfx, crash(), F(1345), 0.14)      # le couvercle saute et retombe
place(sfx, splash(), F(1350), 0.16); place(sfx, gasp(), F(1362), 0.2)     # la mousse inonde
place(sfx, ting(), F(1430), 0.14)                                         # Lina sert
place(sfx, bonk(), F(1530), 0.14); place(sfx, ting(), F(1560), 0.16)      # la cuillère de Maxime
write_stems()
