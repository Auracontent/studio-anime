"""Bruitages narratifs pour « La baguette sur la grille » (pas de musique)."""
from synth import *
DUR = 1485 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
place(sfx, ting(), F(6), 0.08); place(sfx, whoosh(0.3), F(114), 0.1)      # la baguette se balance, Inès la prend
place(sfx, pop(), F(150), 0.12)                                           # dans le sac
place(sfx, whoosh(0.3), F(166), 0.1); place(sfx, ting(), F(215), 0.16)    # le lendemain : le tournevis rouge
place(sfx, pop(), F(278), 0.1); place(sfx, bonk(), F(345), 0.1)           # Roméo rigole
place(sfx, crackle(1.0), F(405), 0.1)                                     # la craie sur l'ardoise
place(sfx, pop(), F(520), 0.12); place(sfx, ting(), F(540), 0.1)          # le croissant parié
place(sfx, crackle(0.8), F(606), 0.16); place(sfx, thud(), F(612), 0.14)  # le four s'éteint net
place(sfx, gasp(), F(735), 0.16); place(sfx, sting(), F(765), 0.16)       # « en pâte »
place(sfx, bonk(), F(926), 0.2); place(sfx, bonk(), F(934), 0.18); place(sfx, bonk(), F(942), 0.18)   # on frappe
place(sfx, sting(), F(949), 0.16)                                         # le vieux monsieur : pivot
place(sfx, whoosh(0.3), F(1050), 0.1); place(sfx, crackle(0.8), F(1140), 0.1); place(sfx, crackle(0.8), F(1155), 0.08)  # le four tousse
place(sfx, ting(), F(1195), 0.16)                                         # le tournevis rouge, retour
place(sfx, crackle(1.5), F(1232), 0.16); place(sfx, ting(), F(1262), 0.14)   # la flamme revient
place(sfx, bonk(), F(1293), 0.12); place(sfx, pop(), F(1345), 0.12)       # les pains sortent
place(sfx, crackle(0.6), F(1390), 0.1); place(sfx, pop(), F(1461), 0.14); place(sfx, ting(), F(1470), 0.1)  # il efface, il accroche
write_stems()
