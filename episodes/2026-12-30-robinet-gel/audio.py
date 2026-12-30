"""Bruitages narratifs pour « Elle laisse couler le robinet toute la nuit » (pas de musique)."""
from synth import *
DUR = 1653 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
for f in (6, 40, 75, 140, 210, 330, 560): place(sfx, crackle(0.6), F(f), 0.05)    # l'eau coule
place(sfx, bonk(), F(282), 0.12)                                           # les portes du placard s'ouvrent
place(sfx, whoosh(0.3), F(380), 0.08)
place(sfx, bonk(), F(470), 0.16); place(sfx, ting(), F(480), 0.12)         # le seau se pose dans l'évier
place(sfx, pop(), F(528), 0.12)                                            # le papier « Facture »
place(sfx, whoosh(0.4), F(600), 0.1)                                       # le thermomètre plonge
place(sfx, pop(), F(650), 0.14)                                            # le croissant posé
place(sfx, thud(), F(740), 0.16); place(sfx, bonk(), F(766), 0.14)         # le fauteuil traîné
for f in (815, 835, 850): place(sfx, whoosh(0.5), F(f), 0.1)               # le vent hurle
for f in (864, 872, 880): place(sfx, thud(), F(f), 0.14)                   # les murs craquent
place(sfx, gasp(), F(905), 0.2)                                            # Clara se mord la lèvre
place(sfx, sting(), F(963), 0.18)                                          # pivot : l'explication
place(sfx, pop(), F(1130), 0.14); place(sfx, ting(), F(1160), 0.12)        # bulle de pensée
place(sfx, ting(), F(1230), 0.14)                                          # la chaleur entre dans le placard
place(sfx, whoosh(0.3), F(1311), 0.1)                                      # au matin
for f in (1360, 1385, 1400): place(sfx, pop(), F(f), 0.08)                 # le robinet goutte
place(sfx, crash(), F(1434), 0.22); place(sfx, splash(), F(1440), 0.2)     # le tuyau éclate
for f in (1455, 1470, 1490): place(sfx, splash(), F(f), 0.12)              # de l'eau partout
place(sfx, gasp(), F(1470), 0.16)
place(sfx, bonk(), F(1512), 0.14)                                          # le placard fermé
place(sfx, ting(), F(1566), 0.14); place(sfx, splash(), F(1580), 0.1)      # la bouilloire se remplit
place(sfx, ting(), F(1640), 0.16)
write_stems()
