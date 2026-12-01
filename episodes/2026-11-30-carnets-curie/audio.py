"""Musique + bruitages narratifs pour « Les carnets de Marie Curie »."""
from synth import *
DUR = 2090 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 116; beat = 60 / BPM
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
bed(0, F(1000), 0.9, False, 0.5)
bed(F(1010), F(1274), 0.9, True, 0.35)
bed(F(1274), F(1895), 0.7, False, 0.3)
bed(F(1950), DUR - 0.05, 1.0, False, 0.7)     # coupe avant le compteur, repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, thud(), F(140), 0.4)               # le couvercle de plomb se referme
place(sfx, crackle(), F(900), 0.2)            # la lueur des tubes
place(sfx, sting(), F(1085), 0.6)             # la brûlure
place(sfx, ting(), F(1450), 0.3)              # mille six cents ans
place(sfx, thud(), F(1850), 0.3)              # le couvercle se soulève
for f in (1937, 1950, 1962, 1975): place(sfx, crackle(), F(f), 0.4)   # le compteur crépite
place(sfx, pop(), F(1975), 0.5)
place(sfx, ting(), F(2004), 0.3)
write_stems()
