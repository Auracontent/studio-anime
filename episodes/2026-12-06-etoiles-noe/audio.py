"""Musique + bruitages narratifs pour « Les étoiles de Noé »."""
from synth import *
DUR = 1899 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 118; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (45, [57, 60, 64])]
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
bed(0, F(1091), 0.9, 0.6)
bed(F(1091), F(1475), 0.6, 0.35)
bed(F(1531), DUR - 0.05, 1.0, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(416), 0.3)
place(sfx, sting(), F(1475), 0.4)
place(sfx, ting(), F(1706), 0.3)
write_stems()
