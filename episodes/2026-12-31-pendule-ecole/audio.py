"""Bruitages narratifs pour « Elle recule la pendule de l'école » (pas de musique)."""
from synth import *
DUR = 1607 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
for f in (20, 45, 70, 170, 190): place(sfx, ting(), F(f), 0.09)           # l'aiguille glisse, tic-tac
place(sfx, bonk(), F(200), 0.12)                                          # elle descend de la chaise
place(sfx, whoosh(0.3), F(440), 0.1); place(sfx, crackle(0.6), F(500), 0.08)   # craie sur le tableau
place(sfx, pop(), F(570), 0.12)                                           # le goûter posé
place(sfx, whoosh(0.3), F(556), 0.1)
place(sfx, bonk(), F(745), 0.1)                                           # le carnet se referme
place(sfx, crackle(1.2), F(800), 0.1)                                     # le moteur gronde au loin
place(sfx, gasp(), F(880), 0.18)                                          # Anaïs serre les poings
place(sfx, sting(), F(921), 0.18)                                         # pivot : l'explication
place(sfx, ting(), F(960), 0.14); place(sfx, whoosh(0.3), F(1000), 0.1)
place(sfx, ting(), F(1100), 0.14); place(sfx, bonk(), F(1120), 0.12)      # porte qui se ferme
place(sfx, ting(), F(1200), 0.16)
place(sfx, whoosh(0.3), F(1231), 0.1); place(sfx, crackle(0.8), F(1245), 0.1); place(sfx, bonk(), F(1275), 0.14)   # le bus freine
for k in range(8): place(sfx, bonk(), F(1292 + k * 4), 0.06)             # le nouveau court
place(sfx, bonk(), F(1345), 0.14)                                         # il passe la porte
for k in range(6): place(sfx, bonk(), F(1370 + k * 12), 0.07)            # Basile essoufflé
place(sfx, gasp(), F(1492), 0.2)                                          # 8 h 27
place(sfx, bonk(), F(1540), 0.14); place(sfx, bonk(), F(1578), 0.12)      # la chaise glisse
place(sfx, ting(), F(1598), 0.16)                                         # Anaïs monte
write_stems()
