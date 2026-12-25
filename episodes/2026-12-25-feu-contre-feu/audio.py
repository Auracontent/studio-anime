"""Bruitages narratifs pour « Face au feu, il en allume un autre » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1574 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, crackle(DUR), 0, 0.12)                              # le mur de flammes, tout du long
place(sfx, wind_loop(DUR), 0, 0.05)
place(sfx, pop(), F(50), 0.25)                                          # l'allumette craque (accroche)
for k in range(10): place(sfx, step_tap(), F(185 + k * 14), 0.12)       # la course
place(sfx, sting(), F(335), 0.25)                                       # le chef s'arrête
place(sfx, pop(), F(352), 0.25); place(sfx, crackle(2.0), F(378), 0.25)   # l'herbe prend feu
place(sfx, sting(), F(474), 0.2)                                        # « Il est fou ! »
for k in range(8): place(sfx, step_tap(), F(535 + k * 10), 0.13)        # le moqueur court
place(sfx, thud(), F(640), 0.25)                                        # le chef s'allonge
place(sfx, gasp(), F(792), 0.15)
place(sfx, thunder(), F(873), 0.3)                                      # le bruit devient énorme
place(sfx, sting(), F(928), 0.2)                                        # « Tu vois, »
place(sfx, crackle(3.0), F(1098), 0.3)                             # le grand feu arrive
place(sfx, wind_loop(3.0), F(1189), 0.2)                           # il passe autour
place(sfx, pop(), F(1300), 0.2)                                         # il se relève
write_stems()
