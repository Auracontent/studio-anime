"""Bruitages narratifs pour « Il fonce dans la banquise… » (pas de musique)."""
from synth import *
DUR = 1588 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
for f in (10, 32, 54, 76, 98, 120): place(sfx, crash(), F(f), 0.1)        # la proue brise les floes
place(sfx, ting(), F(210), 0.12)                                           # le fragment sur la table
place(sfx, whoosh(0.3), F(262), 0.1)
for f in (500, 520, 540, 560): place(sfx, bonk(), F(f), 0.1)               # marteaux du chantier
place(sfx, ting(), F(640), 0.12)                                           # l'hélice remonte
place(sfx, crash(), F(690), 0.16)                                          # la glace se referme
for f in (712, 724, 736): place(sfx, crash(), F(f), 0.14)                  # les planches hurlent
place(sfx, gasp(), F(760), 0.18)
place(sfx, sting(), F(808), 0.18)                                          # pivot : « Le truc, c'est que… »
place(sfx, ting(), F(1000), 0.12)
place(sfx, pop(), F(1130), 0.2)                                            # le pépin jaillit
place(sfx, crash(), F(1222), 0.2); place(sfx, boing(), F(1250), 0.14)      # le navire monte
place(sfx, ting(), F(1300), 0.14)
place(sfx, gasp(), F(1480), 0.18)                                          # les experts
place(sfx, ting(), F(1570), 0.14)
write_stems()
