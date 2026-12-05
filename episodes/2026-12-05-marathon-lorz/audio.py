"""Musique + bruitages narratifs pour « Le coureur qui monte en voiture » (marathon 1904)."""
from synth import *
DUR = 2099 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 124; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (50, [62, 65, 69]), (43, [55, 59, 62]), (45, [57, 60, 64])]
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
bed(0, F(990), 1.0, 0.6)          # course
bed(F(1051), F(1412), 1.0, 0.65)  # le moteur cale : la musique reprend plus fort au stade
bed(F(1412), F(1576), 0.55, 0.35) # explication
bed(F(1576), DUR - 0.05, 0.95, 0.6)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, sting(), F(990), 0.4)  # le moteur tousse
place(sfx, thud(), F(1042), 0.45) # il cale
place(sfx, ting(), F(1274), 0.3)  # flashs
place(sfx, ting(), F(1620), 0.3)  # « Il était en voiture ! »
place(sfx, thud(), F(1935), 0.4)  # banni
write_stems()
