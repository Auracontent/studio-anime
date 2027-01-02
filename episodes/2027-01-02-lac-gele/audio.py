"""Bruitages narratifs pour « Elle rampe sur la glace… » (pas de musique)."""
from synth import *
DUR = 1504 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, scrape(1.6), F(2), 0.10); place(sfx, scrape(1.4), F(170), 0.08)      # le traîneau glisse sur la glace
place(sfx, ting(), F(222), 0.14)                                                 # la corde enroulée (plant)
place(sfx, bonk(), F(343), 0.10)                                                 # « la limace ! »
for f in (438, 458, 476): place(sfx, thud(), F(f), 0.10)                         # Théo saute à pieds joints
place(sfx, click(), F(496), 0.14); place(sfx, creak(0.5), F(506), 0.10)          # la chaise se déplie
place(sfx, swish(), F(580), 0.08)                                                # il s'éloigne en patinant
place(sfx, sting(), F(690), 0.16); place(sfx, creak(1.4, 90), F(692), 0.12); place(sfx, snap(), F(704), 0.12)  # craquement sourd
place(sfx, gasp(), F(752), 0.12)                                                 # Théo arrête de rire
place(sfx, ting(), F(830), 0.10); place(sfx, ting(), F(912), 0.10)               # les flèches du schéma
place(sfx, thunk(), F(1060), 0.08)                                               # la botte s'enfonce
place(sfx, crash(0.9), F(1120), 0.12); place(sfx, splash(1.0), F(1134), 0.16)   # la glace cède, plouf
place(sfx, scrape(0.8), F(1216), 0.10)                                           # le traîneau glisse vers lui
place(sfx, ting(), F(1232), 0.14); place(sfx, whoosh(0.5), F(1268), 0.10)        # la corde (retour du plant) est lancée
place(sfx, thud(), F(1296), 0.08); place(sfx, splash(0.8), F(1342), 0.12)        # il s'accroche, il sort
place(sfx, gasp(), F(1362), 0.08); place(sfx, swish(), F(1412), 0.08)
write_stems()
