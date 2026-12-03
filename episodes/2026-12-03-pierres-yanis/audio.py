"""Musique + bruitages narratifs pour « Yanis et les pierres »."""
from synth import *
DUR = 1995 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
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
bed(0, F(1112), 0.9, False, 0.6)
bed(F(1130), F(1317), 0.7, True, 0.4)
bed(F(1317), F(1555), 0.6, False, 0.35)
bed(F(1555), DUR - 0.05, 1.0, False, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
for f in (16, 28, 39, 50, 60, 70, 1936, 1946, 1958, 1970, 1982, 1994): place(sfx, thud(), F(f), 0.3)
place(sfx, swish(), F(580), 0.3)
place(sfx, sting(), F(1118), 0.6)
place(sfx, bonk(), F(1236), 0.35)
place(sfx, sting(), F(1319), 0.5)
place(sfx, ting(), F(1600), 0.3)
write_stems()
