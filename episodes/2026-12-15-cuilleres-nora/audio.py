"""Musique + bruitages narratifs pour « Les cuillères de Nora » (marché de Noël)."""
from synth import *
DUR = 2179 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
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
bed(0, F(1722), 0.9, 0.6)
bed(F(1760), DUR - 0.05, 1.0, 0.7)   # silence juste avant « Crac, crac, crac »
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(18), 0.3)       # la cuillère tombe dans le verre
place(sfx, ting(), F(300), 0.3)      # plant : le seau fume
place(sfx, sting(), F(1313), 0.4)    # pivot : l'explication
place(sfx, thunk(160, 0.2), F(1733), 0.35)
place(sfx, thunk(150, 0.2), F(1744), 0.35)
place(sfx, thunk(140, 0.2), F(1757), 0.4)
place(sfx, ting(), F(2090), 0.3)     # retour du plant : le seau
write_stems()
