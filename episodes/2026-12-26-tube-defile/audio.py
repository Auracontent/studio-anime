"""Bruitages narratifs pour « Un tube en carton au-dessus de la foule » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1663 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, leaves(F(1663)), 0, 0.04)                                    # foule : souffle continu et léger
place(sfx, whoosh(0.5), F(4), 0.12)                                     # le tube qui monte au-dessus des têtes
place(sfx, sting(), F(465), 0.2)                                        # « Joli faux télescope ! »
place(sfx, snap(), F(495), 0.14); place(sfx, click(), F(512), 0.18); place(sfx, pop(), F(516), 0.2)   # scotch + miroir collé au bas
for k in range(4): place(sfx, bonk(), F(600 + k * 14), 0.1)             # Enzo tape sur sa baguette
place(sfx, snap(), F(664), 0.14); place(sfx, click(), F(684), 0.18); place(sfx, ting(), F(694), 0.3)  # second miroir, éclat
place(sfx, pop(), F(745), 0.22)                                         # la glace
for k in range(4): place(sfx, brass([261, 329, 392], 0.5), F(812 + k * 18), 0.14)   # la fanfare
for k in range(10): place(sfx, drum('kick' if k % 2 == 0 else 'snare'), F(808 + k * 15), 0.1)
for k in range(5): place(sfx, creak(0.3, 160), F(872 + k * 11), 0.16)   # le pliant qui tremble
place(sfx, sting(), F(995), 0.2)                                        # Malo n'a plus l'air tranquille
for k in range(3): place(sfx, ting(), F(1100 + k * 40), 0.2)            # le rayon rebondit
place(sfx, ting(), F(1190), 0.25); place(sfx, ting(), F(1230), 0.25)    # par-dessus les têtes
place(sfx, pop(), F(1258), 0.25)                                        # la bulle du rétro
place(sfx, click(), F(1345), 0.25)                                      # le miroir qu'on penche
place(sfx, gasp(), F(1398), 0.25); place(sfx, ting(), F(1402), 0.3)     # Mamie voit
for k in range(4): place(sfx, brass([330, 392, 494], 0.5), F(1440 + k * 20), 0.14)   # les trompettes dans le miroir
place(sfx, bonk(), F(1590), 0.15)                                       # Enzo déconfit
place(sfx, ting(), F(1620), 0.2)                                        # « demander le tube »
write_stems()
