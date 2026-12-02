"""Musique + bruitages narratifs pour « Le télégraphe qui marchait sans pile »."""
from synth import *
DUR = 2075 / 30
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
bed(0, F(1380), 0.9, True, 0.5)
bed(F(1427), F(1820), 0.6, False, 0.35)
bed(F(1820), DUR - 0.05, 1.0, False, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, crackle(), F(18), 0.3)
place(sfx, crackle(), F(330), 0.3)
place(sfx, thunder(), F(410), 0.25)
place(sfx, swish(), F(455), 0.3)
place(sfx, crackle(), F(506), 0.3)
place(sfx, pop(), F(842), 0.3)
place(sfx, bonk(), F(957), 0.3)
place(sfx, crackle(), F(995), 0.3)
place(sfx, sting(), F(1380), 0.6)
place(sfx, sting(), F(1427), 0.5)
place(sfx, swish(), F(1475), 0.3)
place(sfx, thud(), F(1589), 0.3)
place(sfx, ting(), F(1745), 0.4)
place(sfx, sting(), F(2018), 0.5)
write_stems()
