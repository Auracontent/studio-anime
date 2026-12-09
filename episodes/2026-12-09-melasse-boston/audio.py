"""Musique + bruitages narratifs pour « La vague de mélasse » (Boston)."""
from synth import *
DUR = 2031 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (40, [52, 55, 59])]
def bed(t0, t1, gain=1.0, bright=0.5):
    bar = 0; tt = t0
    while tt < t1:
        root, ch = prog[bar % 4]
        for b in range(4):
            tb = tt + b * beat
            if tb >= t1: break
            if b in (0, 2): place(music, pluck(midi(root), 0.6, 0.4), tb, 0.3 * gain)
            place(music, pluck(midi(ch[b % 3] + 12), 0.4, bright), tb, 0.12 * gain)
        bar += 1; tt += beat * 4
bed(0, F(1150), 0.95, 0.6)          # silence juste avant l'éclatement
bed(F(1236), F(1593), 1.0, 0.7)
bed(F(1657), DUR - 0.05, 0.7, 0.4)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(600), 0.3)     # plant : la peinture fraîche sur le joint
place(sfx, creak(1.4), F(690), 0.5) # il grince
place(sfx, creak(1.0), F(960), 0.5)
place(sfx, sting(), F(997), 0.4)    # pivot : « Le problème, c'est l'acier »
place(sfx, ting(), F(1160), 0.35)   # retour du plant : la peinture se fissure
for k in range(5): place(sfx, snap(), F(1198 + k * 6), 0.5)   # rivets comme des coups de feu
place(sfx, boom(), F(1216), 0.5)
place(sfx, rumble(2.5), F(1236), 0.5)
place(sfx, crash(1.4), F(1340), 0.5)  # maisons
place(sfx, scrape(1.2), F(1370), 0.5) # train aérien
place(sfx, thunk(160, 0.2), F(1796), 0.6)  # le marteau du juge
write_stems()
