"""Bruitages narratifs pour « Le vélo de Karim » (pas de musique : voix et bruitages seulement)."""
from synth import *
DUR = 1861 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
# vent dehors (602-785), puis orage : tonnerre automatique sur l'éclair (events.mjs)
place(sfx, wind_loop(F(785) - F(602), 0.6), F(602), 0.3)
# panne : coupures successives (salle, projecteurs, micro)
place(sfx, thunk(60, 0.45), F(921), 0.5)
place(sfx, click(), F(958), 0.5); place(sfx, click(), F(970), 0.5); place(sfx, click(), F(1010), 0.5)
# le pivot : « Le truc, c'est que ce cylindre est une dynamo »
place(sfx, sting(), F(1304), 0.4)
place(sfx, ting(), F(1470), 0.2)
# la guirlande s'allume
place(sfx, ting(), F(1626), 0.4)
write_stems()
