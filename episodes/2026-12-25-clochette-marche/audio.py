"""Bruitages narratifs pour « Elle attache une clochette à son frère » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1602 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
for k in range(6): place(sfx, ting(), F(2 + k * 10), 0.16)              # la clochette de Léo qui court (accroche)
place(sfx, pop(), F(70), 0.2)                                           # Nora noue la clochette
place(sfx, wind_loop(F(1602), 0.2), 0, 0.05)                            # air froid du soir
for k in range(8): place(sfx, step_tap(), F(210 + k * 9), 0.12)         # Léo court dans la foule
place(sfx, ting(), F(222), 0.14); place(sfx, ting(), F(240), 0.14); place(sfx, ting(), F(262), 0.14)
place(sfx, sting(), F(345), 0.22)                                       # « Tu promènes une vache ? »
place(sfx, pop(), F(412), 0.25); place(sfx, ting(), F(418), 0.3)        # la deuxième clochette
for k in range(5): place(sfx, ting(), F(480 + k * 9), 0.2)              # Théo imite le tintement
place(sfx, bonk(), F(560), 0.18)                                        # le pari, la tasse
for k in range(4): place(sfx, brass([261, 329, 392], 0.5), F(650 + k * 18), 0.14)   # la fanfare
place(sfx, drum('kick'), F(646), 0.2)
for k in range(6): place(sfx, drum('kick' if k % 2 == 0 else 'snare'), F(650 + k * 15), 0.13)
place(sfx, sting(), F(790), 0.32); place(sfx, gasp(), F(792), 0.25)     # Léo a disparu
place(sfx, gasp(), F(850), 0.15)                                        # Théo perdu
place(sfx, sting(), F(945), 0.2)                                        # Nora inquiète
place(sfx, ting(), F(1110), 0.22); place(sfx, ting(), F(1130), 0.18)    # l'oreille sait d'où vient le son
place(sfx, ting(), F(1163), 0.3); place(sfx, ting(), F(1180), 0.3); place(sfx, ting(), F(1196), 0.3)   # le téléphone sous le coussin
place(sfx, ting(), F(1266), 0.4); place(sfx, ting(), F(1284), 0.4)      # ding, ding
for k in range(5): place(sfx, ting(), F(1300 + k * 10), 0.18)
for k in range(8): place(sfx, step_tap(), F(1352 + k * 5), 0.16)        # Nora fonce
for k in range(6): place(sfx, ting(), F(1400 + k * 8), 0.3)             # Léo agite sa clochette, tout fier
for k in range(6): place(sfx, step_tap(), F(1495 + k * 9), 0.14)        # Théo suit le son
place(sfx, pop(), F(1562), 0.25); place(sfx, ting(), F(1568), 0.35)     # la clochette à son écharpe
for k in range(4): place(sfx, ting(), F(1580 + k * 7), 0.22)
write_stems()
