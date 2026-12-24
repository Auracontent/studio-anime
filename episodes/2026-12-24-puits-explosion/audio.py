"""Bruitages narratifs pour « Un puits en feu : on l'éteint avec une bombe » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1368 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, crackle(F(1146)), 0, 0.3)                              # la flamme rugit jusqu'à l'explosion
place(sfx, wind_loop(F(1140), 0.4), 0, 0.12)                      # vent du désert
place(sfx, engine(F(790) - F(47), 60), F(47), 0.22)               # le bulldozer avance
place(sfx, sting(), F(404), 0.3)                                  # la réplique du moqueur
place(sfx, splash(0.9), F(516), 0.18); place(sfx, splash(0.9), F(548), 0.16)   # jets d'eau sur le bouclier
place(sfx, step_tap(), F(600), 0.2); place(sfx, step_tap(), F(612), 0.2); place(sfx, step_tap(), F(624), 0.2); place(sfx, step_tap(), F(636), 0.2)
place(sfx, creak(0.7, 160), F(770), 0.22)                         # le bouclier chauffe
place(sfx, sting(), F(858), 0.4)                                  # pivot : « Le truc, »
place(sfx, ting(), F(876), 0.25); place(sfx, ting(), F(955), 0.25); place(sfx, ting(), F(995), 0.25)   # schéma : air, onde
place(sfx, whistle(1.0), F(1052), 0.12)                           # on souffle sur la bougie
place(sfx, boom(), F(1146), 0.5); place(sfx, crash(1.4), F(1150), 0.25)   # Boum
place(sfx, sting(), F(1310), 0.22)                                # dernière phrase
write_stems()
