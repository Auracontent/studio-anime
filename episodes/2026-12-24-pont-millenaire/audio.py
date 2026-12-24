"""Bruitages narratifs pour « Ce pont tangue » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1370 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, wind_loop(F(1204), 0.3), 0, 0.1)                       # vent sur le fleuve
for k in range(8): place(sfx, step_tap(), F(4 + k * 10), 0.14)    # la foule marche
place(sfx, sting(), F(276), 0.32)                                 # soudain, le pont bouge
for k in range(4): place(sfx, creak(0.7, 160 + 20 * k), F(290 + k * 22), 0.18)   # le tablier grince
place(sfx, sting(), F(452), 0.22)                                 # la moquerie
place(sfx, gasp(), F(497), 0.25)                                  # on s'agrippe
for k in range(5): place(sfx, creak(0.8, 140 + 15 * k), F(540 + k * 18), 0.2)
place(sfx, ting(), F(636), 0.3); place(sfx, ting(), F(641), 0.22) # l'ingénieur frappe l'acier
place(sfx, bonk(), F(740), 0.3)                                   # la barrière se pose
place(sfx, sting(), F(792), 0.3)                                  # l'explication
place(sfx, thud(), F(962), 0.3)                                   # le bus freine
place(sfx, creak(0.6, 220), F(965), 0.2)
for k in range(8): place(sfx, step_tap(), F(1020 + k * 9), 0.2)   # pas en rythme
place(sfx, thud(), F(1099), 0.25); place(sfx, thud(), F(1141), 0.3)
place(sfx, crash(0.5), F(1204), 0.22); place(sfx, ting(), F(1212), 0.3)   # les amortisseurs
place(sfx, sting(), F(1290), 0.25)                                # le pont n'était pas cassé
for k in range(6): place(sfx, step_tap(), F(1325 + k * 8), 0.16)
write_stems()
