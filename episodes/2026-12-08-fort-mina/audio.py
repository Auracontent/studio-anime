"""Musique + bruitages narratifs pour « Le fort de Mina »."""
from synth import *
DUR = 1862 / 30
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
bed(0, F(1080), 0.95, 0.6)
bed(F(1080), F(1429), 0.6, 0.35)   # explication
bed(F(1429), DUR - 0.05, 0.95, 0.6)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, sting(), F(1080), 0.4)  # pivot : « Regarde la neige de près »
place(sfx, ting(), F(1021), 0.3)   # le thermomètre
write_stems()
