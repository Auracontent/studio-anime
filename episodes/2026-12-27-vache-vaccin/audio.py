"""Bruitages narratifs pour « La vache et le vaccin » (pas de musique)."""
from synth import *
DUR = 1808 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
place(sfx, thunk(120, 0.15), F(20), 0.2)                             # seau : éclaboussure de lait
place(sfx, ting(), F(440), 0.25)                                     # plant : la main aux cloques
place(sfx, ting(), F(525), 0.25)                                     # la lancette touche la cloque
place(sfx, thunk(150, 0.2), F(796), 0.35)                            # tampon REFUSÉ
place(sfx, sting(), F(1212), 0.4)                                    # pivot : « Tu vois, »
place(sfx, ting(), F(1240), 0.3)                                     # retour du plant : la main
place(sfx, thunk(150, 0.2), F(1648), 0.35)                           # le panneau tombe
write_stems()
