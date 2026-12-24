"""Bruitages narratifs pour « Une tasse sur un banc vide » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1649 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, wind_loop(F(1186), 0.35), 0, 0.12)                     # vent froid sur le quai
place(sfx, thunk(120, 0.2), F(10), 0.25)                          # la tasse se pose
place(sfx, pop(), F(290), 0.2)                                    # les gants tombent sur le banc (plant)
place(sfx, sting(), F(458), 0.3)                                  # la réplique du moqueur
place(sfx, splash(0.5), F(540), 0.14)                             # le café qu'on verse
place(sfx, leaves(0.5), F(600), 0.15)                             # le plaid qui se déplie
place(sfx, crackle(0.7), F(833), 0.3); place(sfx, bonk(), F(840), 0.2)   # la machine s'éteint
for k in range(10): place(sfx, step_tap(), F(990 + k * 11), 0.16)   # pas du cheminot dans la neige
place(sfx, gasp(), F(1075), 0.25)                                 # Odette s'inquiète
place(sfx, creak(0.6, 200), F(1130), 0.2)                         # le levier gelé
place(sfx, sting(), F(1190), 0.35)                                # l'explication : la veste
place(sfx, ting(), F(1330), 0.2)                                  # les gants
place(sfx, crash(0.5), F(1388), 0.3); place(sfx, snap(), F(1385), 0.3)   # la glace éclate, le levier claque
place(sfx, engine(F(60), 60), F(1430), 0.2); place(sfx, ting(), F(1440), 0.2)   # le train repart
place(sfx, sting(), F(1600), 0.22)                                # dernière phrase
write_stems()
