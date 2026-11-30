"""Musique + bruitages narratifs pour « Nour et le pain »."""
from synth import *
DUR = 1916 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 112; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (45, [57, 60, 64])]
def bed(t0, t1, gain=1.0, minor=False, bright=0.5):
    bar = 0; tt = t0
    while tt < t1:
        root, ch = prog[bar % 4]
        if minor: ch = [c - 1 if i == 1 else c for i, c in enumerate(ch)]
        for b in range(4):
            tb = tt + b * beat
            if tb >= t1: break
            if b in (0, 2): place(music, pluck(midi(root), 0.6, 0.4), tb, 0.3 * gain)
            place(music, pluck(midi(ch[b % 3] + 12), 0.4, bright), tb, 0.12 * gain)
        bar += 1; tt += beat * 4
bed(0, F(781), 0.9, False, 0.5)
bed(F(781), F(1050), 0.7, True, 0.3)
bed(F(1075), DUR - 0.05, 1.0, False, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, click(), F(724), 0.4)                    # la porte du four
place(sfx, gasp(), F(790), 0.3)                     # elle se fige
place(sfx, thud(), F(1000), 0.35)                   # pains pâles
place(sfx, sting(), F(1056), 0.8)                   # « Sauf que… »
place(sfx, pop(), F(690), 0.3)                      # la pâte gonfle
place(sfx, ting(), F(1346), 0.35)                   # cloche de porte
place(sfx, ting(), F(1590), 0.3)                    # « le meilleur de l'année »
write_stems()
