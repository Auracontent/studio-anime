"""Bruitages narratifs pour « Cette fille attache des chaussettes à son cerf-volant » (1673 images). Pas de musique ; les bruitages de mouvement sont automatiques."""
from synth import *
DUR = 1673 / 30
music, sfx = init(DUR)
F = lambda f: f / 30
place(sfx, ting(), F(330), 0.3)       # plant : la chaussette trouée
place(sfx, pop(), F(405), 0.4)        # le panneau se plante dans le sable
place(sfx, sting(), F(955), 0.4)      # Maëlle a l'air inquiète
place(sfx, ting(), F(1635), 0.3)      # retour du plant
write_stems()
