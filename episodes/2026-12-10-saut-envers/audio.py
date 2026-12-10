"""Musique + bruitages narratifs pour « Le saut à l'envers » (stade)."""
from synth import *
DUR = 1827 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 122; beat = 60 / BPM
prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]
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
bed(0, F(1500), 0.95, 0.6)
bed(F(1530), DUR - 0.05, 0.9, 0.75)   # coupée un instant quand le tapis disparaît, puis repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, thunk(150, 0.2), F(360), 0.4)     # retombe sur le tapis
place(sfx, ting(), F(430), 0.3)              # plant : le gros tapis
place(sfx, thunk(150, 0.2), F(888), 0.4)
place(sfx, sting(), F(1042), 0.4)            # pivot : l'explication
place(sfx, ting(), F(1520), 0.35)            # retour du plant : le tapis
place(sfx, thunk(120, 0.25), F(1536), 0.5)   # le tapis disparaît
place(sfx, thunk(150, 0.2), F(1678), 0.45)   # record
write_stems()
