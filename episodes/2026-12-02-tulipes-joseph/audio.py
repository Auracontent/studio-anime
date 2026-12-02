"""Musique + bruitages narratifs pour « Les tulipes de Joseph »."""
from synth import *
DUR = 1934 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 118; beat = 60 / BPM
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
bed(0, F(1128), 0.9, False, 0.55)
bed(F(1136), F(1520), 0.6, True, 0.35)
bed(F(1544), DUR - 0.05, 1.0, False, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, pop(), F(46), 0.3)
place(sfx, thud(), F(72), 0.3)
place(sfx, swish(), F(92), 0.3)
place(sfx, thud(), F(486), 0.3)
place(sfx, rain_loop(F(190)) if False else swish(), F(512), 0.25)
place(sfx, pop(), F(765), 0.3)
place(sfx, sting(), F(1196), 0.6)
place(sfx, ting(), F(1425), 0.4)
place(sfx, ting(), F(1431), 0.4)
place(sfx, pop(), F(1530), 0.3)
place(sfx, gasp(), F(1775), 0.35)
for f in (1860, 1868, 1876): place(sfx, bonk(), F(f), 0.3)
write_stems()
