"""Musique + bruitages narratifs pour « Des yeux peints sur des vaches »."""
from synth import *
DUR = 2006 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 118; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (43, [55, 59, 62]), (41, [53, 57, 60]), (43, [55, 59, 62])]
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
bed(0, F(1330), 0.9, 0.6)
bed(F(1345), DUR - 0.05, 1.0, 0.7)   # coupure avant le bond du lion
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(20), 0.3)       # le pinceau
place(sfx, sting(), F(1256), 0.4)    # pivot : l'explication
place(sfx, thunk(150, 0.2), F(1340), 0.35)   # le bond
place(sfx, sting(), F(1205), 0.3)    # le lion voit les yeux
place(sfx, ting(), F(1985), 0.3)     # pas une seule
write_stems()
