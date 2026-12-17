"""Musique + bruitages narratifs pour « L'échelle de Léo » (1974 images). Musique rythmée 120 BPM, coupée avant le Crac, repart plus fort."""
from synth import *
DUR = 1974 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [60, 64, 67]), (43, [55, 59, 62])]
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
bed(0, F(1470), 0.9, 0.6)
bed(F(1500), DUR - 0.05, 1.0, 0.75)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(290), 0.3)      # plant : la corde orange
place(sfx, sting(), F(1083), 0.4)    # Léo a l'air inquiet
place(sfx, ting(), F(1730), 0.3)     # retour du plant
write_stems()
