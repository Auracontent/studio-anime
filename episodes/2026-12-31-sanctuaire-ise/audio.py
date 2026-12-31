"""Bruitages narratifs pour « Le temple qu'on détruit tous les vingt ans » (pas de musique)."""
from synth import *
DUR = 1563 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
for k in range(6): place(sfx, bonk(), F(10 + k * 20), 0.07)               # les charpentiers marchent avec la poutre
place(sfx, thud(), F(125), 0.16)                                          # la poutre sur les tréteaux
place(sfx, whoosh(0.3), F(150), 0.1)                                      # la grue monte sur la forêt
place(sfx, crackle(1.2), F(300), 0.12); place(sfx, thud(), F(330), 0.14)  # le toit se démonte
place(sfx, gasp(), F(380), 0.16)                                          # le visiteur lève les bras
for k in range(9): place(sfx, crackle(0.25), F(486 + k * 12), 0.08)       # le rabot, les copeaux
place(sfx, ting(), F(800), 0.12)                                          # la photo
place(sfx, thud(), F(968), 0.16)                                          # première poutre posée sur le gravier
place(sfx, sting(), F(994), 0.18)                                         # pivot : l'explication
place(sfx, ting(), F(1060), 0.12); place(sfx, ting(), F(1180), 0.12)
for k in range(5): place(sfx, bonk(), F(1268 + k * 14), 0.11)             # le temple neuf se monte
place(sfx, ting(), F(1330), 0.14)
place(sfx, gasp(), F(1445), 0.18)                                         # la photo date déjà
place(sfx, ting(), F(1500), 0.1)                                          # le gravier attend
write_stems()
