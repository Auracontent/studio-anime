"""Musique + bruitages narratifs pour « La coupole de Florence » (2161 images). Musique rythmée 118 BPM, coupée 1 s avant le retour du plant."""
from synth import *
DUR = 2161 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 118; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [60, 64, 67]), (43, [55, 59, 62])]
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
bed(0, F(1380), 0.9, 0.6)
bed(F(1422), F(1786), 0.6, 0.4)
bed(F(1786), DUR - 0.05, 1.0, 0.75)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(240), 0.3)      # quarante-cinq mètres
place(sfx, sting(), F(346), 0.4)     # l'échafaudage s'écroule
place(sfx, thunk(90, 0.3), F(378), 0.35)
place(sfx, ting(), F(700), 0.3)      # plant : la brique en épi
place(sfx, sting(), F(1231), 0.4)    # et rien ne bouge
place(sfx, ting(), F(1432), 0.3)     # retour du plant : l'anneau se verrouille
place(sfx, thunk(120, 0.25), F(1950), 0.3)   # la lanterne se pose
write_stems()
