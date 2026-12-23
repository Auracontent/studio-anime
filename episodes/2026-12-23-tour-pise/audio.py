"""Bruitages narratifs pour « La tour de Pise » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1635 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, wind_loop(F(110), 0.4), 0, 0.15)                       # vent sur la place
place(sfx, sting(), F(666), 0.3)                                  # la réplique du passant
place(sfx, thud(), F(330), 0.35); place(sfx, thud(), F(352), 0.3); place(sfx, thud(), F(372), 0.35)   # blocs de plomb posés
place(sfx, sting(), F(914), 0.4)                                  # pivot : « Tu vois, »
place(sfx, ting(), F(940), 0.25); place(sfx, ting(), F(1052), 0.25); place(sfx, ting(), F(1243), 0.25)
place(sfx, thud(), F(1228), 0.3)                                  # la cale tombe, la table se pose
place(sfx, sting(), F(1612), 0.25)                                # dernière phrase
write_stems()
