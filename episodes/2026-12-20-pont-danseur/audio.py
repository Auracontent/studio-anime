"""Bruitages narratifs du « Pont danseur » (1537 images, pas de musique)."""
from synth import *
DUR = 1537 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
place(sfx, ting(), F(280), 0.3)     # plant : le collier
place(sfx, sting(), F(765), 0.4)    # le collier glisse
place(sfx, ting(), F(800), 0.3)
place(sfx, sting(), F(1321), 0.45)  # le tablier se brise
write_stems()
