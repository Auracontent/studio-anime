"""Bruitages narratifs pour « La table bancale » (pas de musique)."""
from synth import *
DUR = 1641 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
for f in (20, 34, 48): place(sfx, thunk(220, 0.12), F(f), 0.2)      # la scie
place(sfx, thunk(150, 0.2), F(62), 0.35)                             # le pied tombe
place(sfx, thunk(150, 0.2), F(436), 0.35)
place(sfx, thunk(150, 0.2), F(564), 0.35)
place(sfx, ting(), F(262), 0.25)                                     # plant : la bille dans la poche
place(sfx, sting(), F(846), 0.4)                                     # pivot : le vrai problème
place(sfx, ting(), F(960), 0.3)                                      # retour du plant : la bille
place(sfx, thunk(120, 0.2), F(1590), 0.35)                           # le verre rattrapé
write_stems()
