"""Musique + bruitages narratifs pour « Bertha Benz »."""
from synth import *
DUR = 2043 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 122; beat = 60 / BPM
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
bed(0, F(1257), 0.9, 0.6)
bed(F(1257), F(1705), 0.65, 0.4)
bed(F(1705), DUR - 0.05, 0.95, 0.6)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, sting(), F(1257), 0.4)      # pivot : « Ce que personne ne savait »
place(sfx, ting(), F(1490), 0.3)       # l'épingle débouche le tuyau
place(sfx, ting(), F(1672), 0.3)       # le cuir est collé
write_stems()
