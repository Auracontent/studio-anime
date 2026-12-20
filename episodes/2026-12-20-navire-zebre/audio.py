"""Bruitages narratifs du « Navire zèbre » (1481 images, pas de musique)."""
from synth import *
DUR = 1481 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
place(sfx, sting(), F(766), 0.4)    # pivot : « Mais le but n'était pas de disparaître »
place(sfx, ting(), F(870), 0.3)     # le viseur : « où est l'avant »
place(sfx, ting(), F(1043), 0.3)    # la mouche
place(sfx, sting(), F(1300), 0.4)   # la torpille passe derrière
write_stems()
