"""Musique + bruitages narratifs pour « Jeanne et les disques dans le cerisier »."""
from synth import *
DUR = 2179 / 30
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
bed(0, F(1244), 0.95, 0.6)
bed(F(1244), F(1567), 0.6, 0.35)
bed(F(1567), DUR - 0.05, 1.0, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, sting(), F(1244), 0.4)   # pivot : « Le truc, c'est que… »
place(sfx, ting(), F(443), 0.3)     # le plant : le fil de pêche
place(sfx, ting(), F(1793), 0.35)   # le retour : elle tire sur le fil
write_stems()
