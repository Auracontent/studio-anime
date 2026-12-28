"""Bruitages narratifs pour « La tente en pente » (pas de musique)."""
from synth import *
DUR = 1575 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
for f in (14, 40): place(sfx, thunk(200, 0.1), F(f), 0.2)            # le piquet
for f in range(285, 360, 12): place(sfx, thunk(260, 0.06), F(f), 0.14)  # la cuillère dans la terre
place(sfx, ting(), F(362), 0.25)                                     # plant : le sillon est fini
place(sfx, thunk(150, 0.18), F(556), 0.3)                            # la pancarte
place(sfx, sting(), F(1050), 0.4)                                    # pivot : « En fait, »
place(sfx, ting(), F(1266), 0.3)                                     # retour du plant : le sillon
place(sfx, thunk(120, 0.2), F(1450), 0.3)                            # Hugo sur son matelas
write_stems()
