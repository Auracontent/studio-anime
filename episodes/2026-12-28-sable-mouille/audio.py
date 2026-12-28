"""Bruitages narratifs pour « Pourquoi arroser le désert devant ce colosse ? » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1283 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, wind_loop(DUR), 0, 0.04)                                      # vent du désert
f = 8
while f < 480:
    place(sfx, scrape(0.4), F(f), 0.08); f += 40                         # le patin glisse sur le sable
for k in range(5): place(sfx, water(0.5), F(6 + k * 56), 0.1)           # le seau se vide
place(sfx, sting(), F(410), 0.18)                                        # « Un rituel. »
place(sfx, whoosh(0.3), F(479), 0.12)                                    # on passe au laboratoire
place(sfx, thud(), F(650), 0.12); place(sfx, creak(0.3, 140), F(690), 0.14)   # le tas, le traîneau peine
place(sfx, splash(), F(722), 0.15); place(sfx, bonk(), F(745), 0.12)     # trop d'eau : ça colle
place(sfx, ting(), F(766), 0.14); place(sfx, whoosh(0.4), F(790), 0.1)  # juste ce qu'il faut : ça glisse
place(sfx, pop(), F(815), 0.2); place(sfx, pop(), F(882), 0.2)           # les bulles
place(sfx, crash(), F(950), 0.12); place(sfx, ting(), F(985), 0.18)      # le château sec s'écroule, le mouillé tient
place(sfx, sting(), F(1024), 0.18)                                       # « Résultat »
place(sfx, whoosh(0.3), F(1051), 0.12)                                   # le traîneau glisse
place(sfx, gasp(), F(1150), 0.25); place(sfx, bonk(), F(1165), 0.12)     # savants bouche bée
place(sfx, ting(), F(1243), 0.16)                                        # dernière phrase
write_stems()
