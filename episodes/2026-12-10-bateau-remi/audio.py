"""Musique + bruitages narratifs pour « Le bateau de Rémi » (piscine)."""
from synth import *
DUR = 2127 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 118; beat = 60 / BPM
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
bed(0, F(1640), 0.95, 0.6)
bed(F(1670), DUR - 0.05, 0.9, 0.7)   # coupée un instant au pli du bateau, puis repart
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(612), 0.3)      # plant : la bougie dans la poche
place(sfx, sting(), F(1205), 0.4)    # pivot : l'explication
place(sfx, ting(), F(1935), 0.35)    # retour du plant : le bout de bougie
place(sfx, thunk(160, 0.2), F(1651), 0.4)   # coup de sifflet / départ
place(sfx, creak(1.0), F(1690), 0.5)
place(sfx, crash(0.8), F(1717), 0.4)
write_stems()
