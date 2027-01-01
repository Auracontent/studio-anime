"""Bruitages narratifs pour « Le phare qui marche » (pas de musique)."""
from synth import *
DUR = 1298 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, rumble(1.6), F(2), 0.12); place(sfx, scrape(1.2), F(30), 0.1)      # le phare glisse sur ses rouleaux
place(sfx, splash(1.0), F(222), 0.1); place(sfx, splash(1.0), F(246), 0.1)     # la mer grignote la plage
place(sfx, scrape(0.9), F(290), 0.12); place(sfx, ting(), F(352), 0.16)        # la poutre glisse ; les petits rouleaux (plant)
place(sfx, bonk(), F(470), 0.1)                                                # la réplique de l'habitant
place(sfx, creak(0.8), F(520), 0.14); place(sfx, thud(), F(546), 0.14)         # les vérins soulèvent
place(sfx, scrape(0.6), F(578), 0.12); place(sfx, scrape(0.6), F(601), 0.12); place(sfx, scrape(0.6), F(621), 0.12)  # pas à pas
place(sfx, creak(0.7), F(640), 0.12)                                           # un jour il n'avance pas
place(sfx, gasp(), F(705), 0.1)                                                # les curieux
place(sfx, sting(), F(790), 0.14); place(sfx, ting(), F(800), 0.14)            # « Regarde : » le retour des rouleaux
place(sfx, thunk(), F(905), 0.1); place(sfx, ting(), F(945), 0.14)             # le piano : un doigt suffit
place(sfx, whoosh(0.6), F(1006), 0.14); place(sfx, rumble(3.2), F(1012), 0.1)  # trois semaines plus tard
place(sfx, gasp(), F(1145), 0.14); place(sfx, bonk(), F(1160), 0.1)            # les habitants n'ont plus rien à dire
place(sfx, whoosh(0.6), F(1198), 0.1)
write_stems()
